REVOKE ALL ON public.legislacao_normas, public.legislacao_artigos FROM anon, authenticated, PUBLIC;
GRANT ALL ON public.legislacao_normas, public.legislacao_artigos TO service_role;