# Image variants
- Personal avatars use a private owner-scoped bucket and user-owned paths, separate from office branding, so header personalization never changes document branding or paid access.
- Preserve alpha transparency when resizing product captures; opaque photo conversion must not flatten transparent device cutouts.

- Case checklist identities include origin, source text and canonical result so marks do not leak between cases or result versions; declarations stay separate from metered analyses and never certify legal sufficiency.

- Client-update summaries (`resumo-andamento`) send only the pasted court entry to the model; client name and case number are merged in the browser and nothing is stored, to minimize personal data. Wording and source-date warnings are pure in `src/lib/resumoCliente.ts` and run on edited text.

- Paid export features (conference report, paragraph for the complaint) decide access only through `podeUsarRecursoPago` in `src/lib/planoRecursos.ts` and build their text in pure modules (`relatorioConfira.ts`, `paragrafoInicial.ts`, `paragrafosCalculadoras.ts`), so the plan frontier and the document wording stay testable and never copy the pasted draft.

- Every MCP tool result opens with `nota_conferencia` through `textoComNota` (`src/lib/mcp/conferencia.ts`), and `mcp/decisao.ts` classifies a record before it is returned, so an assistant never receives a DataJud movement list as a decision or a result without its limit.

- The MCP decision search re-checks every filter on each merged result in pure `mcp/filtros.ts` (drop contradictions, flag missing data) and hides records without ementa by default, because the site search merges vector and live DataJud hits unfiltered; the site function itself stays unchanged.
