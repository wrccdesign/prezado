import { describe, expect, it } from "vitest";
import { calcularHorasExtras } from "@/lib/salarioHora";
import { blocoTransicaoJornada, etapaJornada } from "../../supabase/functions/_shared/jornada";

const base = { salario: 3000, horas: 20, adicional: 50 };

describe("divisor do salário-hora na transição da EC 141/2026", () => {
  it("mantém o divisor 220 para horas trabalhadas até 15/12/2026", () => {
    const r = calcularHorasExtras({ ...base, data: "2026-12-15" });
    expect(r.divisor).toBe(220);
    expect(r.total).toBe(409.09);
  });
  it("usa o divisor 210 a partir de 16/12/2026", () => {
    const r = calcularHorasExtras({ ...base, data: "2026-12-16" });
    expect(r.divisor).toBe(210);
    expect(r.etapa.horasSemanais).toBe(42);
    expect(r.total).toBe(428.57);
    expect(calcularHorasExtras({ ...base, data: "2027-12-15" }).divisor).toBe(210);
  });
  it("usa o divisor 200 a partir de 16/12/2027", () => {
    const r = calcularHorasExtras({ ...base, data: "2027-12-16" });
    expect(r.divisor).toBe(200);
    expect(r.etapa.horasSemanais).toBe(40);
    expect(r.total).toBe(450);
  });
  it("prevalece o divisor menor de norma coletiva ou contrato", () => {
    const r = calcularHorasExtras({ ...base, data: "2026-12-16", divisorInformado: 180 });
    expect(r.divisor).toBe(180);
    expect(r.divisorInformadoAplicado).toBe(true);
    expect(r.total).toBe(500);
  });
  it("descarta divisor informado maior que o da regra geral", () => {
    const r = calcularHorasExtras({ ...base, data: "2026-12-16", divisorInformado: 220 });
    expect(r.divisor).toBe(210);
    expect(r.divisorInformadoIgnorado).toBe(true);
  });
  it("recusa adicional abaixo de 50% e data ausente", () => {
    expect(() => calcularHorasExtras({ ...base, adicional: 40, data: "2026-12-16" })).toThrow(/50%/);
    expect(() => etapaJornada("")).toThrow();
  });
});

describe("nota de transição para a IA", () => {
  it("entra só quando a consulta trata de jornada, divisor ou repouso", () => {
    expect(blocoTransicaoJornada("Qual o prazo da contestação no CPC?")).toBe("");
    for (const q of ["Como calcular hora extra em 2027?", "A jornada ainda é de 44 horas?", "divisor 220", "escala 6x1", "repouso semanal remunerado", "EC 141"]) {
      expect(blocoTransicaoJornada(q)).toContain("42 horas");
    }
  });
  it("traz as três etapas, os divisores e não trata as 8h24 como definitivas", () => {
    const b = blocoTransicaoJornada("jornada de trabalho");
    for (const t of ["15/12/2026", "16/12/2026", "16/12/2027", "210", "200", "220", "2 dias", "planalto.gov.br"]) expect(b).toContain(t);
    expect(b).toContain("não apresente essa regra como definitiva");
  });
});
