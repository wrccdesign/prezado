import { describe, expect, it } from "vitest";
import {
  ROTULO_FONTE_STJ, SELO_STJ, URL_SCON_STJ,
  citacaoStj, jsonLdAcordaoStj, jsonLdListaStj, nomeProprio, publicacaoStj, registroStj, stjCabeNosFiltros,
  type StjAcordao,
} from "@/lib/stjAcordaos";

const acordao: StjAcordao = {
  id: "4b3e0e65-8da7-4575-b25f-2ad88179bcf0", numero_registro: "202501957354", numero_processo: "2216293",
  sigla_classe: "ProRQF no REsp", nome_orgao_julgador: "SEGUNDA SEÇÃO", ministro_relator: "RICARDO VILLAS BÔAS CUEVA",
  data_decisao: "2026-11-18", data_publicacao: "2026-11-30", data_publicacao_original: "DJEN       DATA:30/11/2026",
  ementa: "RECURSO ESPECIAL.", tese_juridica: null, tema: null,
  fonte_url: "https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-segunda-secao",
};

describe("acórdãos do STJ", () => {
  it("mantém o selo exatamente como definido", () => {
    expect(SELO_STJ).toBe("Fonte: STJ – Dados Abertos (CC-BY)");
    expect(ROTULO_FONTE_STJ).toBe("Arquivo oficial do STJ (Dados Abertos)");
    expect(URL_SCON_STJ).toBe("https://scon.stj.jus.br/SCON/");
  });
  it("cita com órgão, relator e datas, sem alterar letras dos nomes", () => {
    expect(citacaoStj(acordao)).toBe("STJ, ProRQF no REsp 2216293, Rel. Ricardo Villas Bôas Cueva, Segunda Seção, julgado em 18/11/2026, publicado em 30/11/2026.");
    expect(nomeProprio("MARIA ISABEL DE GALLOTTI")).toBe("Maria Isabel de Gallotti");
    expect(nomeProprio("NILSONI DE FREITAS (DESEMBARGADORA CONVOCADA DO TJDFT)")).toBe("Nilsoni de Freitas (desembargadora convocada do TJDFT)");
    expect(registroStj("202501957354")).toBe("2025/0195735-4");
    expect(registroStj("abc")).toBe("abc");
  });
  it("formata dataPublicacao e omite quando vazio", () => {
    expect(publicacaoStj("DJEN DATA:30/11/2026")).toBe("DJEN, 30/11/2026");
    expect(publicacaoStj("DJEN       DATA:30/11/2026")).toBe("DJEN, 30/11/2026");
    expect(publicacaoStj("REPDJEN    DATA:26/11/2026")).toBe("REPDJEN, 26/11/2026");
    expect(publicacaoStj("DATA:30/11/2026")).toBe("30/11/2026");
    expect(publicacaoStj("", null)).toBe("");
    expect(publicacaoStj(null, null)).toBe("");
    expect(publicacaoStj(null, "2026-11-30")).toBe("30/11/2026");
  });
  it("inclui numeroRegistro e dataPublicacao nos dados estruturados da página", () => {
    const ld = jsonLdAcordaoStj(acordao, "https://honorifico.com.br");
    expect(ld.identifier).toBe("2025/0195735-4");
    expect(ld.dateCreated).toBe("2026-11-18");
    expect(ld.datePublished).toBe("2026-11-30");
    expect(ld.additionalProperty).toEqual([
      { "@type": "PropertyValue", name: "numeroRegistro", value: "202501957354" },
      { "@type": "PropertyValue", name: "dataPublicacao", value: "DJEN, 30/11/2026" },
    ]);
    const lista = jsonLdListaStj([acordao], "https://honorifico.com.br");
    expect(lista).toHaveLength(2);
    expect(lista[1]["@type"]).toBe("ItemList");
  });
  it("só entra na busca geral quando os filtros não contradizem o STJ", () => {
    expect(stjCabeNosFiltros({})).toBe(true);
    expect(stjCabeNosFiltros({ tribunal: "all", uf: "all", instancia: "all" })).toBe(true);
    expect(stjCabeNosFiltros({ tribunal: "STJ", instancia: "superior" })).toBe(true);
    expect(stjCabeNosFiltros({ tribunal: "TJSP" })).toBe(false);
    expect(stjCabeNosFiltros({ uf: "SP" })).toBe(false);
    expect(stjCabeNosFiltros({ instancia: "2grau" })).toBe(false);
    expect(stjCabeNosFiltros({ comarcaPequena: true })).toBe(false);
  });
});
