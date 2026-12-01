import { CORRECAO_BASE_PATH } from "./correcaoIndices";

// Reproducible inputs, not frozen rates or a financial result. The calculator
// reads the official series again when the example is opened.
export const TAXA_LEGAL_EXAMPLE_PARAMS = {
  valor: "10000",
  data_inicial: "2025-01-01",
  data_final: "2025-06-30",
  indice: "ipca",
  pro_rata: "1",
  regime_juros: "legal_14905",
  tipo_juros: "simples",
  juros_data_inicial: "2025-03-01",
  juros_data_final: "2025-06-30",
  multa: "0",
  honorarios: "0",
} as const;

export const TAXA_LEGAL_EXAMPLE_URL = `${CORRECAO_BASE_PATH}?${new URLSearchParams(TAXA_LEGAL_EXAMPLE_PARAMS)}`;

export const TAXA_LEGAL_EXAMPLE = {
  heading: "Exemplo: correção desde janeiro, juros desde março",
  description: "Exemplo ilustrativo de uma dívida de R$ 10.000,00, sem critério contratual próprio. A correção começa em 01/01/2025 e os juros em 01/03/2025. As duas parcelas terminam em 30/06/2025. Essas datas servem apenas ao exemplo, não definem o termo inicial de um caso concreto.",
  rows: [
    ["Valor original", "R$ 10.000,00"],
    ["Correção pelo IPCA", "01/01/2025 a 30/06/2025"],
    ["Juros pela Taxa Legal", "01/03/2025 a 30/06/2025"],
    ["Tipo de juros", "Simples, sobre o saldo corrigido"],
    ["Meses parciais", "Pro rata die ligado"],
    ["Multa e honorários", "0%"],
  ],
  explanation: "Janeiro e fevereiro recebem apenas correção monetária. De março a junho, incidem também os juros pela Taxa Legal. O total é o valor corrigido somado aos juros, sem multa nem honorários neste exemplo.",
  verification: "Ao conferir, o resultado é calculado com as séries oficiais disponíveis e mostra o valor corrigido, os juros, o total e a data de sincronização. A memória mês a mês permite verificar cada parcela; não usamos uma taxa média ou um total fixo neste exemplo.",
};

export const TAXA_LEGAL_SOURCES = [
  { label: "Lei 14.905/2024, alterações dos arts. 389 e 406 do Código Civil", to: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14905.htm" },
  { label: "Banco Central: Taxa Legal e metodologia de cálculo", to: "https://www.bcb.gov.br/estabilidadefinanceira/taxalegal" },
  { label: "IPCA, série SGS 433: dados do período do exemplo", to: "https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json&dataInicial=01/01/2025&dataFinal=30/06/2025" },
  { label: "Taxa Legal, série SGS 29543: dados do período do exemplo", to: "https://api.bcb.gov.br/dados/serie/bcdata.sgs.29543/dados?formato=json&dataInicial=01/03/2025&dataFinal=30/06/2025" },
];