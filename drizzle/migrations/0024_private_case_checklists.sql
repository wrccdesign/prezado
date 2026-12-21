CREATE TABLE public.case_checklists (
 user_id uuid NOT NULL,
 source_key text NOT NULL CHECK (source_key ~ '^[a-f0-9]{64}$'),
 origin text NOT NULL CHECK (origin IN ('Análise de documentos','Diagnóstico')),
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 240),
 items text[] NOT NULL CHECK (cardinality(items) BETWEEN 1 AND 40 AND char_length(array_to_string(items,'')) <= 30000),
 checked text[] NOT NULL DEFAULT '{}' CHECK (checked <@ items),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,source_key)
);
CREATE INDEX case_checklists_user_date_idx ON public.case_checklists(user_id,updated_at DESC,source_key);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.case_checklists TO authenticated;
GRANT ALL ON public.case_checklists TO service_role;
ALTER TABLE public.case_checklists ENABLE ROW LEVEL SECURITY;
CREATE POLICY case_checklists_read_own ON public.case_checklists FOR SELECT TO authenticated USING (user_id=auth.uid());
CREATE POLICY case_checklists_insert_own ON public.case_checklists FOR INSERT TO authenticated WITH CHECK (user_id=auth.uid());
CREATE POLICY case_checklists_update_own ON public.case_checklists FOR UPDATE TO authenticated USING (user_id=auth.uid()) WITH CHECK (user_id=auth.uid());
CREATE POLICY case_checklists_delete_own ON public.case_checklists FOR DELETE TO authenticated USING (user_id=auth.uid());
COMMENT ON TABLE public.case_checklists IS 'User-declared conference checklist only; does not certify legal sufficiency, document receipt or authorize generation/refinement.';