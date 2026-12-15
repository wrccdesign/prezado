import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { memoriaDatasSections, memoriaPrazoSections, LIMITE_PRAZO } from '@/lib/memoriaPrazoDatas';
import { DateCalc } from '@/components/calculators/DateCalc';

const requireAccount = vi.fn();
const exportToPDF = vi.fn();
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/components/calculators/shared/GuestExportGate', () => ({ useGuestExportGate: () => ({ requireAccount }) }));
vi.mock('@/lib/exportDocument', () => ({ exportToPDF: (...a: unknown[]) => exportToPDF(...a) }));
vi.mock('@/lib/track', () => ({ track: vi.fn() }));
afterEach(() => { cleanup(); requireAccount.mockReset(); exportToPDF.mockReset(); });

const resultado = {
  data_referencia: '2026-03-02', tipo_data: 'disponibilizacao', data_publicacao: '2026-03-03',
  data_inicio_contagem: '2026-03-04', data_vencimento: '2026-03-24', materia: 'civel', contagem: 'uteis',
  dias_excluidos: [{ data: '2026-03-07', motivo: 'sábado' }],
  cobertura: { estadual: true, municipal: true, forense: false },
  base_legal: ['CPC, art. 219', 'CPC, art. 224'],
};

describe('memória em PDF de prazo e datas', () => {
  it('prazo descreve as entradas capturadas e o resultado, sem recalcular', () => {
    const texto = memoriaPrazoSections(
      { tipoPrazo: 'Contestação', dias: 15, processo: 'eletrônico', uf: 'SP', tribunal: 'TJSP, Tribunal de Justiça de São Paulo' },
      resultado,
    ).map(s => `${s.heading}\n${s.body}`).join('\n');
    expect(texto).toContain('Tipo de prazo: Contestação');
    expect(texto).toContain('Data de referência: 02/03/2026 (disponibilização no DJe)');
    expect(texto).toContain('Vencimento: 24/03/2026');
    expect(texto).toContain('07/03/2026: sábado');
    expect(texto).toContain('CPC, art. 219');
    expect(texto).toContain('Sem calendário de suspensão forense cadastrado para TJSP');
  });

  it('prazo sempre avisa que não é intimação nem certidão de tempestividade', () => {
    const limites = memoriaPrazoSections({ tipoPrazo: 'Apelação', dias: 15, processo: 'físico', uf: 'RJ' }, resultado).find(s => s.heading === 'Limites');
    expect(limites?.body).toBe(LIMITE_PRAZO);
    expect(limites?.body).toContain('Não é intimação nem certidão de tempestividade');
  });

  it('datas leva operação, entradas, resultado e o limite de feriados nacionais', () => {
    const texto = memoriaDatasSections({ operacao: 'Somar ou subtrair dias', entradas: ['Data: 02/03/2026', 'Dias: 5'], resultado: '09/03/2026 (segunda-feira)', descartados: [{ data: '07/03/2026', motivo: 'sábado' }] })
      .map(s => s.body).join('\n');
    expect(texto).toContain('Dias: 5');
    expect(texto).toContain('09/03/2026 (segunda-feira)');
    expect(texto).toContain('07/03/2026: sábado');
    expect(texto).toContain('Não equivale à contagem de prazo processual do tribunal');
  });

  it('o resultado continua livre e o PDF passa pela conta gratuita', () => {
    render(<MemoryRouter><DateCalc /></MemoryRouter>);
    expect(screen.queryByRole('button', { name: 'Baixar PDF' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-03-02' } });
    fireEvent.change(screen.getByLabelText('Dias (negativo para subtrair)'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Calcular' }));
    expect(screen.getByText('09/03/2026 (segunda-feira)')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Baixar PDF' }));
    expect(requireAccount).toHaveBeenCalledTimes(1);
    expect(exportToPDF).not.toHaveBeenCalled();
    requireAccount.mock.calls[0][0]();
    expect(exportToPDF).toHaveBeenCalledWith('Memória de operação com datas', expect.any(Array), 'operacao-com-datas.pdf');
  });
});
