import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NormativeRadar } from '@/components/petition/NormativeRadar';
const { invoke }=vi.hoisted(()=>({invoke:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke}}}));
vi.mock('@/contexts/AuthContext',()=>({useAuth:()=>({user:{id:'test'},session:{access_token:'test-only'}})}));
const artigo={id:'1',norma_codigo:'cpc',secao:'principal',numero:'300',texto:'Art. 300. Texto oficial da compilação.',fonte_url:'https://www.planalto.gov.br/test',status_vigencia:'nao_verificada'};
function open(minuta='art. 300 do CPC') {
 const onCitar=vi.fn(); const client=new QueryClient({defaultOptions:{queries:{retry:false}}});
 const node=(text:string)=><QueryClientProvider client={client}><NormativeRadar minuta={text} onCitar={onCitar}/></QueryClientProvider>;
 const view=render(node(minuta));fireEvent.click(screen.getByRole('button',{name:'Revisar artigos citados'}));return {onCitar,view,node};
}
describe('Radar na minuta',()=>{
 beforeEach(()=>invoke.mockReset());
 it('consulta e insere somente por ação explícita',async()=>{
  invoke.mockResolvedValue({data:{artigos:[artigo]},error:null}); const {onCitar}=open();
  fireEvent.click(await screen.findByRole('button',{name:'Inserir texto oficial'}));
  expect(onCitar).toHaveBeenCalledWith(expect.stringContaining('Fonte: https://www.planalto.gov.br/test'));
  expect(invoke).toHaveBeenCalledWith('normative-search',expect.objectContaining({body:{consulta:'art. 300',norma:'cpc'}}));
 });
 it('invalida apresentação e inserção após edição',async()=>{
  invoke.mockResolvedValue({data:{artigos:[artigo]},error:null});const {view,node}=open();
  await screen.findByRole('button',{name:'Inserir texto oficial'});view.rerender(node('art. 335 do CPC'));
  expect(screen.getByRole('status')).toHaveTextContent('A minuta mudou');expect(screen.getByRole('button',{name:'Inserir texto oficial'})).toBeDisabled();
 });
 it('não consulta uma norma ambígua',async()=>{open('art. 300');await screen.findByText(/Informe a norma na minuta/);expect(invoke).not.toHaveBeenCalled();});
 it('não transforma falha de serviço em artigo ausente',async()=>{invoke.mockResolvedValue({data:null,error:new Error('offline')});open();await screen.findByRole('alert');expect(screen.queryByText(/Não localizado na base/)).toBeNull();});
});
