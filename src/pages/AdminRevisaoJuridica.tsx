import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEditorialAccess } from "@/hooks/useEditorialAccess";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  REVIEW_DATA, DECISION_LABEL, articleLabel, decisionError, fieldLabel, groupSources, intermediaryLabel, isIntermediary,
  lacksSource, matchesCurrentCheck, missingCapture, normLabel, pendingByType, provenanceNotes, recordedProvenance,
  switchNote, versionPayload,
  type Decision, type ReviewGroup,
} from "@/lib/editorialReview";
import { StjRevisaoFila } from "@/components/admin/StjRevisaoFila";

interface DecisionRow { id: string; decision: Decision; justification: string; declared_reviewer_name: string | null; actor_user_id: string; created_at: string }
interface VersionRow { id: string; version_number: number; review_reason: string; fingerprint: string; created_at: string; editorial_review_decisions: DecisionRow[] }
interface RuleRow { rule_key: string; editorial_rule_versions: VersionRow[] }

const when = (d: string) => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });
const day = (d: string) => new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
const br = (iso: unknown) => String(iso).split("-").reverse().join("/");
const ACTION: Record<Decision, string> = { approved: "Aprovar regra", changes_requested: "Pedir ajuste", rejected: "Rejeitar" };

function latestVersion(rule: RuleRow | undefined) {
  return rule?.editorial_rule_versions.slice().sort((a, b) => b.version_number - a.version_number)[0];
}
function latestDecision(v: VersionRow | undefined) {
  return v?.editorial_review_decisions.slice().sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
}

export default function AdminRevisaoJuridica() {
  const { hasAccess, isAdmin, loading, userId } = useEditorialAccess();
  const [params, setParams] = useSearchParams();
  const { toast } = useToast();
  const client = useQueryClient();
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [confirm, setConfirm] = useState<Decision | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const groups = REVIEW_DATA.groups;
  const group = groups.find((g) => g.id === params.get("regra")) ?? groups[0];

  const rules = useQuery({
    queryKey: ["editorial-rules"],
    enabled: hasAccess,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("editorial_rules")
        .select("rule_key, editorial_rule_versions(id, version_number, review_reason, fingerprint, created_at, editorial_review_decisions(id, decision, justification, declared_reviewer_name, actor_user_id, created_at))")
        .order("rule_key");
      if (error) throw error;
      return (data ?? []) as unknown as RuleRow[];
    },
  });

  const stateOf = (g: ReviewGroup) => {
    if (missingCapture(g)) return { label: "Fonte pendente", tone: "text-warning" };
    const v = latestVersion(rules.data?.find((r) => r.rule_key === g.id));
    if (!v) return { label: "Aguarda revisão", tone: "text-navy/60" };
    if (!matchesCurrentCheck(v.review_reason, g)) return { label: "Texto ou fonte mudou", tone: "text-warning" };
    const d = latestDecision(v);
    if (!d) return { label: "Aguarda revisão", tone: "text-navy/60" };
    return { label: DECISION_LABEL[d.decision], tone: d.decision === "approved" ? "text-success" : "text-destructive" };
  };

  const decide = useMutation({
    mutationFn: async (decision: Decision) => {
      const error = decisionError(group, decision, comment);
      if (error) throw new Error(error);
      let v = latestVersion(rules.data?.find((r) => r.rule_key === group.id));
      if (!v || !matchesCurrentCheck(v.review_reason, group)) {
        if (!isAdmin) throw new Error("Esta versão ainda não foi registrada pelo administrador.");
        const created = await supabase.rpc("create_editorial_rule_version", versionPayload(group));
        if (created.error) throw created.error;
        const read = await supabase.from("editorial_rule_versions").select("id, fingerprint").eq("id", created.data).single();
        if (read.error) throw read.error;
        v = { ...(read.data as { id: string; fingerprint: string }) } as VersionRow;
      }
      const { error: failed } = await supabase.rpc("record_editorial_review", {
        p_version_id: v.id, p_expected_fingerprint: v.fingerprint, p_decision: decision,
        p_justification: comment.trim(), p_declared_reviewer_name: name.trim() || undefined,
      });
      if (failed) throw failed;
      return decision;
    },
    onSuccess: (decision) => {
      setComment("");
      toast({ title: `Decisão registrada: ${DECISION_LABEL[decision].toLowerCase()}`, description: "Nada foi publicado nem alterado nas páginas." });
    },
    onError: (e: Error) => setFormError(e.message),
    onSettled: () => client.invalidateQueries({ queryKey: ["editorial-rules"] }),
  });

  if (loading) return null;
  if (!hasAccess) return <Navigate to="/" replace />;

  const select = (id: string) => {
    setParams((prev) => { const next = new URLSearchParams(prev); next.set("regra", id); return next; });
    setComment(""); setFormError(null);
  };
  const ask = (decision: Decision) => {
    const error = decisionError(group, decision, comment);
    setFormError(error);
    if (!error) setConfirm(decision);
  };

  const pending = pendingByType();
  const blocked = missingCapture(group);
  const sources = groupSources(group);
  const intermediary = new Set(sources.filter(isIntermediary).map((s) => s.key));
  const provenance = provenanceNotes(group);
  const version = latestVersion(rules.data?.find((r) => r.rule_key === group.id));
  const current = !!version && matchesCurrentCheck(version.review_reason, group);
  const history = (rules.data?.find((r) => r.rule_key === group.id)?.editorial_rule_versions ?? [])
    .flatMap((v) => v.editorial_review_decisions.map((d) => ({ ...d, version: v.version_number, provenance: recordedProvenance(v.review_reason) })))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const state = stateOf(group);
  const canDecide = !blocked && (current || isAdmin);

  return (
    <div className="min-h-screen bg-cream text-navy">
      <SEO title="Revisão jurídica" description="Área interna de revisão jurídica do Honorífico." path="/admin/revisao-juridica" />
      <AppHeader />
      <main className="container max-w-[1120px] px-4 py-12 sm:px-6">
        <header className="space-y-2">
          <h1 className="text-h1">Revisão jurídica</h1>
          <p className="max-w-[60ch] text-navy/70">
            Conferência automática não aprova interpretação jurídica. Ela confere se a fonte citada está na captura e se a citação literal bate com o texto.
          </p>
        </header>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Fila de revisão">
          {[{ id: "regras", label: "Regras do site" }, { id: "stj", label: "Decisões do STJ" }].map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={(params.get("fila") === "stj" ? "stj" : "regras") === f.id}
              onClick={() => setParams((prev) => { const next = new URLSearchParams(prev); next.set("fila", f.id); return next; })}
              className={`rounded border px-3 py-1.5 transition-colors duration-150 ${(params.get("fila") === "stj" ? "stj" : "regras") === f.id ? "border-navy bg-navy text-cream" : "border-navy/25 hover:bg-white"}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {params.get("fila") === "stj" ? <StjRevisaoFila isAdmin={isAdmin} /> : (
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <nav aria-label="Regras em revisão" className="lg:col-span-3">
            <ul className="overflow-hidden rounded-lg border border-cream-dark bg-white">
              {groups.map((g) => {
                const s = stateOf(g);
                const active = g.id === group.id;
                return (
                  <li key={g.id} className="border-b border-cream-dark last:border-b-0">
                    <button
                      type="button"
                      onClick={() => select(g.id)}
                      aria-current={active ? "true" : undefined}
                      className={`w-full border-l-[3px] px-4 py-3 text-left transition-colors duration-150 hover:bg-cream ${active ? "border-navy bg-cream" : "border-transparent"}`}
                    >
                      <span className="block font-medium">{g.short}</span>
                      <span className="mt-0.5 flex flex-wrap justify-between gap-x-2 text-sm">
                        <span className="text-navy/60">{g.id}, {g.units.length} trechos</span>
                        <span className={s.tone}>{s.label}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-sm text-navy/60">
              {REVIEW_DATA.summary.units} trechos conferidos. {REVIEW_DATA.ungroupedUnits} são títulos e descrições do produto, sem juízo jurídico, e não entram na fila.
            </p>
          </nav>

          <div className="space-y-6 lg:col-span-9">
            <section aria-labelledby="pendencias" className="rounded-lg border border-cream-dark bg-white p-5">
              <h2 id="pendencias" className="text-h3">Pendências de fonte</h2>
              <ul className="mt-3 divide-y divide-cream-dark border-y border-cream-dark">
                {pending.map((t) => (
                  <li key={t.code}>
                    <details>
                      <summary className="flex cursor-pointer items-baseline justify-between gap-4 py-3">
                        <span>{t.label}</span>
                        <span className="shrink-0 tabular-nums text-navy/70">{t.units.length} {t.units.length === 1 ? "trecho" : "trechos"}</span>
                      </summary>
                      <p className="pb-2 text-sm text-navy/70">{t.detail}</p>
                      <ul className="space-y-2 pb-4">
                        {t.units.map((u) => (
                          <li key={u.id} className="text-sm">
                            <button type="button" className="underline underline-offset-2" onClick={() => select(u.group)}>{u.group}, {fieldLabel(u.field)}</button>
                            <span className="text-navy/70">: {u.text}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded bg-cream p-4">
                <p className="font-medium">Pendência de fonte não é erro jurídico.</p>
                <p className="mt-1 text-sm text-navy/70">
                  Ela indica que a conferência automática não teve onde comparar o trecho. Uma regra que cite artigo fora da captura de fontes fica sem decisão até esse artigo ser capturado. Localizar o artigo não aprova a interpretação.
                </p>
              </div>
            </section>

            <section aria-labelledby="regra" className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
              <p className="text-sm text-navy/60">{group.id}</p>
              <h2 id="regra" className="text-h2 mt-1">{group.title}</h2>
              <p className="mt-3 max-w-[68ch] font-serif text-[1.125rem] leading-[1.6]">{group.reason}</p>
              <p className="mt-3 text-sm text-navy/70">
                Aparece em:{" "}
                {group.pages.map((p, i) => (
                  <span key={p}>
                    {i > 0 && ", "}
                    <a className="underline underline-offset-2" href={p} target="_blank" rel="noreferrer">{p}</a>
                  </span>
                ))}
              </p>

              <div className="mt-6 grid gap-8 border-t border-cream-dark pt-6 md:grid-cols-12">
                <div className="md:col-span-7">
                  <h3 className="font-medium">Texto em análise</h3>
                  <ol className="mt-3 divide-y divide-cream-dark">
                    {group.units.map((u) => (
                      <li key={u.id} className="py-4 first:pt-0">
                        <p className="text-sm text-navy/60">{u.id}, {fieldLabel(u.field)}, {u.category.toLowerCase()}</p>
                        <p className="mt-1 font-serif leading-[1.6]">{u.text}</p>
                        {u.references.length > 0 && (
                          <p className="mt-2 text-sm text-navy/70">
                            Cita: {u.references.map((r) => `${normLabel(r.norma)}, ${articleLabel(r.numero)}${r.located ? "" : " (fora da captura)"}${intermediary.has(r.key) ? " (lida por serviço intermediário)" : ""}`).join("; ")}
                          </p>
                        )}
                        {u.example && (
                          <p className="mt-2 text-sm text-navy/70">
                            Exemplo refeito pela calculadora, sem feriados: publicação {br(u.example.actual.publication)}, início {br(u.example.actual.start)}, vencimento {br(u.example.actual.end)}.{" "}
                            {u.example.evidence === "exemplo_calculado" ? "As datas batem com o texto. O cálculo não confirma o termo inicial jurídico." : "As datas divergem do texto."}
                          </p>
                        )}
                        {u.signals.map((s) => (
                          <p key={s.code + s.detail} className="mt-2 text-sm text-warning">Pendência de fonte: {s.detail}</p>
                        ))}
                      </li>
                    ))}
                  </ol>
                </div>

                <aside className="md:col-span-5">
                  <h3 className="font-medium">Fonte vinculada</h3>
                  {sources.length === 0 ? (
                    <p className="mt-3 text-sm text-navy/70">
                      {blocked ? "O artigo citado ainda não está na captura de fontes do projeto." : "Nenhuma fonte específica vinculada a esta regra."}
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-cream-dark border-y border-cream-dark">
                      {sources.map((s) => (
                        <li key={s.key}>
                          <details>
                            <summary className="cursor-pointer py-3">{normLabel(s.norma)}, {articleLabel(s.numero)}</summary>
                            <p className="whitespace-pre-line pb-3 font-serif text-[0.9375rem] leading-[1.6]">{s.text}</p>
                            <p className="pb-4 text-sm text-navy/70">
                              Cópia de {day(s.capturedAt)}.{" "}
                              <a className="underline underline-offset-2" href={s.url} target="_blank" rel="noreferrer">Ver no Planalto</a>
                            </p>
                          </details>
                          {isIntermediary(s) && (
                            <p className="mb-3 rounded border border-warning/40 bg-cream p-3 text-sm">{intermediaryLabel(s.capturedAt)}</p>
                          )}
                          {s.provenanceHistory.map((h) => (
                            <p key={h.at} className="pb-3 text-sm text-navy/70">{switchNote(h)}</p>
                          ))}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-3 text-sm text-navy/60">A cópia não certifica vigência. Localizar o artigo não prova que a interpretação do trecho está correta.</p>
                </aside>
              </div>

              <div className="mt-6 border-t border-cream-dark pt-6">
                <h3 className="font-medium">Estado</h3>
                <p className={`mt-1 ${state.tone}`}>
                  {blocked ? "Fonte pendente. Decisão indisponível até o artigo citado entrar na captura." : `${state.label}.`}
                </p>

                {!blocked && (
                  <form className="mt-5 space-y-4" onSubmit={(e) => e.preventDefault()}>
                    <div className="space-y-1.5">
                      <Label htmlFor="revisor">Nome do revisor declarado</Label>
                      <Input id="revisor" value={name} maxLength={200} onChange={(e) => setName(e.target.value)} placeholder="Quem leu e decidiu" className="rounded bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="comentario">Comentário</Label>
                      <Textarea id="comentario" value={comment} maxLength={4000} rows={4} onChange={(e) => { setComment(e.target.value); setFormError(null); }}
                        placeholder={lacksSource(group) ? "Fundamento considerado, obrigatório nesta regra" : "Opcional ao aprovar, obrigatório ao pedir ajuste ou rejeitar"} className="rounded bg-white" />
                    </div>
                    {provenance.length > 0 && (
                      <div className="rounded border border-warning/40 bg-cream p-4 text-sm">
                        <p className="font-medium">Condição da fonte desta regra</p>
                        {provenance.map((n) => <p key={n} className="mt-1">{n}</p>)}
                      </div>
                    )}
                    {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
                    {!canDecide && <p className="text-sm text-navy/70">Esta versão ainda não foi registrada pelo administrador. A decisão fica disponível depois do registro.</p>}
                    <div className="flex flex-wrap gap-3">
                      <Button type="button" disabled={!canDecide || decide.isPending} onClick={() => ask("approved")} className="rounded bg-gold px-6 font-medium text-navy hover:bg-gold-light">{ACTION.approved}</Button>
                      <Button type="button" variant="outline" disabled={!canDecide || decide.isPending} onClick={() => ask("changes_requested")} className="rounded bg-white px-6">{ACTION.changes_requested}</Button>
                      <Button type="button" variant="outline" disabled={!canDecide || decide.isPending} onClick={() => ask("rejected")} className="rounded bg-white px-6">{ACTION.rejected}</Button>
                    </div>
                    <p className="text-sm text-navy/60">A conta conectada registra a ação. O nome declarado não comprova identidade nem vale como assinatura.</p>
                  </form>
                )}

                {rules.isError && <p role="alert" className="mt-4 text-sm text-destructive">Não foi possível ler o histórico de decisões. Recarregue a página antes de decidir.</p>}
                {history.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-medium">Histórico</h3>
                    <ul className="mt-2 divide-y divide-cream-dark border-y border-cream-dark text-sm">
                      {history.map((d) => (
                        <li key={d.id} className="py-3">
                          <p>
                            {DECISION_LABEL[d.decision]} em {when(d.created_at)}, versão {d.version}
                            {version && d.version !== version.version_number ? " (anterior)" : !current ? " (texto ou fonte mudou depois)" : ""}
                          </p>
                          <p className="text-navy/70">
                            {d.actor_user_id === userId ? "Registrada pela sua conta" : "Registrada por outra conta autorizada"}
                            {d.declared_reviewer_name ? `. Revisor declarado: ${d.declared_reviewer_name}` : ". Sem revisor declarado"}.
                          </p>
                          {d.provenance.map((n) => <p key={n} className="mt-1 text-navy/70">Fonte na decisão: {n}</p>)}
                          {d.justification && <p className="mt-1 whitespace-pre-line font-serif">{d.justification}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            <p className="text-sm text-navy/60">Aprovar não publica. Nenhuma página mostra selo de revisão ou de aprovação nesta etapa.</p>
          </div>
        </div>
        )}
      </main>
      <AppFooter />

      <AlertDialog open={!!confirm} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm ? `${ACTION[confirm]}: ${group.title}` : ""}</AlertDialogTitle>
            <AlertDialogDescription>
              A decisão fica no histórico e não pode ser apagada nem editada. Ela vale só para esta versão do texto e das fontes. Nada é publicado.
              {provenance.map((n) => <span key={n} className="mt-3 block text-navy">{n}</span>)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const d = confirm; setConfirm(null); if (d) decide.mutate(d); }}>Registrar decisão</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
