CREATE OR REPLACE FUNCTION public.stj_buscar_publico_com_filtros(
  p_consulta text DEFAULT NULL,
  p_orgao text DEFAULT NULL,
  p_limite integer DEFAULT 20,
  p_offset integer DEFAULT 0,
  p_orgao_julgador text DEFAULT NULL,
  p_data_de date DEFAULT NULL,
  p_data_ate date DEFAULT NULL
)
RETURNS TABLE(
  id uuid,
  numero_registro text,
  numero_processo text,
  sigla_classe text,
  nome_orgao_julgador text,
  ministro_relator text,
  data_decisao date,
  data_publicacao date,
  data_publicacao_original text,
  ementa text,
  tese_juridica text,
  tema text,
  fonte_url text,
  total bigint
)
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  WITH entrada AS (
    SELECT NULLIF(btrim(coalesce(p_consulta, '')), '') AS raw
  ),
  q AS (
    SELECT
      raw,
      CASE
        WHEN raw IS NULL THEN NULL
        ELSE websearch_to_tsquery('portuguese', public.sem_acento(raw))
      END AS tsq,
      CASE
        WHEN raw ~ '^[0-9/\-\.\s]+$'
         AND length(regexp_replace(raw, '[^0-9]', '', 'g')) BETWEEN 8 AND 12
        THEN regexp_replace(raw, '[^0-9]', '', 'g')
        ELSE NULL
      END AS reg_digits,
      CASE
        WHEN raw ~* '^(?:(?:repdjen|djen|dje|dj)[\s,:-]*)?(?:data\s*:\s*)?(?:\d{2}/\d{2}/\d{4}|\d{4}-\d{2}-\d{2})?$'
         AND (
           raw ~* '(repdjen|djen|dje|dj)\y'
           OR raw ~ '\d{2}/\d{2}/\d{4}'
           OR raw ~ '\d{4}-\d{2}-\d{2}'
         )
        THEN true
        ELSE false
      END AS is_pub,
      upper((regexp_match(raw, '^(repdjen|djen|dje|dj)\y', 'i'))[1]) AS pub_diario,
      CASE
        WHEN raw ~ '\d{2}/\d{2}/\d{4}' THEN (regexp_match(raw, '(\d{2}/\d{2}/\d{4})'))[1]
        WHEN raw ~ '\d{4}-\d{2}-\d{2}' THEN
          substring((regexp_match(raw, '(\d{4}-\d{2}-\d{2})'))[1] from 9 for 2) || '/' ||
          substring((regexp_match(raw, '(\d{4}-\d{2}-\d{2})'))[1] from 6 for 2) || '/' ||
          substring((regexp_match(raw, '(\d{4}-\d{2}-\d{2})'))[1] from 1 for 4)
        ELSE NULL
      END AS pub_br
    FROM entrada
  )
  SELECT a.id, a.numero_registro, a.numero_processo, a.sigla_classe,
         a.nome_orgao_julgador, a.ministro_relator, a.data_decisao, a.data_publicacao,
         a.data_publicacao_original, a.ementa, a.tese_juridica, a.tema, a.fonte_url,
         count(*) OVER () AS total
  FROM public.stj_acordaos a, q
  WHERE NOT a.privacidade_pendente
    AND (
      q.raw IS NULL
      OR (
        q.reg_digits IS NOT NULL
        AND (
          a.numero_registro = q.reg_digits
          OR (length(q.reg_digits) < 12 AND a.numero_registro LIKE q.reg_digits || '%')
        )
      )
      OR (
        q.is_pub
        AND (q.pub_diario IS NULL OR upper(coalesce(a.data_publicacao_original, '')) LIKE q.pub_diario || '%')
        AND (
          q.pub_br IS NULL
          OR coalesce(a.data_publicacao_original, '') LIKE '%' || q.pub_br || '%'
          OR to_char(a.data_publicacao, 'DD/MM/YYYY') = q.pub_br
        )
      )
      OR (q.reg_digits IS NULL AND NOT q.is_pub AND a.search_tsv @@ q.tsq)
    )
    AND (p_orgao IS NULL OR a.nome_orgao_julgador = p_orgao)
    AND (
      p_orgao_julgador IS NULL
      OR a.nome_orgao_julgador IS NULL
      OR strpos(public.sem_acento(a.nome_orgao_julgador), public.sem_acento(p_orgao_julgador)) > 0
    )
    AND (p_data_de IS NULL OR a.data_decisao IS NULL OR a.data_decisao >= p_data_de)
    AND (p_data_ate IS NULL OR a.data_decisao IS NULL OR a.data_decisao <= p_data_ate)
  ORDER BY
    CASE
      WHEN q.raw IS NULL THEN 0
      WHEN q.reg_digits IS NOT NULL AND a.numero_registro = q.reg_digits THEN 2
      WHEN q.is_pub THEN 1
      WHEN q.tsq IS NOT NULL THEN ts_rank(a.search_tsv, q.tsq)
      ELSE 0
    END DESC,
    a.data_decisao DESC NULLS LAST,
    a.id
  LIMIT least(greatest(coalesce(p_limite, 20), 1), 50)
  OFFSET greatest(coalesce(p_offset, 0), 0)
$function$;

REVOKE ALL ON FUNCTION public.stj_buscar_publico_com_filtros(text, text, integer, integer, text, date, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.stj_buscar_publico_com_filtros(text, text, integer, integer, text, date, date) TO service_role;

CREATE OR REPLACE FUNCTION public.stj_buscar_publico(
  p_consulta text DEFAULT NULL,
  p_orgao text DEFAULT NULL,
  p_limite integer DEFAULT 20,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  id uuid,
  numero_registro text,
  numero_processo text,
  sigla_classe text,
  nome_orgao_julgador text,
  ministro_relator text,
  data_decisao date,
  data_publicacao date,
  data_publicacao_original text,
  ementa text,
  tese_juridica text,
  tema text,
  fonte_url text,
  total bigint
)
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT * FROM public.stj_buscar_publico_com_filtros(
    p_consulta, p_orgao, p_limite, p_offset, NULL, NULL, NULL
  );
$function$;

REVOKE ALL ON FUNCTION public.stj_buscar_publico(text, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.stj_buscar_publico(text, text, integer, integer) TO service_role;
COMMENT ON FUNCTION public.stj_buscar_publico(text, text, integer, integer) IS 'DEPRECATED: mantida para compatibilidade; use stj_buscar_publico_com_filtros.';