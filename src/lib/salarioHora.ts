import { etapaJornada, type EtapaJornada } from "../../supabase/functions/_shared/jornada";

export interface EntradaHorasExtras {
  salario: number;
  /** Data em que as horas foram trabalhadas (AAAA-MM-DD). */
  data: string;
  horas: number;
  /** Adicional em percentual; o mínimo constitucional é 50. */
  adicional: number;
  /** Divisor previsto em lei, norma coletiva ou contrato; só vale se for menor que o da regra geral. */
  divisorInformado?: number | null;
}

export interface ResultadoHorasExtras {
  etapa: EtapaJornada;
  divisor: number;
  /** O divisor informado é menor e, por ser mais favorável ao empregado, foi usado. */
  divisorInformadoAplicado: boolean;
  /** O divisor informado é maior que o da regra geral e foi descartado. */
  divisorInformadoIgnorado: boolean;
  salarioHora: number;
  valorHoraExtra: number;
  total: number;
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Valor das horas extras de um mês. O divisor acompanha a data do fato: 220 até 15/12/2026,
 * 210 de 16/12/2026 a 15/12/2027 e 200 a partir de 16/12/2027 (EC 141/2026, art. 6º, e
 * Decreto 13.173/2026, art. 5º). Divisor menor informado prevalece (art. 5º, parágrafo único).
 */
export function calcularHorasExtras(e: EntradaHorasExtras): ResultadoHorasExtras {
  if (!Number.isFinite(e.salario) || e.salario <= 0) throw new Error("Informe o salário bruto mensal.");
  if (!Number.isFinite(e.horas) || e.horas <= 0) throw new Error("Informe a quantidade de horas extras no mês.");
  if (!Number.isFinite(e.adicional) || e.adicional < 50) throw new Error("O adicional de hora extra não pode ser inferior a 50%.");
  const informado = e.divisorInformado ?? null;
  if (informado !== null && (!Number.isFinite(informado) || informado <= 0)) throw new Error("Informe um divisor maior que zero.");
  const etapa = etapaJornada(e.data);
  const aplicado = informado !== null && informado < etapa.divisor;
  const divisor = aplicado ? informado! : etapa.divisor;
  const salarioHora = e.salario / divisor;
  const valorHora = salarioHora * (1 + e.adicional / 100);
  return {
    etapa,
    divisor,
    divisorInformadoAplicado: aplicado,
    divisorInformadoIgnorado: informado !== null && informado > etapa.divisor,
    salarioHora: r2(salarioHora),
    valorHoraExtra: r2(valorHora),
    total: r2(valorHora * e.horas),
  };
}
