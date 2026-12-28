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

describe("Cota mensal na busca de súmulas do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  const chamar = () => {
    const tool = mcpServer.tools.find((t) => t.name === "buscar_sumulas") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<{ isError?: boolean; content: { text: string }[] }>;
    };
    return tool.handler({ consulta: "dano moral", limite: 10 }, ctx);
  };

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
    rpc.mockResolvedValue({ data: [], error: null });
  });

  it("debita uma busca antes de pesquisar", async () => {
    invoke.mockResolvedValue({ data: { ok: true }, error: null });
    const r = await chamar();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][0]).toBe("consumir-busca");
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(r.isError).toBeFalsy();
  });

  it("não pesquisa com a cota do mês esgotada", async () => {
    const context = new Response(JSON.stringify({ error: "Você usou suas 20 buscas deste mês" }), { status: 429 });
    invoke.mockResolvedValue({ data: null, error: { context } });
    const r = await chamar();
    expect(rpc).not.toHaveBeenCalled();
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("20 buscas");
  });

  it("não pesquisa quando a conferência da cota falha", async () => {
    invoke.mockRejectedValue(new Error("rede"));
    const r = await chamar();
    expect(rpc).not.toHaveBeenCalled();
    expect(r.isError).toBe(true);
  });
});

describe("Busca de decisões do assistente conectado", () => {
  const ctx = { isAuthenticated: () => true, getToken: () => "token" };
  type Saida = {
    isError?: boolean;
    content: { text: string }[];
    structuredContent?: { total: number; relacionados: boolean; avisos: string[]; itens: Record<string, unknown>[] };
  };
  const chamar = (args: Record<string, unknown> = {}) => {
    const tool = mcpServer.tools.find((t) => t.name === "buscar_jurisprudencia") as unknown as {
      handler: (args: unknown, ctx: unknown) => Promise<Saida>;
    };
    return tool.handler({ consulta: "dano moral", limite: 10, ...args }, ctx);
  };
  const decisao = (extra: Record<string, unknown> = {}) => ({
    id: "1", tribunal: "TJSP", uf: "SP", ementa: "Ementa", source_url: "https://exemplo/1", ...extra,
  });

  beforeEach(() => {
    invoke.mockReset();
    rpc.mockReset();
  });

  it("usa o mecanismo de busca do site e debita uma única vez", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao()], sumulas: [] }, error: null });
    const r = await chamar();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][0]).toBe("search-jurisprudencia");
    expect(rpc).not.toHaveBeenCalled();
    expect(r.structuredContent?.itens[0]).toMatchObject({ origem: "acervo do Honorífico", fonte: "https://exemplo/1" });
  });

  it("identifica o que veio do CNJ ao vivo", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao({ live: true })] }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.itens[0].origem).toBe("CNJ ao vivo");
  });

  it("diz de forma explícita quando nada foi encontrado", async () => {
    invoke.mockResolvedValue({ data: { results: [], sumulas: [] }, error: null });
    const r = await chamar();
    expect(r.isError).toBeFalsy();
    expect(r.structuredContent?.total).toBe(0);
    expect(r.structuredContent?.avisos[0]).toContain("Nenhuma decisão foi encontrada");
  });

  it("avisa quando os resultados são apenas relacionados", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao()], related: true }, error: null });
    const r = await chamar();
    expect(r.structuredContent?.relacionados).toBe(true);
    expect(r.structuredContent?.avisos[0]).toContain("relacionados");
  });

  it("marca o resultado cujo filtro não foi confirmado", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao(), decisao({ id: "2", tribunal: "TJRJ", uf: "RJ" })] }, error: null });
    const r = await chamar({ tribunal: "tjsp" });
    expect(r.structuredContent?.itens.map((i) => i.filtro_confirmado)).toEqual([true, false]);
    expect(r.structuredContent?.avisos.join(" ")).toContain("filtro_confirmado");
  });

  it("respeita o limite pedido", async () => {
    invoke.mockResolvedValue({ data: { results: [decisao(), decisao({ id: "2" }), decisao({ id: "3" })] }, error: null });
    const r = await chamar({ limite: 2 });
    expect(r.structuredContent?.total).toBe(2);
  });

  it("repassa o aviso de cota esgotada", async () => {
    const context = new Response(JSON.stringify({ error: "Você usou suas 20 buscas deste mês" }), { status: 429 });
    invoke.mockResolvedValue({ data: null, error: { context } });
    const r = await chamar();
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("20 buscas");
  });

  it("não inventa resultado quando a busca falha", async () => {
    invoke.mockRejectedValue(new Error("rede"));
    const r = await chamar();
    expect(r.isError).toBe(true);
    expect(r.structuredContent).toBeUndefined();
  });
});
