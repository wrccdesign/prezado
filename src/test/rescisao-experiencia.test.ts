import { describe, it, expect } from 'vitest';
import { calcularExperiencia, type EntradaExperiencia } from '@/lib/rescisaoExperiencia';
const base: EntradaExperiencia = { remuneracao: 2400, inicio: '2026-09-01', fimPrevisto: '2026-11-29', desligamento: '2026-10-20', cenario: 'empregador', clausula: false, prejuizo: 0 };
const calcular = (v: Partial<EntradaExperiencia> = {}) => calcularExperiencia({ ...base, ...v });
const valor = (r: ReturnType<typeof calcular>, l: string) => r.verbas.find(v => v.label === l)?.valor;
describe('contrato de experiência', () => {
  it('reproduz o exemplo exato, sem aviso, e separa o FGTS', () => {
    const r = calcular();
    expect(r.diasRestantes).toBe(40); expect(r.diasAviso).toBe(0);
    expect(r.verbas.map(v => v.valor)).toEqual([1600, 400, 400, 133.33, 1600]);
    expect(r.totalBruto).toBe(4133.33); expect(r.depositos).toBe(352); expect(r.multa).toBe(140.8);
  });
  it('término normal não gera multa, aviso nem art. 479 mesmo com cláusula', () => {
    const r = calcular({ cenario: 'termino_normal', desligamento: base.fimPrevisto, clausula: true });
    expect(r.multa).toBe(0); expect(r.diasAviso).toBe(0); expect(r.saque).toBe(true); expect(r.verbas).toHaveLength(4);
  });
  it('pedido antecipado sem prejuízo não desconta, não libera saque nem multa', () => {
    const r = calcular({ cenario: 'empregado' });
    expect(r.totalBruto).toBe(2533.33); expect(r.multa).toBe(0); expect(r.saque).toBe(false);
  });
  it('desconto art. 480 é limitado à metade dos dias restantes', () => {
    const r = calcular({ cenario: 'empregado', prejuizo: 2000 });
    expect(valor(r, 'Desconto do art. 480 da CLT')).toBe(-1600);
  });
  it('desconto art. 480 não ultrapassa um mês de remuneração', () => {
    const r = calcular({ cenario: 'empregado', desligamento: '2026-09-01', prejuizo: 9999 });
    expect(valor(r, 'Desconto do art. 480 da CLT')).toBe(-2400);
  });
  it('prejuízo menor que os tetos é respeitado', () => {
    expect(valor(calcular({ cenario: 'empregado', prejuizo: 100 }), 'Desconto do art. 480 da CLT')).toBe(-100);
  });
  it('cláusula acionada pelo empregador aplica aviso e projeção, sem art. 479', () => {
    const r = calcular({ clausula: true });
    expect(r.diasAviso).toBe(30); expect(valor(r, 'Aviso prévio indenizado')).toBe(2400);
    expect(valor(r, '13º salário proporcional')).toBe(600);
    expect(valor(r, 'Indenização do art. 479 da CLT')).toBeUndefined();
  });
  it('cláusula acionada pelo empregado usa aviso, não art. 480', () => {
    const r = calcular({ cenario: 'empregado', clausula: true, prejuizo: 9999 });
    expect(valor(r, 'Desconto de aviso prévio não cumprido')).toBe(-2400);
    expect(valor(r, 'Desconto do art. 480 da CLT')).toBeUndefined(); expect(r.diasAviso).toBe(0);
  });
  it('início no meio do mês não inclui dias anteriores à admissão', () => {
    expect(valor(calcular({ inicio: '2026-10-10' }), 'Saldo de salário')).toBe(880);
  });
  it('mês completo de 31 dias tem salário de 30 dias', () => {
    expect(valor(calcular({ desligamento: '2026-10-31' }), 'Saldo de salário')).toBe(2400);
  });
  it('base de FGTS informada substitui estimativa e não duplica depósitos', () => {
    const r = calcular({ baseFgts: 500 }); expect(r.multa).toBe(200); expect(r.depositos).toBe(500);
  });
  it('rejeita mais de 90 dias e desligamento fora do contrato', () => {
    expect(() => calcular({ fimPrevisto: '2026-11-30' })).toThrow('90 dias');
    expect(() => calcular({ desligamento: '2026-12-01' })).toThrow('entre');
  });
  it('rejeita término normal antes do prazo e antecipado no termo final', () => {
    expect(() => calcular({ cenario: 'termino_normal' })).toThrow('coincidir');
    expect(() => calcular({ desligamento: base.fimPrevisto })).toThrow('anterior');
  });
  it('conta 13º por mês civil e férias por mês de serviço, na virada do ano', () => {
    const r = calcular({ inicio: '2026-12-20', fimPrevisto: '2027-03-18', desligamento: '2027-01-14' });
    expect(valor(r, '13º salário proporcional')).toBe(0);
    expect(valor(r, 'Férias proporcionais')).toBe(200);
  });
});
