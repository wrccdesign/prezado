CREATE OR REPLACE FUNCTION public.stj_parse_data(t text, formato text)
RETURNS date LANGUAGE plpgsql IMMUTABLE SET search_path TO 'public' AS $$
BEGIN
  IF t IS NULL OR btrim(t) = '' THEN RETURN NULL; END IF;
  RETURN to_date(t, formato);
EXCEPTION WHEN others THEN RETURN NULL;
END $$;

CREATE TABLE public.stj_datasets (
  slug text PRIMARY KEY,
  titulo text NOT NULL DEFAULT '',
  listado_em timestamptz NOT NULL DEFAULT now(),
  verificado_em timestamptz
);
GRANT ALL ON public.stj_datasets TO service_role;
ALTER TABLE public.stj_datasets ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.stj_arquivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_slug text NOT NULL REFERENCES public.stj_datasets(slug),
  orgao_julgador text NOT NULL,
  resource_id text NOT NULL UNIQUE,
  nome_arquivo text NOT NULL,
  url_download text NOT NULL,
  url_pagina text NOT NULL,
  data_extracao date,
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','concluido','erro','historico')),
  tentativas integer NOT NULL DEFAULT 0,
  itens_lidos integer NOT NULL DEFAULT 0,
  itens_novos integer NOT NULL DEFAULT 0,
  itens_atualizados integer NOT NULL DEFAULT 0,
  erro text,
  descoberto_em timestamptz NOT NULL DEFAULT now(),
  processado_em timestamptz
);
CREATE INDEX stj_arquivos_dataset_idx ON public.stj_arquivos (dataset_slug, data_extracao DESC);
CREATE INDEX stj_arquivos_status_idx ON public.stj_arquivos (status, data_extracao);
GRANT SELECT ON public.stj_arquivos TO authenticated;
GRANT ALL ON public.stj_arquivos TO service_role;
ALTER TABLE public.stj_arquivos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administradores leem arquivos do STJ" ON public.stj_arquivos
  FOR SELECT TO authenticated USING ((SELECT public.has_editorial_admin_access()));

CREATE TABLE public.stj_ingestao_execucoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  origem text NOT NULL DEFAULT 'agendada',
  status text NOT NULL DEFAULT 'em_andamento' CHECK (status IN ('em_andamento','concluida','concluida_com_erros','falhou')),
  iniciado_em timestamptz NOT NULL DEFAULT now(),
  concluido_em timestamptz,
  paginas_lidas integer NOT NULL DEFAULT 0,
  arquivos_descobertos integer NOT NULL DEFAULT 0,
  arquivos_lidos jsonb NOT NULL DEFAULT '[]'::jsonb,
  itens_lidos integer NOT NULL DEFAULT 0,
  itens_novos integer NOT NULL DEFAULT 0,
  itens_atualizados integer NOT NULL DEFAULT 0,
  itens_fila integer NOT NULL DEFAULT 0,
  erros jsonb NOT NULL DEFAULT '[]'::jsonb
);
CREATE INDEX stj_ingestao_execucoes_inicio_idx ON public.stj_ingestao_execucoes (iniciado_em DESC);
GRANT SELECT ON public.stj_ingestao_execucoes TO authenticated;
GRANT ALL ON public.stj_ingestao_execucoes TO service_role;
ALTER TABLE public.stj_ingestao_execucoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administradores leem execucoes do STJ" ON public.stj_ingestao_execucoes
  FOR SELECT TO authenticated USING ((SELECT public.has_editorial_admin_access()));

CREATE TABLE public.stj_acordaos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stj_id text NOT NULL,
  numero_registro text NOT NULL,
  numero_processo text,
  sigla_classe text,
  nome_orgao_julgador text,
  ministro_relator text,
  data_decisao date,
  data_publicacao date,
  data_publicacao_original text,
  ementa text NOT NULL,
  tese_juridica text,
  tema text,
  referencias_legislativas jsonb NOT NULL DEFAULT '[]'::jsonb,
  arquivo_id uuid NOT NULL REFERENCES public.stj_arquivos(id),
  arquivo_origem text NOT NULL,
  fonte_url text NOT NULL,
  privacidade_pendente boolean NOT NULL DEFAULT false,
  ingerido_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz,
  search_tsv tsvector GENERATED ALWAYS AS (
    to_tsvector('portuguese'::regconfig, public.sem_acento(coalesce(ementa,'') || ' ' || coalesce(tese_juridica,'')))
  ) STORED,
  UNIQUE (numero_registro, stj_id)
);
CREATE INDEX stj_acordaos_arquivo_idx ON public.stj_acordaos (arquivo_id);
CREATE INDEX stj_acordaos_data_idx ON public.stj_acordaos (data_decisao DESC, id);
CREATE INDEX stj_acordaos_tsv_idx ON public.stj_acordaos USING gin (search_tsv);
GRANT SELECT ON public.stj_acordaos TO authenticated;
GRANT ALL ON public.stj_acordaos TO service_role;
ALTER TABLE public.stj_acordaos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Revisao juridica le acordaos do STJ" ON public.stj_acordaos
  FOR SELECT TO authenticated USING ((SELECT public.has_editorial_access()));

CREATE TABLE public.stj_dispositivos_monitorados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cabecalho text NOT NULL,
  artigo text,
  rotulo text NOT NULL UNIQUE,
  usado_em text NOT NULL,
  ativo boolean NOT NULL DEFAULT true
);
GRANT SELECT ON public.stj_dispositivos_monitorados TO authenticated;
GRANT ALL ON public.stj_dispositivos_monitorados TO service_role;
ALTER TABLE public.stj_dispositivos_monitorados ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Revisao juridica le dispositivos monitorados" ON public.stj_dispositivos_monitorados
  FOR SELECT TO authenticated USING ((SELECT public.has_editorial_access()));

INSERT INTO public.stj_dispositivos_monitorados (cabecalho, artigo, rotulo, usado_em) VALUES
  ('LEG:FED LEI:013105 ANO:2015','219','CPC, art. 219','Contagem de prazo'),
  ('LEG:FED LEI:013105 ANO:2015','220','CPC, art. 220','Contagem de prazo'),
  ('LEG:FED LEI:013105 ANO:2015','224','CPC, art. 224','Contagem de prazo'),
  ('LEG:FED LEI:013105 ANO:2015','229','CPC, art. 229','Contagem de prazo'),
  ('LEG:FED LEI:013105 ANO:2015','231','CPC, art. 231','Contagem de prazo'),
  ('LEG:FED LEI:013105 ANO:2015','287','CPC, art. 287','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','320','CPC, art. 320','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','337','CPC, art. 337','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','350','CPC, art. 350','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','351','CPC, art. 351','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','434','CPC, art. 434','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','523','CPC, art. 523','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','525','CPC, art. 525','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','915','CPC, art. 915','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','1003','CPC, art. 1.003','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','1007','CPC, art. 1.007','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','1010','CPC, art. 1.010','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','1015','CPC, art. 1.015','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','1022','CPC, art. 1.022','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','1023','CPC, art. 1.023','Conteúdo revisado'),
  ('LEG:FED LEI:013105 ANO:2015','1026','CPC, art. 1.026','Conteúdo revisado'),
  ('LEG:FED LEI:010406 ANO:2002','389','Código Civil, art. 389','Correção monetária e juros'),
  ('LEG:FED LEI:010406 ANO:2002','1694','Código Civil, art. 1.694','Conteúdo revisado'),
  ('LEG:FED DEL:005452 ANO:1943','775','CLT, art. 775','Contagem de prazo'),
  ('LEG:FED DEL:005452 ANO:1943','787','CLT, art. 787','Conteúdo revisado'),
  ('LEG:FED LEI:009099 ANO:1995','42','Lei 9.099/1995, art. 42','Conteúdo revisado'),
  ('LEG:FED LEI:009099 ANO:1995','12A','Lei 9.099/1995, art. 12-A','Conteúdo revisado'),
  ('LEG:FED LEI:011419 ANO:2006','4','Lei 11.419/2006, art. 4º','Contagem de prazo'),
  ('LEG:FED LEI:014905 ANO:2024',NULL,'Lei 14.905/2024','Correção monetária e juros');

CREATE TABLE public.stj_revisao_itens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  acordao_id uuid NOT NULL UNIQUE REFERENCES public.stj_acordaos(id) ON DELETE CASCADE,
  motivos text[] NOT NULL,
  dispositivos text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','sem_ajuste','exige_ajuste')),
  nota text NOT NULL DEFAULT '',
  decidido_por uuid,
  decidido_em timestamptz,
  reaberto_em timestamptz,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX stj_revisao_itens_status_idx ON public.stj_revisao_itens (status, criado_em DESC, id);
GRANT SELECT ON public.stj_revisao_itens TO authenticated;
GRANT ALL ON public.stj_revisao_itens TO service_role;
ALTER TABLE public.stj_revisao_itens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Revisao juridica le a fila do STJ" ON public.stj_revisao_itens
  FOR SELECT TO authenticated USING ((SELECT public.has_editorial_access()));

CREATE OR REPLACE FUNCTION public.stj_importar_lote(p_arquivo_id uuid, p_itens jsonb)
RETURNS jsonb LANGUAGE plpgsql SET search_path TO 'public' SET statement_timeout TO '120s' AS $$
DECLARE
  v_arq public.stj_arquivos;
  v_ids uuid[];
  v_lidos integer;
  v_novos integer;
  v_atualizados integer;
  v_fila integer := 0;
BEGIN
  SELECT * INTO v_arq FROM public.stj_arquivos WHERE id = p_arquivo_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Arquivo não registrado' USING ERRCODE = '22023'; END IF;
  IF p_itens IS NULL OR jsonb_typeof(p_itens) <> 'array' THEN RAISE EXCEPTION 'Lote inválido' USING ERRCODE = '22023'; END IF;
  v_lidos := jsonb_array_length(p_itens);

  WITH bruto AS (
    SELECT
      nullif(btrim(e->>'id'), '') AS stj_id,
      nullif(btrim(e->>'numeroRegistro'), '') AS numero_registro,
      nullif(btrim(e->>'numeroProcesso'), '') AS numero_processo,
      nullif(btrim(e->>'siglaClasse'), '') AS sigla_classe,
      nullif(btrim(e->>'nomeOrgaoJulgador'), '') AS nome_orgao_julgador,
      nullif(btrim(e->>'ministroRelator'), '') AS ministro_relator,
      public.stj_parse_data(substring(e->>'dataDecisao' from '^[0-9]{8}$'), 'YYYYMMDD') AS data_decisao,
      public.stj_parse_data(substring(e->>'dataPublicacao' from '[0-9]{2}/[0-9]{2}/[0-9]{4}'), 'DD/MM/YYYY') AS data_publicacao,
      nullif(btrim(e->>'dataPublicacao'), '') AS data_publicacao_original,
      e->>'ementa' AS ementa,
      CASE WHEN btrim(coalesce(e->>'teseJuridica', '')) = '' THEN NULL ELSE e->>'teseJuridica' END AS tese_juridica,
      CASE WHEN btrim(coalesce(e->>'tema', '')) = '' THEN NULL ELSE e->>'tema' END AS tema,
      CASE WHEN jsonb_typeof(e->'referenciasLegislativas') = 'array' THEN e->'referenciasLegislativas' ELSE '[]'::jsonb END AS referencias_legislativas
    FROM jsonb_array_elements(p_itens) AS e
  ), src AS (
    SELECT DISTINCT ON (numero_registro, stj_id) * FROM bruto
    WHERE stj_id IS NOT NULL AND numero_registro IS NOT NULL AND btrim(coalesce(ementa, '')) <> ''
  ), up AS (
    INSERT INTO public.stj_acordaos AS a (
      stj_id, numero_registro, numero_processo, sigla_classe, nome_orgao_julgador, ministro_relator,
      data_decisao, data_publicacao, data_publicacao_original, ementa, tese_juridica, tema,
      referencias_legislativas, arquivo_id, arquivo_origem, fonte_url, privacidade_pendente
    )
    SELECT s.stj_id, s.numero_registro, s.numero_processo, s.sigla_classe, s.nome_orgao_julgador, s.ministro_relator,
      s.data_decisao, s.data_publicacao, s.data_publicacao_original, s.ementa, s.tese_juridica, s.tema,
      s.referencias_legislativas, v_arq.id, v_arq.nome_arquivo, v_arq.url_pagina,
      public.decision_privacy_requires_review(jsonb_build_object('ementa', s.ementa, 'tese', s.tese_juridica, 'tema', s.tema))
    FROM src s
    ON CONFLICT (numero_registro, stj_id) DO UPDATE SET
      numero_processo = EXCLUDED.numero_processo, sigla_classe = EXCLUDED.sigla_classe,
      nome_orgao_julgador = EXCLUDED.nome_orgao_julgador, ministro_relator = EXCLUDED.ministro_relator,
      data_decisao = EXCLUDED.data_decisao, data_publicacao = EXCLUDED.data_publicacao,
      data_publicacao_original = EXCLUDED.data_publicacao_original, ementa = EXCLUDED.ementa,
      tese_juridica = EXCLUDED.tese_juridica, tema = EXCLUDED.tema,
      referencias_legislativas = EXCLUDED.referencias_legislativas, arquivo_id = EXCLUDED.arquivo_id,
      arquivo_origem = EXCLUDED.arquivo_origem, fonte_url = EXCLUDED.fonte_url,
      privacidade_pendente = EXCLUDED.privacidade_pendente, atualizado_em = now()
    WHERE (a.ementa, a.tese_juridica, a.tema, a.referencias_legislativas, a.ministro_relator, a.nome_orgao_julgador,
           a.data_decisao, a.data_publicacao, a.sigla_classe, a.numero_processo)
          IS DISTINCT FROM
          (EXCLUDED.ementa, EXCLUDED.tese_juridica, EXCLUDED.tema, EXCLUDED.referencias_legislativas, EXCLUDED.ministro_relator,
           EXCLUDED.nome_orgao_julgador, EXCLUDED.data_decisao, EXCLUDED.data_publicacao, EXCLUDED.sigla_classe, EXCLUDED.numero_processo)
      AND coalesce((SELECT f.data_extracao FROM public.stj_arquivos f WHERE f.id = a.arquivo_id), '0001-01-01'::date)
          <= coalesce(v_arq.data_extracao, '9999-12-31'::date)
    RETURNING a.id, (xmax = 0) AS novo
  )
  SELECT coalesce(array_agg(id), '{}'), count(*) FILTER (WHERE novo), count(*) FILTER (WHERE NOT novo)
    INTO v_ids, v_novos, v_atualizados FROM up;

  WITH alvo AS (
    SELECT a.id,
      array_remove(ARRAY[
        CASE WHEN a.tema IS NOT NULL THEN 'tema' END,
        CASE WHEN a.tese_juridica IS NOT NULL THEN 'tese_juridica' END,
        CASE WHEN cardinality(d.disp) > 0 THEN 'lei_monitorada' END
      ], NULL) AS motivos,
      d.disp
    FROM public.stj_acordaos a
    CROSS JOIN LATERAL (
      SELECT coalesce(array_agg(DISTINCT m.rotulo ORDER BY m.rotulo), '{}') AS disp
      FROM jsonb_array_elements_text(a.referencias_legislativas) AS r(txt)
      JOIN public.stj_dispositivos_monitorados m
        ON m.ativo AND starts_with(r.txt, m.cabecalho)
       AND (m.artigo IS NULL OR m.artigo IN (
             SELECT ltrim(x[1], '0') FROM regexp_matches(r.txt, 'ART:([0-9]+[A-Z]?)', 'g') AS x))
    ) d
    WHERE a.id = ANY (v_ids)
  ), fila AS (
    INSERT INTO public.stj_revisao_itens AS i (acordao_id, motivos, dispositivos)
    SELECT id, motivos, disp FROM alvo WHERE cardinality(motivos) > 0
    ON CONFLICT (acordao_id) DO UPDATE SET
      motivos = EXCLUDED.motivos, dispositivos = EXCLUDED.dispositivos,
      status = 'pendente', reaberto_em = now()
    WHERE (i.motivos, i.dispositivos) IS DISTINCT FROM (EXCLUDED.motivos, EXCLUDED.dispositivos)
    RETURNING 1
  )
  SELECT count(*) INTO v_fila FROM fila;

  RETURN jsonb_build_object('lidos', v_lidos, 'novos', v_novos, 'atualizados', v_atualizados, 'fila', v_fila);
END $$;
REVOKE EXECUTE ON FUNCTION public.stj_importar_lote(uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.stj_importar_lote(uuid, jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.stj_registrar_revisao(p_item_id uuid, p_status text, p_nota text DEFAULT '')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_editorial_access() THEN RAISE EXCEPTION 'Acesso editorial necessário' USING ERRCODE = '42501'; END IF;
  IF p_status NOT IN ('sem_ajuste', 'exige_ajuste') THEN RAISE EXCEPTION 'Decisão inválida' USING ERRCODE = '22023'; END IF;
  IF length(coalesce(p_nota, '')) > 4000 THEN RAISE EXCEPTION 'Nota longa demais' USING ERRCODE = '22023'; END IF;
  IF p_status = 'exige_ajuste' AND length(btrim(coalesce(p_nota, ''))) < 10 THEN
    RAISE EXCEPTION 'Descreva o ajuste necessário' USING ERRCODE = '22023';
  END IF;
  UPDATE public.stj_revisao_itens
     SET status = p_status, nota = btrim(coalesce(p_nota, '')), decidido_por = auth.uid(), decidido_em = now()
   WHERE id = p_item_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item inexistente' USING ERRCODE = '22023'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.stj_registrar_revisao(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.stj_registrar_revisao(uuid, text, text) TO authenticated, service_role;