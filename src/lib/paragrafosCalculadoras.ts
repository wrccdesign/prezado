import type { ResultadoRescisao } from "./rescisao";
import { dataBRdeISO, type PrazoEntradas, type PrazoResultadoMemoria } from "./memoriaPrazoDatas";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
const pct = (v: number) => `${v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
const semPonto = (s: string) => s.trim().replace(/[.;]+$/, "");

export interface DadosParagrafoRescisao {
  tipo: string;
  admissao: string;
  demissao: string;
  resultado: Pick<ResultadoRescisao, "verbas" | "fgts" | "totalBruto" | "totalFgts">;
  fonte: string;
}

/** Descreve as verbas calculadas, sem transformar estimativa em direito reconhecido. */
export function montarParagrafoRescisao(d: DadosParagrafoRescisao): string {
  const verbas = d.resultado.verbas.map((v) => `${v.label}: ${brl(v.valor)}`).join("; ");
  const fgts = d.resultado.totalFgts > 0
    ? ` Os depósitos na conta do FGTS somam ${brl(d.resultado.totalFgts)} e ficam fora do total de verbas.`
    : "";
  return `O cálculo da rescisão, na modalidade ${d.tipo}, considera admissão em ${dataBRdeISO(d.admissao)} e saída em ${dataBRdeISO(d.demissao)}. As verbas estimadas são: ${verbas}, totalizando ${brl(d.resultado.totalBruto)} brutos, sem desconto de INSS e IRRF.${fgts} A memória anexa apresenta as fórmulas e a base legal utilizada: ${semPonto(d.fonte)}.`;
}

export interface ResultadoPensaoParagrafo {
  minimo: number;
  sugerido: number;
  maximo: number;
  porFilhoSug: number;
  percentualMin: number;
  percentualSug: number;
  percentualMax: number;
}

export interface DadosParagrafoPensao {
  renda: number;
  filhos: number;
  resultado: ResultadoPensaoParagrafo;
  fonte: string;
}

/** Apresenta a faixa da calculadora como referência, sem sugerir percentual legal fixo. */
export function montarParagrafoPensao(d: DadosParagrafoPensao): string {
  const r = d.resultado;
  const filhos = `${d.filhos} ${d.filhos === 1 ? "filho" : "filhos"}`;
  const porFilho = d.filhos > 1 ? `, equivalente a ${brl(r.porFilhoSug)} por filho` : "";
  return `A calculadora de alimentos considera renda líquida informada de ${brl(d.renda)} e ${filhos}. A faixa de referência vai de ${brl(r.minimo)} (${pct(r.percentualMin)} da renda) a ${brl(r.maximo)} (${pct(r.percentualMax)} da renda), com valor sugerido de ${brl(r.sugerido)} (${pct(r.percentualSug)} da renda)${porFilho}. Não há percentual fixado em lei: o valor é uma referência de partida, e a fixação depende das necessidades do alimentando e das possibilidades do alimentante. A memória anexa detalha os percentuais aplicados e a base legal: ${semPonto(d.fonte)}.`;
}

export interface ComponenteCustasParagrafo {
  rotulo: string;
  valor: number;
  tipo_guia: string;
  codigo_receita?: string | null;
}

export interface DadosParagrafoCustas {
  tribunal: string;
  ato: string;
  dataAto: string;
  dataRecolhimento: string;
  valorBase: number;
  valorDevido: number;
  componentes: ComponenteCustasParagrafo[];
  isento: boolean;
  motivoIsencao: string | null;
  fonte: string;
}

/** Descreve o preparo calculado e remete a emissão ao portal oficial do tribunal. */
export function montarParagrafoCustas(d: DadosParagrafoCustas): string {
  const componentes = d.componentes.map((c) => `${c.rotulo}: ${brl(c.valor)} (guia ${c.tipo_guia}${c.codigo_receita ? `, código ${c.codigo_receita}` : ""})`).join("; ");
  const base = d.valorBase > 0 ? ` A base de cálculo informada é ${brl(d.valorBase)}.` : "";
  const isencao = d.isento ? ` O resultado registra isenção${d.motivoIsencao ? `: ${semPonto(d.motivoIsencao)}` : ""}.` : "";
  const fontes = [...new Set(d.fonte.split(";").map((f) => f.trim()).filter(Boolean))];
  const baseLegal = fontes.length ? ` A base legal utilizada é ${fontes.join("; ")}.` : " A base legal utilizada consta da memória anexa.";
  return `Para ${d.ato}, no ${d.tribunal}, com ato em ${dataBRdeISO(d.dataAto)} e recolhimento previsto para ${dataBRdeISO(d.dataRecolhimento)}, o cálculo estima custas de ${brl(d.valorDevido)}.${base} O detalhamento é: ${componentes}.${isencao}${baseLegal} A memória anexa reúne as fórmulas e a unidade fiscal utilizadas. A emissão e o pagamento da guia são feitos no portal oficial do tribunal, e o valor deve ser conferido no ato da emissão.`;
}

export interface DadosParagrafoPrazo {
  entradas: PrazoEntradas;
  resultado: PrazoResultadoMemoria;
}

/** Descreve a contagem sem declarar tempestividade nem substituir a conferência do tribunal. */
export function montarParagrafoPrazo(d: DadosParagrafoPrazo): string {
  const { entradas: e, resultado: r } = d;
  const tipoData = r.tipo_data === "disponibilizacao" ? "disponibilização no DJe" : "publicação ou intimação";
  const excluidos = r.dias_excluidos.length === 0
    ? "Não houve dias excluídos no período."
    : r.dias_excluidos.length === 1
      ? "Foi excluído 1 dia da contagem, detalhado na memória anexa."
      : `Foram excluídos ${r.dias_excluidos.length} dias da contagem, detalhados na memória anexa.`;
  const baseLegal = r.base_legal.length ? ` A base legal utilizada é ${r.base_legal.join("; ")}.` : " A base legal utilizada consta da memória anexa.";
  return `O cálculo do prazo de ${e.tipoPrazo}, de ${e.dias} dias ${r.contagem === "uteis" ? "úteis" : "corridos"}, considera ${dataBRdeISO(r.data_referencia)} como data de ${tipoData}, com início da contagem em ${dataBRdeISO(r.data_inicio_contagem)} e vencimento em ${dataBRdeISO(r.data_vencimento)}. ${excluidos}${baseLegal} A memória anexa detalha a cobertura do calendário. O resultado não é certidão de tempestividade; confira a intimação, as suspensões e o calendário no sistema do tribunal.`;
}
