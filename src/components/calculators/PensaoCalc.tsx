import { registrarExportacaoCalculo } from "@/lib/registroUso";
import { useEffect, useRef, useState } from "react";
import { ProximosPassosTitulo } from './shared/ProximosPassos';
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { exportToPDF, urlConferencia, type ExportSection } from "@/lib/exportDocument";
import { track } from "@/lib/track";
import { useGuestExportGate } from "@/components/calculators/shared/GuestExportGate";
import { CalculoIAActions } from "@/components/calculators/shared/CalculoIAActions";
import { ParagrafoInicial } from "./shared/ParagrafoInicial";
import { montarParagrafoPensao } from "@/lib/paragrafosCalculadoras";

function pct(v: number) {
  return `${v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

function fmt(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Norma que a tela cita junto ao resultado. */
export const FONTE_PENSAO = "art. 1.694 do Código Civil (binômio necessidade × possibilidade)";

type Moradia = "nao" | "sim" | "parcial";
type Padrao = "baixa" | "medio" | "alto";

interface Resultado {
  minimo: number;
  sugerido: number;
  maximo: number;
  porFilhoMin: number;
  porFilhoSug: number;
  porFilhoMax: number;
  percentualMin: number;
  percentualSug: number;
  percentualMax: number;
}

export function PensaoCalc({ filhosInicial = "1" }: { filhosInicial?: string } = {}) {
  const { requireAccount } = useGuestExportGate("pensao");
  const [sp] = useSearchParams();
  const numP = (v: string | null) => (v && /^\d+(\.\d+)?$/.test(v) ? v : "");
  const [renda, setRenda] = useState(numP(sp.get("renda")));
  const [filhos, setFilhos] = useState(numP(sp.get("filhos")) || filhosInicial);
  const [moradia, setMoradia] = useState<Moradia>(
    (["nao", "sim", "parcial"] as string[]).includes(sp.get("moradia") ?? "") ? (sp.get("moradia") as Moradia) : "nao",
  );
  const [outrasObrigacoes, setOutrasObrigacoes] = useState(sp.get("outras") === "1");
  const [padrao, setPadrao] = useState<Padrao>(
    (["baixa", "medio", "alto"] as string[]).includes(sp.get("padrao") ?? "") ? (sp.get("padrao") as Padrao) : "medio",
  );
  const autoCalcFeito = useRef(false);
  const [result, setResult] = useState<Resultado | null>(null);
  const [erros, setErros] = useState<Record<string, string>>({});

  const [dadosCalculados, setDadosCalculados] = useState<{ renda: string; filhos: string; moradia: Moradia; outrasObrigacoes: boolean; padrao: Padrao; params: Record<string, string> } | null>(null);

  const calcular = () => {
    const r = parseFloat(renda);
    const f = parseInt(filhos, 10);
    const e: Record<string, string> = {};
    if (!renda || Number.isNaN(r) || r <= 0) e.renda = "Informe a renda líquida, maior que zero.";
    if (!filhos || Number.isNaN(f) || f < 1) e.filhos = "Informe ao menos 1 filho.";
    setErros(e);
    if (Object.keys(e).length) { setResult(null); return; }

    let baseMin: number, baseSug: number, baseMax: number;
    if (f === 1) { baseMin = 0.15; baseSug = 0.20; baseMax = 0.25; }
    else if (f === 2) { baseMin = 0.25; baseSug = 0.30; baseMax = 0.35; }
    else if (f === 3) { baseMin = 0.30; baseSug = 0.35; baseMax = 0.40; }
    else { baseMin = 0.33; baseSug = 0.40; baseMax = 0.50; }

    if (padrao === "baixa") { baseMin *= 0.90; baseSug *= 0.90; baseMax *= 0.95; }
    else if (padrao === "alto") { baseMin *= 1.05; baseSug *= 1.10; baseMax *= 1.10; }

    if (moradia === "sim") { baseMin *= 0.60; baseSug *= 0.60; baseMax *= 0.65; }
    else if (moradia === "parcial") { baseMin *= 0.75; baseSug *= 0.75; baseMax *= 0.80; }

    if (outrasObrigacoes) { baseMin *= 0.85; baseSug *= 0.88; baseMax *= 0.90; }

    baseMax = Math.min(baseMax, 0.50);
    baseSug = Math.min(baseSug, baseMax);
    baseMin = Math.min(baseMin, baseSug);

    const minimo = r * baseMin;
    const sugerido = r * baseSug;
    const maximo = r * baseMax;

    const params: Record<string, string> = { renda, filhos, moradia, padrao };
    if (outrasObrigacoes) params.outras = "1";
    setDadosCalculados({ renda, filhos, moradia, outrasObrigacoes, padrao, params });
    setResult({
      minimo, sugerido, maximo,
      porFilhoMin: minimo / f, porFilhoSug: sugerido / f, porFilhoMax: maximo / f,
      percentualMin: baseMin * 100, percentualSug: baseSug * 100, percentualMax: baseMax * 100,
    });
    track("calc_completed", { calculadora: "pensao" });
  };

  useEffect(() => {
    if (autoCalcFeito.current) return;
    autoCalcFeito.current = true;
    if (sp.get("ref") === "pdf") track("verify_link_opened", { calculadora: "pensao" });
    if (renda) calcular();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildSections = (r: Resultado, d: NonNullable<typeof dadosCalculados>): ExportSection[] => [
    {
      heading: "Dados informados",
      body: [
        `Renda líquida: ${fmt(parseFloat(d.renda) || 0)}`,
        `Nº de filhos: ${parseInt(d.filhos) || 1}`,
        `Filhos moram com alimentante: ${d.moradia === "nao" ? "Não" : d.moradia === "sim" ? "Sim" : "Parcialmente"}`,
        `Outras obrigações alimentares: ${d.outrasObrigacoes ? "Sim" : "Não"}`,
        `Padrão de vida: ${d.padrao === "baixa" ? "Baixa renda" : d.padrao === "medio" ? "Médio" : "Alto padrão"}`,
      ].join("\n"),
    },
    {
      heading: "Faixa de valores",
      body: [
        `Valor mínimo: ${fmt(r.minimo)} (${pct(r.percentualMin)} da renda)`,
        `Valor sugerido: ${fmt(r.sugerido)} (${pct(r.percentualSug)} da renda)`,
        `Valor máximo: ${fmt(r.maximo)} (${pct(r.percentualMax)} da renda)`,
        `Por filho (sugerido): ${fmt(r.porFilhoSug)}`,
      ].join("\n"),
    },
    {
      heading: "Base legal",
      body: "Art. 1.694 CC: a pensão deve atender às necessidades do alimentando, na proporção das possibilidades do alimentante.\nEste é um valor de referência. O juiz decidirá com base nas necessidades e possibilidades das partes.",
    },
  ];

  const gerarPDF = () => {
    if (!result || !dadosCalculados) return;
    void exportToPDF("Memória de cálculo, pensão alimentícia", buildSections(result, dadosCalculados), "pensao-alimenticia-honorifico.pdf", {
      verificacao: {
        url: urlConferencia(window.location.pathname, dadosCalculados.params),
        geradoEm: new Date().toISOString(),
        fonte: FONTE_PENSAO,
      },
    });
    registrarExportacaoCalculo();
    track("export_pdf", { calculadora: "pensao", formato: "pdf", logado: true });
    toast.success("PDF gerado com sucesso!");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pensao-renda">Renda líquida do alimentante (R$)</Label>
          <Input id="pensao-renda" aria-invalid={!!erros.renda} className="h-11" type="number" inputMode="decimal" placeholder="5000" value={renda} onChange={e => setRenda(e.target.value)} />
          {erros.renda && <p className="text-note text-destructive">{erros.renda}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="pensao-filhos">Número de filhos</Label>
          <Input id="pensao-filhos" aria-invalid={!!erros.filhos} className="h-11" type="number" inputMode="numeric" min={1} placeholder="1" value={filhos} onChange={e => setFilhos(e.target.value)} />
          {erros.filhos && <p className="text-note text-destructive">{erros.filhos}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="pensao-moradia">Os filhos moram com o alimentante?</Label>
          <Select value={moradia} onValueChange={(v) => setMoradia(v as Moradia)}>
            <SelectTrigger id="pensao-moradia"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="nao">Não</SelectItem>
              <SelectItem value="sim">Sim</SelectItem>
              <SelectItem value="parcial">Parcialmente (guarda compartilhada)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pensao-padrao">Padrão de vida da família</Label>
          <Select value={padrao} onValueChange={(v) => setPadrao(v as Padrao)}>
            <SelectTrigger id="pensao-padrao"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="baixa">Baixa renda</SelectItem>
              <SelectItem value="medio">Médio</SelectItem>
              <SelectItem value="alto">Alto padrão</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Switch checked={outrasObrigacoes} onCheckedChange={setOutrasObrigacoes} id="obrigacoes" />
        <Label htmlFor="obrigacoes">Alimentante tem outras obrigações alimentares?</Label>
      </div>

      <Button onClick={calcular} className="h-11 w-full sm:w-auto">Calcular pensão</Button>

      {result && (
        <div className="space-y-4">
          <div className="rounded-lg border border-cream-dark bg-white">
            <div className="p-5 text-center space-y-1">
              <p className="text-reading text-navy/70">Valor Sugerido</p>
              <p className="text-3xl text-navy tabular">{fmt(result.sugerido)}</p>
              <p className="text-note text-navy/70">({pct(result.percentualSug)} da renda)</p>
            </div>
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">% da Renda</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow><TableCell>Faixa Mínima</TableCell><TableCell className="text-right">{fmt(result.minimo)}</TableCell><TableCell className="text-right">{pct(result.percentualMin)}</TableCell></TableRow>
                <TableRow className="border-t border-navy/20"><TableCell>Valor Sugerido</TableCell><TableCell className="text-right">{fmt(result.sugerido)}</TableCell><TableCell className="text-right">{pct(result.percentualSug)}</TableCell></TableRow>
                <TableRow><TableCell>Faixa Máxima</TableCell><TableCell className="text-right">{fmt(result.maximo)}</TableCell><TableCell className="text-right">{pct(result.percentualMax)}</TableCell></TableRow>
                <TableRow><TableCell>Valor por Filho (sugerido)</TableCell><TableCell className="text-right">{fmt(result.porFilhoSug)}</TableCell><TableCell className="text-right"></TableCell></TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="rounded-lg border border-cream-dark bg-white bg-muted/50">
            <div className="p-5 text-reading text-navy/70 space-y-2">
              <p className="font-medium text-foreground">Como o juiz calcula a pensão?</p>
              <p>O valor da pensão alimentícia é definido pelo juiz com base no <strong>binômio necessidade × possibilidade</strong> (art. 1.694 do Código Civil).</p>
              <p>Não há percentual fixado em lei. As faixas desta calculadora são uma referência de partida, aplicadas sobre a renda total para todos os filhos, e o juiz decide caso a caso.</p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-md border border-yellow-500/30 bg-yellow-500/10 p-4">
            <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-600 mt-0.5" />
            <p className="text-reading text-yellow-800 ">Este é um valor de referência. O juiz decidirá com base nas necessidades e possibilidades das partes.</p>
          </div>

          <ProximosPassosTitulo />
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={() => requireAccount(gerarPDF, "baixar o relatório em PDF")} className="h-11 w-full sm:w-auto">
              Gerar Relatório PDF
            </Button>
            <CalculoIAActions
              size="default"
              label={`Gerar ação de alimentos com este cálculo (${fmt(result.sugerido)})`}
              payload={{
                valor: result.sugerido,
                tipoAcao: "Ação de alimentos",
                varaJuizo: "Família",
                origem: "calculadora de pensão alimentícia",
                fatos: [
                  `Renda líquida informada do alimentante: ${fmt(parseFloat(dadosCalculados!.renda) || 0)}.`,
                  `Número de filhos: ${Math.max(1, parseInt(dadosCalculados!.filhos) || 1)}.`,
                  `Faixa de referência: de ${fmt(result.minimo)} (${pct(result.percentualMin)}) a ${fmt(result.maximo)} (${pct(result.percentualMax)}) da renda.`,
                  `Valor sugerido: ${fmt(result.sugerido)}, equivalente a ${pct(result.percentualSug)} da renda.`,
                ].join(" "),
                pedidos: `Fixação de alimentos no valor mensal de ${fmt(result.sugerido)}, equivalente a ${pct(result.percentualSug)} da renda líquida do alimentante, conforme demonstrativo em anexo.`,
              }}
            />
          </div>
          {dadosCalculados && (
            <ParagrafoInicial
              key={JSON.stringify(dadosCalculados.params) + result.sugerido}
              calculadora="pensao"
              memoria={buildSections(result, dadosCalculados)}
              exportOptions={{ verificacao: { url: urlConferencia(window.location.pathname, dadosCalculados.params), geradoEm: new Date().toISOString(), fonte: FONTE_PENSAO } }}
              gerarTexto={() => montarParagrafoPensao({
                renda: parseFloat(dadosCalculados.renda) || 0,
                filhos: parseInt(dadosCalculados.filhos) || 1,
                resultado: result,
                fonte: FONTE_PENSAO,
              })}
              descricao="A renda, a faixa de referência e o valor sugerido em texto corrido. Os percentuais e a base legal seguem em anexo."
              nomeArquivo={`paragrafo-pensao-${dadosCalculados.renda}-${dadosCalculados.filhos}`}
            />
          )}
        </div>
      )}
    </div>
  );
}
