CREATE OR REPLACE FUNCTION public.start_trial_if_eligible(p_user_id uuid, p_env text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_rows integer;
BEGIN
  IF p_env NOT IN ('live', 'sandbox') THEN
    RETURN false;
  END IF;
  IF public.get_user_plan(p_user_id, p_env) <> 'free' THEN
    RETURN false;
  END IF;
  INSERT INTO public.subscriptions (
    user_id, plan_id, status, environment, access_type, access_expires_at, provider
  )
  VALUES (p_user_id, 'profissional', 'active', p_env, 'trial', now() + interval '7 days', 'manual')
  ON CONFLICT (user_id, environment) WHERE access_type = 'trial' DO NOTHING;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  RETURN v_rows > 0;
END;
$function$;

REVOKE ALL ON FUNCTION public.start_trial_if_eligible(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_trial_if_eligible(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_grant text;
BEGIN
  INSERT INTO public.profiles (
    user_id, profile_type, oab_number, oab_state, specialties, office_name, onboarding_completed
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
    COALESCE(NEW.raw_app_meta_data->>'provider', 'email') = 'email'
  );

  INSERT INTO public.subscriptions (user_id, plan_id, status, environment)
  VALUES (NEW.id, 'free', 'active', 'sandbox');
  INSERT INTO public.subscriptions (user_id, plan_id, status, environment)
  VALUES (NEW.id, 'free', 'active', 'live');

  -- O teste de 7 dias não nasce mais no cadastro: start_trial_if_eligible o cria
  -- na primeira Análise ou Diagnóstico.

  SELECT g.plan_id INTO v_grant FROM public.pending_plan_grants g
   WHERE lower(g.email) = lower(NEW.email);
  IF v_grant IS NOT NULL THEN
    INSERT INTO public.subscriptions (user_id, plan_id, status, environment, access_type, provider)
    VALUES
      (NEW.id, v_grant, 'active', 'sandbox', 'recurring', 'manual'),
      (NEW.id, v_grant, 'active', 'live', 'recurring', 'manual');
  END IF;

  RETURN NEW;
END;
$function$;