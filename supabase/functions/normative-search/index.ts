import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';
import { requireUser } from '../_shared/auth.ts';
import { buscarArtigos } from '../_shared/normative-search.ts';
import { AVISO_NORMATIVO } from '../_shared/normative.ts';
const schema = z.object({ consulta: z.string().trim().min(2).max(2000), norma: z.enum(['cf', 'cpc', 'cc', 'clt', 'cdc', 'oab', 'inq', 'cp', 'cpp', 'ec141', 'd13173', 'p2041']).optional() });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);
  const auth = await requireUser(req);
  if (auth instanceof Response) return json({ error: 'Entre na sua conta para consultar a legislação.' }, 401);
  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: 'Solicitação inválida.' }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: 'Informe um artigo ou termo com 2 a 2000 caracteres e uma norma válida.' }, 400);
  try { return json({ artigos: await buscarArtigos(parsed.data.consulta, parsed.data.norma), aviso: AVISO_NORMATIVO }); }
  catch { return json({ error: 'A consulta à legislação está indisponível. Tente novamente.' }, 503); }
});
