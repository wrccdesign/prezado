import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runChecks } from './run-checks';
import type { Unit } from './checks';

/** Compact, deterministic evidence for the private review screen. No timestamps: the committed file must equal a fresh run. */
export async function buildAdminData() {
  const report = await runChecks();
  const inventory = JSON.parse(readFileSync(resolve('scripts/editorial/inventory.json'), 'utf8')) as Unit[];
  const meta = JSON.parse(readFileSync(resolve('scripts/editorial/groups.json'), 'utf8')) as { id: string; title: string; short: string; reason: string }[];
  const sources: Record<string, { norma: string; numero: string; url: string; capturedAt: string; text: string; sha256: string;
    provenance: 'direta' | 'intermediario'; provenanceHistory: { at: string; from: string; to: string; previousCapture: string }[] }> = {};
  const unit = (r: (typeof report.results)[number]) => {
    const inv = inventory.find(u => u.id === r.id)!;
    return { id: r.id, page: r.page, field: r.field, text: r.text, category: inv.classificacao, triage: r.triage,
      fingerprint: r.fingerprint, signals: r.signals,
      references: r.references.map(x => {
        const key = `${x.reference.norma ?? 'indefinida'}:${x.reference.numero}`;
        if (x.source) sources[key] = { norma: x.source.norma, numero: x.source.numero, url: x.source.fonte_url,
          capturedAt: x.source.capturado_em, text: x.source.texto, sha256: x.source.texto_sha256,
          provenance: x.source.proveniencia ?? 'direta',
          provenanceHistory: (x.source.proveniencia_historico ?? []).map(h => ({ at: h.em, from: h.de, to: h.para, previousCapture: h.captura_anterior })) };
        return { key, norma: x.reference.norma ?? null, numero: x.reference.numero, evidence: x.evidence, located: !!x.source };
      }),
      example: r.example ? { expected: r.example.expected, actual: r.example.actual, evidence: r.example.evidence } : null };
  };
  const groups = meta.map(m => {
    const g = report.groups.find(x => x.id === m.id);
    if (!g) throw new Error(`Grupo ${m.id} ausente na checagem.`);
    return { ...m, pages: g.pages, fingerprint: g.fingerprint,
      units: report.results.filter(r => r.group === m.id).map(unit) };
  });
  if (groups.length !== report.groups.length) throw new Error('Grupos da tela e da checagem divergem.');
  return { checkVersion: report.checkVersion, engineHash: report.engineHash, summary: report.summary,
    ungroupedUnits: report.results.filter(r => !r.group).length, groups,
    sources: Object.fromEntries(Object.entries(sources).sort(([a], [b]) => a.localeCompare(b))) };
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const out = resolve('src/data/editorialReview.json');
  writeFileSync(out, JSON.stringify(await buildAdminData()) + '\n');
  console.log(`Dados da tela: ${out}`);
}
