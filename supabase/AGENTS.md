# Rules for this folder

- State-court Firecrawl collectors share `_shared/firecrawl-search.ts`, using the existing direct server key with v2 search and `data.web`; malformed/provider failures must throw rather than mark a court `no_index`.
- Decision privacy is locally screened in `_shared/decision-privacy.ts` before extraction, storage and embeddings; contextual cases fail closed. Keep the SQL guard `decision_privacy_requires_review` aligned and never claim certification from a local pass.
- Only `local_checked`/`ai_checked` decisions are readable; preserve the SQL RLS/RPC guard and service-role by-id checks so pending versions cannot leak or overwrite checked text.

- Institutional access is granted or ended only through the service-role `grant_institutional_access`/`revoke_institutional_access` functions, as dated `one_time` Escritório rows, so expiry needs no job and seat limits cannot be bypassed.
- The mail app's unsubscribe button posts to the `trial-email-unsubscribe` function with the token in the address, because the static site cannot record a POST.
- Trial email copy lives in `_shared/trial-emails.ts`; imports never send or schedule. Eligibility and orchestration stay pure/injected in `_shared/trial-email-workflow.ts`, so approved timing and exclusion rules can be tested without live delivery. Production requires durable atomic stage claims and account rechecks, never an in-memory store.
- Funnel events carry the account's first-touch origin through `_shared/ga4-origin.ts`, shared by the browser and `asaas-webhook`, so parameter names cannot drift; never add personal data to it.
- Working-time stages and hourly divisors (EC 141/2026, Decreto 13.173/2026) live only in `_shared/jornada.ts`, read by the rescisão overtime helper, the AI prompts and normative retrieval, so stage dates cannot diverge; the helper only fills the overtime average and the rescisão formulas stay unchanged. Never present the STF 8h24 rule as final without checking the ruling.
- Decision search strips accents on both sides through the immutable SQL `sem_acento` (stored `search_tsv` and the query), so the two can never diverge; when no result has every term, `search-jurisprudencia` retries with `termos.ts` (any term, singular or plural) and flags the response `related`, never presenting a looser match as exact.
- Informational account activity (calculation exports, citation check counts) is stored in `uso_eventos`, never in `usage_tracking`, so vanity counters cannot consume quotas or the hourly burst limit; only listed event types are shown and past activity is never estimated.

- Home sections switched on/off by the admin read `site_sections`; testimonials are admin-only writes, publish requires recorded consent (DB trigger), and photos stay in a private bucket that only admins read directly; visitors get signed links from the anonymous `depoimentos-publicos` function, which returns only published, consented rows while the section is on, so nothing unpublished or invented reaches the home.

- STJ case law comes only from the Open Data portal dataset pages (`ingest-stj`, never `/api/`, 10 s between requests) into the separate `stj_*` tables; `stj_importar_lote` stores the ementa verbatim, flags sensitive-data signals instead of editing text, and only queues review items, so ingestion never rewrites a source or changes calculators, templates or guides.
