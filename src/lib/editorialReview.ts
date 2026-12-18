import data from "@/data/editorialReview.json";

/**
 * Regras da tela interna de revisão jurídica. A checagem automática confere
 * fonte e citação literal; nunca aprova interpretação. Aprovar não publica.
 */
export type ReviewData = typeof data;
export type ReviewGroup = ReviewData["groups"][number];
export type ReviewUnit = ReviewGroup["units"][number];
export type Decision = "approved" | "changes_requested" | "rejected";
export interface ProvenanceSwitch { at: string; from: string; to: string; previousCapture: string }
export interface ReviewSource {
  norma: string; numero: string; url: string; capturedAt: string; text: string; sha256: string;
  provenance: string; provenanceHistory: ProvenanceSwitch[];
}
export const REVIEW_DATA: ReviewData = data;

export const NORM_LABEL: Record<string, string> = { cpc: "CPC", cc: "Código Civil", clt: "CLT", l9099: "Lei 9.099/95" };
export const normLabel = (norma: string | null) => (norma && NORM_LABEL[norma]) || "Norma não identificada";
export const articleLabel = (numero: string) => `art. ${numero.replace(/^(\d)(\d{3})/, "$1.$2")}`;

export function fieldLabel(field: string) {
  const n = field.match(/\[(\d+)\]/)?.[1];
  if (field === "titulo") return "Título";
  if (field === "descricao") return "Descrição";
  if (field === "contexto") return "Contexto da lista";
  if (field === "base") return "Base indicada";
  if (field === "nota_comum") return "Nota comum";
  if (field.startsWith("beneficio")) return `Destaque ${n}`;
  if (field.startsWith("secao")) return `Seção ${n}`;
  if (field.startsWith("faq")) return `Pergunta ${n}`;
  if (field.startsWith("item")) return `Item ${n}`;
  return field;
}

/** Tipos de pendência de fonte. Nenhum deles é erro jurídico certificado. */
export const PENDING_TYPES = [
  { code: "artigo_nao_localizado", label: "Artigos citados fora da captura de fontes",
    detail: "O artigo citado não está na cópia de fontes do projeto. Não significa que a lei ou o artigo não existam." },
  { code: "sem_fonte_identificada", label: "Recomendações documentais sem fonte específica",
    detail: "A recomendação não aponta um dispositivo. Pode ser orientação prática válida; quem decide é a revisão humana." },
] as const;

export function pendingByType(d: ReviewData = REVIEW_DATA) {
  const units = d.groups.flatMap((g) => g.units.map((u) => ({ ...u, group: g.id })));
  const known = new Set<string>(PENDING_TYPES.map((t) => t.code));
  return [
    ...PENDING_TYPES.map((t) => ({ ...t, units: units.filter((u) => u.signals.some((s) => s.code === t.code)) })),
    { code: "outras", label: "Outras pendências objetivas", detail: "Sinais técnicos que precisam de nova conferência.",
      units: units.filter((u) => u.signals.length && !u.signals.some((s) => known.has(s.code))) },
  ].filter((t) => t.units.length);
}

/**
 * Regra com artigo citado fora da captura não entra no registro: sem a fonte
 * conferida, ninguém consegue decidir sobre ela, nem pela tela nem pelo banco.
 */
export const missingCapture = (g: ReviewGroup) => g.units.some((u) => u.signals.some((s) => s.code === "artigo_nao_localizado"));
export const lacksSource = (g: ReviewGroup) => g.units.some((u) => u.signals.some((s) => s.code === "sem_fonte_identificada"));

export function groupSources(g: ReviewGroup, d: ReviewData = REVIEW_DATA) {
  const keys = [...new Set(g.units.flatMap((u) => u.references.filter((r) => r.located).map((r) => r.key)))].sort();
  const all = d.sources as unknown as Record<string, ReviewSource>;
  return keys.map((key) => ({ key, ...all[key] }));
}

const dayBR = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
export const isIntermediary = (s: Pick<ReviewSource, "provenance">) => s.provenance === "intermediario";
/** Condição da fonte lida por intermediário. Fica sempre à vista; quem decide precisa tê-la lido. */
export const intermediaryLabel = (capturedAt: string) =>
  `Fonte lida por serviço intermediário em ${dayBR(capturedAt)}, porque o Planalto recusou a conexão direta. O código de integridade é do conteúdo entregue pelo intermediário, não dos bytes originais do Planalto. Proveniência um nível abaixo das fontes capturadas direto.`;
/** Troca registrada pela captura: o rótulo sai e a data da troca fica. */
export const switchNote = (h: ProvenanceSwitch) =>
  `Proveniência trocada em ${dayBR(h.at)}: a cópia de ${dayBR(h.previousCapture)}, lida por serviço intermediário, foi substituída por captura direta do Planalto.`;

const PROVENANCE = "Proveniência das fontes: ";
/** Uma linha por condição, com as fontes a que ela se aplica. Entra na versão registrada. */
export function provenanceNotes(g: ReviewGroup, d: ReviewData = REVIEW_DATA) {
  const byLabel = new Map<string, string[]>();
  for (const s of groupSources(g, d).filter(isIntermediary)) {
    const label = intermediaryLabel(s.capturedAt);
    byLabel.set(label, [...(byLabel.get(label) ?? []), `${normLabel(s.norma)}, ${articleLabel(s.numero)}`]);
  }
  return [...byLabel].map(([label, names]) => `${names.join("; ")}. ${label}`);
}
/** Condição de proveniência gravada com a versão em que a decisão foi tomada. */
export const recordedProvenance = (reviewReason: string | null | undefined) =>
  (reviewReason ?? "").split("\n").filter((l) => l.startsWith(PROVENANCE)).map((l) => l.slice(PROVENANCE.length));

const MARK = "Impressão da checagem: ";
/** Conteúdo exato registrado para revisão. Qualquer mudança de texto ou fonte gera outra versão. */
export function versionPayload(g: ReviewGroup, d: ReviewData = REVIEW_DATA) {
  if (missingCapture(g)) throw new Error("Fonte fora da captura: esta regra ainda não pode ser registrada.");
  return {
    p_rule_key: g.id,
    p_title: g.title,
    p_statement: g.units.map((u) => `[${u.id}] ${u.page} (${u.field})\n${u.text}`).join("\n\n"),
    p_review_reason: [g.reason, ...provenanceNotes(g, d).map((n) => PROVENANCE + n), `Checagem ${d.checkVersion}. ${MARK}${g.fingerprint}`].join("\n"),
    p_affected_paths: g.pages,
    p_sources: groupSources(g, d).map((s) => ({ norm_identifier: normLabel(s.norma), provision: articleLabel(s.numero),
      source_url: s.url, quoted_text: s.text })),
  };
}
/** A versão registrada só vale se foi criada a partir da checagem atual. */
export const matchesCurrentCheck = (reviewReason: string | null | undefined, g: ReviewGroup) =>
  !!reviewReason && reviewReason.endsWith(`${MARK}${g.fingerprint}`);

export function decisionError(g: ReviewGroup, decision: Decision, justification: string): string | null {
  if (missingCapture(g)) return "O artigo citado precisa entrar na captura de fontes antes de qualquer decisão sobre esta regra.";
  const text = justification.trim();
  if (decision !== "approved" && !text) return "Escreva o motivo do ajuste ou da rejeição.";
  if (decision === "approved" && lacksSource(g) && !text)
    return "Esta regra não tem fonte específica. Para aprovar, registre no comentário o fundamento considerado.";
  if (text.length > 4000) return "O comentário passa de 4.000 caracteres.";
  return null;
}

export const DECISION_LABEL: Record<Decision, string> = { approved: "Aprovada", changes_requested: "Ajuste pedido", rejected: "Rejeitada" };
