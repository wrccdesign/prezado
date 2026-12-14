import { describe, expect, it } from "vitest";
import { applyReviewedSpans, inspectDecisionText, protectDecisionRecord, requireLocallySafeText } from "../../supabase/functions/_shared/decision-privacy";
import { isPublishableDecision } from "../../supabase/functions/_shared/decision-visibility";

describe("proteção das decisões antes de publicação", () => {
  it.each(["CPF: 529.982.247-25", "CPF: 52998224725", "Documento 52998224725"])("remove CPF antes do envio: %s", (text) => {
    expect(requireLocallySafeText(text)).not.toMatch(/529/);
    expect(requireLocallySafeText(text)).toContain("[CPF removido]");
  });
  it("preserva CNJ, valor, lei e informação institucional", () => {
    const text = "Processo 0001234-56.2023.8.26.0001, art. 477 da CLT, R$ 1.500,00. Tribunal de Justiça, Rua da Justiça. Plano de saúde: negativa de cobertura.";
    expect(requireLocallySafeText(text)).toBe(text);
    expect(requireLocallySafeText("Valor de R$ 52998224725")).toBe("Valor de R$ 52998224725");
  });
  it.each(["O autor foi diagnosticado com diabetes.", "A autora é portadora de HIV.", "O CID A10 foi informado.", "Residente na Rua das Flores, 123, apartamento 4."])('deixa contexto pessoal pendente: %s', (text) => {
    expect(inspectDecisionText(text).pending).toBe(true);
    expect(() => requireLocallySafeText(text)).toThrow("aguarda revisão");
  });
  it("não toma tema genérico de saúde por diagnóstico individual", () => {
    expect(inspectDecisionText("A lei dispõe sobre doenças ocupacionais e direito à saúde. O hospital fica na Avenida Central.").pending).toBe(false);
  });
  it("protege também resumo, descrição, nomes e listas, sem alterar a fonte estrutural", () => {
    const record = protectDecisionRecord({ numero_processo: "00012345620238260001", ementa: "Ementa sem dados", resumo_ia: "CPF 52998224725", argumentos_principais: ["CPF: 529.982.247-25"], resultado_descricao: "A autora foi diagnosticada com câncer." });
    expect(record.numero_processo).toBe("00012345620238260001");
    expect(record.resumo_ia).not.toContain("529");
    expect(record.argumentos_principais[0]).toContain("[CPF removido]");
    expect(record.privacy_status).toBe("pending");
    expect(record.privacy_checked_at).toBeNull();
  });
  it("uma falha contextual não é liberada como revisão concluída", () => {
    expect(() => applyReviewedSpans("texto", { complete: false, spans: [] })).toThrow("inconclusiva");
    expect(() => applyReviewedSpans("art. 477", { complete: true, spans: [{ start: 0, end: 3, quote: "lei", kind: "health" }] })).toThrow("inválido");
  });
  it("só troca trechos exatos, preservando o restante do fundamento", () => {
    const text = "CPF 52998224725. Aplicação do art. 477 da CLT.";
    expect(applyReviewedSpans(text, { complete: true, spans: [{ start: 4, end: 15, quote: "52998224725", kind: "identifier" }] })).toBe("CPF [dado pessoal removido]. Aplicação do art. 477 da CLT.");
  });
  it("rejeita trechos sobrepostos e novas frases inventadas", () => {
    expect(() => applyReviewedSpans("123456", { complete: true, spans: [{ start: 0, end: 4, quote: "1234", kind: "identifier" }, { start: 2, end: 6, quote: "3456", kind: "health" }] })).toThrow();
  });
  it("um registro pendente ou sem checagem não serve ao Chat ou à Petição", () => {
    const decision = { numero_processo: "0001234-56.2023.8.26.0001", ementa: "a".repeat(60) };
    expect(isPublishableDecision(decision)).toBe(false);
    expect(isPublishableDecision({ ...decision, privacy_status: "pending" })).toBe(false);
    expect(isPublishableDecision({ ...decision, privacy_status: "local_checked" })).toBe(true);
  });
});