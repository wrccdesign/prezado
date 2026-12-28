REVOKE EXECUTE ON FUNCTION public.search_decisions(text, text, text, text, text, boolean, integer, integer, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_decisions(text, text, text, text, text, boolean, integer, integer, boolean) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.search_decisions_vector(extensions.vector, double precision, integer, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_decisions_vector(extensions.vector, double precision, integer, boolean) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.search_sumulas(text, text, text, integer, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_sumulas(text, text, text, integer, boolean) TO authenticated, service_role;