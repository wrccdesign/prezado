import { describe,it,expect } from 'vitest';
import { hasPaidEmailExclusion,trialEmailCandidate,tokenHash,newUnsubscribeToken } from '../../supabase/functions/_shared/trial-email-data';
const trial={id:'t',user_id:'u',environment:'live',status:'trialing',current_period_start:'2026-12-13',access_expires_at:'2026-12-20'};
describe('dados reais do envio',()=>{
 it('produção vem do ambiente live, preview nunca é produção',()=>{
  expect(trialEmailCandidate(trial,null,null,false).environment).toBe('production');
  expect(trialEmailCandidate({...trial,environment:'sandbox'},null,null,false).environment).toBe('preview');
 });
 it('conta sem consentimento ou confirmação permanece inelegível',()=>{
  const candidate=trialEmailCandidate(trial,null,{email:'teste@example.com'},false);
  expect(candidate.consentedAt).toBeNull(); expect(candidate.confirmed).toBe(false);
 });
 it('preserva retirada do consentimento, cancelamento e acesso pago',()=>{
  expect(trialEmailCandidate(trial,{trial_email_opted_out_at:'2026-12-13'},null,true)).toMatchObject({optedOut:true,paid:true,deleted:true});
  expect(trialEmailCandidate({...trial,status:'canceled'},null,{},false).optedOut).toBe(true);
 });
 it('exclui acesso pago sem vencimento e preserva exclusão até o fim do acesso',()=>{
  expect(hasPaidEmailExclusion([{plan_id:'escritorio',status:'active'}],Date.now())).toBe(true);
  expect(hasPaidEmailExclusion([{plan_id:'profissional',status:'active',current_period_end:'2020-01-01'}],Date.now())).toBe(false);
 });
 it('gera identificadores imprevisíveis e guarda somente o hash',async()=>{
  const a=newUnsubscribeToken(),b=newUnsubscribeToken(); expect(a).toMatch(/^[a-f0-9]{64}$/); expect(a).not.toBe(b);
  const hash=await tokenHash(a);expect(hash).not.toBe(a);expect(hash).toBe(await tokenHash(a));
 });
});
