import { describe, expect, it } from "vitest";
import { ROUTE_META, SITE_URL } from "@/seo/routeMeta";
import { buildSitemaps, sitemapFileFor } from "@/seo/sitemap";

describe("sitemap gerado", () => {
  const files = buildSitemaps(ROUTE_META);

  it("lista cada rota pública exatamente uma vez", () => {
    const locs = Object.entries(files)
      .filter(([name]) => name !== "sitemap.xml")
      .flatMap(([, xml]) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    expect(locs.sort()).toEqual(ROUTE_META.filter((r) => !r.noindex).map((r) => `${SITE_URL}${r.path}`).sort());
  });

  it("o índice aponta para todos os arquivos por tipo", () => {
    const indexed = [...files["sitemap.xml"].matchAll(/<loc>[^<]+\/([^/<]+)<\/loc>/g)].map((m) => m[1]).sort();
    expect(indexed).toEqual(Object.keys(files).filter((n) => n !== "sitemap.xml").sort());
  });

  it("separa por tipo e não inventa data de alteração", () => {
    expect(sitemapFileFor("/legislacao/clt/477")).toBe("sitemap-legislacao-clt.xml");
    expect(sitemapFileFor("/guias")).toBe("sitemap-guias.xml");
    expect(sitemapFileFor("/planos")).toBe("sitemap-paginas.xml");
    const semData = buildSitemaps([{ path: "/planos" }], {});
    expect(semData["sitemap-paginas.xml"]).not.toContain("lastmod");
  });
});
