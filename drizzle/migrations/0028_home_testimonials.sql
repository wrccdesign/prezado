CREATE TABLE public.site_sections (
  key text PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_sections TO anon, authenticated;
GRANT UPDATE ON public.site_sections TO authenticated;
GRANT ALL ON public.site_sections TO service_role;
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads site sections" ON public.site_sections FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins update site sections" ON public.site_sections FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE TRIGGER site_sections_set_updated_at BEFORE UPDATE ON public.site_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
INSERT INTO public.site_sections (key, enabled) VALUES ('home_testimonials', false);

CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  quote text NOT NULL,
  photo_path text,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT false,
  consent_confirmed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX testimonials_published_position_idx ON public.testimonials (published, position, created_at);
CREATE UNIQUE INDEX testimonials_photo_path_idx ON public.testimonials (photo_path) WHERE photo_path IS NOT NULL;

CREATE OR REPLACE FUNCTION public.validate_testimonial() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.name := btrim(NEW.name);
  NEW.role := btrim(NEW.role);
  NEW.company := btrim(NEW.company);
  NEW.quote := btrim(NEW.quote);
  IF char_length(NEW.name) NOT BETWEEN 2 AND 80 THEN RAISE EXCEPTION 'testimonial_name_length'; END IF;
  IF char_length(NEW.role) > 80 OR char_length(NEW.company) > 80 THEN RAISE EXCEPTION 'testimonial_role_length'; END IF;
  IF char_length(NEW.quote) NOT BETWEEN 20 AND 600 THEN RAISE EXCEPTION 'testimonial_quote_length'; END IF;
  IF NEW.photo_path IS NOT NULL AND NEW.photo_path !~ '^[a-f0-9-]{36}\.webp$' THEN RAISE EXCEPTION 'testimonial_photo_path'; END IF;
  IF NEW.published AND NOT NEW.consent_confirmed THEN RAISE EXCEPTION 'testimonial_consent_required'; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER testimonials_validate BEFORE INSERT OR UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.validate_testimonial();

GRANT SELECT ON public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors read published testimonials" ON public.testimonials FOR SELECT TO anon
  USING (published AND EXISTS (SELECT 1 FROM public.site_sections s WHERE s.key = 'home_testimonials' AND s.enabled));
CREATE POLICY "Accounts read published testimonials, admins read all" ON public.testimonials FOR SELECT TO authenticated
  USING ((published AND EXISTS (SELECT 1 FROM public.site_sections s WHERE s.key = 'home_testimonials' AND s.enabled))
    OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins insert testimonials" ON public.testimonials FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update testimonials" ON public.testimonials FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete testimonials" ON public.testimonials FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Visitors read published testimonial photos" ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'testimonial-photos' AND EXISTS (SELECT 1 FROM public.testimonials t WHERE t.photo_path = name));
CREATE POLICY "Accounts read visible testimonial photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'testimonial-photos' AND (EXISTS (SELECT 1 FROM public.testimonials t WHERE t.photo_path = name)
    OR (select public.has_role((select auth.uid()), 'admin'))));
CREATE POLICY "Admins upload testimonial photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'testimonial-photos' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete testimonial photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'testimonial-photos' AND (select public.has_role((select auth.uid()), 'admin')));