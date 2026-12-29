import { auth, defineMcp } from "@lovable.dev/mcp-js";
import buscarJurisprudencia from "./tools/buscar-jurisprudencia";
import verDecisao from "./tools/ver-decisao";
import buscarSumulas from "./tools/buscar-sumulas";
import consultarLegislacao from "./tools/consultar-legislacao";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "honorifico",
  title: "Honorífico",
  version: "0.1.0",
  instructions:
    "Ferramentas do Honorífico, plataforma de pesquisa jurídica brasileira. Use buscar_jurisprudencia para localizar decisões com fonte, ver_decisao para os dados de uma decisão e buscar_sumulas para enunciados e consultar_legislacao para o texto oficial de artigos de lei. Cite sempre o link da fonte, nunca invente número de processo, precedente ou texto de lei, e repasse ao usuário os avisos de não localizado e de vigência não confirmada.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [buscarJurisprudencia, verDecisao, buscarSumulas, consultarLegislacao],
});
