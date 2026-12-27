import { registrarExportacaoCalculo } from "@/lib/registroUso";
import { CalculoIAActions, ExplicarCalculoButton } from './shared/CalculoIAActions';
import { ProximosPassos } from './shared/ProximosPassos';
import { useGuestExportGate } from './shared/GuestExportGate';
import { exportToPDF } from '@/lib/exportDocument';
import { memoriaPrazoSections, type PrazoEntradas } from '@/lib/memoriaPrazoDatas';
import { ParagrafoInicial } from './shared/ParagrafoInicial';
import { montarParagrafoPrazo } from '@/lib/paragrafosCalculadoras';
import { PRAZOS_TIPO } from '@/lib/prazosTipo';
import { Link } from "react-router-dom";
import { track } from "@/lib/track";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { readFunctionError } from "@/lib/usageLimit";
import { notifyUsageConsumed } from "@/hooks/useUsage";


const UFS = ["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"];

const VARAS = [ "Cível", "Consumidor", "Trabalho", "Federal", "Família", "Juizado Especial Cível", "Juizado Especial Federal", "Criminal", "Execução Fiscal", "Fazenda Pública", "Registros Públicos", "Outro",
];

interface Municipio {
  id: number;
  nome: string;
}

interface Tribunal {
  tribunal: string;
  nome_completo: string;
}

interface DiaExcluido { data: string; motivo: string; }

interface Resultado {
  data_referencia: string;
  tipo_data: string;
  data_publicacao: string;
  data_inicio_contagem: string;
  data_vencimento: string;
  dias_restantes: number;
  materia: string;
  contagem: string;
  dias_excluidos: DiaExcluido[];
  cobertura?: { estadual: boolean; municipal: boolean; forense: boolean };
  base_legal: string[];
}

const RECURSOS_COM_PREPARO = ["apelacao", "agravo", "recurso_ordinario", "apelacao_penal"];

function gerarICS(dataVencimento: string, dataPublicacao: string, tipoPrazo: string, uf: string): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  const toICSDate = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const venc = parseISO(dataVencimento);
  const now = new Date();
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}T${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return [ "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Honorífico//Prazo Processual//PT", "BEGIN:VEVENT",
    `DTSTART;VALUE=DATE:${toICSDate(venc)}`,
    `DTEND;VALUE=DATE:${toICSDate(new Date(venc.getTime() + 86400000))}`,
    `DTSTAMP:${stamp}`, `UID:honorifico-prazo-${stamp}@honorifico.com.br`,
    `SUMMARY:Vencimento: ${tipoPrazo} (${uf})`,
    `DESCRIPTION:Prazo calculado pelo Honorífico.\\nPublicação: ${dataPublicacao}\\nVencimento: ${dataVencimento}\\n\\nSempre confirme no sistema do tribunal.`, "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Prazo processual vence amanhã!", "END:VALARM", "BEGIN:VALARM", "TRIGGER:-P3D", "ACTION:DISPLAY", "DESCRIPTION:Prazo processual vence em 3 dias!", "END:VALARM", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function PrazoCalc({ tipoPrazoInicial = "contestacao" }: { tipoPrazoInicial?: string } = {}) {
  const preset = PRAZOS_TIPO.find(p => p.id === tipoPrazoInicial) ?? PRAZOS_TIPO[0];
  const [dataReferencia, setDataReferencia] = useState("");
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [processoEletronico, setProcessoEletronico] = useState(preset.termo !== "evento");
  const [tipoPrazo, setTipoPrazo] = useState(preset.id);
  const [diasPersonalizado, setDiasPersonalizado] = useState("");
  const [materia, setMateria] = useState<string>(preset.materia);
  const [contagem, setContagem] = useState(preset.materia === "penal" ? "corridos" : "uteis");
  const [uf, setUf] = useState("SP");
  const [codigoIbge, setCodigoIbge] = useState<string>("");
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [carregandoMunicipios, setCarregandoMunicipios] = useState(false);
  const [tribunal, setTribunal] = useState<string>("");
  const [tribunais, setTribunais] = useState<Tribunal[]>([]);
  const [vara, setVara] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Resultado | null>(null);
  // Entradas do último cálculo concluído: o PDF não acompanha o formulário editado depois.
  const [resultInputs, setResultInputs] = useState<PrazoEntradas | null>(null);
  const { requireAccount } = useGuestExportGate('prazo');
  // Rótulo do resultado segue as entradas do cálculo concluído, não o formulário editado depois.
  const rotuloComeco = resultInputs?.processo === "dia do começo do prazo informado" ? "Dia do começo" : "Publicação";
  const [detalhesAberto, setDetalhesAberto] = useState(false);

  const tipoData = processoEletronico ? "disponibilizacao" : "publicacao";

  const prazoSelecionado = PRAZOS_TIPO.find(p => p.id === tipoPrazo);
  const diasPrazo = tipoPrazo === "personalizado" ? (parseInt(diasPersonalizado) || 0) : (prazoSelecionado?.dias || 0);

  useEffect(() => {
    async function carregarTribunais() {
      // Junta os tribunais conhecidos com aqueles que já possuem suspensões
      // forenses cadastradas na tabela `feriados` (inclui a Justiça Federal).
      const [{ data: config }, { data: forenses }] = await Promise.all([
        supabase.rpc("list_tribunais"),
        supabase.from("feriados").select("tribunal").eq("tipo", "forense"),
      ]);


      const nomes = new Map<string, string>();
      for (const t of config ?? []) nomes.set(t.tribunal, t.nome_completo);

      const comSuspensao = new Set(
        (forenses ?? []).map(f => f.tribunal).filter((t): t is string => !!t),
      );

      const lista: Tribunal[] = [];
      for (const codigo of comSuspensao) {
        lista.push({
          tribunal: codigo,
          nome_completo: `${nomes.get(codigo) ?? codigo}, suspensões cadastradas`,
        });
      }
      for (const [codigo, nome] of nomes) {
        if (!comSuspensao.has(codigo)) lista.push({ tribunal: codigo, nome_completo: nome });
      }
      setTribunais(lista);
    }
    carregarTribunais();
  }, []);


  useEffect(() => {
    async function carregarMunicipios() {
      if (!uf) {
        setMunicipios([]);
        setCodigoIbge("");
        return;
      }
      setCarregandoMunicipios(true);
      try {
        const res = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setMunicipios(data.map((m: any) => ({ id: m.id, nome: m.nome })));
        }
      } catch {
        toast({ title: "Não foi possível carregar municípios", description: "Verifique a conexão ou tente outro estado.", variant: "destructive" });
        setMunicipios([]);
      } finally {
        setCarregandoMunicipios(false);
      }
    }
    carregarMunicipios();
  }, [uf]);

  const onTipoPrazoChange = (id: string) => {
    const anterior = PRAZOS_TIPO.find(x => x.id === tipoPrazo);
    setTipoPrazo(id);
    const p = PRAZOS_TIPO.find(x => x.id === id);
    // Atos contados de um evento dos autos (CPC, art. 231) não partem da disponibilização no DJe.
    if (p?.termo === "evento") setProcessoEletronico(false);
    else if (anterior?.termo === "evento") setProcessoEletronico(true);
    if (p && id !== "personalizado") {
      setMateria(p.materia);
      setContagem(p.materia === "penal" ? "corridos" : "uteis");
    }
  };

  const calcular = async () => {
    if (!dataReferencia || !diasPrazo) {
      setErroForm(!dataReferencia ? "Informe a data de referência." : "Informe o prazo em dias.");
      return;
    }
    setErroForm(null);
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("calcular-prazo", {
        body: {
          data_referencia: dataReferencia,
          tipo_data: tipoData,
          materia,
          dias: diasPrazo,
          contagem,
          uf,
          codigo_ibge: codigoIbge && codigoIbge !== "__todos__" ? codigoIbge : null,
          tribunal: tribunal && tribunal !== "__nenhum__" ? tribunal : null,
        },
      });

      if (error) {
        const info = await readFunctionError(error, "Falha ao calcular o prazo");
        toast({
          title: info.burstLimited ? "Muitas requisições" : info.limitReached ? "Limite mensal atingido" : "Erro no cálculo",
          description: info.message,
          variant: "destructive",
        });
        return;
      }
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      setResult(data as Resultado);
      const tribunalEscolhido = tribunal && tribunal !== "__nenhum__" ? tribunais.find(x => x.tribunal === tribunal) : undefined;
      setResultInputs({
        tipoPrazo: prazoSelecionado?.label || "Prazo personalizado",
        dias: diasPrazo,
        processo: processoEletronico ? "eletrônico" : prazoSelecionado?.termo === "evento" ? "dia do começo do prazo informado" : "físico",
        uf,
        municipio: codigoIbge && codigoIbge !== "__todos__" ? (municipios.find(m => String(m.id) === codigoIbge)?.nome || codigoIbge) : undefined,
        tribunal: tribunalEscolhido ? `${tribunalEscolhido.tribunal}, ${tribunalEscolhido.nome_completo}` : (tribunal && tribunal !== "__nenhum__" ? tribunal : undefined),
      });
      track("calc_completed", { calculadora: "prazo" });
      notifyUsageConsumed();

    } catch (e) {
      const msg = e instanceof Error ? e.message : "Falha ao calcular o prazo";
      toast({ title: "Erro no cálculo", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const baixarICS = () => {
    if (!result) return;
    const prazoLabel = prazoSelecionado?.label || "Prazo personalizado";
    const ics = gerarICS(result.data_vencimento, result.data_publicacao, prazoLabel, uf);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prazo-${result.data_vencimento}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const baixarPDF = async () => {
    if (!result || !resultInputs) return;
    try {
      await exportToPDF("Memória de contagem de prazo processual", memoriaPrazoSections(resultInputs, result), `prazo-${result.data_vencimento}.pdf`);
      registrarExportacaoCalculo();
      track("export_pdf", { calculadora: "prazo", formato: "pdf", logado: true });
    } catch {
      toast({ title: "Não foi possível gerar o documento", description: "Tente novamente.", variant: "destructive" });
    }
  };

  const dr = result?.dias_restantes ?? 0;
  const corPrazo = result
    ? dr <= 3
      ? "text-destructive"
      : dr <= 7
        ? "text-yellow-600 "
        : "text-green-600 "
    : "";
  const bgPrazo = result
    ? dr <= 3
      ? "border-destructive/30 bg-destructive/5"
      : dr <= 7
        ? "border-yellow-500/30 bg-yellow-50 "
        : "border-green-500/30 bg-green-50 "
    : "";

  const tribunalLabel = useMemo(() => {
    if (!tribunal || tribunal === "__nenhum__") return "";
    const t = tribunais.find(x => x.tribunal === tribunal);
    return t ? `${t.tribunal}, ${t.nome_completo}` : tribunal;
  }, [tribunal, tribunais]);


  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="prazo-data-de-referencia">Data de referência</Label>
          <Input id="prazo-data-de-referencia" className="h-11" type="date" value={dataReferencia} onChange={e => setDataReferencia(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazo-processo">Processo</Label>
          <Select value={processoEletronico ? "eletronico" : "fisico"} onValueChange={v => setProcessoEletronico(v === "eletronico")}>
            <SelectTrigger id="prazo-processo"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="eletronico">Eletrônico (disponibilização no DJe)</SelectItem>
              <SelectItem value="fisico">Físico (publicação/intimação)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazo-tipo-de-prazo">Tipo de prazo</Label>
          <Select value={tipoPrazo} onValueChange={onTipoPrazoChange}>
            <SelectTrigger id="prazo-tipo-de-prazo"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PRAZOS_TIPO.map(p => (
                <SelectItem key={p.id} value={p.id}>
                  {p.label}{p.dias > 0 ? ` (${p.dias} dias)` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {tipoPrazo === "personalizado" && (
          <div className="space-y-2">
            <Label htmlFor="prazo-prazo-em-dias">Prazo em dias</Label>
            <Input id="prazo-prazo-em-dias" className="h-11" type="number" inputMode="numeric" min={1} placeholder="Ex: 10" value={diasPersonalizado} onChange={e => setDiasPersonalizado(e.target.value)} />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="prazo-materia">Matéria</Label>
          <Select value={materia} onValueChange={v => { setMateria(v); setContagem(v === "penal" ? "corridos" : "uteis"); }}>
            <SelectTrigger id="prazo-materia"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="civel">Cível (CPC, art. 219)</SelectItem>
              <SelectItem value="trabalhista">Trabalhista (CLT, art. 775)</SelectItem>
              <SelectItem value="penal">Penal (CPP, art. 798)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazo-contagem">Contagem</Label>
          <Select value={contagem} onValueChange={setContagem}>
            <SelectTrigger id="prazo-contagem"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="uteis">Dias úteis</SelectItem>
              <SelectItem value="corridos">Dias corridos</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazo-estado">Estado</Label>
          <Select value={uf} onValueChange={setUf}>
            <SelectTrigger id="prazo-estado"><SelectValue /></SelectTrigger>
            <SelectContent>
              {UFS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazo-municipio-feriados-locais">Município (feriados locais)</Label>
          <Select value={codigoIbge || "__todos__"} onValueChange={setCodigoIbge} disabled={carregandoMunicipios || municipios.length === 0}>
            <SelectTrigger id="prazo-municipio-feriados-locais">
              <SelectValue placeholder={carregandoMunicipios ? "Carregando..." : "Selecione o município"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__todos__">Todos os municípios do estado</SelectItem>
              {municipios.map(m => <SelectItem key={m.id} value={String(m.id)}>{m.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazo-tribunal-suspensoes-forenses">Tribunal (suspensões forenses)</Label>
          <Select value={tribunal || "__nenhum__"} onValueChange={setTribunal}>
            <SelectTrigger id="prazo-tribunal-suspensoes-forenses">
              <SelectValue placeholder="Selecione o tribunal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__nenhum__">Nenhum tribunal específico</SelectItem>
              {tribunais.map(t => <SelectItem key={t.tribunal} value={t.tribunal}>{t.tribunal}, {t.nome_completo}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="prazo-vara-unidade-judiciaria">Vara / Unidade judiciária</Label>
          <Select value={vara || "__nao__"} onValueChange={setVara}>
            <SelectTrigger id="prazo-vara-unidade-judiciaria"><SelectValue placeholder="Selecione a vara" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__nao__">Não especificar</SelectItem>
              {VARAS.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

      </div>

      {prazoSelecionado?.nota && <p className="max-w-[60ch] text-note text-navy/70">{prazoSelecionado.nota}</p>}
      {erroForm && <p role="alert" className="text-note text-destructive">{erroForm}</p>}
      <Button onClick={calcular} className="h-11 w-full sm:w-auto" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Calcular Prazo
      </Button>

      {result && (
        <div className="space-y-4">
          <div className={"rounded-lg border border-cream-dark bg-white " + bgPrazo}>
            <div className="p-5 space-y-3">
              <p className="text-reading text-navy/70">Data de vencimento do prazo:</p>
              <p className={cn("text-2xl", corPrazo)}>
                {format(parseISO(result.data_vencimento), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </p>
              <div className={cn("text-reading font-medium", corPrazo)}>
                {result.dias_restantes < 0
                  ? `Prazo vencido há ${Math.abs(result.dias_restantes)} dia(s)`
                  : result.dias_restantes === 0
                    ? "O prazo vence HOJE"
                    : `Faltam ${result.dias_restantes} dia(s) corridos para o vencimento`}
              </div>
              <div className="grid gap-1 text-note text-navy/60 sm:grid-cols-3 pt-2">
                <span>{rotuloComeco}: {format(parseISO(result.data_publicacao), "dd/MM/yyyy")}</span>
                <span>Início da contagem: {format(parseISO(result.data_inicio_contagem), "dd/MM/yyyy")}</span>
                <span>Contagem: {result.contagem === "uteis" ? "dias úteis" : "dias corridos"}</span>
              </div>
              {(codigoIbge && codigoIbge !== "__todos__") || (tribunal && tribunal !== "__nenhum__") ? (
                <div className="text-note text-navy/60 pt-1">
                  {codigoIbge && codigoIbge !== "__todos__" && `Município: ${municipios.find(m => String(m.id) === codigoIbge)?.nome || codigoIbge}`}
                  {codigoIbge && codigoIbge !== "__todos__" && tribunal && tribunal !== "__nenhum__" && ", "}
                  {tribunal && tribunal !== "__nenhum__" && `Tribunal: ${tribunalLabel}`}
                </div>
              ) : null}

              {result.cobertura && (
                <div className="grid gap-1 pt-1 text-note text-navy/60">
                  {result.cobertura.forense === false && (
                    <span>
                      Sem calendário de suspensão forense cadastrado para {tribunalLabel}. A conta usou
                      feriados nacionais, estaduais, municipais e o recesso do art. 220 do CPC.
                    </span>
                  )}
                  {result.cobertura.estadual === false && (
                    <span>Sem feriado estadual cadastrado para {uf}.</span>
                  )}
                  {result.cobertura.municipal === false && (
                    <span>
                      Sem feriado municipal cadastrado para{" "}
                      {municipios.find(m => String(m.id) === codigoIbge)?.nome || codigoIbge}.
                    </span>
                  )}
                  {codigoIbge && codigoIbge !== "__todos__" && (
                    <span>
                      Feriados municipais vêm de base aberta e podem estar incompletos. Confira o
                      calendário oficial do município.
                    </span>
                  )}
                </div>
              )}

              <ProximosPassos>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => requireAccount(() => void baixarPDF(), "baixar a memória em PDF")}>
                  Baixar PDF
                </Button>
                <Button variant="outline" size="sm" onClick={baixarICS}>
                  Adicionar ao calendário (.ics)
                </Button>
              </div>
              <CalculoIAActions label="Usar na petição" payload={{ origem: 'calculadora de prazo processual', fatos: `Referência: ${result.data_referencia}. ${rotuloComeco}: ${result.data_publicacao}. Início: ${result.data_inicio_contagem}. Vencimento: ${result.data_vencimento}. Matéria: ${result.materia}. Contagem: ${result.contagem}. Dias excluídos: ${result.dias_excluidos.map(d => `${d.data}: ${d.motivo}`).join('; ')}. Base legal: ${result.base_legal.join('; ')}. Confira o calendário oficial do tribunal e a regra aplicável ao ato.` }} />
              </ProximosPassos>
              {RECURSOS_COM_PREPARO.includes(tipoPrazo) && (
                <p className="pt-2 text-note text-navy/60">
                  Recurso sujeito a preparo: o comprovante deve acompanhar a petição.{" "}
                  <Link to="/calculadoras/custas-tjsp" className="text-navy underline hover:text-gold underline-offset-2">
                    Calcular as custas do TJSP
                  </Link>
                </p>
              )}
            </div>
          </div>

          {resultInputs && (
            <ParagrafoInicial
              key={`${result.data_vencimento}-${resultInputs.tipoPrazo}-${resultInputs.dias}`}
              calculadora="prazo"
              titulo="Parágrafo sobre o prazo"
              tituloDocumento="Parágrafo sobre o prazo e memória de contagem"
              aviso="Revise antes de usar. O texto descreve a contagem e suas fontes; não certifica tempestividade nem substitui a conferência no tribunal."
              memoria={memoriaPrazoSections(resultInputs, result)}
              gerarTexto={() => montarParagrafoPrazo({ entradas: resultInputs, resultado: result })}
              descricao="A contagem, o vencimento e os dias não computados em texto corrido. A memória e a base legal seguem em anexo."
              nomeArquivo={`paragrafo-prazo-${result.data_vencimento}`}
            />
          )}

          {result.dias_excluidos.length > 0 && (
            <Collapsible open={detalhesAberto} onOpenChange={setDetalhesAberto}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="px-0">
                  <ChevronDown className={`mr-1.5 h-4 w-4 transition-transform ${detalhesAberto ? "rotate-180" : ""}`} />
                  Dias não computados ({result.dias_excluidos.length})
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-3">
                <div className="max-h-80 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Motivo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.dias_excluidos.map(d => (
                        <TableRow key={d.data}>
                          <TableCell className="font-medium">{format(parseISO(d.data), "dd/MM/yyyy")}</TableCell>
                          <TableCell className="text-reading text-navy/70">{d.motivo}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}

          <div className="rounded-lg border border-cream-dark bg-white border-muted">
            <div className="p-5 space-y-1 text-note text-navy/60">
              <p className="text-foreground font-medium">Base legal</p>
              {result.base_legal.map(b => <p key={b}>{b}</p>)}
              <p className="pt-2">
                Cálculo com feriados nacionais, estaduais, municipais (quando informado) e suspensões
                forenses do tribunal (quando informado). Sempre confirme no sistema do tribunal.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
