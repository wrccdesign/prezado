import { beforeEach, describe, expect, it, vi } from "vitest";

const { invoke, rpc } = vi.hoisted(() => ({ invoke: vi.fn(), rpc: vi.fn() }));
vi.mock("@/lib/mcp/supabase", () => ({
  supabaseForUser: () => ({ functions: { invoke }, rpc }),
}));

import mcpServer from "@/lib/mcp/index";

const toolNames = mcpServer.tools.map((tool) => tool.name);
const auth = mcpServer.auth as { requireOAuthClientClaim?: boolean; issuer?: string } | undefined;

describe("Servidor MCP do Honorífico", () => {
  it("expõe apenas as três ferramentas de leitura do acervo", () => {
    expect(toolNames).toEqual(["buscar_jurisprudencia", "ver_decisao", "buscar_sumulas"]);
  });

  it("não expõe o histórico da conta", () => {
    expect(toolNames.filter((name) => name.includes("historico"))).toEqual([]);
  });

  it("exige o clam de cliente OAuth no token", () => {
    expect(auth?.requireOAuthClientClaim).toBe(true);
  });

  it("valida o token contra o emissor direto da autenticação", () => {
    expect(auth?.issuer?.endsWith("/auth/v1")).toBe(true);
  });
});

describe("Cota mensal nas buscas do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  const chamar = (nome: string) => {
    const tool = mcpServer.tools.find((t) => t.name === nome) as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<{ isError?: boolean; content: { text: string }[] }>;
    };
    return tool.handler({ consulta: "dano moral", limite: 10 }, ctx);
  };

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
    rpc.mockResolvedValue({ data: [], error: null });
  });

  it.each(["buscar_jurisprudencia", "buscar_sumulas"])("%s debita uma busca antes de pesquisar", async (nome) => {
    invoke.mockResolvedValue({ data: { ok: true }, error: null });
    const r = await chamar(nome);
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][0]).toBe("consumir-busca");
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(r.isError).toBeFalsy();
  });

  it.each(["buscar_jurisprudencia", "buscar_sumulas"])("%s não pesquisa com a cota do mês esgotada", async (nome) => {
    const context = new Response(JSON.stringify({ error: "Você usou suas 20 buscas deste mês" }), { status: 429 });
    invoke.mockResolvedValue({ data: null, error: { context } });
    const r = await chamar(nome);
    expect(rpc).not.toHaveBeenCalled();
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("20 buscas");
  });

  it("não pesquisa quando a conferência da cota falha", async () => {
    invoke.mockRejectedValue(new Error("rede"));
    const r = await chamar("buscar_jurisprudencia");
    expect(rpc).not.toHaveBeenCalled();
    expect(r.isError).toBe(true);
  });
});
