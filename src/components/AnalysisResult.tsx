import { useState } from "react";
import { CaseChecklist } from "@/components/CaseChecklist";
import { useCaseChecklist } from "@/hooks/useCaseChecklist";
import { checklistWarning } from "@/lib/caseChecklist";
import { avisoPecaIncompativel } from "@/lib/contestacao";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import type { LegalAnalysis } from "@/types/analysis";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Scale, AlertTriangle, Clock, ExternalLink, Copy,
  BookOpen, MapPin, ListOrdered, Globe, FileDown, FileText,
  AlertCircle, Gavel, CheckCircle2, ShieldAlert, BookMarked, Save,
  MessageSquarePlus, Loader2, RefreshCw, Pencil
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { exportToPDF, exportToDOCX, slugify, type ExportSection } from "@/lib/exportDocument";
import { ReviewBlock, type OutputReview } from "@/components/ReviewBlock";
import { format } from "date-fns";


const complexityConfig = {
  simples: { label: "Simples", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", icon: CheckCircle2 },
  moderado: { label: "Moderado", className: "bg-amber-500/10 text-amber-600 border-amber-500/20", icon: AlertCircle },
  complexo: { label: "Complexo", className: "bg-rose-500/10 text-rose-600 border-rose-500/20", icon: AlertTriangle },
};

function SectionCard({ 
  icon: Icon, 
  title, 
  description,
  variant = "default",
  children 
}: { 
  icon: React.ElementType; 
  title: string; 
  description?: string;
  variant?: "default" | "highlight" | "warning" | "danger";
  children: React.ReactNode;
}) {
  const variantClasses = {
    default: "border-border",
    highlight: "border-primary/30 bg-primary/5",
    warning: "border-amber-500/30 bg-amber-500/5",
    danger: "border-rose-500/30 bg-rose-500/5",
  };

  return (
    <Card className={`overflow-hidden transition-all hover:shadow-md ${variantClasses[variant]}`}>
      <CardHeader className="pb-3 space-y-1">
        <CardTitle className="flex items-center gap-2.5 text-lg font-semibold">
          {title}
        </CardTitle>
        {description && (
          <CardDescription className="text-[0.9375rem] leading-relaxed">{description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// Fixed consultation sources - never dynamically generated
const FIXED_SOURCES = [
  { nome: "STJ Jurisprudência", url: "https://scon.stj.jus.br/SCON/" },
  { nome: "STF Jurisprudência", url: "https://jurisprudencia.stf.jus.br/" },
  { nome: "Planalto (Legislação)", url: "https://www.planalto.gov.br" },
  { nome: "CNJ", url: "https://www.cnj.jus.br" },
];

export function AnalysisResult({
  result,
  review,
  onNewAnalysis,
  onSave,
  saveState,
  rodada = 1,
  rodadasIncluidas,
  esclarecimentos,
  onEsclarecimentoChange,
  esclarecimentoResumo,
  onEsclarecimentoResumoChange,
  esclarecimentoDirecionamentos,
  onEsclarecimentoDirecionamentosChange,
  onReanalyze,
  onEditText,
  reanalyzing = false,
  onGenerateContestacao, onGenerateApelacao, textoAnalisado = "",
}: {
  /** Texto do documento analisado; usado só para conferir a peça em análises antigas. */
  textoAnalisado?: string;
  /** Gera a contestação da peça analisada, a partir deste resultado. */
  onGenerateContestacao?: () => void;
  onGenerateApelacao?: () => void;
  result: LegalAnalysis;
  review?: OutputReview | null;
  onNewAnalysis?: () => void;
  onSave?: () => void | Promise<void>;
  saveState?: "idle" | "saving" | "saved";
  /** Número da rodada de análise (1 = primeira). */
  rodada?: number;
  /** Refinamentos incluídos no plano para cada análise. */
  rodadasIncluidas?: number;
  /** Esclarecimentos escritos pelo usuário, indexados pelo texto do item. */
  esclarecimentos?: Record<string, string>;
  onEsclarecimentoChange?: (item: string, value: string) => void;
  /** Esclarecimento sobre o bloco do resumo como um todo. */
  esclarecimentoResumo?: string;
  onEsclarecimentoResumoChange?: (value: string) => void;
  /** Esclarecimento sobre o bloco de recomendações como um todo. */
  esclarecimentoDirecionamentos?: string;
  onEsclarecimentoDirecionamentosChange?: (value: string) => void;
  onReanalyze?: () => void;
  onEditText?: () => void;
  reanalyzing?: boolean;

}) {
  const { toast } = useToast();
  const checklist = useCaseChecklist("Análise de documentos", result.tipo_de_causa, { result, source: textoAnalisado }, result.direcionamentos);
  const [withNote, setWithNote] = useState(false);
  const [pecaPendente, setPecaPendente] = useState<{ peca: "Contestação" | "Apelação"; aviso: string; go: () => void } | null>(null);
  const pedirPeca = (peca: "Contestação" | "Apelação", go: () => void) => {
    const aviso = [avisoPecaIncompativel(result, textoAnalisado, peca), checklistWarning(checklist.items, checklist.checked), checklist.loading || checklist.saving || checklist.error ? "As marcações não puderam ser confirmadas agora. Confira o caso antes de continuar." : null].filter(Boolean).join(" ");
    if (aviso) setPecaPendente({ peca, aviso, go });
    else go();
  };
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
  const clarifications = esclarecimentos ?? {};
  const canClarify = !!onEsclarecimentoChange && !!onReanalyze;
  const resumoClarify = esclarecimentoResumo ?? "";
  const direcionamentosClarify = esclarecimentoDirecionamentos ?? "";
  const filledCount =
    Object.values(clarifications).filter((v) => v.trim().length > 0).length +
    (resumoClarify.trim().length > 0 ? 1 : 0) +
    (direcionamentosClarify.trim().length > 0 ? 1 : 0);
  const refinamentosUsados = Math.max(0, rodada - 1);


  const toggleItem = (item: string) =>
    setOpenItems((prev) => ({ ...prev, [item]: !prev[item] }));

  const renderClarifyBox = (opts: {
    key: string;
    label: string;
    placeholder: string;
    value: string;
    onChange?: (value: string) => void;
  }) => {
    if (!canClarify || !opts.onChange) return null;
    const open = openItems[opts.key] || opts.value.length > 0;
    return (
      <div className="mt-2">
        {!open ? (
          <button
            type="button"
            onClick={() => toggleItem(opts.key)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            {opts.label}
          </button>
        ) : (
          <Textarea
            value={opts.value}
            onChange={(e) => opts.onChange?.(e.target.value)}
            placeholder={opts.placeholder}
            className="min-h-[72px] text-base leading-relaxed"
            maxLength={1500}
          />
        )}
      </div>
    );
  };

  const renderClarifyField = (item: string) =>
    renderClarifyBox({
      key: item,
      label: "Esclarecer este ponto",
      placeholder: "Explique por que este ponto já está resolvido ou não se aplica ao caso.",
      value: clarifications[item] ?? "",
      onChange: (value) => onEsclarecimentoChange?.(item, value),
    });


  const copyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    toast({ title: "JSON copiado!" });
  };

  const buildSections = (): ExportSection[] => {
    const sections: ExportSection[] = [
      {
        heading: "Resumo da Análise",
        body: result.resumo,
      },
      {
        heading: "Classificação",
        body: [
          `Complexidade: ${result.complexidade}`,
          `Urgência: ${result.urgencia ? "Sim" : "Não"}`,
        ].join("\n"),
      },
    ];

    if (result.pontos_fracos?.length) {
      sections.push({
        heading: "Pontos Fracos Identificados",
        body: result.pontos_fracos.map((p, i) => `${i + 1}. ${p}`).join("\n"),
      });
    }
    if (result.riscos_processuais?.length) {
      sections.push({
        heading: "Riscos Processuais",
        body: result.riscos_processuais.map((p, i) => `${i + 1}. ${p}`).join("\n"),
      });
    }
    if (result.fundamentacao_sugerida?.length) {
      sections.push({
        heading: "Fundamentação Sugerida",
        body: result.fundamentacao_sugerida
          .map((l) => `${l.lei}: ${l.artigos.join(", ")}`)
          .join("\n"),
      });
    }
    sections.push({
      heading: "Legislação Aplicável",
      body: result.legislacao_aplicavel
        .map((l) => `${l.lei}: ${l.artigos.join(", ")}`)
        .join("\n"),
    });
    sections.push({
      heading: "Jurisdição Competente",
      body: result.jurisdicao_competente,
    });
    sections.push({
      heading: "Recomendações Concretas",
      body: result.direcionamentos.map((s, i) => `${i + 1}. ${s}`).join("\n"),
    });
    sections.push({
      heading: "Aviso Legal",
      body:
        "Esta análise é informativa e foi gerada por inteligência artificial. Consulte um advogado para orientação específica sobre seu caso.",
    });
    return sections;
  };

  const baseName = `analise-${slugify(result.tipo_de_causa)}-${format(new Date(), "yyyy-MM-dd")}`;
  const title = `Análise Jurídica: ${result.tipo_de_causa}`;

  const handleExportPDF = () => {
    try {
      exportToPDF(title, buildSections(), `${baseName}.pdf`, { transparencyNote: withNote });
      toast({ title: "PDF gerado" });
    } catch {
      toast({ title: "Erro ao gerar PDF", variant: "destructive" });
    }
  };

  const handleExportDOCX = async () => {
    try {
      await exportToDOCX(title, buildSections(), `${baseName}.docx`, { transparencyNote: withNote });
      toast({ title: "Word gerado" });
    } catch {
      toast({ title: "Erro ao gerar Word", variant: "destructive" });
    }
  };

  const complexity = complexityConfig[result.complexidade];
  const ComplexityIcon = complexity.icon;

  return (
    <div className="space-y-6 animate-fade-in">
      <ReviewBlock review={review} />
      {/* Hero Section - Tipo e Status */}
      <div className="rounded-xl border bg-gradient-to-br from-primary/5 via-background to-background p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <Gavel className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Tipo de causa</p>
                <h2 className="text-xl font-bold text-foreground">{result.tipo_de_causa}</h2>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge className={`px-3 py-1.5 text-sm border ${complexity.className}`}>
              <ComplexityIcon className="mr-1.5 h-3.5 w-3.5" />
              {complexity.label}
            </Badge>
            {result.urgencia && (
              <Badge className="px-3 py-1.5 text-sm bg-rose-500/10 text-rose-600 border border-rose-500/20">
                <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
                Urgente
              </Badge>
            )}
            {rodada > 1 && (
              <Badge variant="outline" className="px-3 py-1.5 text-sm">
                Rodada {rodada}
              </Badge>
            )}

          </div>
        </div>
      </div>

      {/* Pontos esclarecidos pelo usuário (a partir da 2ª rodada) */}
      {((result.itens_resolvidos?.length ?? 0) > 0 || (result.itens_mantidos?.length ?? 0) > 0) && (
        <SectionCard
          icon={MessageSquarePlus}
          title="Pontos que você esclareceu"
          description={`Resposta a esta rodada de revisão (rodada ${rodada}).`}
        >
          <div className="space-y-4">
            {(result.itens_resolvidos?.length ?? 0) > 0 && (
              <div className="space-y-2">
                <p className="text-base font-medium text-foreground">Resolvidos com o seu esclarecimento</p>
                {result.itens_resolvidos!.map((r, i) => (
                  <div key={i} className="rounded-lg border border-emerald-200 dark:border-emerald-800/30 bg-emerald-50 dark:bg-emerald-950/20 p-3">
                    <p className="text-reading text-foreground line-through decoration-emerald-600/60">{r.item}</p>
                    <p className="mt-1 text-reading text-muted-foreground">{r.motivo}</p>
                  </div>
                ))}
              </div>
            )}
            {(result.itens_mantidos?.length ?? 0) > 0 && (
              <div className="space-y-2">
                <p className="text-base font-medium text-foreground">Mantidos, com o motivo</p>
                {result.itens_mantidos!.map((r, i) => (
                  <div key={i} className="rounded-lg border border-amber-200 dark:border-amber-800/30 bg-amber-50 dark:bg-amber-950/20 p-3">
                    <p className="text-reading text-foreground">{r.item}</p>
                    <p className="mt-1 text-reading text-muted-foreground">{r.motivo}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </SectionCard>
      )}

      {/* Grid de Cards Principais */}

      <div className="grid gap-4 md:grid-cols-2">
        {/* Resumo - Full width */}
        <div className="md:col-span-2">
          <SectionCard icon={BookOpen} title="Resumo da Análise" variant="highlight">
            <p className="text-reading text-foreground">{result.resumo}</p>
            {renderClarifyBox({
              key: "__resumo__",
              label: "Esclarecer o resumo",
              placeholder: "Algo no resumo está impreciso? Aponte aqui, inclusive valores e cálculos.",
              value: resumoClarify,
              onChange: onEsclarecimentoResumoChange,
            })}
          </SectionCard>
        </div>

        {/* Pontos Fracos - NEW */}
        {result.pontos_fracos && result.pontos_fracos.length > 0 && (
          <div className="md:col-span-2">
            <SectionCard 
              icon={ShieldAlert} 
              title="Pontos Fracos Identificados" 
              description="Vulnerabilidades que podem ser exploradas pela parte contrária"
              variant="danger"
            >
              <div className="space-y-2">
                {result.pontos_fracos.map((ponto, i) => (
                  <div key={i} className="rounded-lg border border-rose-200 dark:border-rose-800/30 bg-rose-50 dark:bg-rose-950/20 p-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                      <p className="text-reading text-foreground">{ponto}</p>
                    </div>
                    {renderClarifyField(ponto)}
                  </div>
                ))}

              </div>
            </SectionCard>
          </div>
        )}

        {/* Riscos Processuais - NEW */}
        {result.riscos_processuais && result.riscos_processuais.length > 0 && (
          <div className="md:col-span-2">
            <SectionCard 
              icon={AlertCircle} 
              title="Riscos Processuais" 
              description="Possíveis obstáculos ao prosseguimento do processo"
              variant="warning"
            >
              <div className="space-y-2">
                {result.riscos_processuais.map((risco, i) => (
                  <div key={i} className="rounded-lg border border-amber-200 dark:border-amber-800/30 bg-amber-50 dark:bg-amber-950/20 p-3">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                      <p className="text-reading text-foreground">{risco}</p>
                    </div>
                    {renderClarifyField(risco)}
                  </div>
                ))}

              </div>
            </SectionCard>
          </div>
        )}

        <div className="md:col-span-2"><CaseChecklist checklist={checklist} /></div>

        {/* Fundamentação Sugerida - NEW */}
        {result.fundamentacao_sugerida && result.fundamentacao_sugerida.length > 0 && (
          <SectionCard 
            icon={BookMarked} 
            title="Fundamentação Sugerida" 
            description="Legislação que deveria ser citada"
          >
            <div className="space-y-3">
              {result.fundamentacao_sugerida.map((leg, i) => (
                <div key={i} className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/30 p-3">
                  <p className="font-medium text-base text-foreground">{leg.lei}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {leg.artigos.map((art, j) => (
                      <Badge key={j} variant="secondary" className="text-xs font-mono bg-emerald-100 dark:bg-emerald-900/30">
                        {art}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Legislação Aplicável */}
        <SectionCard 
          icon={Scale} 
          title="Legislação Aplicável" 
          description="Dispositivos legais identificados"
        >
          <div className="space-y-3">
            {result.legislacao_aplicavel.map((leg, i) => (
              <div key={i} className="rounded-lg border bg-muted/30 p-3">
                <p className="font-medium text-base text-foreground">{leg.lei}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {leg.artigos.map((art, j) => (
                    <Badge key={j} variant="secondary" className="text-xs font-mono">
                      {art}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Jurisdição */}
        <SectionCard 
          icon={MapPin} 
          title="Jurisdição Competente"
          description="Foro para processamento"
        >
          <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <p className="text-base font-medium text-foreground">{result.jurisdicao_competente}</p>
          </div>
        </SectionCard>
      </div>

      {/* Direcionamentos - Passos */}
      <SectionCard 
        icon={ListOrdered} 
        title="Recomendações Concretas"
        description="Ações específicas a tomar antes de protocolar"
      >
        <div className="space-y-3">
          {result.direcionamentos.map((step, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3 transition-colors hover:bg-muted/50">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <p className="text-reading text-foreground pt-0.5">{step}</p>
            </div>
          ))}
        </div>
        {renderClarifyBox({
          key: "__direcionamentos__",
          label: "Esclarecer as recomendações",
          placeholder: "Alguma recomendação não se aplica ao caso, ou algum valor está errado? Explique aqui.",
          value: direcionamentosClarify,
          onChange: onEsclarecimentoDirecionamentosChange,
        })}
      </SectionCard>

      {/* Fontes de Consulta Recomendadas - FIXED LINKS */}
      <SectionCard 
        icon={Globe} 
        title="Fontes de Consulta Recomendadas"
        description="Portais oficiais para pesquisa jurídica"
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {FIXED_SOURCES.map((portal, i) => (
            <a
              key={i}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3 transition-all hover:bg-primary/5 hover:border-primary/30 group"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <ExternalLink className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                {portal.nome}
              </span>
            </a>
          ))}
        </div>
      </SectionCard>

      {/* Aviso Legal */}
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
          <p className="text-reading text-amber-800 dark:text-amber-200">
            <strong>Aviso:</strong> Esta análise é informativa e foi gerada por inteligência artificial. 
            Consulte um advogado para orientação específica sobre seu caso.
          </p>
        </div>
      </div>

      {/* Reanálise com esclarecimentos */}
      {canClarify && (
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <p className="text-base leading-relaxed text-foreground">
            {filledCount > 0
              ? `${filledCount} ponto${filledCount > 1 ? "s" : ""} esclarecido${filledCount > 1 ? "s" : ""}. A nova análise vai dizer o que foi aceito e o que continua de pé.`
              : "Discorda de algum ponto acima? Escreva seu esclarecimento no item e peça uma nova análise."}
          </p>
          {typeof rodadasIncluidas === "number" && (
            <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted-foreground">
              {refinamentosUsados < rodadasIncluidas
                ? `Refinamentos deste caso: ${refinamentosUsados} de ${rodadasIncluidas} incluídos.`
                : "Você usou os refinamentos incluídos neste caso. As próximas reanálises contam como uma nova análise."}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-3">
            <Button onClick={() => onReanalyze?.()} disabled={filledCount === 0 || reanalyzing}>
              {reanalyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              {reanalyzing ? "Reanalisando..." : "Reanalisar com meus esclarecimentos"}
            </Button>
            {onEditText && (
              <Button variant="outline" onClick={onEditText} disabled={reanalyzing}>
                <Pencil className="mr-2 h-4 w-4" />
                Editar o texto antes de reanalisar
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <Separator />

      {onSave && saveState !== "saved" && (
        <p className="text-base leading-relaxed text-muted-foreground">
          Esta análise não fica salva a menos que você clique em "Salvar no histórico".
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {onSave && (
          <Button onClick={() => onSave()} disabled={saveState !== "idle"}>
            {saveState === "saved" ? (
              <CheckCircle2 className="mr-2 h-4 w-4" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {saveState === "saved"
              ? "Salvo no histórico"
              : saveState === "saving"
                ? "Salvando..."
                : "Salvar no histórico"}
          </Button>
        )}
        <div className="basis-full">
        <label className="flex items-start gap-2 text-[0.9375rem] leading-relaxed text-muted-foreground cursor-pointer">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-primary" checked={withNote} onChange={(e) => setWithNote(e.target.checked)} />
          Incluir nota de transparência sobre uso de IA, conferência de fontes oficiais e revisão humana
        </label>
        </div>
        <Button variant="outline" onClick={handleExportPDF}>
          <FileDown className="mr-2 h-4 w-4" />
          Exportar PDF
        </Button>
        <Button variant="outline" onClick={handleExportDOCX}>
          <FileText className="mr-2 h-4 w-4" />
          Exportar Word
        </Button>
        <Button variant="outline" onClick={copyJson}>
          <Copy className="mr-2 h-4 w-4" />
          Copiar JSON
        </Button>
        {onGenerateContestacao && (
          <Button onClick={() => pedirPeca("Contestação", onGenerateContestacao)}>
            Gerar contestação
          </Button>
        )}
        {onGenerateApelacao && (
          <Button variant="outline" onClick={() => pedirPeca("Apelação", onGenerateApelacao)}>
            Gerar apelação
          </Button>
        )}
        {onNewAnalysis && (
          <Button onClick={onNewAnalysis}>
            Nova Análise
          </Button>
        )}
      </div>
      <AlertDialog open={!!pecaPendente} onOpenChange={(o) => !o && setPecaPendente(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confira o documento antes de gerar a {pecaPendente?.peca.toLowerCase()}</AlertDialogTitle>
            <AlertDialogDescription>{pecaPendente?.aviso} Se gerar mesmo assim, a peça conta na cota de petições do plano.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const p = pecaPendente; setPecaPendente(null); p?.go(); }}>Gerar mesmo assim</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
