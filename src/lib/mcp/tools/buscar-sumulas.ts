import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { textoComNota } from "../conferencia";
import { debitarBusca } from "../cota";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "buscar_sumulas",
  title: "Buscar súmulas",
  description:
    "Busca súmulas e enunciados no acervo do Honorífico por texto livre, com filtros opcionais de tribunal e área do direito. Cada chamada usa uma busca da cota mensal do plano.",
  inputSchema: {
    consulta: z.string().trim().min(2).describe("Termos da busca, por exemplo: prescrição consumidor"),
    tribunal: z.string().trim().optional().describe("Sigla do tribunal, por exemplo STJ"),
    area: z.string().trim().optional().describe("Área do direito"),
    limite: z.number().int().min(1).max(20).default(10).describe("Quantidade de resultados"),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: false },
  handler: async ({ consulta, tribunal, area, limite }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Não autenticado" }], isError: true };
    }
    const bloqueio = await debitarBusca(ctx);
    if (bloqueio) return { content: [{ type: "text", text: bloqueio }], isError: true };
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase.rpc("search_sumulas", {
      search_query: consulta,
      filter_tribunal: tribunal ?? undefined,
      filter_area: area ?? undefined,
      result_limit: limite,
    });
    if (error) {
      return {
        content: [{ type: "text", text: "A busca de súmulas está indisponível agora. Tente novamente em alguns minutos e não cite enunciado de memória como se fosse conferido." }],
        isError: true,
      };
    }

    const itens = data ?? [];
    const saida = {
      nota_conferencia: itens.length
        ? "Súmulas do acervo do Honorífico. Confira o enunciado e se a súmula segue aplicável no site do tribunal antes de citar."
        : "Nenhuma súmula foi encontrada no acervo do Honorífico para esta busca. Não cite enunciado de memória como se fosse conferido.",
      total: itens.length,
      itens,
    };
    return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
  },
});
