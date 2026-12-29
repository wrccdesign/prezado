import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { textoComNota } from "../conferencia";
import { temEmenta } from "../decisao";
import { supabaseForUser } from "../supabase";

const FALHA = "A busca de decisões está indisponível agora. Tente novamente em alguns minutos.";
const SEM_RESULTADO =
  "Nenhuma decisão foi encontrada para esta busca, nem no acervo do Honorífico nem na consulta ao CNJ. Informe isso ao usuário e não cite precedente sem fonte.";
const RELACIONADOS =
  "Nenhuma decisão casou com todos os termos. Os itens abaixo são apenas relacionados; apresente-os como tal.";
const SEM_EMENTA =
  "Itens com tem_ementa falso não trazem ementa: podem ser apenas registros de andamento do processo no DataJud, sem fundamentação. Não os apresente como precedente; abra com ver_decisao para ver o que o registro contém.";
const FILTRO_NAO_CONFIRMADO =
  "Itens com filtro_confirmado falso vieram da busca por sentido ou do CNJ ao vivo e não tiveram tribunal, UF ou instância conferidos contra o filtro pedido.";

type Linha = Record<string, unknown>;
const texto = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const igual = (a: unknown, b: string) => texto(a)?.toLowerCase() === b.trim().toLowerCase();

/**
 * Usa o mesmo mecanismo da busca do site (termos ampliados, busca por sentido
 * e CNJ ao vivo). A função `search-jurisprudencia` já debita uma busca da cota
 * mensal, então esta ferramenta não debita de novo.
 */
export default defineTool({
  name: "buscar_jurisprudencia",
  title: "Buscar jurisprudência",
  description:
    "Busca decisões judiciais com o mesmo mecanismo do site do Honorífico: acervo próprio, busca por sentido e consulta ao CNJ. Aceita filtros opcionais de tribunal, UF e instância. Retorna ementa, órgão julgador, origem do resultado e link da fonte, além de súmulas relacionadas. Cada chamada usa uma busca da cota mensal do plano.",
  inputSchema: {
    consulta: z.string().trim().min(2).max(500).describe("Termos da busca ou número do processo, por exemplo: dano moral negativação indevida"),
    tribunal: z.string().trim().optional().describe("Sigla do tribunal, por exemplo TJSP"),
    uf: z.string().trim().length(2).optional().describe("UF de duas letras, por exemplo SP"),
    instancia: z.string().trim().optional().describe("Instância da decisão"),
    limite: z.number().int().min(1).max(20).default(10).describe("Quantidade de resultados"),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: true },
  handler: async ({ consulta, tribunal, uf, instancia, limite }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Não autenticado" }], isError: true };
    }
    const erro = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });

    let data: { results?: Linha[]; sumulas?: Linha[]; related?: boolean } | null = null;
    try {
      const resposta = await supabaseForUser(ctx).functions.invoke("search-jurisprudencia", {
        body: {
          query: consulta,
          filters: { tribunal: tribunal ?? null, uf: uf ? uf.toUpperCase() : null, instancia: instancia ?? null, limit: limite },
        },
      });
      if (resposta.error) {
        const contexto = (resposta.error as { context?: Response }).context;
        const corpo = await contexto?.json?.().catch(() => null);
        if (contexto?.status === 429 && typeof corpo?.error === "string") return erro(corpo.error);
        return erro(FALHA);
      }
      data = resposta.data;
    } catch {
      return erro(FALHA);
    }

    const temFiltro = Boolean(tribunal || uf || instancia);
    const itens = (data?.results ?? []).slice(0, limite).map((d) => ({
      id: texto(d.id),
      tribunal: texto(d.tribunal),
      uf: texto(d.uf),
      instancia: texto(d.instancia),
      orgao_julgador: texto(d.orgao_julgador),
      numero_processo: texto(d.numero_processo),
      data_decisao: texto(d.data_decisao),
      relator: texto(d.relator),
      tem_ementa: temEmenta(d.ementa),
      ementa: temEmenta(d.ementa) ? texto(d.ementa)!.slice(0, 1200) : null,
      resumo_automatico: temEmenta(d.ementa) ? null : texto(d.resumo_ia)?.slice(0, 600) ?? null,
      tipo_decisao: texto(d.tipo_decisao),
      resultado: texto(d.resultado),
      origem: d.live === true ? "CNJ ao vivo" : "acervo do Honorífico",
      fonte: texto(d.source_url),
      ...(temFiltro
        ? {
            filtro_confirmado:
              (!tribunal || igual(d.tribunal, tribunal)) && (!uf || igual(d.uf, uf)) && (!instancia || igual(d.instancia, instancia)),
          }
        : {}),
    }));
    const sumulas = (data?.sumulas ?? []).slice(0, 5).map((s) => ({
      tribunal: texto(s.tribunal),
      numero: s.numero == null ? null : String(s.numero),
      enunciado: texto(s.enunciado) ?? texto(s.texto),
      fonte: texto(s.source_url) ?? texto(s.fonte_url),
    }));

    const avisos: string[] = [];
    if (itens.length === 0) avisos.push(SEM_RESULTADO);
    else if (data?.related) avisos.push(RELACIONADOS);
    const semEmenta = itens.some((i) => !i.tem_ementa);
    const semFiltro = itens.some((i) => "filtro_confirmado" in i && i.filtro_confirmado === false);
    if (semEmenta) avisos.push(SEM_EMENTA);
    if (semFiltro) avisos.push(FILTRO_NAO_CONFIRMADO);

    const nota = itens.length === 0
      ? "Nenhuma decisão foi encontrada no acervo do Honorífico nem na consulta ao CNJ. Não há precedente a citar para esta busca."
      : [
          data?.related ? "Nenhuma decisão casou com todos os termos; os resultados são apenas relacionados." : "",
          "Confira cada decisão na fonte antes de citar.",
          semEmenta ? "Itens sem ementa podem ser só registros de andamento e não servem como precedente." : "",
          semFiltro ? "Parte dos itens não teve tribunal, UF ou instância confirmados." : "",
        ].filter(Boolean).join(" ");

    const saida = { nota_conferencia: nota, total: itens.length, relacionados: data?.related === true, avisos, itens, sumulas };
    return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
  },
});
