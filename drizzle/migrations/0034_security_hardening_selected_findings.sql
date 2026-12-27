-- 1. Plano Escritório: resposta apenas sobre a própria conta ou para o servidor
CREATE OR REPLACE FUNCTION public.has_escritorio_plan(_uid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT _uid IS NOT NULL
    AND (_uid = auth.uid() OR coalesce(auth.role(), '') = 'service_role')
    AND (public.get_user_plan(_uid,'live') = 'escritorio' OR public.get_user_plan(_uid,'sandbox') = 'escritorio');
$function$;
REVOKE EXECUTE ON FUNCTION public.has_escritorio_plan(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_escritorio_plan(uuid) TO authenticated, service_role;

-- 2. Data de criação definida pelo servidor em petições e cálculos
CREATE OR REPLACE FUNCTION public.pin_created_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('postgres','supabase_admin','service_role') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := now();
  ELSE
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END $function$;
REVOKE EXECUTE ON FUNCTION public.pin_created_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS pin_created_at ON public.petitions;
CREATE TRIGGER pin_created_at BEFORE INSERT OR UPDATE ON public.petitions
  FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.calculos;
CREATE TRIGGER pin_created_at BEFORE INSERT OR UPDATE ON public.calculos
  FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();

-- 3. Petição só pode apontar para cliente da mesma conta
CREATE OR REPLACE FUNCTION public.enforce_petition_client_owner()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.client_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.clients c WHERE c.id = NEW.client_id AND c.user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'Cliente não pertence a esta conta' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $function$;
REVOKE EXECUTE ON FUNCTION public.enforce_petition_client_owner() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_petition_client_owner ON public.petitions;
CREATE TRIGGER enforce_petition_client_owner BEFORE INSERT OR UPDATE OF client_id, user_id ON public.petitions
  FOR EACH ROW EXECUTE FUNCTION public.enforce_petition_client_owner();

-- 4. Consentimento dos e-mails do teste também protegido na criação do perfil
CREATE OR REPLACE FUNCTION public.protect_trial_email_preference()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('postgres','supabase_admin','service_role') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.trial_email_consented_at := NULL;
    NEW.trial_email_opted_out_at := NULL;
  ELSIF NEW.trial_email_consented_at IS DISTINCT FROM OLD.trial_email_consented_at
     OR NEW.trial_email_opted_out_at IS DISTINCT FROM OLD.trial_email_opted_out_at THEN
    RAISE EXCEPTION 'Use preference function';
  END IF;
  RETURN NEW;
END $function$;
REVOKE EXECUTE ON FUNCTION public.protect_trial_email_preference() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS protect_trial_email_preference_insert ON public.profiles;
CREATE TRIGGER protect_trial_email_preference_insert BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_trial_email_preference();