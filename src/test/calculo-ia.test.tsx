import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildCalculoPrompt, resumoPeticaoCalculo } from '@/lib/calculoIA';
import { RescisaoCalc } from '@/components/calculators/RescisaoCalc';
import { PensaoCalc } from '@/components/calculators/PensaoCalc';
import Chat from '@/pages/Chat';

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/contexts/UserProfileContext', () => ({ useUserProfile: () => ({ isLawyer: false }) }));
vi.mock('@/components/AppHeader', () => ({ AppHeader: () => null }));
vi.mock('@/components/AppFooter', () => ({ AppFooter: () => null }));
vi.mock('@/components/LegalDisclaimer', () => ({ LegalDisclaimer: () => null }));
vi.mock('@/components/calculators/shared/GuestExportGate', () => ({ useGuestExportGate: () => ({ requireAccount: vi.fn() }) }));
vi.mock('@/components/calculators/shared/ParagrafoInicial', () => ({ ParagrafoInicial: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
vi.mock('@/components/SEO', () => ({ SEO: () => null }));
vi.mock('@/lib/track', () => ({ track: vi.fn() }));
vi.mock('@/hooks/useUsage', () => ({ notifyUsageConsumed: vi.fn() }));
afterEach(cleanup);

function Received() { const { state } = useLocation(); return <pre data-testid="received">{state.calculationPrompt}</pre>; }

describe('ponte do cálculo para IA', () => {
  it('não altera valores nem transforma estimativa em direito reconhecido', () => {
    const prompt = buildCalculoPrompt('contrato de experiência', resumoPeticaoCalculo({ valor: 1933.33, fatos: 'Prejuízo informado: R$ 600,00.' }));
    expect(prompt).toContain('1.933,33');
    expect(prompt).toContain('R$ 600,00');
    expect(prompt).toContain('não altere os valores calculados');
    expect(prompt).toContain('não trate uma estimativa como direito reconhecido');
  });

  it('rescisão leva salário e datas do cálculo concluído, não do formulário editado', async () => {
    render(<MemoryRouter initialEntries={['/?salario=3000&admissao=2025-01-01&demissao=2026-10-01']}><Routes><Route path="/" element={<RescisaoCalc />} /><Route path="/chat" element={<Received />} /></Routes></MemoryRouter>);
    await screen.findByRole('button', { name: 'Explicar este cálculo' });
    fireEvent.change(screen.getByLabelText('Salário bruto mensal (R$)'), { target: { value: '9000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Explicar este cálculo' }));
    expect(screen.getByTestId('received').textContent).toContain('3.000,00');
    expect(screen.getByTestId('received').textContent).not.toContain('Salário informado: R$ 9.000');
  });

  it('pensão leva renda e número de filhos do cálculo concluído', async () => {
    render(<MemoryRouter initialEntries={['/?renda=4000&filhos=2']}><Routes><Route path="/" element={<PensaoCalc />} /><Route path="/chat" element={<Received />} /></Routes></MemoryRouter>);
    await screen.findByRole('button', { name: 'Explicar este cálculo' });
    fireEvent.change(screen.getByLabelText(/Renda/), { target: { value: '8000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Explicar este cálculo' }));
    expect(screen.getByTestId('received').textContent).toContain('4.000,00');
    expect(screen.getByTestId('received').textContent).toContain('Número de filhos: 2');
  });

  it('abrir o Chat preenche a pergunta, mas não envia nem consome uma chamada', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<MemoryRouter initialEntries={[{ pathname: '/chat', state: { calculationPrompt: 'Explique o total de R$ 1.933,33.' } }]}><Chat /></MemoryRouter>);
    expect(await screen.findByRole('textbox', { name: 'Digite sua dúvida jurídica' })).toHaveValue('Explique o total de R$ 1.933,33.');
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});