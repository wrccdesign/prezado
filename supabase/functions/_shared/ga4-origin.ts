/**
 * Primeira origem da conta nos eventos de funil (cadastro, teste, pagamento).
 * Mesmos nomes no navegador e no servidor, para o relatório ligar a página de
 * entrada à assinatura. Só campos de origem: nunca dados pessoais.
 */
export interface FirstTouchRow {
  first_landing_path?: string | null;
  first_utm_source?: string | null;
  first_utm_medium?: string | null;
  first_utm_campaign?: string | null;
  first_referrer_host?: string | null;
  first_ref?: string | null;
}

const FIELDS: Array<[keyof FirstTouchRow, string]> = [
  ["first_landing_path", "primeira_pagina"],
  ["first_utm_source", "primeira_fonte"],
  ["first_utm_medium", "primeiro_meio"],
  ["first_utm_campaign", "primeira_campanha"],
  ["first_referrer_host", "primeiro_site"],
  ["first_ref", "primeiro_ref"],
];

export function originParams(row: FirstTouchRow | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!row) return out;
  for (const [column, name] of FIELDS) {
    const value = row[column];
    // O GA4 corta parâmetros acima de 100 caracteres; o endereço perde a consulta.
    if (typeof value === "string" && value.trim()) out[name] = value.trim().split("?")[0].slice(0, 100);
  }
  return out;
}
