// Etapa 2: private pilot and manual continuation only. No schedule is installed.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@4';
import { parseHTML } from 'npm:linkedom@0.18.12';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { coletar, erroArmazenamento } from './coleta.ts';
const Corpo = z.discriminatedUnion('acao', [
  z.object({ acao: z.literal('piloto'), inicio: z.iso.date(), fim: z.iso.date() }).strict(),
  z.object({ acao: z.literal('mensal') }).strict(),
  z.object({ acao: z.literal('continuar'), ciclo: z.uuid(), retomar: z.boolean().default(false) }).strict(),
]);
Deno.serve(async req => {
  const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Método não permitido.' },405);
  const denied = authenticateCronRequest(req); if (denied) return new Response(denied.body, { status: denied.status, headers: corsHeaders });
  const input = Corpo.safeParse(await req.json().catch(() => null));
  if (!input.success) return json({ error: input.error.flatten().fieldErrors },400);
  // Licensing approval is deliberately not inferred from a caller-controlled request.
  if (input.data.acao === 'mensal') return json({ error: 'Coleta mensal desligada; condições de reutilização e ativação aguardam aprovação.' },409);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const rpc = async (name: string, args: Record<string,unknown>) => { const r = await db.rpc(name,args); if (r.error) throw new Error(erroArmazenamento(r.error.message)); return r.data; };
  try {
    const value = input.data;
    const ciclo = value.acao === 'continuar' ? value.ciclo : await rpc('trf4_iniciar', { p_inicio: value.inicio, p_fim: value.fim, p_origem: 'piloto' });
    const result = await coletar(ciclo, value.acao === 'continuar' && value.retomar, { rpc, fetch, parse: html => parseHTML(html).document as unknown as Document,
      agora: Date.now, esperar: ms => new Promise(resolve => setTimeout(resolve,ms)) });
    return json({ ciclo, ...result }, result.status === 'interrompido' ? 502 : 200);
  } catch { return json({ error: 'Não foi possível iniciar ou registrar a execução.' },500); }
});
