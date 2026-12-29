import { describe, expect, it } from "vitest";
import {
  emLotes, enderecoPermitido, lerArquivo, listarArquivosJson, listarConjuntos, orgaoDoConjunto, situacaoInicial,
} from "../../supabase/functions/ingest-stj/portal";

const BASE = "https://dadosabertos.web.stj.jus.br";
const DS = "5ebbfe8a-05f3-4106-a160-794d91b740b8";
const link = (res: string, nome: string) => `<a href="${BASE}/dataset/${DS}/resource/${res}/download/${nome}">Baixar</a>`;
const R1 = "2cd91d5e-6d0a-4f09-b5ec-d531216dee28";
const R2 = "68565b13-18b5-4ac0-a556-e5c24178fa25";
const R3 = "5ea9c633-83fc-4081-b293-0e126e6d7450";
const R4 = "7537da12-1f0a-4a34-8b51-908ed1d69c1a";
const pagina = `<h1 class="heading">Espelhos de acórdãos - Corte Especial\n</h1>${link(R3, "20261130.json")}${link(R1, "20220508.zip")}${link(R2, "20220531.json")}${link(R4, "dicionario-espelhodoacordao.csv")}${link(R3, "20261130.json")}`;

describe("Portal de Dados Abertos do STJ", () => {
  it("nunca acessa a API nem endereço fora do portal", () => {
    expect(enderecoPermitido(`${BASE}/dataset/espelhos-de-acordaos-corte-especial`)).toBe(true);
    expect(enderecoPermitido(`${BASE}/api/3/action/package_show?id=x`)).toBe(false);
    expect(enderecoPermitido(`${BASE}/dataset/x/history`)).toBe(false);
    expect(enderecoPermitido("https://exemplo.com/dataset/x")).toBe(false);
    expect(enderecoPermitido("nao-e-endereco")).toBe(false);
  });

  it("lista só os conjuntos de espelhos de acórdãos, um por órgão julgador", () => {
    const html = '<a href="/dataset/espelhos-de-acordaos-terceira-turma">a</a><a href="/dataset/integras-de-decisoes-terminativas-e-acordaos-do-diario-da-justica">b</a><a href="/dataset/espelhos-de-acordaos-corte-especial">c</a><a href="/dataset/espelhos-de-acordaos-corte-especial">c</a>';
    expect(listarConjuntos(html)).toEqual(["espelhos-de-acordaos-corte-especial", "espelhos-de-acordaos-terceira-turma"]);
  });

  it("lista só arquivos JSON, sem repetir, em ordem de data", () => {
    const arquivos = listarArquivosJson(pagina, "espelhos-de-acordaos-corte-especial");
    expect(arquivos.map((a) => a.nome)).toEqual(["20220531.json", "20261130.json"]);
    expect(arquivos[1]).toMatchObject({
      resourceId: R3, dataExtracao: "2026-11-30",
      urlPagina: `${BASE}/dataset/espelhos-de-acordaos-corte-especial/resource/${R3}`,
    });
    expect(orgaoDoConjunto(pagina, "espelhos-de-acordaos-corte-especial")).toBe("Corte Especial");
    expect(orgaoDoConjunto("<h1>Outro</h1>", "espelhos-de-acordaos-primeira-secao")).toBe("Primeira Secao");
  });

  it("na primeira leitura baixa só o arquivo mais recente; depois, todo arquivo que aparecer", () => {
    const arquivos = listarArquivosJson(pagina, "x");
    expect([...situacaoInicial(arquivos, false).values()]).toEqual(["historico", "pendente"]);
    expect([...situacaoInicial(arquivos, true).values()]).toEqual(["pendente", "pendente"]);
  });

  it("mantém a ementa exatamente como veio e descarta campos que não são guardados", () => {
    const ementa = "PROCESSUAL CIVIL.\n ART. 83 DO CPP.  Dois  espaços e quebra\n de linha preservados. ";
    const [item] = lerArquivo("\ufeff" + JSON.stringify([{ id: "1", numeroRegistro: "202603274961", ementa, decisao: "não guardado", referenciasLegislativas: ["LEG:FED LEI:013105 ANO:2015\n ART:00219"] }]));
    expect(item.ementa).toBe(ementa);
    expect(item).not.toHaveProperty("decisao");
    expect(item.teseJuridica).toBeNull();
    expect(item.referenciasLegislativas).toEqual(["LEG:FED LEI:013105 ANO:2015\n ART:00219"]);
    expect(() => lerArquivo('{"erro":true}')).toThrow();
  });

  it("divide em lotes sem perder itens", () => {
    expect(emLotes([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
});
