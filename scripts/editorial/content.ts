import { CALCULADORA_SITUACOES } from '../../src/seo/calculadoraSituacoes';
import { DOCUMENTOS_NECESSARIOS, DOCUMENTOS_NOTA } from '../../src/seo/documentosNecessarios';
import { PRAZOS_TIPO } from '../../src/lib/prazosTipo';
import type { Unit } from './checks';

export function currentText(unit: Unit): string | undefined {
  const s = CALCULADORA_SITUACOES.find(s => s.path === unit.pagina);
  const d = DOCUMENTOS_NECESSARIOS[unit.pagina];
  if (unit.campo === 'titulo') return s?.title;
  if (unit.campo === 'descricao') return s?.description;
  const index = (pattern: RegExp) => Number(unit.campo.match(pattern)?.[1]) - 1;
  if (/^beneficio\[/.test(unit.campo)) return s?.features[index(/^beneficio\[(\d+)\]/)];
  if (/^secao\[/.test(unit.campo)) return s?.sections?.[index(/^secao\[(\d+)\]/)]?.text;
  if (/^faq\[/.test(unit.campo)) return s?.faq[index(/^faq\[(\d+)\]/)]?.answer;
  if (unit.campo === 'contexto') return d?.contexto;
  if (unit.campo === 'base') return d?.base;
  if (unit.campo === 'nota_comum') return d ? DOCUMENTOS_NOTA : undefined;
  if (/^item\[/.test(unit.campo)) return d?.itens[index(/^item\[(\d+)\]/)];
}
const dateISO = (s: string) => s.split('/').reverse().join('-');
/** The example's expected dates come from the page, not from the calculator result. */
export function exampleFor(unit: Unit) {
  if (unit.classificacao !== 'Exemplo condicionado') return undefined;
  const text = currentText(unit);
  const s = CALCULADORA_SITUACOES.find(s => s.path === unit.pagina);
  const preset = PRAZOS_TIPO.find(p => p.id === s?.preset);
  if (!text || !preset) throw new Error(`${unit.id}: exemplo/preset ausente.`);
  const dates = text.match(/\b\d{2}\/\d{2}\/\d{4}\b/g);
  const start = text.match(/(?:início em|contagem inicia em|impugnação inicia em) (\d{2}\/\d{2})/);
  const days = Number(text.match(/São (\d+) dias úteis/)?.[1]);
  if (!dates || dates.length < 2 || !start || !days) throw new Error(`${unit.id}: formato de exemplo mudou; conferência manual necessária.`);
  const year = dates[0].slice(-4);
  const publication = text.match(/publicação em (\d{2}\/\d{2})/);
  return { preset, days, body: { data_referencia: dateISO(dates[0]), tipo_data: preset.termo === 'evento' ? 'publicacao' : 'disponibilizacao',
    materia: preset.materia, contagem: 'uteis', dias: days },
    expected: { publication: publication ? dateISO(`${publication[1]}/${year}`) : dateISO(dates[0]),
      start: dateISO(`${start[1]}/${year}`), end: dateISO(dates[1]) } };
}
