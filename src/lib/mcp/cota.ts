import type { ToolContext } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "./supabase";

const FALHA = "Não foi possível verificar a cota de buscas agora. Tente novamente em alguns minutos.";

/**
 * Debita uma busca da cota mensal do plano, a mesma usada no site. Devolve a
 * mensagem a mostrar quando a busca não pode seguir, ou null quando liberada.
 * Falha na conferência bloqueia a busca, para nunca liberar uso sem registro.
 */
export async function debitarBusca(ctx: ToolContext): Promise<string | null> {
  try {
    const { data, error } = await supabaseForUser(ctx).functions.invoke("consumir-busca", { method: "POST" });
    if (!error) return data?.ok === true ? null : FALHA;
    const resposta = (error as { context?: Response }).context;
    const corpo = await resposta?.json?.();
    if (resposta?.status === 429 && typeof corpo?.error === "string") return corpo.error;
    return FALHA;
  } catch {
    return FALHA;
  }
}
