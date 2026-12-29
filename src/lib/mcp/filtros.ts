/**
 * Conferência pura dos filtros da busca de decisões.
 * A busca do site aplica tribunal e UF só no texto completo; busca por sentido
 * e CNJ ao vivo entram sem filtro. Aqui cada resultado, de qualquer fonte, é
 * conferido de novo: o que contradiz o filtro sai, o que não tem o dado fica
 * marcado como não confirmado, nunca como se tivesse passado.
 */
export const INSTANCIAS = ["primeira", "segunda", "juizado", "superior"] as const;
export const RESULTADOS = [
  "procedente",
  "parcialmente_procedente",
  "improcedente",
  "provido",
  "parcialmente_provido",
  "nao_provido",
] as const;

export type Instancia = (typeof INSTANCIAS)[number];
export type Resultado = (typeof RESULTADOS)[number];

export type Filtros = {
  tribunal?: string;
  uf?: string;
  instancia?: Instancia;
  orgao_julgador?: string;
  tipo_decisao?: string;
  resultado?: Resultado;
  data_de?: string;
  data_ate?: string;
};

type Registro = Record<string, unknown>;
/** true confirma, false contradiz, null quando o registro não traz o dado. */
type Conferencia = boolean | null;

const limpo = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

export function semAcento(v: unknown) {
  return (limpo(v) ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
const soLetras = (v: unknown) => semAcento(v).replace(/[^a-z0-9]/g, "");

/** O acervo grava a instância de muitas formas; texto que não se reconhece vira null. */
export function normalizarInstancia(v: unknown): Instancia | null {
  const t = semAcento(v);
  if (!t) return null;
  if (/juizado|recursal|\bje\b|\btr\b/.test(t)) return "juizado";
  if (/^superior/.test(t)) return "superior";
  if (/^(2|segund)|\bg2\b/.test(t)) return "segunda";
  if (/^(1|primeir)|\bg1\b/.test(t)) return "primeira";
  return null;
}

export function normalizarResultado(v: unknown): Resultado | null {
  const t = soLetras(v);
  if (!t) return null;
  if (t.startsWith("parcial") && t.includes("proced")) return "parcialmente_procedente";
  if (t.startsWith("parcial") && t.includes("prov")) return "parcialmente_provido";
  if (t.includes("improced")) return "improcedente";
  if (t.includes("proced")) return "procedente";
  if (/^(des|nao|im)prov/.test(t) || t.includes("negadoprovimento")) return "nao_provido";
  if (t.startsWith("provido") || t.startsWith("provimento")) return "provido";
  return null;
}

const igual = (valor: unknown, filtro: string): Conferencia => {
  const v = soLetras(valor);
  return v ? v === soLetras(filtro) : null;
};
const contem = (valor: unknown, filtro: string): Conferencia => {
  const v = semAcento(valor);
  return v ? v.includes(semAcento(filtro)) : null;
};

function conferirCada(d: Registro, f: Filtros): Conferencia[] {
  const r: Conferencia[] = [];
  if (f.tribunal) r.push(igual(d.tribunal, f.tribunal));
  if (f.uf) r.push(igual(d.uf, f.uf));
  if (f.instancia) {
    const i = normalizarInstancia(d.instancia);
    r.push(i ? i === f.instancia : null);
  }
  if (f.orgao_julgador) r.push(contem(d.orgao_julgador, f.orgao_julgador));
  if (f.tipo_decisao) r.push(contem(d.tipo_decisao, f.tipo_decisao));
  if (f.resultado) {
    // Resultado gravado que não cabe em nenhuma categoria (extinto, homologado) contradiz o filtro.
    r.push(limpo(d.resultado) ? normalizarResultado(d.resultado) === f.resultado : null);
  }
  if (f.data_de || f.data_ate) {
    const data = limpo(d.data_decisao)?.slice(0, 10) ?? null;
    r.push(data ? (!f.data_de || data >= f.data_de) && (!f.data_ate || data <= f.data_ate) : null);
  }
  return r;
}

export const temFiltro = (f: Filtros) => Object.values(f).some((v) => v != null && v !== "");

/** "fora" contradiz algum filtro; "nao_confirmado" não traz o dado para conferir. */
export function conferirFiltros(d: Registro, f: Filtros): "confirmado" | "nao_confirmado" | "fora" {
  const r = conferirCada(d, f);
  if (r.includes(false)) return "fora";
  return r.includes(null) ? "nao_confirmado" : "confirmado";
}
