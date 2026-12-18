import { describe, expect, it } from 'vitest';
import committed from '@/data/editorialReview.json';
import { buildAdminData } from '../../scripts/editorial/admin-data';
import { REVIEW_DATA, decisionError, matchesCurrentCheck, missingCapture, pendingByType, versionPayload } from '@/lib/editorialReview';

const group = (id: string) => REVIEW_DATA.groups.find(g => g.id === id)!;

describe('tela interna de revisão jurídica', () => {
  it('mostra exatamente o que a checagem atual produz', async () => {
    expect(JSON.parse(JSON.stringify(await buildAdminData()))).toEqual(committed);
  });
  it('separa as sete pendências em dois tipos: Lei 9.099/95 fora da captura e recomendações sem fonte', () => {
    const types = pendingByType();
    expect(types.map(t => [t.code, t.units.length])).toEqual([['artigo_nao_localizado', 3], ['sem_fonte_identificada', 4]]);
    expect(types[0].units.every(u => u.group === 'R04')).toBe(true);
    expect(types.flatMap(t => t.units)).toHaveLength(REVIEW_DATA.summary.objectivePending);
  });
  it('Juizado não aceita decisão nem registro enquanto a Lei 9.099/95 estiver fora da captura', () => {
    expect(missingCapture(group('R04'))).toBe(true);
    for (const d of ['approved', 'changes_requested', 'rejected'] as const) expect(decisionError(group('R04'), d, 'motivo')).toMatch(/9\.099/);
    expect(() => versionPayload(group('R04'))).toThrow();
    expect(REVIEW_DATA.groups.filter(missingCapture).map(g => g.id)).toEqual(['R04']);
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
