import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { checkExample, checkUnit, CHECK_VERSION, digest, type Source, type Unit } from './checks';
import { currentText, exampleFor } from './content';
import { calculatorHarness } from './calculator-harness';

export async function runChecks() {
  const inventory = JSON.parse(readFileSync(resolve('scripts/editorial/inventory.json'), 'utf8')) as Unit[];
  const sources = JSON.parse(readFileSync(resolve('scripts/editorial/sources.json'), 'utf8')) as Source[];
  const snapshot = JSON.parse(readFileSync(resolve('src/seo/legislacaoSnapshot.json'), 'utf8')) as Source[];
  for (const s of snapshot) if (!sources.some(x => x.norma === s.norma && x.numero === s.numero)) sources.push(s);
  const motor = calculatorHarness();
  const results = [];
  for (const unit of inventory) {
    const result = checkUnit(unit, currentText(unit), sources, unit.classificacao === 'Exemplo condicionado' ? motor.engineHash : undefined);
    let example;
    if (unit.classificacao === 'Exemplo condicionado') {
      try {
        const input = exampleFor(unit)!;
        const actual = await motor.calculate(input.body);
        const signals = checkExample(input.expected, actual);
        if (input.days !== input.preset.dias) signals.push({ code: 'preset_divergente', detail: 'Dias anunciados diferem da opção da calculadora.' });
        result.signals.push(...signals);
        example = { input: input.body, expected: input.expected, actual: {
          publication: actual.data_publicacao, start: actual.data_inicio_contagem, end: actual.data_vencimento },
          evidence: signals.length ? 'divergente' : 'exemplo_calculado',
          assumptions: 'Calendário vazio, sem feriados locais; suspensão conforme o motor atual. Não valida o termo inicial jurídico.' };
      } catch (error) {
        result.signals.push({ code: 'exemplo_nao_conferido', detail: String(error) });
      }
    }
    if (result.signals.length) { result.triage = 'pendencia_objetiva'; result.needsHumanReview = true; }
    results.push({ ...result, example });
  }
  const groups = [...new Set(inventory.map(u => u.grupo_revisao).filter(Boolean))].sort().map(id => ({ id,
    units: results.filter(r => r.group === id).map(r => r.id),
    pages: [...new Set(results.filter(r => r.group === id).map(r => r.page))],
    objectivePending: results.filter(r => r.group === id && r.signals.length).map(r => r.id),
    fingerprint: digest(JSON.stringify(results.filter(r => r.group === id).map(r => ({ id: r.id, page: r.page, fingerprint: r.fingerprint })))),
    decision: 'aguarda_revisao_humana' }));
  return { checkVersion: CHECK_VERSION, checkedAt: new Date().toISOString(), engineHash: motor.engineHash,
    scope: '9 páginas de prazos e 11 blocos documentais do inventário aprovado',
    limits: ['Localização não comprova interpretação ou vigência.',
      'Não monitora automaticamente alterações no Planalto: requer atualização explícita da captura.',
      'Da Lei 9.099/95, só os arts. 42 e 12-A integram esta captura; outros artigos citados ficam pendentes.',
      'Triagem utiliza categorias do inventário; mudanças exigem reclassificação.',
      'Nenhuma aprovação humana, alteração pública ou publicação decorre desta execução.'],
    summary: { units: results.length, groups: groups.length, examples: results.filter(r => r.example).length,
      examplesMatched: results.filter(r => r.example?.evidence === 'exemplo_calculado').length,
      changedUnits: results.filter(r => r.signals.some(s => ['campo_ausente', 'texto_alterado'].includes(s.code))).length,
      objectivePending: results.filter(r => r.signals.length).length,
      humanReview: results.filter(r => r.needsHumanReview).length }, groups, results };
}
// Only the CLI writes reports. The module stays side-effect free for tests and later admin integration.
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const report = await runChecks();
  const output = resolve(process.argv[2] ?? '.lovable/reviews/editorial-stage3.json');
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report.summary, null, 2));
  console.log(`Relatório: ${output}`);
  // Content pending legal review is expected; objective drift/calculation errors must fail the check.
  if (report.results.some(r => r.signals.some(s => ['campo_ausente', 'texto_alterado', 'integridade_divergente',
    'exemplo_divergente', 'exemplo_nao_conferido', 'preset_divergente', 'vinculo_fonte_divergente', 'captura_sem_data'].includes(s.code)))) process.exitCode = 1;
}
