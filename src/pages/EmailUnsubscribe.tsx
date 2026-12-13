import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
export default function EmailUnsubscribe(){
  const [params]=useSearchParams(); const token=params.get('token')??'';
  useEffect(()=>{document.querySelectorAll('link[rel="canonical"],script[data-static-ld]').forEach(el=>el.remove());},[]);
  const mutation=useMutation({mutationFn:async()=>{
    const {data,error}=await supabase.functions.invoke('trial-email-unsubscribe',{body:{token}});
    if(error||data?.error) throw new Error('Não foi possível registrar o descadastro. Confira o link ou tente novamente.'); return data;
  }});
  return <main className="min-h-screen bg-cream px-6 py-24 text-navy"><Helmet><title>Descadastro de e-mails | Honorífico</title><meta name="robots" content="noindex, follow"/><meta name="referrer" content="no-referrer"/></Helmet><div className="mx-auto max-w-xl"><h1 className="font-heading text-3xl">E-mails do teste de IA</h1>
    {mutation.isSuccess ? <p className="mt-6" role="status">Você não receberá mais os e-mails do teste. Sua conta e seu acesso continuam iguais.</p> : <><p className="mt-6">Você pode parar de receber as orientações do teste sem entrar na conta. Isso não cancela sua assinatura nem os e-mails necessários de segurança e cobrança.</p>{/^[a-f0-9]{64}$/.test(token)?<Button className="mt-6" disabled={mutation.isPending} onClick={()=>mutation.mutate()}>{mutation.isPending?'Registrando...':'Não receber e-mails do teste'}</Button>:<p className="mt-6" role="alert">Link de descadastro inválido. Use o link recebido no e-mail.</p>}{mutation.isError&&<p className="mt-4" role="alert">{mutation.error.message}</p>}</>}
    <Link to="/" className="mt-8 inline-block underline">Voltar ao Honorífico</Link></div></main>;
}
