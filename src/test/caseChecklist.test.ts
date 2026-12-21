import { describe, it, expect } from "vitest";
import { checklistItems, checklistIdentity, checklistWarning, openChecklistItems } from "@/lib/caseChecklist";
describe("conferência declarada do caso", () => {
 it("usa apenas recomendações existentes, sem inventar documentos", () => { expect(checklistItems([" Conferir contrato ", "Conferir contrato", "", null])).toEqual(["Conferir contrato"]); expect(checklistItems(undefined)).toEqual([]); });
 it("avisa com ponto aberto e deixa de avisar após marcar todos", () => { expect(checklistWarning(["Conferir contrato"], [])).toContain("1 ponto aberto"); expect(checklistWarning(["Conferir contrato"], ["Conferir contrato"])).toBeNull(); });
 it("desmarcar reabre o ponto e uma marca antiga não resolve um novo", () => { expect(openChecklistItems(["Conferir recibo"], ["Conferir contrato"])).toEqual(["Conferir recibo"]); expect(openChecklistItems(["Conferir contrato"], [])).toHaveLength(1); });
 it("não mistura dois casos com o mesmo resultado", () => { expect(checklistIdentity("Diagnóstico", { result: { a: 1 }, source: "caso A" })).not.toBe(checklistIdentity("Diagnóstico", { result: { a: 1 }, source: "caso B" })); });
 it("vincula marcações à versão e origem, não à ordem das chaves JSON", () => { expect(checklistIdentity("Diagnóstico", { a: 1, b: 2 })).toBe(checklistIdentity("Diagnóstico", { b: 2, a: 1 })); expect(checklistIdentity("Diagnóstico", { a: 1 })).not.toBe(checklistIdentity("Diagnóstico", { a: 2 })); expect(checklistIdentity("Diagnóstico", {})).not.toBe(checklistIdentity("Análise de documentos", {})); });
});
