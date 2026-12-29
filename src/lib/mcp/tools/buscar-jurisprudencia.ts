import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { textoComNota } from "../conferencia";
import { temEmenta } from "../decisao";
import { conferirFiltros, INSTANCIAS, RESULTADOS, temFiltro, type Filtros } from "../filtros";
import { supabaseForUser } from "../supabase";

const FALHA = "A busca de decisões está indisponível agora. Tente novamente em alguns minutos.";
const SEM_RESULTADO =
  "Nenhuma decisão foi encontrada para esta busca, nem no acervo do Honorífico nem na consulta ao CNJ. Informe isso ao usuário e não cite precedente sem fonte.";
const SO_ANDAMENTOS =
  "Nenhuma decisão com ementa foi encontrada. A busca achou apenas registros sem ementa, em geral andamentos de processo no DataJud, que não servem como precedente. Diga isso ao usuário; para ver esses registros, repita com apenas_com_ementa falso.";
const SO_FORA_DO_FILTRO =
  "A busca achou registros, mas nenhum atende aos filtros pedidos. Diga isso ao usuário e ofereça repetir com menos filtros; não apresente resultado de outro tribunal, período ou resultado como se atendesse ao pedido.";
const RELACIONADOS =
  "Nenhuma decisão casou com todos os termos. Os itens abaixo são apenas relacionados; apresente-os como tal.";
const SEM_EMENTA =
  "Itens com tem_ementa falso não trazem ementa: podem ser apenas registros de andamento do processo no DataJud, sem fundamentação. Não os apresente como precedente; abra com ver_decisao para ver o que o registro contém.";
const FILTRO_NAO_CONFIRMADO =
  "Itens com filtro_confirmado falso não trazem o dado necessário para conferir algum filtro pedido (por exemplo, sem data ou sem resultado registrado). Eles vêm depois dos confirmados; diga ao usuário que o filtro não foi conferido neles.";

/** A busca do site devolve no máximo esta quantidade; o excedente dá margem aos filtros. */
const CANDIDATOS = 40;

type Linha = Record<string, unknown>;
const texto = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const dataIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato AAAA-MM-DD");

/**
 * Usa o mesmo mecanismo da busca do site (termos ampliados, busca por sentido
 * e CNJ ao vivo). A função `search-jurisprudencia` já debita uma busca da cota
 * mensal, então esta ferramenta não debita de novo. Os filtros são conferidos
 * aqui em todos os resultados, porque busca por sentido e CNJ ao vivo entram
 * na mescla do site sem filtro.
 */
export default defineTool({
  name: "buscar_jurisprudencia",
  title: "Buscar jurisprudência",
  description:
    "Busca decisões judiciais com o mesmo mecanismo do site do Honorífico: acervo próprio, busca por sentido e consulta ao CNJ. Por padrão retorna só decisões com ementa, deixando de fora registros de andamento. Aceita filtros opcionais de tribunal, UF, instância, órgão julgador, tipo de decisão, resultado e período, conferidos em cada resultado. Retorna ementa, órgão julgador, origem do resultado e link da fonte, além de súmulas relacionadas. Cada chamada usa uma busca da cota mensal do plano.",
  inputSchema: {
    consulta: z.string().trim().min(2).max(500).describe("Termos da busca ou número do processo, por exemplo: dano moral negativação indevida"),
    tribunal: z.string().trim().min(2).max(12).optional().describe("Sigla do tribunal, por exemplo TJSP"),
    uf: z.string().trim().length(2).optional().describe("UF de duas letras, por exemplo SP"),
    instancia: z.enum(INSTANCIAS).optional().describe("Instância: primeira, segunda, juizado (juizados especiais e turmas recursais) ou superior"),
    orgao_julgador: z.string().trim().min(3).max(120).optional().describe("Trecho do nome do órgão julgador, por exemplo: 3ª Câmara de Direito Privado"),
    tipo_decisao: z.string().trim().min(3).max(60).optional().describe("Tipo de decisão, por exemplo: acórdão, sentença ou decisão interlocutória"),
    resultado: z.enum(RESULTADOS).optional().describe("Resultado registrado da decisão"),
    data_de: dataIso.optional().describe("Data inicial da decisão, AAAA-MM-DD"),
    data_ate: dataIso.optional().describe("Data final da decisão, AAAA-MM-DD"),
    apenas_com_ementa: z.boolean().default(true).describe("Verdadeiro traz só decisões com ementa. Falso inclui registros sem ementa, que podem ser só andamentos, sempre depois das decisões."),
    limite: z.number().int().min(1).max(20).default(10).describe("Quantidade de resultados"),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: true },
  handler: async (args, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Não autenticado" }], isError: true };
    }
    const erro = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });
    const { consulta, limite, apenas_com_ementa } = args;
    const filtros: Filtros = {
      tribunal: args.tribunal?.toUpperCase(),
      uf: args.uf?.toUpperCase(),
      instancia: args.instancia,
      orgao_julgador: args.orgao_julgador,
      tipo_decisao: args.tipo_decisao,
      resultado: args.resultado,
      data_de: args.data_de,
      data_ate: args.data_ate,
    };
    if (filtros.data_de && filtros.data_ate && filtros.data_de > filtros.data_ate) {
      return erro("A data inicial do período é posterior à data final. Corrija o período e repita a busca.");
    }

    let data: { results?: Linha[]; sumulas?: Linha[]; related?: boolean } | null = null;
    try {
      const resposta = await supabaseForUser(ctx).functions.invoke("search-jurisprudencia", {
        body: {
          query: consulta,
          // A instância é gravada de muitas formas no acervo; a comparação exata do banco
          // perderia decisões, então ela é conferida aqui, já normalizada.
          filters: { tribunal: filtros.tribunal ?? null, uf: filtros.uf ?? null, instancia: null, limit: CANDIDATOS },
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

    const filtrando = temFiltro(filtros);
    const encontrados = data?.results ?? [];
    const conferidos = encontrados.map((d) => ({ d, situacao: filtrando ? conferirFiltros(d, filtros) : ("confirmado" as const) }));
    const dentro = conferidos.filter((c) => c.situacao !== "fora");
    const comEmenta = dentro.filter((c) => temEmenta(c.d.ementa));
    const semEmentaTotal = dentro.length - comEmenta.length;
    const candidatos = apenas_com_ementa ? comEmenta : dentro;
    // Ordenação estável: preserva a relevância da busca dentro de cada grupo.
    const peso = (c: (typeof candidatos)[number]) => (temEmenta(c.d.ementa) ? 0 : 2) + (c.situacao === "confirmado" ? 0 : 1);
    const ordenados = candidatos.map((c, i) => ({ c, i })).sort((a, b) => peso(a.c) - peso(b.c) || a.i - b.i).map((x) => x.c);
    const omitidos = {
      fora_do_filtro: encontrados.length - dentro.length,
      sem_ementa: apenas_com_ementa ? semEmentaTotal : 0,
    };

    const itens = ordenados.slice(0, limite).map(({ d, situacao }) => ({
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
      ...(filtrando ? { filtro_confirmado: situacao === "confirmado" } : {}),
    }));
    const sumulas = (data?.sumulas ?? []).slice(0, 5).map((s) => ({
      tribunal: texto(s.tribunal),
      numero: s.numero == null ? null : String(s.numero),
      enunciado: texto(s.enunciado) ?? texto(s.texto),
      fonte: texto(s.source_url) ?? texto(s.fonte_url),
    }));

    const avisos: string[] = [];
    const vazio = itens.length === 0;
    const soAndamentos = vazio && omitidos.sem_ementa > 0;
    const soFora = vazio && !soAndamentos && omitidos.fora_do_filtro > 0;
    if (soAndamentos) avisos.push(SO_ANDAMENTOS);
    else if (soFora) avisos.push(SO_FORA_DO_FILTRO);
    else if (vazio) avisos.push(SEM_RESULTADO);
    else if (data?.related) avisos.push(RELACIONADOS);
    const semEmenta = itens.some((i) => !i.tem_ementa);
    const semFiltro = itens.some((i) => "filtro_confirmado" in i && i.filtro_confirmado === false);
    if (semEmenta) avisos.push(SEM_EMENTA);
    if (semFiltro) avisos.push(FILTRO_NAO_CONFIRMADO);

    const nota = soAndamentos
      ? "Nenhuma decisão com ementa foi encontrada para esta busca. Há apenas registros de andamento, que não servem como precedente. Não há precedente a citar."
      : soFora
        ? "Nenhuma decisão atende aos filtros pedidos. Não há precedente a citar com esses filtros."
        : vazio
          ? "Nenhuma decisão foi encontrada no acervo do Honorífico nem na consulta ao CNJ. Não há precedente a citar para esta busca."
          : [
              data?.related ? "Nenhuma decisão casou com todos os termos; os resultados são apenas relacionados." : "",
              "Confira cada decisão na fonte antes de citar.",
              semEmenta ? "Itens sem ementa podem ser só registros de andamento e não servem como precedente." : "",
              semFiltro ? "Parte dos itens não traz o dado para conferir todos os filtros pedidos." : "",
            ].filter(Boolean).join(" ");

    const saida = { nota_conferencia: nota, total: itens.length, relacionados: data?.related === true, omitidos, avisos, itens, sumulas };
    return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
  },
});
