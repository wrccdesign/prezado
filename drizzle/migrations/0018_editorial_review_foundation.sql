CREATE TABLE public.editorial_reviewers (
 user_id uuid PRIMARY KEY,
 granted_by uuid NOT NULL,
 granted_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz,
 revoked_by uuid
);
CREATE INDEX editorial_reviewers_granted_by_idx ON public.editorial_reviewers(granted_by);
CREATE INDEX editorial_reviewers_revoked_by_idx ON public.editorial_reviewers(revoked_by);
GRANT SELECT, INSERT, UPDATE ON public.editorial_reviewers TO authenticated;
GRANT ALL ON public.editorial_reviewers TO service_role;
ALTER TABLE public.editorial_reviewers ENABLE ROW LEVEL SECURITY;
CREATE POLICY editorial_reviewers_read ON public.editorial_reviewers FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY editorial_reviewers_create ON public.editorial_reviewers FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY editorial_reviewers_update ON public.editorial_reviewers FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()),'admin'))) WITH CHECK ((select public.has_role((select auth.uid()),'admin')));

CREATE FUNCTION public.has_editorial_access() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT auth.uid() IS NOT NULL AND (public.has_role(auth.uid(),'admin') OR EXISTS (SELECT 1 FROM public.editorial_reviewers WHERE user_id=auth.uid() AND revoked_at IS NULL));
$$;
REVOKE ALL ON FUNCTION public.has_editorial_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_editorial_access() TO authenticated, service_role;

CREATE FUNCTION public.stamp_editorial_reviewer() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  NEW.granted_by:=auth.uid(); NEW.granted_at:=clock_timestamp(); NEW.revoked_at:=NULL; NEW.revoked_by:=NULL;
 ELSE
  IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.granted_by IS DISTINCT FROM OLD.granted_by OR NEW.granted_at IS DISTINCT FROM OLD.granted_at THEN RAISE EXCEPTION 'Identidade e concessão são imutáveis' USING ERRCODE='23514'; END IF;
  IF NEW.revoked_at IS NULL THEN
   IF OLD.revoked_at IS NOT NULL THEN RAISE EXCEPTION 'Concessão revogada não pode ser reativada' USING ERRCODE='23514'; END IF;
   NEW.revoked_by:=NULL;
  ELSE NEW.revoked_at:=coalesce(OLD.revoked_at,clock_timestamp()); NEW.revoked_by:=coalesce(OLD.revoked_by,auth.uid()); END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER editorial_reviewer_stamp BEFORE INSERT OR UPDATE ON public.editorial_reviewers FOR EACH ROW EXECUTE FUNCTION public.stamp_editorial_reviewer();

CREATE TABLE public.editorial_rules (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), rule_key text NOT NULL UNIQUE CHECK (length(btrim(rule_key)) BETWEEN 1 AND 120),
 created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX editorial_rules_created_by_idx ON public.editorial_rules(created_by);
GRANT SELECT ON public.editorial_rules TO authenticated;
GRANT SELECT, INSERT ON public.editorial_rules TO service_role;
ALTER TABLE public.editorial_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY editorial_rules_read ON public.editorial_rules FOR SELECT TO authenticated USING ((select public.has_editorial_access()));

CREATE TABLE public.editorial_rule_versions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), rule_id uuid NOT NULL REFERENCES public.editorial_rules(id),
 version_number integer NOT NULL CHECK (version_number>0), title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 300),
 statement text NOT NULL CHECK (length(btrim(statement)) BETWEEN 1 AND 20000),
 review_reason text NOT NULL CHECK (length(btrim(review_reason)) BETWEEN 1 AND 4000),
 affected_paths jsonb NOT NULL CHECK (jsonb_typeof(affected_paths)='array'),
 source_snapshot jsonb NOT NULL CHECK (jsonb_typeof(source_snapshot)='array'),
 fingerprint text NOT NULL CHECK (fingerprint ~ '^[a-f0-9]{64}$'),
 created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(rule_id,version_number)
);
CREATE INDEX editorial_rule_versions_created_by_idx ON public.editorial_rule_versions(created_by);
GRANT SELECT ON public.editorial_rule_versions TO authenticated;
GRANT SELECT, INSERT ON public.editorial_rule_versions TO service_role;
ALTER TABLE public.editorial_rule_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY editorial_versions_read ON public.editorial_rule_versions FOR SELECT TO authenticated USING ((select public.has_editorial_access()));

CREATE TABLE public.editorial_references (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), version_id uuid NOT NULL REFERENCES public.editorial_rule_versions(id),
 source_position integer NOT NULL, norm_identifier text NOT NULL, provision text NOT NULL,
 source_url text NOT NULL, quoted_text text NOT NULL, source_sha256 text NOT NULL CHECK (source_sha256 ~ '^[a-f0-9]{64}$'),
 UNIQUE(version_id,source_position)
);
GRANT SELECT ON public.editorial_references TO authenticated;
GRANT SELECT, INSERT ON public.editorial_references TO service_role;
ALTER TABLE public.editorial_references ENABLE ROW LEVEL SECURITY;
CREATE POLICY editorial_references_read ON public.editorial_references FOR SELECT TO authenticated USING ((select public.has_editorial_access()));

CREATE TABLE public.editorial_review_decisions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), version_id uuid NOT NULL REFERENCES public.editorial_rule_versions(id),
 actor_user_id uuid NOT NULL, decision text NOT NULL CHECK (decision IN ('approved','changes_requested','rejected')),
 justification text NOT NULL DEFAULT '' CHECK (length(justification)<=4000 AND (decision='approved' OR length(btrim(justification))>0)),
 declared_reviewer_name text CHECK (declared_reviewer_name IS NULL OR length(btrim(declared_reviewer_name)) BETWEEN 1 AND 200),
 reviewed_fingerprint text NOT NULL CHECK (reviewed_fingerprint ~ '^[a-f0-9]{64}$'), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX editorial_review_decisions_version_idx ON public.editorial_review_decisions(version_id,created_at DESC,id DESC);
CREATE INDEX editorial_review_decisions_actor_idx ON public.editorial_review_decisions(actor_user_id,created_at DESC);
GRANT SELECT ON public.editorial_review_decisions TO authenticated;
GRANT SELECT, INSERT ON public.editorial_review_decisions TO service_role;
ALTER TABLE public.editorial_review_decisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY editorial_decisions_read ON public.editorial_review_decisions FOR SELECT TO authenticated USING ((select public.has_editorial_access()));
COMMENT ON COLUMN public.editorial_review_decisions.declared_reviewer_name IS 'Nome informado pelo operador, não identidade autenticada nem assinatura digital. actor_user_id identifica a conta real.';

CREATE FUNCTION public.editorial_history_immutable() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN RAISE EXCEPTION 'Histórico editorial é imutável; crie uma nova versão ou decisão' USING ERRCODE='23514'; END $$;
CREATE TRIGGER editorial_rules_immutable BEFORE UPDATE OR DELETE ON public.editorial_rules FOR EACH ROW EXECUTE FUNCTION public.editorial_history_immutable();
CREATE TRIGGER editorial_versions_immutable BEFORE UPDATE OR DELETE ON public.editorial_rule_versions FOR EACH ROW EXECUTE FUNCTION public.editorial_history_immutable();
CREATE TRIGGER editorial_references_immutable BEFORE UPDATE OR DELETE ON public.editorial_references FOR EACH ROW EXECUTE FUNCTION public.editorial_history_immutable();
CREATE TRIGGER editorial_decisions_immutable BEFORE UPDATE OR DELETE ON public.editorial_review_decisions FOR EACH ROW EXECUTE FUNCTION public.editorial_history_immutable();

CREATE FUNCTION public.create_editorial_rule_version(p_rule_key text,p_title text,p_statement text,p_review_reason text,p_affected_paths jsonb,p_sources jsonb) RETURNS uuid
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_rule uuid; v_version uuid; v_number integer; v_source jsonb; v_pos integer:=0; v_hash text;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Somente administrador prepara versões' USING ERRCODE='42501'; END IF;
 IF p_affected_paths IS NULL OR jsonb_typeof(p_affected_paths)<>'array' OR jsonb_array_length(p_affected_paths) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Informe páginas afetadas' USING ERRCODE='22023'; END IF;
 IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_affected_paths) p WHERE jsonb_typeof(p)<>'string' OR p#>>'{}' !~ '^/[a-z0-9/_-]*$' OR length(p#>>'{}')>200) THEN RAISE EXCEPTION 'Página inválida' USING ERRCODE='22023'; END IF;
 IF p_sources IS NULL OR jsonb_typeof(p_sources)<>'array' OR jsonb_array_length(p_sources)>50 OR length(p_sources::text)>200000 THEN RAISE EXCEPTION 'Fontes inválidas' USING ERRCODE='22023'; END IF;
 FOR v_source IN SELECT value FROM jsonb_array_elements(p_sources) LOOP
  IF jsonb_typeof(v_source)<>'object' OR coalesce(length(btrim(v_source->>'norm_identifier')),0) NOT BETWEEN 1 AND 300 OR coalesce(length(btrim(v_source->>'provision')),0) NOT BETWEEN 1 AND 300 OR coalesce(v_source->>'source_url','') !~ '^https://[^[:space:]]+$' OR length(v_source->>'source_url')>2000 OR coalesce(length(btrim(v_source->>'quoted_text')),0) NOT BETWEEN 1 AND 50000 THEN RAISE EXCEPTION 'Referência incompleta' USING ERRCODE='22023'; END IF;
 END LOOP;
 INSERT INTO public.editorial_rules(rule_key,created_by) VALUES (btrim(p_rule_key),auth.uid()) ON CONFLICT(rule_key) DO NOTHING;
 SELECT id INTO v_rule FROM public.editorial_rules WHERE rule_key=btrim(p_rule_key) FOR UPDATE;
 SELECT coalesce(max(version_number),0)+1 INTO v_number FROM public.editorial_rule_versions WHERE rule_id=v_rule;
 v_hash:=encode(extensions.digest(convert_to(jsonb_build_object('title',p_title,'statement',p_statement,'reason',p_review_reason,'paths',p_affected_paths,'sources',p_sources)::text,'UTF8'),'sha256'),'hex');
 INSERT INTO public.editorial_rule_versions(rule_id,version_number,title,statement,review_reason,affected_paths,source_snapshot,fingerprint,created_by)
 VALUES(v_rule,v_number,p_title,p_statement,p_review_reason,p_affected_paths,p_sources,v_hash,auth.uid()) RETURNING id INTO v_version;
 FOR v_source IN SELECT value FROM jsonb_array_elements(p_sources) LOOP
  v_pos:=v_pos+1;
  INSERT INTO public.editorial_references(version_id,source_position,norm_identifier,provision,source_url,quoted_text,source_sha256)
  VALUES(v_version,v_pos,v_source->>'norm_identifier',v_source->>'provision',v_source->>'source_url',v_source->>'quoted_text',encode(extensions.digest(convert_to(v_source::text,'UTF8'),'sha256'),'hex'));
 END LOOP;
 RETURN v_version;
END $$;
REVOKE ALL ON FUNCTION public.create_editorial_rule_version(text,text,text,text,jsonb,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_editorial_rule_version(text,text,text,text,jsonb,jsonb) TO authenticated;

CREATE FUNCTION public.record_editorial_review(p_version_id uuid,p_expected_fingerprint text,p_decision text,p_justification text DEFAULT '',p_declared_reviewer_name text DEFAULT NULL) RETURNS uuid
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_version public.editorial_rule_versions; v_id uuid; v_rule uuid;
BEGIN
 IF NOT public.has_editorial_access() THEN RAISE EXCEPTION 'Acesso editorial necessário' USING ERRCODE='42501'; END IF;
 SELECT rule_id INTO v_rule FROM public.editorial_rule_versions WHERE id=p_version_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Versão inexistente' USING ERRCODE='22023'; END IF;
 PERFORM 1 FROM public.editorial_rules WHERE id=v_rule FOR UPDATE;
 SELECT * INTO v_version FROM public.editorial_rule_versions WHERE id=p_version_id;
 IF p_expected_fingerprint IS DISTINCT FROM v_version.fingerprint OR EXISTS (SELECT 1 FROM public.editorial_rule_versions WHERE rule_id=v_rule AND version_number>v_version.version_number) THEN RAISE EXCEPTION 'Versão desatualizada; abra a versão atual' USING ERRCODE='23514'; END IF;
 INSERT INTO public.editorial_review_decisions(version_id,actor_user_id,decision,justification,declared_reviewer_name,reviewed_fingerprint)
 VALUES(p_version_id,auth.uid(),p_decision,coalesce(p_justification,''),nullif(btrim(p_declared_reviewer_name),''),v_version.fingerprint) RETURNING id INTO v_id;
 RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION public.record_editorial_review(uuid,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.record_editorial_review(uuid,text,text,text,text) TO authenticated;
COMMENT ON FUNCTION public.record_editorial_review(uuid,text,text,text,text) IS 'Registra decisão interna sobre versão e fontes identificadas; não publica, não certifica correção jurídica nem assina em nome de terceiro.';