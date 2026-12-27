import { describe, expect, it } from "vitest";
import {
  montarParagrafoCustas,
  montarParagrafoPensao,
  montarParagrafoPrazo,
  montarParagrafoRescisao,
} from "@/lib/paragrafosCalculadoras";

describe("parágrafos das calculadoras", () => {
  it("rescisão descreve verbas, datas e FGTS separado, sem reconhecer direito", () => {
    const texto = montarParagrafoRescisao({
      tipo: "dispensa sem justa causa",
      admissao: "2025-01-10",
      demissao: "2026-10-01",
      resultado: {
        verbas: [{ label: "Saldo de salário", valor: 100, formula: "salário / 30 x 1" }],
        fgts: [{ label: "Multa de 40% do FGTS", valor: 40, formula: "40% x saldo" }],
        totalBruto: 100,
        totalFgts: 40,
      },
      fonte: "Lei 12.506/2011 e arts. 484-A e 487, § 1º, da CLT",
    });
    expect(texto).toContain("admissão em 10/01/2025 e saída em 01/10/2026");
    expect(texto).toContain("Saldo de salário: R$ 100,00");
    expect(texto).toContain("totalizando R$ 100,00 brutos");
    expect(texto).toContain("FGTS somam R$ 40,00 e ficam fora do total");
    expect(texto).toContain("sem desconto de INSS e IRRF");
    expect(texto).not.toContain("—");
  });

  it("pensão apresenta faixa e valor sugerido como referência", () => {
    const texto = montarParagrafoPensao({
      renda: 4000,
      filhos: 2,
      resultado: { minimo: 1000, sugerido: 1200, maximo: 1400, porFilhoSug: 600, percentualMin: 25, percentualSug: 30, percentualMax: 35 },
      fonte: "art. 1.694 do Código Civil",
    });
    expect(texto).toContain("renda líquida informada de R$ 4.000,00 e 2 filhos");
    expect(texto).toContain("de R$ 1.000,00 (25,0% da renda) a R$ 1.400,00 (35,0% da renda)");
    expect(texto).toContain("valor sugerido de R$ 1.200,00 (30,0% da renda), equivalente a R$ 600,00 por filho");
    expect(texto).toContain("Não há percentual fixado em lei");
    expect(texto).toContain("art. 1.694 do Código Civil");
  });

  it("custas separa componentes e remete a emissão ao tribunal", () => {
    const texto = montarParagrafoCustas({
      tribunal: "TJSP",
      ato: "Apelação cível",
      dataAto: "2026-12-01",
      dataRecolhimento: "2026-12-02",
      valorBase: 10000,
      valorDevido: 250,
      componentes: [{ rotulo: "Taxa judiciária", valor: 250, tipo_guia: "TJSP", codigo_receita: "123" }],
      isento: false,
      motivoIsencao: null,
      fonte: "Lei 11.608/2003",
    });
    expect(texto).toContain("Para Apelação cível, no TJSP");
    expect(texto).toContain("base de cálculo informada é R$ 10.000,00");
    expect(texto).toContain("Taxa judiciária: R$ 250,00 (guia TJSP, código 123)");
    expect(texto).toContain("Lei 11.608/2003");
    expect(texto).toContain("portal oficial do tribunal");
  });

  it("prazo informa vencimento e dias excluídos sem certificar tempestividade", () => {
    const texto = montarParagrafoPrazo({
      entradas: { tipoPrazo: "Contestação", dias: 15, processo: "eletrônico", uf: "SP" },
      resultado: {
        data_referencia: "2026-12-01",
        tipo_data: "disponibilizacao",
        data_publicacao: "2026-12-02",
        data_inicio_contagem: "2026-12-03",
        data_vencimento: "2026-12-23",
        materia: "civel",
        contagem: "uteis",
        dias_excluidos: [{ data: "2026-12-05", motivo: "Final de semana" }],
        base_legal: ["CPC, art. 224"],
      },
    });
    expect(texto).toContain("prazo de Contestação, de 15 dias úteis");
    expect(texto).toContain("início da contagem em 03/12/2026 e vencimento em 23/12/2026");
    expect(texto).toContain("Foi excluído 1 dia da contagem");
    expect(texto).toContain("CPC, art. 224");
    expect(texto).toContain("não é certidão de tempestividade");
  });
});
