import catalog from './legislacaoCatalog.json';
import { linkArtigoPlanalto } from '../lib/linkPlanalto';

export const LEGISLACAO_AVISO = 'Cópia da compilação oficial capturada em 11/12/2026. A captura não certifica vigência nem aplicabilidade ao caso. Confira a redação e as notas no Planalto.';
export const MAX_LEGISLACAO_PAGES = 1200;
export const NORMAS = { cf: 'Constituição Federal', cpc: 'Código de Processo Civil', cc: 'Código Civil', clt: 'Consolidação das Leis do Trabalho', cdc: 'Código de Defesa do Consumidor', oab: 'Estatuto da Advocacia e da OAB', inq: 'Lei do Inquilinato', cp: 'Código Penal', cpp: 'Código de Processo Penal', ec141: 'Emenda Constitucional 141/2026', d13173: 'Decreto 13.173/2026', p2041: 'Portaria MTE 2.041/2026' } as const;
export type Norma = keyof typeof NORMAS;
export type ArtigoPublico = Omit<(typeof catalog)[number], 'raso'> & { texto: string };
export const LEGISLACAO_CATALOG = catalog;
export const ARTIGOS_CHAVE: { norma: Norma; numero: string; tema: string }[] = [
  { norma: 'cpc', numero: '300', tema: 'Tutela de urgência' },
  { norma: 'cpc', numero: '335', tema: 'Prazo da contestação' },
  { norma: 'cpc', numero: '1009', tema: 'Apelação' },
  { norma: 'cpc', numero: '1003', tema: 'Prazo para recorrer' },
  { norma: 'cc', numero: '186', tema: 'Ato ilícito' },
  { norma: 'cc', numero: '927', tema: 'Obrigação de indenizar' },
  { norma: 'cc', numero: '406', tema: 'Juros de mora' },
  { norma: 'cf', numero: '5', tema: 'Direitos e garantias fundamentais' },
  { norma: 'clt', numero: '477', tema: 'Verbas rescisórias' },
  { norma: 'clt', numero: '479', tema: 'Demissão antecipada no contrato a prazo' },
  { norma: 'clt', numero: '480', tema: 'Pedido de demissão no contrato a prazo' },
  { norma: 'clt', numero: '481', tema: 'Cláusula assecuratória' },
  { norma: 'clt', numero: '482', tema: 'Justa causa' },
  { norma: 'clt', numero: '484-A', tema: 'Rescisão por acordo' },
  { norma: 'clt', numero: '487', tema: 'Aviso prévio' },
];
type LinkItem = { to: string; label: string };
const EXPERIENCIA = '/calculadoras/rescisao-trabalhista/contrato-de-experiencia';
const RELACOES: Record<string, LinkItem[]> = {
  'clt/443': [{ to: EXPERIENCIA, label: 'Calcular rescisão de contrato de experiência, grátis' }],
  'clt/445': [{ to: EXPERIENCIA, label: 'Calcular rescisão de contrato de experiência, grátis' }],
  'clt/451': [{ to: EXPERIENCIA, label: 'Calcular rescisão de contrato de experiência, grátis' }],
  'clt/477': [{ to: '/calculadoras/rescisao-trabalhista', label: 'Calcular verbas rescisórias, grátis' }],
  'clt/479': [{ to: EXPERIENCIA, label: 'Calcular demissão antecipada, grátis' }, { to: '/guias/demissao-antecipada-contrato-de-experiencia', label: 'Guia de demissão antecipada no contrato de experiência' }],
  'clt/480': [{ to: EXPERIENCIA, label: 'Calcular pedido de demissão antecipado, grátis' }, { to: '/guias/pedido-de-demissao-contrato-de-experiencia', label: 'Guia de pedido de demissão no contrato de experiência' }],
  'clt/481': [{ to: EXPERIENCIA, label: 'Calcular rescisão com cláusula assecuratória, grátis' }],
  'clt/482': [{ to: '/calculadoras/rescisao-trabalhista/justa-causa', label: 'Calcular rescisão por justa causa, grátis' }],
  'clt/484-a': [{ to: '/calculadoras/rescisao-trabalhista/acordo-484a', label: 'Calcular rescisão por acordo, grátis' }],
  'clt/487': [{ to: '/calculadoras/rescisao-trabalhista', label: 'Calcular rescisão e aviso prévio, grátis' }],
  'cc/406': [{ to: '/calculadoras/correcao-monetaria-juros-lei-14905/taxa-legal', label: 'Calcular juros pela Taxa Legal, grátis' }],
  'cpc/335': [{ to: '/calculadoras/prazo-processual', label: 'Calcular prazo processual, grátis' }],
  'cpc/1003': [{ to: '/calculadoras/prazo-processual', label: 'Calcular prazo processual, grátis' }],
};
export const artigoPath = (a: { norma: string; numero: string }) => `/legislacao/${a.norma}/${a.numero.toLowerCase()}`;
export const artigoHeading = (a: { norma: string; numero: string }) => `${NORMAS[a.norma as Norma]}, art. ${a.numero.toUpperCase()}`;
export const artigoTema = (a: { norma: string; numero: string }) => ARTIGOS_CHAVE.find(k => k.norma === a.norma && k.numero.toLowerCase() === a.numero.toLowerCase())?.tema;
export const artigoLinks = (a: { norma: string; numero: string }): LinkItem[] => RELACOES[`${a.norma}/${a.numero.toLowerCase()}`] ?? [];
/** Short or wholly revoked provisions stay reachable by links but out of search indexes; curated articles always index. */
export const artigoIndexavel = (a: { norma: string; numero: string; raso?: boolean }) => !a.raso || !!artigoTema(a) || artigoLinks(a).length > 0;
export function artigosVizinhos(a: { norma: string; numero: string }) {
  const same = catalog.filter(k => k.norma === a.norma);
  const i = same.findIndex(k => k.numero.toLowerCase() === a.numero.toLowerCase());
  return i < 0 ? [] : [same[i - 1], same[i + 1]].filter(Boolean);
}
export function artigoMeta(a: (typeof catalog)[number], site: string) {
  const path = artigoPath(a);
  const tema = artigoTema(a);
  const title = `Art. ${a.numero} ${a.norma === 'clt' || a.norma === 'cf' ? 'da' : 'do'} ${a.norma.toUpperCase()}${tema ? `: ${tema}` : ''} | Honorífico`;
  const description = `${artigoHeading(a)}: texto oficial, fonte do Planalto, artigos vizinhos e recursos relacionados. Captura não certifica vigência.`;
  return { path, title, description, ogImage: `${site}/og/home.jpg`, ogType: 'article' as const, noindex: !artigoIndexavel(a), jsonLd: [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${site}/` },
      { '@type': 'ListItem', position: 2, name: 'Legislação', item: `${site}/legislacao` },
      { '@type': 'ListItem', position: 3, name: artigoHeading(a), item: `${site}${path}` },
    ] },
    { '@context': 'https://schema.org', '@type': 'WebPage', name: artigoHeading(a), url: `${site}${path}`, inLanguage: 'pt-BR', description, citation: a.fonte_url },
  ] };
}
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function renderArtigoHtml(a: ArtigoPublico) {
  const links = [...artigoLinks(a), ...artigosVizinhos(a).map(v => ({ to: artigoPath(v), label: artigoHeading(v) }))];
  const tema = artigoTema(a);
  return `<main data-static-content><p><a href="/legislacao">Consulta de legislação</a></p><h1>${escape(artigoHeading(a))}</h1>${tema ? `<p>${escape(tema)}</p>` : ''}<article>${a.texto.split('\n\n').map(p => `<p>${escape(p)}</p>`).join('')}</article><p>${escape(LEGISLACAO_AVISO)}</p><p><a href="${escape(linkArtigoPlanalto(a.fonte_url, a.texto))}">Conferir no Planalto</a></p><h2>Artigos e recursos relacionados</h2><ul>${links.map(l => `<li><a href="${escape(l.to)}">${escape(l.label)}</a></li>`).join('')}</ul><p><a href="/jurisprudencia?q=${encodeURIComponent(tema ?? `art. ${a.numero} ${a.norma}`)}" rel="nofollow">Buscar decisões</a>. A busca não garante decisões que citem este artigo.</p><p><a href="/peticao">Gerar petição com IA</a>. Recurso sujeito ao plano e às cotas de IA.</p></main>`;
}