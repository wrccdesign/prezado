import { describe, expect, it } from "vitest";
import { ROUTE_META } from "@/seo/routeMeta";
import { renderRouteContent } from "@/seo/routeContent";
import { buildSitemaps } from "@/seo/sitemap";
import { CALCULADORA_SITUACOES } from "@/seo/calculadoraSituacoes";

const calculadoras = ROUTE_META.filter(m => m.path.startsWith("/calculadoras/"));
const h1 = (path: string) => renderRouteContent(path)!.match(/<h1>(.*?)<\/h1>/)![1];

describe("SEO das calculadoras", () => {
  it("situação sem base legal e exemplo próprios sai do sitemap, sem sumir do site", () => {
    const sitemap = buildSitemaps(ROUTE_META)["sitemap-calculadoras.xml"];
    for (const s of CALCULADORA_SITUACOES) {
      const fina = !s.sections?.length;
      expect(Boolean(ROUTE_META.find(m => m.path === s.path)!.noindex)).toBe(fina);
      expect(sitemap.includes(`${s.path}<`)).toBe(!fina);
      expect(renderRouteContent(s.path)).toContain(s.title);
    }
    expect(sitemap).toContain("/calculadoras/prazo-processual/apelacao-civel<");
    expect(sitemap).not.toContain("/calculadoras/prazo-processual/contestacao-civel<");
  });

  it("a página de calculadoras aponta para cada calculadora, e cada página-mãe para as suas situações", () => {
    const hub = renderRouteContent("/calculadoras")!;
    for (const c of calculadoras) {
      expect(hub).toContain(`href="${c.path}"`);
      const mae = c.path.split("/").slice(0, 3).join("/");
      if (mae !== c.path) expect(renderRouteContent(mae)).toContain(`href="${c.path}"`);
    }
  });

  it("título, descrição e H1 não se repetem entre calculadoras", () => {
    for (const valores of [calculadoras.map(c => c.title), calculadoras.map(c => c.description), calculadoras.map(c => h1(c.path))]) {
      expect(new Set(valores).size).toBe(valores.length);
    }
  });

  it("planos não se declara produto de loja", () => {
    const tipos = (ROUTE_META.find(m => m.path === "/planos")!.jsonLd ?? []).map(j => (j as Record<string, unknown>)["@type"]);
    expect(tipos).not.toContain("Product");
    expect(tipos).toContain("FAQPage");
  });
});
