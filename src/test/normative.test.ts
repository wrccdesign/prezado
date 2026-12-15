import { describe, it, expect } from 'vitest';
import { planejarBusca, blocoNormativo, citacaoNormativa, type ArtigoNormativo } from '../../supabase/functions/_shared/normative';
const artigo: ArtigoNormativo = { id:'1', norma_codigo:'cpc', secao:'principal', numero:'300', texto:'Art. 300. A tutela de urgência será concedida.', fonte_url:'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm', status_vigencia:'nao_verificada' };
describe('núcleo normativo', () => {
  it('consulta o artigo 300 do CPC sem misturar normas', () => {
    expect(planejarBusca('Quais requisitos do art. 300 do CPC?')).toMatchObject({ codigos:['cpc'], numeros:['300'], secao:'principal' });
  });
  it('preserva numeração com milhar e sufixo da CLT', () => {
    expect(planejarBusca('art. 1.012 do CPC').numeros).toEqual(['1012']);
    expect(planejarBusca('art. 611-A da CLT')).toMatchObject({ codigos:['clt'], numeros:['611-A'] });
  });
  it('não confunde artigo da CF com ADCT', () => {
    expect(planejarBusca('art. 10 do ADCT')).toMatchObject({ codigos:['cf'], secao:'adct' });
    expect(planejarBusca('art. 10 da CF').secao).toBe('principal');
  });
  it('aceita número direto com norma selecionada', () => {
    expect(planejarBusca('300', 'cpc')).toMatchObject({ codigos:['cpc'], numeros:['300'] });
  });
  it('não substitui uma busca vazia pela Constituição', () => {
    expect(planejarBusca('de')).toMatchObject({ numeros:[], termos:'' });
    expect(blocoNormativo([])).toContain('Não foram recuperados artigos');
  });
  it('cita o texto e URL exatos sem certificação de vigência', () => {
    expect(citacaoNormativa(artigo)).toBe(`Código de Processo Civil, art. 300:\n\n${artigo.texto}\n\nFonte: ${artigo.fonte_url}`);
    expect(blocoNormativo([artigo])).toContain('A coleta não certifica vigência');
    expect(blocoNormativo([artigo])).toContain(artigo.fonte_url);
  });
  it('sinaliza indisponibilidade sem bloquear a resposta existente', () => {
    expect(blocoNormativo([], true)).toContain('indisponível nesta resposta');
    expect(blocoNormativo([], true)).toContain('Não apresente outras referências como verificadas');
  });
  it('limita contexto e identifica texto parcial', () => {
    const texto = blocoNormativo([{...artigo, texto:'x'.repeat(40000)}]);
    expect(texto.length).toBeLessThan(20000);
    expect(texto).toContain('[Trecho parcial.');
    expect(texto).toContain(artigo.fonte_url);
  });
  it('reconhece a EC 141, o Decreto 13.173 e a Portaria MTE 2.041 sem confundir com a Constituição', () => {
    expect(planejarBusca('art. 6º da EC 141/2026')).toMatchObject({ codigos:['ec141'], numeros:['6'] });
    expect(planejarBusca('art. 5º do Decreto 13.173')).toMatchObject({ codigos:['d13173'], numeros:['5'] });
    expect(planejarBusca('art. 10 da Portaria MTE nº 2.041')).toMatchObject({ codigos:['p2041'], numeros:['10'] });
    expect(planejarBusca('art. 7º, XIII, da Constituição')).toMatchObject({ codigos:['cf'], numeros:['7'] });
  });
});
