import type { ToolContext } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "./supabase";

export const SITE = "https://honorifico.com.br";
export const FALHA_CALCULO =
  "O cálculo está indisponível agora. Tente novamente em alguns minutos e não apresente valor ou data estimados como se fossem conferidos.";

type Motor = "calcular-atualizacao" | "calcular-prazo";

/**
 * Chama o mesmo motor de cálculo do site com a conta do usuário. O servidor
 * aplica a trava por hora e registra o uso (ação `calculo`, fora da cota
 * mensal). Devolve os dados ou a mensagem a mostrar; nunca um resultado parcial.
 */
export async function chamarMotor(
  ctx: ToolContext,
  motor: Motor,
  body: Record<string, unknown>,
): Promise<{ dados: Record<string, any> } | { erro: string }> {
  try {
    const { data, error } = await supabaseForUser(ctx).functions.invoke(motor, { body });
    if (error) {
      const resposta = (error as { context?: Response }).context;
      const corpo = await resposta?.json?.().catch(() => null);
      const status = resposta?.status;
      if ((status === 429 || status === 400) && typeof corpo?.error === "string") return { erro: corpo.error };
      return { erro: FALHA_CALCULO };
    }
    if (!data || typeof data !== "object" || typeof data.error === "string") return { erro: FALHA_CALCULO };
    return { dados: data };
  } catch {
    return { erro: FALHA_CALCULO };
  }
}
