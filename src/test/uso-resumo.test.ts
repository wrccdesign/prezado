import { describe, expect, it } from "vitest";
import { USO_ACOES, inicioDoMesSaoPaulo, montarUsoResumo, usoVazio } from "@/lib/usoResumo";

describe("resumo de uso da conta", () => {
  it("o mês vira à meia-noite de Brasília, não à meia-noite UTC", () => {
    expect(inicioDoMesSaoPaulo(new Date("2026-12-01T02:59:00Z")).toISOString()).toBe("2026-11-01T03:00:00.000Z");
    expect(inicioDoMesSaoPaulo(new Date("2026-12-01T03:00:00Z")).toISOString()).toBe("2026-12-01T03:00:00.000Z");
    expect(inicioDoMesSaoPaulo(new Date("2026-12-18T13:00:00Z")).toISOString()).toBe("2026-12-01T03:00:00.000Z");
  });
  it("mostra só ações registradas, sem refinamentos, prévias ou chaves internas", () => {
    const acoes = USO_ACOES.map(a => a.action);
    expect(acoes).toEqual(["peticao", "analise", "diagnostico", "search", "chat", "calculo"]);
    for (const a of acoes) expect(a).not.toMatch(/_refino|_preview|_free/);
  });
  it("usa as contagens recebidas e zero quando não há registro, sem estimar", () => {
    const linhas = montarUsoResumo({ peticao: 8 }, { peticao: 24, peticao_preview: 3, calculo: 14 });
    expect(linhas.find(l => l.action === "peticao")).toMatchObject({ mes: 8, total: 24 });
    expect(linhas.find(l => l.action === "calculo")).toMatchObject({ mes: 0, total: 14 });
    expect(linhas.find(l => l.action === "chat")).toMatchObject({ mes: 0, total: 0 });
    expect(usoVazio(linhas)).toBe(false);
    expect(usoVazio(montarUsoResumo({}, {}))).toBe(true);
  });
});
