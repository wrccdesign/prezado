import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("@/components/AppFooter", () => ({ AppFooter: () => null }));
vi.mock("@/components/SEO", () => ({ SEO: () => null }));
vi.mock("@/lib/stjAcordaosApi", () => ({ abrirAcordaoStj: vi.fn(), buscarAcordaosStj: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { ConsultarNoStj } from "@/pages/JurisprudenciaStj";
import { type StjAcordao } from "@/lib/stjAcordaos";

const acordao: StjAcordao = {
  id: "teste", numero_registro: "202604242249", numero_processo: "1134368",
  sigla_classe: "AgRg no HC", nome_orgao_julgador: "SEXTA TURMA", ministro_relator: null,
  data_decisao: null, data_publicacao: null, ementa: "EMENTA LITERAL.",
  tese_juridica: null, tema: null, fonte_url: "https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-sexta-turma",
};

beforeEach(() => { vi.spyOn(window, "open").mockImplementation(() => null); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("Consultar no STJ", () => {
  it("só abre a busca depois que a cópia foi concluída", async () => {
    let concluir!: () => void;
    const writeText = vi.fn(() => new Promise<void>(resolve => { concluir = resolve; }));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<ConsultarNoStj acordao={acordao} />);
    fireEvent.click(screen.getByRole("button", { name: "Consultar no STJ" }));
    expect(writeText).toHaveBeenCalledWith("AgRg no HC 1134368");
    expect(window.open).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toBeDisabled();
    await act(async () => concluir());
    expect(window.open).toHaveBeenCalledExactlyOnceWith("https://scon.stj.jus.br/SCON/", "_blank", "noopener,noreferrer");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it.each(["rejeitada", "indisponível"])("cópia %s mostra texto selecionável sem abrir a aba", async motivo => {
    vi.stubGlobal("navigator", motivo === "rejeitada"
      ? { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("Sem permissão")) } }
      : {});
    render(<ConsultarNoStj acordao={acordao} />);
    fireEvent.click(screen.getByRole("button", { name: "Consultar no STJ" }));
    const campo = await screen.findByRole("textbox", { name: "Copie e cole na busca do STJ" });
    expect(campo).toHaveValue("AgRg no HC 1134368");
    expect(campo).toHaveAttribute("readonly");
    fireEvent.focus(campo);
    expect((campo as HTMLInputElement).selectionStart).toBe(0);
    expect((campo as HTMLInputElement).selectionEnd).toBe("AgRg no HC 1134368".length);
    await waitFor(() => expect(screen.getByRole("button")).toBeEnabled());
    expect(window.open).not.toHaveBeenCalled();
  });
});