import { describe, expect, it, vi } from "vitest";
import { FIRECRAWL_SEARCH_URL, searchFirecrawl } from "../../supabase/functions/_shared/firecrawl-search";

describe("coleta de jurisprudência via Firecrawl v2", () => {
  it.each([6, 4])("pede markdown em português com o limite %i do coletor", async (limit) => {
    const result = { url: "https://tribunal.example/decisao", markdown: "Ementa de teste" };
    const fetcher = vi.fn().mockResolvedValue(Response.json({ success: true, data: { web: [result], news: [] } }));
    expect(await searchFirecrawl("test-only-key", "site:tribunal.example dano moral", limit, fetcher)).toEqual([result]);
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe(FIRECRAWL_SEARCH_URL);
    expect(url).toBe("https://api.firecrawl.dev/v2/search");
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer test-only-key");
    expect(JSON.parse(options.body)).toEqual({
      query: "site:tribunal.example dano moral", limit, sources: ["web"],
      lang: "pt-br", country: "BR",
      scrapeOptions: { formats: ["markdown"], onlyMainContent: true },
    });
  });

  it("preserva a resposta sem resultados para o fallback existente", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ success: true, data: { web: [] } }));
    expect(await searchFirecrawl("test-only-key", "busca", 4, fetcher)).toEqual([]);
  });

  it.each([
    { success: true, data: [{ markdown: "formato antigo" }] },
    { success: false, error: "provider failure", data: { web: [] } },
  ])("não confunde resposta inválida com tribunal sem índice: %j", async (payload) => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(payload));
    await expect(searchFirecrawl("test-only-key", "busca", 4, fetcher)).rejects.toThrow("Resposta inválida do Firecrawl");
  });

  it("preserva status e detalhes de falhas do serviço", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("quota exceeded", { status: 402 }));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(searchFirecrawl("test-only-key", "busca", 4, fetcher)).rejects.toThrow("Firecrawl retornou 402: quota exceeded");
    } finally { log.mockRestore(); }
  });
});