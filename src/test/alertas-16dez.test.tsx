import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CurrencyInput, textoParaCentavos } from "@/components/calculators/shared/CurrencyInput";
import { TIPO_POR_SITUACAO } from "@/pages/calculators/RescisaoSituacaoLanding";
import { consultaRelacionada } from "../../supabase/functions/search-jurisprudencia/termos";

describe("campo de valor em reais", () => {
  it("lê 50000 como cinquenta mil reais, não como 500,00", () => {
    expect(textoParaCentavos("50000")).toBe("5000000");
  });

  it("só considera centavos quando há vírgula", () => {
    expect(textoParaCentavos("1.500,50")).toBe("150050");
    expect(textoParaCentavos("10.000")).toBe("1000000");
  });

  it("avisa o valor digitado e formata ao sair do campo", () => {
    const onChange = vi.fn();
    const { rerender } = render(<CurrencyInput aria-label="Valor" value="" onChange={onChange} />);
    const campo = screen.getByLabelText("Valor") as HTMLInputElement;
    fireEvent.focus(campo);
    fireEvent.change(campo, { target: { value: "50000" } });
    expect(onChange).toHaveBeenLastCalledWith("5000000");
    expect(campo.value).toBe("50000");
    rerender(<CurrencyInput aria-label="Valor" value="5000000" onChange={onChange} />);
    fireEvent.blur(campo);
    expect(campo.value).toBe("50.000,00");
  });
});

describe("página de situação da rescisão", () => {
  it("abre cada situação com o seu próprio tipo", () => {
    expect(TIPO_POR_SITUACAO["justa-causa"]).toBe("com_justa_causa");
    expect(TIPO_POR_SITUACAO["pedido-de-demissao"]).toBe("pedido_demissao");
    expect(TIPO_POR_SITUACAO["acordo-484a"]).toBe("acordo_mutuo");
    expect(TIPO_POR_SITUACAO["demissao-sem-justa-causa"]).toBe("sem_justa_causa");
  });
});

describe("busca relacionada de jurisprudência", () => {
  it("amplia para singular e plural, sem palavras de ligação", () => {
    expect(consultaRelacionada("hora extra")).toBe("hora OR horas OR extra OR extras");
    expect(consultaRelacionada("plano de saúde")).toBe("plano OR planos OR saúde OR saúdes");
  });

  it("não amplia quando não sobra termo útil", () => {
    expect(consultaRelacionada("de a o")).toBeNull();
  });
});
