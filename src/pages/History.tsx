import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildContestacaoState, buildApelacaoState } from "@/lib/contestacao";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { SEO } from "@/components/SEO";
import { LegalDisclaimer } from "@/components/LegalDisclaimer";
import { SavedCaseChecklists } from "@/components/SavedCaseChecklists";
import { AnalysisResult } from "@/components/AnalysisResult";
import { PetitionResult } from "@/components/PetitionResult";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AppFooter } from "@/components/AppFooter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Trash2, ChevronLeft, Scale, Clock, FileText, FileSignature, Users, Calculator, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { AnalysisRecord, PetitionRecord, PetitionFormData } from "@/types/analysis";

type CalculoRecord = {
  id: string;
  tipo: string;
  titulo: string;
  resultado: Record<string, unknown> | null;
  created_at: string;
};

export default function History() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [petitions, setPetitions] = useState<PetitionRecord[]>([]);
  const [calculos, setCalculos] = useState<CalculoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnalysis, setSelectedAnalysis] = useState<AnalysisRecord | null>(null);
  const [selectedPetition, setSelectedPetition] = useState<PetitionRecord | null>(null);
  const [showInputText, setShowInputText] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    
    const [analysesRes, petitionsRes, calculosRes] = await Promise.all([
      supabase.from("analyses").select("*").order("created_at", { ascending: false }),
      supabase.from("petitions").select("*").order("created_at", { ascending: false }),
      supabase.from("calculos").select("*").order("created_at", { ascending: false }),
    ]);

    if (analysesRes.error) {
      toast({ title: "Erro", description: "Não foi possível carregar as análises.", variant: "destructive" });
    } else {
      setAnalyses(
        (analysesRes.data || []).map((d) => ({
          ...d,
          result: d.result as unknown as AnalysisRecord["result"],
        }))
      );
    }

    if (petitionsRes.error) {
      toast({ title: "Erro", description: "Não foi possível carregar as petições.", variant: "destructive" });
    } else {
      setPetitions(
        (petitionsRes.data || []).map((d) => ({
          ...d,
          form_data: d.form_data as unknown as PetitionFormData,
        }))
      );
    }

    if (calculosRes.error) {
      toast({ title: "Erro", description: "Não foi possível carregar os cálculos.", variant: "destructive" });
    } else {
      setCalculos(
        (calculosRes.data || []).map((d) => ({
          id: d.id,
          tipo: d.tipo,
          titulo: d.titulo,
          resultado: d.resultado as CalculoRecord["resultado"],
          created_at: d.created_at,
        }))
      );
    }

    setLoading(false);
  };

  const deleteCalculo = async (id: string) => {
    const { error } = await supabase.from("calculos").delete().eq("id", id);
    if (error) {
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    } else {
      setCalculos((prev) => prev.filter((c) => c.id !== id));
      toast({ title: "Cálculo excluído" });
    }
  };

  const deleteAnalysis = async (id: string) => {
    const { error } = await supabase.from("analyses").delete().eq("id", id);
    if (error) {
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    } else {
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
      toast({ title: "Análise excluída" });
    }
  };

  const deletePetition = async (id: string) => {
    const { error } = await supabase.from("petitions").delete().eq("id", id);
    if (error) {
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    } else {
      setPetitions((prev) => prev.filter((p) => p.id !== id));
      toast({ title: "Petição excluída" });
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Detail view for selected analysis
  if (selectedAnalysis) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
      <SEO title="Histórico de análises | Honorífico" description="Acesse todas as suas análises jurídicas e petições geradas no Honorífico." path="/historico" />
        <LegalDisclaimer />
        <main className="container max-w-3xl py-8">
          <Button variant="ghost" onClick={() => setSelectedAnalysis(null)} className="mb-4">
            <ChevronLeft className="mr-1.5 h-4 w-4" />
            Voltar ao Histórico
          </Button>
          <div className="mb-4 text-note text-muted-foreground">
            {format(new Date(selectedAnalysis.created_at), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}
            {selectedAnalysis.file_name && (
              <span className="ml-3 inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                {selectedAnalysis.file_name}
              </span>
            )}
          </div>
          {selectedAnalysis.input_text && (
            <div className="mb-6 rounded-lg border bg-muted/30">
              <div className="flex items-center gap-2 p-3">
                <button
                  onClick={() => setShowInputText((v) => !v)}
                  className="flex flex-1 items-center gap-2 text-left text-reading font-medium text-foreground"
                >
                  <FileText className="h-4 w-4 shrink-0 text-primary" />
                  Texto analisado
                  {showInputText ? (
                    <ChevronUp className="ml-auto h-4 w-4" />
                  ) : (
                    <ChevronDown className="ml-auto h-4 w-4" />
                  )}
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    navigator.clipboard.writeText(selectedAnalysis.input_text);
                    toast({ title: "Texto copiado" });
                  }}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              {showInputText && (
                <div className="max-h-[320px] overflow-y-auto border-t bg-background p-3 font-mono text-base leading-[1.65] whitespace-pre-wrap break-words text-muted-foreground">
                  {selectedAnalysis.input_text}
                </div>
              )}
            </div>
          )}
          <AnalysisResult
            result={selectedAnalysis.result}
            onGenerateContestacao={selectedAnalysis.input_text ? () => navigate("/peticao", { state: buildContestacaoState(selectedAnalysis.result, selectedAnalysis.input_text) }) : undefined}
            textoAnalisado={selectedAnalysis.input_text ?? ""}
            onGenerateApelacao={selectedAnalysis.input_text ? () => navigate("/peticao", { state: buildApelacaoState(selectedAnalysis.result, selectedAnalysis.input_text) }) : undefined}
          />
        </main>
      </div>
    );
  }

  // Detail view for selected petition
  if (selectedPetition) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <LegalDisclaimer />
        <main className="container max-w-3xl py-8">
          <Button variant="ghost" onClick={() => setSelectedPetition(null)} className="mb-4">
            <ChevronLeft className="mr-1.5 h-4 w-4" />
            Voltar ao Histórico
          </Button>
          <div className="mb-4 text-note text-muted-foreground">
            {format(new Date(selectedPetition.created_at), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}
            <span className="ml-3">
              <Badge variant="secondary">{selectedPetition.petition_type}</Badge>
            </span>
          </div>
          <div className="mb-4 p-4 rounded-lg bg-muted/50 text-reading">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Partes:</span>
            </div>
            <p><strong>Autor:</strong> {selectedPetition.form_data.autor}</p>
            <p><strong>Réu:</strong> {selectedPetition.form_data.reu}</p>
          </div>
          <PetitionResult 
            text={selectedPetition.generated_text} 
            petitionType={selectedPetition.petition_type}
            onNewPetition={() => setSelectedPetition(null)} 
          />
        </main>
      </div>
    );
  }

  const petitionTypeLabels: Record<string, string> = {
    inicial: "Petição Inicial",
    contestacao: "Contestação",
    recurso: "Recurso",
    agravo: "Agravo",
    mandado_seguranca: "Mandado de Segurança",
    habeas_corpus: "Habeas Corpus",
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <LegalDisclaimer />
      <main className="container max-w-3xl px-4 py-6 sm:px-8 sm:py-8">
        <h1 className="mb-6 font-serif text-3xl font-medium text-foreground">Histórico</h1>

        <Tabs defaultValue="analyses" className="w-full">
          <TabsList className="mb-6 grid h-auto w-full grid-cols-3 gap-1 p-1">
            <TabsTrigger value="analyses" className="min-w-0 gap-1 px-1 py-2.5 text-sm sm:gap-2 sm:px-3">
              <Scale className="hidden h-4 w-4 shrink-0 sm:block" />
              Análises ({analyses.length})
            </TabsTrigger>
            <TabsTrigger value="petitions" className="min-w-0 gap-1 px-1 py-2.5 text-sm sm:gap-2 sm:px-3">
              <FileSignature className="hidden h-4 w-4 shrink-0 sm:block" />
              Petições ({petitions.length})
            </TabsTrigger>
            <TabsTrigger value="calculos" className="min-w-0 gap-1 px-1 py-2.5 text-sm sm:gap-2 sm:px-3">
              <Calculator className="hidden h-4 w-4 shrink-0 sm:block" />
              Cálculos ({calculos.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analyses">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-lg" />
                ))}
              </div>
            ) : analyses.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center py-12 text-center">
                  <Scale className="mb-4 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-lg font-medium text-foreground">Nenhuma análise ainda</p>
                  <p className="text-reading text-muted-foreground">Suas análises aparecerão aqui após a primeira consulta.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {analyses.map((a) => (
                  <Card key={a.id} className="relative border-border shadow-none transition-colors duration-150 hover:border-primary/30">
                    <CardContent className="p-0">
                      <button
                        type="button"
                        onClick={() => setSelectedAnalysis(a)}
                        className="block w-full rounded-lg p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-5"
                        aria-label={`Abrir análise: ${a.result.tipo_de_causa}`}
                      >
                        <span className="block min-h-11 pr-12">
                          {a.result.urgencia && (
                            <span className="mb-2 inline-flex rounded-sm border border-destructive/20 bg-destructive/5 px-2 py-0.5 text-xs font-medium text-destructive">Urgente</span>
                          )}
                          <span className="block break-words text-body-serif text-lg font-medium leading-snug text-foreground">
                            {a.result.tipo_de_causa}
                          </span>
                        </span>
                        <span className="mt-2 line-clamp-2 break-words text-base leading-relaxed text-muted-foreground">{a.result.resumo}</span>
                        <span className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-sm text-muted-foreground">
                          <span className="inline-flex shrink-0 items-center gap-1.5 tabular-nums">
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {format(new Date(a.created_at), "dd/MM/yyyy HH:mm")}
                          </span>
                          {a.file_name && (
                            <span className="inline-flex min-w-0 max-w-full items-center gap-1.5" title={a.file_name}>
                              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{a.file_name}</span>
                            </span>
                          )}
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir análise: ${a.result.tipo_de_causa}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAnalysis(a.id);
                        }}
                        className="absolute right-2 top-2 h-11 w-11 text-muted-foreground hover:bg-destructive/5 hover:text-destructive sm:right-3 sm:top-3"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="petitions">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-lg" />
                ))}
              </div>
            ) : petitions.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center py-12 text-center">
                  <FileSignature className="mb-4 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-lg font-medium text-foreground">Nenhuma petição ainda</p>
                  <p className="text-reading text-muted-foreground">Suas petições geradas aparecerão aqui.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {petitions.map((p) => (
                  <Card key={p.id} className="relative border-border shadow-none transition-colors duration-150 hover:border-primary/30">
                    <CardContent className="p-0">
                      <button
                        type="button"
                        onClick={() => setSelectedPetition(p)}
                        aria-label={`Abrir petição: ${petitionTypeLabels[p.petition_type] || p.petition_type}`}
                        className="block w-full rounded-lg p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-5"
                      >
                        <span className="block min-h-11 break-words pr-12 text-body-serif text-lg font-medium leading-snug text-foreground">
                          {petitionTypeLabels[p.petition_type] || p.petition_type}
                        </span>
                        <span className="mt-2 line-clamp-2 break-words text-base leading-relaxed text-muted-foreground">
                          {p.form_data.autor} vs {p.form_data.reu}
                        </span>
                        <span className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 text-sm tabular-nums text-muted-foreground">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {format(new Date(p.created_at), "dd/MM/yyyy HH:mm")}
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir petição: ${petitionTypeLabels[p.petition_type] || p.petition_type}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePetition(p.id);
                        }}
                        className="absolute right-2 top-2 h-11 w-11 text-muted-foreground hover:bg-destructive/5 hover:text-destructive sm:right-3 sm:top-3"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="calculos">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-lg" />
                ))}
              </div>
            ) : calculos.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center py-12 text-center">
                  <Calculator className="mb-4 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-lg font-medium text-foreground">Nenhum cálculo salvo</p>
                  <p className="text-reading text-muted-foreground">
                    Os cálculos que você salvar nas calculadoras aparecerão aqui.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {calculos.map((c) => {
                  const valor = c.resultado && typeof c.resultado.valor_devido === "number"
                    ? (c.resultado.valor_devido as number)
                    : null;
                  return (
                    <Card key={c.id} className="relative border-border shadow-none">
                      <CardContent className="p-4 sm:p-5">
                        <div className="min-w-0 flex-1">
                          <div className="mb-2 flex min-h-11 flex-wrap items-start gap-2 pr-12">
                            <Badge variant="outline" className="max-w-full break-words rounded-sm border-border bg-muted/40 text-xs font-medium">{c.tipo}</Badge>
                            {valor !== null && (
                              <span className="text-base font-medium tabular-nums text-foreground">
                                {valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                              </span>
                            )}
                          </div>
                          <p className="line-clamp-2 break-words text-body-serif text-lg font-medium leading-snug text-foreground">{c.titulo}</p>
                          <div className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 text-sm tabular-nums text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {format(new Date(c.created_at), "dd/MM/yyyy HH:mm")}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Excluir cálculo: ${c.titulo}`}
                          onClick={() => deleteCalculo(c.id)}
                          className="absolute right-2 top-2 h-11 w-11 text-muted-foreground hover:bg-destructive/5 hover:text-destructive sm:right-3 sm:top-3"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      <SavedCaseChecklists />
      </main>
      <AppFooter />
    </div>
  );
}
