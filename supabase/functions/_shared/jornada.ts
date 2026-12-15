/**
 * Transição da duração normal do trabalho: EC 141/2026 (art. 6º) e divisores do
 * salário-hora do Decreto 13.173/2026 (art. 5º). Regras puras, com datas tiradas do
 * texto oficial; a calculadora e a IA leem daqui para nunca divergirem.
 */
export const FONTES_JORNADA = {
  ec141: 'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc141.htm',
  decreto13173: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D13173.htm',
  portaria2041: 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/Portaria2041de19denovembrode2026compiladaem11.12.26.pdf',
  stf: 'https://noticias.stf.jus.br/postsnoticias/entenda-stf-vai-decidir-regras-de-transicao-para-implementacao-da-jornada-5x2/',
} as const;

export interface EtapaJornada { desde: string; horasSemanais: number; divisor: number; fundamento: string }
/** Da mais recente para a mais antiga; `desde` é o primeiro dia da etapa (AAAA-MM-DD). */
export const ETAPAS_JORNADA: readonly EtapaJornada[] = [
  { desde: '2027-12-16', horasSemanais: 40, divisor: 200, fundamento: 'EC 141/2026, art. 6º, II, e Decreto 13.173/2026, art. 5º, II' },
  { desde: '2026-12-16', horasSemanais: 42, divisor: 210, fundamento: 'EC 141/2026, art. 6º, I, e Decreto 13.173/2026, art. 5º, I' },
  { desde: '0001-01-01', horasSemanais: 44, divisor: 220, fundamento: 'redação anterior do art. 7º, XIII, da Constituição, e art. 64 da CLT' },
];

/** Etapa aplicável à data do fato (dia em que a hora foi trabalhada). */
export function etapaJornada(dataIso: string): EtapaJornada {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataIso)) throw new Error('Informe a data das horas trabalhadas.');
  return ETAPAS_JORNADA.find(e => dataIso >= e.desde)!;
}

/** Artigos sempre levados à IA quando o assunto é jornada, divisor ou repouso semanal. */
export const ARTIGOS_JORNADA: readonly { norma: 'ec141' | 'd13173' | 'p2041'; numero: string }[] = [
  { norma: 'ec141', numero: '1' }, { norma: 'ec141', numero: '2' }, { norma: 'ec141', numero: '6' }, { norma: 'ec141', numero: '10' },
  { norma: 'd13173', numero: '5' }, { norma: 'p2041', numero: '10' }, { norma: 'p2041', numero: '16' },
];

const TEMA = /\bjornada|horas? extras?|horas? extraordinarias?|salario[- ]hora|\bdivisor\b|\b4[024] ?(?:h\b|horas)|repouso semanal|descanso semanal|\b[56] ?x ?[12]\b|banco de horas|adicional noturno|duracao do trabalho|\b(?:ec|emenda(?: constitucional| a constituicao)?)\s*(?:n\S{0,2}\s*)?141\b|13\.?173|\b2\.?041\b/;
export function temaJornada(consulta: string) {
  return TEMA.test(consulta.slice(0, 20000).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
}

/** Nota fixa de referência para a IA; vazia quando a consulta não trata do tema. */
export function blocoTransicaoJornada(consulta: string) {
  if (!temaJornada(consulta)) return '';
  return `

## Transição da duração do trabalho (Emenda Constitucional 141/2026)
Referência conferida nos textos oficiais em 15/12/2026. Aplique a regra conforme a data dos fatos e cite os links abaixo exatamente como fornecidos.
- Art. 7º, XIII, da Constituição, redação da EC 141/2026: duração normal não superior a 8 horas diárias e 40 horas semanais. Não cite mais 44 horas como regra atual.
- Transição (EC 141/2026, art. 6º): até 15/12/2026, limite de 44 horas semanais; de 16/12/2026 a 15/12/2027, limite de 42 horas semanais; a partir de 16/12/2027, limite de 40 horas semanais.
- Art. 7º, XV, da Constituição, redação da EC 141/2026, em vigor desde 16/12/2026 (art. 10, I): repouso semanal remunerado de 2 dias, um dos quais preferencialmente aos domingos. Para fatos anteriores, um repouso semanal.
- Divisor do salário-hora (Decreto 13.173/2026, art. 5º, e Portaria MTE 2.041/2026, art. 10): 210 enquanto o limite for de 42 horas e 200 quando for de 40 horas. Para horas trabalhadas até 15/12/2026 na jornada de 44 horas, divisor 220 (art. 64 da CLT). Prevalece o divisor inferior previsto em lei, convenção ou acordo coletivo, ou decorrente de jornada contratual menor, sempre o mais favorável ao empregado.
- A redução não autoriza redução salarial nominal, proporcional ou de qualquer espécie, inclusive dos pisos (EC 141/2026, art. 2º). Saldo de salário, férias, 13º, aviso prévio e FGTS não mudam por si só.
- Há regras próprias para turnos de revezamento, 12x36, empregado com diploma superior e remuneração elevada (EC 141/2026, art. 8º) e contratos com a administração pública (art. 9º). Não generalize a regra comum para esses casos.
- STF, ADIs 8041, 8042, 8051 e 8052, relator ministro Flávio Dino: a liminar de 12/11/2026 admite, sem norma coletiva, distribuir as 42 horas em 5 dias de até 8h24, sem adicional de hora extra sobre os minutos além da oitava hora, até 15/12/2027. O resultado do julgamento de mérito não foi conferido nesta base: não apresente essa regra como definitiva e oriente a conferir a decisão no site do STF.
Fontes: ${FONTES_JORNADA.ec141} , ${FONTES_JORNADA.decreto13173} , ${FONTES_JORNADA.portaria2041} , ${FONTES_JORNADA.stf}
`;
}
