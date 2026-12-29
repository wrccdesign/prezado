import { describe, expect, it } from "vitest";
import { SELO_STJ, citacaoStj, nomeProprio, registroStj, stjCabeNosFiltros, type StjAcordao } from "@/lib/stjAcordaos";

const acordao: StjAcordao = {
  id: "4b3e0e65-8da7-4575-b25f-2ad88179bcf0", numero_registro: "202501957354", numero_processo: "2216293",
  sigla_classe: "ProRQF no REsp", nome_orgao_julgador: "SEGUNDA SEÇÃO", ministro_relator: "RICARDO VILLAS BÔAS CUEVA",
  data_decisao: "2026-11-18", data_publicacao: "2026-12-10", ementa: "RECURSO ESPECIAL.", tese_juridica: null, tema: null,
  fonte_url: "https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-segunda-secao",
};

describe("acórdãos do STJ", () => {
  it("mantém o selo exatamente como definido", () => {
    expect(SELO_STJ).toBe("Fonte: STJ – Dados Abertos (CC-BY)");
  });
  it("cita com órgão, relator e datas, sem alterar letras dos nomes", () => {
    expect(citacaoStj(acordao)).toBe("STJ, ProRQF no REsp 2216293, Rel. Ricardo Villas Bôas Cueva, Segunda Seção, julgado em 18/11/2026, publicado em 10/12/2026.");
    expect(nomeProprio("MARIA ISABEL DE GALLOTTI")).toBe("Maria Isabel de Gallotti");
    expect(nomeProprio("NILSONI DE FREITAS (DESEMBARGADORA CONVOCADA DO TJDFT)")).toBe("Nilsoni de Freitas (desembargadora convocada do TJDFT)");
    expect(registroStj("202501957354")).toBe("2025/0195735-4");
    expect(registroStj("abc")).toBe("abc");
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
