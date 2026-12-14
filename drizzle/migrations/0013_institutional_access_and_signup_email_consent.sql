CREATE TABLE public.institutional_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution text NOT NULL,
  email text NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  user_id uuid,
  redeemed_at timestamptz,
  revoked_at timestamptz
);
CREATE UNIQUE INDEX institutional_access_email_key ON public.institutional_access ((lower(email)));
CREATE INDEX institutional_access_institution_idx ON public.institutional_access ((lower(institution)));
ALTER TABLE public.institutional_access ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.institutional_access FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.institutional_access TO service_role;
COMMENT ON TABLE public.institutional_access IS 'Free Escritório access for partner institutions. Written only by grant/revoke functions; access ends by itself at expires_at.';

-- Applies a valid grant to an account in both environments. The dated one_time row is
-- what get_user_plan already treats as access until access_expires_at, then free.
CREATE FUNCTION public.apply_institutional_access(p_grant_id uuid, p_user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g public.institutional_access;
BEGIN
  SELECT * INTO g FROM public.institutional_access
   WHERE id = p_grant_id AND revoked_at IS NULL AND expires_at > now();
  IF NOT FOUND THEN RETURN; END IF;
  DELETE FROM public.subscriptions WHERE payment_provider_ref = 'institucional:' || g.id;
  INSERT INTO public.subscriptions (user_id, plan_id, status, environment, access_type, access_expires_at,
                                    current_period_start, current_period_end, provider, payment_provider_ref)
  SELECT p_user_id, 'escritorio', 'active', env, 'one_time', g.expires_at, now(), g.expires_at, 'manual', 'institucional:' || g.id
    FROM unnest(ARRAY['live','sandbox']) AS env;
  UPDATE public.institutional_access SET user_id = p_user_id, redeemed_at = now() WHERE id = g.id;
END $$;

CREATE FUNCTION public.grant_institutional_access(p_institution text, p_email text, p_seats integer DEFAULT 3)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_inst text := btrim(coalesce(p_institution, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_exp timestamptz := now() + interval '6 months';
  v_used integer;
  v_id uuid;
  v_user uuid;
BEGIN
  IF v_inst = '' THEN RAISE EXCEPTION 'Informe a instituição'; END IF;
  IF v_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' THEN RAISE EXCEPTION 'E-mail inválido'; END IF;
  IF p_seats IS NULL OR p_seats < 1 OR p_seats > 5 THEN RAISE EXCEPTION 'O limite por instituição vai de 1 a 5 vagas'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('institutional:' || lower(v_inst)));
  SELECT count(*) INTO v_used FROM public.institutional_access
   WHERE lower(institution) = lower(v_inst) AND revoked_at IS NULL AND expires_at > now() AND lower(email) <> v_email;
  IF v_used >= p_seats THEN RAISE EXCEPTION 'A instituição já usa % de % vagas', v_used, p_seats; END IF;
  INSERT INTO public.institutional_access AS ia (institution, email, expires_at)
  VALUES (v_inst, v_email, v_exp)
  ON CONFLICT ((lower(email))) DO UPDATE
     SET institution = EXCLUDED.institution, granted_at = now(), expires_at = EXCLUDED.expires_at,
         revoked_at = NULL, user_id = NULL, redeemed_at = NULL
   WHERE ia.revoked_at IS NOT NULL OR ia.expires_at <= now()
  RETURNING ia.id INTO v_id;
  IF v_id IS NULL THEN RAISE EXCEPTION 'Este e-mail já tem acesso institucional vigente'; END IF;
  SELECT u.id INTO v_user FROM auth.users u WHERE lower(u.email) = v_email LIMIT 1;
  IF v_user IS NOT NULL THEN PERFORM public.apply_institutional_access(v_id, v_user); END IF;
  RETURN v_exp;
END $$;

CREATE FUNCTION public.revoke_institutional_access(p_email text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  UPDATE public.institutional_access SET revoked_at = now()
   WHERE lower(email) = lower(btrim(coalesce(p_email, ''))) AND revoked_at IS NULL
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN RETURN false; END IF;
  UPDATE public.subscriptions SET access_expires_at = now(), current_period_end = now(), status = 'canceled'
   WHERE payment_provider_ref = 'institucional:' || v_id;
  RETURN true;
END $$;

REVOKE EXECUTE ON FUNCTION public.apply_institutional_access(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.grant_institutional_access(text, text, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.revoke_institutional_access(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_institutional_access(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.grant_institutional_access(text, text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.revoke_institutional_access(text) TO service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_grant text;
  v_institutional uuid;
BEGIN
  INSERT INTO public.profiles (
    user_id, profile_type, oab_number, oab_state, specialties, office_name, onboarding_completed,
    trial_email_consented_at
  ) VALUES (
    NEW.id,
    CASE WHEN NEW.raw_user_meta_data->>'profile_type' = 'advogado' THEN 'advogado' ELSE 'cidadao' END,
    NULLIF(NEW.raw_user_meta_data->>'oab_number', ''),
    NULLIF(NEW.raw_user_meta_data->>'oab_state', ''),
    COALESCE(
      ARRAY(SELECT jsonb_array_elements_text(COALESCE(NEW.raw_user_meta_data->'specialties', '[]'::jsonb))),
      ARRAY[]::text[]
    ),
    NULLIF(NEW.raw_user_meta_data->>'office_name', ''),
    COALESCE(NEW.raw_app_meta_data->>'provider', 'email') = 'email',
    -- Só a opção marcada no cadastro registra o consentimento, com a hora do servidor.
    CASE WHEN NEW.raw_user_meta_data->>'trial_email_consent' = 'true' THEN now() END
  );

  INSERT INTO public.subscriptions (user_id, plan_id, status, environment)
  VALUES (NEW.id, 'free', 'active', 'sandbox');
  INSERT INTO public.subscriptions (user_id, plan_id, status, environment)
  VALUES (NEW.id, 'free', 'active', 'live');

  -- O teste de 7 dias não nasce no cadastro: start_trial_if_eligible o cria
  -- na primeira Análise, Diagnóstico ou Petição.

  SELECT g.plan_id INTO v_grant FROM public.pending_plan_grants g
   WHERE lower(g.email) = lower(NEW.email);
  IF v_grant IS NOT NULL THEN
    INSERT INTO public.subscriptions (user_id, plan_id, status, environment, access_type, provider)
    VALUES
      (NEW.id, v_grant, 'active', 'sandbox', 'recurring', 'manual'),
      (NEW.id, v_grant, 'active', 'live', 'recurring', 'manual');
  END IF;

  -- Acesso institucional reservado para este e-mail: vale até a data já definida.
  SELECT ia.id INTO v_institutional FROM public.institutional_access ia
   WHERE lower(ia.email) = lower(NEW.email) AND ia.revoked_at IS NULL AND ia.expires_at > now();
  IF v_institutional IS NOT NULL THEN
    PERFORM public.apply_institutional_access(v_institutional, NEW.id);
  END IF;

  RETURN NEW;
END;
$function$;