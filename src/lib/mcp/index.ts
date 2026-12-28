import { auth, defineMcp } from "@lovable.dev/mcp-js";
import buscarJurisprudencia from "./tools/buscar-jurisprudencia";
import verDecisao from "./tools/ver-decisao";
import buscarSumulas from "./tools/buscar-sumulas";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "honorifico",
  title: "Honorífico",
  version: "0.1.0",
  instructions:
    "Ferramentas do Honorífico, plataforma de pesquisa jurídica brasileira. Use buscar_jurisprudencia para localizar decisões com fonte, ver_decisao para os dados de uma decisão e buscar_sumulas para enunciados. Cite sempre o link da fonte e nunca invente número de processo ou precedente.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [buscarJurisprudencia, verDecisao, buscarSumulas],
});
