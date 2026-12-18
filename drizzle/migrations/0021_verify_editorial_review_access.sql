-- Transactional integration test: all fixtures roll back inside the exception block.
DO $test$
DECLARE
 owner_id uuid; reviewer_id uuid:=gen_random_uuid(); ordinary_id uuid:=gen_random_uuid();
 v1 uuid; v2 uuid; fp text; decision_id uuid; n integer;
BEGIN
 BEGIN
  SELECT user_id INTO STRICT owner_id FROM public.user_roles WHERE role='admin' LIMIT 1;
  PERFORM set_config('request.jwt.claim.sub',owner_id::text,true);
  PERFORM set_config('role','authenticated',true);
  INSERT INTO public.editorial_reviewers(user_id,granted_by) VALUES(reviewer_id,ordinary_id);
  IF NOT EXISTS(SELECT 1 FROM public.editorial_reviewers WHERE user_id=reviewer_id AND granted_by=owner_id) THEN RAISE EXCEPTION 'Grant actor must be stamped'; END IF;
  v1:=public.create_editorial_rule_version('__integration_'||reviewer_id,'Regra de teste','Texto editorial de teste','Conferência de acesso','["/calculadoras"]',
   '[{"norm_identifier":"Norma de teste","provision":"artigo de teste","source_url":"https://example.org/source","quoted_text":"Texto de teste, não jurídico"}]');
  SELECT fingerprint INTO fp FROM public.editorial_rule_versions WHERE id=v1;
  SELECT count(*) INTO n FROM public.editorial_references WHERE version_id=v1;
  IF n<>1 THEN RAISE EXCEPTION 'Reference snapshot not persisted'; END IF;

  PERFORM set_config('request.jwt.claim.sub',ordinary_id::text,true);
  IF public.has_editorial_access() THEN RAISE EXCEPTION 'Ordinary user gained access'; END IF;
  SELECT count(*) INTO n FROM public.editorial_rule_versions WHERE id=v1;
  IF n<>0 THEN RAISE EXCEPTION 'Ordinary user read editorial version'; END IF;
  BEGIN PERFORM public.record_editorial_review(v1,fp,'approved'); RAISE EXCEPTION 'Ordinary user approved'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN INSERT INTO public.editorial_reviewers(user_id,granted_by) VALUES(ordinary_id,ordinary_id); RAISE EXCEPTION 'Self-grant allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  PERFORM set_config('request.jwt.claim.sub',reviewer_id::text,true);
  IF NOT public.has_editorial_access() THEN RAISE EXCEPTION 'Reviewer lacks access'; END IF;
  SELECT count(*) INTO n FROM public.editorial_rule_versions WHERE id=v1;
  IF n<>1 THEN RAISE EXCEPTION 'Reviewer cannot read version'; END IF;
  BEGIN PERFORM public.create_editorial_rule_version('forbidden','Title','Statement','Reason','["/"]','[]'); RAISE EXCEPTION 'Reviewer prepared version'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN UPDATE public.editorial_reviewers SET revoked_at=now() WHERE user_id=reviewer_id; GET DIAGNOSTICS n=ROW_COUNT; IF n<>0 THEN RAISE EXCEPTION 'Reviewer changed permissions'; END IF; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM public.record_editorial_review(v1,repeat('0',64),'approved'); RAISE EXCEPTION 'Wrong fingerprint accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN PERFORM public.record_editorial_review(v1,fp,'rejected',''); RAISE EXCEPTION 'Rejection without reason accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
  decision_id:=public.record_editorial_review(v1,fp,'approved','','Nome declarado para teste');
  IF NOT EXISTS(SELECT 1 FROM public.editorial_review_decisions WHERE id=decision_id AND actor_user_id=reviewer_id AND declared_reviewer_name='Nome declarado para teste') THEN RAISE EXCEPTION 'Actor and declaration mixed'; END IF;
  BEGIN INSERT INTO public.editorial_review_decisions(version_id,actor_user_id,decision,reviewed_fingerprint) VALUES(v1,owner_id,'approved',fp); RAISE EXCEPTION 'Direct forged insert accepted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN UPDATE public.editorial_review_decisions SET justification='replace' WHERE id=decision_id; GET DIAGNOSTICS n=ROW_COUNT; IF n<>0 THEN RAISE EXCEPTION 'Decision overwritten'; END IF; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  SELECT count(*) INTO n FROM public.profiles WHERE user_id<>reviewer_id;
  IF n<>0 THEN RAISE EXCEPTION 'Reviewer reads other profiles'; END IF;
  BEGIN SELECT count(*) INTO n FROM public.payment_events; IF n<>0 THEN RAISE EXCEPTION 'Reviewer reads payments'; END IF; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN SELECT count(*) INTO n FROM public.cron_ingest_log; IF n<>0 THEN RAISE EXCEPTION 'Reviewer reads collection logs'; END IF; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  PERFORM set_config('request.jwt.claim.sub',owner_id::text,true);
  v2:=public.create_editorial_rule_version('__integration_'||reviewer_id,'Regra de teste','Texto editorial de teste','Conferência de acesso','["/calculadoras"]',
   '[{"norm_identifier":"Norma de teste","provision":"artigo de teste","source_url":"https://example.org/source","quoted_text":"Fonte alterada"}]');
  IF EXISTS(SELECT 1 FROM public.editorial_rule_versions WHERE id=v2 AND fingerprint=fp) THEN RAISE EXCEPTION 'Changed source keeps fingerprint'; END IF;
  BEGIN PERFORM public.record_editorial_review(v1,fp,'approved'); RAISE EXCEPTION 'Old version approved'; EXCEPTION WHEN check_violation THEN NULL; END;
  IF EXISTS(SELECT 1 FROM public.editorial_review_decisions WHERE version_id=v2) THEN RAISE EXCEPTION 'Approval inherited'; END IF;
  SELECT count(*) INTO n FROM public.editorial_review_decisions WHERE version_id=v1;
  IF n<>1 THEN RAISE EXCEPTION 'History lost'; END IF;
  UPDATE public.editorial_reviewers SET revoked_at=now() WHERE user_id=reviewer_id;
  PERFORM set_config('request.jwt.claim.sub',reviewer_id::text,true);
  IF public.has_editorial_access() THEN RAISE EXCEPTION 'Revocation ineffective'; END IF;
  BEGIN PERFORM public.record_editorial_review(v2,fp,'approved'); RAISE EXCEPTION 'Revoked reviewer approved'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  PERFORM set_config('request.jwt.claim.sub','',true);
  PERFORM set_config('role','anon',true);
  BEGIN PERFORM count(*) FROM public.editorial_rules; RAISE EXCEPTION 'Anon can read'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM public.record_editorial_review(v1,fp,'approved'); RAISE EXCEPTION 'Anon called review'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  RAISE EXCEPTION 'Rollback test fixtures' USING ERRCODE='ZT001';
 EXCEPTION WHEN SQLSTATE 'ZT001' THEN RAISE NOTICE 'Editorial integration tests passed; fixtures rolled back'; END;
END $test$;
