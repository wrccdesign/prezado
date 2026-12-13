import { formatBRL, prefillLinha, type PeticaoPrefill } from './peticaoPrefill';

/** Only describes a completed result. It never recalculates or infers legal rights. */
export function buildCalculoPrompt(origem: string, resumo: string): string {
  return `Explique este resultado da ${origem}, com base nos dados abaixo. Separe entradas, operações, limites e pontos que precisam de conferência. Não invente dados, fontes ou precedentes, não trate uma estimativa como direito reconhecido e não altere os valores calculados. Se faltarem dados, diga quais.\n\nResultado informado pela calculadora:\n${resumo.slice(0, 10000)}`;
}

export function resumoPeticaoCalculo(p: PeticaoPrefill): string {
  return [p.fatos, p.pedidos ?? prefillLinha(p), typeof p.valor === 'number' ? `Total informado: ${formatBRL(p.valor)}.` : ''].filter(Boolean).join('\n\n');
}