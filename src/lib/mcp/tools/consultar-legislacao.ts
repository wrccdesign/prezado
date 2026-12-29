import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { AVISO_NORMATIVO, NORMAS, planejarBusca, type NormaCodigo } from "../../../../supabase/functions/_shared/normative";
import { linkArtigoPlanalto } from "../../linkPlanalto";
import { textoComNota } from "../conferencia";
import { supabaseForUser } from "../supabase";

const FALHA = "A consulta à legislação está indisponível agora. Tente novamente em alguns minutos e não reproduza texto de lei de memória como se fosse conferido.";
const ESCOPO = Object.values(NORMAS).join(", ");
const SEM_RESULTADO = `Nenhum artigo foi localizado na base do Honorífico para esta consulta. A base cobre apenas: ${ESCOPO}. Isso não significa que o dispositivo não exista. Informe ao usuário que o texto não foi conferido e não o reproduza de memória.`;
const VIGENCIA_NAO_CONFIRMADA =
  "Vigência não confirmada: o texto é cópia da fonte oficial na data da coleta, sem conferência de revogação ou alteração posterior. Confira no link antes de usar.";
const LIMITE_TOTAL = 18000;
const CODIGOS = Object.keys(NORMAS) as [NormaCodigo, ...NormaCodigo[]];

type Linha = Record<string, unknown>;
const texto = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

function nomeDaFonte(codigo: string, url: string | null) {
  if (codigo === "p2041") return "Ministério do Trabalho e Emprego (gov.br)";
  return url?.includes("planalto.gov.br") ? "Planalto" : "Fonte oficial";
}

/** Só devolve uma vigência quando a base registra uma; "nao_verificada" vira ausência. */
function vigenciaConhecida(status: unknown) {
  const valor = texto(status);
  return valor && valor !== "nao_verificada" ? valor : null;
}

/**
 * Lê o texto oficial pela função `consultar-legislacao`: fora da cota mensal,
 * com trava por hora e registro de uso feitos no servidor.
 */
export default defineTool({
  name: "consultar_legislacao",
  title: "Consultar legislação",
  description: `Consulta o texto oficial de artigos de lei na base do Honorífico, por número de artigo (por exemplo: art. 300 do CPC) ou por termos. Cobre apenas: ${ESCOPO}. Cada artigo traz a fonte oficial, o link e a vigência quando conhecida. Avisa quando o artigo não foi localizado ou quando a vigência não foi confirmada. Não usa a cota mensal do plano.`,
  inputSchema: {
    consulta: z.string().trim().min(2).max(500).describe("Artigo ou termos, por exemplo: art. 186 do Código Civil, ou tutela de urgência"),
    norma: z.enum(CODIGOS).optional().describe("Código da norma para restringir a consulta: cf, cpc, cc, clt, cdc, oab, inq, cp, cpp, ec141, d13173 ou p2041"),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ consulta, norma }, ctx) => {
    const erro = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });
    if (!ctx.isAuthenticated()) return erro("Não autenticado");

    let linhas: Linha[];
    try {
      const resposta = await supabaseForUser(ctx).functions.invoke("consultar-legislacao", {
        body: { consulta, ...(norma ? { norma } : {}) },
      });
      if (resposta.error) {
        const contexto = (resposta.error as { context?: Response }).context;
        const corpo = await contexto?.json?.().catch(() => null);
        if (contexto?.status === 429 && typeof corpo?.error === "string") return erro(corpo.error);
        return erro(FALHA);
      }
      if (!Array.isArray(resposta.data?.artigos)) return erro(FALHA);
      linhas = resposta.data.artigos;
    } catch {
      return erro(FALHA);
    }

    let restante = LIMITE_TOTAL;
    const artigos = linhas.flatMap((a) => {
      const completo = texto(a.texto);
      const codigo = texto(a.norma_codigo);
      const url = texto(a.fonte_url);
      // Sem texto ou sem fonte oficial não há o que citar com segurança.
      if (!completo || !codigo || !url || restante < 500) return [];
      const trecho = completo.slice(0, restante);
      restante -= trecho.length;
      const vigencia = vigenciaConhecida(a.status_vigencia);
      return [{
        norma: NORMAS[codigo as NormaCodigo] ?? codigo,
        codigo,
        secao: a.secao === "adct" ? "ADCT" : "principal",
        artigo: texto(a.numero),
        texto: trecho,
        texto_parcial: trecho.length < completo.length,
        fonte: nomeDaFonte(codigo, url),
        link: linkArtigoPlanalto(url, completo),
        vigencia,
        vigencia_confirmada: vigencia !== null,
        nota: vigencia !== null ? null : "Vigência não confirmada pelo Honorífico. Confira a redação atual no link.",
      }];
    });

    const pedidos = planejarBusca(consulta, norma).numeros;
    const achados = new Set(artigos.map((a) => a.artigo));
    const nao_localizados = pedidos.filter((n) => !achados.has(n)).map((n) => `art. ${n}`);

    const avisos: string[] = [];
    if (artigos.length === 0) avisos.push(SEM_RESULTADO);
    else if (nao_localizados.length) {
      avisos.push(`Não localizado na base do Honorífico: ${nao_localizados.join(", ")}. Informe isso ao usuário e não reproduza esse texto de memória.`);
    }
    if (artigos.some((a) => !a.vigencia_confirmada)) avisos.push(VIGENCIA_NAO_CONFIRMADA);
    if (artigos.some((a) => a.texto_parcial) || artigos.length < linhas.length) {
      avisos.push("Parte do texto foi cortada por tamanho. Consulte o texto completo no link da fonte.");
    }
    if (artigos.length) avisos.push(AVISO_NORMATIVO);

    const faltou = nao_localizados.length ? ` Não localizado na base: ${nao_localizados.join(", ")}.` : "";
    const nota = artigos.length === 0
      ? "Artigo não localizado na base do Honorífico. O texto não foi conferido."
      : (artigos.some((a) => !a.vigencia_confirmada)
        ? "Texto copiado da fonte oficial na data da coleta. O Honorífico não confirmou a vigência: confira a redação atual no link."
        : "Texto copiado da fonte oficial. Confira a redação no link antes de usar.") + faltou;

    const saida = { nota_conferencia: nota, total: artigos.length, avisos, nao_localizados, artigos };
    return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
  },
});
