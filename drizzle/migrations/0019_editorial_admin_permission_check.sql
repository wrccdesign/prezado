CREATE FUNCTION public.has_editorial_admin_access() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT auth.uid() IS NOT NULL AND public.has_role(auth.uid(),'admin'); $$;
REVOKE ALL ON FUNCTION public.has_editorial_admin_access() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_editorial_admin_access() TO authenticated,service_role;
ALTER POLICY editorial_reviewers_read ON public.editorial_reviewers USING (user_id=(select auth.uid()) OR (select public.has_editorial_admin_access()));
ALTER POLICY editorial_reviewers_create ON public.editorial_reviewers WITH CHECK ((select public.has_editorial_admin_access()));
ALTER POLICY editorial_reviewers_update ON public.editorial_reviewers USING ((select public.has_editorial_admin_access())) WITH CHECK ((select public.has_editorial_admin_access()));