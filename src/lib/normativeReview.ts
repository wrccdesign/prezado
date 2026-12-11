import { NORMAS, type ArtigoNormativo, type NormaCodigo } from '../../supabase/functions/_shared/normative';

export interface ReferenciaNormativa { chave: string; numero: string; norma?: NormaCodigo; secao: string; rotulo: string; trecho?: string }
const numero = '\\d{1,4}(?:\\.\\d{3})?(?:-[a-z]{1,2}){0,2}';
function codigos(texto: string): NormaCodigo[] {
  const t = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return (Object.keys(NORMAS) as NormaCodigo[]).filter(c => ({
    cf: /\bcf(?:\/88)?\b|constituicao federal|\badct\b/, cpc: /\bcpc\b|codigo de processo civil/,
    cc: /\bcc\b|codigo civil/, clt: /\bclt\b|consolidacao das leis do trabalho/, cdc: /\bcdc\b|defesa do consumidor|8\.?078/, oab: /estatuto da (?:advocacia|oab)|8\.?906/, inq: /inquilinato|lei de locacoes|8\.?245/, cp: /\bcp\b|codigo penal/, cpp: /\bcpp\b|processo penal/,
  }[c]).test(t));
}
/** Only explicit, nearby code names bind an article. Never infer the code from its number. */
export function extrairReferencias(texto: string) {
  const referencias: ReferenciaNormativa[] = [];
  const pattern = new RegExp(`\\bart(?:igos?|s)?\\.?\\s*(${numero}(?:\\s*(?:,|e)\\s*${numero})*)`, 'gi');
  for (const m of texto.matchAll(pattern)) {
    const fim = m.index! + m[0].length;
    const depois = texto.slice(fim, fim + 140).split(/[\n:;“".!?]|\bart(?:igos?|s)?\.?\s*\d/i)[0];
    const antes = texto.slice(Math.max(0, m.index! - 100), m.index).split(/[\n:;.!?]/).pop()!;
    const candidatos = codigos(depois).length ? codigos(depois) : codigos(antes);
    const norma = candidatos.length === 1 ? candidatos[0] : undefined;
    const secao = /\badct\b/i.test(depois + ' ' + antes) ? 'adct' : 'principal';
    const numeros = m[1].match(new RegExp(numero, 'gi'))!;
    const quote = texto.slice(fim, fim + 2200).match(/^[^\n:;“"]{0,140}:?\s*[“"]([^”"\n]{15,2000})[”"]/);
    for (const n of numeros) {
      const normal = n.replace(/\./g, '').toUpperCase();
      const trecho = numeros.length === 1 ? quote?.[1] : undefined;
      const chave = `${norma ?? '?'}:${secao}:${normal}:${trecho ?? ''}`;
      if (!referencias.some(r => r.chave === chave)) referencias.push({ chave, numero: normal, norma, secao,
        rotulo: `${norma ? NORMAS[norma] : 'Norma não identificada'}${secao === 'adct' ? ', ADCT' : ''}, art. ${normal}`, trecho });
    }
  }
  return { referencias: referencias.slice(0, 12), excedentes: Math.max(0, referencias.length - 12) };
}
export function avaliarReferencia(ref: ReferenciaNormativa, artigos: ArtigoNormativo[]) {
  if (!ref.norma) return { estado: 'ambigua' as const };
  const artigo = artigos.find(a => a.norma_codigo === ref.norma && a.secao === ref.secao && a.numero.toUpperCase() === ref.numero);
  if (!artigo) return { estado: 'nao_encontrado' as const };
  const normalizar = (t: string) => t.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
  const estado = !ref.trecho ? 'localizado' : normalizar(artigo.texto).includes(normalizar(ref.trecho)) ? 'trecho_localizado' : 'trecho_divergente';
  return { estado, artigo };
}
