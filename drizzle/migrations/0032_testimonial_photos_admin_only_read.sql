DROP POLICY IF EXISTS "Visitors read published testimonial photos" ON storage.objects;
DROP POLICY IF EXISTS "Accounts read visible testimonial photos" ON storage.objects;

CREATE POLICY "Admins read testimonial photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'testimonial-photos'
    AND (SELECT auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'
    )
  );