DROP POLICY IF EXISTS "Visitors read published testimonial photos" ON storage.objects;
DROP POLICY IF EXISTS "Accounts read visible testimonial photos" ON storage.objects;

CREATE POLICY "Visitors read published testimonial photos" ON storage.objects
  FOR SELECT TO anon
  USING (
    bucket_id = 'testimonial-photos'
    AND EXISTS (
      SELECT 1 FROM public.testimonials t
      WHERE t.photo_path = objects.name AND t.published AND t.consent_confirmed
    )
    AND EXISTS (
      SELECT 1 FROM public.site_sections s
      WHERE s.key = 'home_testimonials' AND s.enabled
    )
  );

CREATE POLICY "Accounts read visible testimonial photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'testimonial-photos'
    AND (
      (SELECT public.has_editorial_admin_access())
      OR (
        EXISTS (
          SELECT 1 FROM public.testimonials t
          WHERE t.photo_path = objects.name AND t.published AND t.consent_confirmed
        )
        AND EXISTS (
          SELECT 1 FROM public.site_sections s
          WHERE s.key = 'home_testimonials' AND s.enabled
        )
      )
    )
  );