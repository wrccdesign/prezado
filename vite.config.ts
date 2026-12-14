import { defineConfig, type Plugin } from "vite";
import { EMBED_CALCULATORS } from "./src/lib/calculatorEmbed";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";
import { ROUTE_META, SITE_URL, type RouteMeta } from "./src/seo/routeMeta";
import { renderRouteContent } from "./src/seo/routeContent";
import { buildSitemaps } from "./src/seo/sitemap";
import { withDiscoveryIndex } from "./src/seo/discovery";
import { PRIVATE_ROUTES } from "./src/seo/privateRoutes";
import { runtimeRouteMeta } from "./scripts/runtime-route-meta";
import hero480 from "./src/assets/landing/optimized/profissional-escritorio-480.webp.asset.json";
import hero864 from "./src/assets/landing/optimized/profissional-escritorio-864.webp.asset.json";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function applyMeta(template: string, meta: RouteMeta) {
  const url = `${SITE_URL}${meta.path}`;
  const image = new URL(meta.ogImage, SITE_URL).href;
  const ogType = meta.ogType ?? "website";
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);

  const replacements: Array<[RegExp, string]> = [
    [/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`],
    [
      /<meta\s+name="description"[^>]*>/i,
      `<meta name="description" content="${description}" />`,
    ],
    [
      /<meta\s+property="og:type"[^>]*>/i,
      `<meta property="og:type" content="${ogType}" />`,
    ],
    [
      /<meta\s+property="og:title"[^>]*>/i,
      `<meta property="og:title" content="${title}" />`,
    ],
    [
      /<meta\s+property="og:description"[^>]*>/i,
      `<meta property="og:description" content="${description}" />`,
    ],
    [/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`],
    [/<meta\s+property="og:image"(?!:)[^>]*>/i, `<meta property="og:image" content="${image}" />`],
    [
      /<meta\s+property="og:image:alt"[^>]*>/i,
      `<meta property="og:image:alt" content="${title}" />`,
    ],
    [
      /<meta\s+name="twitter:title"[^>]*>/i,
      `<meta name="twitter:title" content="${title}" />`,
    ],
    [
      /<meta\s+name="twitter:description"[^>]*>/i,
      `<meta name="twitter:description" content="${description}" />`,
    ],
    [
      /<meta\s+name="twitter:image"(?!:)[^>]*>/i,
      `<meta name="twitter:image" content="${image}" />`,
    ],
    [
      /<meta\s+name="twitter:image:alt"[^>]*>/i,
      `<meta name="twitter:image:alt" content="${title}" />`,
    ],
  ];

  let html = template;
  const pending: string[] = [];
  for (const [pattern, replacement] of replacements) {
    if (pattern.test(html)) {
      html = html.replace(pattern, replacement);
    } else {
      pending.push(replacement);
    }
  }

  const canonical = `<link rel="canonical" href="${url}" />`;
  if (/<link\s+rel="canonical"[^>]*>/i.test(html)) {
    html = html.replace(/<link\s+rel="canonical"[^>]*>/i, canonical);
  } else {
    pending.push(canonical);
  }

  if (meta.noindex) pending.push('<meta name="robots" content="noindex, follow" />');

  for (const ld of meta.jsonLd ?? []) {
    const json = JSON.stringify(ld).replace(/</g, "\\u003c");
    pending.push(`<script type="application/ld+json" data-static-ld>${json}</script>`);
  }

  if (pending.length) {
    html = html.replace(/<\/head>/i, `    ${pending.join("\n    ")}\n  </head>`);
  }

  // Conteúdo textual da rota dentro de #root: robôs que não executam
  // JavaScript leem a página; o React substitui tudo ao hidratar.
  const content = renderRouteContent(meta.path);
  if (content) {
    html = html.replace(
      /<div id="root">\s*<\/div>/i,
      `<div id="root">${content}</div>`,
    );
  }

  return html;
}

/** Gera dist/<rota>/index.html com meta tags próprias por rota. */
const MAX_PRERENDER_PAGES = 5000; // Below the hosting limit, independent of database growth.

function staticRouteMeta(): Plugin {
  return {
    name: "static-route-meta",
    apply: "build",
    closeBundle() {
      try {
        const distDir = path.resolve(__dirname, "dist");
        const templatePath = path.join(distDir, "index.html");
        const template = fs.readFileSync(templatePath, "utf-8");

        // Registro finito: não gerar uma página para cada consulta ou registro.
        if (ROUTE_META.length > MAX_PRERENDER_PAGES) throw new Error("Limite de páginas estáticas excedido");
        const notFound = template
          .replace(/<title>[\s\S]*?<\/title>/i, "<title>Página não encontrada | Honorífico</title>")
          .replace(/<meta[^>]*(?:name="(?:description|robots|twitter:[^"]*)"|property="og:[^"]*")[^>]*>/gi, "")
          .replace(/<link\s+rel="canonical"[^>]*>/gi, "")
          .replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "")
          .replace("</head>", '<meta name="robots" content="noindex, follow" /></head>')
          .replace(/<div id="root">\s*<\/div>/, '<div id="root"><main><h1>Página não encontrada</h1><p>Erro 404. Este endereço não existe.</p><a href="/">Voltar ao início</a></main></div>');
        // Documento dedicado; a hospedagem Lovable não o usa automaticamente
        // para URLs desconhecidas. O HTTP do fallback continua sob controle dela.
        fs.writeFileSync(path.join(distDir, "404.html"), notFound);
        for (const meta of ROUTE_META) {
          const html = applyMeta(template, meta);
          if (meta.path === "/") {
            fs.writeFileSync(templatePath, html);
            continue;
          }
          const outDir = path.join(distDir, meta.path.replace(/^\//, ""));
          fs.mkdirSync(outDir, { recursive: true });
          fs.writeFileSync(path.join(outDir, "index.html"), html);
        }
        // Embeds are deliberately noindex and omitted from discovery/sitemaps.
        for (const [slug, calculator] of Object.entries(EMBED_CALCULATORS)) {
          const html = template
            .replace(/<title>[\s\S]*?<\/title>/i, `<title>${calculator.title}, calculadora gratuita | Honorífico</title>`)
            .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
            .replace(/<meta[^>]*(?:name="(?:description|robots|twitter:[^"]*)"|property="og:[^"]*")[^>]*>/gi, '')
            .replace('</head>', '<meta name="robots" content="noindex, follow" /></head>')
            .replace(/<div id="root">\s*<\/div>/, `<div id="root"><main><h1>${calculator.title}</h1><p>Calculadora gratuita do Honorífico. Ative o JavaScript para calcular.</p><a href="${SITE_URL}${calculator.path}">Abrir no Honorífico</a></main></div>`);
          const dir = path.join(distDir, 'incorporar', slug);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, 'index.html'), html);
        }
        // Telas de conta: mesmo aplicativo, fora dos buscadores e sem os dados da home.
        for (const route of PRIVATE_ROUTES) {
          const html = template
            .replace(/<title>[\s\S]*?<\/title>/i, `<title>${route.title} | Honorífico</title>`)
            .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
            .replace(/<meta[^>]*(?:name="(?:description|robots|twitter:[^"]*)"|property="og:[^"]*")[^>]*>/gi, '')
            .replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace('</head>', '<meta name="robots" content="noindex, follow" /></head>');
          const dir = path.join(distDir, route.path.replace(/^\//, ''));
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, 'index.html'), html);
        }
        // Sitemap: índice e um arquivo por tipo, do mesmo registro de rotas.
        for (const [file, xml] of Object.entries(buildSitemaps(ROUTE_META))) {
          fs.writeFileSync(path.join(distDir, file), xml);
        }
        for (const name of ['llms.txt', 'llms-full.txt']) {
          const file = path.join(distDir, name);
          fs.writeFileSync(file, withDiscoveryIndex(fs.readFileSync(file, 'utf-8'), ROUTE_META));
        }
        console.log(`static-route-meta: ${ROUTE_META.length} rotas geradas`);
      } catch (error) {
        throw error;
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    runtimeRouteMeta(),
    {
      name: "homepage-lcp-preload",
      transformIndexHtml() {
        return [{ tag: "link", attrs: {
          rel: "preload", as: "image", href: hero864.url,
          imagesrcset: `${hero480.url} 480w, ${hero864.url} 864w`,
          imagesizes: "(min-width: 1024px) 520px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)",
          fetchpriority: "high",
        }, injectTo: "head" as const }];
      },
    },
    staticRouteMeta(),
    mcpPlugin(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
