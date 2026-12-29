CREATE OR REPLACE FUNCTION public.stj_buscar_publico(
  p_consulta text DEFAULT NULL,
  p_orgao text DEFAULT NULL,
  p_limite integer DEFAULT 20,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  id uuid, numero_registro text, numero_processo text, sigla_classe text,
  nome_orgao_julgador text, ministro_relator text, data_decisao date, data_publicacao date,
  ementa text, tese_juridica text, tema text, fonte_url text, total bigint
)
LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  WITH q AS (
    SELECT CASE WHEN btrim(coalesce(p_consulta, '')) = '' THEN NULL
                ELSE websearch_to_tsquery('portuguese', public.sem_acento(p_consulta)) END AS tsq
  )
  SELECT a.id, a.numero_registro, a.numero_processo, a.sigla_classe,
         a.nome_orgao_julgador, a.ministro_relator, a.data_decisao, a.data_publicacao,
         a.ementa, a.tese_juridica, a.tema, a.fonte_url, count(*) OVER () AS total
  FROM public.stj_acordaos a, q
  WHERE NOT a.privacidade_pendente
    AND (q.tsq IS NULL OR a.search_tsv @@ q.tsq)
    AND (p_orgao IS NULL OR a.nome_orgao_julgador = p_orgao)
  ORDER BY CASE WHEN q.tsq IS NULL THEN 0 ELSE ts_rank(a.search_tsv, q.tsq) END DESC,
           a.data_decisao DESC NULLS LAST, a.id
  LIMIT least(greatest(coalesce(p_limite, 20), 1), 50)
  OFFSET greatest(coalesce(p_offset, 0), 0)
$$;
REVOKE ALL ON FUNCTION public.stj_buscar_publico(text, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.stj_buscar_publico(text, text, integer, integer) TO service_role;