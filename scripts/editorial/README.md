# Editorial review: objective checks (stage 3)

Run from the project root: `bun run check:editorial [output.json]`.
The default internal report is `.lovable/reviews/editorial-stage3.json`.
`bun run test -- --maxWorkers=2` includes regression tests and the real inventory check.

## Scope and trust boundaries

- `inventory.json` preserves the 187 exact units and the human-curated categories/groups from stage 1. It is not a list of errors or approvals. `content.ts` resolves the current public data; changed or absent fields require reclassification, never silently refresh the approved baseline.
- `sources.json` preserves 25 complete provisions: 23 read from the existing official-text Cloud tables on 18 December 2026, plus two from Law 9.099/95 (below). Their original capture was 11 December 2026. UTF-8 SHA-256 was checked before saving. It supplements the existing public `legislacaoSnapshot.json`, without modifying that public capture.
- Law 9.099/95, arts. 42 and 12-A, were captured on 18 December 2026 from the official Planalto page with `capture_source.py` (same deterministic parser as `scripts/legislation`, never overwriting a provision). The page was read through the page-reading service because direct requests to Planalto are reset; `pagina_sha256` is the UTF-8 hash of the HTML as returned by that service, not of the raw bytes served. The law is not in the Cloud legislation tables or public law pages. Any other article of that law stays `artigo_nao_localizado`: missing evidence here, not a nonexistent provision. Locating these articles lifted the source-pending block on R04 only; its paraphrases, the 48-hour preparo and the year-end suspension still need human legal review. Four documentary recommendations in the algorithmic-transparency model lack an identified normative source. No source is invented to clear them.
- Explicit nearby norm names take precedence over the page's identified source. A preceding sentence's norm must not leak into a subsequent unqualified citation. Paragraph/inciso support and legal meaning are not certified by finding the article.
- Literal quotations compare NFC and whitespace only. No paraphrase, semantic similarity or AI approval.
- Human triage uses the inventory's categories. Mixed statements, practical recommendations, examples with legal premises and exceptions retain legal-review status even when technical evidence passes. Purely editorial statements are not a legal endorsement.
- `calculator-harness.ts` executes the **existing** `calcular-prazo` handler after TypeScript transpilation, with injected dependencies and an empty holiday calendar. It has no credentials, network, database writes or real quota consumption. Imports are checked fail-closed if the handler structure changes. This avoids a duplicate deadline algorithm; it does not exercise production infrastructure, local calendars or prove the legal starting event.
- Expected dates are parsed from current example copy, separately from actual results. The nine examples verify publication, start and expiry. The preset's day count is compared independently.

## Versioning and output

Unit fingerprints bind exact current copy, field, page/application, category, group, source URLs/dates/hashes (including actual text hash), checker version and the engine version for examples. Recommendations without explicit articles conservatively depend on the available primary-norm capture. Group fingerprints bind member fingerprints and pages. `canReuseApproval` is a compatibility helper, not an authorization decision: the authenticated RPCs and immutable history from stage 2 remain authoritative.

A new source capture or changed content/engine requires rechecking. There is **no automatic polling of official websites or certification of current vigency**. Missing evidence and human-review items are reported, not automatically removed or published. The CLI fails on content drift, corrupted sources, changed source binding, and incorrect/unreadable examples. Its successful exit is a technical check, not permission to publish; missing normative evidence can coexist with that exit.

The report records evidence, pending reasons, exact excerpts, versions, pages and groups. It writes no editorial rows or reviewer permissions. Stage 4 will integrate this evidence into the separately authorized private screen; stage 5 will pilot the editorial workflow. No public visual changes, automatic publishing or per-user AI-output review are part of stage 3.
