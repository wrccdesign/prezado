import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CalculadoraSituacaoLanding from '@/pages/calculators/CalculadoraSituacaoLanding';

vi.mock('@/components/calculators/CalculatorLanding', () => ({ CalculatorLanding: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/calculators/PrazoCalc', () => ({ PrazoCalc: ({ tipoPrazoInicial }: { tipoPrazoInicial: string }) => <output aria-label="Recurso selecionado">{tipoPrazoInicial}</output> }));
vi.mock('@/components/calculators/PensaoCalc', () => ({ PensaoCalc: () => null }));
vi.mock('@/pages/NotFound', () => ({ default: () => <output aria-label="Página inexistente">404</output> }));
afterEach(cleanup);

describe('páginas recursais reutilizam a opção correta da calculadora', () => {
  it.each([
    ['embargos-de-declaracao', 'embargos'],
    ['agravo-de-instrumento', 'agravo'],
    ['apelacao-civel', 'apelacao'],
    ['recurso-especial-extraordinario', 'especial'],
  ])('%s transmite o preset %s sem alterar o motor', (slug, preset) => {
    render(<MemoryRouter initialEntries={[`/calculadoras/prazo-processual/${slug}`]}><CalculadoraSituacaoLanding /></MemoryRouter>);
    expect(screen.getByLabelText('Recurso selecionado')).toHaveTextContent(preset);
  });
  it('não transforma uma página desconhecida em um prazo válido', () => {
    render(<MemoryRouter initialEntries={['/calculadoras/prazo-processual/nao-existe']}><CalculadoraSituacaoLanding /></MemoryRouter>);
    expect(screen.getByLabelText('Página inexistente')).toHaveTextContent('404');
    expect(screen.queryByLabelText('Recurso selecionado')).toBeNull();
  });
});
