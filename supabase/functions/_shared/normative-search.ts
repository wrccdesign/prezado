import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { planejarBusca, type NormaCodigo, type ArtigoNormativo } from './normative.ts';
export async function buscarArtigos(consulta: string, filtro?: NormaCodigo): Promise<ArtigoNormativo[]> {
  const plano = planejarBusca(consulta, filtro);
  if (!plano.numeros.length && !plano.termos) return [];
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  let query = admin.from('legislacao_artigos').select('id,norma_codigo,secao,numero,texto,fonte_url,status_vigencia').eq('secao', plano.secao);
  if (plano.codigos.length) query = query.in('norma_codigo', plano.codigos);
  if (plano.numeros.length) query = query.in('numero', plano.numeros);
  else query = query.textSearch('search_tsv', plano.termos, { type: 'websearch', config: 'portuguese' });
  const { data, error } = await query.order('norma_codigo').order('numero').limit(8);
  if (error) throw new Error('Não foi possível consultar a base normativa.');
  return (data ?? []) as ArtigoNormativo[];
}
