import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ConfiraProtocolo from '@/pages/ConfiraProtocolo';
const { invoke } = vi.hoisted(() => ({ invoke:vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({supabase:{functions:{invoke}}}));
vi.mock('@/contexts/AuthContext', () => ({useAuth:()=>({user:{id:'test'},session:{access_token:'test-only'}})}));
vi.mock('@/components/AppHeader', () => ({AppHeader:()=>null}));
vi.mock('@/components/AppFooter', () => ({AppFooter:()=>null}));
vi.mock('@/components/SEO', () => ({SEO:()=>null}));
vi.mock('@/lib/usageLimit', () => ({readFunctionError:async()=>({message:'Consulta indisponível'})}));
afterEach(cleanup); beforeEach(()=>invoke.mockReset());
function abrir(texto:string) {
 render(<MemoryRouter><QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><ConfiraProtocolo /></QueryClientProvider></MemoryRouter>);
 fireEvent.change(screen.getByLabelText('Peça ou minuta'),{target:{value:texto}});
 fireEvent.click(screen.getByRole('button',{name:'Conferir minuta'}));
}
describe('conferência da versão da minuta',()=>{
 it('não transforma indisponibilidade em artigo não localizado',async()=>{
  invoke.mockResolvedValue({data:null,error:new Error('offline')}); abrir('art. 300 do CPC');
  expect(await screen.findByRole('alert')).toHaveTextContent('Consulta indisponível');
  expect(screen.queryByText(/^Não localizado na base consultada com fonte/)).toBeNull();
 });
 it('não consulta artigo ambíguo nem inventa prazos e valores',async()=>{
  abrir('art. 300: tutela pedida');
  expect(await screen.findByText(/Norma não identificada. Informe a lei/)).toBeVisible();
  expect(invoke).not.toHaveBeenCalled();
  expect(screen.getByText(/Prazos não localizados no formato/)).toBeVisible();
 });
 it('retira as conferências após editar a minuta e envia só a referência',async()=>{
  invoke.mockResolvedValue({data:{artigos:[{id:'1',norma_codigo:'cpc',secao:'principal',numero:'300',texto:'Art. 300. Texto da compilação.',fonte_url:'https://www.planalto.gov.br/test',status_vigencia:'nao_verificada'}]},error:null});
  abrir('Dado privado do cliente. art. 300 do CPC');
  await screen.findByRole('link',{name:'Conferir artigo no Planalto'});
  expect(invoke).toHaveBeenCalledWith('normative-search',expect.objectContaining({body:{consulta:'art. 300',norma:'cpc'}}));
  fireEvent.change(screen.getByLabelText('Peça ou minuta'),{target:{value:'Nova peça'}});
  expect(screen.getByRole('status')).toHaveTextContent('A minuta mudou');
  expect(screen.queryByRole('link',{name:'Conferir artigo no Planalto'})).toBeNull();
 });
});