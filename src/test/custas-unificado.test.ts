import { describe, expect, it } from 'vitest';
import { calcularCustas, parseData, type RegraCustas, type FaixaCustas, type UnidadeFiscal } from '../../supabase/functions/_shared/custas-engine';
import { TJSP_CONFIG, type ConfigCustas } from '../../supabase/functions/_shared/custas-config';
import { CUSTAS_PUBLICADOS, CUSTAS_TRIBUNAIS, custasPorPath, TJSP_PUBLICO } from '@/seo/custasTribunais';
import { ROUTE_META } from '@/seo/routeMeta';
import { ROUTE_CONTENT, renderRouteContent } from '@/seo/routeContent';
import { buildSitemaps } from '@/seo/sitemap';
import { withDiscoveryIndex } from '@/seo/discovery';

// Fictional figures exercise mathematical contracts, never court rates.
const config: ConfigCustas = { tribunal: 'TESTE', uf: 'XX', status: 'publicado', unidade_fiscal_codigo: null,
  criterio_unidade_fiscal: 'data_ato', isencoes: [], litisconsorcio: null, avisos: {} };
const base: RegraCustas = { id: 'regra', tribunal: 'TESTE', uf: 'XX', tipo_ato: 'inicial', base_calculo: 'valor_causa', modelo: 'percentual',
  componente: 'custas', componente_rotulo: 'Custas de teste', aliquota: 2, valor_fixo_qtd: null, unidade_fiscal: 'BRL', piso_qtd: null, teto_qtd: null,
  tipo_guia: 'TESTE', codigo_receita: null, url_emissao: null, vigencia_inicio: '2026-01-01', vigencia_fim: null, fonte_normativa: 'Fonte fictícia de teste', observacoes: null };
const input = { tribunal: 'TESTE', tipo_ato: 'inicial', valor_base: 1000, data_ato: '2026-06-20' };
const calc = (regras: RegraCustas[] = [base], cfg = config, faixas: FaixaCustas[] = [], valor = 1000, unidades: UnidadeFiscal[] = []) => calcularCustas({ ...input, valor_base: valor }, regras, unidades, cfg, faixas);
const faixas: FaixaCustas[] = [
 { regra_id: 'regra', ordem: 1, limite_inferior: 0, limite_superior: 1000, unidade_limite: 'BRL', valor_qtd: 50, aliquota_excedente: null },
 { regra_id: 'regra', ordem: 2, limite_inferior: 1000, limite_superior: null, unidade_limite: 'BRL', valor_qtd: 100, aliquota_excedente: 1 },
];

describe('motor unificado, contratos fictícios', () => {
 it('percentual com piso em reais', () => expect(calc([{ ...base, piso_qtd: 30 }]).valor_devido).toBe(30));
 it('percentual com teto em reais', () => expect(calc([{ ...base, teto_qtd: 15 }]).valor_devido).toBe(15));
 it('valor fixo em reais não precisa de unidade fiscal', () => expect(calc([{ ...base, modelo: 'fixo', base_calculo: 'fixo', valor_fixo_qtd: 40 }]).valor_devido).toBe(40));
 it('escolhe a primeira faixa sem somar faixas anteriores', () => expect(calc([{ ...base, modelo: 'faixas' }], config, faixas, 999).valor_devido).toBe(50));
 it('limite inferior inclusivo e superior exclusivo não duplica faixa', () => expect(calc([{ ...base, modelo: 'faixas' }], config, faixas, 1000).valor_devido).toBe(100));
 it('percentual incide só no excedente da faixa', () => expect(calc([{ ...base, modelo: 'faixas' }], config, faixas, 2000).valor_devido).toBe(110));
 it('faixa ausente não é convertida em zero', () => expect(() => calc([{ ...base, modelo: 'faixas' }])).toThrow(/faixa/));
 it('sobreposição de faixas é recusada', () => expect(() => calc([{ ...base, modelo: 'faixas' }], config, [...faixas, { ...faixas[1], limite_inferior: 500 }])).toThrow(/faixa/));
 it('componentes somados e fundo dependente com base explícita', () => {
   const r = calc([{ ...base, componente: 'fundo', base_calculo: 'componentes', base_componentes: ['custas','distribuicao'], aliquota: 10 }, base,
     { ...base, id: 'dist', componente: 'distribuicao', modelo: 'fixo', base_calculo: 'fixo', valor_fixo_qtd: 30 }]);
   expect(r.componentes?.map(c => c.valor)).toEqual([20,30,5]);
   expect(r.valor_devido).toBe(55);
   expect(r.memoria.at(-1)?.valor).toBe(55);
 });
 it('dependência inexistente não produz total parcial', () => expect(() => calc([{ ...base, base_calculo: 'componentes', base_componentes: ['ausente'] }])).toThrow(/Dependência/));
 it('ciclo de componentes é recusado', () => expect(() => calc([{ ...base, base_calculo: 'componentes', base_componentes: ['fundo'] }, { ...base, componente: 'fundo', base_calculo: 'componentes', base_componentes: ['custas'] }])).toThrow(/circular/));
 it.each(['rascunho','em_revisao'] as const)('status %s não calcula', status => expect(() => calc([base], { ...config, status })).toThrow(/não disponível/));
 it('regra vigente é selecionada por componente e data', () => expect(calc([{ ...base, vigencia_fim: '2026-05-31', aliquota: 9 }, { ...base, vigencia_inicio: '2026-06-01' }]).valor_devido).toBe(20));
 it('regra com vigência sobreposta é recusada', () => expect(() => calc([base, { ...base, vigencia_inicio: '2026-05-01' }])).toThrow(/sobrepostas/));
 it('isenção estadual não vaza do TJSP para o tribunal de teste', () => expect(calcularCustas({ ...input, parte_isenta: true },[base],[],config).valor_devido).toBe(20));
 it('isenção pode ser restrita a um componente', () => {
   const cfg = { ...config, isencoes: [{ flag: 'parte_isenta' as const, texto: 'Isenção fictícia', componentes: ['custas'] }] };
   const r = calcularCustas({ ...input, parte_isenta: true }, [base, { ...base, componente: 'dist', modelo: 'fixo', base_calculo: 'fixo', valor_fixo_qtd: 30 }], [], cfg);
   expect(r.valor_devido).toBe(30); expect(r.isento).toBe(false);
 });
 it('fundo com base zerada pela isenção de componentes continua em zero', () => {
   const cfg = { ...config, isencoes: [{ flag: 'parte_isenta' as const, texto: 'Isenção fictícia', componentes: ['custas'] }] };
   const r = calcularCustas({ ...input, parte_isenta: true }, [base,{ ...base, componente: 'fundo', base_calculo: 'componentes', base_componentes: ['custas'] }], [], cfg);
   expect(r.valor_devido).toBe(0);
 });
 it('data inválida não é normalizada silenciosamente', () => expect(() => parseData('2026-02-31')).toThrow(/válida/));
 it('valor fiscal na data do ato pode mudar dentro do mês', () => {
   const unidades = [{ codigo: 'U_TESTE', ano: 2026, valor: 10, vigencia_inicio: '2026-01-01', fonte_normativa: null },{ codigo: 'U_TESTE', ano: 2026, valor: 20, vigencia_inicio: '2026-06-15', fonte_normativa: null }];
   const regra = { ...base, unidade_fiscal: 'U_TESTE', base_calculo: 'fixo' as const, modelo: 'fixo' as const, valor_fixo_qtd: 2 };
   expect(calc([regra],config,[],1000,unidades).valor_devido).toBe(40);
   expect(calc([regra],{ ...config, criterio_unidade_fiscal: 'primeiro_dia_mes_recolhimento' },[],1000,unidades).valor_devido).toBe(20);
 });
 it('regra percentual sem alíquota não gera taxa fictícia zero', () => expect(() => calc([{ ...base, aliquota: null }])).toThrow(/Alíquota/));
});

describe('disponibilidade pública por tribunal', () => {
 it('só TJSP está liberado no registro', () => expect(CUSTAS_PUBLICADOS.map(t => t.tribunal)).toEqual(['TJSP']));
 for (const t of CUSTAS_TRIBUNAIS.filter(t => !t.publicado)) {
   it(`${t.tribunal} fica fora das rotas, sitemap e descoberta de IA`, () => {
     expect(custasPorPath(t.path)).toBeUndefined();
     expect(ROUTE_META.some(m => m.path === t.path)).toBe(false);
     expect(ROUTE_CONTENT[t.path]).toBeUndefined();
     expect(Object.values(buildSitemaps(ROUTE_META)).join('')).not.toContain(t.path);
     expect(withDiscoveryIndex('Editorial',ROUTE_META)).not.toContain(t.path);
   });
 }
 it('corpo estático e FAQ leem o conteúdo da tela, não a antiga alíquota recursal de 1%', () => {
   expect(ROUTE_CONTENT[TJSP_PUBLICO.path].faq).toEqual(TJSP_PUBLICO.faq);
   expect(renderRouteContent(TJSP_PUBLICO.path)).toContain('1,5%');
   expect(renderRouteContent(TJSP_PUBLICO.path)).not.toContain('1% na fase recursal');
 });
 it('configuração default do TJSP é publicada e não muda a unidade', () => { expect(TJSP_CONFIG.status).toBe('publicado'); expect(TJSP_CONFIG.unidade_fiscal_codigo).toBe('UFESP'); });
});
