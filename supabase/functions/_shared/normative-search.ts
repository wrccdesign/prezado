import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { planejarBusca, type NormaCodigo, type ArtigoNormativo } from './normative.ts';
import { ARTIGOS_JORNADA, temaJornada } from './jornada.ts';
const COLUNAS = 'id,norma_codigo,secao,numero,texto,fonte_url,status_vigencia';
export async function buscarArtigos(consulta: string, filtro?: NormaCodigo): Promise<ArtigoNormativo[]> {
  const plano = planejarBusca(consulta, filtro);
  const jornada = !filtro && temaJornada(consulta);
  if (!plano.numeros.length && !plano.termos && !jornada) return [];
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  // Jornada, divisor e repouso: os artigos da transição entram sempre, antes da busca por texto.
  let fixos: ArtigoNormativo[] = [];
  if (jornada) {
    const pares = ARTIGOS_JORNADA.map(a => `and(norma_codigo.eq.${a.norma},numero.eq.${a.numero})`).join(',');
    const { data, error } = await admin.from('legislacao_artigos').select(COLUNAS).eq('secao', 'principal').or(pares);
    if (error) throw new Error('Não foi possível consultar a base normativa.');
    const ordem = (a: ArtigoNormativo) => ARTIGOS_JORNADA.findIndex(f => f.norma === a.norma_codigo && f.numero === a.numero);
    fixos = ((data ?? []) as ArtigoNormativo[]).sort((a, b) => ordem(a) - ordem(b));
  }
  if (!plano.numeros.length && !plano.termos) return fixos;
  let query = admin.from('legislacao_artigos').select(COLUNAS).eq('secao', plano.secao);
  if (plano.codigos.length) query = query.in('norma_codigo', plano.codigos);
  if (plano.numeros.length) query = query.in('numero', plano.numeros);
  else query = query.textSearch('search_tsv', plano.termos, { type: 'websearch', config: 'portuguese' });
  const { data, error } = await query.order('norma_codigo').order('numero').limit(8);
  if (error) throw new Error('Não foi possível consultar a base normativa.');
  const vistos = new Set(fixos.map(a => a.id));
  return [...fixos, ...((data ?? []) as ArtigoNormativo[]).filter(a => !vistos.has(a.id))].slice(0, 12);
}
