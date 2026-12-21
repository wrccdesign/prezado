import { useState, useEffect } from "react";
import { CaseChecklist } from "@/components/CaseChecklist";
import { useCaseChecklist } from "@/hooks/useCaseChecklist";
import { checklistWarning } from "@/lib/caseChecklist";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { SEO } from "@/components/SEO";
import { LegalDisclaimer } from "@/components/LegalDisclaimer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { PaywallBlur } from "@/components/PaywallBlur";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";

import { AppFooter } from "@/components/AppFooter";
import { Search, MessageCircle, Loader2, Stethoscope, Sparkles, Lock, FileDown, FileText, BookOpen } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { exportToPDF, exportToDOCX, type ExportSection } from "@/lib/exportDocument";
import { format } from "date-fns";
import { notifyUsageConsumed } from "@/hooks/useUsage";
import { formatDateBR } from "@/lib/date";
import { CitationCheck, type CitationReport } from "@/components/CitationCheck";
import { ReviewBlock, type OutputReview } from "@/components/ReviewBlock";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { savePeticaoPrefill, tipoAcaoFromDiagnostico, valorInformadoNosFatos } from "@/lib/peticaoPrefill";

interface Diagnostico {
  o_que_esta_acontecendo: string;
  qual_seu_direito: string;
  o_que_voce_pode_fazer: string[];
  estimativa_custos_ganhos: string;
  onde_entrar: string;
  urgencia: "baixa" | "media" | "alta";
  explicacao_urgencia: string;
  area_do_direito: string;
  tipo_peticao_sugerida: string;
}

interface Citation {
  id: string;
  tribunal: string | null;
  numero_processo: string | null;
  comarca: string | null;
  data_decisao: string | null;
  ementa: string | null;
  resumo_ia?: string | null;
  resultado?: string | null;
  tipo_decisao?: string | null;
  natureza?: "precedente" | "julgado" | "relacionado" | "processo_relacionado";
}

const SEM_FONTES_TEXTO =
  "Nenhuma decisão do nosso acervo foi usada nesta análise. O diagnóstico se apoiou apenas na legislação.";

const citationNatureza = (c: Citation) => {
  const nivel = (c.ementa ?? "").trim().length >= 50
    ? "precedente"
    : c.resultado
      ? "julgado"
      : "relacionado";
  if (nivel === "precedente") return "Precedente, com ementa oficial";
  if (nivel === "julgado") return "Julgado sem ementa, caso análogo";
  return "Processo relacionado, sem teor";
};

const citationTexto = (c: Citation) => c.ementa || c.resumo_ia || "";

const citationTextoNota = (c: Citation) =>
  !c.ementa && c.resumo_ia ? "Resumo gerado a partir dos metadados oficiais do CNJ" : "";

const formatCitationLine = (c: Citation) =>
  [
    c.tipo_decisao,
    c.tribunal,
    c.numero_processo ? `Processo ${c.numero_processo}` : null,
    c.comarca,
    c.data_decisao ? formatDateBR(c.data_decisao) : null,
    c.resultado ? `resultado ${c.resultado}` : null,
  ]
    .filter(Boolean)
    .join(", ");


const URGENCIA_CONFIG = {
  baixa: { label: "Baixa", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" },
  media: { label: "Média", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
  alta: { label: "Alta", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" },
};

const TEASER_ACTION = "diagnostico_completo_free";
/** Cota mensal de diagnóstico do plano gratuito (espelha PLAN_LIMITS.free.diagnostico no servidor). */
const FREE_DIAGNOSTICO_MES = 1;

/** Início do mês-calendário em America/Sao_Paulo (UTC-3), igual ao servidor. */
function saoPauloMonthStartISO(now: Date = new Date()): string {
  const offset = 3 * 60 * 60 * 1000;
  const local = new Date(now.getTime() - offset);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) + offset).toISOString();
}

export default function Diagnostico({ embedded = false }: { embedded?: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isPro } = useSubscription();
  const { isAdmin } = useIsAdmin();
  const [situacao, setSituacao] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Diagnostico | null>(null);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [citationReport, setCitationReport] = useState<CitationReport | null>(null);
  const [review, setReview] = useState<OutputReview | null>(null);
  const [teaserAvailable, setTeaserAvailable] = useState(false);
  const [teaserUsedThisSession, setTeaserUsedThisSession] = useState(false);

  const [quotaExhausted, setQuotaExhausted] = useState(false);

  // Teaser do plano gratuito: um diagnóstico completo por mês (mesma janela
  // mensal do servidor). Se a cota de diagnóstico do mês já acabou, o selo não
  // aparece, porque não há diagnóstico disponível.
  useEffect(() => {
    if (!user || isPro || isAdmin) {
      setTeaserAvailable(false);
      return;
    }
    const checkTeaser = async () => {
      const inicioMes = saoPauloMonthStartISO();
      const [teaser, diag] = await Promise.all([
        supabase
          .from("usage_tracking")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("action", TEASER_ACTION)
          .gte("created_at", inicioMes),
        supabase
          .from("usage_tracking")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("action", "diagnostico")
          .gte("created_at", inicioMes),
      ]);
      const esgotado = (diag.count ?? 0) >= FREE_DIAGNOSTICO_MES;
      setQuotaExhausted(esgotado);
      setTeaserAvailable(!esgotado && (teaser.count ?? 0) === 0);
    };
    checkTeaser();
  }, [user, isPro, isAdmin]);

  // Free tem tudo desbloqueado se: é pro OU tem teaser disponível OU acabou de usar o teaser nesta sessão
  const fullAccess = isPro || isAdmin || teaserAvailable || teaserUsedThisSession;
  const locked = !fullAccess;
  const checklist = useCaseChecklist("Diagnóstico", result?.area_do_direito ?? "Diagnóstico", { result, source: situacao.trim() }, result?.o_que_voce_pode_fazer, !!result && !locked);
  const [pendingPetition, setPendingPetition] = useState(false);
  const openWarning = checklistWarning(checklist.items, checklist.checked);

  const handleAnalyze = async () => {
    if (situacao.trim().length < 20) {
      toast({ title: "Descreva melhor sua situação", description: "Preciso de mais detalhes para ajudar você (mínimo 20 caracteres).", variant: "destructive" });
      return;
    }

    setLoading(true);
    setResult(null);
    setCitations([]);
    setCitationReport(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({ title: "Faça login para continuar", variant: "destructive" });
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/diagnostico-juridico`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
            "x-payment-env": import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN?.startsWith("test_") ? "sandbox" : "live",
          },
          body: JSON.stringify({ situacao: situacao.trim() }),
        }
      );

      const data = await response.json();
      // O primeiro Diagnóstico inicia o teste de 7 dias: atualiza o plano exibido.
      window.dispatchEvent(new Event("refetch-subscription"));

      if (!response.ok) {
        if (response.status === 401 || data?.auth_required) {
          toast({
            title: "Sessão expirada",
            description: data?.error || "Entre novamente para continuar.",
            variant: "destructive",
            action: (
              <Button variant="outline" size="sm" onClick={() => navigate("/auth")}>
                Entrar
              </Button>
            ),
          });
          setLoading(false);
          return;
        }
        if (response.status === 429 && data?.limit_reached) {
          setTeaserAvailable(false);
          setQuotaExhausted(true);
          toast({
            title: "Limite do mês atingido",
            description: data.error || "Você atingiu o limite de diagnósticos do seu plano neste mês.",
            variant: "destructive",
            action: (
              <Button variant="outline" size="sm" onClick={() => navigate("/planos")}>
                Ver planos
              </Button>
            ),
          });
          setLoading(false);
          return;
        }
        throw new Error(data.error || "Erro ao processar diagnóstico");
      }

      setResult(data.diagnostico);
      setCitations(Array.isArray(data.citations) ? data.citations : []);
      setCitationReport(data.citation_report ?? null);
      setReview(data.review ?? null);
      notifyUsageConsumed();

      // Consumir o teaser do mês se aplicável
      if (!isPro && !isAdmin && teaserAvailable && user) {
        await supabase.from("usage_tracking").insert({
          user_id: user.id,
          action: TEASER_ACTION,
        });
        setTeaserAvailable(false);
        setTeaserUsedThisSession(true);
      }
    } catch (err: any) {
      toast({ title: "Erro", description: err.message || "Não foi possível gerar o diagnóstico.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePetition = (confirmed = false) => {
    if (!result) return;
    if (locked) {
      navigate("/planos");
      return;
    }
    if (!confirmed && (openWarning || checklist.loading || checklist.saving || checklist.error)) { setPendingPetition(true); return; }
    savePeticaoPrefill({
      ...tipoAcaoFromDiagnostico(result.tipo_peticao_sugerida, result.area_do_direito, valorInformadoNosFatos(situacao)),
      fatos: situacao.trim(),
      origem: "Diagnóstico",
    });
    navigate("/peticao", {
      state: {
        fromDiagnostico: true,
        tipo: result.tipo_peticao_sugerida,
        situacao: situacao,
        diagnostico: result,
      },
    });
  };

  const handleChatMore = () => {
    if (!result) return;
    if (locked) {
      navigate("/planos");
      return;
    }
    const diagnosticoSummary = `## Diagnóstico Jurídico\n\n**Área:** ${result.area_do_direito}\n**Urgência:** ${URGENCIA_CONFIG[result.urgencia].label}\n\n**O que está acontecendo:**\n${result.o_que_esta_acontecendo}\n\n**Seu direito:**\n${result.qual_seu_direito}\n\n**O que você pode fazer:**\n${result.o_que_voce_pode_fazer.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n**Custos/Ganhos:**\n${result.estimativa_custos_ganhos}\n\n**Onde buscar ajuda:**\n${result.onde_entrar}`;

    navigate("/chat", {
      state: {
        fromDiagnostico: true,
        situacao: situacao.trim(),
        diagnosticoSummary,
      },
    });
  };

  const buildDiagnosticoSections = (r: Diagnostico): ExportSection[] => [
    { heading: "Situação descrita", body: situacao.trim() },
    { heading: "Área do Direito", body: r.area_do_direito },
    {
      heading: "Urgência",
      body: `${URGENCIA_CONFIG[r.urgencia].label}\n\n${r.explicacao_urgencia}`,
    },
    { heading: "O que está acontecendo", body: r.o_que_esta_acontecendo },
    { heading: "Qual é o seu direito", body: r.qual_seu_direito },
    {
      heading: "O que você pode fazer",
      body: r.o_que_voce_pode_fazer.map((s, i) => `${i + 1}. ${s}`).join("\n"),
    },
    { heading: "Quanto pode custar / ganhar", body: r.estimativa_custos_ganhos },
    { heading: "Onde buscar ajuda", body: r.onde_entrar },
    {
      heading: "Fontes consultadas",
      body:
        citations.length > 0
          ? citations
              .map((c, i) => {
                const linha = formatCitationLine(c) || "Decisão do acervo";
                const texto = citationTexto(c);
                const nota = citationTextoNota(c);
                return `${i + 1}. ${citationNatureza(c)}: ${linha}${texto ? `\n${texto.slice(0, 300)}` : ""}${nota ? `\n${nota}` : ""}`;
              })
              .join("\n\n")
          : SEM_FONTES_TEXTO,
    },

    {
      heading: "Aviso",
      body:
        "Este diagnóstico é uma orientação inicial gerada por inteligência artificial. Não substitui a consulta com um advogado. Para casos urgentes, procure assistência jurídica presencial.",
    },
  ];

  const handleExportPDF = () => {
    if (!result) return;
    try {
      exportToPDF(
        "Diagnóstico Jurídico",
        buildDiagnosticoSections(result),
        `diagnostico-${format(new Date(), "yyyy-MM-dd")}.pdf`,
      );
      toast({ title: "PDF gerado" });
    } catch {
      toast({ title: "Erro ao gerar PDF", variant: "destructive" });
    }
  };

  const handleExportDOCX = async () => {
    if (!result) return;
    try {
      await exportToDOCX(
        "Diagnóstico Jurídico",
        buildDiagnosticoSections(result),
        `diagnostico-${format(new Date(), "yyyy-MM-dd")}.docx`,
      );
      toast({ title: "Word gerado" });
    } catch {
      toast({ title: "Erro ao gerar Word", variant: "destructive" });
    }
  };

  return (
    <div className={embedded ? "" : "flex min-h-screen flex-col bg-background"}>
      {!embedded && <AppHeader />}
      {!embedded && (
        <SEO title="Diagnóstico jurídico com IA | Honorífico" description="Descreva sua situação em linguagem simples e receba diagnóstico jurídico estruturado: direitos, riscos e próximos passos." path="/diagnostico" />
      )}
      {!embedded && <LegalDisclaimer />}

      <main className={embedded ? "py-2" : "flex-1 container py-6 sm:py-8 px-4 sm:px-6 max-w-3xl mx-auto"}>
        {!result ? (
          <div className="space-y-6">
            {/* Header */}
            <div className={embedded ? "space-y-3" : "text-center space-y-3"}>
              {!embedded && (
                <>
                  <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 mb-2">
                    <Stethoscope className="h-7 w-7 text-primary" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold font-serif text-foreground">
                    Diagnóstico Jurídico
                  </h1>
                  <p className="text-base sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
                    Descreva sua situação em linguagem simples.
                    <br />
                    <span className="text-base">Não precisa saber termos jurídicos. Descreva com as suas palavras.</span>
                  </p>
                </>
              )}
              {!isPro && !isAdmin && teaserAvailable && !quotaExhausted && (
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Seu diagnóstico completo grátis deste mês está disponível
                </div>
              )}
            </div>


            {/* Input */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <Textarea
                  value={situacao}
                  onChange={(e) => setSituacao(e.target.value)}
                  placeholder={"Ex: Fui demitido sem receber meu acerto.\n\nMeu locador não quer devolver meu depósito.\n\nSofri um acidente e a empresa não quer pagar."}
                  className="min-h-[160px] text-base resize-none"
                  disabled={loading}
                />
                <Button
                  onClick={handleAnalyze}
                  disabled={loading || situacao.trim().length < 20}
                  className="w-full h-12 text-base"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analisando sua situação...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-5 w-5" />
                      Analisar minha situação
                    </>
                  )}
                </Button>
                {situacao.trim().length > 0 && situacao.trim().length < 20 && (
                  <p className="text-xs text-muted-foreground text-center">
                    Descreva um pouco mais ({situacao.trim().length}/20 caracteres mínimos)
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Back button */}
            <Button variant="ghost" size="sm" onClick={() => setResult(null)}>
              ← Nova consulta
            </Button>

            {/* Urgency Badge */}
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-foreground">Seu Diagnóstico</h2>
              <Badge className={`${URGENCIA_CONFIG[result.urgencia].color} text-xs px-2.5 py-1`}>
                Urgência {URGENCIA_CONFIG[result.urgencia].label}
              </Badge>
              {!isPro && !isAdmin && teaserUsedThisSession && (
                <Badge variant="outline" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Diagnóstico completo grátis deste mês
                </Badge>
              )}
            </div>

            {/* SEMPRE VISÍVEIS, 2 primeiros cards */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  O que está acontecendo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-reading">{result.o_que_esta_acontecendo}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  Qual é o seu direito
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-reading">{result.qual_seu_direito}</p>
              </CardContent>
            </Card>

            {/* BLOQUEÁVEIS, 4 cards restantes */}
            <PaywallBlur locked={locked}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    O que você pode fazer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2">
                    {result.o_que_voce_pode_fazer.map((step, i) => (
                      <li key={i} className="flex gap-3 text-base">
                        <span className="flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed pt-0.5">{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </PaywallBlur>

            <PaywallBlur locked={locked}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    Quanto pode custar / ganhar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-reading">{result.estimativa_custos_ganhos}</p>
                </CardContent>
              </Card>
            </PaywallBlur>

            <PaywallBlur locked={locked}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    Onde buscar ajuda
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-reading">{result.onde_entrar}</p>
                </CardContent>
              </Card>
            </PaywallBlur>

            <PaywallBlur locked={locked}>
              <Card className={result.urgencia === "alta" ? "border-destructive/30" : ""}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    Sobre a urgência
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-reading">{result.explicacao_urgencia}</p>
                </CardContent>
              </Card>
            </PaywallBlur>

            {!locked && <CaseChecklist checklist={checklist} />}
            <AlertDialog open={pendingPetition} onOpenChange={setPendingPetition}>
              <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confira os pontos antes de gerar a Petição</AlertDialogTitle><AlertDialogDescription>{openWarning || "Não foi possível confirmar as marcações agora. Confira o caso antes de continuar."}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Voltar</AlertDialogCancel><AlertDialogAction onClick={() => handleGeneratePetition(true)}>Continuar mesmo assim</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
            </AlertDialog>

            {/* Banner de conversão para free bloqueado */}
            {locked && (
              <Card className="border-primary/40 bg-gradient-to-br from-primary/5 to-primary/10">
                <CardContent className="pt-6 space-y-3 text-center">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/15">
                    <Lock className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    Desbloqueie o diagnóstico completo
                  </h3>
                  <p className="text-reading text-muted-foreground max-w-md mx-auto">
                    Veja o passo a passo, estimativa de custos, onde buscar ajuda, gere petições e converse com o chat jurídico ilimitado.
                  </p>
                  <Button size="lg" onClick={() => navigate("/planos")} className="mt-2">
                    Ver planos
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="border-t border-border" />

            {/* Action Buttons */}
            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                onClick={() => handleGeneratePetition()}
                className="h-12 text-sm"
                variant={locked ? "outline" : "default"}
              >
                {locked && <Lock className="mr-2 h-4 w-4" />}
                {locked ? "Gerar petição (Profissional)" : "Gerar petição para este caso"}
              </Button>
              <Button
                variant="outline"
                onClick={handleChatMore}
                className="h-12 text-sm"
              >
                {locked ? <Lock className="mr-2 h-4 w-4" /> : <MessageCircle className="mr-2 h-4 w-4" />}
                {locked ? "Falar mais (Profissional)" : "Falar mais sobre isso"}
              </Button>
            </div>

            {!locked && (
              <div className="flex flex-wrap gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={handleExportPDF}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Exportar PDF
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportDOCX}>
                  <FileText className="mr-2 h-4 w-4" />
                  Exportar Word
                </Button>
              </div>
            )}

            {/* Fontes consultadas, sempre visíveis, fora do paywall */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Fontes consultadas
                </CardTitle>
              </CardHeader>
              <CardContent>
                {citations.length === 0 ? (
                  <p className="text-reading text-muted-foreground">
                    {SEM_FONTES_TEXTO}
                  </p>
                ) : (
                  <ul className="space-y-4">
                    {citations.map((c) => (
                      <li key={c.id} className="space-y-1">
                        <p className="text-[0.9375rem] text-muted-foreground">{citationNatureza(c)}</p>
                        <p className="text-base font-medium text-foreground">
                          {formatCitationLine(c) || "Decisão do acervo"}
                        </p>
                        {citationTexto(c) && (
                          <p className="text-reading text-muted-foreground line-clamp-3">
                            {citationTexto(c)}
                          </p>
                        )}
                        {citationTextoNota(c) && (
                          <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">{citationTextoNota(c)}</p>
                        )}

                        {c.id && (
                          <Button
                            variant="link"
                            size="sm"
                            className="h-auto p-0 text-xs"
                            onClick={() => navigate(`/decisao/${c.id}`)}
                          >
                            Ver decisão completa
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <CitationCheck report={citationReport} />
                <ReviewBlock review={review} />
              </CardContent>
            </Card>


            <p className="text-[0.9375rem] text-muted-foreground text-center leading-relaxed">
              Este diagnóstico é uma orientação inicial gerada por inteligência artificial.
              Não substitui a consulta com um advogado. Para casos urgentes, procure assistência jurídica presencial.
            </p>
          </div>
        )}
      </main>
      {!embedded && <AppFooter />}
    </div>
  );
}
