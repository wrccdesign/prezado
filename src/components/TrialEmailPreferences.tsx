import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
export function TrialEmailPreferences() {
  const {user}=useAuth(); const client=useQueryClient();
  const key=['trial-email-preference',user?.id];
  const preference=useQuery({queryKey:key,enabled:!!user,queryFn:async()=>{
    const {data,error}=await supabase.from('profiles').select('trial_email_consented_at,trial_email_opted_out_at').eq('user_id',user!.id).single(); if(error) throw error; return data;
  }});
  const mutation=useMutation({mutationFn:async(enabled:boolean)=>{
    const {error}=await supabase.rpc('set_trial_email_preference',{p_enabled:enabled}); if(error) throw error;
  },onSuccess:()=>{client.invalidateQueries({queryKey:key});toast.success('Preferência de e-mails salva');},onError:()=>toast.error('Não foi possível salvar. Tente novamente.')});
  return <section className="mt-8 rounded-lg border border-border bg-background p-5" aria-labelledby="trial-email-title">
    <h2 id="trial-email-title" className="font-heading text-xl">E-mails do teste de IA</h2>
    <p className="mt-2 text-muted-foreground">Receba orientações nos dias 1, 5 e 7 do teste. É opcional e você pode parar a qualquer momento. As calculadoras continuam gratuitas.</p>
    {preference.isPending ? <p className="mt-3">Carregando preferência...</p> : preference.isError ? <p role="alert">Não foi possível carregar sua preferência.</p> : <label className="mt-4 flex items-start gap-3"><input type="checkbox" className="mt-1" checked={!!preference.data?.trial_email_consented_at && !preference.data?.trial_email_opted_out_at} disabled={mutation.isPending} onChange={e=>mutation.mutate(e.target.checked)}/><span>Quero receber os e-mails de orientação do teste de IA</span></label>}
  </section>;
}
