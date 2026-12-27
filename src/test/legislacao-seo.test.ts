import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import snapshot from '@/seo/legislacaoSnapshot.json';
import { ARTIGOS_CHAVE, LEGISLACAO_CATALOG, MAX_LEGISLACAO_PAGES, artigoIndexavel, artigoPath, artigoLinks, artigosVizinhos, renderArtigoHtml } from '@/seo/legislacao';
import { buildSitemaps } from '@/seo/sitemap';
import { ROUTE_META } from '@/seo/routeMeta';
import { withDiscoveryIndex } from '@/seo/discovery';
import { CALCULADORA_SITUACOES } from '@/seo/calculadoraSituacoes';
import { renderRouteContent } from '@/seo/routeContent';

describe('legislação pública e descoberta', () => {
  it('publica somente o texto oficial validado, sem duplicar ou misturar ADCT', () => {
    expect(snapshot.length).toBe(1020);
    expect(snapshot.length).toBeLessThanOrEqual(MAX_LEGISLACAO_PAGES);
    expect(new Set(snapshot.map(artigoPath)).size).toBe(snapshot.length);
    for (const a of snapshot) {
      expect(createHash('sha256').update(a.texto).digest('hex')).toBe(a.texto_sha256);
      expect(a.fonte_url).toMatch(/^https:\/\/www\.planalto\.gov\.br\//);
      expect(LEGISLACAO_CATALOG.find(c => artigoPath(c) === artigoPath(a))?.texto_sha256).toBe(a.texto_sha256);
      expect(ROUTE_META.filter(m => m.path === artigoPath(a))).toHaveLength(1);
    }
  });
  it('art. 479 possui texto pronto e ligação explícita com calculadora e guia', () => {
    const a = snapshot.find(a => a.norma === 'clt' && a.numero === '479')!;
    expect(a.texto).toContain('metade');
    expect(renderArtigoHtml(a)).toContain('A captura não certifica vigência');
    expect(artigoLinks(a).map(l => l.to)).toEqual(['/calculadoras/rescisao-trabalhista/contrato-de-experiencia', '/guias/demissao-antecipada-contrato-de-experiencia']);
    expect(artigosVizinhos(a).map(a => a.numero)).toEqual(['478', '480']);
    expect(artigoLinks({ norma: 'clt', numero: '1' })).toEqual([]);
  });
  it('artigo curto ou revogado fica fora dos buscadores, do sitemap e do llms, sem sumir do site', () => {
    const meta = (numero: string) => ROUTE_META.find(m => m.path === `/legislacao/clt/${numero}`)!;
    const revogado = snapshot.find(a => a.norma === 'clt' && a.numero === '116')!;
    expect(revogado.texto).toContain('Revogado');
    expect(meta('116').noindex).toBe(true);
    expect(renderRouteContent('/legislacao/clt/116')).toContain('Revogado');
    expect(buildSitemaps(ROUTE_META)['sitemap-legislacao-clt.xml']).not.toContain('/legislacao/clt/116<');
    expect(buildSitemaps(ROUTE_META)['sitemap-legislacao-clt.xml']).toContain('/legislacao/clt/479<');
    expect(withDiscoveryIndex('', ROUTE_META)).not.toContain('/legislacao/clt/116)');
    expect(renderRouteContent('/legislacao/clt')).toContain('/legislacao/clt/116');
    // Artigo longo com um trecho revogado continua indexado; artigos curados nunca saem.
    expect(meta('477').noindex).toBe(false);
    for (const k of ARTIGOS_CHAVE) expect(artigoIndexavel(LEGISLACAO_CATALOG.find(c => c.norma === k.norma && c.numero === k.numero)!)).toBe(true);
    for (const numero of ['443', '445', '451', '481']) expect(meta(numero).noindex).toBe(false);
    expect(ROUTE_META.filter(m => !m.path.startsWith('/legislacao/clt/') && !m.path.startsWith('/calculadoras/')).some(m => m.noindex)).toBe(false);
  });
  it('mantém o texto aprovado no llms e gera um índice sem duplicações', () => {
    const output = withDiscoveryIndex('Texto aprovado.', ROUTE_META);
    expect(output.startsWith('Texto aprovado.')).toBe(true);
    expect(output).toContain('https://honorifico.com.br/legislacao/clt/479');
    expect(withDiscoveryIndex(output, ROUTE_META)).toBe(output);
    expect(() => withDiscoveryIndex('', Array(5001).fill(ROUTE_META[0]))).toThrow();
  });
  it('situações compartilham conteúdo e recursos gratuitos sem inventar regra de pensão', () => {
    for (const s of CALCULADORA_SITUACOES) {
      expect(ROUTE_META.some(m => m.path === s.path)).toBe(true);
      expect(renderRouteContent(s.path)).toContain(s.title);
    }
    expect(CALCULADORA_SITUACOES.find(s => s.preset === '2')?.faq[0].answer).toContain('não uma tabela legal obrigatória');
  });
});