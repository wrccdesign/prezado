/** Finite public embed contract. Never accepts a parent URL or sends calculation data to the parent. */
export const EMBED_CALCULATORS = {
  correcao: { title: 'Correção monetária e juros', path: '/calculadoras/correcao-monetaria-juros-lei-14905' },
  rescisao: { title: 'Rescisão trabalhista', path: '/calculadoras/rescisao-trabalhista' },
} as const;
export type EmbedCalculator = keyof typeof EMBED_CALCULATORS;
export const PARTNER_PAGE = {
  path: '/calculadoras/para-seu-site',
  heading: 'Calculadoras gratuitas no seu site',
  description: 'Incorpore as calculadoras de correção monetária e rescisão do Honorífico no seu site, com atribuição e link para a memória de cálculo.',
};
export function isEmbedCalculator(value: string | undefined): value is EmbedCalculator {
  return value === 'correcao' || value === 'rescisao';
}
export function partnerCode(value: string | null | undefined): string {
  return value && /^[a-z0-9][a-z0-9-]{0,63}$/.test(value) ? value : 'sem-parceiro';
}
export function embedEventContext(path: string, search: string) {
  const match = /^\/incorporar\/(correcao|rescisao)\/?$/.exec(path);
  return match ? { incorporado: true, parceiro: partnerCode(new URLSearchParams(search).get('parceiro')) } : {};
}
export function calculatorSiteUrl(calculator: EmbedCalculator, params: Record<string, string>, partner: string) {
  const url = new URL(EMBED_CALCULATORS[calculator].path, 'https://honorifico.com.br');
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set('utm_source', partnerCode(partner));
  url.searchParams.set('utm_medium', 'embed');
  url.searchParams.set('utm_campaign', 'calculadoras-parceiros');
  return url.toString();
}
export function embedSnippet(calculator: EmbedCalculator, partner: string) {
  const code = partnerCode(partner);
  const src = `https://honorifico.com.br/incorporar/${calculator}?parceiro=${code}`;
  const back = calculatorSiteUrl(calculator, {}, code);
  return `<iframe src="${src}" title="${EMBED_CALCULATORS[calculator].title}, Honorífico" width="100%" height="1000" style="border:1px solid #e6e1d8;border-radius:8px" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>\n<p>Calculadora gratuita do <a href="${back}" target="_blank" rel="noopener">Honorífico</a>.</p>`;
}
