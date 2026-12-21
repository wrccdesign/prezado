ALTER TABLE public.profiles ADD COLUMN avatar_url text;
CREATE OR REPLACE FUNCTION public.validate_profile_avatar() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.avatar_url IS NOT NULL AND NEW.avatar_url !~ ('^' || NEW.user_id::text || '/[a-f0-9-]{36}\.webp$') THEN
  RAISE EXCEPTION 'Caminho de foto inválido' USING ERRCODE = '22023';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER validate_profile_avatar BEFORE INSERT OR UPDATE OF avatar_url, user_id ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.validate_profile_avatar();
CREATE POLICY "Users read own avatars" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users upload own avatars" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users update own avatars" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text) WITH CHECK (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users delete own avatars" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);