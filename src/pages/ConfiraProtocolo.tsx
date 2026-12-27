import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { readFunctionError } from '@/lib/usageLimit';
import { linkArtigoPlanalto } from '@/lib/linkPlanalto';
import { CORRECAO_BASE_PATH } from '@/seo/correcaoIndices';
import { dataBRdeISO, LIMITE_PRAZO, type PrazoResultadoMemoria } from '@/lib/memoriaPrazoDatas';
import { conferirLei, conferirValor, extrairItens, fontePlanalto, LEI_MENSAGENS, MAX_MINUTA, MINUTA_EXEMPLO, type ItemNumerico, type Sinal } from '@/lib/conferenciaProtocolo';
import type { ArtigoNormativo, NormaCodigo } from '../../supabase/functions/_shared/normative';
import { useSubscription } from '@/hooks/useSubscription';
import { podeUsarRecursoPago } from '@/lib/planoRecursos';
import { contarSinais, montarRelatorioConfira, SINAL_ROTULO, type ItemRelatorio } from '@/lib/relatorioConfira';
import { exportToDOCX, exportToPDF } from '@/lib/exportDocument';
import { RecursoProfissionalAviso } from '@/components/RecursoProfissionalAviso';
import { track } from '@/lib/track';

const dinheiro = (n: number) => n.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
const painel = 'rounded-lg border border-cream-dark bg-white p-5 sm:p-6';
function SinalItem({ sinal, texto }: { sinal: Sinal; texto?: string }) {
  return <span className="inline-flex items-center gap-2 text-sm font-medium">
    <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${sinal === 'localizado' ? 'bg-success' : sinal === 'atencao' ? 'bg-warning' : 'bg-muted-foreground'}`} />
    {texto ?? (sinal === 'localizado' ? 'Localizado' : sinal === 'atencao' ? 'Atenção' : 'Não localizado')}
  </span>;
}
function Escolha({ id, label, value, onChange, opcoes }: { id:string; label:string; value:string; onChange:(v:string)=>void; opcoes: [string,string][] }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label><Select value={value} onValueChange={onChange}>
    <SelectTrigger id={id}><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>
      {opcoes.map(([v,t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
    </SelectContent></Select></div>;
}
// Visitante sem conta: os cálculos usam o limite de visitante das calculadoras e as leis vêm da consulta pública.
async function chamar(nome:string, body:unknown, token?:string) {
  const { data, error } = await supabase.functions.invoke(nome, token ? { body, headers:{ Authorization:`Bearer ${token}` } } : { body });
  if (error) throw new Error((await readFunctionError(error, 'Não foi possível concluir a consulta. Nenhum item foi declarado conferido.')).message);
  if (data?.error) throw new Error(data.error);
  return data;
}
const consultarLei = (body:unknown, token?:string) => chamar(token ? 'normative-search' : 'legislacao-publica', body, token);
const chaveArtigo = (a:ArtigoNormativo) => `${a.norma_codigo}-${a.secao}-${a.numero}`;
interface MemoriaValor {
  total:number; fonte:string; ultima_sincronizacao:string|null; base_legal:string[]; avisos?:string[];
  meses_faltantes:{mes_ref:string;indice:string}[];
  memoria:{mes_ref:string;indice_utilizado:string;variacao_percentual:number;saldo_corrigido:number;juros_do_mes:number}[];
}
function ConferenciaNumerica({ item, tipo, onResultado }: { item:ItemNumerico; tipo:'prazo'|'valor'; onResultado:(chave:string, dado:ItemRelatorio|null)=>void }) {
  const { session, user } = useAuth();
  const [aberto, setAberto] = useState(false);
  const [inicio, setInicio] = useState(''); const [fim, setFim] = useState('');
  const [principal, setPrincipal] = useState(''); const [indice, setIndice] = useState(''); const [juros, setJuros] = useState('');
  const [materia, setMateria] = useState(''); const [tipoData, setTipoData] = useState('');
  const [uf, setUf] = useState(''); const [tribunal, setTribunal] = useState(''); const [ibge, setIbge] = useState('');
  const [vencimento, setVencimento] = useState('');
  const [formErro, setFormErro] = useState('');
  const prefixo = `${tipo}-${item.chave.replace(/[^\w]/g, '')}`;
  const entradas = {inicio, fim, principal, indice, juros, materia, tipoData, uf, tribunal, ibge, vencimento};
  const calculo = useMutation({
    mutationFn: async (e:typeof entradas) => {
      if (tipo === 'prazo') {
        const resultado = await chamar('calcular-prazo', {data_referencia:e.inicio, tipo_data:e.tipoData, dias:item.valor,
          materia:e.materia, contagem:e.materia === 'penal' ? 'corridos' : 'uteis', uf:e.uf, tribunal:e.tribunal || null, codigo_ibge:e.ibge || null }, session?.access_token) as PrazoResultadoMemoria;
        if (!resultado.data_vencimento || !Array.isArray(resultado.base_legal) || !Array.isArray(resultado.dias_excluidos)) throw new Error('A memória do prazo não pôde ser obtida.');
        return {prazo:resultado, valor:null as MemoriaValor|null, entradas:e};
      }
      const resultado = await chamar('calcular-atualizacao', {valor:Number(e.principal), data_inicial:e.inicio, data_final:e.fim,
        indice:e.indice, pro_rata:true, regime_juros:e.juros, tipo_juros:'simples', multa_percentual:0, honorarios_percentual:0 }, session?.access_token) as MemoriaValor;
      if (!Number.isFinite(resultado.total) || !Array.isArray(resultado.memoria) || !Array.isArray(resultado.meses_faltantes)) throw new Error('A memória e os índices não puderam ser obtidos.');
      return {prazo:null as PrazoResultadoMemoria|null, valor:resultado, entradas:e};
    },
  });
  const atual = calculo.data && JSON.stringify(calculo.data.entradas) === JSON.stringify(entradas);
  const r = atual ? calculo.data : undefined;
  const regraNorma: NormaCodigo | undefined = r?.prazo ? r.entradas.materia === 'civel' ? 'cpc' : r.entradas.materia === 'trabalhista' ? 'clt' : 'cpp' : undefined;
  const fontes = useQuery({ queryKey:['fonte-prazo-protocolo', user?.id, regraNorma], enabled:!!regraNorma, retry:false,
    queryFn:async () => {
      const data = await consultarLei({consulta:regraNorma === 'cpc' ? 'art. 219 art. 220 art. 224' : regraNorma === 'clt' ? 'art. 775' : 'art. 798', norma:regraNorma}, session?.access_token);
      if (!Array.isArray(data?.artigos)) throw new Error('Consulta à regra indisponível.');
      const numeros = regraNorma === 'cpc' ? ['219','220','224'] : regraNorma === 'clt' ? ['775'] : ['798'];
      return (data.artigos as ArtigoNormativo[]).filter(a => a.norma_codigo === regraNorma && a.secao === 'principal' && numeros.includes(a.numero) && fontePlanalto(a.fonte_url));
    },
  });
  const sinal = r?.valor ? conferirValor(item.valor, r.valor.total,
    r.valor.meses_faltantes.length + (!r.valor.fonte || !r.valor.memoria.length ? 1 : 0)) : 'atencao';
  // O relatório recebe só o que foi recalculado nesta versão das entradas.
  useEffect(() => {
    if (r?.prazo) onResultado(item.chave, { rotulo:item.texto, sinal:'atencao',
      detalhe:`Vencimento calculado: ${dataBRdeISO(r.prazo.data_vencimento)}, com referência em ${dataBRdeISO(r.prazo.data_referencia)} e início da contagem em ${dataBRdeISO(r.prazo.data_inicio_contagem)}.${r.entradas.vencimento ? r.entradas.vencimento === r.prazo.data_vencimento ? ' O vencimento informado coincide com esta contagem.' : ' O vencimento informado diverge desta contagem.' : ''} A duração foi usada como entrada, não validada como prazo legal. ${r.prazo.base_legal.join(' ')}`,
      fonte: fontes.data?.length ? fontes.data.map(a=>`${a.norma_codigo.toUpperCase()}, art. ${a.numero}: ${a.fonte_url}`).join(' | ') : undefined });
    else if (r?.valor) onResultado(item.chave, { rotulo:item.texto, sinal,
      detalhe:`Total calculado: ${dinheiro(r.valor.total)}. Valor na peça: ${dinheiro(item.valor)}. ${sinal === 'localizado' ? 'Coincidência numérica com as entradas informadas, não valida o título nem a escolha do índice.' : sinal === 'nao_localizado' ? 'Índice não localizado para parte do período.' : 'Os valores divergem.'} Última sincronização dos índices: ${r.valor.ultima_sincronizacao || 'não informada'}.`,
      fonte: r.valor.fonte || undefined });
    else onResultado(item.chave, null);
  }, [r, sinal, fontes.data, item, onResultado]);
  function calcular(e:React.FormEvent) {
    e.preventDefault();
    if (!inicio || (tipo === 'prazo' && (!materia || !tipoData || !uf)) || (tipo === 'valor' && (!fim || fim <= inicio || !(Number(principal)>0) || !indice || !juros))) {
      setFormErro('Preencha as entradas. No valor, a data final deve ser posterior à inicial e o principal deve ser positivo.'); return;
    }
    setFormErro(''); calculo.mutate({...entradas});
  }
  return <article className="border-t border-cream-dark py-5">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-medium">{item.texto}</h3>
      <SinalItem sinal={sinal} texto={r?.valor && sinal === 'localizado' ? 'Valor coincide com o cálculo' : undefined} /></div>
    <blockquote className="mt-2 border-l border-cream-dark pl-3 text-sm text-navy/70">{item.contexto}</blockquote>
    <p className="mt-2 text-sm text-navy/70">{tipo === 'prazo' ? 'A menção a dias não identifica o ato nem o termo inicial. A duração será usada como entrada, não validada como prazo legal.' : r?.valor ? 'A memória abaixo vem do recálculo com as entradas informadas, não da extração de uma memória anexada à peça.' : 'Memória de cálculo não localizada nesta conferência da peça. Informe as bases para comparar o total; não deduzimos principal, datas ou índice.'}</p>
    <Button variant="outline" className="mt-3" onClick={() => setAberto(!aberto)}>{aberto ? 'Fechar cálculo' : tipo === 'prazo' ? 'Conferir este prazo' : 'Conferir este valor'}</Button>
    {aberto && <form onSubmit={calcular} className="mt-4 space-y-4 rounded-lg border border-cream-dark p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor={`${prefixo}-inicio`}>{tipo === 'prazo' ? 'Data de referência confirmada nos autos' : 'Data inicial do cálculo'}</Label><Input id={`${prefixo}-inicio`} type="date" required value={inicio} onChange={e=>setInicio(e.target.value)} /></div>
        {tipo === 'prazo' ? <>
          <Escolha id={`${prefixo}-evento`} label="Natureza da data informada" value={tipoData} onChange={setTipoData} opcoes={[
            ['disponibilizacao','Disponibilização no DJe'],['publicacao','Publicação ou dia do começo confirmado nos autos']]} />
          <Escolha id={`${prefixo}-materia`} label="Matéria confirmada" value={materia} onChange={setMateria} opcoes={[
            ['civel','Cível, dias úteis'],['trabalhista','Trabalhista, dias úteis'],['penal','Penal, dias corridos']]} />
          <Escolha id={`${prefixo}-uf`} label="Estado" value={uf} onChange={setUf} opcoes={'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').map(x=>[x,x])} />
          <div className="space-y-2"><Label htmlFor={`${prefixo}-tribunal`}>Tribunal, código como TJSP (opcional)</Label><Input id={`${prefixo}-tribunal`} value={tribunal} maxLength={20} onChange={e=>setTribunal(e.target.value.toUpperCase())} /></div>
          <div className="space-y-2"><Label htmlFor={`${prefixo}-ibge`}>Código IBGE do município (opcional)</Label><Input id={`${prefixo}-ibge`} value={ibge} inputMode="numeric" pattern="[0-9]{7}" onChange={e=>setIbge(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor={`${prefixo}-vencimento`}>Vencimento indicado na peça (opcional)</Label><Input id={`${prefixo}-vencimento`} type="date" value={vencimento} onChange={e=>setVencimento(e.target.value)} /></div>
        </> : <>
          <div className="space-y-2"><Label htmlFor={`${prefixo}-fim`}>Data final do cálculo</Label><Input id={`${prefixo}-fim`} type="date" required value={fim} onChange={e=>setFim(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor={`${prefixo}-principal`}>Principal documentado, em reais</Label><Input id={`${prefixo}-principal`} type="number" min="0.01" step="0.01" required value={principal} onChange={e=>setPrincipal(e.target.value)} /></div>
          <Escolha id={`${prefixo}-indice`} label="Índice previsto no título ou regra aplicável" value={indice} onChange={setIndice} opcoes={[
            ['ipca','IPCA'],['ipca_e','IPCA-E'],['inpc','INPC'],['igpm','IGP-M'],['selic_mensal','Selic mensal'],['fixo','Sem correção monetária']]} />
          <Escolha id={`${prefixo}-juros`} label="Juros, conforme a regra do caso" value={juros} onChange={setJuros} opcoes={[
            ['nenhum','Sem juros'],['legal_14905','Regra legal da calculadora (Lei 14.905/2024)']]} />
        </>}
      </div>
      <p className="text-sm text-navy/70">{tipo === 'prazo' ? `Duração informada na peça: ${item.valor} dias. Não verifica o prazo do recurso, prazo em horas, prazo em dobro ou calendário completo do tribunal.` : 'Esta comparação usa pró-rata, sem multa ou honorários. Para critérios contratuais, juros separados ou outras parcelas, use a calculadora completa.'}</p>
      {tipo === 'valor' && <Link className="block text-sm underline" to={CORRECAO_BASE_PATH}>Abrir calculadora completa</Link>}
      {formErro && <p role="alert" className="text-sm text-destructive">{formErro}</p>}
      <Button type="submit" disabled={calculo.isPending}>{calculo.isPending ? 'Calculando...' : 'Calcular com estas entradas'}</Button>
      {calculo.isError && <p role="alert" className="text-sm text-destructive">{calculo.error.message}</p>}
      {calculo.data && !atual && <p role="status" className="text-sm">As entradas mudaram. Recalcule para conferir esta versão.</p>}
      {r?.prazo && <div className="space-y-3 border-t border-cream-dark pt-4">
        <p className="font-medium">Vencimento calculado: {dataBRdeISO(r.prazo.data_vencimento)}</p>
        {r.entradas.vencimento && <p>{r.entradas.vencimento === r.prazo.data_vencimento ? 'O vencimento informado coincide com esta contagem.' : 'O vencimento informado diverge desta contagem. Confira o termo inicial e o calendário.'}</p>}
        <p className="text-sm">Referência: {dataBRdeISO(r.prazo.data_referencia)}. Publicação ou começo considerado: {dataBRdeISO(r.prazo.data_publicacao)}. Início da contagem: {dataBRdeISO(r.prazo.data_inicio_contagem)}.</p>
        <p className="text-sm">{LIMITE_PRAZO}</p>
        {r.prazo.cobertura && Object.entries(r.prazo.cobertura).some(([,v])=>!v) && <p className="text-sm">Há calendário local sem cobertura cadastrada. Confira as suspensões no tribunal.</p>}
        <details><summary className="cursor-pointer text-sm">Memória dos dias não computados</summary>
          {r.prazo.dias_excluidos.length ? <ul className="mt-2 space-y-1 text-sm">{r.prazo.dias_excluidos.map(d=><li key={`${d.data}-${d.motivo}`}>{dataBRdeISO(d.data)}: {d.motivo}</li>)}</ul> : <p className="text-sm">Nenhum dia excluído.</p>}
        </details>
        <h4 className="font-medium">Regra e fonte</h4>{r.prazo.base_legal.map(b=><p key={b} className="text-sm">{b}</p>)}
        {fontes.isFetching && <p className="text-sm">Consultando as fontes da regra de contagem...</p>}
        {fontes.isError && <p role="alert" className="text-sm">Fonte indisponível nesta consulta. A regra não foi declarada localizada.</p>}
        {fontes.isSuccess && <>{(regraNorma === 'cpc' ? ['219','220','224'] : regraNorma === 'clt' ? ['775'] : ['798']).filter(n=>!fontes.data.some(a=>a.numero===n)).map(n=><p key={n} className="text-sm">Regra não localizada na base consultada: {regraNorma?.toUpperCase()}, art. {n}.</p>)}{fontes.data.map(a=><a key={chaveArtigo(a)} className="block text-sm underline" href={linkArtigoPlanalto(a.fonte_url,a.texto)} target="_blank" rel="noopener noreferrer">Planalto, {a.norma_codigo.toUpperCase()}, art. {a.numero}</a>)}</>}
      </div>}
      {r?.valor && <div className="space-y-3 border-t border-cream-dark pt-4">
        <p className="font-medium">Total calculado: {dinheiro(r.valor.total)}. Valor na peça: {dinheiro(item.valor)}.</p>
        <p className="text-sm">{sinal === 'localizado' ? 'Coincidência numérica com as entradas informadas, não valida o título nem a escolha do índice.' : sinal === 'nao_localizado' ? 'Índice não localizado para parte do período. O total não foi declarado conferido.' : 'Os valores divergem. Confira parcelas, datas, juros e índice.'}</p>
        <p className="text-sm">Fonte dos índices: {r.valor.fonte || 'Não localizada'}. Última sincronização: {r.valor.ultima_sincronizacao || 'Não informada'}.</p>
        {r.valor.meses_faltantes.map(m=><p key={`${m.mes_ref}-${m.indice}`} className="text-sm">Não localizado: {m.indice}, {m.mes_ref}.</p>)}
        {r.valor.avisos?.map(a=><p key={a} className="text-sm">{a}</p>)}
        <div className="max-h-80 overflow-auto"><table className="w-full text-left text-sm tabular-nums"><caption className="py-2 text-left font-medium">Memória e índice efetivamente usado</caption>
          <thead><tr>{['Mês','Índice','Variação (%)','Saldo corrigido','Juros do mês'].map(t=><th key={t} className="border-b border-cream-dark px-2 py-2 font-medium">{t}</th>)}</tr></thead>
          <tbody>{r.valor.memoria.map((m,i)=><tr key={`${m.mes_ref}-${i}`}><td className="border-b border-cream-dark p-2">{m.mes_ref}</td><td className="border-b border-cream-dark p-2">{m.indice_utilizado}</td><td className="border-b border-cream-dark p-2">{m.variacao_percentual}</td><td className="border-b border-cream-dark p-2">{dinheiro(m.saldo_corrigido)}</td><td className="border-b border-cream-dark p-2">{dinheiro(m.juros_do_mes)}</td></tr>)}</tbody>
        </table></div>
        {r.valor.base_legal?.map(b=><p key={b} className="text-sm">{b}</p>)}
      </div>}
    </form>}
  </article>;
}

export default function ConfiraProtocolo() {
  const { session, user } = useAuth();
  // ?exemplo=1 abre a tela já com a minuta fictícia conferida, para quem chega da Home.
  const [params] = useSearchParams(); const abrirExemplo = params.get('exemplo') === '1';
  const [minuta, setMinuta] = useState(abrirExemplo ? MINUTA_EXEMPLO : ''); const [snapshot, setSnapshot] = useState<string|null>(abrirExemplo ? MINUTA_EXEMPLO : null);
  const comExemplo = minuta === MINUTA_EXEMPLO;
  const { planId, isLoading: planoCarregando } = useSubscription();
  const [numericos, setNumericos] = useState<Record<string, ItemRelatorio>>({});
  const [conferidoEm, setConferidoEm] = useState<string|null>(null);
  const [avisoPlano, setAvisoPlano] = useState(false);
  const registrarNumerico = useCallback((chave:string, dado:ItemRelatorio|null) => setNumericos(prev => {
    if (!dado) { if (!(chave in prev)) return prev; const { [chave]:_, ...resto } = prev; return resto; }
    return JSON.stringify(prev[chave]) === JSON.stringify(dado) ? prev : { ...prev, [chave]:dado };
  }), []);
  function conferir(texto:string, exemplo:boolean) {
    track(exemplo ? 'confira_exemplo' : 'confira_conferir', { logado: !!session });
    setAvisoPlano(false);
    if (snapshot === texto) void consulta.refetch(); else { setNumericos({}); setSnapshot(texto); }
  }
  const itens = extrairItens(snapshot ?? ''); const alterada = snapshot !== null && snapshot !== minuta;
  const consulta = useQuery({ queryKey:['conferencia-protocolo',user?.id,snapshot], enabled:snapshot !== null, retry:false,
    queryFn:async () => Promise.all(itens.referencias.map(async ref => {
      if (!ref.norma) return {ref, resultado:conferirLei(ref,[])};
      const data = await consultarLei({consulta:`${ref.secao === 'adct' ? 'ADCT ' : ''}art. ${ref.numero}`, norma:ref.norma}, session?.access_token);
      if (!Array.isArray(data?.artigos)) throw new Error('A consulta às fontes está indisponível. Nenhuma referência foi declarada conferida.');
      return {ref, resultado:conferirLei(ref,data.artigos as ArtigoNormativo[])};
    })),
  });
  useEffect(() => { if (consulta.isSuccess) setConferidoEm(new Date(consulta.dataUpdatedAt).toISOString()); }, [consulta.isSuccess, consulta.dataUpdatedAt]);
  const semCalculo = (i:ItemNumerico, tipo:'prazo'|'valor'): ItemRelatorio => numericos[i.chave] ?? { rotulo:i.texto, sinal:'atencao',
    detalhe: tipo === 'prazo' ? 'Prazo mencionado, não recalculado nesta conferência. A menção a dias não identifica o ato nem o termo inicial.' : 'Valor mencionado, não recalculado nesta conferência. Memória de cálculo não localizada na peça.' };
  const dadosRelatorio = {
    leis: (consulta.data ?? []).map(({ref,resultado}):ItemRelatorio => ({ rotulo:ref.rotulo, sinal:resultado.sinal, detalhe:LEI_MENSAGENS[resultado.estado], fonte:resultado.artigo?.fonte_url })),
    prazos: itens.prazos.map(i=>semCalculo(i,'prazo')), valores: itens.valores.map(i=>semCalculo(i,'valor')),
    conferidoEm: conferidoEm ?? new Date().toISOString(), exemplo: snapshot === MINUTA_EXEMPLO,
  };
  const totais = contarSinais(dadosRelatorio);
  function exportarRelatorio(formato:'pdf'|'docx') {
    if (!podeUsarRecursoPago(planId)) { setAvisoPlano(true); track('relatorio_gate_shown', { origem:'confira', formato, logado: !!session }); return; }
    const { titulo, sections } = montarRelatorioConfira(dadosRelatorio);
    const arquivo = `relatorio-conferencia-${dadosRelatorio.conferidoEm.slice(0,10)}`;
    if (formato === 'pdf') void exportToPDF(titulo, sections, `${arquivo}.pdf`); else void exportToDOCX(titulo, sections, `${arquivo}.docx`);
    track('relatorio_exportar', { origem:'confira', formato, plano: planId });
  }
  return <div className="flex min-h-screen flex-col bg-cream text-navy"><AppHeader />
    <SEO title="Confira antes de protocolar | Honorífico" description="Conferência objetiva de referências, prazos e valores na minuta, com fontes e limites explícitos." path="/conferir-protocolo" />
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-6 py-12 sm:py-16">
      {session && <Link to="/inicio" className="mb-6 block w-fit text-sm underline underline-offset-4">Voltar ao Início</Link>}
      <h1 className="font-serif text-3xl font-medium sm:text-4xl">Confira antes de protocolar</h1>
      <p className="mt-4 max-w-[68ch] font-serif text-lg leading-relaxed">Cole a peça ou minuta. Confira referências explícitas de lei e recalcule prazos e valores com as bases do caso. O que não for encontrado fica como não localizado.</p>
      <p className="mt-3 max-w-[68ch] text-sm text-navy/70">A lista não é exaustiva e não autoriza o protocolo. Não certifica vigência, tese jurídica ou tempestividade. A minuta não é salva nem enviada à IA; só os identificadores de artigos e as entradas dos cálculos são consultados.</p>
      <section className={`${painel} mt-8`} aria-label="Minuta para conferência">
        <Label htmlFor="minuta-conferencia">Peça ou minuta</Label><Textarea id="minuta-conferencia" className="mt-2 min-h-64 text-base" value={minuta} maxLength={MAX_MINUTA} onChange={e=>setMinuta(e.target.value)} placeholder="Cole aqui o texto. Exemplo de referência reconhecida: art. 300 do CPC." />
        <p className="mt-2 text-sm text-navy/60">{minuta.length.toLocaleString('pt-BR')} de {MAX_MINUTA.toLocaleString('pt-BR')} caracteres. Artigos de outras normas, prazos por extenso ou em horas e valores sem R$ podem não ser reconhecidos.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button disabled={!minuta.trim() || consulta.isFetching} onClick={()=>conferir(minuta, comExemplo)}>Conferir minuta</Button>
          {(!minuta.trim() || comExemplo) && <Button variant="outline" disabled={consulta.isFetching} onClick={()=>{setMinuta(MINUTA_EXEMPLO); conferir(MINUTA_EXEMPLO, true);}}>Testar com exemplo</Button>}
        </div>
        {comExemplo && <p role="status" className="mt-3 max-w-[68ch] text-sm text-navy/70">Exemplo fictício carregado, sem caso, parte ou processo real. Ele cita de propósito um artigo que não existe, para mostrar o estado não localizado.</p>}
      </section>
      <div aria-live="polite" className="mt-6">
        {consulta.isFetching && <p>Consultando referências na base oficial capturada...</p>}
        {alterada && <p role="status" className="rounded-lg border border-warning/40 p-4">A minuta mudou. Confira novamente; a conferência anterior não vale para esta versão.</p>}
        {consulta.isError && !alterada && <p role="alert" className="text-destructive">{consulta.error.message}</p>}
      </div>
      {snapshot !== null && !alterada && !consulta.isFetching && <div className="mt-6 space-y-6">
        <div className="flex flex-wrap gap-x-6 gap-y-2"><SinalItem sinal="localizado" texto="Verde: localizado ou coincidência numérica" /><SinalItem sinal="atencao" texto="Amarelo: atenção ou contexto faltante" /><SinalItem sinal="nao_localizado" texto="Cinza: não localizado" /></div>
        <p className="text-sm">Nenhum estado significa aprovação da peça. Leis: até 12 referências; prazos e valores: até oito menções de cada. Não há pesquisa de jurisprudência nesta tela.</p>
        {!!(itens.excedentes + itens.numericosExcedentes) && <p role="status" className="text-sm">{itens.excedentes + itens.numericosExcedentes} itens ficaram fora desta rodada. Confira-os separadamente.</p>}
        <section className={painel} aria-label="Leis citadas"><h2 className="font-serif text-2xl font-medium">Leis citadas</h2>
          {!itens.referencias.length && <p className="mt-3 text-sm">Referências não localizadas no formato reconhecido. Isso não significa que a peça não cite leis. Use o artigo e a norma, como art. 300 do CPC.</p>}
          <p className="mt-3 text-sm text-navy/70">Consulta limitada às normas da base: CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP e CPP. A compilação não certifica vigência histórica.</p>
          {consulta.isSuccess && consulta.data.map(({ref,resultado})=><article key={ref.chave} className="mt-4 border-t border-cream-dark pt-4">
            <div className="flex flex-wrap justify-between gap-2"><h3 className="font-medium">{ref.rotulo}</h3><SinalItem sinal={resultado.sinal} /></div>
            <p className="mt-2 text-sm">{LEI_MENSAGENS[resultado.estado]}</p>
            {ref.trecho && <blockquote className="mt-2 border-l border-cream-dark pl-3 font-serif">{ref.trecho}</blockquote>}
            {resultado.artigo && <><a className="mt-3 block text-sm underline" href={linkArtigoPlanalto(resultado.artigo.fonte_url,resultado.artigo.texto)} target="_blank" rel="noopener noreferrer">Conferir artigo no Planalto</a><details className="mt-2"><summary className="cursor-pointer text-sm">Ver texto da compilação</summary><p className="mt-2 whitespace-pre-wrap font-serif leading-relaxed">{resultado.artigo.texto}</p></details></>}
          </article>)}
        </section>
        <section className={painel} aria-label="Prazos mencionados"><h2 className="font-serif text-2xl font-medium">Prazos mencionados</h2>
          {!itens.prazos.length && <p className="mt-3 text-sm">Prazos não localizados no formato reconhecido (número seguido de dias). A peça ainda pode conter outras obrigações ou datas.</p>}
          {itens.prazos.map(item=><ConferenciaNumerica key={`${snapshot}-${item.chave}`} item={item} tipo="prazo" onResultado={registrarNumerico} />)}
        </section>
        <section className={painel} aria-label="Valores mencionados"><h2 className="font-serif text-2xl font-medium">Valores mencionados</h2>
          {!itens.valores.length && <p className="mt-3 text-sm">Valores não localizados no formato reconhecido (R$ seguido do valor). Não auditamos automaticamente parcelas nem valor da causa.</p>}
          {itens.valores.map(item=><ConferenciaNumerica key={`${snapshot}-${item.chave}`} item={item} tipo="valor" onResultado={registrarNumerico} />)}
        </section>
        {consulta.isSuccess && <section className={painel} aria-labelledby="relatorio-titulo">
          <h2 id="relatorio-titulo" className="font-serif text-2xl font-medium">Relatório da conferência</h2>
          <p className="mt-3 max-w-[60ch] text-sm text-navy/80">Cada item com o estado, a fonte oficial e a data desta conferência, em um arquivo para guardar com o caso. O texto da minuta não entra no relatório.</p>
          <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark">
            {(['localizado','atencao','nao_localizado'] as const).map(s => <div key={s} className="bg-white p-3 sm:p-4">
              <dt><SinalItem sinal={s} texto={SINAL_ROTULO[s]} /></dt>
              <dd className="mt-2 font-sans text-2xl font-medium tabular-nums">{totais[s]}</dd>
            </div>)}
          </dl>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button disabled={!!session && planoCarregando} onClick={()=>exportarRelatorio('pdf')}>Exportar relatório em PDF</Button>
            <Button variant="outline" disabled={!!session && planoCarregando} onClick={()=>exportarRelatorio('docx')}>Exportar relatório em Word</Button>
            {!podeUsarRecursoPago(planId) && !(session && planoCarregando) && <span className="text-sm text-navy/80">Plano Profissional</span>}
          </div>
          {avisoPlano && <div className="mt-4"><RecursoProfissionalAviso recurso="relatorio_confira" logado={!!session} /></div>}
        </section>}
        {!session && <section className={painel} aria-label="Criar conta"><h2 className="font-serif text-2xl font-medium">Continue com uma conta</h2>
          <p className="mt-3 max-w-[60ch] text-sm text-navy/70">Sem conta, os cálculos desta tela seguem o limite de visitante das calculadoras. Criar a conta é gratuito e abre também o Diagnóstico, a Análise de documentos e a Petição, dentro dos limites de cada plano.</p>
          <Button asChild variant="outline" className="mt-4"><Link to="/auth">Criar conta</Link></Button>
        </section>}
      </div>}
    </main><AppFooter /></div>;
}