import { describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { SEO } from "@/components/SEO";
import { GUIAS, GUIA_IA, guiaJsonLd, guiasParaCalculadora, renderGuiaHtml } from "@/seo/guias";
import { ROUTE_META } from "@/seo/routeMeta";
import { renderRouteContent } from "@/seo/routeContent";
import { PRIVATE_ROUTES, isPrivateRoute } from "@/seo/privateRoutes";
import { buildSitemaps } from "@/seo/sitemap";
import { withDiscoveryIndex } from "@/seo/discovery";
import { originParams } from "../../supabase/functions/_shared/ga4-origin";

const CORRECAO = "/calculadoras/correcao-monetaria-juros-lei-14905";
const EXPERIENCIA = "/calculadoras/rescisao-trabalhista/contrato-de-experiencia";

describe("caminho calculadora, guia e IA", () => {
  it("a calculadora aponta para os guias que apontam para ela", () => {
    expect(guiasParaCalculadora(CORRECAO).map((g) => g.to)).toEqual([
      "/guias/taxa-legal-lei-14905-como-calcular-juros",
      "/guias/correcao-monetaria-ipca-ou-inpc",
      "/guias/termo-inicial-correcao-monetaria-e-juros",
    ]);
    expect(guiasParaCalculadora(`${CORRECAO}/ipca`)).toHaveLength(3);
    expect(guiasParaCalculadora(EXPERIENCIA).map((g) => g.to)).toEqual([
      "/guias/demissao-antecipada-contrato-de-experiencia",
      "/guias/pedido-de-demissao-contrato-de-experiencia",
    ]);
    expect(guiasParaCalculadora("/calculadoras/rescisao-trabalhista")).toHaveLength(2);
  });

  it("não liga guia a situação ou calculadora que ele não trata", () => {
    expect(guiasParaCalculadora("/calculadoras/rescisao-trabalhista/justa-causa")).toEqual([]);
    expect(guiasParaCalculadora("/calculadoras/pensao-alimenticia")).toEqual([]);
  });

  it("o HTML sem JavaScript traz os mesmos guias e a continuação para a IA", () => {
    const calc = renderRouteContent(CORRECAO) ?? "";
    for (const g of guiasParaCalculadora(CORRECAO)) expect(calc).toContain(`href="${g.to}"`);
    const guia = renderGuiaHtml(GUIAS[0].path) ?? "";
    for (const l of GUIA_IA.links) expect(guia).toContain(`href="${l.to}"`);
  });
});

describe("Lei 15.472/2026", () => {
  const GUIA = "/guias/lei-15472-2026-natureza-alimentar-honorarios";
  const MODELO = "/modelos-de-minutas/contrato-prestacao-servicos-advocaticios";

  it("o guia e o modelo de contrato apontam um para o outro", () => {
    expect(renderGuiaHtml(GUIA)).toContain(`href="${MODELO}"`);
    expect(renderRouteContent(MODELO)).toContain(`href="${GUIA}"`);
  });

  it("o guia de honorários não convida a calcular", () => {
    expect(renderGuiaHtml(GUIA)).not.toContain("Calcule grátis");
    expect(renderGuiaHtml(GUIAS[0].path)).toContain("Calcule grátis, sem cadastro");
  });
});

describe("dados estruturados da Fase C", () => {
  it("todo guia declara Article da plataforma, sem revisor nomeado", () => {
    for (const g of GUIAS) {
      const nodes = guiaJsonLd(g.path);
      expect(nodes.map((n) => n["@type"])).toEqual(["Article", "BreadcrumbList", "FAQPage"]);
      const article = nodes[0] as Record<string, any>;
      expect(article.headline).toBe(g.h1);
      expect(article.author).toMatchObject({ "@type": "Organization", name: "Honorífico" });
      expect(article.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(JSON.stringify(article)).not.toMatch(/reviewedBy|Revisado|Antônio/);
    }
  });

  it("todo modelo de minuta leva Article e trilha que termina na própria página", () => {
    const minutas = ROUTE_META.filter((m) => m.path.startsWith("/modelos-de-minutas/"));
    expect(minutas).toHaveLength(9);
    for (const m of minutas) {
      const [article, trail] = m.jsonLd as Record<string, any>[];
      expect(article["@type"]).toBe("Article");
      expect(article.headline).toBe(m.title.replace(" | Honorífico", ""));
      expect(trail.itemListElement.at(-1).item).toBe(`https://honorifico.com.br${m.path}`);
    }
  });
});

describe("telas privadas fora dos buscadores", () => {
  it("não aparecem no registro público nem no sitemap", () => {
    const sitemap = Object.values(buildSitemaps(ROUTE_META)).join("\n");
    for (const r of PRIVATE_ROUTES) {
      expect(ROUTE_META.some((m) => m.path === r.path)).toBe(false);
      expect(sitemap).not.toContain(`https://honorifico.com.br${r.path}<`);
    }
  });

  it("páginas públicas de entrada continuam indexáveis", () => {
    for (const path of ["/", "/planos", "/diagnostico", "/calculadoras", "/guias", "/conferir-protocolo"]) expect(isPrivateRoute(path)).toBe(false);
  });

  it("a conferência pública tem metadados, conteúdo estático e entrada no sitemap", () => {
    const meta = ROUTE_META.find((route) => route.path === "/conferir-protocolo");
    expect(meta).toMatchObject({ ogImage: "https://honorifico.com.br/og/home.jpg" });
    expect(meta?.noindex).not.toBe(true);
    expect(renderRouteContent("/conferir-protocolo")).toContain("<h1>Confira antes de protocolar</h1>");
    expect(buildSitemaps(ROUTE_META)["sitemap-paginas.xml"]).toContain("https://honorifico.com.br/conferir-protocolo</loc>");
    expect(withDiscoveryIndex("", ROUTE_META)).toContain("https://honorifico.com.br/conferir-protocolo)");
    expect(renderRouteContent("/mapa-do-site")).toContain('href="/conferir-protocolo"');
  });

  it.each([["/conta", true], ["/auth", true], ["/planos", false], ["/conferir-protocolo", false]])("%s marca noindex: %s", async (path, expected) => {
    render(<HelmetProvider><SEO title="t" description="d" path={path} /></HelmetProvider>);
    await waitFor(() => expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`https://honorifico.com.br${path}`));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content") === "noindex, follow").toBe(expected);
  });
});

describe("origem da visita até a assinatura", () => {
  it("leva a página de entrada e a origem, sem a consulta do endereço", () => {
    expect(originParams({
      first_landing_path: "/calculadoras/rescisao-trabalhista?salario=3000",
      first_utm_source: "google", first_utm_medium: "organic", first_utm_campaign: null,
      first_referrer_host: "google.com", first_ref: "",
    })).toEqual({
      primeira_pagina: "/calculadoras/rescisao-trabalhista",
      primeira_fonte: "google", primeiro_meio: "organic", primeiro_site: "google.com",
    });
  });

  it("conta sem origem gravada não inventa valores", () => {
    expect(originParams(null)).toEqual({});
    expect(originParams({ first_landing_path: null })).toEqual({});
  });
});
