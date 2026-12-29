// Leitura das páginas públicas do Portal de Dados Abertos do STJ. Funções puras, sem rede.
// O robots.txt do portal bloqueia /api/ e pede 10 segundos entre acessos: por isso os arquivos
// são descobertos nas páginas dos conjuntos, nunca pela API do CKAN.

export const PORTAL = "https://dadosabertos.web.stj.jus.br";
export const PAGINA_CONJUNTOS = `${PORTAL}/dataset/?tags=jurisprudencia`;
export const INTERVALO_MS = 10_000;
const PREFIXO = "espelhos-de-acordaos-";

/** Só endereços do portal fora de /api/ e das demais áreas bloqueadas no robots.txt. */
export function enderecoPermitido(url: string): boolean {
  let u: URL;
  try { u = new URL(url); } catch { return false; }
  if (u.origin !== PORTAL) return false;
  const p = u.pathname;
  return !(p.startsWith("/api/") || p.startsWith("/revision/") || p.startsWith("/dataset/rate/") || /^\/dataset\/[^/]+\/history/.test(p));
}

/** Conjuntos "Espelhos de acórdãos", um por órgão julgador, na página da etiqueta jurisprudencia. */
export function listarConjuntos(html: string): string[] {
  const slugs = new Set<string>();
  for (const m of html.matchAll(/href="\/dataset\/([a-z0-9-]+)"/g)) {
    if (m[1].startsWith(PREFIXO)) slugs.add(m[1]);
  }
  return [...slugs].sort();
}

function decodificar(texto: string): string {
  return texto
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}

/** Órgão julgador pelo título da página ("Espelhos de acórdãos - Corte Especial"), ou pelo endereço. */
export function orgaoDoConjunto(html: string, slug: string): string {
  const titulo = /<h1[^>]*>\s*Espelhos de ac[oó]rd[aã]os\s*-\s*([^<]+)/i.exec(html)?.[1];
  if (titulo && decodificar(titulo)) return decodificar(titulo);
  return slug.replace(PREFIXO, "").split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
}

export interface ArquivoPortal {
  resourceId: string;
  nome: string;
  urlDownload: string;
  urlPagina: string;
  /** AAAA-MM-DD da extração, tirada do nome do arquivo; null quando o nome não é uma data válida. */
  dataExtracao: string | null;
}

/** Arquivos JSON mensais do conjunto. O ZIP com o histórico e o dicionário CSV ficam de fora. */
export function listarArquivosJson(html: string, slug: string): ArquivoPortal[] {
  const vistos = new Map<string, ArquivoPortal>();
  const padrao = /https:\/\/dadosabertos\.web\.stj\.jus\.br\/dataset\/[0-9a-f-]{36}\/resource\/([0-9a-f-]{36})\/download\/([0-9A-Za-z_.-]+\.json)(?=["'\s<])/g;
  for (const m of html.matchAll(padrao)) {
    const [urlDownload, resourceId, nome] = m;
    if (vistos.has(resourceId) || !enderecoPermitido(urlDownload)) continue;
    const d = /^(\d{4})(\d{2})(\d{2})\.json$/.exec(nome);
    let dataExtracao: string | null = null;
    if (d) {
      const iso = `${d[1]}-${d[2]}-${d[3]}`;
      const dt = new Date(`${iso}T00:00:00Z`);
      if (!Number.isNaN(dt.getTime()) && dt.toISOString().slice(0, 10) === iso) dataExtracao = iso;
    }
    vistos.set(resourceId, { resourceId, nome, urlDownload, urlPagina: `${PORTAL}/dataset/${slug}/resource/${resourceId}`, dataExtracao });
  }
  return [...vistos.values()].sort((a, b) => (a.dataExtracao ?? "").localeCompare(b.dataExtracao ?? "") || a.nome.localeCompare(b.nome));
}

/**
 * Situação inicial de cada arquivo descoberto. Na primeira leitura de um conjunto só o arquivo mais recente
 * entra para download; os anteriores ficam registrados como histórico, sem baixar, até decisão expressa.
 * Depois disso, todo arquivo que aparecer é novo e entra para download.
 */
export function situacaoInicial(arquivos: ArquivoPortal[], conjuntoJaConhecido: boolean): Map<string, "pendente" | "historico"> {
  const mapa = new Map<string, "pendente" | "historico">();
  const ultimo = arquivos[arquivos.length - 1]?.resourceId;
  for (const a of arquivos) mapa.set(a.resourceId, conjuntoJaConhecido || a.resourceId === ultimo ? "pendente" : "historico");
  return mapa;
}

const CAMPOS = [
  "id", "numeroRegistro", "numeroProcesso", "siglaClasse", "nomeOrgaoJulgador", "ministroRelator",
  "dataDecisao", "dataPublicacao", "ementa", "teseJuridica", "tema", "referenciasLegislativas",
] as const;

/** Lê o arquivo mensal e mantém só os campos guardados, sem tocar no conteúdo de nenhum deles. */
export function lerArquivo(texto: string): Record<string, unknown>[] {
  const dados = JSON.parse(texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto);
  if (!Array.isArray(dados)) throw new Error("O arquivo não é uma lista de acórdãos.");
  return dados
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object" && !Array.isArray(r))
    .map((r) => Object.fromEntries(CAMPOS.map((c) => [c, r[c] ?? null])));
}

export function emLotes<T>(itens: T[], tamanho: number): T[][] {
  const lotes: T[][] = [];
  for (let i = 0; i < itens.length; i += tamanho) lotes.push(itens.slice(i, i + tamanho));
  return lotes;
}
