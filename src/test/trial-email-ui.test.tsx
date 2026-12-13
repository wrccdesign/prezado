import { fireEvent,render,screen,waitFor } from '@testing-library/react';
import { QueryClient,QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe,it,expect,vi,beforeEach } from 'vitest';
import { TrialEmailPreferences } from '@/components/TrialEmailPreferences';
import EmailUnsubscribe from '@/pages/EmailUnsubscribe';
import { HelmetProvider } from 'react-helmet-async';
const mocks=vi.hoisted(()=>({rpc:vi.fn(),invoke:vi.fn(),single:vi.fn()}));
vi.mock('@/contexts/AuthContext',()=>({useAuth:()=>({user:{id:'u'}})}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{rpc:mocks.rpc,functions:{invoke:mocks.invoke},from:()=>({select:()=>({eq:()=>({single:mocks.single})})})}}));
const wrap=(ui:React.ReactNode,path='/conta')=>render(<HelmetProvider><QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter></QueryClientProvider></HelmetProvider>);
beforeEach(()=>{vi.clearAllMocks();mocks.single.mockResolvedValue({data:{trial_email_consented_at:null,trial_email_opted_out_at:null},error:null});mocks.rpc.mockResolvedValue({error:null});});
describe('consentimento e descadastro',()=>{
 it('nunca presume consentimento e salva apenas escolha explícita',async()=>{
  wrap(<TrialEmailPreferences/>);const checkbox=await screen.findByRole('checkbox');expect(checkbox).not.toBeChecked();expect(mocks.rpc).not.toHaveBeenCalled();fireEvent.click(checkbox);
  await waitFor(()=>expect(mocks.rpc).toHaveBeenCalledWith('set_trial_email_preference',{p_enabled:true}));
 });
 it('abrir o link não descadastra automaticamente, exige ação e não login',async()=>{
  mocks.invoke.mockResolvedValue({data:{message:'ok'},error:null});wrap(<EmailUnsubscribe/>,`/email/descadastro?token=${'a'.repeat(64)}`);
  expect(mocks.invoke).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Não receber e-mails do teste'}));
  await screen.findByRole('status');expect(mocks.invoke).toHaveBeenCalledWith('trial-email-unsubscribe',{body:{token:'a'.repeat(64)}});
 });
 it('token inválido não permite operação',()=>{wrap(<EmailUnsubscribe/>,'/email/descadastro?token=invalid');expect(screen.queryByRole('button')).not.toBeInTheDocument();expect(mocks.invoke).not.toHaveBeenCalled();});
});
