import { describe, it, expect } from "vitest";
import { avisoPecaIncompativel } from "@/lib/contestacao";

describe("avisoPecaIncompativel", () => {
  it("apelação contra sentença não avisa", () => {
    expect(avisoPecaIncompativel({ tipo_documento: "sentenca" }, "", "Apelação")).toBeNull();
  });
  it("apelação contra petição inicial avisa e sugere contestação", () => {
    expect(avisoPecaIncompativel({ tipo_documento: "peticao_inicial" }, "", "Apelação")).toMatch(/contestação/);
  });
  it("apelação contra decisão interlocutória sugere agravo", () => {
    expect(avisoPecaIncompativel({ tipo_documento: "decisao_interlocutoria" }, "", "Apelação")).toMatch(/agravo de instrumento/);
  });
  it("contestação contra petição inicial não avisa", () => {
    expect(avisoPecaIncompativel({ tipo_documento: "peticao_inicial" }, "", "Contestação")).toBeNull();
  });
  it("contestação contra sentença avisa e sugere apelação", () => {
    expect(avisoPecaIncompativel({ tipo_documento: "sentenca" }, "", "Contestação")).toMatch(/apelação/);
  });
  it("análise antiga sem tipo usa o texto: sentença", () => {
    expect(avisoPecaIncompativel({}, "Ante o exposto, JULGO IMPROCEDENTE o pedido.", "Contestação")).toMatch(/sentença/);
    expect(avisoPecaIncompativel({}, "Ante o exposto, JULGO IMPROCEDENTE o pedido.", "Apelação")).toBeNull();
  });
  it("análise antiga sem sinais claros não bloqueia", () => {
    expect(avisoPecaIncompativel({}, "texto qualquer", "Apelação")).toBeNull();
  });
});
