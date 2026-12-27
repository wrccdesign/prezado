import { custasPorTribunal } from "@/seo/custasTribunais";
import { registrarExportacaoCalculo } from "@/lib/registroUso";
import { CalculoIAActions, ExplicarCalculoButton } from './shared/CalculoIAActions';
import { ProximosPassosTitulo } from './shared/ProximosPassos';
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { track } from "@/lib/track";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertTriangle,
  ChevronDown,
  Copy,
  Loader2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { exportToPDF, exportToDOCX, slugify, urlConferencia, type ExportSection } from "@/lib/exportDocument";
import { readFunctionError } from "@/lib/usageLimit";
import { notifyUsageConsumed } from "@/hooks/useUsage";
import { CorrecaoCalc } from "@/components/calculators/CorrecaoCalc";
import { StepIndicator } from "@/components/calculators/shared/StepIndicator";
import { CurrencyInput } from "@/components/calculators/shared/CurrencyInput";
import { ResultCard } from "@/components/calculators/shared/ResultCard";
import { MemoriaList } from "@/components/calculators/shared/MemoriaList";
import { ParagrafoInicial } from "./shared/ParagrafoInicial";
import { montarParagrafoCustas } from "@/lib/paragrafosCalculadoras";
import { useGuestExportGate } from "@/components/calculators/shared/GuestExportGate";
import {
  fmtBRL as fmt,
  centsToNumber,
  numberToCents,
  todayISO as hoje,
  formatDateBR as dataBR,
} from "@/lib/currency";

type AtoId = string;

interface LinhaMemoria {
  rotulo: string;
  detalhe: string;
  valor: number | null;
}

interface Resultado {
  componentes?: { componente: string; rotulo: string; valor: number; base_legal: string[]; tipo_guia: string; codigo_receita: string | null; url_emissao?: string | null; isento: boolean }[];
  tribunal: string;
  tipo_ato: string;
  valor_base: number;
  valor_devido: number;
  isento: boolean;
  motivo_isencao: string | null;
  regra_aplicada: {
    base_calculo: string;
    aliquota: number | null;
    valor_fixo_qtd: number | null;
    vigencia_inicio: string;
    vigencia_fim: string | null;
    fonte_normativa: string | null;
    observacoes: string | null;
  };
  unidade_fiscal: {
    codigo: string;
    ano: number;
    valor: number;
    vigencia_inicio: string;
    referencia: string;
    fonte_normativa: string | null;
  };
  valor_bruto: number;
  piso_reais: number | null;
  teto_reais: number | null;
  piso_aplicado: boolean;
  teto_aplicado: boolean;
  acrescimo_litisconsorcio: number;
  qtd_autores: number;
  memoria: LinhaMemoria[];
  tipo_guia: string;
  codigo_receita: string | null;
  url_emissao: string | null;
  fonte_normativa: string | null;
  base_legal: string[];
  aviso_outras_guias: string[];
  aviso_emissao: string;
  rodape_legal: string;
}

const RODAPE_PADRAO = "O Honorífico calcula e fundamenta o valor. A emissão e o pagamento da guia são feitos exclusivamente no portal oficial do tribunal, e o valor deve ser conferido no ato da emissão.";

const PASSOS = [
  { n: 1, label: "Ato" },
  { n: 2, label: "Dados" },
  { n: 3, label: "Resultado" },
] as const;


export function CustasCalc({ tribunal = "TJSP" }: { tribunal?: string }) {
  const tribunalInfo = custasPorTribunal(tribunal);
  const ATOS = tribunalInfo?.atos ?? [];
  const { isAuthenticated, requireAccount } = useGuestExportGate("custas");
  const [sp] = useSearchParams();
  const atoUrl = ATOS.find(a => a.id === sp.get("ato"))?.id ?? null;
  const isoOk = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  const [etapa, setEtapa] = useState<1 | 2 | 3>(atoUrl ? 2 : 1);

  const [ato, setAto] = useState<AtoId | null>(atoUrl);
  const [valorBase, setValorBase] = useState(/^\d+$/.test(sp.get("valor_base_centavos") ?? "") ? sp.get("valor_base_centavos")! : "");
  const [dataAto, setDataAto] = useState(isoOk(sp.get("data_ato")) || hoje());
  const [dataRecolhimento, setDataRecolhimento] = useState(isoOk(sp.get("data_recolhimento")));
  const [qtdAutores, setQtdAutores] = useState(/^\d+$/.test(sp.get("autores") ?? "") ? sp.get("autores")! : "1");
  const [justicaGratuita, setJusticaGratuita] = useState(sp.get("justica_gratuita") === "1");
  const [parteIsenta, setParteIsenta] = useState(sp.get("parte_isenta") === "1");
  const [naturezaIsenta, setNaturezaIsenta] = useState(sp.get("natureza_isenta") === "1");
  const autoCalcFeito = useRef(false);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [result, setResult] = useState<Resultado | null>(null);
  const [dadosCalculados, setDadosCalculados] = useState<{ atoTitulo: string; dataAto: string; dataRecolhimento: string; params: Record<string, string> } | null>(null);
  const [memoriaAberta, setMemoriaAberta] = useState(false);
  const [baseNegativa, setBaseNegativa] = useState(false);
  const [correcaoAberta, setCorrecaoAberta] = useState(false);

  const atoInfo = ATOS.find(a => a.id === ato) ?? null;
  const valorBaseNum = centsToNumber(valorBase);
  const recolhimentoEfetivo = dataRecolhimento || dataAto;

  const calcular = async () => {
    if (!ato) return;
    if (baseNegativa) {
      toast({ title: "Valor negativo não é aceito", description: "Apague o campo e informe um valor positivo.", variant: "destructive" });
      return;
    }
    if (atoInfo?.baseLabel && valorBaseNum <= 0) {
      toast({ title: "Informe o valor base", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("calcular-custas", {
        body: {
          tribunal,
          tipo_ato: ato,
          valor_base: valorBaseNum,
          data_ato: dataAto,
          data_recolhimento: recolhimentoEfetivo,
          qtd_autores: parseInt(qtdAutores) || 1,
          justica_gratuita: justicaGratuita,
          parte_isenta: parteIsenta,
          natureza_isenta: naturezaIsenta,
        },
      });
      if (error) {
        const info = await readFunctionError(error, "Falha ao calcular");
        toast({
          title: info.burstLimited
            ? "Muitas requisições"
            : info.limitReached
            ? "Limite mensal atingido"
            : "Erro no cálculo",
          description: info.message,
          variant: "destructive",
        });
        return;
      }
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      setResult(data as Resultado);
      setDadosCalculados({
        atoTitulo: atoInfo?.titulo ?? ato,
        dataAto,
        dataRecolhimento: recolhimentoEfetivo,
        params: paramsCalculo(),
      });
      setEtapa(3);
      track("calc_completed", { calculadora: "custas" });
      notifyUsageConsumed();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Falha ao calcular";
      toast({ title: "Erro no cálculo", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoCalcFeito.current) return;
    autoCalcFeito.current = true;
    if (sp.get("ref") === "pdf") track("verify_link_opened", { calculadora: "custas" });
    if (atoUrl) void calcular();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const paramsCalculo = (): Record<string, string> => {
    const p: Record<string, string> = { ato: ato ?? "", data_ato: dataAto, autores: qtdAutores };
    if (valorBase) p.valor_base_centavos = valorBase;
    if (dataRecolhimento) p.data_recolhimento = dataRecolhimento;
    if (justicaGratuita) p.justica_gratuita = "1";
    if (parteIsenta) p.parte_isenta = "1";
    if (naturezaIsenta) p.natureza_isenta = "1";
    return p;
  };

  const buildSections = (r: Resultado, d: NonNullable<typeof dadosCalculados>): ExportSection[] => [
    {
      heading: "Resumo",
      body: [
        `Tribunal: ${r.tribunal}`,
        `Ato: ${d.atoTitulo}`,
        `Data do ato: ${dataBR(d.dataAto)}`,
        `Data prevista do recolhimento: ${dataBR(d.dataRecolhimento)}`,
        r.valor_base ? `Base de cálculo: ${fmt(r.valor_base)}` : "",
        `Valor devido: ${fmt(r.valor_devido)}`,
        `Guia: ${r.tipo_guia}${r.codigo_receita ? `, código de receita ${r.codigo_receita}` : ""}`,
      ]
        .filter(Boolean)
        .join("\n"),
    },
    {
      heading: "Memória de cálculo",
      body: r.memoria
        .map(l => `${l.rotulo}: ${l.detalhe}${l.valor != null ? `, ${fmt(l.valor)}` : ""}`)
        .join("\n"),
    },
    {
      heading: "Componentes das custas",
      body: (r.componentes ?? [{ rotulo: "Taxa judiciária", valor: r.valor_devido, tipo_guia: r.tipo_guia, base_legal: r.base_legal }]).map(c => `${c.rotulo}: ${fmt(c.valor)}, guia ${c.tipo_guia}. Base legal: ${c.base_legal.join("; ")}`).join("\n") + `\nTotal: ${fmt(r.valor_devido)}`,
    },
    {
      heading: "Base legal oficial",
      body: [r.fonte_normativa ?? "", ...r.base_legal,
        r.unidade_fiscal.codigo === "BRL" ? "Valores expressos em reais." : `${r.unidade_fiscal.codigo} ${r.unidade_fiscal.ano}: ${fmt(r.unidade_fiscal.valor)}`,
        tribunalInfo?.ultimaConferencia ? `Última conferência: ${dataBR(tribunalInfo.ultimaConferencia)}` : "Última conferência jurídica: data não informada.",
        tribunalInfo?.tabelaOficialUrl ? `Tabela oficial: ${tribunalInfo.tabelaOficialUrl}` : "Link direto da tabela oficial: pendente de revisão jurídica.",
      ].filter(Boolean).join("\n"),
    },
    {
      heading: "Outras guias",
      body: r.aviso_outras_guias.join("\n"),
    },
    {
      heading: "Observações",
      body: `${r.aviso_emissao}\n${r.rodape_legal || RODAPE_PADRAO}`,
    },
  ];

  const exportar = (tipo: "pdf" | "docx") => {
    if (!result || !dadosCalculados) return;
    if (!isAuthenticated) {
      requireAccount(() => {}, "exportar a memória de cálculo");
      return;
    }
    const title = `Cálculo de Custas, ${result.tribunal}`;
    const filename = slugify(`custas-${result.tribunal}-${result.tipo_ato}-${dadosCalculados.dataAto}`);
    const sections = buildSections(result, dadosCalculados);
    const verificacao = {
      url: urlConferencia(window.location.pathname, dadosCalculados.params),
      geradoEm: new Date().toISOString(),
      fonte: result.fonte_normativa || `a tabela de custas do ${result.tribunal} usada na calculadora`,
    };
    if (tipo === "pdf") void exportToPDF(title, sections, `${filename}.pdf`, { verificacao });
    else void exportToDOCX(title, sections, `${filename}.docx`, { verificacao });
    registrarExportacaoCalculo();
    track("export_pdf", { calculadora: "custas", formato: tipo, logado: true });
  };

  const salvar = async () => {
    if (!result) return;
    setSalvando(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        requireAccount(() => {}, "salvar no seu histórico");
        return;
      }
      const { error } = await supabase.from("calculos").insert([
        {
          user_id: userId,
          tipo: "custas",
          titulo: `Custas ${result.tribunal}, ${atoInfo?.titulo ?? result.tipo_ato} (${dataBR(dataAto)})`,
          inputs: {
            tribunal: result.tribunal,
            tipo_ato: result.tipo_ato,
            valor_base: result.valor_base,
            data_ato: dataAto,
            data_recolhimento: recolhimentoEfetivo,
            qtd_autores: result.qtd_autores,
            justica_gratuita: justicaGratuita,
            parte_isenta: parteIsenta,
            natureza_isenta: naturezaIsenta,
          },
          resultado: JSON.parse(JSON.stringify(result)),
        },
      ]);
      if (error) throw error;
      toast({ title: "Cálculo salvo no seu histórico" });
    } catch (e) {
      toast({
        title: "Não foi possível salvar",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setSalvando(false);
    }
  };

  const copiar = (texto: string, titulo: string) => {
    navigator.clipboard.writeText(texto);
    toast({ title: titulo });
  };

  if (!tribunalInfo) return <p>Tribunal não disponível para cálculo.</p>;

  // ---------------------------------------------------------------- etapa 1
  if (etapa === 1) {
    return (
      <div className="space-y-5">
        <StepIndicator steps={PASSOS} current={1} ariaLabel="Etapas do cálculo" />
        <p className="text-reading text-navy/70">
          Selecione o ato processual no <strong>{tribunal}</strong>.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {ATOS.map(a => (
            <div
              key={a.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setAto(a.id);
                setEtapa(2);
              }}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setAto(a.id);
                  setEtapa(2);
                }
              }}
              className="h-full cursor-pointer transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <div className="flex h-full min-h-[92px] flex-col gap-1.5 p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  
                  <p className="text-reading font-medium">{a.titulo}</p>
                </div>
                <p className="text-note text-navy/60">{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-note text-navy/60">{RODAPE_PADRAO}</p>
      </div>
    );
  }

  // ---------------------------------------------------------------- etapa 2
  if (etapa === 2 && atoInfo) {
    return (
      <div className="space-y-5">
        <StepIndicator steps={PASSOS} current={2} ariaLabel="Etapas do cálculo" />

        <Button variant="ghost" size="sm" className="h-11 px-0" onClick={() => setEtapa(1)}>
          Trocar o ato
        </Button>

        <div className="space-y-1">
          <p className="font-medium">{atoInfo.titulo}</p>
          <p className="text-note text-navy/60">{atoInfo.desc}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {atoInfo.baseLabel && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="custas-base">{atoInfo.baseLabel}</Label>
                <button
                  type="button"
                  className="rounded-sm text-note text-navy underline hover:text-gold underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  onClick={() => setCorrecaoAberta(true)}
                >
                  atualizar este valor
                </button>
              </div>
              <CurrencyInput
                id="custas-base"
                placeholder="10.000,00"
                value={valorBase}
                onChange={setValorBase}
                onNegativeChange={setBaseNegativa}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="custas-data-ato">Data do ato</Label>
            <Input
              id="custas-data-ato"
              type="date"
              className="h-11"
              value={dataAto}
              onChange={e => setDataAto(e.target.value)}
            />
            <p className="text-note text-navy/60">
              Define a regra (alíquota) vigente na época do ato.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="custas-data-recolhimento">Data prevista do recolhimento</Label>
            <Input
              id="custas-data-recolhimento"
              type="date"
              className="h-11"
              value={recolhimentoEfetivo}
              onChange={e => setDataRecolhimento(e.target.value)}
            />
            <p className="text-note text-navy/60">
              {tribunalInfo?.criterioFiscalDescricao}
            </p>
          </div>

          {atoInfo.litisconsorcio && (
            <div className="space-y-2">
              <Label htmlFor="custas-autores">Número de autores</Label>
              <Input
                id="custas-autores"
                type="number"
                inputMode="numeric"
                className="h-11"
                min={1}
                value={qtdAutores}
                onChange={e => setQtdAutores(e.target.value)}
              />
              <p className="text-note text-navy/60">
                {tribunalInfo?.litisconsorcioDescricao}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-lg border p-4">
          <p className="text-reading font-medium">Isenções</p>
          <label className="flex items-start gap-3 py-1">
            <Checkbox checked={justicaGratuita} onCheckedChange={v => setJusticaGratuita(v === true)} />
            <span className="text-reading">
              Justiça gratuita
              <span className="block text-note text-navy/60">
                Benefício da justiça gratuita já deferido. Pedido ainda pendente de decisão não
                dispensa o recolhimento.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 py-1">
            <Checkbox checked={parteIsenta} onCheckedChange={v => setParteIsenta(v === true)} />
            <span className="text-reading">
              Parte isenta por qualidade
              <span className="block text-note text-navy/60">
                União, Estado, Município, suas autarquias e fundações e o Ministério Público.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 py-1">
            <Checkbox checked={naturezaIsenta} onCheckedChange={v => setNaturezaIsenta(v === true)} />
            <span className="text-reading">
              Feito isento pela natureza
              <span className="block text-note text-navy/60">
                Jurisdição de menores, acidentes do trabalho, alimentos até 2 salários mínimos e
                Juizados Especiais em 1ª instância.
              </span>
            </span>
          </label>
        </div>

        <Button onClick={calcular} disabled={loading} className="h-11 w-full sm:w-auto">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Calcular custas
        </Button>

        <Dialog open={correcaoAberta} onOpenChange={setCorrecaoAberta}>
          <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Atualizar o valor antes de calcular as custas</DialogTitle>
            </DialogHeader>
            <CorrecaoCalc
              usarValorLabel="Usar como base das custas"
              onUsarValor={v => {
                setValorBase(numberToCents(v));
                setCorrecaoAberta(false);
                toast({ title: "Valor atualizado aplicado como base de cálculo" });
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ---------------------------------------------------------------- etapa 3
  if (etapa === 3 && result) {
    return (
      <div className="space-y-5">
        <StepIndicator steps={PASSOS} current={3} ariaLabel="Etapas do cálculo" />

        <Button variant="ghost" size="sm" className="h-11 px-0" onClick={() => setEtapa(2)}>
          Ajustar dados
        </Button>

        {/* valor + ações */}
        <ResultCard
          label={`${(result.componentes?.length ?? 1) > 1 ? "Custas totais devidas" : "Taxa judiciária devida"}, ${result.tribunal}`}
          value={fmt(result.valor_devido)}
          meta={
            <>
              {atoInfo?.titulo ?? result.tipo_ato}, ato em {dataBR(dataAto)}, recolhimento previsto
              em {dataBR(recolhimentoEfetivo)}{result.unidade_fiscal.codigo !== "BRL" && <>, {result.unidade_fiscal.codigo} {result.unidade_fiscal.ano} = {fmt(result.unidade_fiscal.valor)}</>}
            </>
          }
          notes={
            <>
              {result.isento && result.motivo_isencao && (
                <p className="pt-2 text-base leading-relaxed text-foreground">{result.motivo_isencao}</p>
              )}
              {(result.componentes?.length ?? 1) === 1 && result.piso_aplicado && (
                <p className="pt-2 text-base leading-relaxed text-foreground">
                  Piso legal aplicado: o percentual resultaria em {fmt(result.valor_bruto)}.
                </p>
              )}
              {!isAuthenticated && (
                <p className="pt-2 text-base leading-relaxed text-navy/70">
                  O cálculo e a memória são livres, sem conta. Para exportar em PDF/Word ou
                  salvar no histórico, crie sua conta grátis.
                </p>
              )}
              {(result.componentes?.length ?? 1) === 1 && result.teto_aplicado && (
                <p className="pt-2 text-base leading-relaxed text-foreground">
                  Teto legal aplicado: o percentual resultaria em {fmt(result.valor_bruto)}.
                </p>
              )}
            </>
          }
          actions={
            <>
              <ProximosPassosTitulo className="sm:w-full" />
              <CalculoIAActions label="Usar na petição" payload={{ origem: 'calculadora de custas processuais', fatos: `Tribunal: ${result.tribunal}. Ato: ${result.tipo_ato}. Base: ${fmt(result.valor_base)}. Custas estimadas: ${fmt(result.valor_devido)}. Memória: ${result.memoria.map(l => `${l.rotulo}: ${l.detalhe}`).join('; ')}. Base legal: ${result.base_legal.join('; ')}. ${result.rodape_legal || RODAPE_PADRAO}`, pedidos: 'Considerar as custas calculadas como informação de preparo, não como valor da causa nem pagamento já realizado.' }} />
              <Button
                variant="outline"
                className="h-11 w-full sm:w-auto"
                onClick={() => exportar("pdf")}
              >
                Exportar PDF
              </Button>
              <Button
                variant="outline"
                className="h-11 w-full sm:w-auto"
                onClick={() => exportar("docx")}
              >
                Exportar Word
              </Button>
              <Button
                variant="outline"
                className="h-11 w-full sm:w-auto"
                onClick={salvar}
                disabled={salvando}
              >
                {salvando && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Salvar cálculo
              </Button>
            </>
          }
        />

        {dadosCalculados && (
          <ParagrafoInicial
            key={JSON.stringify(dadosCalculados.params) + result.valor_devido}
            calculadora="custas"
            memoria={buildSections(result, dadosCalculados)}
            exportOptions={{ verificacao: { url: urlConferencia(window.location.pathname, dadosCalculados.params), geradoEm: new Date().toISOString(), fonte: result.fonte_normativa || `a tabela de custas do ${result.tribunal} usada na calculadora` } }}
            gerarTexto={() => montarParagrafoCustas({
              tribunal: result.tribunal,
              ato: dadosCalculados.atoTitulo,
              dataAto: dadosCalculados.dataAto,
              dataRecolhimento: dadosCalculados.dataRecolhimento,
              valorBase: result.valor_base,
              valorDevido: result.valor_devido,
              componentes: result.componentes ?? [{ rotulo: "Taxa judiciária", valor: result.valor_devido, tipo_guia: result.tipo_guia, codigo_receita: result.codigo_receita }],
              isento: result.isento,
              motivoIsencao: result.motivo_isencao,
              fonte: [result.fonte_normativa, ...result.base_legal].filter((b): b is string => Boolean(b)).join("; "),
            })}
            descricao="O ato, as datas, os componentes e o total das custas em texto corrido. A memória e a base legal oficial seguem em anexo."
            nomeArquivo={`paragrafo-custas-${result.tribunal}-${dadosCalculados.dataAto}`}
          />
        )}

        <section aria-label="Componentes das custas" className="overflow-hidden rounded-lg border border-cream-dark bg-white">
          <h3 className="text-h3 px-4 py-3">Detalhamento das custas</h3>
          <table className="w-full table-fixed text-note">
            <caption className="sr-only">Componentes das custas</caption>
            <thead><tr className="border-y border-cream-dark"><th className="w-1/2 px-4 py-3 text-left font-medium">Componente e guia</th><th className="px-4 py-3 text-right font-medium">Valor</th></tr></thead>
            <tbody>{(result.componentes ?? [{ rotulo: "Taxa judiciária", valor: result.valor_devido, tipo_guia: result.tipo_guia }]).map(c => <tr key={c.rotulo} className="border-b border-cream-dark"><td className="break-words px-4 py-3">{c.rotulo}<span className="block text-navy/60">{c.tipo_guia}</span></td><td className="px-4 py-3 text-right tabular-nums">{fmt(c.valor)}</td></tr>)}</tbody>
            <tfoot><tr><th className="px-4 py-3 text-left font-medium">Total</th><td className="px-4 py-3 text-right tabular-nums">{fmt(result.valor_devido)}</td></tr></tfoot>
          </table>
        </section>

        {/* memória colapsada */}
        <Collapsible open={memoriaAberta} onOpenChange={setMemoriaAberta}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="h-11 px-0">
              <ChevronDown
                className={`mr-1.5 h-4 w-4 transition-transform ${memoriaAberta ? "rotate-180" : ""}`}
              />
              Memória de cálculo ({result.memoria.length} linhas)
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <MemoriaList items={result.memoria} />
          </CollapsibleContent>
        </Collapsible>

        {/* aviso de outras guias */}
        <div className="rounded-lg border border-cream-dark bg-white border-amber-500/40 bg-amber-500/5">
          <div className="space-y-2 p-5">
            <p className="flex items-center gap-2 text-reading font-medium">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Atenção, outras guias
            </p>
            <ul className="list-disc space-y-1 pl-5 text-reading text-navy/70">
              {result.aviso_outras_guias.map(a => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* emissão */}
        <div className="rounded-lg border border-cream-dark bg-white">
          <div className="space-y-4 p-5">
            {(result.componentes?.length ?? 1) > 1 ? <div className="space-y-3">
              {result.componentes!.map(c => <div key={c.componente} className="rounded-md border p-3 space-y-2">
                <p>{c.rotulo}: {fmt(c.valor)}</p><p className="text-note text-navy/60">Guia {c.tipo_guia}{c.codigo_receita ? `, código ${c.codigo_receita}` : ""}</p>
                {c.url_emissao && <a href={c.url_emissao} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Emitir guia de {c.rotulo}</a>}
              </div>)}
            </div> : <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border p-3">
                <p className="text-note text-navy/60">Valor a recolher</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{fmt(result.valor_devido)}</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Copiar valor"
                    className="h-11 w-11"
                    onClick={() => copiar(result.valor_devido.toFixed(2), "Valor copiado")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-note text-navy/60">Guia e código de receita</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">
                    {result.tipo_guia}
                    {result.codigo_receita ? `, ${result.codigo_receita}` : ""}
                  </p>
                  {result.codigo_receita && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Copiar código de receita"
                      className="h-11 w-11"
                      onClick={() => copiar(result.codigo_receita!, "Código de receita copiado")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>}

            {(result.componentes?.length ?? 1) === 1 && result.url_emissao && (
              <Button asChild className="h-11 w-full sm:w-auto">
                <a href={result.url_emissao} target="_blank" rel="noopener noreferrer">
                  Emitir a guia no portal do {result.tribunal}
                </a>
              </Button>
            )}

            <p className="text-note text-navy/60">{result.aviso_emissao}</p>
          </div>
        </div>

        {/* base legal */}
        <div className="space-y-2 text-note text-navy/60">
          <div>
            <h3 className="text-h3 text-foreground">Base legal oficial</h3>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              {[result.fonte_normativa, ...result.base_legal]
                .filter((b, i, arr): b is string => Boolean(b) && arr.indexOf(b) === i)
                .map(b => (
                  <li key={b}>{b}</li>
                ))}
            </ul>
          </div>
          {result.regra_aplicada.observacoes && <p>{result.regra_aplicada.observacoes}</p>}
          {result.unidade_fiscal.codigo !== "BRL" && <p>
            <strong className="text-foreground">Unidade fiscal:</strong>{" "}
            {result.unidade_fiscal.codigo} de {result.unidade_fiscal.ano} ={" "}
            {fmt(result.unidade_fiscal.valor)}, vigente desde{" "}
            {dataBR(result.unidade_fiscal.vigencia_inicio)}. Referência: {dataBR(result.unidade_fiscal.referencia)}.
          </p>}
          {result.unidade_fiscal.codigo === "BRL" && <p>Valores expressos em reais, sem unidade fiscal aplicável.</p>}
          <p>Última conferência jurídica: {tribunalInfo?.ultimaConferencia ? dataBR(tribunalInfo.ultimaConferencia) : "data não informada"}.</p>
          {tribunalInfo?.tabelaOficialUrl ? <a href={tribunalInfo.tabelaOficialUrl} target="_blank" rel="noopener noreferrer" className="block underline underline-offset-4">Tabela oficial do {result.tribunal}</a> : <p>Link direto da tabela oficial: pendente de revisão jurídica.</p>}
          <p className="text-foreground">{result.rodape_legal || RODAPE_PADRAO}</p>
        </div>
      </div>
    );
  }

  return null;
}
