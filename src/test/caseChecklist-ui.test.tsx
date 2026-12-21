import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CaseChecklist, type ChecklistView } from "@/components/CaseChecklist";
const base: ChecklistView = { items: ["Conferir contrato"], checked: [], loading: false, saving: false, error: null, signedIn: true, toggle: vi.fn(), retry: vi.fn() };
describe("marcações declaradas", () => {
 it("encaminha marcar e desmarcar sem certificar a análise", () => {
  const toggle = vi.fn(); const view = render(<CaseChecklist checklist={{ ...base, toggle }} />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Conferir contrato" })); expect(toggle).toHaveBeenCalledWith("Conferir contrato");
  view.rerender(<CaseChecklist checklist={{ ...base, toggle, checked: ["Conferir contrato"] }} />); expect(screen.getByRole("checkbox")).toBeChecked();
  fireEvent.click(screen.getByRole("checkbox")); expect(toggle).toHaveBeenCalledTimes(2);
 });
 it("impede marcação durante uma falha de persistência", () => { render(<CaseChecklist checklist={{ ...base, error: new Error("teste") }} />); expect(screen.getByRole("checkbox")).toBeDisabled(); expect(screen.getByRole("alert")).toHaveTextContent("Nenhum ponto foi dado como conferido"); });
 it("não declara caso completo na ausência de recomendações", () => { render(<CaseChecklist checklist={{ ...base, items: [] }} />); expect(screen.getByText("Nenhum ponto foi sugerido neste resultado. Isso não significa que o caso esteja completo.")).toBeVisible(); });
});
