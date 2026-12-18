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

/**
 * Eventos informativos gravados à parte das cotas. Não existem para datas
 * anteriores ao início do registro, e por isso nunca são estimados.
 */
export const USO_EVENTOS: UsoAcao[] = [
  { action: "calculo_exportado", label: "Memórias de cálculo exportadas" },
  { action: "citacao_conferida", label: "Citações conferidas no acervo" },
  { action: "citacao_nao_localizada", label: "Citações não localizadas no acervo" },
];

/** Mês em que exportações e citações passaram a ser registradas. */
export const USO_EVENTOS_DESDE = "dezembro de 2026";

export interface UsoEventoRow {
  tipo: string;
  mes: number | string;
  total: number | string;
}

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

export function montarUsoResumo(
  mes: Record<string, number>,
  total: Record<string, number>,
  eventos: UsoEventoRow[] = [],
): UsoLinha[] {
  const porTipo = new Map(eventos.map(e => [e.tipo, e]));
  const n = (v: number | string | undefined) => {
    const x = Number(v ?? 0);
    return Number.isFinite(x) && x > 0 ? Math.trunc(x) : 0;
  };
  return [
    ...USO_ACOES.map(a => ({ ...a, mes: mes[a.action] ?? 0, total: total[a.action] ?? 0 })),
    // Só tipos da lista entram; um tipo desconhecido vindo do banco é ignorado.
    ...USO_EVENTOS.map(a => ({ ...a, mes: n(porTipo.get(a.action)?.mes), total: n(porTipo.get(a.action)?.total) })),
  ];
}

export const usoVazio = (linhas: UsoLinha[]) => linhas.every(l => l.total === 0);
