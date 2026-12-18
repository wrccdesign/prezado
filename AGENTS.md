- Full-text search on `decisions` uses the stored generated column `search_tsv` (GIN-indexed); never recompute to_tsvector inside queries, because ranking over full_text blows the 3s anon statement timeout.
- Route PDF/DOCX text through `documentText` sanitizers before layout; legacy/generated emojis must not break built-in document fonts.
- Usage presentation uses a known-action allowlist and independently resolved admin role; stale plan responses must not expose internal actions or admin upgrade prompts.
- Recent analysis titles derive from saved result metadata, leaving filenames as secondary context; storage names remain untouched.
- All Petição/Análise/Diagnóstico output passes through `_shared/output-review.ts` before reaching the user: it fixes only code-verifiable issues (valor por extenso, guarded grammar pass) and flags the rest; never rewrites legal content.
- Keep the creator's full-name constant at the top of the Sobre page and reuse it in the landing team section, so both presentations stay synchronized; team portraits are optional and render no fallback.
- Guest quotas count usage by action while the hourly abuse limit counts all actions, so searches and calculations cannot consume the chat demonstration.
- Document integrity checks live in `supabase/functions/_shared/integrity-check.ts` and only report objective signals (hidden AI commands, invisible chars, microscopic font); never claim a check the PDF reader cannot guarantee, and never conclude bad faith.

- Guide pages (/guias/*) read approved content from `src/seo/guiasData.ts` via a minimal Markdown parser shared by React and the static prerender, so page, JSON-LD FAQ and crawler HTML never diverge.
- Keep public page H1 titles consistent between React layouts and static route content so visitors and crawlers identify the same page; the guide index shares its heading through `guias.ts`.
- Correction/interest rules live in pure `supabase/functions/calcular-atualizacao/calculo.ts` (tested with mocked series in `calculo_test.ts`); `index.ts` only reads series and quota, so legal period rules stay testable offline.
- GA4 `purchase` is sent only server-side from `asaas-webhook` via Measurement Protocol, deduplicated by Asaas payment id in `ga4_purchases_enviados`; `trial_started` is claimed atomically via `profiles.trial_started_tracked_at`, so neither repeats across devices or reloads.
- Keep Taxa Legal example inputs and sources in shared SEO data used by React and crawler content; calculate results through the existing calculator instead of freezing rates or totals.
- Peças derivadas da Análise (Contestação, Apelação) passam pelo mesmo estado `buildContestacaoState(..., peca)` e prompts dedicados em `generate-petition`, so both entry points (análise e Histórico) send identical content.
- Contestação/Apelação buttons warn via `avisoPecaIncompativel` (src/lib/contestacao.ts) when the analyzed document type (`tipo_documento`, or text cues for old analyses) does not fit the piece; the user can still proceed, so existing flows never block.
- Public pages group comparable items in hairline-divided grids (rounded-lg border cream-dark, gap-px, white cells) inside the 1120px container, so the editorial block pattern stays consistent without shadows or new colors.
- Keep homepage scroll motion isolated in HeroEditorial, frame-throttled and disabled on mobile or reduced-motion preferences, to preserve reading and touch performance.
- Usage requests send the current account's explicit bearer token and refresh at most once on 401; never query another account after a session change.

- Homepage editorial photography uses uploaded WebP asset pointers; keep product demonstrations as actual app captures so imagery never implies invented UI or team identities.

- Legislation ingestion is deterministic in scripts/legislation; use official Planalto snapshots, separate CF/ADCT numbering, preserve notes and reject duplicates because text capture cannot certify legal vigency.
- Public law pages (/legislacao) read through the anonymous `legislacao-publica` function returning only official text, so tables stay service-role-only.
- Normative tables remain service-role-only; authenticated Bancada lookup uses normative-search, while Chat and petition grounding share bounded retrieval and pure rules in _shared/normative.ts. Never infer legal vigency or automatic replacement of provisions from retrieved text.

- Normative Radar uses pure explicit-reference extraction in src/lib/normativeReview.ts and authenticated normative-search; compare only explicit quotations, bind reviews to the current draft, and never infer vigency or rewrite legal grounds.
- Links to Planalto without an official anchor use a Text Fragment built from the caput (src/lib/linkPlanalto.ts), because old laws lack per-article anchors.

- Experience termination uses the isolated pure rescisaoExperiencia calculation and dedicated UI; general termination stays unchanged to avoid cross-scenario regressions. Export links capture successful inputs with results.
- Unknown calculator situation slugs render NotFound, never redirect to a valid page; the 404 removes inherited canonicals and sets noindex, follow. Static 404.html does not override Lovable hosting’s HTTP 200 SPA fallback.
- Fail publishing builds when static prerender fails, and cap the finite route registry; SEO validation checks every registered public route.
- Metered usage writes are service-role-only; client inserts permit only the own diagnosis teaser with server timestamps, so fabricated analysis rows cannot unlock refinements. Refinement count/write failures must stop generation.
- First-touch attribution is captured once per browser in `src/lib/track.ts` and written to `profiles` at sign-up only when empty; GA4 human traffic is the `sessao_humana` event fired on the first trusted gesture, because GA4 cannot filter bots by country at collection.
- The Profissional trial row is created only by `start_trial_if_eligible` (service-role RPC called from `_shared/rate-limit.ts` for `TRIAL_START_ACTIONS`, including final petition generation and AI preparation stages), never at sign-up or from the client, so the trial clock starts at first real AI use and cannot be self-granted.
- The sitemap index and per-type files are generated at build from `ROUTE_META` by `src/seo/sitemap.ts`; never hand-edit a sitemap, and add `lastmod` only for a real content change.
- Public article pages share `src/seo/legislacao.ts`, a hash-verified reviewed Planalto snapshot and a text-free catalog; keep builds offline, cap generated pages and never infer vigency or associate judgments without explicit citation evidence.
- Calculator AI handoffs describe completed results and captured inputs; Chat only pre-fills for deliberate submission, never auto-sends, and CPF/CNPJ explanation omits the identifier to minimize disclosure.
- Calculator situation pages share `calculadoraSituacoes.ts` for routes, presets, copy and JSON-LD; preserve the existing engines because a landing page must not introduce a new calculation rule.
- The human site map and generated llms indexes derive from `ROUTE_META`; retain approved editorial llms content and replace only the generated index to avoid drift.


- Calculator embeds share the existing engines, accept only finite slugs and sanitized partner identifiers, and open captured results on the fixed Honorífico origin; omit auth/AI inside the frame to avoid third-party-session dependence.
- Emit embed HTML as noindex outside ROUTE_META and sitemaps; the partner instructions page stays in the shared public registry so discovery remains consistent.

- Trial emails: explicit consent stamped by the server (RPC, or the signup trigger from the opt-in checkbox), hash-only opt-out, unique trial/stage claims, no automatic retry after ambiguous sends. Managed hourly callbacks remain send-disabled until opt-out is published; omit GA on its private URL.

- Keep the public home eager and lazy-load other routes under one Suspense; export libraries load on demand. landingImages holds only sized photo variants, keyed by the largest; originals stay out of the project.
- Informational account activity (calculation exports, citation check counts) is stored in `uso_eventos`, never in `usage_tracking`, so vanity counters cannot consume quotas or the hourly burst limit; only listed event types are shown and past activity is never estimated.
