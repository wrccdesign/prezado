import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { requireServiceRole } from '../_shared/auth.ts';
import { eligibleTrialEmail, processTrialEmail } from '../_shared/trial-email-workflow.ts';
import { hasPaidEmailExclusion, newUnsubscribeToken, tokenHash, trialEmailCandidate } from '../_shared/trial-email-data.ts';
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
Deno.serve(async req=>{
  if(req.method==='OPTIONS') return new Response('ok',{headers:corsHeaders});
  if(req.method!=='POST') return reply({error:'Método não permitido'},405);
  if(authenticateCronRequest(req) && requireServiceRole(req)) return reply({error:'Não autorizado'},401);
  try {
    const parsed=z.object({mode:z.enum(['dry-run','send']).default('dry-run')}).safeParse(await req.json());
    if(!parsed.success) return reply({error:'Solicitação inválida'},400);
    const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const {data:settings,error:settingsError}=await db.from('trial_email_settings').select('*').eq('id',true).single();
    if(settingsError) throw settingsError;
    if(!settings.enabled || !settings.activated_at) return reply({status:'disabled',sent:0});
    const now=new Date(); const activatedAt=new Date(settings.activated_at);
    const {data:trials,error}=await db.from('subscriptions').select('*').eq('access_type','trial').eq('environment','live').gte('current_period_start',settings.activated_at).in('status',['active','trialing']).order('current_period_start').limit(500);
    if(error) throw error;
    async function current(trialId:string) {
      const {data:t,error:e}=await db.from('subscriptions').select('*').eq('id',trialId).maybeSingle(); if(e) throw e; if(!t) return null;
      const [{data:p,error:pe},{data:u,error:ue},{data:subs,error:se}]=await Promise.all([
        db.from('profiles').select('trial_email_consented_at,trial_email_opted_out_at').eq('user_id',t.user_id).maybeSingle(),
        db.auth.admin.getUserById(t.user_id), db.from('subscriptions').select('access_type,status,access_expires_at,current_period_end,plan_id').eq('user_id',t.user_id).eq('environment','live').neq('access_type','trial')]);
      if(pe||ue||se) throw pe||ue||se;
      const paid=hasPaidEmailExclusion(subs??[],Date.now());
      return trialEmailCandidate(t,p,u.user,paid);
    }
    const store={
      claim:async(trialId:string,day:number)=>{const {error}=await db.from('trial_email_deliveries').insert({trial_id:trialId,user_id:trials!.find(t=>t.id===trialId)!.user_id,stage:day}); if(error?.code==='23505') return false; if(error) throw error; return true;},
      current,
      finish:async(trialId:string,day:number,state:string,messageId?:string)=>{const {error}=await db.from('trial_email_deliveries').update({status:state,provider_id:messageId,finished_at:new Date().toISOString()}).eq('trial_id',trialId).eq('stage',day); if(error) throw error;}
    };
    const provider={send:async(payload:any)=>{
      const key=Deno.env.get('LOVABLE_API_KEY'), connection=Deno.env.get('BREVO_API_KEY'); if(!key||!connection) throw new Error('Brevo não configurado');
      const response=await fetch('https://connector-gateway.lovable.dev/brevo/smtp/email',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${key}`,'X-Connection-Api-Key':connection},body:JSON.stringify(payload)});
      if(!response.ok){const details=await response.text(); console.error('Brevo',response.status,details); throw new Error(`Brevo ${response.status}: ${details}`);}
      return await response.json();
    }};
    const counts:Record<string,number>={};
    for(const t of trials??[]){
      const candidate=await current(t.id); if(!candidate||!eligibleTrialEmail(candidate,now,activatedAt)) continue;
      const token=newUnsubscribeToken();
      if(parsed.data.mode==='send'){const {error}=await db.from('trial_email_tokens').insert({token_hash:await tokenHash(token),user_id:t.user_id}); if(error) throw error;}
      const result=await processTrialEmail({candidate,now,activatedAt,mode:parsed.data.mode,store,provider,unsubscribeUrl:`https://honorifico.com.br/email/descadastro?token=${token}`,oneClickUrl:`${Deno.env.get('SUPABASE_URL')}/functions/v1/trial-email-unsubscribe?token=${token}`});
      if(result.status==='cancelled'){await store.finish(t.id,result.day,'cancelled');}
      counts[result.status]=(counts[result.status]??0)+1;
    }
    return reply({status:parsed.data.mode,counts});
  } catch(e){console.error('Trial email processing failed',e instanceof Error?e.message:'failure'); return reply({error:'Falha no processamento dos e-mails'},500);}
});
