export interface CalculadoraSituacao {
  path: string; base: string; calculator: string; preset: string;
  title: string; description: string; features: string[];
  faq: { question: string; answer: string }[];
  sections?: { title: string; text: string }[];
  sources?: { label: string; url: string }[];
}

const CPC = 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm';
const LIMITE_RECURSAL = 'Identifique a intimação válida nos autos. Disponibilização no DJe, publicação e ciência eletrônica não são a mesma data. Confira feriados locais, suspensões, prazo em dobro e regras específicas. O resultado não é intimação nem certidão de tempestividade.';

export const CALCULADORA_SITUACOES: CalculadoraSituacao[] = [
  {
    path: '/calculadoras/prazo-processual/contestacao-civel', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'contestacao',
    title: 'Calcular prazo de contestação cível',
    description: 'Conte o prazo de contestação com a calculadora gratuita. A regra inicial de 15 dias úteis precisa ser conferida conforme a citação, a audiência e o procedimento aplicável.',
    features: ['Disponibilização e publicação no DJe são datas diferentes', 'Contagem com feriados e suspensões cadastrados', 'Confira o termo inicial previsto no art. 335 do CPC'],
    faq: [{ question: 'Posso contar sempre da publicação?', answer: 'Não. O termo inicial da contestação depende da hipótese do art. 335 do CPC. A calculadora não substitui a identificação do evento processual correto.' }],
  },
  {
    path: '/calculadoras/prazo-processual/recurso-ordinario-trabalhista', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'recurso_ordinario',
    title: 'Calcular prazo de recurso ordinário trabalhista',
    description: 'Use a calculadora gratuita com a opção de recurso ordinário trabalhista e prazo inicial de 8 dias úteis. Confira a intimação e as suspensões do tribunal.',
    features: ['Opção de recurso ordinário selecionada ao abrir', 'Contagem em dias úteis na matéria trabalhista', 'Calendário do tribunal e termo inicial exigem conferência'],
    faq: [{ question: 'A calculadora confirma a tempestividade do recurso?', answer: 'Não. Ela estima o vencimento conforme as entradas e o calendário cadastrado. A conferência da intimação, das suspensões e das regras específicas continua necessária.' }],
  },
  {
    path: '/calculadoras/prazo-processual/apelacao-criminal', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'apelacao_penal',
    title: 'Calcular prazo de apelação criminal',
    description: 'Abra a calculadora gratuita na opção de apelação criminal, com prazo inicial de 5 dias corridos. Não confunda interposição com apresentação das razões.',
    features: ['Opção de apelação criminal selecionada ao abrir', 'Contagem penal em dias corridos', 'O prazo de razões deve ser examinado separadamente'],
    faq: [{ question: 'Os 5 dias incluem as razões da apelação?', answer: 'Não. Esta opção trata da interposição. O prazo e a forma de apresentação das razões dependem das regras do procedimento e precisam ser conferidos separadamente.' }],
  },
  {
    path: '/calculadoras/prazo-processual/embargos-de-declaracao', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'embargos',
    title: "Calcular prazo de embargos de declaração", description: "Conte o prazo de embargos de declaração: 5 dias úteis, como regra geral no CPC. Confira a intimação e o calendário do tribunal.",
    features: ["5 dias úteis como regra geral", "CPC, arts. 1.023 e 219", "Tipo de recurso selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "CPC, arts. 1.023 e 219. O art. 1.003 vincula a contagem à intimação da decisão. Na hipótese de publicação no DJe, confira a sequência do art. 224 do CPC." }, { title: "Exemplo de contagem", text: "Exemplo didático: disponibilização no DJe em 02/03/2026, publicação em 03/03 e início em 04/03. São 5 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 10/03/2026. Para reproduzir, selecione processo eletrônico, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "Embargos não são um recurso genérico para rediscutir o mérito. Confira o cabimento no art. 1.022 do CPC. O art. 1.026 prevê interrupção do prazo para interposição de recurso; a calculadora não recalcula automaticamente outros recursos depois do julgamento." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: "O resultado confirma que o recurso está no prazo?", answer: LIMITE_RECURSAL }, { question: "A calculadora escolhe a data de intimação por mim?", answer: "Não. O tipo de recurso vem selecionado, mas a data de referência e o calendário devem ser informados conforme os autos. O exemplo é didático, não uma data preenchida para o seu caso." }],
  },
  {
    path: '/calculadoras/prazo-processual/agravo-de-instrumento', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'agravo',
    title: "Calcular prazo de agravo de instrumento", description: "Conte o prazo de agravo de instrumento: 15 dias úteis, como regra geral no CPC. Confira a intimação e o calendário do tribunal.",
    features: ["15 dias úteis como regra geral", "CPC, arts. 1.003, § 5º, e 219", "Tipo de recurso selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "CPC, arts. 1.003, § 5º, e 219. O art. 1.003 vincula a contagem à intimação da decisão. Na hipótese de publicação no DJe, confira a sequência do art. 224 do CPC." }, { title: "Exemplo de contagem", text: "Exemplo didático: disponibilização no DJe em 02/03/2026, publicação em 03/03 e início em 04/03. São 15 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 24/03/2026. Para reproduzir, selecione processo eletrônico, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "O prazo não confirma o cabimento do agravo. Confira a decisão impugnada, o art. 1.015 do CPC e a jurisprudência aplicável. Verifique também os documentos exigidos e as particularidades dos autos eletrônicos." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: "O resultado confirma que o recurso está no prazo?", answer: LIMITE_RECURSAL }, { question: "A calculadora escolhe a data de intimação por mim?", answer: "Não. O tipo de recurso vem selecionado, mas a data de referência e o calendário devem ser informados conforme os autos. O exemplo é didático, não uma data preenchida para o seu caso." }],
  },
  {
    path: '/calculadoras/prazo-processual/apelacao-civel', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'apelacao',
    title: "Calcular prazo de apelação cível", description: "Conte o prazo de apelação cível: 15 dias úteis, como regra geral no CPC. Confira a intimação e o calendário do tribunal.",
    features: ["15 dias úteis como regra geral", "CPC, arts. 1.003, § 5º, e 219", "Tipo de recurso selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "CPC, arts. 1.003, § 5º, e 219. O art. 1.003 vincula a contagem à intimação da decisão. Na hipótese de publicação no DJe, confira a sequência do art. 224 do CPC." }, { title: "Exemplo de contagem", text: "Exemplo didático: disponibilização no DJe em 02/03/2026, publicação em 03/03 e início em 04/03. São 15 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 24/03/2026. Para reproduzir, selecione processo eletrônico, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "Esta página trata de apelação cível, não de apelação criminal. Confira o preparo, quando exigido, e as regras do art. 1.007 do CPC. Cabimento, efeitos e admissibilidade precisam ser examinados separadamente." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: "O resultado confirma que o recurso está no prazo?", answer: LIMITE_RECURSAL }, { question: "A calculadora escolhe a data de intimação por mim?", answer: "Não. O tipo de recurso vem selecionado, mas a data de referência e o calendário devem ser informados conforme os autos. O exemplo é didático, não uma data preenchida para o seu caso." }],
  },
  {
    path: '/calculadoras/prazo-processual/recurso-especial-extraordinario', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'especial',
    title: "Calcular prazo de recurso especial ou extraordinário", description: "Conte o prazo de recurso especial ou extraordinário: 15 dias úteis, como regra geral no CPC. Confira a intimação e o calendário do tribunal.",
    features: ["15 dias úteis como regra geral", "CPC, arts. 1.003, § 5º, e 219", "Tipo de recurso selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "CPC, arts. 1.003, § 5º, e 219. O art. 1.003 vincula a contagem à intimação da decisão. Na hipótese de publicação no DJe, confira a sequência do art. 224 do CPC." }, { title: "Exemplo de contagem", text: "Exemplo didático: disponibilização no DJe em 02/03/2026, publicação em 03/03 e início em 04/03. São 15 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 24/03/2026. Para reproduzir, selecione processo eletrônico, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "Recurso especial e recurso extraordinário têm fundamentos e requisitos diferentes. A contagem não verifica prequestionamento, admissibilidade nem requisitos próprios de cada recurso. Confira a decisão recorrida e as normas aplicáveis antes do protocolo." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: "O resultado confirma que o recurso está no prazo?", answer: LIMITE_RECURSAL }, { question: "A calculadora escolhe a data de intimação por mim?", answer: "Não. O tipo de recurso vem selecionado, mas a data de referência e o calendário devem ser informados conforme os autos. O exemplo é didático, não uma data preenchida para o seu caso." }],
  },
  ...[1, 2].map(filhos => ({
    path: `/calculadoras/pensao-alimenticia/${filhos === 1 ? 'um-filho' : 'dois-filhos'}`, base: '/calculadoras/pensao-alimenticia', calculator: 'pensao', preset: String(filhos),
    title: `Estimar pensão alimentícia para ${filhos === 1 ? 'um filho' : 'dois filhos'}`,
    description: `Estime uma faixa de referência para ${filhos === 1 ? 'um filho' : 'dois filhos'} com a calculadora gratuita. Informe renda, moradia e outras obrigações. O resultado não fixa pensão.`,
    features: ['Faixa de referência, não percentual obrigatório previsto em lei', 'Valores totais e por filho', 'Necessidades concretas e possibilidades exigem avaliação do caso'],
    faq: [{ question: 'Existe percentual obrigatório para este número de filhos?', answer: 'Não. A calculadora usa critérios de estimativa, não uma tabela legal obrigatória. A decisão ou o acordo deve considerar necessidades e possibilidades, conforme o art. 1.694 do Código Civil.' }],
  })),
];