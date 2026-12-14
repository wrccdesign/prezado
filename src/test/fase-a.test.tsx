import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null, loading: false, signUp: vi.fn(), signIn: vi.fn(), signInWithGoogle: vi.fn(), resetPassword: vi.fn() }),
}));

import Auth from "@/pages/Auth";

// jsdom não traz ResizeObserver, usado pelos controles do formulário de cadastro.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;

const abrir = (url: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[url]}><Auth /></MemoryRouter></HelmetProvider>);

describe("cadastro", () => {
  it("abre direto no cadastro com mode=signup", () => {
    abrir("/auth?mode=signup");
    expect(screen.getByRole("button", { name: "Criar conta" })).toBeInTheDocument();
  });
  it("abre em entrar sem o parâmetro", () => {
    abrir("/auth");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });
});

describe("regras da marca", () => {
  it("não usa caixa alta nem espaçamento aberto fora dos atalhos de teclado", () => {
    const achados: string[] = [];
    const varrer = (dir: string) => {
      for (const nome of readdirSync(dir)) {
        const caminho = join(dir, nome);
        if (statSync(caminho).isDirectory()) {
          if (!caminho.endsWith("components/ui") && !caminho.endsWith("src/test")) varrer(caminho);
        } else if (/\.(tsx|ts|css)$/.test(nome) && /\b(uppercase|tracking-wide|tracking-wider|tracking-widest)\b/.test(readFileSync(caminho, "utf8"))) achados.push(caminho);
      }
    };
    varrer("src");
    expect(achados).toEqual([]);
  });
});
