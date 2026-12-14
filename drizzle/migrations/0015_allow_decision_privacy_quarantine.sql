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
 IF TG_OP='UPDATE' AND OLD.privacy_status IN ('local_checked','ai_checked') AND NEW.privacy_status='pending' AND doc IS DISTINCT FROM old_doc THEN
   RAISE EXCEPTION 'Decision privacy review required; protected version preserved' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END;
$fn$;
REVOKE ALL ON FUNCTION public.enforce_decision_privacy() FROM PUBLIC;