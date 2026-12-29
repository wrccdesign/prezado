import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { INDICES_VALIDOS } from "../../../../supabase/functions/calcular-atualizacao/calculo";
import { SITE, chamarMotor, FALHA_CALCULO } from "../calculo";
import { dataBr, textoComNota } from "../conferencia";

/** Mesmo endereço da calculadora no site (conferido em teste contra CORRECAO_BASE_PATH). */
export const CAMINHO_CORRECAO = "/calculadoras/correcao-monetaria-juros-lei-14905";
const LIMITE_MEMORIA = 240;
const AVISO_REFERENCIA =
  "Cálculo de referência com os critérios informados. Confira no título, no contrato ou na decisão o índice, os juros e o termo inicial aplicáveis ao caso.";

const data = (descricao: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato AAAA-MM-DD").describe(descricao);
const percentual = (descricao: string) => z.number().min(0).max(100).optional().describe(descricao);
const numero = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const lista = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/**
 * Correção monetária e juros pelo motor `calcular-atualizacao`, o mesmo do
 * site. Aqui só há validação de entrada e apresentação: nenhuma regra de
 * período, índice ou taxa é decidida neste arquivo.
 */
export default defineTool({
  name: "calcular_correcao",
  title: "Calcular correção monetária e juros",
  description:
    "Calcula correção monetária e juros com a mesma calculadora do site do Honorífico, usando séries do Banco Central (SGS). No regime padrão aplica a Lei 14.905/2024 e o Tema 1.368 do STJ por período. Retorna valor corrigido, juros, multa, honorários, total, critérios, base legal, fonte e data da última sincronização dos índices. Avisa quando falta índice divulgado para algum mês. Não usa a cota mensal do plano.",
  inputSchema: {
    valor: z.number().positive().max(1e12).describe("Valor original em reais, por exemplo 25000"),
    data_inicial: data("Data inicial da correção, AAAA-MM-DD"),
    data_final: data("Data final do cálculo, AAAA-MM-DD"),
    indice: z.enum(INDICES_VALIDOS).default("ipca").describe("Índice de correção: ipca, ipca_e, inpc, igpm, selic_mensal, tr, poupanca ou fixo"),
    pro_rata: z.boolean().default(true).describe("Correção proporcional aos dias no primeiro e no último mês"),
    manter_indice_contratual: z.boolean().default(false).describe("Mantém o índice escolhido depois de 30/08/2024 (art. 389, parágrafo único, do Código Civil)"),
    regime_juros: z.enum(["legal_14905", "taxa_fixa", "nenhum"]).default("legal_14905").describe("Juros legais por período, taxa fixa mensal ou sem juros"),
    tipo_juros: z.enum(["simples", "compostos"]).default("simples").describe("Capitalização dos juros"),
    taxa_juros_mensal: percentual("Taxa mensal em %, usada só com regime_juros taxa_fixa"),
    juros_data_inicial: data("Termo inicial dos juros, se diferente da data inicial").optional(),
    juros_data_final: data("Termo final dos juros, se diferente da data final").optional(),
    multa_percentual: percentual("Multa em %"),
    multa_incide_sobre_juros: z.boolean().default(false).describe("Multa calculada sobre valor corrigido mais juros"),
    honorarios_percentual: percentual("Honorários em % sobre o subtotal"),
    incluir_memoria: z.boolean().default(false).describe("Inclui a memória de cálculo mês a mês"),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (a, ctx) => {
    const erro = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });
    if (!ctx.isAuthenticated()) return erro("Não autenticado");
    if (a.data_final <= a.data_inicial) return erro("A data final deve ser posterior à data inicial.");
    if (a.regime_juros === "taxa_fixa" && a.taxa_juros_mensal === undefined) {
      return erro("Informe taxa_juros_mensal para usar o regime de taxa fixa.");
    }

    const r = await chamarMotor(ctx, "calcular-atualizacao", {
      valor: a.valor,
      data_inicial: a.data_inicial,
      data_final: a.data_final,
      indice: a.indice,
      pro_rata: a.pro_rata,
      manter_indice_contratual: a.manter_indice_contratual,
      regime_juros: a.regime_juros,
      tipo_juros: a.tipo_juros,
      taxa_juros_mensal: a.taxa_juros_mensal ?? 0,
      juros_data_inicial: a.juros_data_inicial ?? null,
      juros_data_final: a.juros_data_final ?? null,
      multa_percentual: a.multa_percentual ?? 0,
      multa_incide_sobre_juros: a.multa_incide_sobre_juros,
      honorarios_percentual: a.honorarios_percentual ?? 0,
    });
    if ("erro" in r) return erro(r.erro);
    const d = r.dados;
    const total = numero(d.total);
    // Sem total numérico não há resultado a relatar.
    if (total === null || numero(d.valor_corrigido) === null) return erro(FALHA_CALCULO);

    const faltantes = (Array.isArray(d.meses_faltantes) ? d.meses_faltantes : [])
      .map((m: { mes_ref?: unknown; indice?: unknown }) => `${String(m.mes_ref).slice(0, 7)} (${String(m.indice).toUpperCase()})`);
    const avisos = [...lista(d.avisos)];
    if (faltantes.length) {
      avisos.unshift(`Índices ainda não divulgados para os meses abaixo, considerados como 0%: ${faltantes.join(", ")}. Informe isso ao usuário.`);
    }
    const sincronizado = typeof d.ultima_sincronizacao === "string" ? d.ultima_sincronizacao : null;
    if (!sincronizado) avisos.push("A data da última sincronização dos índices não está disponível.");
    avisos.push(AVISO_REFERENCIA);

    const params: Record<string, string> = {
      valor: String(a.valor),
      data_inicial: a.data_inicial,
      data_final: a.data_final,
      indice: a.indice,
      pro_rata: a.pro_rata ? "1" : "0",
      regime_juros: a.regime_juros,
      tipo_juros: a.tipo_juros,
    };
    if (a.manter_indice_contratual) params.manter_indice_contratual = "1";
    if (a.regime_juros === "taxa_fixa") params.taxa_fixa = String(a.taxa_juros_mensal);
    if (a.juros_data_inicial) params.juros_data_inicial = a.juros_data_inicial;
    if (a.juros_data_final) params.juros_data_final = a.juros_data_final;
    if (a.multa_percentual) params.multa = String(a.multa_percentual);
    if (a.multa_incide_sobre_juros) params.multa_sobre_juros = "1";
    if (a.honorarios_percentual) params.honorarios = String(a.honorarios_percentual);
    params.utm_source = "mcp";
    params.utm_medium = "assistente";

    const memoriaCompleta: Record<string, unknown>[] = Array.isArray(d.memoria) ? d.memoria : [];
    const memoria = (a.incluir_memoria ? memoriaCompleta.slice(0, LIMITE_MEMORIA) : []).map((m) => ({
      mes_ref: String(m.mes_ref ?? "").slice(0, 10),
      indice_utilizado: typeof m.indice_utilizado === "string" ? m.indice_utilizado : null,
      variacao_percentual: numero(m.variacao_percentual),
      fator_acumulado: numero(m.fator_acumulado),
      saldo_corrigido: numero(m.saldo_corrigido),
      juros_do_mes: numero(m.juros_do_mes),
      juros_acumulados: numero(m.juros_acumulados),
      regime: typeof m.regime === "string" ? m.regime : null,
    }));
    if (a.incluir_memoria && memoria.length < memoriaCompleta.length) {
      avisos.push(`A memória tem ${memoriaCompleta.length} meses e foi cortada nos primeiros ${LIMITE_MEMORIA}. A memória completa está no link do cálculo.`);
    }

    const quando = dataBr(sincronizado);
    const nota = [
      `Cálculo de referência com índices do Banco Central${quando ? `, sincronizados em ${quando}` : ""}.`,
      faltantes.length ? `Meses sem índice divulgado foram considerados como 0%: ${faltantes.join(", ")}.` : "",
      "Confira o índice, os juros e o termo inicial aplicáveis ao caso e a memória de cálculo no link antes de usar.",
    ].filter(Boolean).join(" ");

    const saida = {
      nota_conferencia: nota,
      valor_original: numero(d.valor_original),
      valor_corrigido: numero(d.valor_corrigido),
      juros: numero(d.juros),
      multa: numero(d.multa),
      honorarios: numero(d.honorarios),
      total,
      fator_acumulado: numero(d.fator_acumulado),
      moeda: "BRL",
      periodo: { data_inicial: a.data_inicial, data_final: a.data_final },
      indice: a.indice,
      regime_juros: a.regime_juros,
      criterios: lista(d.criterios),
      base_legal: lista(d.base_legal),
      fonte: typeof d.fonte === "string" ? d.fonte : null,
      indices_sincronizados_em: sincronizado,
      meses_sem_indice: faltantes,
      avisos,
      memoria_meses: memoriaCompleta.length,
      memoria,
      link_calculo: `${SITE}${CAMINHO_CORRECAO}?${new URLSearchParams(params)}`,
    };
    return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
  },
});
