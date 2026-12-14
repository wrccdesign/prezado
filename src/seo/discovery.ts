import type { RouteMeta } from './routeMeta';
import { LEGISLACAO_AVISO } from './legislacao';

const MARKER = '\n## Índice automático de páginas públicas\n';
/** Preserves approved editorial text; adds a finite index from the HTML registry. */
export function withDiscoveryIndex(editorial: string, all: Pick<RouteMeta, 'path' | 'title' | 'noindex'>[]) {
  const routes = all.filter(r => !r.noindex);
  if (routes.length > 5000) throw new Error('Limite do índice público excedido');
  const base = editorial.split(MARKER)[0].trimEnd();
  return `${base}\n${MARKER}\n${LEGISLACAO_AVISO}\n\nO cálculo é gratuito. Recursos de IA estão sujeitos ao plano e às cotas.\n\n${routes.map(r => `- [${r.title.replace(/ \| Honorífico$/, '')}](https://honorifico.com.br${r.path})`).join('\n')}\n`;
}