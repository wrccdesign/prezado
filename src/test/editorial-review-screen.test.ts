import { describe, expect, it } from 'vitest';
import committed from '@/data/editorialReview.json';
import { buildAdminData } from '../../scripts/editorial/admin-data';
import { REVIEW_DATA, decisionError, matchesCurrentCheck, missingCapture, pendingByType, versionPayload } from '@/lib/editorialReview';

const group = (id: string) => REVIEW_DATA.groups.find(g => g.id === id)!;

describe('tela interna de revisão jurídica', () => {
  it('mostra exatamente o que a checagem atual produz', async () => {
    expect(JSON.parse(JSON.stringify(await buildAdminData()))).toEqual(committed);
  });
  it('com a Lei 9.099/95 capturada, restam só as quatro recomendações documentais sem fonte específica', () => {
    const types = pendingByType();
    expect(types.map(t => [t.code, t.units.length])).toEqual([['sem_fonte_identificada', 4]]);
    expect(types[0].units.every(u => u.group === 'R10')).toBe(true);
    expect(types.flatMap(t => t.units)).toHaveLength(REVIEW_DATA.summary.objectivePending);
  });
  it('Juizado sai de fonte pendente porque os arts. 42 e 12-A foram localizados, e segue sem aprovação automática', () => {
    const r04 = group('R04');
    expect(missingCapture(r04)).toBe(false);
    const refs = r04.units.flatMap(u => u.references).filter(r => r.norma === 'l9099');
    expect([...new Set(refs.map(r => r.numero))].sort()).toEqual(['12-A', '42']);
    expect(refs.every(r => r.located && r.evidence === 'referencia_localizada')).toBe(true);
    expect(r04.units.every(u => u.triage !== 'editorial_sem_juizo_juridico' || !u.references.length)).toBe(true);
    expect(REVIEW_DATA.groups.filter(missingCapture)).toEqual([]);
  });
  it('regra com artigo fora da captura continua sem decisão nem registro', () => {
    const r04 = group('R04');
    const blocked = { ...r04, units: r04.units.map((u, i) => i ? u : { ...u, signals: [{ code: 'artigo_nao_localizado', detail: 'l9099, art. 41' }] }) };
    expect(missingCapture(blocked)).toBe(true);
    for (const d of ['approved', 'changes_requested', 'rejected'] as const) expect(decisionError(blocked, d, 'motivo')).toMatch(/captura/);
    expect(() => versionPayload(blocked)).toThrow();
  });
  it('ajuste e rejeição exigem motivo; regra sem fonte específica exige fundamento para aprovar', () => {
    expect(decisionError(group('R03'), 'approved', '')).toBeNull();
    expect(decisionError(group('R03'), 'changes_requested', '  ')).toBeTruthy();
    expect(decisionError(group('R03'), 'rejected', '')).toBeTruthy();
    expect(decisionError(group('R10'), 'approved', '')).toBeTruthy();
    expect(decisionError(group('R10'), 'approved', 'Orientação prática, sem dispositivo específico.')).toBeNull();
  });
  it('a versão registrada carrega texto exato, fontes e a impressão da checagem, dentro dos limites do registro', () => {
    for (const g of REVIEW_DATA.groups.filter(g => !missingCapture(g))) {
      const p = versionPayload(g);
      expect(p.p_statement.length).toBeLessThanOrEqual(20000);
      expect(p.p_review_reason.length).toBeLessThanOrEqual(4000);
      expect(p.p_sources.length).toBeLessThanOrEqual(50);
      for (const u of g.units) expect(p.p_statement).toContain(u.text);
      for (const s of p.p_sources) expect(s.source_url).toMatch(/^https:\/\/www\.planalto\.gov\.br\//);
      expect(matchesCurrentCheck(p.p_review_reason, g)).toBe(true);
      expect(matchesCurrentCheck(p.p_review_reason, { ...g, fingerprint: 'f'.repeat(64) })).toBe(false);
    }
  });
});
