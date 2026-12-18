import { registrarExportacaoCalculo } from "@/lib/registroUso";
import { useEffect, useRef, useState } from 'react';
import { ProximosPassosTitulo } from './shared/ProximosPassos';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { calcularExperiencia, type EntradaExperiencia, type CenarioExperiencia } from '@/lib/rescisaoExperiencia';
import { exportToPDF, exportToDOCX, urlConferencia, type ExportSection } from '@/lib/exportDocument';
import { useGuestExportGate } from './shared/GuestExportGate';
import { CalculoIAActions } from './shared/CalculoIAActions';
import { toast } from 'sonner';
import { track } from '@/lib/track';
const fmt = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const CENARIOS = { termino_normal: 'Término normal no prazo', empregador: 'Demissão antecipada pelo empregador, sem justa causa', empregado: 'Pedido de demissão antecipado pelo empregado' };
const FONTE = 'CLT, arts. 445, 477, § 5º, 479, 480 e 481; Lei 8.036/1990, arts. 15, 18 e 20, IX; Decreto 99.684/1990, art. 14';
export function RescisaoExperienciaCalc() {
  const [sp] = useSearchParams();
  const { requireAccount } = useGuestExportGate('rescisao');
  const [campos, setCampos] = useState(() => ({ salario: sp.get('salario') || '', inicio: sp.get('inicio') || '', fimPrevisto: sp.get('fimPrevisto') || '', desligamento: sp.get('desligamento') || '', prejuizo: sp.get('prejuizo') || '', baseFgts: sp.get('baseFgts') || '' }));
  const [cenario, setCenario] = useState<CenarioExperiencia>(sp.get('cenario') in CENARIOS ? sp.get('cenario') as CenarioExperiencia : 'termino_normal');
  const [clausula, setClausula] = useState(sp.get('clausula') === '1');
  const [erro, setErro] = useState('');
  const [calculado, setCalculado] = useState<{ entrada: EntradaExperiencia; resultado: ReturnType<typeof calcularExperiencia>; params: Record<string, string> } | null>(null);
  const auto = useRef(false);
  function calcular() {
    try {
      const entrada: EntradaExperiencia = { remuneracao: Number(campos.salario), inicio: campos.inicio, fimPrevisto: campos.fimPrevisto, desligamento: campos.desligamento, cenario, clausula, prejuizo: Number(campos.prejuizo), baseFgts: campos.baseFgts === '' ? null : Number(campos.baseFgts) };
      const resultado = calcularExperiencia(entrada);
      setCalculado({ entrada, resultado, params: { ...campos, cenario, clausula: clausula ? '1' : '0' } });
      setErro(''); track('calc_completed', { calculadora: 'rescisao_experiencia' });
    } catch (e) { setErro((e as Error).message); setCalculado(null); }
  }
  useEffect(() => {
    if (auto.current) return;
    auto.current = true;
    if (campos.salario && campos.inicio && campos.fimPrevisto && campos.desligamento) calcular();
    // A conferência reabre os parâmetros capturados no resultado, uma única vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const r = calculado?.resultado;
  const alterado = calculado && JSON.stringify(calculado.params) !== JSON.stringify({ ...campos, cenario, clausula: clausula ? '1' : '0' });
  const sections = (): ExportSection[] => [
    { heading: 'Dados informados', body: [`Remuneração mensal: ${fmt(calculado!.entrada.remuneracao)}`, `Início: ${calculado!.entrada.inicio}`, `Fim previsto: ${calculado!.entrada.fimPrevisto}`, `Desligamento: ${calculado!.entrada.desligamento}`, `Motivo: ${CENARIOS[calculado!.entrada.cenario]}`, `Cláusula assecuratória: ${calculado!.entrada.clausula ? 'sim' : 'não'}`, `Prejuízo comprovado informado: ${fmt(calculado!.entrada.prejuizo)}`].join('\n') },
    { heading: 'Verbas rescisórias', body: r!.verbas.map(v => `${v.label}: ${fmt(v.valor)}\n${v.formula}`).join('\n') },
    { heading: 'Total bruto estimado', body: fmt(r!.totalBruto) },
    { heading: 'FGTS, fora do total de verbas', body: `Depósitos ${r!.estimado ? 'estimados' : 'informados'}: ${fmt(r!.depositos)}\nMulta: ${fmt(r!.multa)}\nSaque por este motivo: ${r!.saque ? 'previsto em lei, sujeito à modalidade de saque e condições da conta' : 'não autorizado'} ` },
    { heading: 'Fontes e limites', body: `${FONTE}. Salário mensal constante e FGTS de 8%. Valores brutos, sem INSS e IRRF, sem atualização dos depósitos, convenções coletivas ou estabilidades. Na cláusula acionada pelo empregado, considera aviso não cumprido nem dispensado.` },
  ];
  async function exportar(tipo: 'pdf' | 'docx') {
    try {
      const options = { verificacao: { url: urlConferencia(window.location.pathname, calculado!.params), geradoEm: new Date().toISOString(), fonte: FONTE } };
      if (tipo === 'pdf') await exportToPDF('Memória de cálculo, contrato de experiência', sections(), 'contrato-experiencia.pdf', options);
      else await exportToDOCX('Memória de cálculo, contrato de experiência', sections(), 'contrato-experiencia.docx', options);
      registrarExportacaoCalculo();
    } catch { toast.error('Não foi possível gerar o documento. Tente novamente.'); }
  }
  function campo(chave: keyof typeof campos, label: string, type = 'date', optional = false) {
    return <div className="min-w-0 space-y-2"><Label htmlFor={`exp-${chave}`}>{label}</Label><Input id={`exp-${chave}`} type={type} className="h-11 min-w-0" min={type === 'number' ? 0 : undefined} step={type === 'number' ? '0.01' : undefined} value={campos[chave]} onChange={e => setCampos(v => ({ ...v, [chave]: e.target.value }))} required={!optional} /></div>;
  }
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2">
      {campo('salario', 'Remuneração mensal (R$)', 'number')}
      {campo('inicio', 'Data de início do contrato')}
      {campo('fimPrevisto', 'Data final prevista, incluindo prorrogação')}
      {campo('desligamento', 'Data efetiva do desligamento')}
      <div className="space-y-2 sm:col-span-2"><Label htmlFor="exp-cenario">Motivo do encerramento</Label><select id="exp-cenario" className="min-h-11 w-full rounded border border-input bg-background px-3 py-2 text-sm" value={cenario} onChange={e => setCenario(e.target.value as CenarioExperiencia)}>{Object.entries(CENARIOS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <label className="flex items-start gap-3 text-sm sm:col-span-2"><input type="checkbox" checked={clausula} onChange={e => setClausula(e.target.checked)} className="mt-1" />Contrato possui cláusula assecuratória de rescisão antecipada (art. 481 da CLT, Súmula 163 do TST)</label>
      {cenario === 'empregado' && !clausula && campo('prejuizo', 'Prejuízo comprovado pelo empregador (R$)', 'number', true)}
      {campo('baseFgts', 'Base total de depósitos do FGTS deste vínculo (R$), opcional', 'number', true)}
    </div>
    <p className="text-note text-navy/70">Até 90 dias no total e uma única prorrogação. O campo de FGTS deve incluir todos os depósitos devidos no vínculo, inclusive sobre as verbas rescisórias, sem a multa. Em branco, estimamos com salário constante e alíquota de 8%.</p>
    {cenario === 'empregado' && <p className="text-note text-navy/70">{clausula ? 'Com cláusula acionada, esta estimativa considera aviso de 30 dias não cumprido nem dispensado. Não aplica o art. 480.' : 'O prejuízo precisa ser comprovado. Campo vazio ou zero não gera desconto. O resultado não comprova dívida do empregado.'}</p>}
    {erro && <p role="alert" className="text-destructive">{erro}</p>}
    <Button onClick={calcular} className="h-11 w-full sm:w-auto">Calcular contrato de experiência</Button>
    {r && <div className="space-y-5" aria-label="Resultado do contrato de experiência">
      {alterado && <p role="status" className="text-note text-navy/70">Os campos mudaram. Recalcule para atualizar o resultado. Os documentos mantêm os dados do último cálculo.</p>}
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-cream-dark"><th className="py-3 text-left font-medium">Verba</th><th className="py-3 text-right font-medium">Valor</th></tr></thead><tbody>{r.verbas.map(v => <tr key={v.label} className="border-b border-cream-dark"><td className="py-3 pr-3">{v.label}<p className="mt-1 text-note text-navy/60">{v.formula}</p></td><td className="py-3 text-right align-top tabular-nums whitespace-nowrap">{fmt(v.valor)}</td></tr>)}<tr><td className="py-4 font-medium">Total bruto estimado</td><td className="py-4 text-right tabular-nums whitespace-nowrap">{fmt(r.totalBruto)}</td></tr></tbody></table></div>
      <section className="border-t border-cream-dark pt-5"><h3 className="text-h3">FGTS, separado das verbas rescisórias</h3><p className="mt-3">Depósitos {r.estimado ? 'estimados' : 'informados'}: <span className="tabular-nums">{fmt(r.depositos)}</span></p><p>Multa de 40% do FGTS: <span className="tabular-nums">{fmt(r.multa)}</span></p><p className="mt-2 text-note text-navy/70">{r.saque ? 'Saque previsto para este motivo. A disponibilidade depende da modalidade de saque, bloqueios e condições da conta.' : 'Este pedido de demissão não autoriza saque do FGTS.'} Não somamos FGTS e multa ao total acima.</p></section>
      <p className="text-note text-navy/70">{r.diasRestantes} dias restantes. {r.diasAviso ? 'Aviso indenizado de 30 dias com projeção sobre 13º e férias.' : 'Sem aviso prévio indenizado ou projeção.'} Valores brutos, sem INSS e IRRF. Não abrange estabilidades, regras especiais de FGTS ou convenções coletivas.</p>
      <ProximosPassosTitulo />
      <div className="flex flex-wrap gap-3"><Button variant="outline" onClick={() => requireAccount(() => void exportar('pdf'), 'baixar o relatório em PDF')}>Baixar PDF</Button><Button variant="outline" onClick={() => requireAccount(() => void exportar('docx'), 'baixar o relatório em Word')}>Baixar Word</Button><CalculoIAActions label="Usar na petição" payload={{ valor: r.totalBruto, tipoAcao: 'Reclamação trabalhista', varaJuizo: 'Trabalho', origem: 'calculadora de contrato de experiência', fatos: `Contrato de ${calculado!.entrada.inicio} até ${calculado!.entrada.fimPrevisto}, desligamento em ${calculado!.entrada.desligamento}. ${CENARIOS[calculado!.entrada.cenario]}. Cláusula assecuratória: ${calculado!.entrada.clausula ? 'sim' : 'não'}. Remuneração ${fmt(calculado!.entrada.remuneracao)}.`, pedidos: sections().map(s => `${s.heading}: ${s.body}`).join('\n') }} /></div>
      <p className="text-note text-navy/60">{FONTE}.</p>
    </div>}
  </div>;
}
