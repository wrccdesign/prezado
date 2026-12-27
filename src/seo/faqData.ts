import { SUPORTE_RESPOSTA_FAQ } from "../lib/suporte";
// Fonte única de verdade dos FAQs estruturados.
// TypeScript puro: sem React e sem APIs de browser, este arquivo é
// importado tanto pelas páginas quanto pelo vite.config.ts (Node).

export interface FaqItem {
  question: string;
  answer: string;
}

/** JSON-LD de FAQPage correspondente aos mesmos itens exibidos. */
export function buildFaqJsonLd(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}


export const FAQ_PLANOS: FaqItem[] = [
  {
    question: "Posso enviar um print do WhatsApp?",
    answer:
      "Sim. Na análise de documentos você pode arrastar o arquivo, colar o print direto com Ctrl+V ou escolher a imagem no aparelho. Lemos o texto da imagem e devolvemos a análise. Aceitamos JPG, PNG, WEBP e HEIC até 10MB, além de PDF até 5MB, Word e texto.",
  },
  {
    question: "Preciso de cartão para testar o plano Profissional?",
    answer:
      "Não. O teste de 7 dias do plano Profissional começa na primeira Análise, Diagnóstico ou Petição, sem cartão. Terminado o período, a conta passa ao plano Gratuito automaticamente, sem cobrança.",
  },

  {
    question: "As calculadoras estão incluídas em todos os planos?",
    answer:
      "Sim. Correção monetária, prazo processual, custas do TJSP, rescisão, pensão alimentícia, operações com datas e validador de CPF/CNPJ são ilimitadas em todos os planos, inclusive sem conta. A assinatura libera os recursos de IA, o histórico salvo e o volume de consulta processual.",
  },
  {
    question: "O que o Profissional entrega além do Gratuito?",
    answer:
      "No Gratuito, a conferência da minuta e as calculadoras mostram o resultado na tela, inclusive sem conta. Com uma conta grátis, você também baixa a memória de cálculo em PDF ou Word. O Profissional exporta o relatório da conferência em PDF ou Word, com o estado de cada item, a fonte oficial e a data, e gera parágrafos para a inicial ou para a petição nas calculadoras de correção, rescisão, pensão, custas e prazo, com memória e fontes do cálculo. Também inclui a geração de petições para revisar e o painel do advogado.",
  },
  {
    question: "Como funcionam as cotas mensais?",
    answer:
      "Cada plano tem limites por mês para consultas processuais, chat, diagnósticos, análises de documentos, OCR e petições. Os limites são renovados no primeiro dia de cada mês, no horário de Brasília, e não acumulam de um mês para o outro.",
  },
  {
    question: "O que o plano Gratuito inclui?",
    answer:
      "Por mês: 20 consultas processuais, 10 mensagens no chat, 1 diagnóstico jurídico, 3 análises de documentos e 5 leituras com OCR. Não inclui geração de petições nem o painel do advogado, mas dá acesso às calculadoras, aos modelos de minutas, à memória de cálculo em PDF e Word com conta grátis e ao histórico.",
  },
  {
    question: "Quanto custa o plano Profissional?",
    answer:
      "R$ 49 por mês, cobrados em reais. Há também a opção anual por R$ 409 à vista no cartão, equivalente a R$ 34,08 por mês. A cobrança é processada no Brasil pelo Asaas.",
  },
  {
    question: "O plano anual renova sozinho?",
    answer:
      "Não. O anual é um pagamento único referente a 12 meses, sem renovação automática: ao fim do período a conta volta ao plano Gratuito, sem nova cobrança. Quem migra de um plano mensal ativo recebe crédito proporcional pelo período não utilizado, aplicado no checkout.",
  },
  {
    question: "Como falo com o suporte?",
    answer: SUPORTE_RESPOSTA_FAQ,
  },
  {
    question: "Posso pedir reembolso?",
    answer:
      "Sim. Há garantia de 30 dias a partir da compra ou renovação, com devolução integral e sem necessidade de justificar, além do direito de arrependimento de 7 dias previsto no art. 49 do CDC. O pedido é feito por e-mail e o valor volta pelo mesmo meio de pagamento.",
  },
];

export const FAQ_CORRECAO_MONETARIA: FaqItem[] = [
        {
          question: "Quais artigos do Código Civil a Lei 14.905/2024 alterou?",
          answer:
            "O art. 389, parágrafo único, que fixa o IPCA como índice de correção quando não houver índice convencionado ou previsto em lei, e o art. 406, que define os juros legais como a Selic deduzido o IPCA (§1º) e manda considerar juros zero quando essa conta for negativa (§3º).",
        },
        {
          question: "Juros e índice previstos no contrato continuam valendo?",
          answer:
            "Sim. O IPCA e a Taxa Legal são a regra para quando as partes não convencionaram índice ou taxa, ou quando a lei não prevê outro critério. Havendo índice no contrato, a calculadora permite aplicá-lo (art. 389, parágrafo único, do Código Civil).",
        },
        {
          question: "Onde o Banco Central publica a Taxa Legal?",
          answer:
            "A metodologia foi definida pela Resolução CMN 5.171/2024 e a taxa é divulgada no Sistema Gerenciador de Séries Temporais do Banco Central, série 29543. É essa série que a calculadora usa a partir de 30/08/2024.",
        },
        {
          question: "O que mudou com a Lei 14.905/2024?",
          answer:
            "Desde 30/08/2024, na ausência de índice convencionado, a correção monetária é feita pelo IPCA e os juros de mora correspondem à Selic menos o IPCA (Taxa Legal). Se o resultado dessa conta for negativo, considera-se juros zero (art. 406, §3º, do Código Civil).",
        },
        {
          question: "Qual índice usar para atualizar uma condenação?",
          answer:
            "Prevalece o índice fixado na sentença ou no contrato. Sem previsão, aplica-se o IPCA a partir de 30/08/2024, com juros pela Taxa Legal. No período anterior, enquanto correm os juros legais, a Selic do Tema 1.368 do STJ é o encargo único, sem somar outro índice; antes do início dos juros, só o índice de correção. A calculadora aplica os dois regimes no mesmo cálculo.",
        },
        {
          question: "De onde vêm os índices?",
          answer:
            "Das séries oficiais do Sistema Gerenciador de Séries Temporais do Banco Central, IPCA, INPC, IGP-M, Selic e Taxa Legal, sincronizadas diariamente. O resultado informa a data da última sincronização.",
        },
        {
          question: "Posso escolher juros simples ou compostos?",
          answer:
            "Sim. Você define o tipo de juros (legais pela Lei 14.905/2024, taxa fixa mensal ou sem juros) e o regime de capitalização, simples sobre o saldo corrigido ou compostos mês a mês. O resultado mostra o efeito da escolha linha a linha.",
        },
        {
          question: "A calculadora inclui multa e honorários?",
          answer:
            "Inclui. É possível informar um percentual de multa, indicando se ela incide também sobre os juros, e um percentual de honorários, que entram no total apurado. Ambos aparecem discriminados no resultado.",
        },
        {
          question: "Como funciona o cálculo pró-rata nos meses parciais?",
          answer:
            "Por padrão, os meses inicial e final são calculados proporcionalmente aos dias do período. Você pode desligar essa opção e contar meses inteiros, conforme o critério adotado no seu caso.",
        },
        {
          question: "Consigo exportar a memória de cálculo?",
          answer:
            "Sim. A memória mês a mês pode ser exportada em PDF ou Word, com índice aplicado, variação percentual, fator acumulado, saldo corrigido e juros de cada mês. A exportação exige uma conta gratuita.",
        },
        {
          question: "A calculadora é gratuita?",
          answer:
            "Sim, o cálculo e a memória mês a mês são gratuitos e não exigem login. A conta gratuita é necessária apenas para exportar em PDF ou Word e salvar o histórico.",
        },
      ];

export const FAQ_PRAZO_PROCESSUAL: FaqItem[] = [
        {
          question: "Prazo processual conta sábado e domingo?",
          answer:
            "Não. Nos prazos em dias úteis do processo civil, sábados, domingos e feriados não são computados (art. 219 do CPC). Em prazos contados em dias corridos eles entram, mas o vencimento é prorrogado para o próximo dia útil.",
        },
        {
          question: "Qual a diferença entre disponibilização e publicação no DJe?",
          answer:
            "A disponibilização é o dia em que o ato aparece no Diário eletrônico. A publicação é o primeiro dia útil seguinte a ela (art. 224, §2º, do CPC), e o prazo começa a correr no dia útil posterior à publicação.",
        },
        {
          question: "O recesso forense suspende o prazo?",
          answer:
            "Sim. Entre 20 de dezembro e 20 de janeiro os prazos ficam suspensos (art. 220 do CPC). A calculadora desconta esse período e ainda considera suspensões específicas do tribunal escolhido.",
        },
        {
          question: "A calculadora considera feriados municipais?",
          answer:
            "Sim. Além dos feriados nacionais, você pode informar o estado e o município para que os feriados locais sejam descontados da contagem. Cada dia não computado aparece no resultado com o motivo correspondente.",
        },
        {
          question: "E as suspensões próprias de cada tribunal?",
          answer:
            "É possível selecionar o tribunal para aplicar as suspensões forenses cadastradas para aquele órgão, incluindo a Justiça Federal. Sem tribunal selecionado, entram apenas feriados e o recesso do art. 220 do CPC.",
        },
        {
          question: "Posso lançar o vencimento na minha agenda?",
          answer:
            "Sim. O resultado permite baixar um arquivo .ics com a data de vencimento, que pode ser importado no Google Agenda, Outlook ou Apple Calendário. Esse download exige uma conta gratuita.",
        },
        {
          question: "Preciso de conta para calcular?",
          answer:
            "Não. O cálculo é gratuito e sem login. A conta gratuita só é necessária para exportar o resultado em PDF/Word, gerar o arquivo .ics e salvar o histórico.",
        },
      ];

export const FAQ_IA_JURIDICA: FaqItem[] = [
  {
    question: "Posso usar o ChatGPT para escrever uma petição?",
    answer:
      "Pode usar para estruturar o texto, mas não para citar precedente. Modelos generalistas produzem ementas, números de processo e datas plausíveis sem qualquer registro oficial vinculado. O advogado que protocola responde pelo conteúdo, nos termos dos arts. 77, 80 e 489, §1º, do CPC. No Honorífico, toda citação é conferida contra o acervo do CNJ antes de você protocolar, e o que não foi localizado aparece marcado como não localizado.",
  },
  {
    question: "IA jurídica alucina?",
    answer:
      "Todo modelo de linguagem pode alucinar, porque ele prevê a próxima palavra, não consulta um registro. A diferença está no que o sistema faz depois de gerar o texto. O Honorífico busca o precedente no acervo consultável, exibe o link para a fonte no tribunal e, quando não encontra decisão, diz que não encontrou em vez de preencher o vazio.",
  },
  {
    question: "Qual a diferença entre o Honorífico e uma IA generalista?",
    answer:
      "Origem do dado e verificação. A IA generalista escreve a partir do modelo; o Honorífico escreve a partir do acervo do CNJ, com link para a fonte, e confere cada citação depois de gerar a peça. Os cálculos também não passam pela IA: correção monetária, juros e prazos são calculados por funções determinísticas com as séries oficiais do Banco Central e os feriados forenses cadastrados.",
  },
  {
    question: "A IA calcula a correção monetária?",
    answer:
      "Não. O cálculo é feito por rotina determinística com as séries do SGS do Banco Central, IPCA, INPC, IGP-M, Selic e Taxa Legal, aplicando a Lei 14.905/2024. O resultado sai como memória de cálculo mês a mês, exportável em PDF e Word, pronta para anexar à petição. A IA só entra na redação da peça.",
  },
  {
    question: "Os dados do meu cliente ficam guardados?",
    answer:
      "O tratamento segue a LGPD e os dados são usados para operar o serviço que você pediu, não para treinar modelos. Ainda assim, vale a regra de sempre: envie o mínimo necessário e anonimize dados sensíveis quando o caso permitir. As condições completas estão no aviso de privacidade.",
  },
  {
    question: "Preciso pagar para testar?",
    answer:
      "Não. As calculadoras são livres e ilimitadas, inclusive sem conta. A consulta processual e os recursos de IA têm cota mensal no plano gratuito, e o plano Profissional tem sete dias de teste sem cartão, contados a partir da primeira Análise, Diagnóstico ou Petição.",
  },
];
