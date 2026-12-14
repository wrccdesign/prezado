ALTER TABLE public.decisions ADD COLUMN privacy_status text NOT NULL DEFAULT 'pending' CHECK (privacy_status IN ('pending','local_checked','ai_checked')), ADD COLUMN privacy_checked_at timestamptz;
CREATE INDEX decisions_privacy_pending_idx ON public.decisions(id) WHERE privacy_status='pending';
COMMENT ON COLUMN public.decisions.privacy_status IS 'Local screening is not legal certification; pending rows are not public. Contextual AI review is disabled by owner choice.';
CREATE OR REPLACE FUNCTION public.decision_privacy_requires_review(doc jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $fn$
 SELECT coalesce(doc::text,'') ~* '(\m[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}\M|\m[0-9]{11}\M|diagnosticad[oa]|acometid[oa]|soropositiv[oa]|sofre de|\mCID[[:space:]:-]*(10|[A-TV-Z][0-9]{2})\M|endereço residencial|residência da parte|domicílio da parte)'
 OR coalesce(doc::text,'') ~* '(\m(autor(a)?|reclamante|recorrente|requerente|paciente|criança)\M[^.;]{0,160}\m(portador[ae]?|doença|câncer|cancer|HIV|diabetes|gestante|gravidez|deficiência|diagnóstico|tratamento médico)\M)'
 OR coalesce(doc::text,'') ~* '(\m(residente|domiciliad[oa])\M[^.;]{0,60}\m(rua|avenida|travessa|alameda|logradouro)\M)';
$fn$;
REVOKE ALL ON FUNCTION public.decision_privacy_requires_review(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.decision_privacy_requires_review(jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.enforce_decision_privacy() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $fn$
DECLARE doc jsonb; old_doc jsonb; keys text[] := ARRAY['id','external_id','numero_processo','data_decisao','created_at','updated_at','cached_at','embedding','search_tsv','privacy_status','privacy_checked_at','upvotes','view_count','score_utilidade','verified'];
BEGIN
 doc := to_jsonb(NEW) - keys;
 IF TG_OP='UPDATE' THEN
   old_doc := to_jsonb(OLD) - keys;
   IF doc = old_doc AND NEW.privacy_status IS NOT DISTINCT FROM OLD.privacy_status AND NEW.privacy_checked_at IS NOT DISTINCT FROM OLD.privacy_checked_at THEN RETURN NEW; END IF;
 END IF;
 IF public.decision_privacy_requires_review(doc) OR NEW.privacy_status NOT IN ('local_checked','ai_checked') OR NEW.privacy_checked_at IS NULL THEN
   NEW.privacy_status := 'pending'; NEW.privacy_checked_at := NULL;
 END IF;
 IF TG_OP='UPDATE' AND OLD.privacy_status IN ('local_checked','ai_checked') AND NEW.privacy_status='pending' THEN
   RAISE EXCEPTION 'Decision privacy review required; protected version preserved' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$fn$;
REVOKE ALL ON FUNCTION public.enforce_decision_privacy() FROM PUBLIC;
CREATE TRIGGER enforce_decision_privacy BEFORE INSERT OR UPDATE ON public.decisions FOR EACH ROW EXECUTE FUNCTION public.enforce_decision_privacy();
DO $block$
DECLARE batch_ids uuid[];
BEGIN
 LOOP
   SELECT array_agg(id) INTO batch_ids FROM (SELECT id FROM public.decisions WHERE privacy_status='pending' AND NOT public.decision_privacy_requires_review(to_jsonb(decisions) - ARRAY['id','external_id','numero_processo','data_decisao','created_at','updated_at','cached_at','embedding','search_tsv','privacy_status','privacy_checked_at','upvotes','view_count','score_utilidade','verified']) ORDER BY id LIMIT 250) candidates;
   EXIT WHEN batch_ids IS NULL;
   UPDATE public.decisions SET privacy_status='local_checked',privacy_checked_at=now() WHERE id=ANY(batch_ids);
 END LOOP;
END;
$block$;
ALTER POLICY "Decisoes publicaveis sao legiveis" ON public.decisions USING (privacy_status IN ('local_checked','ai_checked') AND numero_processo IS NOT NULL AND numero_processo NOT LIKE '%<UNKNOWN>%' AND ((ementa IS NOT NULL AND length(ementa)>=50) OR (resumo_ia IS NOT NULL AND length(resumo_ia)>=30)));
DO $block$
DECLARE fn record; definition text;
BEGIN
 FOR fn IN SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname IN ('search_decisions','search_decisions_vector') LOOP
   definition := pg_get_functiondef(fn.oid);
   definition := replace(definition, 'd.search_tsv @@ q.tsq', 'd.privacy_status IN (''local_checked'',''ai_checked'') AND d.search_tsv @@ q.tsq');
   definition := replace(definition, 'WHERE d.embedding IS NOT NULL', 'WHERE d.privacy_status IN (''local_checked'',''ai_checked'') AND d.embedding IS NOT NULL');
   EXECUTE definition;
 END LOOP;
END;
$block$;