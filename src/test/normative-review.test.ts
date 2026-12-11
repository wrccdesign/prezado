import { describe, expect, it } from 'vitest';
import { avaliarReferencia, extrairReferencias } from '@/lib/normativeReview';
import type { ArtigoNormativo } from '../../supabase/functions/_shared/normative';
const artigo: ArtigoNormativo = { id:'1', norma_codigo:'cpc', secao:'principal', numero:'300', texto:'Art. 300. A tutela de urgência será concedida quando houver elementos.', fonte_url:'https://www.planalto.gov.br/', status_vigencia:'nao_verificada' };
describe('revisão objetiva de citações', () => {
 it('reconhece lista e milhar com a norma explícita', () => {
  expect(extrairReferencias('arts. 300 e 335 do CPC; art. 1.009 do CPC; art. 58-A da CLT').referencias.map(r=>[r.norma,r.numero])).toEqual([['cpc','300'],['cpc','335'],['cpc','1009'],['clt','58-A']]);
 });
 it('não escolhe norma pelo número ou pelo assunto',()=> expect(extrairReferencias('art. 300: tutela de urgência').referencias[0].norma).toBeUndefined());
 it('separa ADCT e Constituição',()=>expect(extrairReferencias('art. 10 do ADCT; art. 10 da CF').referencias.map(r=>r.secao)).toEqual(['adct','principal']));
 it('não confunde CPC com Código Civil',()=>expect(extrairReferencias('art. 300 do Código de Processo Civil; art. 186 do Código Civil').referencias.map(r=>r.norma)).toEqual(['cpc','cc']));
 it('sinaliza referência ausente sem concluir revogação',()=>expect(avaliarReferencia({...extrairReferencias('art. 9999 do CPC').referencias[0]},[artigo]).estado).toBe('nao_encontrado'));
 it('não compara paráfrases sem aspas',()=>expect(avaliarReferencia(extrairReferencias('art. 300 do CPC: a urgência exige prova.').referencias[0],[artigo]).estado).toBe('localizado'));
 it('confere apenas trecho explícito e tolera espaços',()=>expect(avaliarReferencia(extrairReferencias('art. 300 do CPC: “A tutela de urgência  será concedida”').referencias[0],[artigo]).estado).toBe('trecho_localizado'));
 it('marca texto divergente sem substituir a minuta',()=>expect(avaliarReferencia(extrairReferencias('art. 300 do CPC: “A tutela é sempre automática para todos”').referencias[0],[artigo]).estado).toBe('trecho_divergente'));
 it('limita consultas e informa quantas ficaram fora',()=>{const p=extrairReferencias(Array.from({length:15},(_,i)=>`art. ${i+1} do CPC`).join('; '));expect(p.referencias).toHaveLength(12);expect(p.excedentes).toBe(3);});
});
