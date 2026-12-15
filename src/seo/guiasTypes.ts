export type GuiaLink = { label: string; to: string };
export type GuiaData = {
  path: string;
  title: string;
  description: string;
  h1: string;
  resposta: string;
  sections: { heading: string; markdown: string }[];
  faq: { question: string; answer: string }[];
  /** `titulo` e `ia` substituem o convite padrão de cálculo em guias sem calculadora. */
  cta: { titulo?: string; ia?: string; links: GuiaLink[]; plano: string; related: GuiaLink[]; aviso: string };
};
