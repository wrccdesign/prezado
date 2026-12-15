import { describe, expect, it } from 'vitest';
import { MINUTAS } from '@/data/minutas';
import { DOCUMENTOS_NECESSARIOS, DOCUMENTOS_NOTA, DOCUMENTOS_TITULO } from '@/seo/documentosNecessarios';
import { renderRouteContent } from '@/seo/routeContent';

describe('O que você vai precisar', () => {
  it('cada modelo de minuta e as páginas de rescisão e pensão têm lista de documentos', () => {
    const esperados = [...MINUTAS.map(m => `/modelos-de-minutas/${m.slug}`), '/calculadoras/rescisao-trabalhista', '/calculadoras/pensao-alimenticia'];
    expect(Object.keys(DOCUMENTOS_NECESSARIOS).sort()).toEqual(esperados.sort());
    for (const path of esperados) expect(DOCUMENTOS_NECESSARIOS[path].itens.length).toBeGreaterThanOrEqual(4);
  });

  it('a lista nunca se apresenta como fechada', () => {
    expect(DOCUMENTOS_NOTA).toContain('normalmente necessários');
    expect(DOCUMENTOS_NOTA).toContain('não exaustiva');
  });

  it('a versão sem JavaScript traz a mesma lista e a ressalva', () => {
    for (const [path, d] of Object.entries(DOCUMENTOS_NECESSARIOS)) {
      const html = renderRouteContent(path);
      // Um modelo ainda não tem corpo estático próprio; a lista aparece nele pela página em React.
      if (!html) { expect(path).toBe('/modelos-de-minutas/requerimento-transparencia-algoritmica'); continue; }
      expect(html).toContain(`<h2>${DOCUMENTOS_TITULO}</h2>`);
      expect(html).toContain(DOCUMENTOS_NOTA);
      expect(html).toContain(`<li>${d.itens[0]}</li>`);
    }
    expect(renderRouteContent('/calculadoras/prazo-processual')).not.toContain(DOCUMENTOS_TITULO);
  });
});
