// Gerado a partir do texto aprovado pelo usuário. Não altere o conteúdo jurídico.
// TypeScript puro: consumido pela página, por routeMeta e por routeContent.

import type { GuiaData } from "./guiasTypes";

export const GUIAS: GuiaData[] = [
  {
    "path": "/guias/taxa-legal-lei-14905-como-calcular-juros",
    "title": "Taxa legal da Lei 14.905/2024: como calcular os juros",
    "description": "Como calcular juros pela taxa legal do art. 406 do Código Civil: Selic menos inflação, piso zero, juros simples e exemplo numérico.",
    "h1": "Como calcular juros pela taxa legal da Lei 14.905/2024",
    "resposta": "Desde 30 de agosto de 2024, os juros não convencionados seguem a taxa legal do art. 406 do Código Civil: a Selic deduzida da inflação, com piso zero. O Banco Central divulga a taxa mês a mês, conforme a Resolução CMN 5.171/2024. Para calcular, some as taxas mensais do período, em juros simples, e aplique sobre o valor já corrigido.",
    "sections": [
      {
        "heading": "O que diz a lei",
        "markdown": "A Lei 14.905/2024 deu nova redação ao art. 406 do Código Civil. Quando os juros não forem convencionados, quando forem convencionados sem taxa estipulada ou quando decorrerem de lei, eles seguem a taxa legal (art. 406, caput).\n\n- **Composição:** a taxa legal corresponde à Selic, deduzido o índice de atualização monetária do art. 389, parágrafo único, ou seja, o IPCA (art. 406, § 1º).\n- **Metodologia:** o Conselho Monetário Nacional define o cálculo e o Banco Central divulga a taxa (art. 406, § 2º).\n- **Piso zero:** se o resultado for negativo, considera-se zero no período (art. 406, § 3º).\n\nA lei foi publicada no DOU de 1º de julho de 2024 e, nessa parte, produz efeitos 60 dias depois da publicação (art. 5º, II, da Lei 14.905/2024). Por isso o marco usado pelo Banco Central e pelo STJ é 30 de agosto de 2024."
      },
      {
        "heading": "Como o Banco Central calcula a taxa legal",
        "markdown": "A Resolução CMN 5.171/2024 fixou a fórmula:\n\n- Para cada mês de referência, a taxa legal é o maior valor entre zero e (Fator Selic / Fator IPCA - 1), expresso em percentual com seis casas decimais (art. 2º).\n- O Fator Selic acumula a Selic diária do mês anterior ao de referência (arts. 2º, II, e 3º).\n- O Fator IPCA usa a variação do **IPCA-15** do mês anterior ao de referência (arts. 2º, III, e 5º).\n- A acumulação entre meses é por **juros simples**, e a fração de mês é calculada pro rata pelos dias corridos (art. 6º).\n- Se houver atualização monetária, os juros incidem sobre o valor já atualizado (art. 7º).\n\nNa prática, você não precisa refazer a fórmula: o Banco Central publica a taxa mensal pronta (série 29543 do SGS)."
      },
      {
        "heading": "Passo a passo",
        "markdown": "1. Confirme que não há taxa de juros pactuada nem lei específica para o caso.\n2. Defina o termo inicial dos juros (veja o guia sobre [termo inicial de correção e juros](/guias/termo-inicial-correcao-monetaria-e-juros)).\n3. Corrija o valor pelo índice aplicável, em regra o IPCA (veja [IPCA ou INPC](/guias/correcao-monetaria-ipca-ou-inpc)).\n4. Some as taxas legais mensais do período. Nos meses incompletos, use a fração pro rata dos dias.\n5. Aplique a soma sobre o valor corrigido."
      },
      {
        "heading": "Exemplo",
        "markdown": "*Exemplo ilustrativo, sem correção monetária, para mostrar só os juros.* Dívida de R$ 10.000,00, juros pela taxa legal de 1º de janeiro a 30 de junho de 2025. Taxas mensais divulgadas pelo Banco Central (SGS 29543):\n\n| Mês | Taxa legal |\n|---|---|\n| 01/2025 | 0,589427% |\n| 02/2025 | 0,902209% |\n| 03/2025 | 0,000000% (resultado negativo, piso zero) |\n| 04/2025 | 0,321969% |\n| 05/2025 | 0,623200% |\n| 06/2025 | 0,775982% |\n| **Soma** | **3,212787%** |\n\nJuros: R$ 10.000,00 x 3,212787% = **R$ 321,28**.\n\nEm um caso real, os juros incidem sobre o valor corrigido pelo IPCA (art. 7º da Resolução CMN 5.171/2024), e o cálculo muda mês a mês. A [calculadora de correção monetária e juros](/calculadoras/correcao-monetaria-juros-lei-14905) faz isso com a memória de cálculo completa."
      },
      {
        "heading": "Quando a taxa legal não se aplica",
        "markdown": "- **Juros convencionados:** se o contrato fixou a taxa, vale o contrato (art. 406, caput).\n- **Período anterior a 30/08/2024:** o STJ fixou que, antes da Lei 14.905/2024, a taxa do art. 406 era a Selic (Tema 1.368, REsp 2.199.164/PR, Corte Especial). Nesse período, a Selic engloba juros e correção e não se cumula com outro índice. No regime legal, a calculadora do Honorífico aplica a Selic como encargo único de 11/01/2003 a 29/08/2024, no intervalo em que os juros incidem, sem somar outro índice de correção nem juros de 1% ao mês. Antes do termo inicial dos juros, aplica somente o índice de correção escolhido. Se o contrato ou o título judicial fixou outro critério, selecione a taxa fixa e o índice correspondente.\n- **Lei específica:** regimes próprios, como as condenações da Fazenda Pública (art. 3º da EC 113/2021, alterado pela EC 136/2025), seguem a sua própria regra."
      },
      {
        "heading": "Base legal",
        "markdown": "Código Civil, arts. 389, parágrafo único, e 406, §§ 1º a 3º (redação da Lei 14.905/2024); Lei 14.905/2024, art. 5º; Resolução CMN 5.171/2024, arts. 2º a 8º; STJ, Tema 1.368."
      }
    ],
    "faq": [
      {
        "question": "A taxa legal é juros compostos?",
        "answer": "Não. A Resolução CMN 5.171/2024 determina juros simples na acumulação das taxas mensais e na fração pro rata (art. 6º)."
      },
      {
        "question": "Por que a taxa legal de alguns meses é zero?",
        "answer": "Quando a inflação supera a Selic do período, o resultado é negativo. O art. 406, § 3º, do Código Civil manda considerar zero."
      },
      {
        "question": "Onde encontro a taxa legal oficial de cada mês?",
        "answer": "O Banco Central divulga a taxa legal mensal (Resolução CMN 5.171/2024, art. 8º), na série 29543 do SGS e na Calculadora do Cidadão."
      },
      {
        "question": "A taxa legal vale para dívidas anteriores à lei?",
        "answer": "Para os períodos a partir de 30/08/2024, sim, se não houver taxa pactuada. Para o período anterior, o STJ aplica a Selic (Tema 1.368)."
      },
      {
        "question": "Posso aplicar 1% ao mês?",
        "answer": "Só se a taxa tiver sido convencionada pelas partes. Na falta de taxa pactuada, vale a taxa legal do art. 406. Se a sentença já fixou outro critério, analise o título antes de calcular."
      }
    ],
    "cta": {
      "links": [
        {
          "label": "Calcular correção e juros pela taxa legal",
          "to": "/calculadoras/correcao-monetaria-juros-lei-14905"
        },
        {
          "label": "Taxa legal mês a mês",
          "to": "/calculadoras/correcao-monetaria-juros-lei-14905/taxa-legal"
        }
      ],
      "plano": "No plano pago, a IA do Honorífico analisa o caso e redige a petição com o cálculo anexado.",
      "related": [
        {
          "label": "Correção monetária em ação cível: IPCA ou INPC?",
          "to": "/guias/correcao-monetaria-ipca-ou-inpc"
        },
        {
          "label": "A partir de quando corrigir uma dívida judicial",
          "to": "/guias/termo-inicial-correcao-monetaria-e-juros"
        },
        {
          "label": "Todas as calculadoras",
          "to": "/calculadoras"
        }
      ],
      "aviso": "Conteúdo informativo, atualizado em novembro de 2026. Não substitui a análise de um advogado sobre o caso concreto."
    }
  },
  {
    "path": "/guias/correcao-monetaria-ipca-ou-inpc",
    "title": "Correção monetária em ação cível: IPCA ou INPC?",
    "description": "Desde a Lei 14.905/2024, o IPCA é o índice padrão do art. 389 do Código Civil. Veja a transição, as exceções e um exemplo IPCA x INPC.",
    "h1": "Correção monetária em ação cível: IPCA ou INPC?",
    "resposta": "Pela regra atual, o IPCA. Desde 30 de agosto de 2024, o art. 389, parágrafo único, do Código Civil manda aplicar o IPCA quando o índice de correção não foi convencionado nem está previsto em lei específica. O INPC ou outro índice só se aplica se o contrato, uma lei específica ou o título judicial o determinar.",
    "sections": [
      {
        "heading": "O que mudou com a Lei 14.905/2024",
        "markdown": "Antes da Lei 14.905/2024, o Código Civil não indicava um índice de correção monetária. A lei incluiu o parágrafo único no art. 389: na falta de índice convencionado ou previsto em lei específica, aplica-se a variação do IPCA, apurado e divulgado pelo IBGE, ou o índice que vier a substituí-lo.\n\nA mesma lei separou correção e juros. A correção segue o IPCA (art. 389, parágrafo único), e os juros seguem a taxa legal, que é a Selic deduzida da inflação (art. 406, § 1º). Os arts. 395 e 404 também passaram a prever, de forma expressa, juros e atualização monetária nas perdas e danos."
      },
      {
        "heading": "A transição: antes e depois de 30/08/2024",
        "markdown": "A Lei 14.905/2024 foi publicada em 1º de julho de 2024, e as regras dos arts. 389 e 406 produzem efeitos 60 dias depois (art. 5º, II). O STJ divide o cálculo em dois períodos:\n\n- **Até 29/08/2024:** vale o Tema 1.368 (REsp 2.199.164/PR, Corte Especial). A taxa de juros de mora do art. 406, na redação antiga, é a Selic. Como a Selic já engloba juros e correção, ela não se cumula com outro índice de correção no período em que incide.\n- **A partir de 30/08/2024:** correção pelo IPCA e juros pela taxa legal, sem cumulação entre índices (STJ, REsp 2.157.983/SP, rel. Min. Moura Ribeiro).\n\nNa prática, um mesmo débito pode ter um trecho calculado pela Selic e outro pelo IPCA mais a taxa legal. A [calculadora do Honorífico](/calculadoras/correcao-monetaria-juros-lei-14905) aplica o IPCA e a taxa legal a partir de 30/08/2024. No regime legal, de 11/01/2003 a 29/08/2024, ela aplica a Selic como encargo único no intervalo em que os juros incidem, sem somar outro índice de correção nem juros de 1% ao mês. Antes do termo inicial dos juros, aplica somente o índice de correção escolhido. Se o contrato ou o título judicial fixou outro critério, selecione a taxa fixa e o índice correspondente."
      },
      {
        "heading": "Quando vale outro índice",
        "markdown": "O IPCA é a regra supletiva, ou seja, só entra quando não há outro critério. Outro índice se aplica quando:\n\n- **Há índice convencionado:** se o contrato elegeu o INPC, o IGP-M ou outro índice, vale o contrato (art. 389, parágrafo único).\n- **Há lei específica:** quando uma lei fixa índice próprio, ela prevalece. Por exemplo, as condenações da Fazenda Pública seguem regra constitucional própria (art. 3º da EC 113/2021, alterado pela EC 136/2025).\n- **O título judicial já fixou o índice:** se a sentença definiu o critério de correção, comece pelo que ela diz. Se quiser discutir a aplicação da nova lei, isso deve ser feito no processo."
      },
      {
        "heading": "Exemplo: IPCA x INPC",
        "markdown": "*Exemplo ilustrativo.* Valor de R$ 10.000,00 corrigido pelos índices mensais de janeiro a junho de 2025 (séries do Banco Central: IPCA, SGS 433; INPC, SGS 188).\n\n| Mês | IPCA | INPC |\n|---|---|---|\n| 01/2025 | 0,16% | 0,00% |\n| 02/2025 | 1,31% | 1,48% |\n| 03/2025 | 0,56% | 0,51% |\n| 04/2025 | 0,43% | 0,48% |\n| 05/2025 | 0,26% | 0,35% |\n| 06/2025 | 0,24% | 0,23% |\n| **Valor corrigido** | **R$ 10.299,21** | **R$ 10.308,24** |\n\nA correção monetária é composta: cada índice mensal incide sobre o saldo do mês anterior. Neste intervalo curto, a diferença é de R$ 9,03, mas ela pode crescer em períodos longos e mudar de sinal conforme o mês. Para o seu caso, use a [calculadora pelo IPCA](/calculadoras/correcao-monetaria-juros-lei-14905/ipca) ou a [calculadora pelo INPC](/calculadoras/correcao-monetaria-juros-lei-14905/inpc), se o INPC tiver sido pactuado."
      },
      {
        "heading": "Base legal",
        "markdown": "Código Civil, arts. 389, parágrafo único, 395, 404 e 406, § 1º (redação da Lei 14.905/2024); Lei 14.905/2024, art. 5º; EC 113/2021, art. 3º; STJ, Tema 1.368 (REsp 2.199.164/PR) e REsp 2.157.983/SP."
      }
    ],
    "faq": [
      {
        "question": "Qual índice de correção usar em ação cível sem índice no contrato?",
        "answer": "O IPCA, para os períodos a partir de 30/08/2024 (art. 389, parágrafo único, do Código Civil), salvo lei específica ou critério fixado no título judicial."
      },
      {
        "question": "O INPC ainda pode ser usado?",
        "answer": "Sim, quando foi convencionado pelas partes, quando uma lei específica o prevê ou quando o título judicial o fixou."
      },
      {
        "question": "Posso somar IPCA e Selic?",
        "answer": "Não no mesmo período. Até 29/08/2024, a Selic já inclui a correção (STJ, Tema 1.368). Depois, a correção é pelo IPCA e os juros pela taxa legal, que já desconta a inflação."
      },
      {
        "question": "O que é o \"índice que vier a substituí-lo\"?",
        "answer": "O art. 389, parágrafo único, prevê que, se o IPCA deixar de existir, vale o índice que o substituir oficialmente."
      }
    ],
    "cta": {
      "links": [
        {
          "label": "Calcular correção monetária e juros",
          "to": "/calculadoras/correcao-monetaria-juros-lei-14905"
        }
      ],
      "plano": "No plano pago, a IA do Honorífico analisa o caso e redige a petição com o cálculo anexado.",
      "related": [
        {
          "label": "Como calcular juros pela taxa legal da Lei 14.905/2024",
          "to": "/guias/taxa-legal-lei-14905-como-calcular-juros"
        },
        {
          "label": "A partir de quando corrigir uma dívida judicial",
          "to": "/guias/termo-inicial-correcao-monetaria-e-juros"
        },
        {
          "label": "Todas as calculadoras",
          "to": "/calculadoras"
        }
      ],
      "aviso": "Conteúdo informativo, atualizado em novembro de 2026. Não substitui a análise de um advogado sobre o caso concreto."
    }
  },
  {
    "path": "/guias/termo-inicial-correcao-monetaria-e-juros",
    "title": "Quando começa a correção monetária e os juros? | Honorífico",
    "description": "Dano material: correção desde o efetivo prejuízo. Dano moral: desde o arbitramento. Juros: do evento danoso, do vencimento ou da citação, conforme a obrigação.",
    "h1": "Quando começa a correção monetária e quando começam os juros?",
    "resposta": "A correção monetária e os juros podem começar em datas diferentes. No dano material, a correção começa no efetivo prejuízo (Súmula 43 do STJ); no dano moral, no arbitramento (Súmula 362). Os juros começam no evento danoso na responsabilidade extracontratual (Súmula 54 e art. 398 do Código Civil), no vencimento da obrigação líquida (art. 397) ou, nos demais casos contratuais, na citação (art. 405). Se o contrato ou o título judicial fixou outra data, o cálculo segue o que foi fixado.",
    "sections": [
      {
        "heading": "Correção monetária e juros têm termos diferentes",
        "markdown": "A correção monetária só recompõe o valor da moeda, e por isso começa quando o valor passou a ser devido. Os juros de mora remuneram o atraso e começam quando o devedor entra em mora. Por isso, a mesma condenação pode ter uma data para a correção e outra para os juros."
      },
      {
        "heading": "Correção monetária: desde quando (Súmulas 43 e 362 do STJ)",
        "markdown": "- **Dano material por ato ilícito:** desde a data do efetivo prejuízo. Súmula 43 do STJ: \"Incide correção monetária sobre dívida por ato ilícito a partir da data do efetivo prejuízo.\"\n- **Dano moral:** desde a data do arbitramento, ou seja, da decisão que fixou o valor. Súmula 362 do STJ: \"A correção monetária do valor da indenização do dano moral incide desde a data do arbitramento.\"\n- **Obrigação com vencimento certo** (parcela, aluguel, boleto): em regra, desde cada vencimento. Confira sempre o que o contrato e o título judicial dizem."
      },
      {
        "heading": "Juros de mora: desde quando (Súmula 54 do STJ)",
        "markdown": "- **Responsabilidade extracontratual** (acidente, ato ilícito sem contrato entre as partes): desde o evento danoso. Súmula 54 do STJ: \"Os juros moratórios fluem a partir do evento danoso, em caso de responsabilidade extracontratual.\" No mesmo sentido, o art. 398 do Código Civil diz que, nas obrigações provenientes de ato ilícito, o devedor está em mora desde que o praticou.\n- **Obrigação positiva e líquida, com termo:** desde o vencimento. O inadimplemento no termo constitui o devedor em mora de pleno direito (art. 397, caput). Sem termo, a mora depende de interpelação judicial ou extrajudicial (art. 397, parágrafo único).\n- **Demais casos de responsabilidade contratual:** desde a citação. Art. 405 do Código Civil: \"Contam-se os juros de mora desde a citação inicial.\""
      },
      {
        "heading": "Resumo",
        "markdown": "| Situação | Correção desde | Juros desde |\n|---|---|---|\n| Dano material, extracontratual | Efetivo prejuízo (Súmula 43) | Evento danoso (Súmula 54; art. 398) |\n| Dano moral, extracontratual | Arbitramento (Súmula 362) | Evento danoso (Súmula 54; art. 398) |\n| Dívida líquida com vencimento | Vencimento | Vencimento (art. 397) |\n| Outras obrigações contratuais | Conforme o título | Citação (art. 405) |"
      },
      {
        "heading": "Erros comuns",
        "markdown": "- **Usar a data da sentença para tudo:** só a correção do dano moral começa no arbitramento. O dano material e os juros têm outros termos.\n- **Contar juros da citação em caso de ato ilícito:** na responsabilidade extracontratual, a regra é o evento danoso (Súmula 54).\n- **Esquecer o termo de cada verba:** em uma mesma condenação, lance cada verba separadamente, com a sua data."
      },
      {
        "heading": "Exemplo",
        "markdown": "*Exemplo ilustrativo de datas, sem valores.* Em 10/03/2025, um carro é atingido por outro em um acidente, sem contrato entre as partes. O dono paga o conserto em 20/03/2025. A sentença, de 15/09/2025, condena o réu a pagar o conserto e uma indenização por dano moral.\n\n- **Conserto (dano material):** correção desde 20/03/2025, o efetivo prejuízo (Súmula 43), e juros desde 10/03/2025, o evento danoso (Súmula 54).\n- **Dano moral:** correção desde 15/09/2025, o arbitramento (Súmula 362), e juros desde 10/03/2025 (Súmula 54).\n\nCom as datas definidas, falta escolher o índice e a taxa de cada período. Para períodos a partir de 30/08/2024, a regra é o IPCA na correção e a taxa legal nos juros, salvo critério próprio no contrato, em lei ou no título (veja [IPCA ou INPC](/guias/correcao-monetaria-ipca-ou-inpc) e [como calcular a taxa legal](/guias/taxa-legal-lei-14905-como-calcular-juros)). Lance cada verba com a sua data na [calculadora de correção monetária e juros](/calculadoras/correcao-monetaria-juros-lei-14905)."
      },
      {
        "heading": "Base legal",
        "markdown": "Código Civil, arts. 397, 398 e 405; Súmulas 43, 54 e 362 do STJ. Para índice e taxa: Código Civil, arts. 389, parágrafo único, e 406 (redação da Lei 14.905/2024)."
      }
    ],
    "faq": [
      {
        "question": "Os juros do dano moral correm desde o arbitramento?",
        "answer": "Não pela Súmula 362, que trata só da correção. Na responsabilidade extracontratual, os juros correm desde o evento danoso (Súmula 54). Na contratual, a regra geral é a citação (art. 405)."
      },
      {
        "question": "Qual a diferença entre responsabilidade contratual e extracontratual para os juros?",
        "answer": "Na extracontratual, o devedor está em mora desde o ato ilícito (art. 398 e Súmula 54). Na contratual, a mora começa no vencimento da obrigação líquida (art. 397) ou, nos demais casos, na citação (art. 405)."
      },
      {
        "question": "Se a sentença fixou outra data, qual vale?",
        "answer": "Comece pelo que o título judicial determina. As súmulas orientam a fixação, mas o cálculo do cumprimento de sentença deve seguir a decisão."
      },
      {
        "question": "A Lei 14.905/2024 mudou o termo inicial?",
        "answer": "Não. Ela mudou o índice de correção (art. 389, parágrafo único) e a taxa de juros (art. 406). O art. 405 e as súmulas sobre o termo inicial continuam os mesmos."
      }
    ],
    "cta": {
      "links": [
        {
          "label": "Calcular correção monetária e juros",
          "to": "/calculadoras/correcao-monetaria-juros-lei-14905"
        }
      ],
      "plano": "No plano pago, a IA do Honorífico analisa o caso e redige a petição com o cálculo anexado.",
      "related": [
        {
          "label": "Como calcular juros pela taxa legal da Lei 14.905/2024",
          "to": "/guias/taxa-legal-lei-14905-como-calcular-juros"
        },
        {
          "label": "Correção monetária em ação cível: IPCA ou INPC?",
          "to": "/guias/correcao-monetaria-ipca-ou-inpc"
        },
        {
          "label": "Todas as calculadoras",
          "to": "/calculadoras"
        }
      ],
      "aviso": "Conteúdo informativo, atualizado em dezembro de 2026. Não substitui a análise de um advogado sobre o caso concreto."
    }
  }
,
  {
    "path": "/guias/demissao-antecipada-contrato-de-experiencia",
    "title": "Demissão antecipada no contrato de experiência: como calcular",
    "description": "Entenda a indenização do art. 479 da CLT, a multa de FGTS e a cláusula do art. 481, com exemplo e calculadora gratuita.",
    "h1": "Demissão antecipada no contrato de experiência: o que receber",
    "resposta": "Se a empresa encerra o contrato de experiência antes do prazo, sem justa causa e sem acionar cláusula assecuratória, o art. 479 da CLT prevê indenização de metade da remuneração que faltava receber até o término. Ela não substitui saldo de salário, 13º e férias proporcionais com um terço. A multa de 40% do FGTS é apurada separadamente. Com cláusula do art. 481 acionada, o regime é outro: cabe aviso prévio no lugar da indenização do art. 479.",
    "sections": [
      {
        "heading": "Antes da conta, confira o contrato",
        "markdown": "O contrato de experiência é uma modalidade de contrato por prazo determinado, prevista no art. 443, § 2º, alínea c, da CLT. O prazo total não pode exceder 90 dias (art. 445, parágrafo único). Prorrogado mais de uma vez, o contrato passa a vigorar sem determinação de prazo (art. 451).\n\nConfira a data final, inclusive eventual prorrogação, quem tomou a iniciativa e se o contrato contém cláusula assecuratória de direito recíproco de rescisão. Não confunda encerramento antecipado com término na data combinada. As regras abaixo tratam da dispensa antecipada sem justa causa.\n\nFonte: [CLT no Planalto](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm)."
      },
      {
        "heading": "O que entra na rescisão",
        "markdown": "| Parcela | Tratamento na dispensa antecipada sem cláusula acionada |\n|---|---|\n| Saldo de salário | Dias trabalhados no mês do desligamento |\n| 13º salário proporcional | Avos devidos no ano, consideradas as regras de fração mensal |\n| Férias proporcionais e um terço | Período de serviço computável |\n| Indenização do art. 479 | Metade da remuneração até a data final prevista |\n| FGTS e multa de 40% | Apuração separada das verbas pagas diretamente |\n| Aviso prévio | Não é devido neste regime. Entra no lugar do art. 479 quando a cláusula do art. 481 é acionada |\n\nO pagamento das verbas e a entrega dos documentos da rescisão devem ocorrer em até dez dias contados do término do contrato (art. 477, § 6º). O atraso sujeita a empresa a multa em favor de quem trabalha, em valor equivalente ao salário, salvo quando o trabalhador comprovadamente der causa à mora (art. 477, § 8º).\n\nO valor líquido pode mudar por INSS, imposto de renda, adiantamentos e outros descontos cabíveis. A calculadora apresenta uma estimativa bruta, não um demonstrativo de folha definitivo."
      },
      {
        "heading": "Como calcular a indenização do art. 479",
        "markdown": "Para remuneração mensal constante, a estimativa usa: remuneração / 30 x dias restantes x 50%.\n\nCom R$ 2.400,00 por mês e 40 dias restantes: R$ 2.400,00 / 30 x 40 x 50% = R$ 1.600,00. Conta-se o intervalo após a data do desligamento até a data final prevista, sem contar novamente o dia já incluído no saldo de salário.\n\nA metade incide sobre a remuneração restante, não sobre todo o valor da rescisão. Comissões, adicionais e parcelas variáveis exigem conferir a base remuneratória do caso. O exemplo considera remuneração constante."
      },
      {
        "heading": "Exemplo completo para conferir na calculadora",
        "markdown": "Exemplo hipotético para reproduzir na calculadora: remuneração mensal de R$ 2.400,00, admissão em 01/09/2026, término previsto em 29/11/2026 e desligamento em 20/10/2026. O contrato tem 90 dias e restam 40 dias após o desligamento. Não há cláusula assecuratória. Considere salário de setembro já pago, sem adicionais, adiantamentos ou descontos tributários.\n\n| Parcela | Conta | Valor |\n|---|---|---|\n| Saldo de salário de outubro | R$ 2.400,00 / 30 x 20 | R$ 1.600,00 |\n| 13º proporcional | R$ 2.400,00 x 2/12 | R$ 400,00 |\n| Férias proporcionais | R$ 2.400,00 x 2/12 | R$ 400,00 |\n| Terço de férias | R$ 400,00 / 3 | R$ 133,33 |\n| Indenização do art. 479 | R$ 2.400,00 / 30 x 40 x 50% | R$ 1.600,00 |\n| Total bruto das verbas | Soma das parcelas acima | R$ 4.133,33 |\n\nO saldo usa o divisor 30, adotado pela calculadora para remuneração mensal, também em mês de 31 dias.\n\nNa estimativa simplificada da calculadora, os depósitos de FGTS do vínculo são R$ 352,00: 8% de R$ 4.000,00 em salários e R$ 400,00 em 13º. A multa estimada é R$ 140,80, calculada à parte. Esses valores não integram o total bruto de R$ 4.133,33. Para a multa real, confira o extrato e informe a base dos depósitos devidos no vínculo."
      },
      {
        "heading": "FGTS e indenização não são a mesma verba",
        "markdown": "A dispensa antecipada sem justa causa pode gerar a indenização do art. 479 e a multa de 40% do FGTS, sem que uma substitua a outra. A indenização usa a remuneração restante; a multa usa os depósitos devidos no vínculo, com os critérios legais próprios.\n\nA multa de 40% na despedida sem justa causa está no art. 18, § 1º, da [Lei 8.036/1990](https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm). O art. 14 do [Decreto 99.684/1990](https://www.planalto.gov.br/ccivil_03/decreto/d99684.htm) equipara a ela a rescisão antecipada do contrato a termo, sem prejuízo do art. 479 da CLT.\n\nUm [acórdão publicado pelo TST](https://jurisprudencia-backend2.tst.jus.br/rest/documentos/39e6b832b579d170f6304c333f340474) trata expressamente dessa cumulação. A referência ilustra o fundamento, não garante o resultado de qualquer processo.\n\nSaque é assunto distinto da multa. No término normal do contrato a termo não há multa de 40%, mas a lei prevê a movimentação da conta (art. 20, IX, da Lei 8.036/1990). A liberação efetiva depende das regras do FGTS e da modalidade escolhida, inclusive saque-aniversário. Não trate o saldo inteiro como dinheiro necessariamente disponível na rescisão."
      },
      {
        "heading": "Quando existe cláusula do art. 481",
        "markdown": "Se o contrato contém cláusula assecuratória de direito recíproco de rescisão e ela é exercida antes do prazo, o art. 481 manda aplicar os princípios da rescisão dos contratos por prazo indeterminado. Os dois regimes não se somam: sem cláusula acionada, incide o art. 479 e não há aviso prévio; com a cláusula exercida, cabe aviso prévio e não incide o art. 479.\n\nO aviso prévio indenizado integra o tempo de serviço (art. 487, § 1º), o que pode acrescentar avos de 13º e de férias, e sobre ele há depósito de FGTS (Súmula 305 do TST). A calculadora considera essa projeção.\n\nA Súmula 163 do TST remete a esse regime para o aviso na rescisão antecipada do contrato de experiência. A simples existência da cláusula não transforma o término normal, na data prevista, em dispensa antecipada.\n\nFonte: [coletânea de súmulas do TST](https://www.tst.jus.br/documents/10157/cc23ec94-9e08-47e3-8ed6-2e662cee7690)."
      },
      {
        "heading": "Documentos e situações que pedem atenção",
        "markdown": "1. Separe o contrato e a prorrogação assinada, se houver.\n2. Confira a comunicação de desligamento e a data efetiva da saída.\n3. Reúna contracheques, termo de rescisão e extrato de FGTS.\n4. Confira a convenção ou o acordo coletivo aplicável.\n5. Compare cada parcela da memória de cálculo, sem misturar FGTS com o pagamento direto.\n\nHá garantia provisória de emprego também no contrato por prazo determinado para a gestante (art. 10, II, b, do ADCT e Súmula 244, III, do TST) e para quem sofreu acidente de trabalho (art. 118 da [Lei 8.213/1991](https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm) e Súmula 378, III, do TST). Nesses casos, pagar a indenização do art. 479 não encerra a discussão.\n\nOutras garantias de emprego, a validade do prazo e a alegação de justa causa também podem mudar a análise. A calculadora não decide esses conflitos."
      },
      {
        "heading": "Fontes e base legal",
        "markdown": "[CLT oficial](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm): arts. 443, 445, 451, 477, §§ 6º e 8º, 479, 481 e 487, § 1º. [Lei 8.036/1990](https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm): arts. 18, § 1º, e 20, IX. [Decreto 99.684/1990](https://www.planalto.gov.br/ccivil_03/decreto/d99684.htm): art. 14. [Lei 8.213/1991](https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm): art. 118. [Súmulas do TST](https://www.tst.jus.br/documents/10157/cc23ec94-9e08-47e3-8ed6-2e662cee7690): 163 (aviso prévio no regime do art. 481), 244, III (gestante), 305 (FGTS sobre aviso prévio) e 378, III (acidente de trabalho). [Acórdão do TST sobre art. 479 e multa de FGTS](https://jurisprudencia-backend2.tst.jus.br/rest/documentos/39e6b832b579d170f6304c333f340474).\n\nSe a saída foi iniciativa de quem trabalha, leia o [guia de pedido de demissão no contrato de experiência](/guias/pedido-de-demissao-contrato-de-experiencia). O art. 480 exige outra análise."
      }
    ],
    "faq": [
      {
        "question": "A empresa pode encerrar a experiência antes de 90 dias?",
        "answer": "Pode haver encerramento antes da data prevista, mas ele não elimina as obrigações da rescisão. Na dispensa sem justa causa, aplica-se o art. 479 ou, se a cláusula do art. 481 for acionada, o regime do aviso prévio. Gestante e quem sofreu acidente de trabalho têm garantia provisória de emprego também na experiência."
      },
      {
        "question": "A indenização é metade de toda a rescisão?",
        "answer": "Não. O art. 479 considera metade da remuneração que seria devida até o término do contrato. As demais verbas são calculadas separadamente."
      },
      {
        "question": "Recebo art. 479 e aviso prévio juntos?",
        "answer": "Não. São regimes que se excluem. Sem cláusula do art. 481 acionada, aplica-se o art. 479, sem aviso prévio. Com a cláusula exercida antes do prazo, a rescisão segue os princípios dos contratos por prazo indeterminado: cabe aviso prévio, sem a indenização do art. 479."
      },
      {
        "question": "A multa de 40% do FGTS substitui o art. 479?",
        "answer": "Não. São parcelas com bases diferentes e podem ser devidas na mesma dispensa antecipada sem justa causa. O FGTS fica separado das verbas brutas na calculadora."
      },
      {
        "question": "Se o contrato acabou na data prevista, há art. 479?",
        "answer": "Não. A indenização do art. 479 é relativa à dispensa antecipada sem justa causa. O término normal não gera essa indenização, aviso prévio ou multa de 40% do FGTS pelo simples encerramento do prazo. O saque do FGTS, porém, é previsto para a extinção normal do contrato a termo (art. 20, IX, da Lei 8.036/1990)."
      },
      {
        "question": "A calculadora e o PDF são pagos?",
        "answer": "Não. O cálculo é gratuito e funciona sem cadastro. A exportação em PDF ou Word também é gratuita, com uma conta. Os recursos de IA pertencem aos planos pagos, com teste de 7 dias iniciado na primeira Análise, Diagnóstico ou Petição."
      }
    ],
    "cta": {
      "links": [
        {
          "label": "Calcular rescisão de experiência",
          "to": "/calculadoras/rescisao-trabalhista/contrato-de-experiencia"
        }
      ],
      "plano": "A calculadora e a exportação em PDF ou Word são gratuitas. Para exportar, entre na conta gratuita. Análise de documentos, Diagnóstico e Petição usam IA dos planos pagos, com teste de 7 dias iniciado na primeira dessas ações.",
      "related": [
        {
          "label": "Pedido de demissão no contrato de experiência",
          "to": "/guias/pedido-de-demissao-contrato-de-experiencia"
        },
        {
          "label": "Todas as calculadoras",
          "to": "/calculadoras"
        }
      ],
      "aviso": "Conteúdo informativo, elaborado em dezembro de 2026. Exemplos hipotéticos para remuneração mensal constante. Não substitui a análise do contrato, das provas e da norma coletiva aplicável. Garantias de emprego, como as da gestante e de quem sofreu acidente de trabalho, justa causa e rescisão indireta exigem avaliação específica."
    }
  },
  {
    "path": "/guias/pedido-de-demissao-contrato-de-experiencia",
    "title": "Pedido de demissão no contrato de experiência: descontos e cálculo",
    "description": "Saiba quando há desconto do art. 480 da CLT, quais são os limites e como a cláusula do art. 481 muda o cálculo. Exemplo e calculadora grátis.",
    "h1": "Pedido de demissão no contrato de experiência: o que pode ser descontado",
    "resposta": "Pedir demissão antes do fim da experiência não autoriza descontar automaticamente metade dos dias restantes. Sem cláusula assecuratória acionada, o art. 480 da CLT trata dos prejuízos causados ao empregador, que precisam ser demonstrados, e limita a indenização ao valor equivalente ao art. 479. Na compensação do acerto, também se observa o art. 477, § 5º. Com a cláusula do art. 481 exercida, a análise passa ao regime do aviso prévio.",
    "sections": [
      {
        "heading": "Primeiro, identifique o tipo de saída",
        "markdown": "O pedido de demissão é iniciativa de quem trabalha. Não é a mesma situação que dispensa sem justa causa pela empresa, acordo de rescisão ou rescisão indireta. Também não se confunde com deixar o contrato terminar na data combinada.\n\nConfira as datas de início, término previsto e saída, incluindo eventual prorrogação. O contrato de experiência não pode exceder 90 dias. Confira ainda a cláusula assecuratória de direito recíproco de rescisão: se exercida antes do prazo, ela altera as regras aplicáveis."
      },
      {
        "heading": "Art. 480: prejuízo não é desconto automático",
        "markdown": "O art. 480 da CLT prevê indenização pelos prejuízos que a saída antecipada causar ao empregador. Seu § 1º limita o valor ao que seria devido ao empregado em situação equivalente pelo art. 479. Isso não transforma o limite em valor automaticamente devido.\n\nÉ preciso identificar e demonstrar o prejuízo e sua relação com a saída. A mera indicação de que faltavam dias para o término não comprova uma perda nesse valor.\n\nConfira também o que o contrato prevê. O art. 462, § 1º, da CLT só admite desconto por dano causado pelo empregado quando essa possibilidade foi acordada ou quando há dolo. Como essa regra se combina com o art. 480 é ponto a examinar no caso concreto.\n\nEm [notícia de julgamento publicada pelo TST](https://www.tst.jus.br/-/trabalhadora-nao-sera-descontada-por-rescindir-contrato-antes-do-prazo), o tribunal relata a devolução de desconto porque o prejuízo não foi comprovado. É um caso concreto, não uma garantia de resultado para outras situações.\n\nFonte normativa: [CLT no Planalto](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm)."
      },
      {
        "heading": "Quais limites conferir no acerto",
        "markdown": "Na estimativa do Honorífico, o desconto do art. 480 considera o menor valor entre o prejuízo comprovado informado, metade da remuneração dos dias restantes e um mês de remuneração para a compensação no pagamento rescisório (art. 477, § 5º).\n\nO limite do art. 480 e o limite de compensação no acerto são coisas diferentes. A calculadora estima o desconto no acerto; não decide se existe prejuízo nem resolve uma eventual cobrança judicial.\n\nSem prejuízo comprovado informado, ela não aplica desconto do art. 480. Isso não significa certificar que nunca existiu prejuízo: significa não inventar um valor para a conta."
      },
      {
        "heading": "Exemplo: o teto não é o desconto devido",
        "markdown": "Exemplo hipotético para reproduzir na calculadora: remuneração mensal de R$ 2.400,00, admissão em 01/09/2026, término previsto em 29/11/2026 e desligamento em 20/10/2026. O contrato tem 90 dias e restam 40 dias após o desligamento. Não há cláusula assecuratória. Considere salário de setembro já pago, sem adicionais, adiantamentos ou descontos tributários.\n\n| Parcela | Conta | Valor |\n|---|---|---|\n| Saldo de salário de outubro | R$ 2.400,00 / 30 x 20 | R$ 1.600,00 |\n| 13º proporcional | R$ 2.400,00 x 2/12 | R$ 400,00 |\n| Férias proporcionais | R$ 2.400,00 x 2/12 | R$ 400,00 |\n| Terço de férias | R$ 400,00 / 3 | R$ 133,33 |\n| Verbas brutas antes de eventual desconto | Soma das parcelas acima | R$ 2.533,33 |\n\nOs 40 dias restantes correspondem a um teto de R$ 1.600,00 pelo art. 480, § 1º: R$ 2.400,00 / 30 x 40 x 50%. O limite de um mês de remuneração é R$ 2.400,00.\n\n| Prejuízo comprovado informado | Desconto estimado | Verbas após esse desconto, antes de tributos |\n|---|---|---|\n| R$ 0,00 | R$ 0,00 | R$ 2.533,33 |\n| R$ 600,00 | R$ 600,00 | R$ 1.933,33 |\n| R$ 2.000,00 | R$ 1.600,00 | R$ 933,33 |\n\nA tabela mostra hipóteses distintas, não prova prejuízo real. Informe o valor somente após conferir os documentos. O total ainda pode mudar por tributos, adiantamentos e outros descontos cabíveis."
      },
      {
        "heading": "O que permanece devido e o que muda no FGTS",
        "markdown": "Em regra, o pedido de demissão preserva saldo de salário, 13º proporcional e férias proporcionais com um terço, observadas as regras de apuração. Eventual desconto deve aparecer em linha separada, com fundamento e valor identificáveis.\n\nO pedido de demissão, por si só, não gera multa de 40% do FGTS nem autoriza o saque-rescisão. Os depósitos devidos continuam vinculados à conta do FGTS. Outras hipóteses legais de movimentação devem ser verificadas separadamente.\n\nNa calculadora, os depósitos estimados ficam fora do total das verbas. Não acrescente o saldo do FGTS ao valor que a empresa pagará diretamente."
      },
      {
        "heading": "Quando pode haver aviso prévio",
        "markdown": "Se a cláusula assecuratória do art. 481 existe e é exercida antes do prazo, aplicam-se os princípios da rescisão dos contratos por prazo indeterminado. Nessa hipótese, o aviso passa a ser relevante, conforme a Súmula 163 do TST e o art. 487 da CLT. A cláusula precisa constar do contrato: sem ela, valem os arts. 479 e 480.\n\nA calculadora estima desconto de 30 dias quando o pedido aciona esse regime, sem cumprimento ou dispensa do aviso (art. 487, § 2º). O acréscimo da Lei 12.506/2011 depende de anos completos de serviço na mesma empresa e não se forma em um contrato de até 90 dias. Se houve aviso trabalhado, dispensa expressa ou regra coletiva própria, confira o ajuste do caso antes de usar esse resultado.\n\nSem cláusula acionada, não se deve substituir automaticamente o exame do art. 480 por desconto de aviso prévio, nem somar os dois regimes.\n\nFonte: [coletânea de súmulas do TST](https://www.tst.jus.br/documents/10157/cc23ec94-9e08-47e3-8ed6-2e662cee7690)."
      },
      {
        "heading": "Como conferir um desconto apresentado pela empresa",
        "markdown": "1. Peça o termo de rescisão com as parcelas discriminadas.\n2. Confira o contrato, a prorrogação e a cláusula de rescisão antecipada.\n3. Solicite a identificação do prejuízo alegado e os documentos que o sustentam.\n4. Compare o valor com a metade da remuneração restante e o limite de compensação no acerto.\n5. Confira se não houve soma indevida de desconto de aviso e art. 480.\n6. Guarde o pedido de demissão e a comunicação sobre cumprimento ou dispensa de aviso.\n\nSe o desconto for controvertido, a memória ajuda a organizar a discussão, mas não substitui a análise jurídica das provas. Não presuma que assinar um termo esclarece ou resolve toda divergência.\n\nA gestante (art. 10, II, b, do ADCT e Súmula 244, III, do TST) e quem sofreu acidente de trabalho (art. 118 da [Lei 8.213/1991](https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm) e Súmula 378, III, do TST) têm garantia provisória de emprego também na experiência. Antes de pedir demissão nessas situações, avalie o que se deixa de ter.\n\nMenor de 18 anos não pode dar quitação da rescisão sem assistência dos responsáveis legais (art. 439 da CLT). Pedido de demissão obtido por coação ou outro vício de consentimento pode ser questionado."
      },
      {
        "heading": "Fontes e base legal",
        "markdown": "[CLT oficial](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm): arts. 439, 445, 451, 462, § 1º, 477, § 5º, 479, 480, 481 e 487, § 2º. [Lei 8.213/1991](https://www.planalto.gov.br/ccivil_03/leis/l8213cons.htm): art. 118. [Súmulas do TST](https://www.tst.jus.br/documents/10157/cc23ec94-9e08-47e3-8ed6-2e662cee7690): 163 (aviso no regime do art. 481), 244, III (gestante) e 378, III (acidente de trabalho). [Notícia de julgamento do TST sobre prejuízo não comprovado](https://www.tst.jus.br/-/trabalhadora-nao-sera-descontada-por-rescindir-contrato-antes-do-prazo).\n\nSe foi a empresa quem encerrou o contrato, consulte o [guia de demissão antecipada no contrato de experiência](/guias/demissao-antecipada-contrato-de-experiencia)."
      }
    ],
    "faq": [
      {
        "question": "Pedir demissão na experiência gera multa automática de 50%?",
        "answer": "Não. Sem cláusula do art. 481 acionada, o art. 480 trata de indenização pelos prejuízos causados ao empregador. Metade da remuneração restante é um limite, não prova do prejuízo nem desconto automático."
      },
      {
        "question": "E se a empresa não demonstrar prejuízo?",
        "answer": "Não basta aplicar o teto como se fosse dívida certa. A necessidade de comprovação deve ser examinada. Na calculadora, sem prejuízo comprovado informado, o desconto do art. 480 fica zerado."
      },
      {
        "question": "O desconto pode superar um salário no acerto?",
        "answer": "O art. 477, § 5º, limita a compensação no pagamento rescisório a um mês de remuneração. Esse limite é diferente do teto da indenização do art. 480. A calculadora aplica ambos à estimativa do desconto no acerto."
      },
      {
        "question": "Tenho que cumprir aviso prévio na experiência?",
        "answer": "Depende do contrato e do regime da saída. Com cláusula assecuratória do art. 481 exercida antes do prazo, aplicam-se os princípios dos contratos por prazo indeterminado. Sem ela acionada, o exame é do art. 480, e não de aviso automático."
      },
      {
        "question": "Posso sacar o FGTS ao pedir demissão?",
        "answer": "O pedido de demissão, por si só, não autoriza saque-rescisão nem gera multa de 40%. Outras hipóteses legais de saque devem ser verificadas separadamente."
      },
      {
        "question": "A IA precisa ser usada para calcular?",
        "answer": "Não. A calculadora gratuita faz as contas sem IA. A exportação em PDF ou Word exige apenas conta gratuita. Análise de documentos, Diagnóstico e Petição são recursos dos planos pagos, com teste de 7 dias iniciado na primeira dessas ações."
      }
    ],
    "cta": {
      "links": [
        {
          "label": "Calcular rescisão de experiência",
          "to": "/calculadoras/rescisao-trabalhista/contrato-de-experiencia"
        }
      ],
      "plano": "A calculadora e a exportação em PDF ou Word são gratuitas. Para exportar, entre na conta gratuita. Análise de documentos, Diagnóstico e Petição usam IA dos planos pagos, com teste de 7 dias iniciado na primeira dessas ações.",
      "related": [
        {
          "label": "Demissão antecipada pela empresa",
          "to": "/guias/demissao-antecipada-contrato-de-experiencia"
        },
        {
          "label": "Todas as calculadoras",
          "to": "/calculadoras"
        }
      ],
      "aviso": "Conteúdo informativo, elaborado em dezembro de 2026. Exemplos hipotéticos para remuneração mensal constante. Não substitui a análise do contrato, das provas e da norma coletiva aplicável. Garantias de emprego, como as da gestante e de quem sofreu acidente de trabalho, justa causa e rescisão indireta exigem avaliação específica."
    }
  },
  {
    "path": "/guias/lei-15472-2026-natureza-alimentar-honorarios",
    "title": "Lei 15.472/2026: natureza alimentar dos honorários advocatícios | Honorífico",
    "description": "O que a Lei 15.472/2026 mudou nos arts. 22 e 24 do Estatuto da Advocacia, o que ela não mudou e o que conferir no contrato de honorários.",
    "h1": "Lei 15.472/2026: natureza alimentar dos honorários advocatícios",
    "resposta": "A Lei 15.472, de 21 de julho de 2026, está em vigor desde a publicação no Diário Oficial da União, em 22 de julho de 2026. Ela alterou os arts. 22 e 24 da Lei 8.906/1994, o Estatuto da Advocacia, para explicitar a natureza alimentar dos honorários advocatícios. A lei não criou um modelo obrigatório de contrato e não tratou de inteligência artificial, golpes ou segurança da contratação.",
    "sections": [
      {
        "heading": "O que diz a lei",
        "markdown": "O art. 1º da Lei 15.472/2026 incluiu o § 9º no art. 22 do Estatuto:\n\n*\"Os honorários decorrentes da prestação de serviço profissional constituem direito dos inscritos na OAB, têm natureza alimentar e gozam dos mesmos privilégios dos créditos oriundos da legislação do trabalho, sejam eles convencionados, fixados ou arbitrados por ato judicial ou de sucumbência, sendo-lhes assegurado tratamento privilegiado em qualquer modalidade de concurso de credores.\"*\n\nO mesmo artigo deu nova redação ao art. 24:\n\n*\"O ato judicial que fixar ou arbitrar honorários e o contrato escrito que os estipular são títulos executivos e constituem crédito privilegiado na falência, na concordata, na recuperação judicial e extrajudicial, no concurso de credores, na insolvência civil e na liquidação extrajudicial.\"*\n\nO art. 2º determina que a lei entra em vigor na data de sua publicação.\n\nFontes: [Lei 15.472/2026 na Câmara dos Deputados](https://www2.camara.leg.br/legin/fed/lei/2026/lei-15472-21-julho-2026-799661-publicacaooriginal-180555-pl.html) e [Lei 8.906/1994 compilada no Planalto](https://www.planalto.gov.br/ccivil_03/leis/l8906.htm)."
      },
      {
        "heading": "O que mudou",
        "markdown": "A natureza alimentar dos honorários já estava no art. 85, § 14, do Código de Processo Civil, no capítulo dos honorários de sucumbência: *\"Os honorários constituem direito do advogado e têm natureza alimentar, com os mesmos privilégios dos créditos oriundos da legislação do trabalho, sendo vedada a compensação em caso de sucumbência parcial.\"*\n\nA novidade é a sede e o alcance no próprio Estatuto. O § 9º do art. 22 diz, de forma expressa, que essa natureza e esses privilégios alcançam os honorários convencionados, os fixados ou arbitrados por ato judicial e os de sucumbência.\n\nNo art. 24, a lista dos procedimentos em que o crédito é privilegiado passou a incluir a recuperação judicial e a recuperação extrajudicial. O contrato escrito que estipula honorários continua sendo título executivo, como já previa esse artigo."
      },
      {
        "heading": "O que a lei não fez",
        "markdown": "- A Lei 15.472/2026 não alterou o Código de Processo Civil.\n- Ela não instituiu cláusula obrigatória sobre uso de inteligência artificial, prevenção de golpes ou proteção de dados no contrato de honorários.\n- Ela não substitui a análise do caso concreto. Questões que dependem de título, de fase processual ou de entendimento judicial, como os limites da penhora, não estão escritas nessa lei e não devem ser afirmadas a partir dela."
      },
      {
        "heading": "O que conferir no contrato de honorários",
        "markdown": "A lei reforça a proteção do crédito. Ela não torna inútil um contrato bem escrito. Vale revisar se o contrato:\n\n- delimita o objeto, com processo, instância e atos abrangidos;\n- distingue honorários contratuais e honorários de sucumbência, que pertencem ao advogado (art. 23 da Lei 8.906/1994);\n- indica valor, percentual, base de cálculo e forma de pagamento;\n- prevê reembolso de despesas, reajuste, mora e rescisão;\n- está assinado de forma que permita tratá-lo como título executivo.\n\nCláusulas sobre uso de inteligência artificial, conferência de dados bancários e prevenção de golpe podem ser úteis na relação com o cliente. Elas não decorrem da Lei 15.472/2026. Se entrarem no contrato, entram como escolha contratual, não como exigência dessa lei.\n\nO Honorífico tem um [modelo de contrato de prestação de serviços advocatícios](/modelos-de-minutas/contrato-prestacao-servicos-advocaticios) para adaptar."
      },
      {
        "heading": "Base legal",
        "markdown": "- [Lei 15.472/2026](https://www2.camara.leg.br/legin/fed/lei/2026/lei-15472-21-julho-2026-799661-publicacaooriginal-180555-pl.html), arts. 1º e 2º, DOU de 22/07/2026.\n- [Lei 8.906/1994](https://www.planalto.gov.br/ccivil_03/leis/l8906.htm), arts. 22, § 9º, 23 e 24, com a redação da Lei 15.472/2026 nos arts. 22, § 9º, e 24.\n- [Código de Processo Civil](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm), art. 85, § 14."
      }
    ],
    "faq": [
      {
        "question": "Os honorários contratuais têm natureza alimentar?",
        "answer": "Sim. O § 9º do art. 22 da Lei 8.906/1994, incluído pela Lei 15.472/2026, alcança expressamente os honorários convencionados, além dos fixados ou arbitrados por ato judicial e dos de sucumbência."
      },
      {
        "question": "A lei obriga a refazer o contrato de honorários?",
        "answer": "Não. A lei não criou modelo obrigatório nem exigiu cláusulas novas. O contrato escrito continua sendo título executivo, nos termos do art. 24 do Estatuto."
      },
      {
        "question": "A recuperação judicial entrou na regra do crédito privilegiado?",
        "answer": "Sim. A nova redação do art. 24 inclui a recuperação judicial e a recuperação extrajudicial entre os procedimentos em que o ato judicial e o contrato escrito constituem crédito privilegiado."
      },
      {
        "question": "Desde quando a lei vale?",
        "answer": "Desde a publicação no Diário Oficial da União, em 22 de julho de 2026 (art. 2º da Lei 15.472/2026)."
      }
    ],
    "cta": {
      "titulo": "Modelo de contrato de honorários",
      "links": [
        {
          "label": "Abrir o modelo de contrato",
          "to": "/modelos-de-minutas/contrato-prestacao-servicos-advocaticios"
        }
      ],
      "plano": "O modelo é gratuito. Análise de documentos, Diagnóstico e Petição usam IA dos planos pagos, com teste de 7 dias iniciado na primeira dessas ações.",
      "ia": "Para examinar um caso concreto, descreva a situação no Diagnóstico ou pergunte no Chat jurídico.",
      "related": [
        {
          "label": "Todos os guias",
          "to": "/guias"
        },
        {
          "label": "Consulta de jurisprudência",
          "to": "/jurisprudencia"
        },
        {
          "label": "Consulta de legislação",
          "to": "/legislacao"
        }
      ],
      "aviso": "Conteúdo informativo, atualizado em dezembro de 2026. Não substitui a análise de um advogado sobre o caso concreto."
    }
  }
];
