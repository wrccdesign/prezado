/**
 * Regras puras para dizer o que um registro do acervo realmente contém.
 * Boa parte do acervo vem do DataJud e traz só a lista de andamentos do
 * processo, sem ementa nem fundamentação: isso nunca é apresentado como decisão.
 */
export const MIN_EMENTA = 50;
export const MIN_TEXTO = 200;
export const LIMITE_TEXTO = 30000;
export const LIMITE_ANDAMENTOS = 6000;

export const REGISTRO_DECISAO = "decisão com fundamentação";
export const REGISTRO_ANDAMENTO = "registro de andamento";

const ORIGENS: Record<string, string> = {
  datajud: "DataJud (CNJ)",
  datajud_fallback: "DataJud (CNJ)",
  datajud_live: "DataJud (CNJ)",
  scraping_esaj: "portal e-SAJ do tribunal",
  scraping_tj_proprio: "site do tribunal",
  manual: "cadastro do Honorífico",
};

const limpo = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

export function nomeDaOrigem(source: unknown) {
  const s = limpo(source);
  return s ? ORIGENS[s] ?? "acervo do Honorífico" : "acervo do Honorífico";
}

/** Texto montado pela coleta do DataJud: cabeçalho do processo e linhas "Movimento (data)". */
export function ehListaDeAndamentos(texto: unknown) {
  const t = limpo(texto);
  return !!t && /^Processo:/.test(t) && /\nMovimento \(/.test(t);
}

export function temEmenta(ementa: unknown) {
  return (limpo(ementa)?.length ?? 0) >= MIN_EMENTA;
}

export function classificarRegistro(d: { ementa?: unknown; full_text?: unknown }) {
  const ementa = temEmenta(d.ementa) ? limpo(d.ementa) : null;
  const bruto = limpo(d.full_text);
  const andamentos = ehListaDeAndamentos(bruto) ? bruto : null;
  // Texto curto ou igual à ementa não acrescenta nada e não é chamado de íntegra.
  const integra = bruto && !andamentos && bruto.length >= MIN_TEXTO && bruto !== ementa ? bruto : null;
  const tem_fundamentacao = !!ementa || !!integra;
  return {
    tipo_registro: tem_fundamentacao ? REGISTRO_DECISAO : REGISTRO_ANDAMENTO,
    tem_fundamentacao,
    ementa,
    texto_integral: integra ? integra.slice(0, LIMITE_TEXTO) : null,
    texto_parcial: !!integra && integra.length > LIMITE_TEXTO,
    andamentos: andamentos ? andamentos.slice(0, LIMITE_ANDAMENTOS) : null,
    andamentos_parciais: !!andamentos && andamentos.length > LIMITE_ANDAMENTOS,
  };
}
