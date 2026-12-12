DROP POLICY IF EXISTS "users can insert own usage" ON public.usage_tracking;
CREATE POLICY "users can record own diagnosis teaser" ON public.usage_tracking FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND action = 'diagnostico_completo_free');
REVOKE INSERT, UPDATE, DELETE ON public.usage_tracking FROM PUBLIC, anon, authenticated;
GRANT INSERT (user_id, action) ON public.usage_tracking TO authenticated;
GRANT SELECT ON public.usage_tracking TO authenticated;
GRANT ALL ON public.usage_tracking TO service_role;
COMMENT ON TABLE public.usage_tracking IS 'Authoritative metered usage is written only by service_role. Authenticated clients may only record their own diagnostico_completo_free teaser using server-default timestamps; they cannot fabricate analysis or refinement credits.';