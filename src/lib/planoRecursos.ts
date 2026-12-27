/**
 * Fronteira entre os planos: o resultado na tela é livre; levar o relatório da
 * conferência ou o parágrafo da inicial é do Profissional e do Escritório
 * (o teste de 7 dias conta como Profissional).
 */
export type RecursoPago = "relatorio_confira" | "paragrafo_inicial";
export type PlanoConta = "free" | "profissional" | "escritorio";

export const RECURSO_ROTULO: Record<RecursoPago, string> = {
  relatorio_confira: "Exportar o relatório da conferência",
  paragrafo_inicial: "Gerar o parágrafo para a inicial",
};

export function podeUsarRecursoPago(plano: PlanoConta | null | undefined): boolean {
  return plano === "profissional" || plano === "escritorio";
}
