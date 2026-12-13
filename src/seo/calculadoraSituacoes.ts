export const CALCULADORA_SITUACOES = [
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
  ...[1, 2].map(filhos => ({
    path: `/calculadoras/pensao-alimenticia/${filhos === 1 ? 'um-filho' : 'dois-filhos'}`, base: '/calculadoras/pensao-alimenticia', calculator: 'pensao', preset: String(filhos),
    title: `Estimar pensão alimentícia para ${filhos === 1 ? 'um filho' : 'dois filhos'}`,
    description: `Estime uma faixa de referência para ${filhos === 1 ? 'um filho' : 'dois filhos'} com a calculadora gratuita. Informe renda, moradia e outras obrigações. O resultado não fixa pensão.`,
    features: ['Faixa de referência, não percentual obrigatório previsto em lei', 'Valores totais e por filho', 'Necessidades concretas e possibilidades exigem avaliação do caso'],
    faq: [{ question: 'Existe percentual obrigatório para este número de filhos?', answer: 'Não. A calculadora usa critérios de estimativa, não uma tabela legal obrigatória. A decisão ou o acordo deve considerar necessidades e possibilidades, conforme o art. 1.694 do Código Civil.' }],
  })),
];