import { formatDateBR } from "./date";

/** Selo exigido em toda ementa do STJ exibida no site (texto definido pelo Wagner). */
export const SELO_STJ = "Fonte: STJ – Dados Abertos (CC-BY)";
export const URL_SCON_STJ = "https://scon.stj.jus.br/SCON/";
export const ROTULO_FONTE_STJ = "Arquivo oficial do STJ (Dados Abertos)";

export const STJ_ORGAOS = [
  "CORTE ESPECIAL", "PRIMEIRA SEÇÃO", "SEGUNDA SEÇÃO", "TERCEIRA SEÇÃO", "PRIMEIRA TURMA",
  "SEGUNDA TURMA", "TERCEIRA TURMA", "QUARTA TURMA", "QUINTA TURMA", "SEXTA TURMA",
] as const;
export type StjOrgao = (typeof STJ_ORGAOS)[number];

export interface StjAcordao {
  id: string;
  numero_registro: string;
  numero_processo: string | null;
  sigla_classe: string | null;
  nome_orgao_julgador: string | null;
  ministro_relator: string | null;
  data_decisao: string | null;
  data_publicacao: string | null;
  ementa: string;
  tese_juridica: string | null;
  tema: string | null;
  fonte_url: string;
  referencias_legislativas?: string[];
  data_publicacao_original?: string | null;
}

const PARTICULAS = new Set(["de", "da", "do", "das", "dos", "e"]);

/** Nomes de órgão e relator chegam em caixa alta; só a caixa muda, nunca as letras. */
export function nomeProprio(valor?: string | null): string {
  if (!valor) return "";
  const [nome, ...resto] = valor.trim().split(" (");
  const titulo = nome.toLocaleLowerCase("pt-BR").split(/\s+/)
    .map((p, i) => (i > 0 && PARTICULAS.has(p) ? p : p.charAt(0).toLocaleUpperCase("pt-BR") + p.slice(1)))
    .join(" ");
  // Complemento entre parênteses (ex.: desembargador convocado) fica em minúsculas, com a sigla do tribunal preservada.
  const complemento = resto.map(r => " (" + r.split(/\s+/).map(p => (/^T[A-Z0-9]{2,5}\)?$/.test(p) ? p : p.toLocaleLowerCase("pt-BR"))).join(" ")).join("");
  return titulo + complemento;
}

export function processoStj(a: Pick<StjAcordao, "sigla_classe" | "numero_processo">): string {
  return [a.sigla_classe, a.numero_processo].filter(Boolean).join(" ");
}

/** 202501957354 vira 2025/0195735-4, como o STJ escreve o número de registro. */
export function registroStj(numero?: string | null): string {
  const m = (numero ?? "").match(/^(\d{4})(\d{7})(\d)$/);
  return m ? `${m[1]}/${m[2]}-${m[3]}` : numero ?? "";
}

/** Extrai "DJEN, 30/11/2026" de "DJEN       DATA:30/11/2026". Retorna "" se vazio. */
export function publicacaoStj(original?: string | null, dataIso?: string | null): string {
  const limpo = (original ?? "").trim();
  if (limpo) {
    const comDiario = limpo.match(/^([A-Za-zÀ-ÿ0-9./-]+)\s+DATA:\s*(\d{2}\/\d{2}\/\d{4})$/i);
    if (comDiario) return `${comDiario[1]}, ${comDiario[2]}`;
    const soData = limpo.match(/^DATA:\s*(\d{2}\/\d{2}\/\d{4})$/i);
    if (soData) return soData[1];
    return limpo.replace(/\s+/g, " ");
  }
  return dataIso ? formatDateBR(dataIso) : "";
}

export function linhaStj(a: Pick<StjAcordao, "nome_orgao_julgador" | "data_decisao">): string {
  return ["STJ", nomeProprio(a.nome_orgao_julgador), a.data_decisao ? formatDateBR(a.data_decisao) : ""].filter(Boolean).join(", ");
}

export function jsonLdAcordaoStj(a: StjAcordao, siteUrl: string): Record<string, unknown> {
  const pub = publicacaoStj(a.data_publicacao_original, a.data_publicacao);
  const props: Array<Record<string, unknown>> = [];
  if (a.numero_registro) props.push({ "@type": "PropertyValue", name: "numeroRegistro", value: a.numero_registro });
  if (pub) props.push({ "@type": "PropertyValue", name: "dataPublicacao", value: pub });
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: processoStj(a) || "Acórdão do STJ",
    identifier: registroStj(a.numero_registro) || a.numero_registro,
    url: `${siteUrl}/jurisprudencia/stj/${a.id}`,
    ...(a.data_decisao ? { dateCreated: a.data_decisao } : {}),
    ...(a.data_publicacao ? { datePublished: a.data_publicacao } : {}),
    author: { "@type": "Organization", name: ["STJ", nomeProprio(a.nome_orgao_julgador)].filter(Boolean).join(", ") },
    isBasedOn: a.fonte_url,
    license: "https://creativecommons.org/licenses/by/4.0/",
    ...(props.length ? { additionalProperty: props } : {}),
  };
}

export function jsonLdListaStj(itens: StjAcordao[], siteUrl: string): Record<string, unknown>[] {
  const breadcrumb: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Jurisprudência", item: `${siteUrl}/jurisprudencia` },
      { "@type": "ListItem", position: 3, name: "STJ", item: `${siteUrl}/jurisprudencia/stj` },
    ],
  };
  if (!itens.length) return [breadcrumb];
  return [
    breadcrumb,
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: itens.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: jsonLdAcordaoStj(a, siteUrl),
      })),
    },
  ];
}

export function citacaoStj(a: StjAcordao): string {
  return [
    "STJ",
    processoStj(a),
    a.ministro_relator ? `Rel. ${nomeProprio(a.ministro_relator)}` : "",
    nomeProprio(a.nome_orgao_julgador),
    a.data_decisao ? `julgado em ${formatDateBR(a.data_decisao)}` : "",
    a.data_publicacao ? `publicado em ${formatDateBR(a.data_publicacao)}` : "",
  ].filter(Boolean).join(", ") + ".";
}

/**
 * Os acórdãos do STJ só entram na busca geral quando os filtros escolhidos não
 * os contradizem: outro tribunal, uma UF, 1º ou 2º grau ou "interior" excluem o STJ.
 */
export function stjCabeNosFiltros(f: { tribunal?: string | null; uf?: string | null; instancia?: string | null; comarcaPequena?: boolean | null }): boolean {
  const vazio = (v?: string | null) => !v || v === "all";
  if (!vazio(f.tribunal) && f.tribunal !== "STJ") return false;
  if (!vazio(f.uf)) return false;
  if (!vazio(f.instancia) && f.instancia !== "superior") return false;
  return !f.comarcaPequena;
}
