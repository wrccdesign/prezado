import { SELO_STJ } from "../stjAcordaos";
import { SITE } from "./calculo";
import { conferirFiltros, type Filtros } from "./filtros";

/** Public STJ records have no geographic UF or normalized outcome; never infer either from the ementa. */
export function consultarStjNosFiltros(f: Filtros) {
  return (!f.tribunal || f.tribunal === "STJ") && !f.uf && (!f.instancia || f.instancia === "superior")
    && conferirFiltros({ tipo_decisao: "Acórdão" }, { tipo_decisao: f.tipo_decisao }) !== "fora";
}

/** Do not trim, summarize or truncate the source ementa. Keep identifiers distinct from the decisions table. */
export function registroMcpStj(a: Record<string, unknown>) {
  const texto = (v: unknown) => typeof v === "string" ? v : null;
  return {
    id: texto(a.id), tribunal: "STJ", uf: null, instancia: "superior", tipo_decisao: "Acórdão", resultado: null,
    orgao_julgador: texto(a.nome_orgao_julgador), numero_processo: texto(a.numero_processo), numero_registro: texto(a.numero_registro),
    sigla_classe: texto(a.sigla_classe), relator: texto(a.ministro_relator), data_decisao: texto(a.data_decisao),
    data_publicacao: texto(a.data_publicacao), ementa: texto(a.ementa), tese_juridica: texto(a.tese_juridica), tema: texto(a.tema),
    referencias_legislativas: Array.isArray(a.referencias_legislativas) ? a.referencias_legislativas.filter((v): v is string => typeof v === "string") : [], source_url: texto(a.fonte_url), acervo: "stj" as const,
    selo: SELO_STJ, link_honorifico: `${SITE}/jurisprudencia/stj/${a.id}?utm_source=mcp&utm_medium=assistente`,
  };
}
