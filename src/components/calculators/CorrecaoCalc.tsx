import { registrarExportacaoCalculo } from "@/lib/registroUso";
import { calculatorSiteUrl, partnerCode } from "@/lib/calculatorEmbed";
import { ProximosPassosTitulo } from './shared/ProximosPassos';
import { ParagrafoInicial } from './shared/ParagrafoInicial';
import { agruparCriterios, montarParagrafoInicial } from '@/lib/paragrafoInicial';
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AlertTriangle, ChevronDown, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { exportToPDF, exportToDOCX, slugify, type ExportSection } from "@/lib/exportDocument";
import { readFunctionError } from "@/lib/usageLimit";
import { notifyUsageConsumed } from "@/hooks/useUsage";
import { track, withAttribution, ATTR_KEYS } from "@/lib/track";
import { urlConferencia } from "@/lib/exportDocument";
import { useGuestExportGate } from "@/components/calculators/shared/GuestExportGate";
import { generateShareCard, downloadBlob } from "@/lib/shareCard";
import { formatDateBR } from "@/lib/date";
import { CORRECAO_BASE_PATH } from "@/seo/correcaoIndices";




interface LinhaMemoria {
  mes_ref: string;
  indice_utilizado: string;
  variacao_percentual: number;
  fator_do_mes: number;
  fator_acumulado: number;
  saldo_corrigido: number;
  juros_do_mes: number;
  juros_acumulados: number;
  regime: "pre_14905" | "tema_1368" | "transicao_14905" | "pos_14905";
}

interface Resultado {
  valor_original: number;
  valor_corrigido: number;
  juros: number;
  multa: number;
  honorarios: number;
  total: number;
  memoria: LinhaMemoria[];
  meses_faltantes: Array<{ mes_ref: string; indice: string }>;
  manter_indice_contratual?: boolean;
  fonte: string;
  ultima_sincronizacao: string | null;
  base_legal: string[];
  criterios?: string[];
  avisos?: string[];
}

import { CalculoIAActions } from "@/components/calculators/shared/CalculoIAActions";

const pctBR = (v: number) => `${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
const fatorBR = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 6, maximumFractionDigits: 6 });

/** Códigos de série em maiúsculas; o restante do rótulo fica como está. */
const rotuloIndice = (s: string) =>
  s.replace(/\b(ipca_e|ipca|inpc|igpm|selic_mensal|selic|tr|poupanca)\b/g, (x) => x.toUpperCase());

const REGIME_LABEL: Record<LinhaMemoria["regime"], string> = {
  pre_14905: "regime anterior",
  tema_1368: "Tema 1.368 do STJ (Selic, até 29/08/2024)",
  transicao_14905: "transição (Lei 14.905/2024 em 30 e 31/08/2024)",
  pos_14905: "Lei 14.905/2024",
};


const INDICES = [
  { id: "ipca", label: "IPCA (IBGE)" },
  { id: "ipca_e", label: "IPCA-E (IBGE)" },
  { id: "inpc", label: "INPC (IBGE)" },
  { id: "igpm", label: "IGP-M (FGV)" },
  { id: "selic_mensal", label: "Selic acumulada no mês" },
  { id: "tr", label: "TR (Bacen)" },
  { id: "poupanca", label: "Rendimento da poupança (Bacen)" },
  { id: "fixo", label: "Sem correção monetária" },
];


function fmt(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function mesLabel(mesRef: string) {
  const [y, m] = mesRef.split("-");
  return `${m}/${y}`;
}

interface CorrecaoCalcProps {
  embedded?: boolean;
  /** Quando informado, exibe um botão para devolver o total atualizado ao fluxo que abriu a calculadora. */
  onUsarValor?: (valor: number, meta?: { dataInicial: string; dataFinal: string; indice: string }) => void;
  usarValorLabel?: string;
  /** Variante do botão "usar valor". Use "ghost" quando a ação for secundária à exportação. */
  usarValorVariant?: "default" | "ghost" | "outline";
}

export function CorrecaoCalc({ embedded = false, onUsarValor, usarValorLabel = "Usar este valor", usarValorVariant = "default" }: CorrecaoCalcProps = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const p = (k: string) => searchParams.get(k) ?? "";

  const [valor, setValor] = useState(p("valor"));
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [dataInicial, setDataInicial] = useState(p("data_inicial"));
  const [dataFinal, setDataFinal] = useState(p("data_final"));
  const [indice, setIndice] = useState(p("indice") || "ipca");
  const [proRata, setProRata] = useState(p("pro_rata") ? p("pro_rata") === "1" : true);
  const [manterIndiceContratual, setManterIndiceContratual] = useState(p("manter_indice_contratual") === "1");
  const [regimeJuros, setRegimeJuros] = useState(p("regime_juros") || "legal_14905");
  const [tipoJuros, setTipoJuros] = useState(p("tipo_juros") || "simples");
  const [taxaFixa, setTaxaFixa] = useState(p("taxa_fixa") || "1");
  const [usarDatasJuros, setUsarDatasJuros] = useState(Boolean(p("juros_data_inicial") || p("juros_data_final")));
  const [jurosInicio, setJurosInicio] = useState(p("juros_data_inicial"));
  const [jurosFim, setJurosFim] = useState(p("juros_data_final"));
  const [multa, setMulta] = useState(p("multa"));
  const [multaSobreJuros, setMultaSobreJuros] = useState(p("multa_sobre_juros") === "1");
  const [honorarios, setHonorarios] = useState(p("honorarios"));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Resultado | null>(null);
  const [resultParams, setResultParams] = useState<Record<string, string>>({});
  const [memoriaAberta, setMemoriaAberta] = useState(false);
  const [gerandoImagem, setGerandoImagem] = useState(false);
  const { isAuthenticated, requireAccount } = useGuestExportGate("correcao");
  const autoCalcFeito = useRef(false);

  const buildParams = useCallback(() => {
    const params: Record<string, string> = {
      valor,
      data_inicial: dataInicial,
      data_final: dataFinal,
      indice,
      pro_rata: proRata ? "1" : "0",
      regime_juros: regimeJuros,
      tipo_juros: tipoJuros,
    };
    if (manterIndiceContratual) params.manter_indice_contratual = "1";
    if (regimeJuros === "taxa_fixa") params.taxa_fixa = taxaFixa;
    if (usarDatasJuros && jurosInicio) params.juros_data_inicial = jurosInicio;
    if (usarDatasJuros && jurosFim) params.juros_data_final = jurosFim;
    if (multa) params.multa = multa;
    if (multaSobreJuros) params.multa_sobre_juros = "1";
    if (honorarios) params.honorarios = honorarios;
    return params;
  }, [
    valor, dataInicial, dataFinal, indice, proRata, manterIndiceContratual,
    regimeJuros, tipoJuros, taxaFixa, usarDatasJuros, jurosInicio, jurosFim,
    multa, multaSobreJuros, honorarios,
  ]);

  const syncUrl = useCallback(() => {
    // Mantém utm_* e ref que já estiverem na barra.
    setSearchParams((prev) => {
      const params = buildParams();
      for (const k of [...ATTR_KEYS, ...(embedded ? ["parceiro"] : [])]) { const v = prev.get(k); if (v) params[k] = v; }
      return params;
    }, { replace: true });
  }, [buildParams, setSearchParams, embedded]);

  const calcular = useCallback(async () => {
    const faltas: string[] = [];
    if (!valor || !(parseFloat(valor) > 0)) faltas.push("Informe um valor positivo");
    if (!dataInicial || !dataFinal) faltas.push("Informe as datas inicial e final");
    else if (dataFinal <= dataInicial) faltas.push("A data final deve ser posterior à data inicial");
    setErroForm(faltas.length ? faltas.join(". ") + "." : null);
    if (faltas.length) return;
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("calcular-atualizacao", {
        body: {
          valor: parseFloat(valor),
          data_inicial: dataInicial,
          data_final: dataFinal,
          indice,
          pro_rata: proRata,
          manter_indice_contratual: manterIndiceContratual,
          regime_juros: regimeJuros,
          tipo_juros: tipoJuros,
          taxa_juros_mensal: parseFloat(taxaFixa) || 0,

          juros_data_inicial: usarDatasJuros && jurosInicio ? jurosInicio : null,
          juros_data_final: usarDatasJuros && jurosFim ? jurosFim : null,
          multa_percentual: parseFloat(multa) || 0,
          multa_incide_sobre_juros: multaSobreJuros,
          honorarios_percentual: parseFloat(honorarios) || 0,
        },
      });
      if (error) {
        const info = await readFunctionError(error, "Falha ao calcular");
        toast({
          title: info.burstLimited ? "Muitas requisições" : info.limitReached ? "Limite mensal atingido" : "Erro no cálculo",
          description: info.message,
          variant: "destructive",
        });
        return;
      }
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      setResult(data as Resultado);
      setResultParams(buildParams());
      track("calc_completed", { calculadora: "correcao", regime: regimeJuros });
      syncUrl();
      notifyUsageConsumed();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Falha ao calcular";
      toast({ title: "Erro no cálculo", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [
    valor, dataInicial, dataFinal, indice, proRata, manterIndiceContratual, regimeJuros,
    tipoJuros, taxaFixa, usarDatasJuros, jurosInicio, jurosFim, multa, multaSobreJuros,
    honorarios, syncUrl, buildParams,
  ]);

  // Link compartilhado: calcula sozinho ao abrir a página já preenchida.
  useEffect(() => {
    if (autoCalcFeito.current) return;
    autoCalcFeito.current = true;
    if (searchParams.get("ref") === "pdf") track("verify_link_opened", { calculadora: "correcao" });
    if (valor && dataInicial && dataFinal) void calcular();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copiarLink = async () => {
    syncUrl();
    try {
      const url = withAttribution(
        `${window.location.origin}${CORRECAO_BASE_PATH}?${new URLSearchParams(buildParams())}`,
        { utm_source: "compartilhado", utm_medium: "link", utm_campaign: "calculo-compartilhado", ref: "link" },
      );
      await navigator.clipboard.writeText(url);
      track("calc_link_copied", { calculadora: "correcao" });
      toast({ title: "Link copiado", description: "Quem abrir o link vê este mesmo cálculo." });
    } catch {
      toast({ title: "Não foi possível copiar", description: "Copie o endereço da barra do navegador.", variant: "destructive" });
    }
  };

  const baixarImagem = async () => {
    if (!result) return;
    setGerandoImagem(true);
    try {
      const blob = await generateShareCard({
        titulo: "Correção Monetária",
        valorOriginal: fmt(result.valor_original),
        valorFinal: fmt(result.total),
        periodo: `${formatDateBR(dataInicial)} a ${formatDateBR(dataFinal)}`,
        indice: INDICES.find(i => i.id === indice)?.label ?? indice,
        nota: "Calculado com dados oficiais do Banco Central",
        rodape: "honorifico.com.br/calculadoras/correcao-monetaria-juros-lei-14905",
      });
      downloadBlob(blob, `correcao-monetaria-${dataFinal}.png`);
      track("calc_image_downloaded", { calculadora: "correcao" });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Falha ao gerar a imagem";
      toast({ title: "Não foi possível gerar a imagem", description: msg, variant: "destructive" });
    } finally {
      setGerandoImagem(false);
    }
  };



  const buildSections = (r: Resultado): ExportSection[] => [
    {
      heading: "Resumo do cálculo",
      body: [
        `Valor original: ${fmt(r.valor_original)}`,
        `Período: ${formatDateBR(resultParams.data_inicial)} a ${formatDateBR(resultParams.data_final)}`,
        `Índice de correção: ${INDICES.find(i => i.id === resultParams.indice)?.label ?? resultParams.indice}`,
        `Valor corrigido: ${fmt(r.valor_corrigido)}`,
        `Juros de mora: ${fmt(r.juros)}`,
        `Multa: ${fmt(r.multa)}`,
        `Honorários: ${fmt(r.honorarios)}`,
        `TOTAL: ${fmt(r.total)}`,
      ].join("\n"),
    },
    {
      heading: "Memória de cálculo (mês a mês)",
      body: r.memoria
        .map(
          l =>
            `${mesLabel(l.mes_ref)} | ${rotuloIndice(l.indice_utilizado)} ${pctBR(l.variacao_percentual)} | fator acum. ${fatorBR(l.fator_acumulado)} | saldo ${fmt(l.saldo_corrigido)} | juros do mês ${fmt(l.juros_do_mes)} | juros acum. ${fmt(l.juros_acumulados)} | ${REGIME_LABEL[l.regime]}`,
        )
        .join("\n"),
    },
    {
      heading: "Fonte e base legal",
      body: `${r.fonte}\nÚltima sincronização dos índices: ${
        r.ultima_sincronizacao ? new Date(r.ultima_sincronizacao).toLocaleString("pt-BR") : ""
      }\n${r.base_legal.join("\n")}`,
    },

  ];

  const exportar = (tipo: "pdf" | "docx") => {
    if (!result) return;
    if (!isAuthenticated) {
      requireAccount(() => {}, "exportar a memória de cálculo");
      return;
    }
    const title = "Memória de Cálculo, Atualização Monetária";
    const filename = slugify(`memoria-calculo-${resultParams.data_inicial}-${resultParams.data_final}`);
    const sections = buildSections(result);
    const verificacao = {
      url: urlConferencia(CORRECAO_BASE_PATH, resultParams),
      geradoEm: new Date().toISOString(),
      sincronizadoEm: result.ultima_sincronizacao ?? undefined,
      fonte: result.fonte || undefined,
    };
    if (tipo === "pdf") void exportToPDF(title, sections, `${filename}.pdf`, { verificacao });
    else void exportToDOCX(title, sections, `${filename}.docx`, { verificacao });
    registrarExportacaoCalculo();
    track("export_pdf", { calculadora: "correcao", formato: tipo, logado: true });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="correcao-valor-original-r">Valor original (R$)</Label>
          <Input id="correcao-valor-original-r" className="h-11" type="number" inputMode="decimal" placeholder="10000" value={valor} onChange={e => setValor(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="correcao-indice-de-correcao">Índice de correção</Label>
          <Select value={indice} onValueChange={setIndice}>
            <SelectTrigger id="correcao-indice-de-correcao"><SelectValue /></SelectTrigger>
            <SelectContent>
              {INDICES.map(i => <SelectItem key={i.id} value={i.id}>{i.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="correcao-data-inicial">Data inicial</Label>
          <Input id="correcao-data-inicial" className="h-11" type="date" value={dataInicial} onChange={e => setDataInicial(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="correcao-data-final">Data final</Label>
          <Input id="correcao-data-final" className="h-11" type="date" value={dataFinal} onChange={e => setDataFinal(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="correcao-regime-de-juros-de-mora">Regime de juros de mora</Label>
          <Select value={regimeJuros} onValueChange={setRegimeJuros}>
            <SelectTrigger id="correcao-regime-de-juros-de-mora"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="legal_14905">Juros legais (Tema 1.368 até 29/08/2024, Lei 14.905/2024 depois)</SelectItem>
              <SelectItem value="taxa_fixa">Taxa fixa mensal</SelectItem>
              <SelectItem value="nenhum">Sem juros</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {regimeJuros !== "nenhum" && (
          <div className="space-y-2">
            <Label htmlFor="correcao-tipo-de-juros">Tipo de juros</Label>
            <Select value={tipoJuros} onValueChange={setTipoJuros}>
              <SelectTrigger id="correcao-tipo-de-juros"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="simples">Simples (sobre saldo corrigido)</SelectItem>
                <SelectItem value="compostos">Compostos (capitalizados mês a mês)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
        {regimeJuros === "taxa_fixa" && (

          <div className="space-y-2">
            <Label htmlFor="correcao-taxa-de-juros-mensal">Taxa de juros mensal (%)</Label>
            <Input id="correcao-taxa-de-juros-mensal" className="h-11" type="number" inputMode="decimal" step="0.1" value={taxaFixa} onChange={e => setTaxaFixa(e.target.value)} />
          </div>
        )}
        <div className="space-y-2">
          <Label>Cálculo pro rata die</Label>
          <div className="flex items-center gap-3 pt-1">
            <Switch aria-label="Cálculo pro rata die" checked={proRata} onCheckedChange={setProRata} />
            <span className="text-reading text-navy/70">
              {proRata ? "Proporcional nos meses parciais" : "Meses inteiros"}
            </span>
          </div>
        </div>
        {indice !== "ipca" && indice !== "fixo" && (
          <div className="space-y-2">
            <Label>Manter o índice escolhido após 30/08/2024</Label>
            <div className="flex items-center gap-3 pt-1">
              <Switch aria-label="Manter o índice escolhido após 30/08/2024" checked={manterIndiceContratual} onCheckedChange={setManterIndiceContratual} />
              <span className="text-reading text-navy/70">
                {manterIndiceContratual
                  ? "Índice contratual mantido (art. 389, § único, CC, norma supletiva)"
                  : "Substituir pelo IPCA a partir da vigência da Lei 14.905/2024"}
              </span>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="correcao-multa">Multa (%)</Label>
          <Input id="correcao-multa" className="h-11" type="number" inputMode="decimal" step="0.1" placeholder="2" value={multa} onChange={e => setMulta(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>A multa incide também sobre os juros?</Label>
          <div className="flex items-center gap-3 pt-1">
            <Switch aria-label="A multa incide também sobre os juros?" checked={multaSobreJuros} onCheckedChange={setMultaSobreJuros} />
            <span className="text-reading text-navy/70">{multaSobreJuros ? "Sim" : "Não"}</span>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="correcao-honorarios">Honorários (%)</Label>
          <Input id="correcao-honorarios" className="h-11" type="number" inputMode="decimal" step="0.1" placeholder="10" value={honorarios} onChange={e => setHonorarios(e.target.value)} />
        </div>
      </div>

      <Collapsible open={usarDatasJuros} onOpenChange={setUsarDatasJuros}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="h-auto min-h-9 whitespace-normal px-0 text-left">
            <ChevronDown className={`mr-1.5 h-4 w-4 transition-transform ${usarDatasJuros ? "rotate-180" : ""}`} />
            Definir período próprio para os juros (opcional)
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="grid gap-4 sm:grid-cols-2 pt-3">
          <div className="space-y-2">
            <Label htmlFor="correcao-inicio-dos-juros">Início dos juros</Label>
            <Input id="correcao-inicio-dos-juros" className="h-11" type="date" value={jurosInicio} onChange={e => setJurosInicio(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="correcao-fim-dos-juros">Fim dos juros</Label>
            <Input id="correcao-fim-dos-juros" className="h-11" type="date" value={jurosFim} onChange={e => setJurosFim(e.target.value)} />
          </div>
        </CollapsibleContent>
      </Collapsible>

      {erroForm && <p role="alert" className="text-note text-destructive">{erroForm}</p>}
      <Button onClick={calcular} disabled={loading} className="h-11 w-full sm:w-auto">
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Calcular atualização
      </Button>

      {result && (
        <div className="space-y-4">
          {result.meses_faltantes.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-yellow-500/30 bg-yellow-50  p-4">
              <AlertTriangle className="h-5 w-5 text-yellow-600  shrink-0 mt-0.5" />
              <div className="text-reading text-yellow-700 ">
                <p className="font-medium">Índices ainda não divulgados para os meses abaixo, considerados como 0%:</p>
                <p className="mt-1">
                  {result.meses_faltantes.map(m => `${mesLabel(m.mes_ref)} (${m.indice.toUpperCase()})`).join(", ")}
                </p>
              </div>
            </div>
          )}

          <table className="w-full border-collapse text-left">
            <tbody>
              {[
                { label: "Valor corrigido", v: result.valor_corrigido },
                { label: "Juros", v: result.juros },
                { label: "Multa", v: result.multa },
                { label: "Honorários", v: result.honorarios },
              ].map(c => (
                <tr key={c.label} className="border-t border-cream-dark">
                  <td className="py-2 pr-4 text-reading text-navy/70">{c.label}</td>
                  <td className="py-2 text-right text-reading text-navy tabular">{fmt(c.v)}</td>
                </tr>
              ))}
              <tr className="border-t border-navy/20">
                <td className="py-3 pr-4 text-reading text-navy">Total</td>
                <td className="py-3 text-right text-lg text-navy tabular">{fmt(result.total)}</td>
              </tr>
            </tbody>
          </table>


          {embedded ? <a href={calculatorSiteUrl('correcao', resultParams, partnerCode(searchParams.get('parceiro')))} target="_blank" rel="noopener noreferrer" className="inline-block text-note underline underline-offset-4" onClick={() => track('embed_result_opened', { calculadora: 'correcao' })}>Abrir este resultado no Honorífico para exportar ou usar IA</a> : <div className="flex flex-wrap gap-2">
            <ProximosPassosTitulo className="w-full" />
            <Button variant="outline" size="sm" onClick={() => exportar("pdf")}>
              Exportar PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportar("docx")}>
              Exportar Word
            </Button>
            <Button variant="outline" size="sm" onClick={baixarImagem} disabled={gerandoImagem}>
              {gerandoImagem && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Baixar imagem para compartilhar
            </Button>
            <Button variant="outline" size="sm" onClick={copiarLink}>
              Copiar link deste cálculo
            </Button>

            {onUsarValor ? (
              <Button
                variant={usarValorVariant}
                size="sm"
                onClick={() => onUsarValor(result.total, { dataInicial: resultParams.data_inicial, dataFinal: resultParams.data_final, indice: resultParams.indice })}
              >
                {usarValorLabel} ({fmt(result.total)})
              </Button>
            ) : (
              <CalculoIAActions
                label={`Gerar petição com este cálculo (${fmt(result.total)})`}
                payload={{
                  valor: result.total,
                  dataInicial: resultParams.data_inicial,
                  dataFinal: resultParams.data_final,
                  indice: resultParams.indice,
                  origem: "calculadora de correção monetária e juros",
                  fatos: [
                    `Valor original de ${fmt(result.valor_original)}, atualizado de ${resultParams.data_inicial} a ${resultParams.data_final}.`,
                    `Índice aplicado: ${INDICES.find(i => i.id === resultParams.indice)?.label ?? resultParams.indice}.`,
                    `Correção monetária de ${fmt(result.valor_corrigido - result.valor_original)} e juros de mora de ${fmt(result.juros)}.`,
                    `Total apurado: ${fmt(result.total)}, com memória de cálculo mês a mês em anexo.`,
                  ].join(" "),
                }}
              />
            )}

          </div>}

          {!embedded && !onUsarValor && (
            <ParagrafoInicial
              key={JSON.stringify(resultParams) + result.total}
              calculadora="correcao"
              memoria={buildSections(result)}
              exportOptions={{ verificacao: { url: urlConferencia(CORRECAO_BASE_PATH, resultParams), geradoEm: new Date().toISOString(), sincronizadoEm: result.ultima_sincronizacao ?? undefined, fonte: result.fonte || undefined } }}
              gerarTexto={() => montarParagrafoInicial({
                valorOriginal: result.valor_original, valorCorrigido: result.valor_corrigido, juros: result.juros,
                multa: result.multa, honorarios: result.honorarios, total: result.total,
                dataInicial: resultParams.data_inicial, dataFinal: resultParams.data_final,
                indiceRotulo: resultParams.indice === "fixo" ? "" : INDICES.find(i => i.id === resultParams.indice)?.label ?? resultParams.indice,
                fonte: result.fonte ?? "", ultimaSincronizacao: result.ultima_sincronizacao,
                criterios: agruparCriterios(result.memoria.map(l => ({ mes_ref: l.mes_ref, indice: rotuloIndice(l.indice_utilizado) }))),
              })}
              descricao="O cálculo acima em texto corrido, com o índice aplicado em cada período e a fonte do Banco Central. A memória mês a mês e a base legal seguem em anexo."
              nomeArquivo={`paragrafo-inicial-${resultParams.data_inicial}-${resultParams.data_final}`}
            />
          )}

          <Collapsible open={memoriaAberta} onOpenChange={setMemoriaAberta}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="px-0">
                <ChevronDown className={`mr-1.5 h-4 w-4 transition-transform ${memoriaAberta ? "rotate-180" : ""}`} />
                Memória de cálculo mês a mês ({result.memoria.length} meses)
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-3">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-2 md:px-4">Mês</TableHead>
                      <TableHead className="hidden md:table-cell">Índice</TableHead>
                      <TableHead className="hidden text-right md:table-cell">Variação</TableHead>
                      <TableHead className="hidden text-right md:table-cell">Fator acum.</TableHead>
                      <TableHead className="px-2 text-right md:px-4">Saldo corrigido</TableHead>
                      <TableHead className="px-2 text-right md:px-4">Juros do mês</TableHead>
                      <TableHead className="hidden text-right md:table-cell">Juros acum.</TableHead>
                      <TableHead className="hidden md:table-cell">Regime</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.memoria.map(l => (
                      <TableRow key={l.mes_ref}>
                        <TableCell className="w-full px-2 align-top font-medium md:w-auto md:px-4 md:align-middle">
                          {mesLabel(l.mes_ref)}
                          <span className="mt-1 block text-xs font-normal leading-snug text-navy/70 md:hidden">
                            <span className="block">{rotuloIndice(l.indice_utilizado)}, {pctBR(l.variacao_percentual)}</span>
                            <span className="block">Fator {fatorBR(l.fator_acumulado)}</span>
                            <span className="block">{REGIME_LABEL[l.regime]}</span>
                          </span>
                        </TableCell>
                        <TableCell className="hidden text-note md:table-cell">{rotuloIndice(l.indice_utilizado)}</TableCell>
                        <TableCell className="hidden text-right md:table-cell">{pctBR(l.variacao_percentual)}</TableCell>
                        <TableCell className="hidden text-right md:table-cell">{fatorBR(l.fator_acumulado)}</TableCell>
                        <TableCell className="whitespace-nowrap px-2 text-right align-top md:px-4 md:align-middle">{fmt(l.saldo_corrigido)}</TableCell>
                        <TableCell className="whitespace-nowrap px-2 text-right align-top md:px-4 md:align-middle">
                          {fmt(l.juros_do_mes)}
                          <span className="mt-1 block text-xs leading-snug text-navy/70 md:hidden">acum. {fmt(l.juros_acumulados)}</span>
                        </TableCell>
                        <TableCell className="hidden text-right md:table-cell">{fmt(l.juros_acumulados)}</TableCell>
                        <TableCell className="hidden text-note md:table-cell">
                          {REGIME_LABEL[l.regime]}
                        </TableCell>

                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {(result.criterios?.length || result.avisos?.length) ? (
            <div className="rounded-lg border border-cream-dark bg-white p-5 space-y-2">
              <h3 className="font-sans font-medium text-navy">Critério usado em cada trecho</h3>
              <ul className="list-disc space-y-1 pl-4 text-note text-navy/80">
                {result.criterios?.map(c => <li key={c}>{c}</li>)}
              </ul>
              {result.avisos?.map(a => (
                <p key={a} className="text-note text-navy">{a}</p>
              ))}
            </div>
          ) : null}

          <div className="rounded-lg border border-cream-dark bg-white border-muted">
            <div className="p-5 space-y-1 text-note text-navy/60">
              <p><strong className="text-foreground">Fonte:</strong> {result.fonte}</p>
              <p>
                <strong className="text-foreground">Última sincronização dos índices:</strong>{" "}
                {result.ultima_sincronizacao
                  ? new Date(result.ultima_sincronizacao).toLocaleString("pt-BR")
                  : ""}
              </p>
              <div>
                <strong className="text-foreground">Base legal:</strong>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {result.base_legal.filter(b => !result.criterios?.includes(b) && !result.avisos?.includes(b)).map(b => <li key={b}>{b}</li>)}
                </ul>
              </div>
              <p>
                Agosto/2024 é mês de transição, calculado pro rata die: no regime de juros legais, Selic (Tema 1.368 do STJ) até 29/08 e
                Lei 14.905/2024 nos dias 30 e 31 (Res. CMN 5.171/2024). A partir daí a correção segue o
                {result.manter_indice_contratual
                  ? " índice contratual mantido"
                  : " IPCA (art. 389, parágrafo único, do CC)"} e os juros a Taxa Legal divulgada pelo
                Banco Central (art. 406, §1º, do CC), desconsiderando-se resultado negativo (art. 406, §3º).
              </p>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
