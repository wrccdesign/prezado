// Documentos e provas normalmente reunidos antes de usar um modelo ou de conferir um cálculo.
// TypeScript puro: usado pela página em React e pelo HTML estático.
// As bases legais citadas aqui foram conferidas na base de leis do site; não citar artigo sem conferir.

export interface DocumentosNecessarios {
  /** Para que a lista serve, em uma frase. */
  contexto: string;
  itens: string[];
  /** Base legal conferida, quando houver. */
  base?: string;
}

export const DOCUMENTOS_TITULO = "O que você vai precisar";

export const DOCUMENTOS_NOTA =
  "Lista de documentos normalmente necessários, não exaustiva. O que é exigido varia conforme o caso, o juízo e o tribunal.";

const M = "/modelos-de-minutas/";

export const DOCUMENTOS_NECESSARIOS: Record<string, DocumentosNecessarios> = {
  [`${M}peticao-inicial-cobranca`]: {
    contexto: "Para instruir a petição inicial de cobrança.",
    base: "CPC, arts. 287, 320 e 434: procuração, documentos indispensáveis à propositura da ação e documentos que provam as alegações.",
    itens: [
      "Documento de identificação e CPF ou CNPJ do autor, com atos constitutivos quando for pessoa jurídica",
      "Procuração",
      "Contrato, proposta aceita, pedido ou outro documento que mostre a origem da dívida",
      "Notas fiscais e comprovantes de entrega ou de prestação do serviço",
      "Mensagens e e-mails em que a dívida é tratada ou reconhecida",
      "Notificação extrajudicial enviada e comprovante de recebimento, quando houver",
      "Memória de cálculo do débito atualizado",
      "Comprovante das custas ou documentos que embasam o pedido de gratuidade",
    ],
  },
  [`${M}contestacao-civel`]: {
    contexto: "Para instruir a contestação.",
    base: "CPC, art. 434: a contestação vem instruída com os documentos destinados a provar as alegações.",
    itens: [
      "Procuração e documento de identificação, com atos constitutivos quando for pessoa jurídica",
      "Citação recebida, com a data, para conferir o início do prazo",
      "Contrato e aditivos na versão em poder do réu",
      "Recibos, comprovantes de pagamento e quitações, quando a defesa alegar pagamento",
      "Mensagens e e-mails trocados com o autor sobre os fatos",
      "Documentos que sustentam cada preliminar alegada",
      "Memória de cálculo própria, quando o valor cobrado for impugnado",
    ],
  },
  [`${M}reclamacao-trabalhista`]: {
    contexto: "Para instruir a reclamação trabalhista.",
    base: "CLT, art. 787: a reclamação escrita vem acompanhada dos documentos em que se fundar.",
    itens: [
      "Documento de identificação, CPF e carteira de trabalho, física ou digital",
      "Procuração e, se houver pedido de justiça gratuita, declaração de hipossuficiência",
      "Contrato de trabalho e aditivos, quando houver",
      "Holerites ou recibos de pagamento",
      "Cartões de ponto ou outros registros de jornada em poder do trabalhador",
      "Termo de rescisão e comprovante de pagamento das verbas",
      "Extrato do FGTS",
      "Comunicação de dispensa ou pedido de demissão",
      "Convenção ou acordo coletivo da categoria, quando o pedido se apoiar nele",
      "Memória de cálculo de cada pedido",
    ],
  },
  [`${M}notificacao-extrajudicial`]: {
    contexto: "Para redigir e enviar a notificação.",
    itens: [
      "Documento de identificação do notificante, com atos constitutivos quando for pessoa jurídica",
      "Contrato ou outro documento que origina a obrigação",
      "Comprovantes do descumprimento, como boletos vencidos e extratos",
      "Endereço atualizado do notificado, físico e eletrônico",
      "Memória de cálculo, quando a notificação exigir valor",
      "Procuração, quando a notificação for assinada por advogado em nome do cliente",
    ],
  },
  [`${M}procuracao-ad-judicia`]: {
    contexto: "Para preencher a procuração.",
    base: "CPC, art. 287: a procuração contém os endereços do advogado, eletrônico e não eletrônico.",
    itens: [
      "Documento de identificação e CPF do outorgante",
      "Comprovante de endereço do outorgante",
      "Contrato ou estatuto social e documento que comprove os poderes de quem assina, quando for pessoa jurídica",
      "Documento que comprove a representação legal, quando o outorgante for menor ou incapaz",
      "Nome, número de inscrição na OAB e endereços do advogado, eletrônico e não eletrônico",
    ],
  },
  [`${M}recurso-apelacao`]: {
    contexto: "Para interpor a apelação.",
    base: "CPC, art. 1.007: o preparo, quando exigido, é comprovado no ato de interposição do recurso.",
    itens: [
      "Sentença e intimação, com a data, para conferir o prazo",
      "Comprovante do preparo, quando exigido, ou documentos que embasam o pedido de gratuidade",
      "Procuração ou substabelecimento, quando o advogado ainda não estiver constituído nos autos",
      "Indicação de onde estão, nos autos, as peças e as provas citadas nas razões",
    ],
  },
  [`${M}contrato-prestacao-servicos-advocaticios`]: {
    contexto: "Para preencher o contrato de honorários.",
    itens: [
      "Documento de identificação e CPF ou CNPJ do cliente",
      "Atos constitutivos e documento que comprove os poderes de quem assina, quando o cliente for pessoa jurídica",
      "Endereço e contatos do cliente",
      "Descrição do caso e número do processo, quando já existir",
      "Tabela de honorários da Seccional da OAB",
      "Dados para pagamento dos honorários",
      "Procuração para assinatura junto com o contrato",
    ],
  },
  [`${M}acordo-extrajudicial-homologacao`]: {
    contexto: "Para redigir o acordo e pedir a homologação.",
    itens: [
      "Documento de identificação das partes, com atos constitutivos e poderes de quem assina quando for pessoa jurídica",
      "Procuração de cada parte, com poderes para transigir",
      "Contrato ou outro documento que origina a obrigação",
      "Memória de cálculo do valor acordado",
      "Dados bancários para o pagamento",
      "Comprovante das custas, quando exigido",
    ],
  },
  [`${M}requerimento-transparencia-algoritmica`]: {
    contexto: "Para instruir o requerimento.",
    itens: [
      "Ato questionado, com a data",
      "Petições e provas que não foram enfrentadas, com a indicação de onde estão nos autos",
      "Registro da informação do tribunal sobre uso de inteligência artificial, quando houver",
      "Procuração, quando o advogado ainda não estiver constituído nos autos",
    ],
  },
  "/calculadoras/rescisao-trabalhista": {
    contexto: "Para preencher a calculadora e conferir o resultado com o que foi pago.",
    itens: [
      "Carteira de trabalho, física ou digital, com as datas de admissão e de saída",
      "Últimos holerites, para a remuneração usada como base",
      "Termo de rescisão, quando já emitido",
      "Extrato do FGTS",
      "Comunicação de dispensa, aviso prévio ou pedido de demissão",
      "Recibos de férias, para saber o que já foi gozado e o que está vencido",
      "Convenção ou acordo coletivo da categoria",
    ],
  },
  "/calculadoras/pensao-alimenticia": {
    contexto: "Para preencher a calculadora e preparar a conversa, o acordo ou a ação.",
    base: "Código Civil, art. 1.694, § 1º: alimentos fixados na proporção das necessidades de quem pede e dos recursos de quem paga.",
    itens: [
      "Certidão de nascimento dos filhos",
      "Documento de identificação e comprovante de residência",
      "Comprovantes de renda de quem paga, quando disponíveis, como holerites",
      "Comprovantes das despesas de quem recebe, como escola, saúde, moradia e alimentação",
      "Decisão ou acordo anterior, quando já existir pensão fixada",
    ],
  },
};

export function documentosPara(path: string): DocumentosNecessarios | undefined {
  return DOCUMENTOS_NECESSARIOS[path];
}
