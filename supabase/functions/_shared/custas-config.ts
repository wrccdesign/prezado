/** Typed court configuration. TJSP is the compatibility default for existing callers. */
export interface ConfigCustas {
  tribunal: string;
  uf: string;
  status: 'rascunho' | 'em_revisao' | 'publicado';
  unidade_fiscal_codigo: string | null;
  criterio_unidade_fiscal: 'primeiro_dia_mes_recolhimento' | 'data_ato' | 'exercicio_ato';
  isencoes: { flag: 'justica_gratuita' | 'parte_isenta' | 'natureza_isenta'; texto: string; componentes?: string[] }[];
  litisconsorcio: { grupo_autores: number; acrescimo_qtd: number; primeiro_grupo_coberto: boolean; componentes?: string[] } | null;
  avisos: { outras_guias?: string[]; emissao?: string; base_legal_isencao?: string };
}

export const TJSP_CONFIG: ConfigCustas = {
  tribunal: 'TJSP', uf: 'SP', status: 'publicado', unidade_fiscal_codigo: 'UFESP',
  criterio_unidade_fiscal: 'primeiro_dia_mes_recolhimento',
  isencoes: [
    { flag: 'justica_gratuita', texto: 'Beneficiário da justiça gratuita: isento do recolhimento (art. 5º, LXXIV, da CF e art. 98 do CPC).' },
    { flag: 'parte_isenta', texto: 'Parte isenta por qualidade: União, Estado, Município, respectivas autarquias e fundações e o Ministério Público (art. 6º da Lei Estadual 11.608/2003).' },
    { flag: 'natureza_isenta', texto: 'Feito isento pela natureza: jurisdição de menores, acidentes do trabalho, alimentos cuja prestação mensal não seja superior a 2 salários mínimos e ações de competência dos Juizados Especiais, somente em 1ª instância (art. 6º da Lei Estadual 11.608/2003).' },
  ],
  litisconsorcio: { grupo_autores: 10, acrescimo_qtd: 10, primeiro_grupo_coberto: true },
  avisos: {
    outras_guias: [
      'A DARE cobre apenas a taxa judiciária. Ela não abrange as demais despesas do processo.',
      'As despesas processuais (porte de remessa e retorno, diligências cartorárias e afins) são recolhidas em guia FEDTJ.',
      'As diligências do oficial de justiça são recolhidas em guia GRD, uma por ato de citação/intimação.',
    ],
    emissao: 'A DARE emitida vence em 5 dias corridos contados da emissão, prorrogando-se para o primeiro dia útil seguinte quando o vencimento cair em dia não útil.',
    base_legal_isencao: 'Art. 6º da Lei Estadual 11.608/2003; art. 98 do CPC; art. 5º, LXXIV, da CF.',
  },
};
