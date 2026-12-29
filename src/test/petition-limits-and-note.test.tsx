import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { invoke, toastMock } = vi.hoisted(() => ({ invoke: vi.fn(), toastMock: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastMock }) }));
vi.mock("@/hooks/useSubscription", () => ({ useSubscription: () => ({ isPro: false, isEscritorio: false }) }));
vi.mock("@/hooks/useIsAdmin", () => ({ useIsAdmin: () => ({ isAdmin: false }) }));
vi.mock("@/hooks/useUsage", () => ({ notifyUsageConsumed: vi.fn() }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" }, session: { access_token: "t" } }) }));
vi.mock("@/contexts/UserProfileContext", () => ({ useUserProfile: () => ({ profileData: null, isLawyer: false }) }));
vi.mock("@/components/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("@/components/AppFooter", () => ({ AppFooter: () => null }));
vi.mock("@/components/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/LegalDisclaimer", () => ({ LegalDisclaimer: () => null }));
vi.mock("@/components/petition/LegislationPanel", () => ({ LegislationPanel: () => null }));
vi.mock("@/components/petition/SourcePanel", () => ({ SourcePanel: () => <div>Painel fonte</div> }));

import Petition from "@/pages/Petition";
import { PeticaoStepperFlow } from "@/components/petition/PeticaoStepperFlow";
import { PetitionResult } from "@/components/PetitionResult";

function fnError(status: number, body: Record<string, unknown>) {
  return {
    message: "Edge Function returned a non-2xx status code",
    context: new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }),
  };
}

afterEach(cleanup);
beforeEach(() => {
  invoke.mockReset();
  toastMock.mockReset();
});

describe("Avisos de limite na Petição", () => {
  const contestacaoState = {
    contestacao: { peca: "Contestação", inicial: "Texto da inicial", analise: "Pontos da análise" },
  };

  it("modo direto: cota mensal esgotada mostra Ver planos", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: fnError(429, { error: "Você usou suas 2 petições deste mês.", limit_reached: true }),
    });
    render(<MemoryRouter initialEntries={[{ pathname: "/peticao", state: contestacaoState }]}><Petition /></MemoryRouter>);
    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    const call = toastMock.mock.calls[0]?.[0];
    expect(call.title).toBe("Limite mensal atingido");
    expect(call.description).toContain("2 petições deste mês");
    expect(call.action).toBeDefined();
    expect(call.action.props.children).toBe("Ver planos");
  });

  it("modo direto: pausa temporária orienta a aguardar e não mostra Ver planos", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: fnError(429, { error: "Muitas requisições em pouco tempo. Aguarde alguns minutos.", burst_limit: true }),
    });
    render(<MemoryRouter initialEntries={[{ pathname: "/peticao", state: contestacaoState }]}><Petition /></MemoryRouter>);
    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    const call = toastMock.mock.calls[0]?.[0];
    expect(call.title).toBe("Pausa temporária");
    expect(call.description).toContain("Aguarde");
    expect(call.action).toBeUndefined();
  });

  it("modo direto: erro comum com a palavra limite não mostra Ver planos", async () => {
    invoke.mockResolvedValue({ data: { error: "O texto excede o limite de caracteres." }, error: null });
    render(<MemoryRouter initialEntries={[{ pathname: "/peticao", state: contestacaoState }]}><Petition /></MemoryRouter>);
    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    const call = toastMock.mock.calls[0]?.[0];
    expect(call.title).toBe("Erro ao gerar petição");
    expect(call.action).toBeUndefined();
  });

  it("revisar antes de gerar: etapa intermediária em pausa temporária não mostra Ver planos", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: fnError(429, { error: "Muitas requisições em pouco tempo. Aguarde alguns minutos.", burst_limit: true }),
    });
    render(
      <MemoryRouter>
        <PeticaoStepperFlow
          tipoAcaoOptions={["Ação de cobrança"]}
          varaJuizoOptions={["Cível"]}
          initial={{ tipoAcao: "Ação de cobrança", fatos: "Fatos do caso", pedidos: "Pedido principal" }}
        />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Continuar para o enquadramento/i }));
    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    const call = toastMock.mock.calls[0]?.[0];
    expect(call.title).toBe("Pausa temporária");
    expect(call.description).toContain("Aguarde");
    expect(call.action).toBeUndefined();
  });

  it("revisar antes de gerar: cota mensal esgotada mostra Ver planos", async () => {
    invoke.mockResolvedValue({
      data: null,
      error: fnError(429, { error: "Você usou suas 2 petições deste mês.", limit_reached: true }),
    });
    render(
      <MemoryRouter>
        <PeticaoStepperFlow
          tipoAcaoOptions={["Ação de cobrança"]}
          varaJuizoOptions={["Cível"]}
          initial={{ tipoAcao: "Ação de cobrança", fatos: "Fatos do caso", pedidos: "Pedido principal" }}
        />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Continuar para o enquadramento/i }));
    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    const call = toastMock.mock.calls[0]?.[0];
    expect(call.title).toBe("Limite mensal atingido");
    expect(call.action).toBeDefined();
    expect(call.action.props.children).toBe("Ver planos");
  });
});

describe("Nota de transparência na tela dividida da Petição", () => {
  it("mantém a escolha sincronizada entre desktop e celular e após trocar de aba", async () => {
    invoke.mockResolvedValue({ data: { generated_text: "MINUTA DE TESTE" }, error: null });
    const state = { contestacao: { peca: "Contestação", inicial: "Inicial", analise: "Análise" } };
    render(<MemoryRouter initialEntries={[{ pathname: "/peticao", state }]}><Petition /></MemoryRouter>);

    const checkboxes = await screen.findAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();

    fireEvent.click(checkboxes[1]);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();

    // Troca de aba no celular (desmonta a instância móvel de PetitionResult) e volta
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Documento analisado" }));
    fireEvent.click(screen.getByRole("tab", { name: "Documento analisado" }));
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Minuta gerada" }));
    fireEvent.click(screen.getByRole("tab", { name: "Minuta gerada" }));

    const afterTabs = screen.getAllByRole("checkbox");
    expect(afterTabs).toHaveLength(2);
    expect(afterTabs[0]).toBeChecked();
    expect(afterTabs[1]).toBeChecked();
  });

  it("funciona com estado local quando PetitionResult é usado isoladamente", () => {
    render(
      <MemoryRouter>
        <PetitionResult text="MINUTA AVULSA" petitionType="Ação de cobrança" onNewPetition={vi.fn()} />
      </MemoryRouter>,
    );
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });
});