import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RescisaoCalc } from '@/components/calculators/RescisaoCalc';
import { CorrecaoCalc } from '@/components/calculators/CorrecaoCalc';
import { calculatorSiteUrl, embedEventContext, embedSnippet, isEmbedCalculator, partnerCode } from '@/lib/calculatorEmbed';
import { track } from '@/lib/track';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('@/components/calculators/shared/GuestExportGate', () => ({ useGuestExportGate: () => ({ isAuthenticated: false, requireAccount: vi.fn() }) }));
vi.mock('@/hooks/useUsage', () => ({ notifyUsageConsumed: vi.fn() }));
afterEach(() => { cleanup(); window.history.replaceState({}, '', '/'); });
beforeEach(() => {
  invoke.mockResolvedValue({ data: { valor_original: 10000, valor_corrigido: 11000, juros: 100, multa: 0, honorarios: 0, total: 11100, memoria: [], meses_faltantes: [], fonte: 'BCB', ultima_sincronizacao: null, base_legal: [] }, error: null });
});
describe('calculadoras incorporáveis', () => {
  it('aceita só as duas calculadoras e identificadores sem endereços ou código', () => {
    expect(isEmbedCalculator('rescisao')).toBe(true);
    expect(isEmbedCalculator('correcao')).toBe(true);
    expect(isEmbedCalculator('prazo')).toBe(false);
    expect(partnerCode('faculdade-1')).toBe('faculdade-1');
    expect(partnerCode('https://site.com')).toBe('sem-parceiro');
    expect(partnerCode('\" onload=alert(1)')).toBe('sem-parceiro');
    expect(partnerCode('a'.repeat(65))).toBe('sem-parceiro');
    expect(embedSnippet('rescisao', '<script>')).not.toContain('<script>');
  });
  it('mantém parâmetros e atribuição no link fixo do Honorífico', () => {
    const url = new URL(calculatorSiteUrl('rescisao', { salario: '3000', admissao: '2025-01-01' }, 'faculdade-1'));
    expect(url.origin).toBe('https://honorifico.com.br');
    expect(url.pathname).toBe('/calculadoras/rescisao-trabalhista');
    expect(url.searchParams.get('salario')).toBe('3000');
    expect(url.searchParams.get('utm_source')).toBe('faculdade-1');
    expect(url.searchParams.get('utm_medium')).toBe('embed');
  });
  it('mede apenas embeds conhecidos sem incluir valores pessoais no contexto', () => {
    expect(embedEventContext('/chat', '?parceiro=x')).toEqual({});
    expect(embedEventContext('/incorporar/prazo', '?parceiro=x')).toEqual({});
    expect(embedEventContext('/incorporar/rescisao', '?parceiro=faculdade&salario=3000')).toEqual({ incorporado: true, parceiro: 'faculdade' });
    window.history.replaceState({}, '', '/incorporar/rescisao?parceiro=faculdade&salario=3000');
    window.gtag = vi.fn();
    track('calc_completed', { calculadora: 'rescisao' });
    expect(window.gtag).toHaveBeenCalledWith('event', 'calc_completed', expect.objectContaining({ incorporado: true, parceiro: 'faculdade' }));
    expect(window.gtag).not.toHaveBeenCalledWith('event', 'calc_completed', expect.objectContaining({ salario: '3000' }));
  });
  it('rescisão usa o resultado concluído no link, não o formulário editado', async () => {
    render(<MemoryRouter initialEntries={['/incorporar/rescisao?parceiro=faculdade&salario=3000&admissao=2025-01-01&demissao=2026-10-01']}><RescisaoCalc embedded /></MemoryRouter>);
    const link = await screen.findByRole('link', { name: 'Abrir este resultado no Honorífico para exportar ou usar IA' });
    fireEvent.change(screen.getByLabelText('Salário bruto mensal (R$)'), { target: { value: '9000' } });
    expect(new URL(link.getAttribute('href')!).searchParams.get('salario')).toBe('3000');
    expect(screen.queryByRole('button', { name: 'Gerar Relatório PDF' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Explicar este cálculo' })).toBeNull();
  });
  it('correção preserva resultado e parceiro após atualizar a URL', async () => {
    render(<MemoryRouter initialEntries={['/incorporar/correcao?parceiro=faculdade&valor=10000&data_inicial=2024-01-15&data_final=2025-10-31']}><CorrecaoCalc embedded /></MemoryRouter>);
    const link = await screen.findByRole('link', { name: 'Abrir este resultado no Honorífico para exportar ou usar IA' });
    fireEvent.change(screen.getByLabelText('Valor original (R$)'), { target: { value: '20000' } });
    const url = new URL(link.getAttribute('href')!);
    expect(url.searchParams.get('valor')).toBe('10000');
    expect(url.searchParams.get('utm_source')).toBe('faculdade');
    expect(screen.queryByRole('button', { name: 'Exportar PDF' })).toBeNull();
  });
});
