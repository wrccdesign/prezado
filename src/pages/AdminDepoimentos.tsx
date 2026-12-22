import { useEffect, useRef, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { HomeTestimonials } from "@/components/landing/HomeTestimonials";
import { avatarInitials, prepareAvatar } from "@/lib/profileAvatar";
import {
  HOME_TESTIMONIALS_MAX, QUOTE_MAX, TESTIMONIAL_BUCKET, TESTIMONIALS_SECTION,
  homeTestimonials, loadAdminTestimonials, testimonialByline, testimonialError, type Testimonial,
} from "@/lib/testimonials";

interface FormState {
  id: string | null;
  name: string; role: string; company: string; quote: string;
  published: boolean; consent_confirmed: boolean;
  photoPath: string | null; photoUrl: string | null; newPhoto: Blob | null;
}

const emptyForm: FormState = { id: null, name: "", role: "", company: "", quote: "", published: false, consent_confirmed: false, photoPath: null, photoUrl: null, newPhoto: null };
const KEY = ["admin-testimonials"];

export default function AdminDepoimentos() {
  const { isAdmin, loading: roleLoading } = useIsAdmin();
  const client = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Testimonial | null>(null);

  const query = useQuery({ queryKey: KEY, queryFn: loadAdminTestimonials, enabled: isAdmin });
  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: KEY }), client.invalidateQueries({ queryKey: ["home-testimonials"] })]);

  // Libera a prévia local da foto quando o formulário fecha ou a foto é trocada.
  const localUrl = form?.newPhoto ? form.photoUrl : null;
  useEffect(() => () => { if (localUrl) URL.revokeObjectURL(localUrl); }, [localUrl]);

  const toggle = useMutation({
    mutationFn: async (enabled: boolean) => {
      const { data, error } = await supabase.from("site_sections").update({ enabled }).eq("key", TESTIMONIALS_SECTION).select("enabled").maybeSingle();
      if (error || !data) throw new Error("Não foi possível alterar a seção. Tente novamente.");
      return data.enabled;
    },
    onSuccess: async (enabled) => { await refresh(); toast.success(enabled ? "Seção ligada na página inicial" : "Seção desligada na página inicial"); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível alterar a seção."),
  });

  const save = useMutation({
    mutationFn: async (f: FormState) => {
      const problem = testimonialError(f);
      if (problem) throw new Error(problem);
      let photo = f.photoPath;
      let uploaded: string | null = null;
      if (f.newPhoto) {
        uploaded = `${crypto.randomUUID()}.webp`;
        const { error } = await supabase.storage.from(TESTIMONIAL_BUCKET).upload(uploaded, f.newPhoto, { contentType: "image/webp", upsert: false });
        if (error) throw new Error("Não foi possível enviar a foto. Tente novamente.");
        photo = uploaded;
      }
      const row = { name: f.name, role: f.role, company: f.company, quote: f.quote, published: f.published, consent_confirmed: f.consent_confirmed, photo_path: photo };
      const previous = f.id ? query.data?.items.find(t => t.id === f.id)?.photo_path ?? null : null;
      const nextPosition = Math.max(0, ...(query.data?.items ?? []).map(t => t.position)) + 1;
      const result = f.id
        ? await supabase.from("testimonials").update(row).eq("id", f.id).select("id").maybeSingle()
        : await supabase.from("testimonials").insert({ ...row, position: nextPosition }).select("id").maybeSingle();
      if (result.error || !result.data) {
        if (uploaded) await supabase.storage.from(TESTIMONIAL_BUCKET).remove([uploaded]);
        throw new Error("Não foi possível salvar o depoimento. Confira os campos e tente novamente.");
      }
      if (previous && previous !== photo) await supabase.storage.from(TESTIMONIAL_BUCKET).remove([previous]);
    },
    onSuccess: async () => { setForm(null); await refresh(); toast.success("Depoimento salvo"); },
    onError: (e) => setFormError(e instanceof Error ? e.message : "Não foi possível salvar o depoimento."),
  });

  const remove = useMutation({
    mutationFn: async (t: Testimonial) => {
      const { data, error } = await supabase.from("testimonials").delete().eq("id", t.id).select("id").maybeSingle();
      if (error || !data) throw new Error("Não foi possível excluir o depoimento.");
      if (t.photo_path) await supabase.storage.from(TESTIMONIAL_BUCKET).remove([t.photo_path]);
    },
    onSuccess: async () => { setRemoving(null); await refresh(); toast.success("Depoimento excluído"); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível excluir o depoimento."),
  });

  const move = useMutation({
    mutationFn: async ({ index, delta }: { index: number; delta: number }) => {
      const items = [...(query.data?.items ?? [])];
      const target = index + delta;
      if (target < 0 || target >= items.length) return;
      [items[index], items[target]] = [items[target], items[index]];
      const changed = items.map((t, i) => ({ t, position: i + 1 })).filter(x => x.t.position !== x.position);
      const results = await Promise.all(changed.map(x => supabase.from("testimonials").update({ position: x.position }).eq("id", x.t.id)));
      if (results.some(r => r.error)) throw new Error("Não foi possível reordenar. Tente novamente.");
    },
    onSuccess: refresh,
    onError: async (e) => { await refresh(); toast.error(e instanceof Error ? e.message : "Não foi possível reordenar."); },
  });

  if (roleLoading) return null;
  if (!isAdmin) return <Navigate to="/" replace />;

  const items = query.data?.items ?? [];
  const enabled = !!query.data?.enabled;
  const onHome = homeTestimonials(true, items);
  const busy = save.isPending;
  const open = (t?: Testimonial) => {
    setFormError(null);
    setForm(t ? { id: t.id, name: t.name, role: t.role, company: t.company, quote: t.quote, published: t.published, consent_confirmed: t.consent_confirmed, photoPath: t.photo_path, photoUrl: t.photoUrl ?? null, newPhoto: null } : emptyForm);
  };
  const set = (patch: Partial<FormState>) => { setFormError(null); setForm(f => (f ? { ...f, ...patch } : f)); };
  const pickPhoto = async (file: File) => {
    try {
      const blob = await prepareAvatar(file);
      set({ newPhoto: blob, photoUrl: URL.createObjectURL(blob) });
    } catch (e) { setFormError(e instanceof Error ? e.message : "Não foi possível ler essa imagem."); }
  };

  return (
    <div className="min-h-screen bg-cream text-navy">
      <AppHeader />
      <main className="container max-w-[1120px] space-y-12 px-4 py-12 sm:px-6">
        <div className="space-y-3">
          <h1 className="text-h1">Depoimentos da página inicial</h1>
          <p className="max-w-[68ch] text-navy/70">Cadastre relatos reais, com nome e autorização de quem falou. A seção só aparece para visitantes quando está ligada e tem ao menos um depoimento publicado.</p>
          <Button variant="ghost" size="sm" asChild className="-ml-3"><Link to="/">Abrir a página inicial</Link></Button>
        </div>

        {query.isLoading ? (
          <p className="text-navy/60">Carregando depoimentos…</p>
        ) : query.isError ? (
          <div className="rounded-lg border border-cream-dark bg-white p-5">
            <p>Não foi possível carregar os depoimentos.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => query.refetch()}>Tentar de novo</Button>
          </div>
        ) : (
          <>
            <section aria-labelledby="secao-titulo" className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 id="secao-titulo" className="font-serif text-xl font-medium">Seção na página inicial</h2>
                  <p className="mt-1 text-sm text-navy/65">
                    {enabled
                      ? onHome.length ? `Ligada. ${onHome.length} ${onHome.length === 1 ? "depoimento aparece" : "depoimentos aparecem"} para visitantes.` : "Ligada, mas ainda sem depoimento publicado. Nada aparece para visitantes."
                      : "Desligada. Nada aparece para visitantes."}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Label htmlFor="secao-ligada" className="text-sm">Mostrar na página inicial</Label>
                  <Switch id="secao-ligada" checked={enabled} disabled={toggle.isPending} onCheckedChange={(v) => toggle.mutate(v)} />
                </div>
              </div>
            </section>

            <section aria-labelledby="lista-titulo" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="lista-titulo" className="text-h2">Depoimentos</h2>
                  <p className="mt-1 text-sm text-navy/65">A página inicial mostra até {HOME_TESTIMONIALS_MAX} publicados, na ordem desta lista.</p>
                </div>
                <Button onClick={() => open()} className="rounded bg-navy text-cream hover:bg-navy/90">Adicionar depoimento</Button>
              </div>

              {!items.length ? (
                <p className="rounded-lg border border-dashed border-navy/25 bg-white/60 p-8 text-navy/65">Nenhum depoimento cadastrado. Adicione o primeiro quando tiver um relato real e a autorização da pessoa.</p>
              ) : (
                <ul className="divide-y divide-cream-dark overflow-hidden rounded-lg border border-cream-dark bg-white">
                  {items.map((t, i) => (
                    <li key={t.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
                      {t.photoUrl
                        ? <img src={t.photoUrl} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                        : <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream-dark text-sm font-medium text-navy/70">{avatarInitials(t.name)}</span>}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{t.name} <span className={`ml-2 rounded px-2 py-0.5 text-xs font-medium ${t.published ? "bg-success/10 text-success" : "bg-cream-dark text-navy/65"}`}>{t.published ? "Publicado" : "Rascunho"}</span></p>
                        {testimonialByline(t) && <p className="text-sm text-navy/60">{testimonialByline(t)}</p>}
                        <p className="mt-2 line-clamp-2 font-serif text-navy/80">{t.quote}</p>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-1">
                        <Button variant="ghost" size="sm" disabled={i === 0 || move.isPending} onClick={() => move.mutate({ index: i, delta: -1 })} aria-label={`Subir depoimento de ${t.name}`}>Subir</Button>
                        <Button variant="ghost" size="sm" disabled={i === items.length - 1 || move.isPending} onClick={() => move.mutate({ index: i, delta: 1 })} aria-label={`Descer depoimento de ${t.name}`}>Descer</Button>
                        <Button variant="outline" size="sm" onClick={() => open(t)} aria-label={`Editar depoimento de ${t.name}`}>Editar</Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setRemoving(t)} aria-label={`Excluir depoimento de ${t.name}`}>Excluir</Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="previa-titulo" className="space-y-4">
              <div>
                <h2 id="previa-titulo" className="text-h2">Prévia</h2>
                <p className="mt-1 text-sm text-navy/65">Como os depoimentos publicados aparecem na página inicial{enabled ? "." : " quando a seção for ligada."}</p>
              </div>
              {onHome.length
                ? <div className="overflow-hidden rounded-lg border border-cream-dark"><HomeTestimonials items={onHome} /></div>
                : <p className="rounded-lg border border-dashed border-navy/25 bg-white/60 p-8 text-navy/65">Publique um depoimento para ver a prévia.</p>}
            </section>
          </>
        )}
      </main>
      <AppFooter />

      <Dialog open={!!form} onOpenChange={(o) => { if (!o && !busy) setForm(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[560px]">
          {form && (
            <form onSubmit={(e) => { e.preventDefault(); const problem = testimonialError(form); if (problem) setFormError(problem); else save.mutate(form); }} className="space-y-5">
              <DialogHeader>
                <DialogTitle className="font-serif text-xl font-medium">{form.id ? "Editar depoimento" : "Adicionar depoimento"}</DialogTitle>
                <DialogDescription>Use só relatos reais, com as palavras de quem falou.</DialogDescription>
              </DialogHeader>

              <div className="flex items-center gap-4">
                {form.photoUrl
                  ? <img src={form.photoUrl} alt="Foto escolhida" className="h-16 w-16 rounded-full object-cover" />
                  : <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-dark font-medium text-navy/70">{avatarInitials(form.name)}</span>}
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileInput.current?.click()}>{form.photoUrl ? "Trocar foto" : "Adicionar foto"}</Button>
                    {form.photoUrl && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => set({ newPhoto: null, photoUrl: null, photoPath: null })}>Remover foto</Button>}
                  </div>
                  <p className="mt-1.5 text-xs text-navy/60">PNG, JPEG ou WebP, até 2 MB. Recorte central automático. Sem foto, aparecem as iniciais.</p>
                </div>
                <input ref={fileInput} type="file" aria-label="Selecionar foto do depoimento" accept="image/png,image/jpeg,image/webp" className="hidden"
                  onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) pickPhoto(file); }} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dep-nome">Nome</Label>
                <Input id="dep-nome" value={form.name} maxLength={80} required onChange={(e) => set({ name: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="dep-funcao">Função</Label>
                  <Input id="dep-funcao" value={form.role} maxLength={80} placeholder="Ex.: Advogada trabalhista" onChange={(e) => set({ role: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dep-empresa">Empresa ou profissão</Label>
                  <Input id="dep-empresa" value={form.company} maxLength={80} placeholder="Ex.: nome do escritório" onChange={(e) => set({ company: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dep-texto">Depoimento</Label>
                <Textarea id="dep-texto" value={form.quote} maxLength={QUOTE_MAX} rows={5} required onChange={(e) => set({ quote: e.target.value })} />
                <p className="text-xs tabular-nums text-navy/55">{form.quote.trim().length} de {QUOTE_MAX} caracteres</p>
              </div>

              <div className="space-y-3 rounded-lg border border-cream-dark bg-cream/50 p-4">
                <div className="flex items-start gap-3">
                  <Checkbox id="dep-autorizacao" checked={form.consent_confirmed} onCheckedChange={(v) => set({ consent_confirmed: v === true, published: v === true ? form.published : false })} className="mt-0.5" />
                  <Label htmlFor="dep-autorizacao" className="text-sm font-normal leading-snug">A pessoa autorizou publicar o nome, a foto e este texto no site.</Label>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-cream-dark pt-3">
                  <Label htmlFor="dep-publicado" className="text-sm">Publicado</Label>
                  <Switch id="dep-publicado" checked={form.published} disabled={!form.consent_confirmed} onCheckedChange={(v) => set({ published: v })} />
                </div>
              </div>

              {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}

              <DialogFooter className="gap-2">
                <Button type="button" variant="ghost" disabled={busy} onClick={() => setForm(null)}>Cancelar</Button>
                <Button type="submit" disabled={busy} className="rounded bg-navy text-cream hover:bg-navy/90">{busy ? "Salvando…" : "Salvar depoimento"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!removing} onOpenChange={(o) => { if (!o && !remove.isPending) setRemoving(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir o depoimento de {removing?.name}?</AlertDialogTitle>
            <AlertDialogDescription>O texto e a foto saem do site e não podem ser recuperados.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={remove.isPending} onClick={(e) => { e.preventDefault(); if (removing) remove.mutate(removing); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
