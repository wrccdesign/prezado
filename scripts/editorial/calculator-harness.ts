import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { filtroPostgrest, normalizarFiltros, rotuloFeriado } from '../../supabase/functions/_shared/feriados-filtro';
import { digest } from './checks';

/** Offline execution of the existing handler, not a second implementation of its legal algorithm.
 * Only project-owned source is evaluated. Dependencies are injected: no network, credentials or live quotas.
 */
export function calculatorHarness() {
  const source = readFileSync(resolve('supabase/functions/calcular-prazo/index.ts'), 'utf8');
  const imports = source.match(/^import .*;\s*$/gm) ?? [];
  if (imports.length !== 4) throw new Error('As dependências do motor mudaram: revisar o isolamento antes de executar.');
  const code = ts.transpileModule(source.replace(/^import .*;\s*$/gm, ''), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
  }).outputText;
  let handler: (req: Request) => Promise<Response>;
  const client = { from: (table: string) => {
    if (table !== 'feriados') throw new Error('Leitura inesperada do motor.');
    const query: any = {};
    for (const method of ['select', 'eq', 'gte', 'lte', 'or']) query[method] = () => query;
    query.range = async () => ({ data: [], error: null });
    query.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ count: 0, error: null }).then(resolve);
    return query;
  } };
  new Function('serve', 'createClient', 'requireQuotaOrGuest', 'normalizarFiltros', 'filtroPostgrest', 'rotuloFeriado', 'Deno', code)(
    (h: typeof handler) => { handler = h; }, () => client, async () => null,
    normalizarFiltros, filtroPostgrest, rotuloFeriado, { env: { get: () => undefined } },
  );
  if (!handler!) throw new Error('Motor não registrou o handler.');
  return { engineHash: digest(source), calculate: async (body: Record<string, unknown>) => {
    const response = await handler(new Request('https://offline.invalid', { method: 'POST', body: JSON.stringify(body) }));
    if (!response.ok) throw new Error(`Motor recusou o exemplo (${response.status}): ${await response.text()}`);
    return response.json();
  } };
}
