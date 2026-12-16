/**
 * Consulta ampliada para quando nenhuma decisão casa com todos os termos.
 * Função pura: só reescreve o texto digitado, nunca cria resultado.
 */
const IGNORADAS = new Set([
  "a", "o", "e", "as", "os", "de", "da", "do", "das", "dos", "em", "no", "na", "nos", "nas",
  "por", "para", "com", "sem", "que", "um", "uma", "ao", "aos", "ou", "or", "and",
]);

/** Singular e plural simples de um termo, para a busca não depender do número. */
export function variantesNumero(termo: string): string[] {
  if (termo.length < 4) return [termo];
  if (termo.endsWith("s")) return [termo, termo.slice(0, -1)];
  return [termo, `${termo}s`];
}

/**
 * Devolve os termos relevantes ligados por OR, com singular e plural,
 * ou null quando não sobra termo útil para ampliar a busca.
 */
export function consultaRelacionada(query: string): string | null {
  const termos = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !IGNORADAS.has(t));
  const unicos = [...new Set(termos.flatMap(variantesNumero))];
  return unicos.length > 0 ? unicos.slice(0, 16).join(" OR ") : null;
}
