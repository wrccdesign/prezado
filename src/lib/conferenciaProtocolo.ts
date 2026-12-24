import { extrairReferencias, avaliarReferencia, type ReferenciaNormativa } from './normativeReview';
import type { ArtigoNormativo } from '../../supabase/functions/_shared/normative';

export type Sinal = 'localizado' | 'atencao' | 'nao_localizado';
export const MAX_MINUTA = 30000;
// Minuta fictícia do botão "Testar com exemplo": três artigos da base, um artigo
// inexistente de propósito (mostra o "não localizado"), um prazo e um valor.
export const MINUTA_EXEMPLO = `EXEMPLO FICTÍCIO PARA TESTE. Não descreve caso, parte ou processo real.

A parte autora requer a tutela de urgência prevista no art. 300 do CPC, porque estão presentes a probabilidade do direito e o perigo de dano.

A responsabilidade pelo defeito do serviço decorre do art. 14 do CDC, e o descumprimento da obrigação sujeita o devedor a perdas e danos, nos termos do art. 389 do Código Civil.

Requer, ainda, a aplicação do art. 9999 do CPC.

A ré foi notificada para cumprir a obrigação em 15 dias úteis e permaneceu inerte.

Dá-se à causa o valor de R$ 10.000,00.`;
export interface ItemNumerico { chave: string; texto: string; contexto: string; valor: number }
export function extrairItens(texto: string) {
  function coletar(regex: RegExp, valor: (m: RegExpMatchArray) => number): ItemNumerico[] {
    return Array.from(texto.matchAll(regex), m => ({ chave: `${m.index}:${m[0]}`, texto: m[0],
      contexto: texto.slice(Math.max(0, m.index! - 70), m.index! + m[0].length + 100).trim(), valor: valor(m) }));
  }
  const prazos = coletar(/\b(\d{1,4})\s*(?:\([^\n)]{1,40}\)\s*)?dias\b(?:\s+(?:úteis|corridos))?/gi, m => Number(m[1]));
  const valores = coletar(/R\$\s*(\d{1,3}(?:\.\d{3})+,\d{2}|\d+,\d{2}|\d+)(?!\d|[.,]\d)/g, m => Number(m[1].replace(/\./g, '').replace(',', '.')));
  return { ...extrairReferencias(texto), prazos: prazos.slice(0, 8), valores: valores.slice(0, 8),
    numericosExcedentes: Math.max(0, prazos.length - 8) + Math.max(0, valores.length - 8) };
}
export function fontePlanalto(url: string): boolean {
  try { const u = new URL(url); return u.protocol === 'https:' && ['planalto.gov.br', 'www.planalto.gov.br'].includes(u.hostname); } catch { return false; }
}
export function conferirLei(ref: ReferenciaNormativa, artigos: ArtigoNormativo[]) {
  const resultado = avaliarReferencia(ref, artigos.filter(a => fontePlanalto(a.fonte_url)));
  const sinal: Sinal = resultado.estado === 'nao_encontrado' ? 'nao_localizado'
    : resultado.estado === 'ambigua' || resultado.estado === 'trecho_divergente' ? 'atencao' : 'localizado';
  return { ...resultado, sinal };
}
export function conferirValor(alegado: number, total: number, faltantes: number): Sinal {
  if (!Number.isFinite(total) || faltantes > 0) return 'nao_localizado';
  return Math.round(alegado * 100) === Math.round(total * 100) ? 'localizado' : 'atencao';
}
export const LEI_MENSAGENS = {
  ambigua: 'Norma não identificada. Informe a lei junto do artigo. Não escolhemos a norma pelo número.',
  nao_encontrado: 'Não localizado na base consultada com fonte do Planalto. Isso não significa inexistência ou revogação.',
  localizado: 'Artigo localizado na compilação. Não certifica vigência, fundamento ou aplicação ao caso.',
  trecho_localizado: 'Trecho entre aspas localizado na compilação. A aplicação e a vigência exigem revisão humana.',
  trecho_divergente: 'O trecho entre aspas diverge da compilação. Confira a fonte; a minuta não foi alterada.',
};