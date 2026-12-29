import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { SITE } from "../calculo";
import { textoComNota } from "../conferencia";
import { classificarRegistro, nomeDaOrigem, temEmenta } from "../decisao";
import { supabaseForUser } from "../supabase";
import { registroMcpStj } from "../stj";

const FALHA = "A consulta à decisão está indisponível agora. Tente novamente em alguns minutos e não descreva a decisão de memória.";
const NAO_ENCONTRADA = "Decisão não encontrada no acervo do Honorífico. Não descreva nem cite esta decisão.";
const AVISO_ANDAMENTO =
  "Este registro traz apenas os andamentos do processo informados pelo DataJud (CNJ), sem ementa nem fundamentação. Não o cite como precedente e não afirme o que foi decidido além do que consta nos andamentos.";
const AVISO_AUTOMATICO =
  "Os campos resumo_automatico e argumentos_principais foram gerados por IA a partir do registro. Servem para triagem e não substituem a ementa nem o texto da decisão; não os cite como trecho do julgado.";
const AVISO_SEM_FONTE =
  "Este registro não tem link da fonte oficial. Confira pelo número do processo no site do tribunal antes de citar.";
const AVISO_CORTE = "O texto foi cortado por tamanho. Consulte o restante na fonte ou na página da decisão no Honorífico.";

const COLUNAS =
  "id,tribunal,orgao_julgador,vara,comarca,uf,instancia,numero_processo,data_decisao,relator,tipo_decisao,resultado,resultado_descricao,ementa,resumo_ia,full_text,argumentos_principais,ramos_direito,legislacao_citada,jurisprudencias_citadas,temas_juridicos,source,source_url";

const texto = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const lista = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x.trim()) : []);

export default defineTool({
  name: "ver_decisao",
  title: "Ver decisão",
  description:
    "Abre um registro do acervo do Honorífico pelo identificador obtido em buscar_jurisprudencia. Diz se o registro é uma decisão com fundamentação ou apenas um registro de andamento do processo. Quando há decisão, retorna ementa, texto integral, órgão julgador, relator, resultado, legislação e precedentes citados, origem e link da fonte. Não usa a cota mensal do plano.",
  inputSchema: {
    id: z.string().uuid().describe("Identificador da decisão, obtido em buscar_jurisprudencia"),
    acervo: z.enum(["stj", "honorifico"]).optional().describe("Acervo retornado na busca. Informe stj para abrir um acórdão dos Dados Abertos do STJ."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ id, acervo }, ctx) => {
    const erro = (text: string) => ({ content: [{ type: "text" as const, text }], isError: true });
    if (!ctx.isAuthenticated()) return erro("Não autenticado");

    let d: Record<string, unknown> | null = null;
    try {
      if (acervo !== "stj") {
        const { data, error } = await supabaseForUser(ctx).from("decisions").select(COLUNAS).eq("id", id).maybeSingle();
        if (error) return erro(FALHA);
        d = data as Record<string, unknown> | null;
      }
      if (!d && acervo !== "honorifico") {
        const r = await supabaseForUser(ctx).functions.invoke("stj-publico", { body: { id } });
        if (r.error) {
          if ((r.error as { context?: Response }).context?.status === 404) return erro(NAO_ENCONTRADA);
          return erro(FALHA);
        }
        if (!r.data?.acordao) return erro(NAO_ENCONTRADA);
        const a = registroMcpStj(r.data.acordao);
        const saida = {
          nota_conferencia: "Acórdão do STJ com ementa literal dos Dados Abertos (CC-BY). Confira a fonte oficial antes de citar; ementa não é inteiro teor.",
          avisos: ["A fonte aponta para o arquivo oficial no Portal de Dados Abertos do STJ. O inteiro teor não está incluído nesta resposta."],
          decisao: { ...a, fonte: a.source_url, origem: "STJ, Dados Abertos (CC-BY)", tipo_registro: "decisao",
            tem_fundamentacao: temEmenta(a.ementa), texto_integral: null, texto_parcial: false, resumo_automatico: null },
        };
        return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
      }
    } catch {
      return erro(FALHA);
    }
    if (!d) return erro(NAO_ENCONTRADA);

    const registro = classificarRegistro(d);
    const fonte = texto(d.source_url);
    const resumo = texto(d.resumo_ia);
    const argumentos = lista(d.argumentos_principais);

    const avisos: string[] = [];
    if (!registro.tem_fundamentacao) avisos.push(AVISO_ANDAMENTO);
    if (resumo || argumentos.length) avisos.push(AVISO_AUTOMATICO);
    if (!fonte) avisos.push(AVISO_SEM_FONTE);
    if (registro.texto_parcial || registro.andamentos_parciais) avisos.push(AVISO_CORTE);

    const nota = registro.tem_fundamentacao
      ? fonte
        ? "Decisão do acervo do Honorífico com link da fonte. Confira o inteiro teor na fonte antes de citar."
        : "Decisão do acervo do Honorífico sem link da fonte oficial. Confira pelo número do processo no site do tribunal antes de citar."
      : "Este registro traz só andamentos do processo, sem ementa nem fundamentação. Não serve como precedente.";

    const saida = {
      nota_conferencia: nota,
      avisos,
      decisao: {
        id: texto(d.id),
        tipo_registro: registro.tipo_registro,
        tem_fundamentacao: registro.tem_fundamentacao,
        tribunal: texto(d.tribunal),
        uf: texto(d.uf),
        comarca: texto(d.comarca),
        vara: texto(d.vara),
        instancia: texto(d.instancia),
        orgao_julgador: texto(d.orgao_julgador),
        numero_processo: texto(d.numero_processo),
        data_decisao: texto(d.data_decisao),
        relator: texto(d.relator),
        tipo_decisao: texto(d.tipo_decisao),
        resultado: texto(d.resultado),
        resultado_descricao: texto(d.resultado_descricao),
        ementa: registro.ementa,
        texto_integral: registro.texto_integral,
        texto_parcial: registro.texto_parcial,
        andamentos: registro.andamentos,
        resumo_automatico: resumo,
        argumentos_principais: argumentos,
        temas_juridicos: lista(d.temas_juridicos),
        ramos_direito: lista(d.ramos_direito),
        legislacao_citada: lista(d.legislacao_citada),
        jurisprudencias_citadas: lista(d.jurisprudencias_citadas),
        origem: nomeDaOrigem(d.source),
        fonte,
        link_honorifico: `${SITE}/decisao/${id}?utm_source=mcp&utm_medium=assistente`,
      },
    };
    return { content: [{ type: "text", text: textoComNota(saida) }], structuredContent: saida };
  },
});
