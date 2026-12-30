-- Private, resumable TRF4 ingestion. No public reader, scheduling or publication.
CREATE TABLE public.trf4_ciclos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), inicio date NOT NULL, fim date NOT NULL,
 origem text NOT NULL CHECK (origem IN ('piloto','mensal')), status text NOT NULL DEFAULT 'pendente'
 CHECK (status IN ('pendente','em_andamento','interrompido','concluido')),
 proxima_pagina integer NOT NULL DEFAULT 1, total_paginas integer, total_itens integer,
 sessao jsonb NOT NULL DEFAULT '{}', erro text, criado_em timestamptz NOT NULL DEFAULT now(),
 concluido_em timestamptz, CHECK(inicio<=fim), UNIQUE(inicio,fim)
);
CREATE TABLE public.trf4_controle (
 chave boolean PRIMARY KEY DEFAULT true CHECK(chave), ciclo_id uuid REFERENCES public.trf4_ciclos(id),
 token uuid, expira_em timestamptz, ultimo_acesso timestamptz, requisicao_aberta boolean NOT NULL DEFAULT false
);
INSERT INTO public.trf4_controle(chave) VALUES(true);
CREATE INDEX trf4_controle_ciclo_idx ON public.trf4_controle(ciclo_id);
CREATE TABLE public.trf4_paginas (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ciclo_id uuid NOT NULL REFERENCES public.trf4_ciclos(id),
 pagina integer NOT NULL, total_paginas integer NOT NULL, total_itens integer NOT NULL,
 identificadores text[] NOT NULL, itens_novos integer NOT NULL, itens_atualizados integer NOT NULL,
 bytes integer NOT NULL, duracao_ms integer NOT NULL, confirmada_em timestamptz NOT NULL DEFAULT now(),
 UNIQUE(ciclo_id,pagina)
);
CREATE TABLE public.trf4_acordaos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), id_jurisprudencia text NOT NULL UNIQUE,
 numero_processo text NOT NULL, classe text, uf text, orgao_julgador text, relator text,
 data_julgamento date, data_publicacao date NOT NULL, ementa text NOT NULL, dispositivo text NOT NULL,
 fonte_url text NOT NULL, privacidade_pendente boolean NOT NULL DEFAULT true,
 conteudo_hash text NOT NULL, ciclo_id uuid NOT NULL REFERENCES public.trf4_ciclos(id),
 ingerido_em timestamptz NOT NULL DEFAULT now(), atualizado_em timestamptz NOT NULL DEFAULT now(),
 search_tsv tsvector GENERATED ALWAYS AS (to_tsvector('portuguese',coalesce(ementa,'') || ' ' || numero_processo)) STORED
);
CREATE INDEX trf4_acordaos_ciclo_idx ON public.trf4_acordaos(ciclo_id);
CREATE INDEX trf4_acordaos_publicacao_idx ON public.trf4_acordaos(data_publicacao DESC,id);
CREATE INDEX trf4_acordaos_search_idx ON public.trf4_acordaos USING gin(search_tsv);
CREATE TABLE public.trf4_versoes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), acordao_id uuid NOT NULL REFERENCES public.trf4_acordaos(id),
 ciclo_id uuid NOT NULL REFERENCES public.trf4_ciclos(id), conteudo_hash text NOT NULL,
 snapshot jsonb NOT NULL, registrado_em timestamptz NOT NULL DEFAULT now(), UNIQUE(acordao_id,conteudo_hash)
);
CREATE INDEX trf4_versoes_ciclo_idx ON public.trf4_versoes(ciclo_id);
CREATE TABLE public.trf4_execucoes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ciclo_id uuid NOT NULL REFERENCES public.trf4_ciclos(id),
 token uuid NOT NULL, status text NOT NULL DEFAULT 'em_andamento', paginas_lidas integer NOT NULL DEFAULT 0,
 itens_novos integer NOT NULL DEFAULT 0, itens_atualizados integer NOT NULL DEFAULT 0,
 erro text, iniciado_em timestamptz NOT NULL DEFAULT now(), concluido_em timestamptz
);
CREATE INDEX trf4_execucoes_ciclo_idx ON public.trf4_execucoes(ciclo_id,iniciado_em DESC);
GRANT ALL ON public.trf4_ciclos, public.trf4_controle, public.trf4_paginas, public.trf4_acordaos, public.trf4_versoes, public.trf4_execucoes TO service_role;
REVOKE ALL ON public.trf4_ciclos, public.trf4_controle, public.trf4_paginas, public.trf4_acordaos, public.trf4_versoes, public.trf4_execucoes FROM anon, authenticated;
ALTER TABLE public.trf4_ciclos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trf4_controle ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trf4_paginas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trf4_acordaos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trf4_versoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trf4_execucoes ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.trf4_iniciar(p_inicio date,p_fim date,p_origem text) RETURNS uuid
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v uuid;
BEGIN
 IF p_inicio IS NULL OR p_fim IS NULL OR p_inicio>p_fim OR p_origem NOT IN ('piloto','mensal') OR p_fim-p_inicio>31 THEN RAISE EXCEPTION 'Período inválido'; END IF;
 IF p_origem='mensal' AND (p_inicio<>date_trunc('month',(now() AT TIME ZONE 'America/Sao_Paulo')-interval '1 month')::date OR p_fim<>date_trunc('month',now() AT TIME ZONE 'America/Sao_Paulo')::date-1) THEN RAISE EXCEPTION 'Somente mês anterior'; END IF;
 INSERT INTO trf4_ciclos(inicio,fim,origem) VALUES(p_inicio,p_fim,p_origem) ON CONFLICT(inicio,fim) DO NOTHING;
 SELECT id INTO v FROM trf4_ciclos WHERE inicio=p_inicio AND fim=p_fim;
 RETURN v;
END $$;

CREATE FUNCTION public.trf4_reservar(p_ciclo uuid,p_retomar boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE c trf4_controle%rowtype; r trf4_ciclos%rowtype; t uuid:=gen_random_uuid();
BEGIN
 SELECT * INTO c FROM trf4_controle WHERE chave FOR UPDATE;
 SELECT * INTO r FROM trf4_ciclos WHERE id=p_ciclo FOR UPDATE;
 IF r.id IS NULL THEN RAISE EXCEPTION 'Ciclo não encontrado'; END IF;
 IF c.token IS NOT NULL AND c.expira_em>clock_timestamp() THEN RETURN jsonb_build_object('ocupado',true); END IF;
 IF c.token IS NOT NULL THEN
   UPDATE trf4_ciclos SET status='interrompido',erro='Reserva expirada; conferência e retomada manual necessárias' WHERE id=c.ciclo_id;
   UPDATE trf4_execucoes SET status='interrompido',erro='Reserva expirada',concluido_em=now() WHERE token=c.token AND concluido_em IS NULL;
   UPDATE trf4_controle SET token=NULL,expira_em=NULL,requisicao_aberta=false WHERE chave;
   IF c.ciclo_id=p_ciclo THEN r.status:='interrompido'; END IF;
 END IF;
 IF r.status='concluido' THEN RETURN jsonb_build_object('concluido',true); END IF;
 IF r.status='interrompido' AND NOT p_retomar THEN RETURN jsonb_build_object('interrompido',true); END IF;
 IF EXISTS(SELECT 1 FROM trf4_ciclos WHERE id<>p_ciclo AND status IN ('pendente','em_andamento','interrompido')) THEN RAISE EXCEPTION 'Existe outro ciclo não concluído'; END IF;
 UPDATE trf4_controle SET ciclo_id=p_ciclo,token=t,expira_em=clock_timestamp()+interval '5 minutes',requisicao_aberta=false WHERE chave;
 UPDATE trf4_ciclos SET status='em_andamento',erro=NULL WHERE id=p_ciclo;
 INSERT INTO trf4_execucoes(ciclo_id,token) VALUES(p_ciclo,t);
 RETURN jsonb_build_object('token',t,'ciclo',to_jsonb(r));
END $$;

CREATE FUNCTION public.trf4_requisicao(p_token uuid,p_concluida boolean DEFAULT false) RETURNS integer
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE c trf4_controle%rowtype; espera integer;
BEGIN
 SELECT * INTO c FROM trf4_controle WHERE chave FOR UPDATE;
 IF p_token IS NULL OR c.token IS DISTINCT FROM p_token OR c.expira_em<clock_timestamp() THEN RAISE EXCEPTION 'Reserva inválida'; END IF;
 IF p_concluida THEN
   IF NOT c.requisicao_aberta THEN RAISE EXCEPTION 'Nenhum acesso em andamento'; END IF;
   UPDATE trf4_controle SET ultimo_acesso=clock_timestamp(),requisicao_aberta=false WHERE chave;
   RETURN 0;
 END IF;
 IF c.requisicao_aberta THEN RAISE EXCEPTION 'Acesso concorrente'; END IF;
 espera:=greatest(0,ceil(extract(epoch FROM (c.ultimo_acesso+interval '3 seconds'-clock_timestamp()))*1000)::integer);
 IF espera=0 THEN UPDATE trf4_controle SET ultimo_acesso=clock_timestamp(),requisicao_aberta=true WHERE chave; END IF;
 RETURN espera;
END $$;

CREATE FUNCTION public.trf4_confirmar_pagina(p_token uuid,p_pagina integer,p_total_paginas integer,p_total_itens integer,p_itens jsonb,p_sessao jsonb,p_bytes integer,p_duracao_ms integer) RETURNS jsonb
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE c trf4_controle%rowtype; r trf4_ciclos%rowtype; a jsonb; ids text[]; novos integer:=0; atualizados integer:=0; v uuid; h text; antigo text; registro jsonb;
BEGIN
 SELECT * INTO c FROM trf4_controle WHERE chave FOR UPDATE;
 IF p_token IS NULL OR c.token IS DISTINCT FROM p_token OR c.expira_em<clock_timestamp() OR c.requisicao_aberta THEN RAISE EXCEPTION 'Reserva inválida ou acesso não concluído'; END IF;
 SELECT * INTO r FROM trf4_ciclos WHERE id=c.ciclo_id FOR UPDATE;
 IF jsonb_typeof(p_itens)<>'array' OR jsonb_array_length(p_itens)>100 OR p_pagina<>r.proxima_pagina OR p_total_paginas<0 OR p_total_itens<0 OR p_total_paginas<>ceil(p_total_itens/100.0) OR p_pagina>greatest(1,p_total_paginas) THEN RAISE EXCEPTION 'Página ou total inválido'; END IF;
 IF (r.total_itens IS NOT NULL AND (r.total_itens<>p_total_itens OR r.total_paginas<>p_total_paginas)) OR jsonb_array_length(p_itens)<>least(100,greatest(0,p_total_itens-100*(p_pagina-1))) THEN RAISE EXCEPTION 'Total divergente'; END IF;
 SELECT array_agg(x->>'id') INTO ids FROM jsonb_array_elements(p_itens) x;
 IF cardinality(ids)<>(SELECT count(DISTINCT x) FROM unnest(ids) x) OR EXISTS(SELECT 1 FROM trf4_paginas WHERE ciclo_id=r.id AND identificadores && ids) THEN RAISE EXCEPTION 'Identificador repetido'; END IF;
 FOR a IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
   IF coalesce(a->>'id','')!~'^[0-9]+$' OR coalesce(a->>'processo','')!~'^[0-9]{7}-[0-9]{2}\.[0-9]{4}\.4\.04\.[0-9]{4}$' OR a->>'tipo' IS DISTINCT FROM 'Acórdão' OR coalesce(btrim(a->>'ementa'),'')='' OR coalesce(btrim(a->>'decisao'),'')='' OR a->>'fonte' IS DISTINCT FROM 'https://jurisprudencia.trf4.jus.br/eproc2trf4/externo_controlador.php?acao=jurisprudencia@jurisprudencia/download_inteiro_teor&id_jurisprudencia='||(a->>'id') THEN RAISE EXCEPTION 'Registro inválido'; END IF;
   IF (a->>'publicacao')::date NOT BETWEEN r.inicio AND r.fim THEN RAISE EXCEPTION 'Publicação fora do período'; END IF;
   registro:=a-'privacidade_pendente'; h:=encode(sha256(convert_to(registro::text,'UTF8')),'hex');
   SELECT id,conteudo_hash INTO v,antigo FROM trf4_acordaos WHERE id_jurisprudencia=a->>'id';
   IF v IS NULL THEN
     INSERT INTO trf4_acordaos(id_jurisprudencia,numero_processo,classe,uf,orgao_julgador,relator,data_julgamento,data_publicacao,ementa,dispositivo,fonte_url,privacidade_pendente,conteudo_hash,ciclo_id)
     VALUES(a->>'id',a->>'processo',a->>'classe',a->>'uf',a->>'orgao',a->>'relator',nullif(a->>'julgamento','')::date,(a->>'publicacao')::date,a->>'ementa',a->>'decisao',a->>'fonte',true,h,r.id) RETURNING id INTO v;
     novos:=novos+1;
   ELSIF antigo<>h THEN
     UPDATE trf4_acordaos SET numero_processo=a->>'processo',classe=a->>'classe',uf=a->>'uf',orgao_julgador=a->>'orgao',relator=a->>'relator',data_julgamento=nullif(a->>'julgamento','')::date,data_publicacao=(a->>'publicacao')::date,ementa=a->>'ementa',dispositivo=a->>'decisao',fonte_url=a->>'fonte',conteudo_hash=h,ciclo_id=r.id,atualizado_em=now(),privacidade_pendente=true WHERE id=v;
     atualizados:=atualizados+1;
   END IF;
   -- Never rewrite the literal source. Local signals only mark a row as withheld.
   UPDATE trf4_acordaos SET privacidade_pendente=public.decision_privacy_requires_review(registro) OR coalesce((a->>'privacidade_pendente')::boolean,true) WHERE id=v;
   INSERT INTO trf4_versoes(acordao_id,ciclo_id,conteudo_hash,snapshot) VALUES(v,r.id,h,registro) ON CONFLICT(acordao_id,conteudo_hash) DO NOTHING;
 END LOOP;
 INSERT INTO trf4_paginas(ciclo_id,pagina,total_paginas,total_itens,identificadores,itens_novos,itens_atualizados,bytes,duracao_ms) VALUES(r.id,p_pagina,p_total_paginas,p_total_itens,coalesce(ids,'{}'),novos,atualizados,p_bytes,p_duracao_ms);
 UPDATE trf4_ciclos SET proxima_pagina=p_pagina+1,total_paginas=p_total_paginas,total_itens=p_total_itens,sessao=p_sessao,
 status=CASE WHEN p_pagina>=p_total_paginas THEN 'concluido' ELSE 'em_andamento' END,concluido_em=CASE WHEN p_pagina>=p_total_paginas THEN now() END WHERE id=r.id;
 UPDATE trf4_execucoes SET paginas_lidas=paginas_lidas+1,itens_novos=itens_novos+novos,itens_atualizados=itens_atualizados+atualizados WHERE token=p_token;
 RETURN jsonb_build_object('novos',novos,'atualizados',atualizados,'concluido',p_pagina>=p_total_paginas);
END $$;

CREATE FUNCTION public.trf4_encerrar(p_token uuid,p_erro text DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE c trf4_controle%rowtype;
BEGIN
 SELECT * INTO c FROM trf4_controle WHERE chave FOR UPDATE;
 IF p_token IS NULL OR c.token IS DISTINCT FROM p_token THEN RAISE EXCEPTION 'Reserva inválida'; END IF;
 UPDATE trf4_ciclos SET status=CASE WHEN p_erro IS NOT NULL THEN 'interrompido' WHEN status='concluido' THEN 'concluido' ELSE 'pendente' END,erro=left(p_erro,300) WHERE id=c.ciclo_id;
 UPDATE trf4_execucoes SET status=CASE WHEN p_erro IS NOT NULL THEN 'interrompido' ELSE 'concluido' END,erro=left(p_erro,300),concluido_em=now() WHERE token=p_token;
 UPDATE trf4_controle SET token=NULL,expira_em=NULL,requisicao_aberta=false WHERE chave;
END $$;
REVOKE ALL ON FUNCTION public.trf4_iniciar(date,date,text),public.trf4_reservar(uuid,boolean),public.trf4_requisicao(uuid,boolean),public.trf4_confirmar_pagina(uuid,integer,integer,integer,jsonb,jsonb,integer,integer),public.trf4_encerrar(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.trf4_iniciar(date,date,text),public.trf4_reservar(uuid,boolean),public.trf4_requisicao(uuid,boolean),public.trf4_confirmar_pagina(uuid,integer,integer,integer,jsonb,jsonb,integer,integer),public.trf4_encerrar(uuid,text) TO service_role;
