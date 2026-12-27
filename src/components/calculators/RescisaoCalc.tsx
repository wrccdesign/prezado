import { registrarExportacaoCalculo } from "@/lib/registroUso";
import { calculatorSiteUrl, partnerCode } from "@/lib/calculatorEmbed";
import { ProximosPassosTitulo } from './shared/ProximosPassos';
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { CalendarIcon, AlertTriangle } from "lucide-react";
import { exportToPDF, urlConferencia, type ExportSection } from "@/lib/exportDocument";
import { track } from "@/lib/track";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGuestExportGate } from "@/components/calculators/shared/GuestExportGate";
import { CalculoIAActions } from "@/components/calculators/shared/CalculoIAActions";

function fmt(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

import { calcularRescisao, type ResultadoRescisao, type TipoDemissao } from "@/lib/rescisao";
import { calcularHorasExtras } from "@/lib/salarioHora";
import { ParagrafoInicial } from "./shared/ParagrafoInicial";
import { montarParagrafoRescisao } from "@/lib/paragrafosCalculadoras";

const TIPO_LABEL: Record<TipoDemissao, string> = {
  sem_justa_causa: "dispensa sem justa causa",
  com_justa_causa: "dispensa por justa causa",
  pedido_demissao: "pedido de demissão",
  acordo_mutuo: "acordo mútuo (art. 484-A da CLT)",
};


/** Normas que a tela da calculadora cita junto ao resultado. */
export const FONTE_RESCISAO = "Lei 12.506/2011 e arts. 484-A e 487, § 1º, da CLT";

const TIPOS: TipoDemissao[] = ["sem_justa_causa", "com_justa_causa", "pedido_demissao", "acordo_mutuo"];
const num = (v: string | null) => (v && /^\d+(\.\d+)?$/.test(v) ? v : "");
function isoParaData(v: string | null): Date | undefined {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined;
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function RescisaoCalc({ embedded = false, tipoInicial = "sem_justa_causa" }: { embedded?: boolean; tipoInicial?: TipoDemissao } = {}) {
  const { requireAccount } = useGuestExportGate("rescisao");
  const [sp] = useSearchParams();
  const [salario, setSalario] = useState(num(sp.get("salario")));
  const [admissao, setAdmissao] = useState<Date | undefined>(isoParaData(sp.get("admissao")));
  const [demissao, setDemissao] = useState<Date | undefined>(isoParaData(sp.get("demissao")));
  const [tipo, setTipo] = useState<TipoDemissao>(
    TIPOS.includes(sp.get("tipo") as TipoDemissao) ? (sp.get("tipo") as TipoDemissao) : tipoInicial,
  );
  const [possuiFgts, setPossuiFgts] = useState(!!num(sp.get("fgts")));
  const [saldoFgts, setSaldoFgts] = useState(num(sp.get("fgts")));
  const [horasExtras, setHorasExtras] = useState(num(sp.get("horas_extras")));
  const [heAberto, setHeAberto] = useState(false);
  const [heHoras, setHeHoras] = useState("");
  const [heAdicional, setHeAdicional] = useState("50");
  const [heData, setHeData] = useState("");
  const [heDivisor, setHeDivisor] = useState("");
  const [possuiComissoes, setPossuiComissoes] = useState(!!num(sp.get("comissoes")));
  const [comissoes, setComissoes] = useState(num(sp.get("comissoes")));
  const [periodosVencidos, setPeriodosVencidos] = useState(num(sp.get("ferias_vencidas")) || "0");
  const autoCalcFeito = useRef(false);
  const [resultParams, setResultParams] = useState<Record<string, string>>({});
  const [res, setRes] = useState<ResultadoRescisao | null>(null);

  const [dadosCalculados, setDadosCalculados] = useState<{ salario: string; admissao: Date; demissao: Date; tipo: TipoDemissao; params: Record<string, string> } | null>(null);

  const calcular = () => {
    const sal = parseFloat(salario) || 0;
    if (!sal || !admissao || !demissao) { toast.error("Preencha salário, data de admissão e demissão."); return; }
    if (demissao <= admissao) { toast.error("A data de demissão deve ser posterior à admissão."); return; }
    const he = parseFloat(horasExtras) || 0;
    const com = possuiComissoes ? (parseFloat(comissoes) || 0) : 0;
    const params = paramsCalculo();
    setDadosCalculados({ salario, admissao, demissao, tipo, params });
    setResultParams(params);
    setRes(calcularRescisao({
      remuneracao: sal + he + com,
      admissao, demissao, tipo,
      saldoFgts: possuiFgts && saldoFgts !== "" ? (parseFloat(saldoFgts) || 0) : null,
      periodosVencidosNaoGozados: parseInt(periodosVencidos, 10) || 0,
    }));
    track("calc_completed", { calculadora: "rescisao" });
  };

  // Link de conferência (PDF): calcula sozinho ao abrir já preenchido.
  useEffect(() => {
    if (autoCalcFeito.current) return;
    autoCalcFeito.current = true;
    if (sp.get("ref") === "pdf") track("verify_link_opened", { calculadora: "rescisao" });
    if (salario && admissao && demissao) calcular();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const iso = (d?: Date) => (d ? format(d, "yyyy-MM-dd") : "");
  const paramsCalculo = (): Record<string, string> => {
    const p: Record<string, string> = { salario, admissao: iso(admissao), demissao: iso(demissao), tipo };
    if (possuiFgts && saldoFgts) p.fgts = saldoFgts;
    if (horasExtras) p.horas_extras = horasExtras;
    if (possuiComissoes && comissoes) p.comissoes = comissoes;
    if (periodosVencidos && periodosVencidos !== "0") p.ferias_vencidas = periodosVencidos;
    return p;
  };

  // Apoio para a média de horas extras: só preenche o campo em reais, sem mudar as fórmulas da rescisão.
  const heDataEfetiva = heData || iso(demissao);
  let hePrevia: ReturnType<typeof calcularHorasExtras> | null = null;
  let heErro = "";
  if (heAberto && heHoras) {
    try {
      hePrevia = calcularHorasExtras({
        salario: parseFloat(salario) || 0,
        data: heDataEfetiva,
        horas: parseFloat(heHoras),
        adicional: parseFloat(heAdicional),
        divisorInformado: heDivisor ? parseFloat(heDivisor) : null,
      });
    } catch (e) {
      heErro = e instanceof Error ? e.message : "Confira os dados informados.";
    }
  }

  const verbas = res?.verbas ?? null;
  const total = res?.totalBruto ?? 0;

  const buildSections = (r: ResultadoRescisao, d: NonNullable<typeof dadosCalculados>): ExportSection[] => [
    {
      heading: "Dados informados",
      body: [
        `Admissão: ${format(d.admissao, "dd/MM/yyyy")}`,
        `Demissão: ${format(d.demissao, "dd/MM/yyyy")}`,
        `Tipo: ${TIPO_LABEL[d.tipo]}`,
      ].join("\n"),
    },
    { heading: "Verbas rescisórias", body: r.verbas.map((v) => `${v.label}: ${fmt(v.valor)}\n  ${v.formula}`).join("\n") },
    { heading: "Total bruto estimado", body: fmt(r.totalBruto) },
    { heading: "Depósitos na conta do FGTS", body: r.fgts.map((v) => `${v.label}: ${fmt(v.valor)}`).join("\n") },
    { heading: "Observação", body: "Valores brutos, sem desconto de INSS e IRRF. Cálculo estimado." },
  ];

  const gerarPDF = () => {
    if (!verbas || !res || !dadosCalculados) return;
    const sections = buildSections(res, dadosCalculados);
    void exportToPDF("Memória de cálculo, rescisão trabalhista", sections, "rescisao-trabalhista-honorifico.pdf", {
      verificacao: {
        url: urlConferencia(window.location.pathname, dadosCalculados.params),
        geradoEm: new Date().toISOString(),
        fonte: FONTE_RESCISAO,
      },
    });
    registrarExportacaoCalculo();
    track("export_pdf", { calculadora: "rescisao", formato: "pdf", logado: true });
    toast.success("PDF gerado com sucesso!");
  };

  const tipoLabels: Record<TipoDemissao, string> = {
    sem_justa_causa: "Sem justa causa", com_justa_causa: "Com justa causa",
    pedido_demissao: "Pedido de demissão", acordo_mutuo: "Acordo mútuo (art. 484-A CLT)",
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="rescisao-salario">Salário bruto mensal (R$)</Label><Input id="rescisao-salario" className="h-11" type="number" inputMode="decimal" placeholder="5000" value={salario} onChange={e => setSalario(e.target.value)} /></div>
        <div className="space-y-2">
          <Label htmlFor="rescisao-tipo">Tipo de demissão</Label>
          <Select value={tipo} onValueChange={(v) => setTipo(v as TipoDemissao)}>
            <SelectTrigger id="rescisao-tipo"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(tipoLabels).map(([k, v]) => (<SelectItem key={k} value={k}>{v}</SelectItem>))}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="rescisao-admissao">Data de admissão</Label>
          <Input id="rescisao-admissao" className="h-11" type="date" min="1970-01-01" max={format(new Date(), "yyyy-MM-dd")} value={admissao ? format(admissao, "yyyy-MM-dd") : ""} onChange={e => setAdmissao(e.target.value ? new Date(`${e.target.value}T12:00:00`) : undefined)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="rescisao-demissao">Data de saída</Label>
          <Input id="rescisao-demissao" className="h-11" type="date" min="1970-01-01" value={demissao ? format(demissao, "yyyy-MM-dd") : ""} onChange={e => setDemissao(e.target.value ? new Date(`${e.target.value}T12:00:00`) : undefined)} />
        </div>
        <div className="space-y-2"><Label htmlFor="rescisao-horas-extras">Média de horas extras mensais (R$)</Label><Input id="rescisao-horas-extras" className="h-11" type="number" inputMode="decimal" placeholder="0" value={horasExtras} onChange={e => setHorasExtras(e.target.value)} />
          <button type="button" aria-expanded={heAberto} aria-controls="rescisao-he-apoio" className="text-note text-navy underline underline-offset-4" onClick={() => setHeAberto(v => !v)}>{heAberto ? "Fechar o cálculo por número de horas" : "Calcular a média pelo número de horas"}</button>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-3"><Switch id="rescisao-comissoes" checked={possuiComissoes} onCheckedChange={setPossuiComissoes} /><Label htmlFor="rescisao-comissoes">Possui comissões?</Label></div>
          {possuiComissoes && (<div className="space-y-2"><Label htmlFor="rescisao-comissoes-valor">Média mensal de comissões (R$)</Label><Input id="rescisao-comissoes-valor" className="h-11" type="number" inputMode="decimal" placeholder="0" value={comissoes} onChange={e => setComissoes(e.target.value)} /></div>)}
        </div>
        {heAberto && (
          <div id="rescisao-he-apoio" className="space-y-4 rounded-lg border border-cream-dark bg-white p-4 sm:col-span-2">
            <p className="text-note text-navy/70">
              O divisor do salário-hora segue a data em que as horas foram trabalhadas: 220 até 15/12/2026, 210 de 16/12/2026 a 15/12/2027 e 200 a partir de 16/12/2027 (Emenda Constitucional 141/2026, art. 6º, e Decreto 13.173/2026, art. 5º).
            </p>
            <div className="grid items-end gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="rescisao-he-data">Data das horas trabalhadas</Label><Input id="rescisao-he-data" className="h-11" type="date" min="1970-01-01" value={heDataEfetiva} onChange={e => setHeData(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="rescisao-he-horas">Horas extras no mês</Label><Input id="rescisao-he-horas" className="h-11" type="number" inputMode="decimal" min={0} placeholder="20" value={heHoras} onChange={e => setHeHoras(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="rescisao-he-adicional">Adicional de hora extra (%)</Label><Input id="rescisao-he-adicional" className="h-11" type="number" inputMode="decimal" min={50} value={heAdicional} onChange={e => setHeAdicional(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="rescisao-he-divisor">Divisor menor previsto em norma coletiva ou contrato (opcional)</Label><Input id="rescisao-he-divisor" className="h-11" type="number" inputMode="numeric" min={1} placeholder="Ex.: 180" value={heDivisor} onChange={e => setHeDivisor(e.target.value)} /></div>
            </div>
            {heErro && <p className="text-note text-destructive" role="alert">{heErro}</p>}
            {hePrevia && (
              <div className="space-y-3" aria-live="polite">
                <p className="text-navy tabular">
                  Divisor {hePrevia.divisor}{hePrevia.divisorInformadoAplicado ? `, informado e mais favorável que o divisor ${hePrevia.etapa.divisor} da regra geral` : ` (limite de ${hePrevia.etapa.horasSemanais} horas semanais)`}. Salário-hora {fmt(hePrevia.salarioHora)}, hora extra {fmt(hePrevia.valorHoraExtra)}, total do mês {fmt(hePrevia.total)}.
                </p>
                {hePrevia.divisorInformadoIgnorado && (
                  <p className="text-note text-navy/70">O divisor informado é maior que o da regra geral. Prevalece o divisor {hePrevia.etapa.divisor}, mais favorável ao empregado.</p>
                )}
                <Button type="button" variant="outline" onClick={() => { setHorasExtras(hePrevia!.total.toFixed(2)); setHeAberto(false); }}>Usar este valor como média</Button>
              </div>
            )}
            <p className="text-note text-navy/60">
              Se a média reúne meses anteriores e posteriores a 16/12/2026, calcule cada período com o seu divisor e informe a média final no campo acima. Turnos de revezamento, escala 12x36 e outras jornadas especiais seguem regra própria.
            </p>
          </div>
        )}
        <div className="space-y-2"><Label htmlFor="rescisao-ferias-vencidas">Períodos de férias vencidas não gozadas</Label><Input id="rescisao-ferias-vencidas" className="h-11" type="number" inputMode="numeric" min={0} max={5} value={periodosVencidos} onChange={e => setPeriodosVencidos(e.target.value)} /></div>
        <div className="space-y-4 sm:col-span-2">
          <div className="flex items-center gap-3"><Switch id="rescisao-fgts" checked={possuiFgts} onCheckedChange={setPossuiFgts} /><Label htmlFor="rescisao-fgts">Possui saldo de FGTS?</Label></div>
          {possuiFgts && (<div className="space-y-2 max-w-xs"><Label htmlFor="rescisao-fgts-saldo">Saldo estimado do FGTS (R$)</Label><Input id="rescisao-fgts-saldo" className="h-11" type="number" inputMode="decimal" placeholder="15000" value={saldoFgts} onChange={e => setSaldoFgts(e.target.value)} /></div>)}
        </div>
      </div>

      <Button onClick={calcular} className="h-11 w-full sm:w-auto">Calcular rescisão</Button>

      {verbas && (
        <div className="space-y-4">
          <div className="rounded-lg border border-cream-dark bg-white">
            <div className="p-5">
              <Table>
                <TableHeader><TableRow><TableHead>Verba</TableHead><TableHead className="text-right">Valor</TableHead></TableRow></TableHeader>
                <TableBody>
                  {verbas.map((v) => (<TableRow key={v.label}><TableCell><div>{v.label}</div><div className="text-note text-navy/60">{v.formula}</div></TableCell><TableCell className="text-right font-medium tabular align-top">{fmt(v.valor)}</TableCell></TableRow>))}
                  <TableRow className="border-t-2"><TableCell className="text-base ">Total bruto estimado</TableCell><TableCell className="text-right text-base text-navy tabular">{fmt(total)}</TableCell></TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
          <div className="rounded-lg border border-cream-dark bg-white">
            <div className="p-5 space-y-2">
              <h3 className="text-h3 text-navy">Depósitos na conta do FGTS</h3>
              <p className="text-note text-navy/60">Não entram no total acima: são depositados na conta vinculada do trabalhador.</p>
              <Table>
                <TableBody>
                  {res!.fgts.map((v) => (<TableRow key={v.label}><TableCell><div>{v.label}</div><div className="text-note text-navy/60">{v.formula}</div></TableCell><TableCell className="text-right font-medium tabular align-top">{fmt(v.valor)}</TableCell></TableRow>))}
                </TableBody>
              </Table>
              {res!.saldoFgtsEstimado && (<p className="text-note text-navy/70">Saldo do FGTS estimado pelos meses trabalhados. Informe o saldo real do extrato para um valor mais preciso.</p>)}
            </div>
          </div>
          <p className="text-note text-navy/60">Valores brutos, sem desconto de INSS e IRRF. Aviso prévio projetado até {format(res!.dataProjetada, "dd/MM/yyyy")} (art. 487, § 1º, da CLT).</p>
          {embedded ? <a href={calculatorSiteUrl('rescisao', resultParams, partnerCode(sp.get('parceiro')))} target="_blank" rel="noopener noreferrer" className="inline-block text-note underline underline-offset-4" onClick={() => track('embed_result_opened', { calculadora: 'rescisao' })}>Abrir este resultado no Honorífico para exportar ou usar IA</a> : <div className="space-y-3"><ProximosPassosTitulo /><div className="flex flex-col sm:flex-row gap-3 items-start">
            <Button onClick={() => requireAccount(gerarPDF, "baixar o relatório em PDF")} variant="outline" className="gap-2">Gerar Relatório PDF</Button>
            <CalculoIAActions
              size="default"
              label={`Gerar petição com estas verbas (${fmt(total)})`}
              payload={{
                valor: total,
                tipoAcao: "Reclamação trabalhista",
                varaJuizo: "Trabalho",
                origem: "calculadora de rescisão trabalhista",
                fatos: [
                  `Contrato de trabalho de ${dadosCalculados?.admissao ? format(dadosCalculados.admissao, "dd/MM/yyyy") : ""} a ${dadosCalculados?.demissao ? format(dadosCalculados.demissao, "dd/MM/yyyy") : ""}.`,
                  `Modalidade de rescisão: ${TIPO_LABEL[dadosCalculados!.tipo]}.`,
                  `Salário informado: ${fmt(parseFloat(dadosCalculados!.salario) || 0)}.`,
                  `Verbas apuradas: ${verbas.map(v => `${v.label} ${fmt(v.valor)}`).join(", ")}.`,
                ].join(" "),
                pedidos: `Pagamento das verbas rescisórias no total estimado de ${fmt(total)}, conforme demonstrativo em anexo: ${verbas
                  .map(v => `${v.label} ${fmt(v.valor)}`)
                  .join(", ")}.`,
              }}
            />
          </div></div>}
          {!embedded && res && dadosCalculados && (
            <ParagrafoInicial
              key={JSON.stringify(dadosCalculados.params) + res.totalBruto}
              calculadora="rescisao"
              memoria={buildSections(res, dadosCalculados)}
              exportOptions={{ verificacao: { url: urlConferencia(window.location.pathname, dadosCalculados.params), geradoEm: new Date().toISOString(), fonte: FONTE_RESCISAO } }}
              gerarTexto={() => montarParagrafoRescisao({
                tipo: TIPO_LABEL[dadosCalculados.tipo],
                admissao: iso(dadosCalculados.admissao),
                demissao: iso(dadosCalculados.demissao),
                resultado: res,
                fonte: FONTE_RESCISAO,
              })}
              descricao="As verbas, as datas e o total bruto do cálculo em texto corrido. As fórmulas e a base legal seguem em anexo."
              nomeArquivo={`paragrafo-rescisao-${iso(dadosCalculados.admissao)}-${iso(dadosCalculados.demissao)}`}
            />
          )}
          <div className="flex items-start gap-2 rounded-md border border-yellow-500/30 bg-yellow-50  p-3 text-sm text-yellow-800 ">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" /><span>Cálculo estimado. Consulte um advogado trabalhista para valores exatos.</span>
          </div>
        </div>
      )}
    </div>
  );
}
