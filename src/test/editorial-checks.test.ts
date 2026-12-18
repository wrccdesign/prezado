import { describe, expect, it } from 'vitest';
import { canReuseApproval, checkExample, checkReference, checkUnit, digest, references, type Source, type Unit } from '../../scripts/editorial/checks';
import { runChecks } from '../../scripts/editorial/run-checks';
import { calculatorHarness } from '../../scripts/editorial/calculator-harness';

const text = 'Art. 350. O autor será ouvido no prazo de 15 (quinze) dias.';
const source: Source = { norma: 'cpc', numero: '350', texto: text, texto_sha256: digest(text),
  fonte_url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm#art350', capturado_em: '2026-12-11T20:56:51Z' };
const unit: Unit = { id: 'T-test', pagina: '/calculadoras/prazo-processual/replica-a-contestacao', campo: 'descricao',
  trecho_exato: 'CPC, art. 350: o juiz pode fixar prazo diferente.', classificacao: 'Regra e/ou orientação contextual',
  grupo_revisao: 'R03', fonte: source.fonte_url };

describe('conferências editoriais não substituem julgamento jurídico', () => {
  it('fonte ausente e artigo não localizado são pendências, não prova de inexistência legal', () => {
    expect(checkReference({ norma: 'cpc', numero: '9999' }, [source]).signals[0].code).toBe('artigo_nao_localizado');
    expect(checkReference({ numero: '350' }, [source]).signals[0].code).toBe('norma_ambigua');
    const r = checkUnit({ ...unit, fonte: '', trecho_exato: 'Leve comprovantes.' }, 'Leve comprovantes.', []);
    expect(r.signals.map(s => s.code)).toContain('sem_fonte_identificada');
  });
  it('citação literal aceita apenas normalização de espaços, não alteração de palavras', () => {
    expect(checkReference({ norma: 'cpc', numero: '350', quote: 'O autor será\n ouvido no prazo de 15 (quinze) dias.' }, [source]).evidence).toBe('citacao_literal_localizada');
    expect(checkReference({ norma: 'cpc', numero: '350', quote: 'O autor será ouvido no prazo de 10 (dez) dias.' }, [source]).signals[0].code).toBe('citacao_divergente');
  });
  it('captura adulterada ou fonte de outra norma não recebe evidência técnica', () => {
    expect(checkReference({ norma: 'cpc', numero: '350' }, [{ ...source, texto: text + ' alteração' }]).signals.map(s => s.code)).toContain('integridade_divergente');
    expect(checkReference({ norma: 'cpc', numero: '350' }, [{ ...source, fonte_url: 'https://www.planalto.gov.br/ccivil_03/leis/l9099.htm' }]).signals.map(s => s.code)).toContain('vinculo_fonte_divergente');
  });
  it('localizar o artigo não aprova a interpretação do juiz fixar prazo diferente', () => {
    const r = checkUnit(unit, unit.trecho_exato, [source]);
    expect(r.references[0].evidence).toBe('referencia_localizada');
    expect(r.needsHumanReview).toBe(true);
    expect(r.triage).toBe('revisao_juridica');
  });
  it('texto alterado exige nova classificação', () => {
    expect(checkUnit(unit, 'Outro texto', [source]).signals.map(s => s.code)).toContain('texto_alterado');
  });
  it('versão de texto, fonte, data de captura, contexto ou motor alterada invalida reaproveitamento', () => {
    const base = checkUnit(unit, unit.trecho_exato, [source], 'motor-v1');
    const approval = { fingerprint: base.fingerprint, context: unit.pagina };
    expect(canReuseApproval(approval, approval)).toBe(true);
    expect(canReuseApproval({ fingerprint: '', context: '' }, { fingerprint: '', context: '' })).toBe(false);
    const changes = [checkUnit(unit, 'Texto novo', [source], 'motor-v1'),
      checkUnit(unit, unit.trecho_exato, [{ ...source, texto: text + ' novo', texto_sha256: digest(text + ' novo') }], 'motor-v1'),
      checkUnit(unit, unit.trecho_exato, [{ ...source, capturado_em: '2026-12-18T00:00:00Z' }], 'motor-v1'),
      checkUnit(unit, unit.trecho_exato, [{ ...source, proveniencia: 'intermediario' }], 'motor-v1'),
      checkUnit({ ...unit, pagina: '/outro-contexto' }, unit.trecho_exato, [source], 'motor-v1'),
      checkUnit(unit, unit.trecho_exato, [source], 'motor-v2')];
    for (const r of changes) expect(canReuseApproval(approval, { fingerprint: r.fingerprint, context: unit.pagina })).toBe(false);
    expect(canReuseApproval(approval, { ...approval, context: '/outra-aplicacao' })).toBe(false);
  });
  it('extrai norma explícita, lista de artigos e numeração 12-A sem inferir lei pelo número', () => {
    expect(references('CPC, arts. 350, 351 e 219').map(r => [r.norma, r.numero])).toEqual([['cpc','350'], ['cpc','351'], ['cpc','219']]);
    expect(references('Lei 9.099/95, art. 12-A')[0]).toMatchObject({ norma: 'l9099', numero: '12-A' });
    expect(references('Art. 350')[0].norma).toBeUndefined();
  });
  it('não atribui à norma da frase anterior uma referência sem norma na frase seguinte', () => {
    const refs = references('A suspensão do art. 220 do CPC deve ser conferida. A resposta também é de dez dias (art. 42, § 2º).', 'l9099');
    expect(refs.map(r => [r.norma, r.numero])).toEqual([['cpc','220'], ['l9099','42']]);
    expect(references('CPC, art. 350: “O autor será ouvido no prazo de 15 (quinze) dias.”')[0].quote).toBe('O autor será ouvido no prazo de 15 (quinze) dias.');
  });
  it('recomendação sem artigo explícito também perde vínculo quando a fonte muda', () => {
    const u = { ...unit, trecho_exato: 'Leve comprovantes.' };
    const a = checkUnit(u, u.trecho_exato, [source]);
    const b = checkUnit(u, u.trecho_exato, [{ ...source, texto: text + ' nova fonte', texto_sha256: digest(text + ' nova fonte') }]);
    expect(a.fingerprint).not.toBe(b.fingerprint);
  });
  it('resultado matemático incorreto é sinalizado mesmo se o artigo existir', () => {
    expect(checkExample({ publication: '2026-03-03', start: '2026-03-04', end: '2026-03-24' },
      { data_publicacao: '2026-03-03', data_inicio_contagem: '2026-03-04', data_vencimento: '2026-03-25' })[0].code).toBe('exemplo_divergente');
  });
});

describe('inventário real e motor existente, sem chamadas ao Lovable Cloud', () => {
  it('preserva 187 unidades, 11 grupos e reproduz os nove exemplos sem feriados', async () => {
    const report = await runChecks();
    expect(report.summary.units).toBe(187);
    expect(report.summary.groups).toBe(11);
    expect(report.summary.changedUnits).toBe(0);
    expect(report.summary.examples).toBe(9);
    expect(report.summary.examplesMatched).toBe(9);
    expect(report.results.flatMap(r => r.signals).filter(s => ['integridade_divergente', 'vinculo_fonte_divergente', 'exemplo_nao_conferido'].includes(s.code))).toEqual([]);
    for (const id of ['R03', 'R04', 'R06']) expect(report.groups.find(g => g.id === id)?.decision).toBe('aguarda_revisao_humana');
    const juizado = report.results.flatMap(r => r.references).filter(x => x.reference.norma === 'l9099');
    expect(juizado.length).toBeGreaterThan(0);
    expect(juizado.every(x => x.evidence === 'referencia_localizada' && x.source?.fonte_url === 'https://www.planalto.gov.br/ccivil_03/leis/l9099.htm')).toBe(true);
    expect(report.summary.objectivePending).toBe(4);
  });
  it('um novo feriado não é inventado pela conferência de exemplos', async () => {
    const motor = calculatorHarness();
    const actual = await motor.calculate({ data_referencia: '2026-03-02', tipo_data: 'disponibilizacao', dias: 5, materia: 'civel', contagem: 'uteis' });
    expect(actual.data_vencimento).toBe('2026-03-10');
    expect(actual.dias_excluidos.map((d: { motivo: string }) => d.motivo)).toEqual(['Sábado', 'Domingo']);
  });
});
