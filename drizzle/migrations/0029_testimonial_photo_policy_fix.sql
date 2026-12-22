DROP POLICY "Visitors read published testimonial photos" ON storage.objects;
DROP POLICY "Accounts read visible testimonial photos" ON storage.objects;
CREATE POLICY "Visitors read published testimonial photos" ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'testimonial-photos' AND EXISTS (SELECT 1 FROM public.testimonials t WHERE t.photo_path = objects.name));
CREATE POLICY "Accounts read visible testimonial photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'testimonial-photos' AND (EXISTS (SELECT 1 FROM public.testimonials t WHERE t.photo_path = objects.name)
    OR (select public.has_role((select auth.uid()), 'admin'))));