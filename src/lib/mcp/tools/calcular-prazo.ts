import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { UFS_VALIDAS } from "../../../../supabase/functions/_shared/feriados-filtro";
import { SITE, chamarMotor, FALHA_CALCULO } from "../calculo";
import { textoComNota } from "../conferencia";

export const CAMINHO_PRAZO = "/calculadoras/prazo-processual";
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const AVISO_CONFERENCIA =
  "O resultado descreve a contagem e suas fontes. Não certifica tempestividade: confirme sempre no sistema do tribunal e a regra aplicável ao ato.";

const dataValida = (v: unknown): v is string => typeof v === "string" && DATA.test(v);

/**
 * Contagem de prazo processual pelo motor `calcular-prazo`, o mesmo do site.
 * Este arquivo só valida a entrada e apresenta o resultado com os avisos de
 * cobertura do calendário; a regra de contagem fica no motor.
 */
export default defineTool({
  name: "calcular_prazo",
  title: "Calcular prazo processual",
  description:
    "Conta um prazo processual com a mesma calculadora do site do Honorífico: dias úteis ou corridos, publicação após a disponibilização no diário, recesso de 20/12 a 20/01 e feriados nacionais, estaduais, municipais e suspensões forenses quando o local é informado. Retorna data de publicação, início da contagem, vencimento, dias excluídos com o motivo e base legal. Avisa quando não há calendário local cadastrado. Não usa a cota mensal do plano.",
  inputSchema: {
    data_referencia: z.string().regex(DATA, "Use o formato AAAA-MM-DD").describe("Data da publicação ou da disponibilização, AAAA-MM-DD"),
    tipo_data: z.enum(["publicacao", "disponibilizacao"]).default("publicacao").describe("Se a data informada é a da publicação ou a da disponibilização no diário eletrônico"),
    dias: z.number().int().min(1).max(3650).describe("Prazo em dias, por exemplo 15"),
    materia: z.enum(["civel", "penal", "trabalhista"]).default("civel").describe("Matéria do processo"),
    contagem: z.enum(["uteis", "corridos"]).optional().describe("Forma de contagem. Sem informar: corridos no penal, úteis nas demais matérias"),
    uf: z.string().trim().toUpperCase().refine((v) => UFS_VALIDAS.includes(v), "UF inválida").optional().describe("UF de duas letras, para feriados estaduais"),
    codigo_ibge: z.string().trim().regex(/^\d{7}$/, "Código IBGE de 7 dígitos").optional().describe("Código IBGE do município, 7 dígitos, para feriados municipais"),
    tribunal: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{2,10}$/, "Sigla inválida").optional().describe("Sigla do tribunal, por exemplo TJSP, para suspensões forenses"),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (a, ctx) => {
    const erro = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });
    if (!ctx.isAuthenticated()) return erro("Não autenticado");

    const r = await chamarMotor(ctx, "calcular-prazo", {
      data_referencia: a.data_referencia,
      tipo_data: a.tipo_data,
      dias: a.dias,
      materia: a.materia,
      ...(a.contagem ? { contagem: a.contagem } : {}),
      uf: a.uf ?? null,
      codigo_ibge: a.codigo_ibge ?? null,
      tribunal: a.tribunal ?? null,
    });
    if ("erro" in r) return erro(r.erro);
    const d = r.dados;
    // Sem data de vencimento válida não há prazo a informar.
    if (!dataValida(d.data_vencimento) || !dataValida(d.data_inicio_contagem)) return erro(FALHA_CALCULO);

    const cobertura = (d.cobertura ?? {}) as { estadual?: boolean; municipal?: boolean; forense?: boolean };
    const avisos: string[] = [];
    if (a.tribunal && cobertura.forense === false) {
      avisos.push(`Sem calendário de suspensão forense cadastrado para ${a.tribunal}. A conta não considerou suspensões desse tribunal.`);
    }
    if (a.uf && cobertura.estadual === false) avisos.push(`Sem feriado estadual cadastrado para ${a.uf}.`);
    if (a.codigo_ibge && cobertura.municipal === false) {
      avisos.push(`Sem feriado municipal cadastrado para o município ${a.codigo_ibge}.`);
    }
    const semLocal = [
      !a.uf && "feriados estaduais",
      !a.codigo_ibge && "feriados municipais",
      !a.tribunal && "suspensões forenses do tribunal",
    ].filter(Boolean);
    if (semLocal.length) avisos.push(`Não entraram na conta, por falta de local informado: ${semLocal.join(", ")}.`);
    avisos.push(AVISO_CONFERENCIA);

    const excluidos = (Array.isArray(d.dias_excluidos) ? d.dias_excluidos : [])
      .filter((x: { data?: unknown; motivo?: unknown }) => dataValida(x?.data) && typeof x?.motivo === "string")
      .map((x: { data: string; motivo: string }) => ({ data: x.data, motivo: x.motivo }));

    const nota = [
      "A contagem não certifica tempestividade. Confirme no sistema do tribunal e a regra aplicável ao ato.",
      semLocal.length ? `Não entraram na conta, por falta de local informado: ${semLocal.join(", ")}.` : "",
    ].filter(Boolean).join(" ");

    const saida = {
      nota_conferencia: nota,
      data_referencia: a.data_referencia,
      tipo_data: a.tipo_data,
      data_publicacao: dataValida(d.data_publicacao) ? d.data_publicacao : null,
      data_inicio_contagem: d.data_inicio_contagem as string,
      data_vencimento: d.data_vencimento as string,
      dias_restantes_hoje: typeof d.dias_restantes === "number" ? d.dias_restantes : null,
      dias: a.dias,
      materia: typeof d.materia === "string" ? d.materia : a.materia,
      contagem: typeof d.contagem === "string" ? d.contagem : null,
      local: { uf: a.uf ?? null, codigo_ibge: a.codigo_ibge ?? null, tribunal: a.tribunal ?? null },
      dias_excluidos: excluidos,
      base_legal: Array.isArray(d.base_legal) ? d.base_legal.filter((x: unknown): x is string => typeof x === "string") : [],
      avisos,
      link_calculadora: `${SITE}${CAMINHO_PRAZO}?utm_source=mcp&utm_medium=assistente`,
    };
    return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
  },
});
