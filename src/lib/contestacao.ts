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
