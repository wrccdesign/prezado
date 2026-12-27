// Canal humano de suporte. Um só lugar para e-mail e prazo, para que rodapé,
// planos, conta e perguntas frequentes nunca prometam prazos diferentes.
export const SUPORTE_EMAIL = "contato@honorifico.com.br";
export const SUPORTE_MAILTO = `mailto:${SUPORTE_EMAIL}`;
/** Prazo declarado de resposta. Deixe vazio para não declarar prazo. */
export const SUPORTE_PRAZO: string = "até 1 dia útil";

export const SUPORTE_FRASE = SUPORTE_PRAZO
  ? `Uma pessoa da equipe responde em ${SUPORTE_PRAZO}.`
  : "Uma pessoa da equipe responde.";

export const SUPORTE_RESPOSTA_FAQ = `Escreva para ${SUPORTE_EMAIL}. ${SUPORTE_FRASE} O atendimento cobre uso da plataforma, conta, cobrança e reembolso; não é consultoria jurídica sobre o caso.`;
