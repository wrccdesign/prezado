import { useEffect, useRef, useState } from "react";
import { useNavigate, Link, useLocation, useSearchParams } from "react-router-dom";
import { LegislationPanel } from "@/components/petition/LegislationPanel";
import { SourcePanel } from "@/components/petition/SourcePanel";
import { formatarCitacao, inserirCitacao } from "@/lib/citacao";
import { cleanPetitionText } from "@/lib/documentText";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { consumePeticaoPrefill, prefillLinha } from "@/lib/peticaoPrefill";

import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { SEO } from "@/components/SEO";
import { LegalDisclaimer } from "@/components/LegalDisclaimer";
import { PetitionResult } from "@/components/PetitionResult";
import { type CitationReport } from "@/components/CitationCheck";
import { type OutputReview } from "@/components/ReviewBlock";
import { PeticaoStepperFlow } from "@/components/petition/PeticaoStepperFlow";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, FileSignature } from "lucide-react";
import { AppFooter } from "@/components/AppFooter";
import { notifyUsageConsumed } from "@/hooks/useUsage";
import { useSubscription } from "@/hooks/useSubscription";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { readFunctionError } from "@/lib/usageLimit";

const TIPO_ACAO = [
  "Indenização por danos morais e/ou materiais",
  "Revisão contratual",
  "Obrigação de fazer / não fazer",
  "Rescisão contratual",
  "Reclamação trabalhista",
  "Ação de alimentos",
  "Ação de despejo",
  "Ação de cobrança",
  "Outro",
];

const VARA_JUIZO = [
  "Cível",
  "Consumidor",
  "Trabalho",
  "Federal",
  "Família",
  "Juizado Especial Cível",
  "Outro",
];

export default function Petition() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isEscritorio: assinanteEscritorio } = useSubscription();
  const { isAdmin } = useIsAdmin();
  const isEscritorio = assinanteEscritorio || isAdmin;
  const { profileData, isLawyer } = useUserProfile();
  const [modo, setModo] = useState<"direto" | "etapas">("direto");
  const [loading, setLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [citationReport, setCitationReport] = useState<CitationReport | null>(null);
  const [review, setReview] = useState<OutputReview | null>(null);

  const [tipoAcao, setTipoAcao] = useState("");
  const [varaJuizo, setVaraJuizo] = useState("");
  const [fatos, setFatos] = useState("");
  const [pedidos, setPedidos] = useState("");

  const showLetterheadHint =
    isEscritorio &&
    !profileData?.office_logo_url &&
    !profileData?.office_name;

  const [origemCalculo, setOrigemCalculo] = useState<string | null>(null);

  // Ponte vinda das calculadoras: pré-preenche tipo de ação, fatos e pedidos
  // com os números apurados, sem alterar o restante do formulário.
  useEffect(() => {
    const prefill = consumePeticaoPrefill();
    if (!prefill) return;
    const linha = prefillLinha(prefill);
    if (linha) setPedidos((atual) => (atual ? `${atual}\n${linha}` : linha));
    if (prefill.tipoAcao && TIPO_ACAO.includes(prefill.tipoAcao)) setTipoAcao(prefill.tipoAcao);
    if (prefill.varaJuizo && VARA_JUIZO.includes(prefill.varaJuizo)) setVaraJuizo(prefill.varaJuizo);
    if (prefill.fatos) setFatos((atual) => (atual ? `${atual}\n${prefill.fatos}` : prefill.fatos!));
    setOrigemCalculo(prefill.origem ?? null);
    toast(
      linha
        ? { title: "Cálculo importado", description: linha }
        : { title: "Fatos importados", description: `Origem: ${prefill.origem ?? "Diagnóstico"}. Revise antes de gerar.` },
    );
  }, [toast]);



  const location = useLocation();
  const contestacao = (location.state as { contestacao?: { inicial: string; analise: string; vara?: string; peca?: string } } | null)?.contestacao;
  const contestacaoIniciada = useRef(false);
  const [fonte, setFonte] = useState<{ peca: string; texto: string; analise: string } | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const documentoOculto = searchParams.get("documento") === "oculto";
  const alternarDocumento = () => setSearchParams(documentoOculto ? {} : { documento: "oculto" }, { replace: true });
  useEffect(() => {
    if (!contestacao || contestacaoIniciada.current) return;
    contestacaoIniciada.current = true;
    setFonte({ peca: contestacao.peca === "Apelação" ? "Apelação" : "Contestação", texto: contestacao.inicial, analise: contestacao.analise });
    // Limpa o state para um recarregamento não gerar (e cobrar) outra contestação.
    navigate(location.pathname, { replace: true, state: null });
    void handleGenerate({ tipo_acao: contestacao.peca === "Apelação" ? "Apelação" : "Contestação", vara_juizo: contestacao.vara ?? "", fatos: contestacao.inicial, pedidos: contestacao.analise });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async (override?: { tipo_acao: string; vara_juizo: string; fatos: string; pedidos: string }) => {
    if (!override && (!tipoAcao || !fatos.trim() || !pedidos.trim())) {
      toast({ title: "Campos obrigatórios", description: "Preencha tipo de ação, fatos e pedido principal.", variant: "destructive" });
      return;
    }

    setLoading(true);
    setGeneratedText(null);

    try {
      const { data, error } = await supabase.functions.invoke("generate-petition", {
        body: override ?? {
          tipo_acao: tipoAcao,
          vara_juizo: varaJuizo,
          fatos: fatos.trim(),
          pedidos: pedidos.trim(),
        },
        headers: {
          "x-payment-env": import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN?.startsWith("test_") ? "sandbox" : "live",
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setGeneratedText(data.generated_text);
      setCitationReport(data.citation_report ?? null);
      setReview(data.review ?? null);
      window.dispatchEvent(new Event("refetch-subscription"));
      notifyUsageConsumed();
      toast({ title: override ? `${override.tipo_acao} gerada` : "Petição gerada com sucesso!" });
    } catch (err: unknown) {
      const fallback = "Tente novamente mais tarde.";
      const { message, limitReached, burstLimited, authRequired } = await readFunctionError(err, fallback);
      toast({
        title: authRequired
          ? "Sessão expirada"
          : burstLimited
            ? "Pausa temporária"
            : limitReached
              ? "Limite mensal atingido"
              : "Erro ao gerar petição",
        description: burstLimited && message === fallback
          ? "Muitos pedidos em pouco tempo. Aguarde alguns minutos e tente novamente."
          : message,
        variant: "destructive",
        action: authRequired ? (
          <Button variant="outline" size="sm" onClick={() => navigate("/auth")}>Entrar</Button>
        ) : limitReached ? (
          <Button variant="outline" size="sm" onClick={() => navigate("/planos")}>Ver planos</Button>
        ) : undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  const [minuta, setMinuta] = useState("");
  const [incluirNota, setIncluirNota] = useState(false);
  const cursorRef = useRef<number | null>(null);
  const [aba, setAba] = useState("minuta");
  useEffect(() => { setMinuta(generatedText ? cleanPetitionText(generatedText) : ""); setIncluirNota(false); cursorRef.current = null; }, [generatedText]);
  const citar = (trecho: string, origem: string) => {
    const r = inserirCitacao(minuta, formatarCitacao(trecho, origem), cursorRef.current);
    setMinuta(r.texto);
    cursorRef.current = r.cursor;
    setAba("minuta");
    toast({ title: "Trecho citado na minuta", description: "Revise a posição da citação antes de exportar." });
  };
  const citarArtigo = (citacao: string) => {
    const r = inserirCitacao(minuta, citacao, cursorRef.current);
    setMinuta(r.texto);
    cursorRef.current = r.cursor;
    setAba("minuta");
    toast({ title: "Artigo citado na minuta", description: "Confira a redação aplicável e revise a posição antes de exportar." });
  };
  const editorProps = {
    value: minuta,
    onValueChange: setMinuta,
    onCursorChange: (p: number) => { cursorRef.current = p; },
    includeTransparencyNote: incluirNota,
    onIncludeTransparencyNoteChange: setIncluirNota,
  };

  const handleNewPetition = () => {
    setGeneratedText(null);
    setFonte(null);
    setTipoAcao("");
    setVaraJuizo("");
    setFatos("");
    setPedidos("");
  };

  if (generatedText) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
      <SEO title="Geração de petições com IA | Honorífico" description="Gere petições jurídicas fundamentadas em segundos. Download em PDF e DOCX, prontas para protocolo." path="/peticao" />
        <LegalDisclaimer />
        {fonte ? (
          <main className="container max-w-7xl py-8">
            <div className="mb-4 flex justify-end max-lg:hidden">
              <Button variant="outline" size="sm" onClick={alternarDocumento}>{documentoOculto ? "Mostrar documento ao lado" : "Ocultar documento"}</Button>
            </div>
            <div className="hidden lg:grid lg:grid-cols-12 lg:gap-6">
              {!documentoOculto && (
                <aside className="col-span-5 sticky top-4 h-[calc(100vh-2rem)] self-start">
                  <Tabs defaultValue="documento" className="flex h-full flex-col">
                    <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="documento">Documento</TabsTrigger><TabsTrigger value="legislacao">Legislação</TabsTrigger></TabsList>
                    <TabsContent value="documento" className="min-h-0 flex-1"><SourcePanel {...fonte} onCitar={citar} /></TabsContent>
                    <TabsContent value="legislacao" className="min-h-0 flex-1 overflow-y-auto"><LegislationPanel minuta={minuta} onCitar={citarArtigo} /></TabsContent>
                  </Tabs>
                </aside>
              )}
              <div className={documentoOculto ? "col-span-12 mx-auto w-full max-w-4xl" : "col-span-7 min-w-0"}>
                <PetitionResult {...editorProps} text={generatedText} petitionType={fonte.peca} onNewPetition={handleNewPetition} citationReport={citationReport} review={review} />
              </div>
            </div>
            <Tabs value={aba} onValueChange={setAba} className="lg:hidden">
              <TabsList className="mb-4 grid w-full grid-cols-3">
                <TabsTrigger value="minuta">Minuta gerada</TabsTrigger>
                <TabsTrigger value="documento">Documento analisado</TabsTrigger>
                <TabsTrigger value="legislacao">Legislação</TabsTrigger>
              </TabsList>
              <TabsContent value="minuta">
                <PetitionResult {...editorProps} text={generatedText} petitionType={fonte.peca} onNewPetition={handleNewPetition} citationReport={citationReport} review={review} />
              </TabsContent>
              <TabsContent value="documento" className="h-[75vh]">
                <SourcePanel {...fonte} onCitar={citar} />
              </TabsContent>
              <TabsContent value="legislacao"><LegislationPanel minuta={minuta} onCitar={citarArtigo} /></TabsContent>
            </Tabs>
          </main>
        ) : (
          <main className="container max-w-4xl py-8">
            <LegislationPanel minuta={minuta} onCitar={citarArtigo} />
            <PetitionResult {...editorProps} text={generatedText} petitionType={tipoAcao} onNewPetition={handleNewPetition} citationReport={citationReport} review={review} />
          </main>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <LegalDisclaimer />
      <main className="container max-w-3xl py-8">
        <div className="mb-6 animate-fade-in">
          <h2 className="text-2xl font-bold text-foreground">Nova Petição</h2>
          <p className="mt-1 text-muted-foreground">
            Descreva os fatos do caso e a IA vai gerar a petição com fundamentação jurídica completa.
          </p>
          {showLetterheadHint && (
            <p className="mt-2 text-sm text-muted-foreground">
              Seu plano permite adicionar o timbre (logo, endereço e contato) às petições exportadas.{" "}
              <Link to={isLawyer ? "/painel-advogado" : "/conta"} className="underline hover:text-foreground">
                {isLawyer ? "Configurar em Meu painel." : "Configurar em Minha conta."}
              </Link>
            </p>
          )}
          {origemCalculo && (
            <p className="mt-2 text-sm text-muted-foreground">
              Dados importados ({origemCalculo}). Você pode editar qualquer campo antes de gerar.
            </p>
          )}

        </div>

        <div className="mb-6 inline-flex rounded-lg border p-1" role="tablist" aria-label="Modo de geração">
          <button
            type="button"
            role="tab"
            aria-selected={modo === "direto"}
            onClick={() => setModo("direto")}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              modo === "direto" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Gerar direto
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modo === "etapas"}
            onClick={() => setModo("etapas")}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              modo === "etapas" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Revisar antes de gerar
          </button>
        </div>

        {modo === "etapas" ? (
          <PeticaoStepperFlow
            tipoAcaoOptions={TIPO_ACAO}
            varaJuizoOptions={VARA_JUIZO}
            initial={{ tipoAcao, varaJuizo, fatos, pedidos }}
          />
        ) : (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg">Dados do Caso</CardTitle>
            <CardDescription>Todos os campos marcados com * são obrigatórios. A IA irá inferir e sugerir os fundamentos jurídicos.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Tipo de Ação *</Label>
                <Select value={tipoAcao} onValueChange={setTipoAcao} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de ação" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPO_ACAO.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Vara / Juízo *</Label>
                <Select value={varaJuizo} onValueChange={setVaraJuizo} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a vara" />
                  </SelectTrigger>
                  <SelectContent>
                    {VARA_JUIZO.map((vara) => (
                      <SelectItem key={vara} value={vara}>{vara}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descreva o que aconteceu *</Label>
              <Textarea 
                placeholder="Descreva os fatos relevantes do caso em ordem cronológica. Inclua datas, valores, nomes das partes envolvidas e qualquer detalhe relevante..."
                value={fatos} 
                onChange={(e) => setFatos(e.target.value)} 
                disabled={loading} 
                className="min-h-[200px]" 
              />
              <p className="text-xs text-muted-foreground">
                Quanto mais detalhes você fornecer, melhor será a petição gerada. A IA irá identificar e sugerir a fundamentação jurídica adequada.
              </p>
            </div>

            <div className="space-y-2">
              <Label>O que seu cliente quer? *</Label>
              <Textarea 
                placeholder="Ex: Indenização por danos morais no valor de R$ 20.000,00; rescisão do contrato com devolução dos valores pagos; condenação ao pagamento de multa contratual..."
                value={pedidos} 
                onChange={(e) => setPedidos(e.target.value)} 
                disabled={loading} 
                className="min-h-[120px]" 
              />
            </div>

            <Button 
              className="w-full" 
              size="lg" 
              onClick={() => handleGenerate()} 
              disabled={loading || !tipoAcao || !fatos.trim() || !pedidos.trim()}
            >
              {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <FileSignature className="mr-2 h-5 w-5" />}
              {loading ? "Gerando Petição..." : "Gerar Petição"}
            </Button>
          </CardContent>
        </Card>
        )}
      </main>

      <AppFooter />
    </div>
  );
}
