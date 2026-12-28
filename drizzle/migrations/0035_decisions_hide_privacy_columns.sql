REVOKE SELECT ON public.decisions FROM anon, authenticated;
GRANT SELECT (
  id, external_id, source, tribunal, instancia, uf, comarca, vara, numero_processo,
  data_decisao, relator, tipo_decisao, resultado, resultado_descricao, temas_juridicos,
  ramos_direito, ementa, full_text, argumentos_principais, legislacao_citada,
  jurisprudencias_citadas, autor_recorrente, reu_recorrido, comarca_pequena, resumo_ia,
  embedding, upvotes, view_count, score_utilidade, verified, source_url, created_at,
  updated_at, orgao_julgador, cached_at, search_tsv
) ON public.decisions TO anon, authenticated;

-- As buscas filtram por privacy_status dentro da função e devolvem só colunas públicas.
ALTER FUNCTION public.search_decisions(text, text, text, text, text, boolean, integer, integer, boolean) SECURITY DEFINER;
ALTER FUNCTION public.search_decisions_vector(extensions.vector, double precision, integer, boolean) SECURITY DEFINER;

COMMENT ON COLUMN public.decisions.privacy_status IS 'Interno: legível apenas pelo servidor (service_role).';
COMMENT ON COLUMN public.decisions.privacy_checked_at IS 'Interno: legível apenas pelo servidor (service_role).';