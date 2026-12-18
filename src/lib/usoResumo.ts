/**
 * Resumo do que a conta já fez, contado dos registros de uso.
 * Só entram ações que o site registra de fato; refinamentos, prévias e chaves
 * internas ficam de fora, e nenhuma linha é estimada.
 */
export interface UsoAcao {
  action: string;
  label: string;
}

export const USO_ACOES: UsoAcao[] = [
  { action: "peticao", label: "Petições geradas" },
  { action: "analise", label: "Análises de documentos" },
  { action: "diagnostico", label: "Diagnósticos" },
  { action: "search", label: "Buscas de jurisprudência" },
  { action: "chat", label: "Perguntas no Chat jurídico" },
  // Rescisão, pensão, datas e CPF/CNPJ são calculados no navegador e não ficam registrados.
  { action: "calculo", label: "Cálculos de correção, prazo e custas" },
];

const SP_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Início do mês-calendário em America/Sao_Paulo, igual ao usado nas cotas. */
export function inicioDoMesSaoPaulo(now: Date = new Date()): Date {
  const local = new Date(now.getTime() - SP_OFFSET_MS);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) + SP_OFFSET_MS);
}

export interface UsoLinha extends UsoAcao {
  mes: number;
  total: number;
}

export function montarUsoResumo(mes: Record<string, number>, total: Record<string, number>): UsoLinha[] {
  return USO_ACOES.map(a => ({ ...a, mes: mes[a.action] ?? 0, total: total[a.action] ?? 0 }));
}

export const usoVazio = (linhas: UsoLinha[]) => linhas.every(l => l.total === 0);
