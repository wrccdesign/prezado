import { SITE_URL, type RouteMeta } from "./routeMeta";

import { SITEMAP_LASTMOD } from "./lastmod";
export { SITEMAP_LASTMOD };

/** Arquivo de cada tipo de página, pelo prefixo do endereço. */
const GROUPS: Array<{ file: string; prefix: string }> = [
  { file: "sitemap-calculadoras.xml", prefix: "/calculadoras" },
  { file: "sitemap-guias.xml", prefix: "/guias" },
  { file: "sitemap-legislacao.xml", prefix: "/legislacao" },
  { file: "sitemap-jurisprudencia.xml", prefix: "/jurisprudencia" },
  { file: "sitemap-modelos.xml", prefix: "/modelos-de-minutas" },
];
const DEFAULT_FILE = "sitemap-paginas.xml";

export function sitemapFileFor(path: string): string {
  if (path === '/legislacao/clt' || path.startsWith('/legislacao/clt/')) return 'sitemap-legislacao-clt.xml';
  const group = GROUPS.find((g) => path === g.prefix || path.startsWith(`${g.prefix}/`));
  return group?.file ?? DEFAULT_FILE;
}

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Gera o índice (sitemap.xml) e um arquivo por tipo a partir do registro de
 * rotas públicas, a mesma fonte do HTML estático. Rotas noindex ficam fora.
 */
export function buildSitemaps(
  routes: Pick<RouteMeta, "path" | "noindex">[],
  lastmod: Record<string, string> = SITEMAP_LASTMOD,
): Record<string, string> {
  const byFile = new Map<string, string[]>();
  for (const { path, noindex } of routes) {
    if (noindex) continue;
    const file = sitemapFileFor(path);
    const loc = escapeXml(`${SITE_URL}${path}`);
    const mod = lastmod[path] ? `<lastmod>${lastmod[path]}</lastmod>` : "";
    byFile.set(file, [...(byFile.get(file) ?? []), `  <url><loc>${loc}</loc>${mod}</url>`]);
  }
  const files: Record<string, string> = {};
  for (const [file, urls] of byFile) {
    files[file] = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
      ...urls,
      `</urlset>`,
      "",
    ].join("\n");
  }
  files["sitemap.xml"] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...[...byFile.keys()].sort().map((file) => `  <sitemap><loc>${SITE_URL}/${file}</loc></sitemap>`),
    `</sitemapindex>`,
    "",
  ].join("\n");
  return files;
}
