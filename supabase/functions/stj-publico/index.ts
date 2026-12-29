// Public read of STJ rulings from the Open Data portal (CC-BY). Returns the ementa verbatim; rows flagged for
// personal-data review are never returned. The stj_* tables stay closed: the service-role read stays in here.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@4';
import { orgaosCompativeis } from './filtros.ts';

const SELO = 'Fonte: STJ – Dados Abertos (CC-BY)';
const ORGAOS = ['CORTE ESPECIAL', 'PRIMEIRA SEÇÃO', 'SEGUNDA SEÇÃO', 'TERCEIRA SEÇÃO', 'PRIMEIRA TURMA', 'SEGUNDA TURMA', 'TERCEIRA TURMA', 'QUARTA TURMA', 'QUINTA TURMA', 'SEXTA TURMA'] as const;
const schema = z.object({
  id: z.string().uuid().optional(),
  consulta: z.string().trim().max(500).optional(),
  orgao_julgador: z.string().trim().min(3).max(120).optional(),
  data_de: z.iso.date().optional(),
  data_ate: z.iso.date().optional(),
  orgao: z.enum(ORGAOS).optional(),
  pagina: z.number().int().min(1).max(2000).optional(),
  por_pagina: z.number().int().min(1).max(20).optional(),
}).strict();
const CAMPOS = 'id, numero_registro, numero_processo, sigla_classe, nome_orgao_julgador, ministro_relator, data_decisao, data_publicacao, ementa, tese_juridica, tema, fonte_url';

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);
  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: 'Solicitação inválida.' }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: 'Consulta inválida.', campos: z.flattenError(parsed.error).fieldErrors }, 400);
  const { id, consulta, orgao, orgao_julgador, data_de, data_ate, pagina = 1, por_pagina = 10 } = parsed.data;
  if (data_de && data_ate && data_de > data_ate) return json({ error: 'Período inválido.' }, 400);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  try {
    if (id) {
      const { data, error } = await admin.from('stj_acordaos')
        .select(`${CAMPOS}, referencias_legislativas, data_publicacao_original`)
        .eq('id', id).eq('privacidade_pendente', false).maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: 'Acórdão não encontrado.' }, 404);
      return json({ selo: SELO, acordao: data });
    }
    // MCP-specific filters must precede pagination, without opening table grants.
    // Missing fields remain eligible so the MCP can label the filter as unconfirmed.
    if (orgao_julgador || data_de || data_ate) {
      let q = admin.from('stj_acordaos').select(CAMPOS, { count: 'exact' }).eq('privacidade_pendente', false);
      if (consulta) q = q.textSearch('search_tsv', consulta, { type: 'websearch', config: 'portuguese' });
      if (orgao) q = q.eq('nome_orgao_julgador', orgao);
      if (orgao_julgador) {
        const compativeis = orgaosCompativeis(ORGAOS, orgao_julgador);
        q = compativeis.length
          ? q.or(`nome_orgao_julgador.is.null,nome_orgao_julgador.in.(${compativeis.map(o => `"${o}"`).join(',')})`)
          : q.is('nome_orgao_julgador', null);
      }
      if (data_de) q = q.or(`data_decisao.is.null,data_decisao.gte.${data_de}`);
      if (data_ate) q = q.or(`data_decisao.is.null,data_decisao.lte.${data_ate}`);
      const { data, error, count } = await q.order('data_decisao', { ascending: false, nullsFirst: false })
        .order('id').range((pagina - 1) * por_pagina, pagina * por_pagina - 1);
      if (error) throw error;
      return json({ selo: SELO, total: count ?? 0, pagina, por_pagina, itens: data ?? [] });
    }
    const { data, error } = await admin.rpc('stj_buscar_publico', {
      p_consulta: consulta || null, p_orgao: orgao ?? null, p_limite: por_pagina, p_offset: (pagina - 1) * por_pagina,
    });
    if (error) throw error;
    const linhas = (data ?? []) as Array<Record<string, unknown> & { total: number }>;
    return json({ selo: SELO, total: Number(linhas[0]?.total ?? 0), pagina, por_pagina, itens: linhas.map(({ total: _t, ...a }) => a) });
  } catch (e) {
    console.error('stj-publico:', e instanceof Error ? e.message : e);
    return json({ error: 'A consulta aos acórdãos do STJ está indisponível. Tente novamente.' }, 503);
  }
});
