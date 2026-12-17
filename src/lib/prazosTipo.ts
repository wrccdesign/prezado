/**
 * Opções da calculadora de prazo processual. Só nomeiam o ato e o número de dias:
 * a contagem continua na função `calcular-prazo`, sem regra nova por opção.
 *
 * `termo: "evento"` marca os atos cujo dia do começo não é a disponibilização no DJe
 * (CPC, art. 231): a data informada é tratada como o dia do começo, e a contagem
 * parte do dia útil seguinte (art. 224).
 */
export interface PrazoTipo {
  id: string;
  label: string;
  dias: number;
  materia: "civel" | "trabalhista" | "penal";
  termo?: "evento";
  nota?: string;
}

export const PRAZOS_TIPO: PrazoTipo[] = [
  { id: "contestacao", label: "Contestação", dias: 15, materia: "civel" },
  { id: "apelacao", label: "Recurso de apelação", dias: 15, materia: "civel" },
  { id: "embargos", label: "Embargos de declaração", dias: 5, materia: "civel" },
  { id: "agravo", label: "Agravo de instrumento", dias: 15, materia: "civel" },
  { id: "especial", label: "Recurso Especial/Extraordinário", dias: 15, materia: "civel" },
  { id: "contrarrazoes", label: "Contrarrazões de apelação", dias: 15, materia: "civel" },
  { id: "replica", label: "Réplica à contestação", dias: 15, materia: "civel" },
  {
    id: "recurso_inominado", label: "Recurso inominado (Juizado Especial Cível)", dias: 10, materia: "civel",
    nota: "Juizado Especial Cível: contagem em dias úteis pelo art. 12-A da Lei 9.099/95. O preparo deve ser feito nas 48 horas seguintes à interposição, sem nova intimação (art. 42, § 1º). Esta calculadora não conta prazo em horas.",
  },
  {
    id: "embargos_execucao", label: "Embargos à execução", dias: 15, materia: "civel", termo: "evento",
    nota: "Este prazo não começa na disponibilização no DJe. Informe o dia do começo previsto no art. 231 do CPC, como a data de juntada do mandado de citação cumprido, e mantenha a opção de publicação ou intimação. A contagem parte do dia útil seguinte.",
  },
  {
    id: "impugnacao_cumprimento", label: "Impugnação ao cumprimento de sentença", dias: 15, materia: "civel", termo: "evento",
    nota: "Este prazo começa quando termina o prazo de pagamento do art. 523 do CPC, sem nova intimação (art. 525). Informe o último dia do prazo de pagamento e mantenha a opção de publicação ou intimação. A contagem parte do dia útil seguinte.",
  },
  { id: "recurso_ordinario", label: "Recurso ordinário (trabalhista)", dias: 8, materia: "trabalhista" },
  { id: "apelacao_penal", label: "Apelação criminal", dias: 5, materia: "penal" },
  { id: "personalizado", label: "Prazo personalizado", dias: 0, materia: "civel" },
];
