/**
 * Parágrafo para a inicial: descreve o cálculo concluído com os mesmos números,
 * os índices efetivamente aplicados e a fonte que a calculadora devolveu. A base
 * legal fica na memória anexa, sem resumo. Não cria tese nem fundamento.
 */
export interface DadosParagrafo {
  valorOriginal: number;
  valorCorrigido: number;
  juros: number;
  multa: number;
  honorarios: number;
  total: number;
  dataInicial: string; // ISO
  dataFinal: string; // ISO
  /** Rótulo do índice escolhido; vazio quando não houve correção monetária. */
  indiceRotulo: string;
  /** Índice efetivamente aplicado em cada trecho da memória, na ordem. */
  criterios?: CriterioPeriodo[];
  fonte: string;
  ultimaSincronizacao?: string | null;
}
export interface CriterioPeriodo { de: string; ate: string; indice: string }

/** Agrupa a memória mês a mês em trechos consecutivos com o mesmo índice aplicado. */
export function agruparCriterios(memoria: { mes_ref: string; indice: string }[]): CriterioPeriodo[] {
  const trechos: CriterioPeriodo[] = [];
  for (const m of memoria) {
    const ultimo = trechos[trechos.length - 1];
    if (ultimo && ultimo.indice === m.indice) ultimo.ate = m.mes_ref;
    else trechos.push({ de: m.mes_ref, ate: m.mes_ref, indice: m.indice });
  }
  return trechos;
}
const mesBR = (ref: string) => { const [a, m] = ref.split("-"); return a && m ? `${m}/${a}` : ref; };

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
const dataBR = (iso: string) => {
  const [a, m, d] = iso.slice(0, 10).split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
};
const semPonto = (s: string) => s.trim().replace(/[.;]+$/, "");

export const AVISO_PARAGRAFO =
  "Revise antes de usar. O texto descreve o cálculo e suas fontes; não avalia a tese nem substitui a conferência dos documentos do caso.";

export function montarParagrafoInicial(d: DadosParagrafo): string {
  const partes: string[] = [];
  const trechos = d.criterios ?? [];
  const criterio = trechos.length > 1
    ? `pelos índices aplicados em cada período (${trechos.map((t) => `${t.de === t.ate ? `em ${mesBR(t.de)}` : `de ${mesBR(t.de)} a ${mesBR(t.ate)}`}, ${t.indice}`).join("; ")})`
    : `pelo índice ${trechos[0]?.indice ?? d.indiceRotulo}`;
  const correcao = d.indiceRotulo
    ? `foi atualizado até ${dataBR(d.dataFinal)} ${criterio}, o que resulta em ${brl(d.valorCorrigido)}`
    : `foi apurado até ${dataBR(d.dataFinal)}, sem correção monetária`;
  partes.push(`O valor de ${brl(d.valorOriginal)}, devido desde ${dataBR(d.dataInicial)}, ${correcao}.`);
  const acrescimos = [
    d.juros > 0 ? `juros de mora de ${brl(d.juros)}` : "",
    d.multa > 0 ? `multa de ${brl(d.multa)}` : "",
    d.honorarios > 0 ? `honorários de ${brl(d.honorarios)}` : "",
  ].filter(Boolean);
  partes.push(
    acrescimos.length
      ? `Somados ${acrescimos.join(", ")}, o débito totaliza ${brl(d.total)}, conforme a memória de cálculo mês a mês anexa.`
      : `O débito totaliza ${brl(d.total)}, conforme a memória de cálculo mês a mês anexa.`,
  );
  if (d.fonte.trim()) {
    const sync = d.ultimaSincronizacao ? `, sincronizados em ${dataBR(d.ultimaSincronizacao)}` : "";
    partes.push(`Os índices foram obtidos de ${semPonto(d.fonte)}${sync}.`);
  }
  partes.push("A base legal de cada período consta da memória anexa.");
  return partes.join(" ");
}
