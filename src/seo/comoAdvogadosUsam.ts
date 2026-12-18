/** Fluxos disponíveis no produto, não depoimentos nem resultados de clientes. */
export const COMO_USAM = {
  path: "/como-advogados-usam",
  title: "Como advogados usam o Honorífico",
  description: "Do cálculo à petição para revisar: conheça os caminhos de Diagnóstico, Análise de documentos, consulta de fontes e exportação no Honorífico.",
  intro: "Comece pelo que o caso pede: atualizar um valor, entender um documento ou organizar os fatos. Depois, confira as fontes e revise a minuta antes de usar.",
  note: "Os caminhos abaixo descrevem recursos disponíveis no Honorífico. Não são relatos de clientes, depoimentos ou promessas de resultado.",
  flows: [
    {
      title: "Atualizar um valor e levar o cálculo à petição",
      situation: "Há um valor a atualizar e a memória precisa acompanhar a peça.",
      steps: ["Abra a calculadora de correção monetária e juros. Informe valor, datas, índice e juros aplicáveis ao caso.", "Calcule e confira a memória mês a mês, com os parâmetros usados no resultado.", "Baixe a memória ou use o resultado para preparar a Petição. Confira os fatos e os pedidos antes de gerar."],
      result: "Memória de cálculo para anexar e minuta para revisar, em etapas separadas.",
      care: "A escolha do índice, dos juros e dos termos iniciais depende do caso. A calculadora não escolhe a regra jurídica por você.",
      link: { label: "Calcular correção e juros", to: "/calculadoras/correcao-monetaria-juros-lei-14905" },
    },
    {
      title: "Analisar um documento antes de redigir a resposta",
      situation: "Uma petição inicial ou sentença precisa ser lida antes de preparar a peça.",
      steps: ["Abra a Análise de documentos e envie o documento que será examinado.", "Leia os pontos levantados e compare com o documento original. Confira os fatos, as referências e o que não foi localizado.", "Use Gerar contestação ou Gerar apelação quando a peça for adequada ao documento. Revise a minuta produzida."],
      result: "Análise e minuta de resposta para conferência, com continuidade a partir do documento analisado.",
      care: "A análise não substitui a leitura integral dos autos. Um aviso de incompatibilidade exige atenção; a ferramenta não decide o cabimento do recurso.",
      link: { label: "Abrir Análise de documentos", to: "/analise" },
    },
    {
      title: "Organizar os fatos antes de gerar a petição",
      situation: "O caso ainda está em um relato e precisa ganhar estrutura.",
      steps: ["Abra o Diagnóstico e descreva os fatos, o objetivo e as informações disponíveis.", "Leia os riscos e fundamentos sugeridos. Consulte a jurisprudência e a legislação para conferir as referências pertinentes.", "Leve o caso à Petição e complete o que faltar. Revise fatos, pedidos e citações antes de exportar."],
      result: "Diagnóstico para orientar a leitura do caso e Petição em formato de minuta.",
      care: "Não localizar uma decisão no acervo não significa que ela não exista. A conferência de citações não certifica a interpretação jurídica nem a adequação ao caso.",
      link: { label: "Abrir Diagnóstico", to: "/diagnostico" },
    },
    {
      title: "Revisar a minuta e exportar com a identificação do escritório",
      situation: "A minuta está pronta para a revisão final e a apresentação precisa seguir o escritório.",
      steps: ["No resultado da Petição, confira o texto e as citações localizadas ou não localizadas no acervo.", "Revise a minuta e confira os dados de assinatura. No plano Escritório, configure o logo e os dados do escritório para o timbre.", "Exporte a Petição em PDF ou Word e abra o arquivo para conferir antes de encaminhar ou protocolar."],
      result: "Documento exportado para conferência final. O timbre personalizado está no plano Escritório.",
      care: "Editar a minuta localmente não altera o original salvo. A exportação não protocola a peça nem substitui a revisão profissional.",
      link: { label: "Ver recursos dos planos", to: "/planos" },
    },
  ],
  usage: {
    title: "Acompanhe o que sua conta já fez",
    text: "Minha conta e o Painel do advogado mostram o uso registrado neste mês e no total: Petições, Análises, Diagnósticos, buscas, Chat jurídico, cálculos registrados, exportações de memória e citações conferidas ou não localizadas no acervo.",
    note: "Os cálculos contados são correção, prazo e custas. Exportações e citações começaram a ser registradas em dezembro de 2026, sem estimar o passado. Artigos de lei não entram nessa contagem de citações.",
  },
  access: {
    title: "O que precisa de conta ou assinatura",
    text: "As calculadoras são gratuitas e podem ser usadas sem cadastro. Para baixar a memória em PDF ou Word, entre com uma conta gratuita. Diagnóstico, Análise de documentos e Petição usam as cotas do plano ou do teste disponível para a conta. O Painel do advogado depende do perfil de advogado; o timbre personalizado depende do plano Escritório.",
  },
  cta: "Comece pelo caso que está na sua mesa agora.",
};