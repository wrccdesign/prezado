import { avos13, avosDesde, type VerbaRescisao } from './rescisao';

export type CenarioExperiencia = 'termino_normal' | 'empregador' | 'empregado';
export interface EntradaExperiencia {
  remuneracao: number;
  inicio: string;
  fimPrevisto: string;
  desligamento: string;
  cenario: CenarioExperiencia;
  clausula: boolean;
  prejuizo: number;
  /** Total dos depósitos devidos neste vínculo, incluindo os rescisórios, sem a multa. */
  baseFgts?: number | null;
}
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
function data(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error('Preencha todas as datas.');
  const [a, m, d] = iso.split('-').map(Number);
  const v = new Date(a, m - 1, d, 12);
  if (v.getFullYear() !== a || v.getMonth() !== m - 1 || v.getDate() !== d) throw new Error('Informe datas válidas.');
  return v;
}
const diasEntre = (a: Date, b: Date) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
const mover = (a: Date, dias: number) => { const b = new Date(a); b.setDate(b.getDate() + dias); return b; };

/** Estimativa bruta para empregado comum, salário mensal constante e FGTS de 8%. */
export function calcularExperiencia(e: EntradaExperiencia) {
  const inicio = data(e.inicio), fim = data(e.fimPrevisto), saida = data(e.desligamento);
  if (!Number.isFinite(e.remuneracao) || e.remuneracao <= 0) throw new Error('Informe uma remuneração maior que zero.');
  if (!Number.isFinite(e.prejuizo) || e.prejuizo < 0 || (e.baseFgts != null && (!Number.isFinite(e.baseFgts) || e.baseFgts < 0))) throw new Error('Valores informados não podem ser negativos.');
  if (diasEntre(inicio, fim) < 0 || diasEntre(inicio, fim) + 1 > 90) throw new Error('O contrato de experiência deve ter entre 1 e 90 dias, incluindo a prorrogação.');
  if (saida < inicio || saida > fim) throw new Error('O desligamento deve estar entre o início e o fim previsto do contrato.');
  if (e.cenario === 'termino_normal' && diasEntre(saida, fim) !== 0) throw new Error('No término normal, o desligamento deve coincidir com a data final prevista.');
  if (e.cenario !== 'termino_normal' && diasEntre(saida, fim) === 0) throw new Error('Para rescisão antecipada, informe desligamento anterior ao fim previsto.');
  const diasRestantes = diasEntre(saida, fim);
  const clausulaAcionada = e.clausula && diasRestantes > 0;
  const diasAviso = clausulaAcionada && e.cenario === 'empregador' ? 30 : 0;
  const projetada = mover(saida, diasAviso);
  const rem = e.remuneracao;
  const primeiroDiaMes = new Date(saida.getFullYear(), saida.getMonth(), 1, 12);
  const marco = inicio > primeiroDiaMes ? inicio : primeiroDiaMes;
  const ultimoDiaMes = new Date(saida.getFullYear(), saida.getMonth() + 1, 0, 12);
  const mesInteiro = marco.getDate() === 1 && saida.getDate() === ultimoDiaMes.getDate();
  const diasSaldo = mesInteiro ? 30 : Math.min(30, diasEntre(marco, saida) + 1);
  const saldo = r2(rem / 30 * diasSaldo);
  const n13 = avos13(inicio, projetada, saida.getFullYear());
  const nFerias = avosDesde(inicio, projetada);
  const decimo = r2(rem / 12 * n13), ferias = r2(rem / 12 * nFerias);
  const verbas: VerbaRescisao[] = [
    { label: 'Saldo de salário', valor: saldo, formula: `Remuneração / 30 × ${diasSaldo} dias do mês do desligamento` },
    { label: '13º salário proporcional', valor: decimo, formula: `Remuneração × ${n13}/12${diasAviso ? ', com projeção do aviso' : ', sem projeção de aviso'}` },
    { label: 'Férias proporcionais', valor: ferias, formula: `Remuneração × ${nFerias}/12` },
    { label: '1/3 de férias proporcionais', valor: r2(ferias / 3), formula: 'Férias proporcionais / 3' },
  ];
  if (diasAviso) verbas.push({ label: 'Aviso prévio indenizado', valor: rem, formula: '30 dias, cláusula assecuratória acionada (art. 481 da CLT)' });
  const teto479 = r2(rem / 30 * diasRestantes / 2);
  if (e.cenario === 'empregador' && !clausulaAcionada && diasRestantes) verbas.push({ label: 'Indenização do art. 479 da CLT', valor: teto479, formula: `50% × remuneração / 30 × ${diasRestantes} dias restantes` });
  if (e.cenario === 'empregado' && !clausulaAcionada && e.prejuizo > 0) verbas.push({ label: 'Desconto do art. 480 da CLT', valor: -r2(Math.min(e.prejuizo, teto479, rem)), formula: 'Menor valor entre prejuízo comprovado, 50% da remuneração restante e um mês de remuneração (art. 477, § 5º)' });
  if (e.cenario === 'empregado' && clausulaAcionada) verbas.push({ label: 'Desconto de aviso prévio não cumprido', valor: -rem, formula: '30 dias, estimativa sem cumprimento ou dispensa do aviso (art. 487, § 2º)' });
  // Meses completos recebem salário mensal, meses parciais usam divisor 30.
  let salarios = 0;
  for (let mes = new Date(inicio.getFullYear(), inicio.getMonth(), 1, 12); mes <= saida; mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1, 12)) {
    const ultimo = new Date(mes.getFullYear(), mes.getMonth() + 1, 0, 12);
    const a = inicio > mes ? inicio : mes, b = saida < ultimo ? saida : ultimo;
    salarios += a.getDate() === 1 && b.getDate() === ultimo.getDate() ? rem : rem / 30 * Math.min(30, diasEntre(a, b) + 1);
  }
  // Inclui 13º de anos anteriores quando o vínculo cruza dezembro, ainda que já pago.
  const decimoVinculo = r2(rem / 12 * avos13(inicio, projetada, inicio.getFullYear()));
  const depositos = e.baseFgts ?? r2((salarios + decimoVinculo + (diasAviso ? rem : 0)) * .08);
  const multa = e.cenario === 'empregador' ? r2(depositos * .4) : 0;
  return { verbas, totalBruto: r2(verbas.reduce((s, v) => s + v.valor, 0)), depositos, multa, diasRestantes, diasAviso, saque: e.cenario !== 'empregado', estimado: e.baseFgts == null };
}
