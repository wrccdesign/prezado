import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HomeTestimonials } from "@/components/landing/HomeTestimonials";
import type { Testimonial } from "@/lib/testimonials";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
beforeAll(() => { vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} }); });
const rows: Testimonial[] = [0, 1, 2].map(i => ({ id: String(i), name: `Pessoa ${i}`, role: "Função", company: "", quote: `Relato de teste ${i}`, photo_path: null, position: i, published: true, consent_confirmed: true }));
function show(items: Testimonial[]) { return render(<QueryClientProvider client={new QueryClient()}><HomeTestimonials items={items} /></QueryClientProvider>); }
describe("navegação manual dos depoimentos", () => {
  it("respeita os limites e permite seleção direta", () => {
    show(rows);
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    expect(screen.getByRole("group", { name: "2 de 3" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Mostrar depoimento 3 de 3" }));
    expect(screen.getByRole("button", { name: "Próximo" })).toBeDisabled();
  });
  it("permite teclado e mantém índice válido quando a lista diminui", () => {
    const view = show(rows);
    const group = screen.getByRole("group", { name: "Depoimentos, use as teclas esquerda e direita para navegar" });
    fireEvent.keyDown(group, { key: "End" });
    expect(screen.getByRole("group", { name: "3 de 3" })).toBeVisible();
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(screen.getByRole("group", { name: "2 de 3" })).toBeVisible();
    view.rerender(<QueryClientProvider client={new QueryClient()}><HomeTestimonials items={rows.slice(0, 1)} /></QueryClientProvider>);
    expect(screen.getByRole("group", { name: "1 de 1" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Próximo" })).not.toBeInTheDocument();
  });
  it("não ocupa espaço sem relatos", () => { const { container } = show([]); expect(container).toBeEmptyDOMElement(); });
});
