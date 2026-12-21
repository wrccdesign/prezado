import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useToast } from "@/hooks/use-toast";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { readFunctionError, type LimitErrorInfo } from "@/lib/usageLimit";
import { slugify } from "@/lib/exportDocument";
import { contactLine, hasLetterhead, loadPetitionBranding, type PetitionBranding } from "@/lib/petitionBranding";
import {
  ANDAMENTO_MAX, ANDAMENTO_MIN, BLOCOS, NOTA_COMUNICADO, avisosResumo, blocosPreenchidos,
  linhaProcesso, saudacao, textoComunicado, type ResumoBlocos,
} from "@/lib/resumoCliente";

const SEM_TIMBRE: PetitionBranding = {
  fullName: null, oabNumber: null, oabState: null, officeName: null,
  officeAddress: null, officePhone: null, officeEmail: null, logo: null,
};

const campo = "w-full rounded border border-border bg-card px-3 py-2 text-base text-navy placeholder:text-navy/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const botao = "inline-flex h-11 items-center justify-center rounded border border-navy/25 px-4 text-sm font-medium text-navy transition-colors duration-150 hover:border-navy hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

function BlocoEditavel({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      id={id}
      ref={ref}
      rows={2}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1 block w-full resize-none overflow-hidden rounded border border-transparent bg-transparent px-2 py-1 font-serif text-[1.0625rem] leading-relaxed text-navy transition-colors duration-150 hover:border-border focus-visible:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring -mx-2"
    />
  );
}

export default function ResumoCliente() {
  const { user } = useAuth();
  const sub = useSubscription();
  const { isAdmin } = useIsAdmin();
  const { toast } = useToast();
  const isPro = sub.isPro || isAdmin;
  const isEscritorio = sub.isEscritorio || isAdmin;

  const [andamento, setAndamento] = useState("");
  const [cliente, setCliente] = useState("");
  const [processo, setProcesso] = useState("");
  const [blocos, setBlocos] = useState<ResumoBlocos | null>(null);
  // Andamento que originou o resumo: os avisos comparam com ele, não com o campo em edição.
  const [origem, setOrigem] = useState("");
  const [erro, setErro] = useState<LimitErrorInfo | null>(null);
  const [branding, setBranding] = useState<PetitionBranding>(SEM_TIMBRE);

  useEffect(() => {
    let cancelado = false;
    if (!user || !isPro) { setBranding(SEM_TIMBRE); return; }
    loadPetitionBranding(user.id, isEscritorio).then((b) => { if (!cancelado) setBranding(b); });
    return () => { cancelado = true; };
  }, [user, isPro, isEscritorio]);

  const gerar = useMutation({
    mutationFn: async (texto: string) => {
      const { data, error } = await supabase.functions.invoke("resumo-andamento", { body: { andamento: texto } });
      if (error) throw await readFunctionError(error, "Não foi possível gerar o resumo agora.");
      if (!data?.resumo) throw { message: "Não foi possível gerar o resumo agora.", limitReached: false, burstLimited: false, authRequired: false } as LimitErrorInfo;
      return data.resumo as ResumoBlocos;
    },
    onMutate: () => setErro(null),
    onSuccess: (resumo, texto) => { setBlocos(resumo); setOrigem(texto); },
    onError: (e) => setErro(e as unknown as LimitErrorInfo),
  });

  const texto = andamento.trim();
  const curto = texto.length < ANDAMENTO_MIN;
  const pronto = blocosPreenchidos(blocos);
  const assinatura = useMemo(() => {
    if (!branding.fullName) return [];
    return [branding.fullName, branding.oabNumber && branding.oabState ? `OAB/${branding.oabState} nº ${branding.oabNumber}` : ""].filter(Boolean);
  }, [branding]);
  const avisos = useMemo(() => (blocos ? avisosResumo(blocos, origem) : []), [blocos, origem]);
  const timbre = hasLetterhead(branding);
  const dados = { cliente, processo, blocos: blocos as ResumoBlocos, assinatura };

  const copiar = async (negrito: boolean) => {
    try {
      await navigator.clipboard.writeText(textoComunicado(dados, negrito));
      toast({ title: "Resumo copiado", description: negrito ? "Cole na conversa do WhatsApp." : "Cole no e-mail ou onde preferir." });
    } catch {
      toast({ title: "Não foi possível copiar", variant: "destructive" });
    }
  };

  const baixar = async () => {
    try {
      const { buildResumoPDF } = await import("@/lib/resumoClientePdf");
      const doc = await buildResumoPDF(dados, branding);
      doc.save(`comunicado-${slugify(cliente || processo || "andamento")}.pdf`);
    } catch (e) {
      console.error(e);
      toast({ title: "Não foi possível baixar o PDF", variant: "destructive" });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <SEO title="Resumo para o cliente | Honorífico" description="Explique o andamento do processo ao cliente em linguagem simples." path="/resumo-cliente" />

      <main className="flex-1 bg-cream">
        <div className="container max-w-[1120px] px-4 py-10 sm:px-6 md:py-14">
          <header className="mb-8 max-w-[68ch] md:mb-10">
            <h1 className="text-h2 text-navy">Resumo para o cliente</h1>
            <p className="mt-3 text-body-serif text-navy/70">
              Cole o andamento do processo e receba um comunicado em linguagem simples. Você revisa e edita cada frase antes de enviar.
            </p>
          </header>

          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <form
              className="lg:col-span-5"
              onSubmit={(e) => { e.preventDefault(); if (!curto && !gerar.isPending) gerar.mutate(texto); }}
            >
              <label htmlFor="andamento" className="block text-sm font-medium text-navy">Andamento ou movimentação</label>
              <textarea
                id="andamento"
                value={andamento}
                onChange={(e) => setAndamento(e.target.value.slice(0, ANDAMENTO_MAX))}
                rows={9}
                placeholder="Cole aqui o texto da movimentação, como aparece no tribunal."
                className={`${campo} mt-2 leading-relaxed`}
              />
              <p className="mt-1 text-note tabular-nums text-navy/55">{andamento.length.toLocaleString("pt-BR")} de {ANDAMENTO_MAX.toLocaleString("pt-BR")} caracteres</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div>
                  <label htmlFor="cliente" className="block text-sm font-medium text-navy">Nome do cliente (opcional)</label>
                  <input id="cliente" value={cliente} onChange={(e) => setCliente(e.target.value.slice(0, 80))} className={`${campo} mt-2 h-11`} autoComplete="off" />
                </div>
                <div>
                  <label htmlFor="processo" className="block text-sm font-medium text-navy">Número do processo (opcional)</label>
                  <input id="processo" value={processo} onChange={(e) => setProcesso(e.target.value.slice(0, 40))} className={`${campo} mt-2 h-11 font-mono text-sm`} autoComplete="off" />
                </div>
              </div>
              <p className="mt-2 text-note text-navy/55">O nome e o número entram só no comunicado. Apenas o texto do andamento é enviado para gerar o resumo.</p>

              <button
                type="submit"
                disabled={curto || gerar.isPending}
                className="mt-6 inline-flex h-12 w-full items-center justify-center rounded bg-gold px-6 text-base font-medium text-navy transition-colors duration-150 hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 sm:w-auto"
              >
                {gerar.isPending ? "Gerando resumo" : pronto ? "Gerar resumo de novo" : "Gerar resumo"}
              </button>
              <p className="mt-2 text-note text-navy/55">Cada resumo conta como uma mensagem do Chat jurídico no seu mês.</p>

              {erro && (
                <p role="alert" className="mt-4 rounded border border-destructive/40 bg-card px-3 py-2 text-sm text-navy">
                  {erro.message}{" "}
                  {erro.limitReached && <Link to="/planos" className="font-medium underline underline-offset-4">Ver planos</Link>}
                </p>
              )}
            </form>

            <section aria-label="Comunicado ao cliente" className="lg:col-span-7">
              <div className="rounded-lg border border-border bg-card">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-border px-5 py-4 sm:px-7">
                  <div className="min-w-0">
                    {timbre ? (
                      <>
                        {branding.officeName && <p className="font-serif text-lg font-semibold text-navy">{branding.officeName}</p>}
                        {contactLine(branding) && <p className="text-note text-navy/55">{[branding.officeAddress, branding.officePhone, branding.officeEmail].filter(Boolean).join(", ")}</p>}
                      </>
                    ) : null}
                    <h2 className={timbre ? "mt-3 text-h3 text-navy" : "text-h3 text-navy"}>Comunicado de andamento</h2>
                  </div>
                  {processo.trim() && <p className="font-mono text-xs text-navy/60">Proc. {processo.trim()}</p>}
                </div>

                <div className="px-5 py-6 sm:px-7">
                  {!blocos ? (
                    <p className="max-w-[52ch] font-serif text-[1.0625rem] leading-relaxed text-navy/55">
                      {gerar.isPending
                        ? "Lendo o andamento e escrevendo o comunicado."
                        : "O comunicado aparece aqui, em três partes: o que aconteceu, o que significa para o cliente e os próximos passos."}
                    </p>
                  ) : (
                    <>
                      <p className="font-serif text-[1.0625rem] leading-relaxed text-navy">{saudacao(cliente)}</p>
                      <p className="mt-2 font-serif text-[1.0625rem] leading-relaxed text-navy">{linhaProcesso(processo)}</p>
                      {BLOCOS.map((b) => (
                        <div key={b.chave} className="mt-5">
                          <label htmlFor={`bloco-${b.chave}`} className="block text-sm font-medium text-navy/70">{b.titulo}</label>
                          <BlocoEditavel
                            id={`bloco-${b.chave}`}
                            value={blocos[b.chave]}
                            onChange={(v) => setBlocos({ ...blocos, [b.chave]: v })}
                          />
                        </div>
                      ))}
                      {assinatura.length > 0 && (
                        <p className="mt-6 whitespace-pre-line font-serif text-base text-navy">{assinatura.join("\n")}</p>
                      )}
                    </>
                  )}
                </div>

                {blocos && (
                  <div className="border-t border-border px-5 py-4 sm:px-7">
                    {avisos.length > 0 && (
                      <ul aria-label="Pontos para conferir" className="mb-4 space-y-1.5 rounded border border-warning/50 bg-cream px-3 py-2 text-sm text-navy">
                        {avisos.map((a) => <li key={a}>{a}</li>)}
                      </ul>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={!pronto} onClick={() => copiar(true)} className="inline-flex h-11 items-center justify-center rounded bg-navy px-4 text-sm font-medium text-cream transition-colors duration-150 hover:bg-navy-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">Copiar para WhatsApp</button>
                      <button type="button" disabled={!pronto} onClick={() => copiar(false)} className={botao}>Copiar texto</button>
                      <button type="button" disabled={!pronto} onClick={baixar} className={botao}>{timbre ? "Baixar PDF com timbre" : "Baixar PDF"}</button>
                    </div>
                    {!timbre && (
                      <p className="mt-3 text-note text-navy/55">
                        {isEscritorio
                          ? <>Para o PDF sair com o timbre, preencha os dados do escritório em <Link to="/painel-advogado" className="underline underline-offset-4">Painel do advogado</Link>.</>
                          : <>O PDF sai sem timbre. O timbre do escritório faz parte do plano Escritório. <Link to="/planos" className="underline underline-offset-4">Ver planos</Link></>}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <p className="mt-3 max-w-[68ch] text-note text-navy/55">
                {NOTA_COMUNICADO} O texto é gerado a partir do que você colou, sem prever resultado, e não fica salvo no Honorífico. A revisão e o envio são seus.
              </p>
            </section>
          </div>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
