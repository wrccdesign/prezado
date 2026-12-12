CREATE OR REPLACE FUNCTION public.has_escritorio_plan(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _uid IS NOT NULL AND (public.get_user_plan(_uid,'live') = 'escritorio' OR public.get_user_plan(_uid,'sandbox') = 'escritorio');
$$;

DROP POLICY IF EXISTS "Users can upload own logo" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own logo" ON storage.objects;
CREATE POLICY "Users can upload own logo" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'office-logos' AND (auth.uid())::text = (storage.foldername(name))[1] AND public.has_escritorio_plan(auth.uid()));
CREATE POLICY "Users can update own logo" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'office-logos' AND (auth.uid())::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'office-logos' AND (auth.uid())::text = (storage.foldername(name))[1] AND public.has_escritorio_plan(auth.uid()));

CREATE OR REPLACE FUNCTION public.enforce_office_branding_plan()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_escritorio_plan(NEW.user_id) THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.office_address IS NOT NULL OR NEW.office_phone IS NOT NULL OR NEW.office_email IS NOT NULL OR NEW.office_logo_url IS NOT NULL THEN
      RAISE EXCEPTION 'O timbre do escritório exige o plano Escritório' USING ERRCODE = '42501';
    END IF;
  ELSIF (NEW.office_address IS DISTINCT FROM OLD.office_address AND NEW.office_address IS NOT NULL)
     OR (NEW.office_phone IS DISTINCT FROM OLD.office_phone AND NEW.office_phone IS NOT NULL)
     OR (NEW.office_email IS DISTINCT FROM OLD.office_email AND NEW.office_email IS NOT NULL)
     OR (NEW.office_logo_url IS DISTINCT FROM OLD.office_logo_url AND NEW.office_logo_url IS NOT NULL) THEN
    RAISE EXCEPTION 'O timbre do escritório exige o plano Escritório' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS enforce_office_branding_plan ON public.profiles;
CREATE TRIGGER enforce_office_branding_plan BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.enforce_office_branding_plan();