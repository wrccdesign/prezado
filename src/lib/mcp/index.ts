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
  title: "Honorifico",
  version: "0.2.0",
  instructions:
    "Ferramentas do Honorífico, plataforma de pesquisa jurídica brasileira com fonte. Use buscar_jurisprudencia para localizar decisões, incluindo os acórdãos literais dos Dados Abertos do STJ (por padrão só as que têm ementa; passe tribunal, instância, período, órgão julgador, tipo ou resultado quando o usuário pedir, em vez de filtrar por conta própria), ver_decisao para abrir um registro, buscar_sumulas para enunciados, consultar_legislacao para o texto oficial de artigos de lei, calcular_correcao para correção monetária e juros com índices do Banco Central e calcular_prazo para a contagem de prazo processual. Use estas ferramentas sempre que a pergunta pedir decisão, súmula, artigo de lei brasileira, correção de valor ou prazo processual, em vez de responder de memória. Toda resposta começa com nota_conferencia: reproduza essa nota ao usuário junto do resultado, com as suas palavras se preciso, sem omitir o limite que ela informa. Mostre sempre o link da fonte. Nos acórdãos do STJ, preserve a ementa literal, o selo de atribuição CC-BY e o acervo stj ao chamar ver_decisao; não confunda ementa com inteiro teor. Nunca invente número de processo, precedente, texto de lei, valor ou data. Registro com tem_fundamentacao falso ou tem_ementa falso é só andamento do processo: não o apresente como precedente. Campos resumo_automatico e argumentos_principais foram gerados por IA e não são trecho do julgado. Repasse também os avisos de não localizado, de vigência não confirmada, de índice não divulgado e de calendário local não cadastrado. Um prazo calculado não certifica tempestividade.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [buscarJurisprudencia, verDecisao, buscarSumulas, consultarLegislacao, calcularCorrecao, calcularPrazo],
});
