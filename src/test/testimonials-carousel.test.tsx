import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HomeTestimonials } from "@/components/landing/HomeTestimonials";
import type { Testimonial } from "@/lib/testimonials";

const state = vi.hoisted(() => ({ env: "sandbox", saved: [] as unknown[] }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/lib/payment-env", () => ({ getPaymentEnvironmentSafe: () => state.env }));
vi.mock("@/lib/testimonials", async original => ({ ...(await original<typeof import("@/lib/testimonials")>()), loadHomeTestimonials: async () => state.saved }));
beforeAll(() => { vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} }); });
beforeEach(() => { state.env = "sandbox"; state.saved = []; });

const rows: Testimonial[] = [0, 1, 2].map(i => ({ id: String(i), name: `Pessoa ${i}`, role: "Função", company: "", quote: `Relato de teste ${i}`, photo_path: null, position: i, published: true, consent_confirmed: true }));
const wrap = (items?: Testimonial[]) => <QueryClientProvider client={new QueryClient()}><HomeTestimonials items={items} /></QueryClientProvider>;
const current = (n: number, total = 3) => expect(screen.getByRole("button", { name: `Mostrar depoimento ${n} de ${total}` })).toHaveAttribute("aria-current", "true");

describe("navegação manual dos depoimentos", () => {
  it("respeita os limites nas setas e permite seleção direta", async () => {
    render(wrap(rows));
    expect(await screen.findByRole("button", { name: "Anterior" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    current(2);
    fireEvent.click(screen.getByRole("button", { name: "Mostrar depoimento 3 de 3" }));
    expect(screen.getByRole("button", { name: "Próximo" })).toBeDisabled();
  });
  it("navega por setas do teclado, Home e End sem passar das pontas", async () => {
    render(wrap(rows));
    const stage = await screen.findByRole("group", { name: /^Depoimentos, use as teclas/ });
    fireEvent.keyDown(stage, { key: "End" }); current(3);
    fireEvent.keyDown(stage, { key: "ArrowRight" }); current(3);
    fireEvent.keyDown(stage, { key: "ArrowLeft" }); current(2);
    fireEvent.keyDown(stage, { key: "Home" }); current(1);
    fireEvent.keyDown(stage, { key: "ArrowLeft" }); current(1);
  });
  it("mantém índice válido quando a lista diminui", async () => {
    const view = render(wrap(rows));
    fireEvent.keyDown(await screen.findByRole("group", { name: /^Depoimentos, use as teclas/ }), { key: "End" });
    view.rerender(wrap(rows.slice(0, 1)));
    expect(screen.getByRole("group", { name: "1 de 1" })).toHaveAttribute("aria-hidden", "false");
    expect(screen.queryByRole("button", { name: "Próximo" })).not.toBeInTheDocument();
  });
});

describe("conteúdo sem relatos reais", () => {
  it("não ocupa espaço no site publicado", async () => {
    state.env = "live";
    const client = new QueryClient();
    const { container } = render(<QueryClientProvider client={client}><HomeTestimonials /></QueryClientProvider>);
    await waitFor(() => expect(client.getQueryState(["home-testimonials"])?.status).toBe("success"));
    expect(container).toBeEmptyDOMElement();
  });
  it("mostra apenas o exemplo de layout na prévia, sem pessoa inventada", async () => {
    render(wrap());
    expect(await screen.findByRole("group", { name: "1 de 4" })).toHaveTextContent("Espaço reservado para um relato autorizado.");
    expect(screen.getAllByText("Exemplo de layout", { exact: true })).toHaveLength(4);
  });
  it("troca o exemplo pelos relatos reais quando existem", async () => {
    state.saved = rows;
    render(wrap());
    expect(await screen.findByRole("group", { name: "1 de 3" })).toHaveTextContent("Relato de teste 0");
    expect(screen.queryByText("Exemplo de layout")).not.toBeInTheDocument();
  });
  it("não ocupa espaço quando a lista é passada vazia", () => { const { container } = render(wrap([])); expect(container).toBeEmptyDOMElement(); });
});
