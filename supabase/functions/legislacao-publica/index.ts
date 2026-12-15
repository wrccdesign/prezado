// Public read of official law text (CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP, CPP, EC 141, Decreto 13.173, Portaria MTE 2.041). No private data; service-role read stays inside the function.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';
import { buscarArtigos } from '../_shared/normative-search.ts';
import { AVISO_NORMATIVO } from '../_shared/normative.ts';
const schema = z.object({ consulta: z.string().trim().min(1).max(200), norma: z.enum(['cf', 'cpc', 'cc', 'clt', 'cdc', 'oab', 'inq', 'cp', 'cpp', 'ec141', 'd13173', 'p2041']).optional() });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' } });
  if (req.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);
  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: 'Solicitação inválida.' }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: 'Informe um artigo ou termo e uma norma válida.' }, 400);
  try {
    const artigos = await buscarArtigos(parsed.data.consulta, parsed.data.norma);
    return json({ artigos: artigos.map(({ id: _id, ...a }) => a), aviso: AVISO_NORMATIVO });
  } catch { return json({ error: 'A consulta à legislação está indisponível. Tente novamente.' }, 503); }
});
