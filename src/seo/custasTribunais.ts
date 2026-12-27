/** Public copy is shared by React, crawler HTML and discovery. No new court has approved rates. */
export type SiglaCustas = 'TJSP' | 'TJRS' | 'TJPR' | 'TJMG' | 'TJRJ';
export interface AtoCustas { id: string; titulo: string; desc: string; baseLabel: string | null; litisconsorcio: boolean }
export interface TribunalCustasPublico {
  tribunal: SiglaCustas; uf: string; path: string; publicado: true;
  title: string; description: string; seoTitle: string; seoDescription: string;
  lei: string; tabelaOficialUrl: string | null; ultimaConferencia: string | null; responsavelConferencia: string | null;
  unidadeFiscal: string | null; criterioFiscalDescricao: string; litisconsorcioDescricao: string;
  emissaoUrl: string; atos: readonly AtoCustas[];
  features: string[]; keywords: string[];
  sections: {title: string; text: string}[]; faq: {question: string; answer: string}[];
}
export const ATOS_TJSP = [
  {
    id: "distribuicao_acao",
    titulo: "Distribuir ação",
    desc: "Taxa judiciária inicial sobre o valor da causa.",
    baseLabel: "Valor da causa (R$)",
    litisconsorcio: true,
  },
  {
    id: "execucao_titulo_extrajudicial",
    titulo: "Distribuir execução de título extrajudicial",
    desc: "Execução fundada em título executivo extrajudicial.",
    baseLabel: "Valor da causa (R$)",
    litisconsorcio: true,
  },
  {
    id: "cumprimento_sentenca",
    titulo: "Instaurar cumprimento de sentença",
    desc: "Incide sobre o valor do crédito a satisfazer.",
    baseLabel: "Valor do crédito a satisfazer (R$)",
    litisconsorcio: false,
  },
  {
    id: "preparo_apelacao",
    titulo: "Preparo de apelação",
    desc: "Sobre a condenação líquida ou, na ausência de pedido condenatório, sobre o valor da causa atualizado.",
    baseLabel: "Valor da condenação ou da causa atualizado (R$)",
    litisconsorcio: false,
  },
  {
    id: "agravo_instrumento",
    titulo: "Agravo de instrumento",
    desc: "Valor fixo em UFESPs, independente do valor da causa.",
    baseLabel: null,
    litisconsorcio: false,
  },
] as const;


export const TJSP_PUBLICO: TribunalCustasPublico = {
  "title": "Calculadora de custas processuais do TJSP",
  "description": "Calcule a taxa judiciária do TJSP com a regra vigente na data do ato, a UFESP correta, piso de 5 e teto de 3.000 UFESPs, isenções e litisconsórcio, com memória de cálculo e base legal.",
  "seoTitle": "Custas processuais do TJSP",
  "seoDescription": "Taxa judiciária do TJSP pela Lei 11.608/2003: 1,5% do valor da causa, UFESP vigente, piso de 5 e teto de 3.000 UFESPs, com memória de cálculo detalhada.",
  "tribunal": "TJSP",
  "uf": "SP",
  "path": "/calculadoras/custas-tjsp",
  "publicado": true,
  "lei": "Lei estadual 11.608/2003, com redação da Lei estadual 17.785/2023",
  "ultimaConferencia": null,
  "responsavelConferencia": null,
  "tabelaOficialUrl": null,
  "unidadeFiscal": "UFESP",
  "criterioFiscalDescricao": "A alíquota vem da data do ato; a UFESP aplicada é a vigente no primeiro dia do mês do recolhimento. Por padrão, igual à data do ato.",
  "litisconsorcioDescricao": "No litisconsórcio ativo voluntário acrescentam-se 10 UFESPs a cada grupo de 10 autores (ou fração) que exceder.",
  "emissaoUrl": "https://portaldecustas.tjsp.jus.br/portaltjsp",
  "features": [
    "Regra vigente na data do ato (1% até 02/01/2024, 1,5% depois)",
    "UFESP do primeiro dia do mês do recolhimento",
    "Piso de 5 e teto de 3.000 UFESPs",
    "Isenções legais fundamentadas",
    "Memória de cálculo exportável em PDF e Word"
  ],
  "keywords": [
    "custas processuais TJSP",
    "taxa judiciária",
    "UFESP",
    "DARE-SP",
    "preparo de apelação",
    "Lei 11.608/2003"
  ],
  "sections": [
    {
      "title": "Como o TJSP calcula a taxa judiciária",
      "text": "A taxa judiciária estadual é regida pela Lei estadual 11.608/2003. Na distribuição da ação e na execução de título extrajudicial ela incide sobre o valor da causa; no cumprimento de sentença, sobre o valor do crédito a satisfazer; no preparo de apelação, sobre a condenação líquida ou, se não houver pedido condenatório, sobre o valor da causa atualizado. O agravo de instrumento tem valor fixo em UFESPs.\n\nEm qualquer hipótese o resultado nunca é inferior a 5 UFESPs nem superior a 3.000 UFESPs. A UFESP considerada é a vigente no primeiro dia do mês em que o recolhimento é feito, por isso a data do ato altera o valor devido na virada do ano."
    },
    {
      "title": "Litisconsórcio ativo",
      "text": "No litisconsórcio ativo voluntário acrescentam-se 10 UFESPs a cada grupo de 10 autores, ou fração, que exceder o primeiro grupo. A calculadora aplica esse acréscimo automaticamente quando o ato admite a regra."
    },
    {
      "title": "Isenções mais comuns",
      "text": "Estão dispensados do recolhimento os beneficiários da justiça gratuita (art. 98 do CPC), a União, os Estados, os Municípios, suas autarquias e fundações e o Ministério Público, além dos feitos isentos pela natureza, jurisdição de menores, acidentes do trabalho, alimentos até dois salários mínimos e os Juizados Especiais em primeiro grau. Marcada a isenção, o resultado sai zerado e com o fundamento indicado."
    },
    {
      "title": "A guia é sempre emitida no portal do tribunal",
      "text": "O recolhimento em São Paulo é feito por DARE-SP, com código de receita próprio da taxa judiciária. O Honorífico calcula o valor, mostra a memória e a base legal e leva você até o Portal de Custas do TJSP, a emissão, o vencimento e o pagamento da guia acontecem exclusivamente lá, e o valor deve ser conferido no ato da emissão.\n\nA taxa judiciária não é a única despesa do processo: diligência de oficial de justiça, porte de remessa e retorno, despesas postais e honorários periciais são recolhidos em guias próprias e não entram neste cálculo."
    }
  ],
  "faq": [
    {
      "question": "Qual o percentual das custas iniciais no TJSP?",
      "answer": "A taxa judiciária é de 1,5% sobre o valor da causa para atos praticados a partir de 03/01/2024; antes dessa data o percentual era de 1%. A calculadora aplica a regra vigente na data do ato informado."
    },
    {
      "question": "Existe valor mínimo e máximo?",
      "answer": "Sim. O recolhimento nunca é inferior a 5 UFESPs nem superior a 3.000 UFESPs, considerando a UFESP vigente no primeiro dia do mês do recolhimento."
    },
    {
      "question": "Como se calcula o preparo da apelação?",
      "answer": "Incide sobre o valor da condenação líquida; não havendo pedido condenatório, sobre o valor da causa atualizado. Os mesmos piso e teto em UFESPs se aplicam."
    },
    {
      "question": "Quem é isento das custas do TJSP?",
      "answer": "Beneficiários da justiça gratuita (art. 98 do CPC), União, Estados, Municípios, suas autarquias e fundações e o Ministério Público, além de feitos isentos pela natureza, como acidentes do trabalho, alimentos até dois salários mínimos e Juizados Especiais em primeiro grau."
    },
    {
      "question": "A calculadora emite a guia DARE-SP?",
      "answer": "Não. Ela apresenta o valor, a memória de cálculo e a base legal; a emissão e o pagamento da guia são feitos exclusivamente no Portal de Custas do TJSP, onde o valor deve ser conferido."
    }
  ]
  , atos: ATOS_TJSP
};

export const CUSTAS_TRIBUNAIS = [
  TJSP_PUBLICO,
  { tribunal: 'TJRS', uf: 'RS', path: '/calculadoras/custas-tjrs', publicado: false },
  { tribunal: 'TJPR', uf: 'PR', path: '/calculadoras/custas-tjpr', publicado: false },
  { tribunal: 'TJMG', uf: 'MG', path: '/calculadoras/custas-tjmg', publicado: false },
  { tribunal: 'TJRJ', uf: 'RJ', path: '/calculadoras/custas-tjrj', publicado: false },
] as const;
export const CUSTAS_PUBLICADOS: readonly TribunalCustasPublico[] = CUSTAS_TRIBUNAIS.filter((t): t is typeof TJSP_PUBLICO => t.publicado);
// TJSP retains its existing availability; new courts require complete reviewed metadata.
for (const t of CUSTAS_PUBLICADOS) {
  if (t.tribunal !== 'TJSP' && (!t.lei || !t.ultimaConferencia || !t.responsavelConferencia || !t.tabelaOficialUrl)) {
    throw new Error(`Metadados oficiais incompletos para ${t.tribunal}`);
  }
}
export function custasPorPath(path: string) { return CUSTAS_PUBLICADOS.find(t => t.path === path); }
export function custasPorTribunal(tribunal: string) { return CUSTAS_PUBLICADOS.find(t => t.tribunal === tribunal); }
export function custasJsonLd(t: TribunalCustasPublico) {
 const origin = 'https://honorifico.com.br';
 return [
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Início', item: origin + '/' },
    { '@type': 'ListItem', position: 2, name: 'Calculadoras', item: origin + '/calculadoras' },
    { '@type': 'ListItem', position: 3, name: t.title, item: origin + t.path },
  ] },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) },
 ];
}
