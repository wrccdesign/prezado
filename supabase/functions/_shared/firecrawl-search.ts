/** Direct Firecrawl transport used by the existing server-only API key. */
export const FIRECRAWL_SEARCH_URL = "https://api.firecrawl.dev/v2/search";

export interface FirecrawlSearchResult {
  url?: string;
  title?: string;
  description?: string;
  markdown?: string;
}

export async function searchFirecrawl(
  apiKey: string,
  query: string,
  limit: number,
  fetcher: typeof fetch = fetch,
): Promise<FirecrawlSearchResult[]> {
  if (!apiKey) throw new Error("FIRECRAWL_API_KEY not configured");
  if (!query.trim() || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Parâmetros inválidos para a busca Firecrawl");
  }
  const response = await fetcher(FIRECRAWL_SEARCH_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      limit,
      sources: ["web"],
      lang: "pt-br",
      country: "BR",
      scrapeOptions: { formats: ["markdown"], onlyMainContent: true },
    }),
  });
  if (!response.ok) {
    const details = await response.text();
    console.error("Firecrawl error:", response.status, details);
    throw new Error(`Firecrawl retornou ${response.status}: ${details}`);
  }
  const payload = await response.json();
  if (payload.success === false || !Array.isArray(payload.data?.web)) {
    throw new Error(`Resposta inválida do Firecrawl: ${payload.error || "data.web ausente"}`);
  }
  return payload.data.web;
}