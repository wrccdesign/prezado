import { describe, it, expect } from "vitest";
import { formatarCitacao, inserirCitacao } from "@/lib/citacao";

describe("citação na minuta", () => {
  it("formata o trecho entre aspas com a origem", () => {
    expect(formatarCitacao("  o réu  não juntou\nprova ", "Sentença analisada")).toBe('Conforme consta da sentença analisada:\n\n"o réu não juntou prova"');
  });
  it("insere no cursor sem apagar o texto ao redor", () => {
    const r = inserirCitacao("DOS FATOS\nTexto.", "CIT", 10);
    expect(r.texto).toBe("DOS FATOS\n\nCIT\n\nTexto.");
  });
  it("sem cursor, insere no fim", () => {
    expect(inserirCitacao("Minuta.", "CIT").texto).toBe("Minuta.\n\nCIT\n");
  });
});
