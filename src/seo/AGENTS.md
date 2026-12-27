# Rules for this folder

- Browser SEO reads the compact virtual head-field map generated from ROUTE_META by scripts/runtime-route-meta.ts; keep full guide/catalog/JSON-LD dependencies build-only on this path to reduce homepage startup weight without changing canonical metadata.

- Thin-article flag (`raso`) is computed by `scripts/legislation/public_snapshot.py` into the text-free catalog; `noindex` routes stay in `ROUTE_META` with HTML and internal links but leave sitemaps and the llms index. Curated articles always index.
- Account and signed-in work screens live in `privateRoutes.ts`, outside `ROUTE_META`: the build emits a noindex shell for each and `SEO` marks them at runtime, so they never reach sitemaps or the llms index. Guest-facing tools such as `/conferir-protocolo` belong in `ROUTE_META` with static content, social metadata and discovery entries.
- Calculator-to-guide links derive from each guide's own calculator links (`guiasParaCalculadora`), and guide/minuta `Article` data name only the platform as author; `lastmod.ts` is the dependency-free date source for sitemaps and JSON-LD.
- Guides with no calculator set `cta.titulo` and `cta.ia`; the calculation invitation stays the default, so a legal-update guide never promises a calculation it lacks.
- Document lists ("O que você vai precisar") live in `documentosNecessarios.ts`, keyed by route path and read by both the React block and the static HTML; cite only articles confirmed in the legislation base and always keep the non-exhaustive note, so a list never reads as a closed legal requirement.
- Calculator situation pages without their own `sections` (legal basis and worked example) are thin: `situacaoIndexavel` marks them `noindex`, so they keep HTML and links but leave sitemaps; index one by adding reviewed sections, never by flipping the flag.
- `/planos` carries only Breadcrumb and FAQ data: a software subscription is not a shop product, so `Product`/`Offer` would trigger invalid merchant listings.
- The `/calculadoras` hub (React and static) links to every calculator route, and each parent calculator links to its own situations, so no calculator depends on the sitemap alone for discovery.
