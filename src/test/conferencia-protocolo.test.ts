import { describe, it, expect } from 'vitest';
import { extrairItens, conferirLei, conferirValor, fontePlanalto } from '@/lib/conferenciaProtocolo';
import type { ArtigoNormativo } from '../../supabase/functions/_shared/normative';
const artigo: ArtigoNormativo = { id:'1', norma_codigo:'cpc', secao:'principal', numero:'300', texto:'Art. 300. A tutela depende de elementos de prova.', fonte_url:'https://www.planalto.gov.br/lei', status_vigencia:'nao_verificada' };
describe('conferência antes do protocolo', () => {
  it('extrai apenas dias e valores expressos sem preencher o que falta', () => {
    const p = extrairItens('Prazo de 15 (quinze) dias úteis. Total R$ 1.234,56; principal R$ 500,00.');
    expect(p.prazos.map(x => x.valor)).toEqual([15]);
    expect(p.valores.map(x => x.valor)).toEqual([1234.56, 500]);
    expect(extrairItens('Resposta urgente e danos a apurar').valores).toEqual([]);
  });
  it('não confunde dados de fora do Planalto com fonte oficial', () => {
    const ref = extrairItens('art. 300 do CPC').referencias[0];
    expect(conferirLei(ref, [{...artigo, fonte_url:'https://planalto.gov.br.exemplo.com/lei'}]).sinal).toBe('nao_localizado');
    expect(fontePlanalto('javascript:alert(1)')).toBe(false);
  });
  it('só declara localização quando o artigo vem da fonte admitida', () => {
    expect(conferirLei(extrairItens('art. 300 do CPC').referencias[0], [artigo]).sinal).toBe('localizado');
    expect(conferirLei(extrairItens('art. 9999 do CPC').referencias[0], [artigo]).sinal).toBe('nao_localizado');
  });
  it('mantém ambiguidade e divergência como atenção, sem corrigir texto', () => {
    expect(conferirLei(extrairItens('art. 300').referencias[0], [artigo]).sinal).toBe('atencao');
    expect(conferirLei(extrairItens('art. 300 do CPC: “A tutela será sempre automática”').referencias[0], [artigo]).sinal).toBe('atencao');
  });
  it('não declara valor conferido quando falta índice ou há diferença', () => {
    expect(conferirValor(100, 100, 1)).toBe('nao_localizado');
    expect(conferirValor(100, NaN, 0)).toBe('nao_localizado');
    expect(conferirValor(100, 101, 0)).toBe('atencao');
    expect(conferirValor(100, 100, 0)).toBe('localizado');
  });
  it('informa limites em vez de esconder itens excedentes', () => {
    const p = extrairItens(Array.from({length:10}, (_,i) => `Prazo ${i+1} dias; R$ ${i+1},00`).join('\n'));
    expect(p.prazos).toHaveLength(8); expect(p.valores).toHaveLength(8); expect(p.numericosExcedentes).toBe(4);
  });
});
describe('minuta de exemplo', () => {
  it('é reconhecida sem peça real: três artigos da base, um inexistente, um prazo e um valor', async () => {
    const { MINUTA_EXEMPLO, MAX_MINUTA } = await import('@/lib/conferenciaProtocolo');
    const itens = extrairItens(MINUTA_EXEMPLO);
    expect(MINUTA_EXEMPLO.length).toBeLessThan(MAX_MINUTA);
    expect(MINUTA_EXEMPLO).toContain('EXEMPLO FICTÍCIO');
    expect(itens.referencias.map(r => r.chave)).toEqual(['cpc:principal:300:', 'cdc:principal:14:', 'cc:principal:389:', 'cpc:principal:9999:']);
    expect(itens.prazos.map(p => p.valor)).toEqual([15]);
    expect(itens.valores.map(v => v.valor)).toEqual([10000]);
  });
});
