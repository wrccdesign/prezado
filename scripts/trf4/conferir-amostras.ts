// Uso offline: bun scripts/trf4/conferir-amostras.ts pagina1.html pagina2.html
// Arquivos brutos ficam fora do projeto. Só métricas e hashes saem no resultado.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { lerPagina, conferirAmostra } from './fonte';
const paths = process.argv.slice(2);
if (paths.length !== 2) throw new Error('Informe duas amostras locais.');
const paginas = paths.map(path => lerPagina(new JSDOM(readFileSync(path, 'utf8')).window.document));
const primeira = conferirAmostra(paginas[0], '30/11/2026', '30/11/2026');
const repetidos = paginas[1].itens.filter(a => primeira.has(a.id)).length;
let erro: string | null = null;
try { conferirAmostra(paginas[1], '30/11/2026', '30/11/2026', primeira); }
catch (e) { erro = (e as Error).message; }
console.log(JSON.stringify({ paginas: paginas.map(p => ({ pagina: p.pagina, paginas: p.paginas, total: p.total, itens: p.itens.length,
  publicacoes: [...new Set(p.itens.map(a => a.publicacao))], tipos: [...new Set(p.itens.map(a => a.tipo))],
  ementas_completas: p.itens.filter(a => a.ementa.length > 0).length, dispositivos_completos: p.itens.filter(a => a.decisao.length > 0).length,
  campos_ausentes: { classe: p.itens.filter(a => !a.classe).length, uf: p.itens.filter(a => !a.uf).length, orgao: p.itens.filter(a => !a.orgao).length, relator: p.itens.filter(a => !a.relator).length },
  sha256_ementa_amostra: createHash('sha256').update(p.itens[0]?.ementa ?? '').digest('hex') })), repetidos, erro }, null, 2));
