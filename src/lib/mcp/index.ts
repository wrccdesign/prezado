import { auth, defineMcp } from "@lovable.dev/mcp-js";
import buscarJurisprudencia from "./tools/buscar-jurisprudencia";
import verDecisao from "./tools/ver-decisao";
import buscarSumulas from "./tools/buscar-sumulas";
import consultarLegislacao from "./tools/consultar-legislacao";
import calcularCorrecao from "./tools/calcular-correcao";
import calcularPrazo from "./tools/calcular-prazo";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "honorifico",
  title: "Honorífico",
  version: "0.1.0",
  instructions:
    "Ferramentas do Honorífico, plataforma de pesquisa jurídica brasileira. Use buscar_jurisprudencia para localizar decisões com fonte, ver_decisao para os dados de uma decisão, buscar_sumulas para enunciados, consultar_legislacao para o texto oficial de artigos de lei, calcular_correcao para correção monetária e juros com índices do Banco Central e calcular_prazo para a contagem de prazo processual. Cite sempre o link da fonte, nunca invente número de processo, precedente, texto de lei, valor ou data, e repasse ao usuário os avisos de não localizado, de vigência não confirmada, de índice não divulgado e de calendário local não cadastrado. Um prazo calculado não certifica tempestividade.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [buscarJurisprudencia, verDecisao, buscarSumulas, consultarLegislacao, calcularCorrecao, calcularPrazo],
});
