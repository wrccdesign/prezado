export interface CalculadoraSituacao {
  path: string; base: string; calculator: string; preset: string;
  title: string; description: string; features: string[];
  faq: { question: string; answer: string }[];
  sections?: { title: string; text: string }[];
  sources?: { label: string; url: string }[];
}

const CPC = 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm';
const L9099 = 'https://www.planalto.gov.br/ccivil_03/leis/l9099.htm';
const LIMITE_RECURSAL = 'Identifique a intimação válida nos autos. Disponibilização no DJe, publicação e ciência eletrônica não são a mesma data. Confira feriados locais, suspensões, prazo em dobro e regras específicas. O resultado não é intimação nem certidão de tempestividade.';

const LIMITE_EVENTO = 'Identifique nos autos o ato que inicia o prazo e a data em que ele ocorreu. O dia do começo depende da forma de citação ou intimação, conforme o art. 231 do CPC. Confira feriados locais, suspensões e regras específicas. O resultado não é intimação nem certidão de tempestividade.';
const FAQ_DATA = { question: 'A calculadora escolhe a data por mim?', answer: 'Não. O tipo de prazo vem selecionado, mas a data de referência e o calendário devem ser informados conforme os autos. O exemplo é didático, não uma data preenchida para o seu caso.' };

/** Situação sem base legal e exemplo próprios é fina: segue no site, fora dos buscadores e do sitemap. */
export const situacaoIndexavel = (s: Pick<CalculadoraSituacao, 'sections'>) => Boolean(s.sections?.length);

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
  {
    path: '/calculadoras/prazo-processual/contrarrazoes-de-apelacao', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'contrarrazoes',
    title: "Calcular prazo de contrarrazões de apelação", description: "Conte o prazo de contrarrazões de apelação: 15 dias úteis, como regra geral no CPC. Confira a intimação para responder e o calendário do tribunal.",
    features: ["15 dias úteis como regra geral", "CPC, arts. 1.010, § 1º, 1.003, § 5º, e 219", "Tipo de prazo selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "CPC, arts. 1.010, § 1º, e 1.003, § 5º: o apelado é intimado para apresentar contrarrazões em 15 dias. O art. 219 manda contar somente os dias úteis. O prazo parte da intimação para responder, não da data em que a apelação foi protocolada. Na hipótese de publicação no DJe, confira a sequência do art. 224 do CPC." }, { title: "Exemplo de contagem", text: "Exemplo didático: disponibilização no DJe em 02/03/2026, publicação em 03/03 e início em 04/03. São 15 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 24/03/2026. Para reproduzir, selecione processo eletrônico, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "Se o apelado interpuser apelação adesiva, o art. 1.010, § 2º, prevê nova intimação do apelante para contrarrazões, com prazo próprio. Confira se há prazo em dobro e se a intimação foi dirigida ao advogado constituído. A contagem não examina o conteúdo da resposta." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: 'O resultado confirma que as contrarrazões estão no prazo?', answer: LIMITE_RECURSAL }, FAQ_DATA],
  },
  {
    path: '/calculadoras/prazo-processual/replica-a-contestacao', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'replica',
    title: "Calcular prazo de réplica à contestação", description: "Conte o prazo de réplica à contestação: 15 dias úteis, conforme os arts. 350 e 351 do CPC. Confira a intimação para se manifestar e o calendário do tribunal.",
    features: ["15 dias úteis como regra geral", "CPC, arts. 350, 351 e 219", "Tipo de prazo selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "O CPC não usa a palavra réplica. Os arts. 350 e 351 preveem a oitiva do autor em 15 dias quando o réu alega fato impeditivo, modificativo ou extintivo do direito, ou alguma das matérias do art. 337. O art. 219 manda contar somente os dias úteis. O prazo parte da intimação do autor para se manifestar, não da data em que a contestação foi juntada." }, { title: "Exemplo de contagem", text: "Exemplo didático: disponibilização no DJe em 02/03/2026, publicação em 03/03 e início em 04/03. São 15 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 24/03/2026. Para reproduzir, selecione processo eletrônico, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "Leia o despacho: o juiz pode fixar prazo diferente ou pedir manifestação sobre pontos específicos, como documentos novos. Confira se há prazo em dobro. A contagem não examina o que deve ser respondido na réplica." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: 'O resultado confirma que a réplica está no prazo?', answer: LIMITE_RECURSAL }, FAQ_DATA],
  },
  {
    path: '/calculadoras/prazo-processual/recurso-inominado', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'recurso_inominado',
    title: "Calcular prazo de recurso inominado no Juizado Especial Cível", description: "Conte o prazo de recurso inominado: 10 dias úteis da ciência da sentença, pela Lei 9.099/95. O preparo vence em 48 horas após a interposição.",
    features: ["10 dias úteis, Lei 9.099/95, arts. 42 e 12-A", "Preparo em 48 horas após a interposição, sem nova intimação", "Tipo de prazo selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "Lei 9.099/95, art. 42: o recurso é interposto em dez dias, contados da ciência da sentença. O art. 12-A, incluído pela Lei 13.728/2018, manda contar somente os dias úteis, inclusive para recursos. Se a sentença foi proferida em audiência com as partes presentes, a ciência pode ter ocorrido ali, não em publicação posterior." }, { title: "Exemplo de contagem", text: "Exemplo didático: disponibilização no DJe em 02/03/2026, publicação em 03/03 e início em 04/03. São 10 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 17/03/2026. Para reproduzir, selecione processo eletrônico, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "O preparo deve ser feito nas 48 horas seguintes à interposição, independentemente de intimação, sob pena de deserção (art. 42, § 1º). A calculadora não conta prazo em horas. Ela aplica às matérias cíveis a suspensão de 20/12 a 20/01 do art. 220 do CPC: confira se o seu Juizado adota essa suspensão. A resposta do recorrido também é de dez dias (art. 42, § 2º)." }],
    sources: [{ label: "Conferir a Lei 9.099/95 no Planalto", url: L9099 }],
    faq: [{ question: 'O resultado confirma que o recurso está no prazo?', answer: LIMITE_RECURSAL }, FAQ_DATA],
  },
  {
    path: '/calculadoras/prazo-processual/embargos-a-execucao', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'embargos_execucao',
    title: "Calcular prazo de embargos à execução", description: "Conte o prazo de embargos à execução: 15 dias úteis pelo art. 915 do CPC. O prazo não parte do DJe: informe o dia do começo, como a juntada do mandado de citação.",
    features: ["15 dias úteis, CPC, arts. 915 e 219", "Dia do começo conforme o art. 231 do CPC, não a disponibilização no DJe", "Tipo de prazo selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "CPC, art. 915: os embargos são oferecidos em 15 dias, contados na forma do art. 231. Na citação por oficial de justiça, o dia do começo é a data de juntada do mandado cumprido. Na citação pelo correio, é a juntada do aviso de recebimento. A citação eletrônica tem regras próprias no mesmo artigo. Por isso esta página abre a calculadora tratando a data informada como o dia do começo, e não como disponibilização no DJe." }, { title: "Exemplo de contagem", text: "Exemplo didático: mandado de citação cumprido juntado aos autos em 02/03/2026. Exclui-se o dia do começo e a contagem inicia em 03/03 (art. 224). São 15 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 23/03/2026. Para reproduzir, mantenha a opção de publicação ou intimação, informe 02/03/2026 e confira UF, município e tribunal. O calendário informado pode mudar o resultado." }, { title: "O que conferir antes do protocolo", text: "Com mais de um executado, o prazo de cada um conta da juntada do respectivo comprovante de citação, salvo cônjuges ou companheiros (art. 915, § 1º). Nas execuções por carta, veja o § 2º. O prazo em dobro do art. 229 não se aplica aos embargos à execução (art. 915, § 3º). A contagem não examina o cabimento nem as matérias dos embargos." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: 'O resultado confirma que os embargos estão no prazo?', answer: LIMITE_EVENTO }, FAQ_DATA],
  },
  {
    path: '/calculadoras/prazo-processual/impugnacao-ao-cumprimento-de-sentenca', base: '/calculadoras/prazo-processual', calculator: 'prazo', preset: 'impugnacao_cumprimento',
    title: "Calcular prazo de impugnação ao cumprimento de sentença", description: "Conte o prazo de impugnação ao cumprimento de sentença: 15 dias úteis que começam ao fim do prazo de pagamento do art. 523 do CPC, sem nova intimação.",
    features: ["15 dias úteis, CPC, arts. 525 e 219", "Começa ao fim do prazo de pagamento do art. 523, sem nova intimação", "Tipo de prazo selecionado, data e tribunal a informar"],
    sections: [{ title: "Base legal e termo inicial", text: "CPC, art. 525: transcorrido o prazo do art. 523 sem pagamento voluntário, inicia-se o prazo de 15 dias para a impugnação, independentemente de penhora ou nova intimação. São dois prazos em sequência: primeiro o de pagamento, depois o de impugnação. Por isso esta página abre a calculadora tratando a data informada como o dia do começo, e não como disponibilização no DJe." }, { title: "Exemplo de contagem", text: "Exemplo didático: o prazo de pagamento terminou em 10/03/2026. A contagem da impugnação inicia em 11/03. São 15 dias úteis. Sem feriados ou suspensões no intervalo, o vencimento seria 31/03/2026. Para reproduzir, mantenha a opção de publicação ou intimação, informe 10/03/2026 e confira UF, município e tribunal. Para achar o fim do prazo de pagamento, calcule antes os 15 dias do art. 523 a partir da intimação do executado." }, { title: "O que conferir antes do protocolo", text: "Confira como o seu tribunal conta o prazo de pagamento do art. 523, porque ele define o início da impugnação. O prazo em dobro do art. 229 aplica-se à impugnação (art. 525, § 3º), mas não em autos eletrônicos (art. 229, § 2º). Se a alegação for excesso de execução, o art. 525, § 4º, exige o valor que se entende correto e o demonstrativo do cálculo." }],
    sources: [{ label: "Conferir o CPC no Planalto", url: CPC }],
    faq: [{ question: 'O resultado confirma que a impugnação está no prazo?', answer: LIMITE_EVENTO }, FAQ_DATA],
  },
  ...[1, 2].map(filhos => ({
    path: `/calculadoras/pensao-alimenticia/${filhos === 1 ? 'um-filho' : 'dois-filhos'}`, base: '/calculadoras/pensao-alimenticia', calculator: 'pensao', preset: String(filhos),
    title: `Estimar pensão alimentícia para ${filhos === 1 ? 'um filho' : 'dois filhos'}`,
    description: `Estime uma faixa de referência para ${filhos === 1 ? 'um filho' : 'dois filhos'} com a calculadora gratuita. Informe renda, moradia e outras obrigações. O resultado não fixa pensão.`,
    features: ['Faixa de referência, não percentual obrigatório previsto em lei', 'Valores totais e por filho', 'Necessidades concretas e possibilidades exigem avaliação do caso'],
    faq: [{ question: 'Existe percentual obrigatório para este número de filhos?', answer: 'Não. A calculadora usa critérios de estimativa, não uma tabela legal obrigatória. A decisão ou o acordo deve considerar necessidades e possibilidades, conforme o art. 1.694 do Código Civil.' }],
  })),
];