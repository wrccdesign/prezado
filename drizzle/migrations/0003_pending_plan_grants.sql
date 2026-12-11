CREATE TABLE public.pending_plan_grants (
  email text PRIMARY KEY,
  plan_id text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pending_plan_grants ENABLE ROW LEVEL SECURITY;

INSERT INTO public.pending_plan_grants (email, plan_id, note)
VALUES ('paulocostajr.adv@gmail.com', 'escritorio', 'Testador com acesso total');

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

  INSERT INTO public.subscriptions (
    user_id, plan_id, status, environment, access_type, access_expires_at
  )
  VALUES
    (NEW.id, 'profissional', 'active', 'sandbox', 'trial', now() + interval '7 days'),
    (NEW.id, 'profissional', 'active', 'live', 'trial', now() + interval '7 days')
  ON CONFLICT DO NOTHING;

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