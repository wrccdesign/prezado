# Rules for this folder

- Thin-article flag (`raso`) is computed by `scripts/legislation/public_snapshot.py` into the text-free catalog; `noindex` routes stay in `ROUTE_META` with HTML and internal links but leave sitemaps and the llms index. Curated articles always index.
- Account and work screens live in `privateRoutes.ts`, outside `ROUTE_META`: the build emits a noindex shell for each and `SEO` marks them at runtime, so they never reach sitemaps or the llms index.
- Calculator-to-guide links derive from each guide's own calculator links (`guiasParaCalculadora`), and guide/minuta `Article` data name only the platform as author; `lastmod.ts` is the dependency-free date source for sitemaps and JSON-LD.
