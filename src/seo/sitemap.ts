import { SITE_URL, type RouteMeta } from "./routeMeta";

/**
 * Datas de alteração herdadas do sitemap anterior, mantido à mão. Só entra
 * data nova quando houver alteração relevante de conteúdo daquela página;
 * nunca a data da compilação.
 */
export const SITEMAP_LASTMOD: Record<string, string> = {
  "/calculadoras/correcao-monetaria-juros-lei-14905": "2026-09-24",
  "/calculadoras/correcao-monetaria-juros-lei-14905/ipca": "2026-09-24",
  "/calculadoras/correcao-monetaria-juros-lei-14905/inpc": "2026-09-24",
  "/calculadoras/correcao-monetaria-juros-lei-14905/igpm": "2026-09-24",
  "/calculadoras/correcao-monetaria-juros-lei-14905/selic": "2026-09-24",
  "/calculadoras/correcao-monetaria-juros-lei-14905/taxa-legal": "2026-09-24",
  "/calculadoras/validador-cpf-cnpj": "2026-09-20",
  "/calculadoras/operacoes-datas": "2026-09-20",
  "/calculadoras/custas-tjsp": "2026-09-20",
  "/calculadoras/rescisao-trabalhista": "2026-09-22",
  "/calculadoras/rescisao-trabalhista/demissao-sem-justa-causa": "2026-09-22",
  "/calculadoras/rescisao-trabalhista/pedido-de-demissao": "2026-09-22",
  "/calculadoras/rescisao-trabalhista/acordo-484a": "2026-09-22",
  "/calculadoras/rescisao-trabalhista/justa-causa": "2026-09-22",
  "/calculadoras/rescisao-trabalhista/contrato-de-experiencia": "2026-09-22",
  "/calculadoras/pensao-alimenticia": "2026-09-20",
  "/jurisprudencia/tema/dano-moral": "2026-09-30",
  "/jurisprudencia/tema/dano-material": "2026-09-30",
  "/jurisprudencia/tema/plano-de-saude": "2026-09-30",
  "/jurisprudencia/tema/usucapiao": "2026-09-30",
  "/jurisprudencia/tema/atraso-de-voo": "2026-09-30",
  "/jurisprudencia/tema/cartao-consignado-rmc": "2026-09-30",
  "/jurisprudencia/tema/execucao-e-penhora": "2026-09-30",
  "/jurisprudencia/tema/contratos-agrarios": "2026-10-11",
  "/modelos-de-minutas/peticao-inicial-cobranca": "2026-09-20",
  "/modelos-de-minutas/requerimento-transparencia-algoritmica": "2026-10-01",
  "/modelos-de-minutas/contestacao-civel": "2026-09-20",
  "/modelos-de-minutas/reclamacao-trabalhista": "2026-09-20",
  "/modelos-de-minutas/notificacao-extrajudicial": "2026-09-20",
  "/modelos-de-minutas/procuracao-ad-judicia": "2026-09-20",
  "/modelos-de-minutas/recurso-apelacao": "2026-09-20",
  "/modelos-de-minutas/contrato-prestacao-servicos-advocaticios": "2026-09-20",
  "/modelos-de-minutas/acordo-extrajudicial-homologacao": "2026-09-20",
  "/chatgpt-juridico": "2026-09-29",
  "/guias": "2026-11-18",
  "/guias/taxa-legal-lei-14905-como-calcular-juros": "2026-11-18",
  "/guias/correcao-monetaria-ipca-ou-inpc": "2026-11-18",
  "/guias/termo-inicial-correcao-monetaria-e-juros": "2026-11-18",
};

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
