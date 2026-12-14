/** Local safeguards, not a certification that a decision contains no personal data. */
export const PRIVACY_READABLE_STATUSES = ["local_checked", "ai_checked"] as const;
export type PrivacyStatus = "pending" | "local_checked" | "ai_checked";

// Keep these detection patterns aligned with public.decision_privacy_requires_review.
const CPF_FORMATTED = /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g;
const CPF_LABELED = /\b(CPF\s*(?:n[º°o.]*)?\s*[:=]?\s*)\d{11}\b/gi;
const CPF_COMPACT = /\b\d{11}\b/g;
const RESIDENTIAL = /\b(?:residente|domiciliad[oa])\s+(?:e\s+domiciliad[oa]\s+)?(?:na?|à)\s+(?:rua|avenida|av\.|travessa|alameda|logradouro)\s+[^;\n]{1,180}/gi;
const CONTEXTUAL = /\b(?:diagnosticad[oa]|acometid[oa]|soropositiv[oa]|sofre de|CID\s*[-:]?\s*(?:10|[A-TV-Z]\d{2}))\b|\b(?:autor(?:a)?|reclamante|recorrente|requerente|paciente|criança)\b[^.;\n]{0,160}\b(?:portador[ae]?|doença|câncer|cancer|HIV|diabetes|gestante|gravidez|deficiência|diagnóstico|tratamento médico)\b|\b(?:endereço residencial|residência da parte|domicílio da parte)\b/i;

function validCpf(value: string): boolean {
  if (/^(\d)\1{10}$/.test(value)) return false;
  for (let size = 9; size <= 10; size++) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(value[i]) * (size + 1 - i);
    const digit = (sum * 10) % 11 % 10;
    if (digit !== Number(value[size])) return false;
  }
  return true;
}

export function redactObjectiveText(text: string): string {
  return text
    .replace(CPF_FORMATTED, "[CPF removido]")
    .replace(CPF_LABELED, "$1[CPF removido]")
    .replace(CPF_COMPACT, (value, offset, source) => {
      const prefix = source.slice(Math.max(0, offset - 12), offset);
      if (/(?:R\$|BRL)\s*$/.test(prefix)) return value;
      return validCpf(value) ? "[CPF removido]" : value;
    });
}

export function inspectDecisionText(text: string): { text: string; pending: boolean; changed: boolean } {
  // Ambiguous addresses stay pending rather than cutting the rest of a sentence.
  const cleaned = redactObjectiveText(text);
  RESIDENTIAL.lastIndex = 0;
  const pending = CONTEXTUAL.test(cleaned) || RESIDENTIAL.test(cleaned);
  return { text: cleaned, pending, changed: cleaned !== text };
}

const STRUCTURAL_FIELDS = new Set([
  "id", "external_id", "numero_processo", "data_decisao", "created_at", "updated_at", "cached_at",
  "embedding", "search_tsv", "privacy_status", "privacy_checked_at",
]);

/** Covers every textual scalar/array in a record, not just its ementa. */
export function protectDecisionRecord<T extends Record<string, unknown>>(record: T): T & {
  privacy_status: PrivacyStatus; privacy_checked_at: string | null;
} {
  let pending = false;
  const transform = (value: unknown): unknown => {
    if (typeof value === "string") {
      const result = inspectDecisionText(value);
      pending ||= result.pending;
      return result.text;
    }
    if (Array.isArray(value)) return value.map(transform);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, transform(item)]));
    return value;
  };
  const result = Object.fromEntries(Object.entries(record).map(([key, value]) => {
    const cleaned = STRUCTURAL_FIELDS.has(key) ? value : transform(value);
    return [key, key === "source_url" && cleaned !== value ? null : cleaned];
  }));
  return { ...result, privacy_status: pending ? "pending" : "local_checked", privacy_checked_at: pending ? null : new Date().toISOString() } as T & {
    privacy_status: PrivacyStatus; privacy_checked_at: string | null;
  };
}

export function requireLocallySafeText(text: string): string {
  const result = inspectDecisionText(text);
  if (result.pending) throw new Error("Conteúdo aguarda revisão de privacidade; extração não executada");
  return result.text;
}

export function requireProtectedDecision<T extends Record<string, unknown>>(record: T) {
  const result = protectDecisionRecord(record);
  if (result.privacy_status === "pending") throw new Error("Decisão aguarda revisão local de privacidade; gravação não executada");
  return result;
}

/** AI reviewers may only propose exact spans; invalid output never rewrites legal text. */
export function applyReviewedSpans(text: string, response: unknown): string {
  if (!response || typeof response !== "object" || (response as any).complete !== true || !Array.isArray((response as any).spans)) {
    throw new Error("Revisão de privacidade inconclusiva");
  }
  const spans = (response as any).spans as Array<{ start: number; end: number; quote: string; kind: string }>;
  let previousEnd = 0;
  for (const span of [...spans].sort((a, b) => a.start - b.start)) {
    if (!Number.isInteger(span.start) || !Number.isInteger(span.end) || span.start < previousEnd || span.end <= span.start || span.end > text.length || text.slice(span.start, span.end) !== span.quote || !["address", "health", "identifier"].includes(span.kind)) {
      throw new Error("Trecho inválido na revisão de privacidade");
    }
    previousEnd = span.end;
  }
  let result = text;
  for (const span of [...spans].sort((a, b) => b.start - a.start)) {
    result = result.slice(0, span.start) + "[dado pessoal removido]" + result.slice(span.end);
  }
  return result;
}