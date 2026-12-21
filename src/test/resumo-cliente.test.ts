import { describe, expect, it } from "vitest";
import { avisosResumo, textoComunicado, type ResumoBlocos } from "@/lib/resumoCliente";

const ANDAMENTO = "18/12/2026 Conclusos para decisão interlocutória. Prazo de 15 dias para manifestação da parte contrária.";
const base: ResumoBlocos = {
  o_que_aconteceu: "O processo foi encaminhado ao juiz em 18/12/2026.",
  o_que_significa: "O juiz vai analisar o pedido que protocolamos.",
  proximos_passos: "A outra parte tem 15 dias para se manifestar. Avisamos quando houver novidade.",
};

describe("resumo para o cliente", () => {
  it("não avisa quando datas e prazos estão no andamento e não há promessa", () => {
    expect(avisosResumo(base, ANDAMENTO)).toEqual([]);
  });

  it("avisa expressão que promete resultado, inclusive em texto editado", () => {
    const avisos = avisosResumo({ ...base, o_que_significa: "Com certeza vamos ganhar a causa." }, ANDAMENTO);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain("promessa de resultado");
  });

  it("avisa data e prazo que não aparecem no andamento colado", () => {
    const avisos = avisosResumo({ ...base, proximos_passos: "A decisão sai em 10/01/2027, em até 30 dias úteis." }, ANDAMENTO);
    expect(avisos.some((a) => a.includes("10/01/2027"))).toBe(true);
    expect(avisos.some((a) => a.includes("30 dias uteis"))).toBe(true);
  });

  it("monta o texto com saudação, processo, três blocos e assinatura; negrito só no WhatsApp", () => {
    const d = { cliente: "Maria", processo: "1024580-45.2026.8.26.0100", blocos: base, assinatura: ["Ana Lima", "OAB/SP nº 123456"] };
    const simples = textoComunicado(d);
    expect(simples.startsWith("Olá, Maria.\n\nSegue uma atualização do processo nº 1024580-45.2026.8.26.0100.")).toBe(true);
    expect(simples).toContain("O que significa para você\nO juiz vai analisar");
    expect(simples.endsWith("Ana Lima\nOAB/SP nº 123456")).toBe(true);
    expect(simples).not.toContain("*");
    expect(textoComunicado(d, true)).toContain("*Próximos passos*");
    expect(textoComunicado({ blocos: base })).toContain("Olá.\n\nSegue uma atualização do seu processo.");
  });
});
