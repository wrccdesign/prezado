export type ChecklistOrigin = "Análise de documentos" | "Diagnóstico";
export function checklistItems(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter((x): x is string => typeof x === "string").map(x => x.trim().slice(0, 700)).filter(Boolean))].slice(0, 40);
}
export function openChecklistItems(items: string[], checked: string[]): string[] {
  return items.filter(item => !checked.includes(item));
}
export function checklistWarning(items: string[], checked: string[]): string | null {
  const count = openChecklistItems(items, checked).length;
  return count ? `Há ${count} ${count === 1 ? "ponto aberto" : "pontos abertos"} em “O que ainda falta”. Confira antes de gerar. A lista não é exaustiva e não impede continuar.` : null;
}
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, canonical(v)]));
  return value;
}
export function checklistIdentity(origin: ChecklistOrigin, result: unknown): string {
  return JSON.stringify([origin, canonical(result)]);
}
export async function checklistHash(identity: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(identity));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, "0")).join("");
}
