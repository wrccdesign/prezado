-- Synthetic fixtures only, all rolled back in an exception subtransaction.
DO $$
DECLARE c uuid; t uuid; r jsonb; a jsonb; n integer;
BEGIN
 BEGIN
   SELECT count(*) INTO n FROM public.trf4_acordaos;
   c:=public.trf4_iniciar('2001-01-01','2001-01-01','piloto');
   IF c<>public.trf4_iniciar('2001-01-01','2001-01-01','piloto') THEN RAISE EXCEPTION 'Duplicate cycle'; END IF;
   r:=public.trf4_reservar(c,false); t:=(r->>'token')::uuid;
   IF NOT (public.trf4_reservar(c,false)->>'ocupado')::boolean THEN RAISE EXCEPTION 'Concurrent lease'; END IF;
   IF public.trf4_requisicao(t,false)<>0 THEN RAISE EXCEPTION 'First request'; END IF;
   BEGIN PERFORM public.trf4_requisicao(t,false); RAISE EXCEPTION 'Concurrent request accepted'; EXCEPTION WHEN OTHERS THEN IF SQLERRM='Concurrent request accepted' THEN RAISE; END IF; END;
   PERFORM public.trf4_requisicao(t,true);
   IF public.trf4_requisicao(t,false)<1 THEN RAISE EXCEPTION 'Persistent interval'; END IF;
   a:=jsonb_build_array(jsonb_build_object('id','900000001','processo','5000000-00.2001.4.04.0000','tipo','Acórdão','ementa',E'  Literal\nDois  espaços.  ','decisao','CPF 123.456.789-09','publicacao','2001-01-01','fonte','https://jurisprudencia.trf4.jus.br/eproc2trf4/externo_controlador.php?acao=jurisprudencia@jurisprudencia/download_inteiro_teor&id_jurisprudencia=900000001','privacidade_pendente',false));
   BEGIN PERFORM public.trf4_confirmar_pagina(t,2,1,1,a,'{}',100,1); RAISE EXCEPTION 'Skipped page'; EXCEPTION WHEN OTHERS THEN IF SQLERRM='Skipped page' THEN RAISE; END IF; END;
   r:=public.trf4_confirmar_pagina(t,1,1,1,a,'{}',100,1);
   IF (r->>'novos')::integer<>1 THEN RAISE EXCEPTION 'Missing record'; END IF;
   IF NOT (SELECT privacidade_pendente FROM public.trf4_acordaos WHERE id_jurisprudencia='900000001') OR (SELECT ementa FROM public.trf4_acordaos WHERE id_jurisprudencia='900000001')<>E'  Literal\nDois  espaços.  ' THEN RAISE EXCEPTION 'Privacy/literal failure'; END IF;
   PERFORM public.trf4_encerrar(t,NULL);
   IF NOT (public.trf4_reservar(c,false)->>'concluido')::boolean THEN RAISE EXCEPTION 'Completed re-run'; END IF;
   c:=public.trf4_iniciar('2001-02-01','2001-02-01','piloto'); t:=(public.trf4_reservar(c,false)->>'token')::uuid;
   PERFORM public.trf4_encerrar(t,'Synthetic error');
   IF NOT (public.trf4_reservar(c,false)->>'interrompido')::boolean THEN RAISE EXCEPTION 'Automatic retry'; END IF;
   t:=(public.trf4_reservar(c,true)->>'token')::uuid;
   IF t IS NULL THEN RAISE EXCEPTION 'Manual resume failed'; END IF;
   SELECT jsonb_agg(jsonb_build_object('id',(900000001+x)::text,'processo','5000000-00.2001.4.04.0000','tipo','Acórdão','ementa','Synthetic ementa','decisao','Synthetic dispositivo','publicacao','2001-02-01','fonte','https://jurisprudencia.trf4.jus.br/eproc2trf4/externo_controlador.php?acao=jurisprudencia@jurisprudencia/download_inteiro_teor&id_jurisprudencia='||(900000001+x)::text,'privacidade_pendente',false)) INTO a FROM generate_series(1,100) x;
   PERFORM public.trf4_confirmar_pagina(t,1,2,101,a,'{"cookies":{"synthetic":"value"}}',100,1);
   PERFORM public.trf4_encerrar(t,NULL); t:=(public.trf4_reservar(c,false)->>'token')::uuid;
   IF (SELECT proxima_pagina FROM public.trf4_ciclos WHERE id=c)<>2 THEN RAISE EXCEPTION 'Lost cursor'; END IF;
   BEGIN PERFORM public.trf4_confirmar_pagina(t,2,2,101,jsonb_build_array(a->0),'{}',100,1); RAISE EXCEPTION 'Repeated ID accepted'; EXCEPTION WHEN OTHERS THEN IF SQLERRM='Repeated ID accepted' THEN RAISE; END IF; END;
   IF (SELECT proxima_pagina FROM public.trf4_ciclos WHERE id=c)<>2 OR (SELECT count(*) FROM public.trf4_acordaos)<>n+101 THEN RAISE EXCEPTION 'Partial transaction'; END IF;
   a:=jsonb_build_array(jsonb_build_object('id','900000001','processo','5000000-00.2001.4.04.0000','tipo','Acórdão','ementa','Changed source','decisao','Synthetic dispositivo','publicacao','2001-02-01','fonte','https://jurisprudencia.trf4.jus.br/eproc2trf4/externo_controlador.php?acao=jurisprudencia@jurisprudencia/download_inteiro_teor&id_jurisprudencia=900000001','privacidade_pendente',false));
   r:=public.trf4_confirmar_pagina(t,2,2,101,a,'{}',100,1);
   IF (r->>'atualizados')::integer<>1 OR (SELECT count(*) FROM public.trf4_versoes WHERE acordao_id=(SELECT id FROM public.trf4_acordaos WHERE id_jurisprudencia='900000001'))<>2 THEN RAISE EXCEPTION 'Source version missing'; END IF;
   PERFORM public.trf4_encerrar(t,NULL);
   c:=public.trf4_iniciar('2001-03-01','2001-03-01','piloto'); t:=(public.trf4_reservar(c,false)->>'token')::uuid;
   UPDATE public.trf4_controle SET expira_em=clock_timestamp()-interval '1 second' WHERE chave;
   IF NOT (public.trf4_reservar(c,false)->>'interrompido')::boolean THEN RAISE EXCEPTION 'Expired lease auto-resumed'; END IF;
   IF has_function_privilege('anon','public.trf4_reservar(uuid,boolean)','execute') OR has_table_privilege('anon','public.trf4_acordaos','select') OR has_table_privilege('authenticated','public.trf4_versoes','select') THEN RAISE EXCEPTION 'Private access exposed'; END IF;
   RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='TRF4 tests passed; rollback fixtures';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN RAISE NOTICE 'TRF4 storage tests passed; all synthetic fixtures rolled back'; END;
END $$;
