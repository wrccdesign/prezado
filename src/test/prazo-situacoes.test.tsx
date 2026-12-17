import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CalculadoraSituacaoLanding from '@/pages/calculators/CalculadoraSituacaoLanding';
import { CALCULADORA_SITUACOES } from '@/seo/calculadoraSituacoes';
import { PRAZOS_TIPO } from '@/lib/prazosTipo';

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
    ['contrarrazoes-de-apelacao', 'contrarrazoes'],
    ['replica-a-contestacao', 'replica'],
    ['recurso-inominado', 'recurso_inominado'],
    ['embargos-a-execucao', 'embargos_execucao'],
    ['impugnacao-ao-cumprimento-de-sentenca', 'impugnacao_cumprimento'],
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

describe('opções de prazo usadas pelas páginas', () => {
  const tipo = (id: string) => PRAZOS_TIPO.find(p => p.id === id);
  it('toda página de prazo aponta para uma opção que existe na calculadora', () => {
    for (const s of CALCULADORA_SITUACOES.filter(x => x.calculator === 'prazo')) expect(tipo(s.preset), s.path).toBeDefined();
  });
  it('contrarrazões e réplica têm 15 dias e o recurso inominado tem 10', () => {
    expect(tipo('contrarrazoes')?.dias).toBe(15);
    expect(tipo('replica')?.dias).toBe(15);
    expect(tipo('recurso_inominado')?.dias).toBe(10);
  });
  it('embargos à execução e impugnação têm 15 dias e não partem da disponibilização no DJe', () => {
    for (const id of ['embargos_execucao', 'impugnacao_cumprimento']) {
      expect(tipo(id)?.dias).toBe(15);
      expect(tipo(id)?.termo).toBe('evento');
    }
    expect(PRAZOS_TIPO.filter(p => p.termo === 'evento').map(p => p.id)).toEqual(['embargos_execucao', 'impugnacao_cumprimento']);
  });
});
