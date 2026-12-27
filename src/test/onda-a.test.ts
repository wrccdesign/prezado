import { describe, expect, it } from "vitest";
import { podeUsarRecursoPago } from "@/lib/planoRecursos";
import { contarSinais, montarRelatorioConfira } from "@/lib/relatorioConfira";
import { agruparCriterios, montarParagrafoInicial } from "@/lib/paragrafoInicial";

describe("fronteira dos planos", () => {
  it("relatório e parágrafo são do Profissional e do Escritório, não do Gratuito", () => {
    expect(podeUsarRecursoPago("free")).toBe(false);
    expect(podeUsarRecursoPago(null)).toBe(false);
    expect(podeUsarRecursoPago("profissional")).toBe(true);
    expect(podeUsarRecursoPago("escritorio")).toBe(true);
  });
});

describe("relatório da conferência", () => {
  const dados = {
    conferidoEm: "2026-12-27T19:00:00Z",
    leis: [
      { rotulo: "art. 300 do CPC", sinal: "localizado" as const, detalhe: "Artigo localizado.", fonte: "https://www.planalto.gov.br/cpc" },
      { rotulo: "art. 9999 do CPC", sinal: "nao_localizado" as const, detalhe: "Não localizado na base." },
    ],
    prazos: [{ rotulo: "15 dias úteis", sinal: "atencao" as const, detalhe: "Não recalculado." }],
    valores: [],
  };
  it("conta cada estado sem promover nenhum", () => {
    expect(contarSinais(dados)).toEqual({ localizado: 1, atencao: 1, nao_localizado: 1 });
  });
  it("traz estado, fonte oficial e data por item, e avisa quando não há fonte", () => {
    const { sections } = montarRelatorioConfira(dados);
    const leis = sections.find((s) => s.heading === "Leis citadas")!.body;
    expect(leis).toContain("[Localizado] art. 300 do CPC");
    expect(leis).toContain("Fonte oficial: https://www.planalto.gov.br/cpc");
    expect(leis).toContain("[Não localizado] art. 9999 do CPC");
    expect(leis).toContain("Fonte oficial: não localizada nesta conferência");
    expect(leis).toContain("Conferido em 27/12/2026");
    expect(sections.find((s) => s.heading === "Valores mencionados")!.body).toBe("Nenhum valor reconhecido nesta conferência.");
    expect(sections.at(-1)!.body).toContain("não autoriza o protocolo");
  });
});

describe("parágrafo para a inicial", () => {
  const base = {
    valorOriginal: 10000, valorCorrigido: 10500, juros: 251.12, multa: 0, honorarios: 0, total: 10751.12,
    dataInicial: "2024-01-15", dataFinal: "2026-11-30", indiceRotulo: "IPCA (IBGE)",
    fonte: "Banco Central do Brasil, SGS 433 e 29543.", ultimaSincronizacao: "2026-12-20T09:00:00Z",
  };
  it("usa os números, a fonte e a base legal do cálculo, sem acrescentar parcelas zeradas", () => {
    const p = montarParagrafoInicial(base);
    expect(p).toContain("R$ 10.000,00, devido desde 15/01/2024");
    expect(p).toContain("pelo índice IPCA (IBGE)");
    expect(p).toContain("juros de mora de R$ 251,12");
    expect(p).toContain("totaliza R$ 10.751,12");
    expect(p).toContain("Banco Central do Brasil, SGS 433 e 29543, sincronizados em 20/12/2026.");
    expect(p).toContain("A base legal de cada período consta da memória anexa.");
    expect(p).not.toContain("multa");
    expect(p).not.toContain("honorários");
    expect(p).not.toContain("—");
  });
  it("cita o índice realmente aplicado em cada período, não só o escolhido", () => {
    const criterios = agruparCriterios([
      { mes_ref: "2024-01", indice: "SELIC" }, { mes_ref: "2024-08", indice: "SELIC" },
      { mes_ref: "2024-08", indice: "IPCA" }, { mes_ref: "2026-11", indice: "IPCA" },
    ]);
    expect(criterios).toEqual([{ de: "2024-01", ate: "2024-08", indice: "SELIC" }, { de: "2024-08", ate: "2026-11", indice: "IPCA" }]);
    const p = montarParagrafoInicial({ ...base, criterios });
    expect(p).toContain("pelos índices aplicados em cada período (de 01/2024 a 08/2024, SELIC; de 08/2024 a 11/2026, IPCA)");
    expect(p).not.toContain("pelo índice IPCA (IBGE)");
  });
  it("não cita índice quando não houve correção", () => {
    const p = montarParagrafoInicial({ ...base, indiceRotulo: "", valorCorrigido: 10000 });
    expect(p).toContain("sem correção monetária");
    expect(p).not.toContain("pelo índice");
  });
});
