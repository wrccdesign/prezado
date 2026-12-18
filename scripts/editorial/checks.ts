import { createHash } from 'node:crypto';

export const CHECK_VERSION = 'editorial-objective-v1';
export const digest = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');
export const normalizeQuote = (text: string) => text.normalize('NFC').replace(/\s+/g, ' ').trim();
export interface Source {
  norma: string; numero: string; texto: string; texto_sha256: string; fonte_url: string; capturado_em: string;
  /** Absent means read directly from the official origin. 'intermediario': the page hash is of the reader's output. */
  proveniencia?: 'intermediario';
  /** Dated record of each provenance switch, written only by capture_source.py. */
  proveniencia_historico?: { em: string; de: string; para: string; captura_anterior: string }[];
}
export interface Unit {
  id: string; pagina: string; campo: string; trecho_exato: string; classificacao: string;
  grupo_revisao: string; fonte: string;
}
export interface Reference { norma?: string; numero: string; quote?: string }
export interface Signal { code: string; detail: string }
export const canonicalUrl = (url: string) => {
  try { const u = new URL(url); u.hash = ''; return u.toString(); } catch { return ''; }
};
export function normFromUrl(url: string): string | undefined {
  const u = canonicalUrl(url);
  if (/\/l13105\.htm$/i.test(u)) return 'cpc';
  if (/\/l10406compilada\.htm$/i.test(u)) return 'cc';
  if (/\/del5452compilado\.htm$/i.test(u)) return 'clt';
  if (/\/l9099\.htm$/i.test(u) || /lei-9099-.*normaatualizada-pl\.html$/i.test(u)) return 'l9099';
}
export function officialUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && ['www.planalto.gov.br', 'www2.camara.leg.br'].includes(u.hostname);
  } catch { return false; }
}
const normPattern = /\bCPC\b|\bCLT\b|Código Civil|Lei\s+9\.099(?:\/95)?/gi;
const code = (s: string) => /CPC/i.test(s) ? 'cpc' : /CLT/i.test(s) ? 'clt' : /Civil/i.test(s) ? 'cc' : 'l9099';
/** Explicit local norm labels or the page's identified normative source; never infer from article number. */
export function references(text: string, primary?: string): Reference[] {
  const found: Reference[] = [];
  const pattern = /\bart(?:igos?|s)?\.?\s*(\d{1,4}(?:\.\d{3})?(?:-[A-Z])?(?:\s*(?:,|e)\s*\d{1,4}(?:\.\d{3})?(?:-[A-Z])?)*)/gi;
  for (const m of text.matchAll(pattern)) {
    const end = m.index! + m[0].length;
    const after = text.slice(end, end + 90).split(/;|[.!?]\s+(?=[A-ZÁÉÍÓÚÃÕ])|\bart(?:igos?|s)?\.?\s*\d/i)[0];
    const before = text.slice(0, m.index).split(/[.!?]\s+(?=[A-ZÁÉÍÓÚÃÕ])/).pop()!;
    const afterNorms = [...after.matchAll(normPattern)];
    const beforeNorms = [...before.matchAll(normPattern)];
    const nearby = beforeNorms.filter(x => before.length - x.index! < 160);
    const norma = afterNorms.length === 1 ? code(afterNorms[0][0])
      : nearby.length ? code(nearby[nearby.length - 1][0]) : primary;
    const nums = m[1].match(/\d{1,4}(?:\.\d{3})?(?:-[A-Z])?/gi)!;
    const quote = nums.length === 1 ? text.slice(end, end + 2200).match(/^\s*(?:do\s+\w+)?\s*:\s*[“"]([^”"]+)[”"]/)?.[1] : undefined;
    for (const n of nums) {
      const ref = { norma, numero: n.replace(/\./g, '').toUpperCase(), quote };
      if (!found.some(x => JSON.stringify(x) === JSON.stringify(ref))) found.push(ref);
    }
  }
  return found;
}
export function checkReference(ref: Reference, sources: Source[]) {
  const signals: Signal[] = [];
  const source = sources.find(s => s.norma === ref.norma && s.numero.toUpperCase() === ref.numero);
  if (!ref.norma) signals.push({ code: 'norma_ambigua', detail: `Art. ${ref.numero}: norma não identificada.` });
  else if (!source) signals.push({ code: 'artigo_nao_localizado', detail: `${ref.norma}, art. ${ref.numero}: não localizado na cópia disponível; não significa inexistência na lei.` });
  else {
    if (!officialUrl(source.fonte_url) || normFromUrl(source.fonte_url) !== source.norma)
      signals.push({ code: 'vinculo_fonte_divergente', detail: 'Fonte não corresponde à norma identificada.' });
    if (!source.capturado_em || !Number.isFinite(Date.parse(source.capturado_em)))
      signals.push({ code: 'captura_sem_data', detail: 'Data da captura ausente ou inválida.' });
    if (digest(source.texto) !== source.texto_sha256)
      signals.push({ code: 'integridade_divergente', detail: 'Texto não corresponde ao hash da captura.' });
    if (ref.quote && !normalizeQuote(source.texto).includes(normalizeQuote(ref.quote)))
      signals.push({ code: 'citacao_divergente', detail: 'Citação literal não coincide com a cópia normalizada.' });
  }
  return { reference: ref, source, signals, evidence: source && !signals.length
    ? ref.quote ? 'citacao_literal_localizada' : 'referencia_localizada' : 'nao_conferido' };
}
export const editorialOnly = new Set(['Descrição do produto', 'Finalidade editorial', 'Limite editorial', 'Limite do produto']);
export function checkUnit(unit: Unit, currentText: string | undefined, sources: Source[], engineHash?: string) {
  const signals: Signal[] = [];
  if (currentText === undefined) signals.push({ code: 'campo_ausente', detail: 'Campo do inventário não existe mais na página.' });
  else if (currentText !== unit.trecho_exato) signals.push({ code: 'texto_alterado', detail: 'Texto atual difere do inventário; reclassificar esta versão.' });
  const text = currentText ?? unit.trecho_exato;
  const primary = normFromUrl(unit.fonte);
  const refs = references(text, primary).map(ref => checkReference(ref, sources));
  signals.push(...refs.flatMap(r => r.signals));
  const human = !editorialOnly.has(unit.classificacao) || signals.length > 0;
  if (!editorialOnly.has(unit.classificacao) && !refs.length && !primary)
    signals.push({ code: 'sem_fonte_identificada', detail: 'Recomendação sem fonte normativa específica; exige revisão, não prova erro.' });
  // Recommendations without explicit articles depend conservatively on the available primary-norm capture.
  const contextualSources = !refs.length && primary ? sources.filter(s => s.norma === primary) : [];
  const sourceVersions = refs.map(r => ({ norma: r.reference.norma, numero: r.reference.numero,
    url: r.source?.fonte_url, capturedAt: r.source?.capturado_em, hash: r.source?.texto_sha256,
    actualHash: r.source ? digest(r.source.texto) : undefined,
    // Omitted for direct captures, so a provenance switch always invalidates an approval.
    provenance: r.source?.proveniencia }));
  const fingerprint = digest(JSON.stringify({ checkVersion: CHECK_VERSION, id: unit.id, page: unit.pagina,
    field: unit.campo, text, category: unit.classificacao, group: unit.grupo_revisao, primarySource: unit.fonte,
    sourceVersions, contextualSources: contextualSources.map(s => ({ norma: s.norma, numero: s.numero,
      url: s.fonte_url, hash: s.texto_sha256, actualHash: digest(s.texto), capturedAt: s.capturado_em }))
      .sort((a,b) => a.numero.localeCompare(b.numero)), engineHash }));
  return { id: unit.id, page: unit.pagina, field: unit.campo, text, group: unit.grupo_revisao,
    fingerprint, signals, references: refs, needsHumanReview: human,
    triage: signals.length ? 'pendencia_objetiva' : human ? 'revisao_juridica' : 'editorial_sem_juizo_juridico' };
}
/** Approval is scoped to the exact artifact and application, not to a keyword or declared name. */
export function canReuseApproval(approval: { fingerprint: string; context: string }, current: { fingerprint: string; context: string }) {
  return /^[a-f0-9]{64}$/.test(approval.fingerprint) && !!approval.context.trim()
    && approval.fingerprint === current.fingerprint && approval.context === current.context;
}
export function checkExample(expected: { publication: string; start: string; end: string }, actual: Record<string, unknown>) {
  const fields = { publication: 'data_publicacao', start: 'data_inicio_contagem', end: 'data_vencimento' };
  return Object.entries(fields).flatMap(([name, field]) => actual[field] === expected[name as keyof typeof expected] ? []
    : [{ code: 'exemplo_divergente', detail: `${field}: esperado ${expected[name as keyof typeof expected]}, calculado ${String(actual[field])}.` }]);
}
