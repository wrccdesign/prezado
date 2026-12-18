REVOKE ALL ON public.editorial_reviewers,public.editorial_rules,public.editorial_rule_versions,public.editorial_references,public.editorial_review_decisions FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT,UPDATE ON public.editorial_reviewers TO authenticated;
GRANT SELECT,INSERT,UPDATE ON public.editorial_reviewers TO service_role;
GRANT SELECT ON public.editorial_rules,public.editorial_rule_versions,public.editorial_references,public.editorial_review_decisions TO authenticated;
GRANT SELECT,INSERT ON public.editorial_rules,public.editorial_rule_versions,public.editorial_references,public.editorial_review_decisions TO service_role;