import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';
import { tokenHash } from '../_shared/trial-email-data.ts';
const reply = (data: unknown, status=200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type':'application/json','Cache-Control':'no-store' } });
Deno.serve(async req => {
  if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
  if(req.method!=='POST') return reply({error:'Método não permitido'},405);
  try {
    const parsed=z.object({token:z.string().regex(/^[a-f0-9]{64}$/)}).safeParse({token:new URL(req.url).searchParams.get('token') ?? (await req.json().catch(()=>null))?.token});
    // The mail app's unsubscribe button posts a form with the token in the address; the page posts JSON.
    if(!parsed.success) return reply({error:'Link de descadastro inválido'},400);
    const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const {data,error}=await db.from('trial_email_tokens').select('user_id').eq('token_hash',await tokenHash(parsed.data.token)).maybeSingle();
    if(error) throw error;
    if(!data) return reply({error:'Link de descadastro inválido'},400);
    const {error:updateError}=await db.from('profiles').update({trial_email_opted_out_at:new Date().toISOString()}).eq('user_id',data.user_id);
    if(updateError) throw updateError;
    return reply({message:'Você não receberá mais os e-mails do teste.'});
  } catch { return reply({error:'Não foi possível registrar o descadastro. Tente novamente.'},500); }
});
