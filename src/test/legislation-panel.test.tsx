import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LegislationPanel } from '@/components/petition/LegislationPanel';
const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user:{id:'test'}, session:{access_token:'test-only'} }) }));
function open(onCitar = vi.fn()) {
  render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><LegislationPanel onCitar={onCitar} /></QueryClientProvider>);
  fireEvent.change(screen.getByRole('textbox', { name:'Artigo ou termo' }), {target:{value:'art. 300'}});
  fireEvent.click(screen.getByRole('button', {name:'Consultar legislação'}));
  return onCitar;
}
describe('consulta da Bancada', () => {
  beforeEach(() => invoke.mockReset());
  it('insere o artigo e a fonte sem chamar geração', async () => {
    invoke.mockResolvedValue({data:{artigos:[{id:'1',norma_codigo:'cpc',secao:'principal',numero:'300',texto:'Art. 300. Texto oficial.',fonte_url:'https://www.planalto.gov.br/test',status_vigencia:'nao_verificada'}]},error:null});
    const citar=open();
    fireEvent.click(await screen.findByRole('button',{name:'Citar artigo na minuta'}));
    expect(citar).toHaveBeenCalledWith('Código de Processo Civil, art. 300:\n\nArt. 300. Texto oficial.\n\nFonte: https://www.planalto.gov.br/test');
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][0]).toBe('normative-search');
  });
  it('não inventa artigo quando a consulta não encontra nada', async () => {
    invoke.mockResolvedValue({data:{artigos:[]},error:null});
    const citar=open();
    await screen.findByText(/Nenhum artigo encontrado/);
    expect(citar).not.toHaveBeenCalled();
    expect(screen.queryByRole('button',{name:'Citar artigo na minuta'})).toBeNull();
  });
  it('exibe erro e mantém o termo para nova tentativa', async () => {
    invoke.mockResolvedValue({data:null,error:new Error('unavailable')});
    open();
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível consultar'));
    expect(screen.getByRole('textbox',{name:'Artigo ou termo'})).toHaveValue('art. 300');
  });
});
