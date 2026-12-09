import type { LegalAnalysis } from "@/types/analysis";

/** Estado enviado à tela de Petição para redigir a contestação da peça analisada. */
export function buildContestacaoState(r: LegalAnalysis, inicial: string, peca: "Contestação" | "Apelação" = "Contestação") {
  const lista = (t: string, xs?: string[]) => (xs?.length ? `${t}\n${xs.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\n` : "");
  const normas = (xs?: Array<{ lei: string; artigos: string[] }>) => (xs ?? []).map((n) => `${n.lei}${n.artigos?.length ? ` (${n.artigos.join(", ")})` : ""}`);
  const analise = `Tipo de causa: ${r.tipo_de_causa}\nResumo: ${r.resumo}\nJurisdição: ${r.jurisdicao_competente}\n\n`
    + lista(peca === "Apelação" ? "PONTOS FRACOS DA DECISÃO:" : "PONTOS FRACOS DA INICIAL:", r.pontos_fracos)
    + lista(peca === "Apelação" ? "RISCOS PROCESSUAIS APONTADOS:" : "RISCOS PROCESSUAIS PARA A PARTE AUTORA:", r.riscos_processuais)
    + lista("LEGISLAÇÃO APLICÁVEL:", normas(r.legislacao_aplicavel as any))
    + lista("DIRECIONAMENTOS:", r.direcionamentos);
  return { contestacao: { inicial: (inicial || "").slice(0, 40000), analise: analise.trim(), vara: r.jurisdicao_competente, peca } };
}

/** Mesmo estado, para redigir a apelação (arts. 1.009 a 1.014 do CPC) contra a sentença analisada. */
export const buildApelacaoState = (r: LegalAnalysis, sentenca: string) => buildContestacaoState(r, sentenca, "Apelação");

const NOMES: Record<string, string> = {
  sentenca: "uma sentença", peticao_inicial: "uma petição inicial", decisao_interlocutoria: "uma decisão interlocutória",
  contestacao: "uma contestação", recurso: "um recurso", acordao: "um acórdão", contrato: "um contrato", outro: "um documento que não é sentença nem petição inicial",
};

/** Sinais textuais de sentença, para análises antigas sem tipo_documento. */
const pareceSentenca = (t: string) => /\bjulgo\s+(im)?procedente|\bjulgo\s+extint|\bjulgo\s+parcialmente|\bsenten[çc]a\b/i.test(t);
const pareceInicial = (t: string) => /\bexcelent[íi]ssimo|\bvem\s+(respeitosamente\s+)?(à|a)\s+presen[çc]a|\bpropor\b|\bajuizar\b|\bd[oa]s?\s+pedidos?\b/i.test(t);

/**
 * Aviso quando a peça escolhida não cabe contra o documento analisado.
 * Apelação só contra sentença (art. 1.009 do CPC); contestação responde à petição inicial (art. 335).
 * Retorna null quando não há incompatibilidade identificável.
 */
export function avisoPecaIncompativel(r: Pick<LegalAnalysis, "tipo_documento">, texto: string, peca: "Contestação" | "Apelação"): string | null {
  const tipo = r.tipo_documento ?? (pareceSentenca(texto || "") ? "sentenca" : pareceInicial(texto || "") ? "peticao_inicial" : undefined);
  if (!tipo) return null;
  const nome = NOMES[tipo] ?? NOMES.outro;
  if (peca === "Apelação" && tipo !== "sentenca") {
    if (tipo === "decisao_interlocutoria") return `O documento analisado parece ser ${nome}. A apelação (art. 1.009 do CPC) cabe contra sentença. Contra decisão interlocutória, o recurso cabível costuma ser o agravo de instrumento (art. 1.015 do CPC).`;
    if (tipo === "acordao") return `O documento analisado parece ser ${nome}. A apelação (art. 1.009 do CPC) cabe contra sentença de primeiro grau, não contra acórdão de tribunal.`;
    if (tipo === "peticao_inicial") return `O documento analisado parece ser ${nome}. A apelação (art. 1.009 do CPC) cabe só depois da sentença. Para responder a uma petição inicial, a peça cabível é a contestação (art. 335 do CPC).`;
    return `O documento analisado parece ser ${nome}. A apelação (art. 1.009 do CPC) cabe apenas contra sentença.`;
  }
  if (peca === "Contestação" && tipo !== "peticao_inicial") {
    if (tipo === "sentenca") return `O documento analisado parece ser ${nome}. A contestação (art. 335 do CPC) responde à petição inicial. Contra a sentença, a peça cabível é a apelação (art. 1.009 do CPC).`;
    return `O documento analisado parece ser ${nome}. A contestação (art. 335 do CPC) responde à petição inicial do autor.`;
  }
  return null;
}
