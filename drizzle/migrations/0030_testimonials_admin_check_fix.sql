DROP POLICY "Accounts read visible testimonial photos" ON storage.objects;
DROP POLICY "Admins upload testimonial photos" ON storage.objects;
DROP POLICY "Admins delete testimonial photos" ON storage.objects;
CREATE POLICY "Accounts read visible testimonial photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'testimonial-photos' AND (EXISTS (SELECT 1 FROM public.testimonials t WHERE t.photo_path = objects.name)
    OR (select public.has_editorial_admin_access())));
CREATE POLICY "Admins upload testimonial photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'testimonial-photos' AND (select public.has_editorial_admin_access()));
CREATE POLICY "Admins delete testimonial photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'testimonial-photos' AND (select public.has_editorial_admin_access()));

DROP POLICY "Admins update site sections" ON public.site_sections;
CREATE POLICY "Admins update site sections" ON public.site_sections FOR UPDATE TO authenticated
  USING ((select public.has_editorial_admin_access())) WITH CHECK ((select public.has_editorial_admin_access()));

DROP POLICY "Accounts read published testimonials, admins read all" ON public.testimonials;
DROP POLICY "Admins insert testimonials" ON public.testimonials;
DROP POLICY "Admins update testimonials" ON public.testimonials;
DROP POLICY "Admins delete testimonials" ON public.testimonials;
CREATE POLICY "Accounts read published testimonials, admins read all" ON public.testimonials FOR SELECT TO authenticated
  USING ((published AND EXISTS (SELECT 1 FROM public.site_sections s WHERE s.key = 'home_testimonials' AND s.enabled))
    OR (select public.has_editorial_admin_access()));
CREATE POLICY "Admins insert testimonials" ON public.testimonials FOR INSERT TO authenticated
  WITH CHECK ((select public.has_editorial_admin_access()));
CREATE POLICY "Admins update testimonials" ON public.testimonials FOR UPDATE TO authenticated
  USING ((select public.has_editorial_admin_access())) WITH CHECK ((select public.has_editorial_admin_access()));
CREATE POLICY "Admins delete testimonials" ON public.testimonials FOR DELETE TO authenticated
  USING ((select public.has_editorial_admin_access()));

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.testimonials, public.site_sections FROM anon;
REVOKE INSERT, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.site_sections FROM authenticated;