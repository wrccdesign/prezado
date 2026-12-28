import { linkArtigoPlanalto } from '@/lib/linkPlanalto';
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";

import { useQuery } from '@tanstack/react-query';
import NotFound from './NotFound';
import { NORMAS, ARTIGOS_CHAVE, LEGISLACAO_CATALOG, LEGISLACAO_AVISO, artigoHeading, artigoPath, artigoLinks, artigoTema, artigosVizinhos, type Norma } from '@/seo/legislacao';
export { NORMAS, ARTIGOS_CHAVE } from '@/seo/legislacao';
interface Artigo { norma_codigo: Norma; secao: string; numero: string; texto: string; fonte_url: string }

export function citacao(a: Artigo) {
  return `${NORMAS[a.norma_codigo]}, art. ${a.numero}:\n\n${a.texto}\n\nFonte: ${a.fonte_url}`;
}

async function consultar(consulta: string, norma?: Norma) {
  const { data, error } = await supabase.functions.invoke("legislacao-publica", { body: { consulta, norma } });
  if (error || !data?.artigos) throw new Error(data?.error ?? "A consulta à legislação está indisponível.");
  return data as { artigos: Artigo[]; aviso: string };
}

function Busca({ inicial = "", normaInicial = "" }: { inicial?: string; normaInicial?: string }) {
  const [q, setQ] = useState(inicial);
  const [norma, setNorma] = useState(normaInicial);
  const [res, setRes] = useState<Artigo[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim().length < 1) return;
    setCarregando(true);
    try { setRes((await consultar(q.trim(), (norma || undefined) as Norma | undefined)).artigos); }
    catch (err) { toast.error((err as Error).message); }
    finally { setCarregando(false); }
  };
  return (
    <div>
      <form onSubmit={enviar} className="grid gap-3 lg:grid-cols-[340px_minmax(0,1fr)_auto]">
        <label className="sr-only" htmlFor="lei-norma">Norma</label>
        <div className="relative min-w-0">
          <select id="lei-norma" value={norma} onChange={e => setNorma(e.target.value)} className="h-12 w-full min-w-0 appearance-none rounded border border-cream-dark bg-white pl-3 pr-10 font-sans text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-navy">
            <option value="">Todas as normas</option>
            {Object.entries(NORMAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy" />
        </div>
        <label className="sr-only" htmlFor="lei-q">Artigo ou termo</label>
        <input id="lei-q" value={q} onChange={e => setQ(e.target.value)} placeholder="Ex.: art. 300 do CPC, ou tutela de urgência" className="h-12 rounded border border-cream-dark bg-white px-4 font-sans text-navy" />
        <Button type="submit" disabled={carregando} className="h-12 rounded bg-gold px-6 text-navy hover:bg-gold-light">{carregando ? "Consultando" : "Consultar"}</Button>
      </form>
      {res && (
        <div className="mt-6 overflow-hidden rounded-lg border border-cream-dark">
          {res.length === 0 ? <p className="bg-white p-5 font-sans text-navy/70">Não encontramos artigo correspondente na base de CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP e CPP.</p> : (
            <ul className="grid gap-px bg-cream-dark">
              {res.map(a => (
                <li key={`${a.norma_codigo}-${a.secao}-${a.numero}`} className="bg-white p-5">
                  <Link to={`/legislacao/${a.norma_codigo}/${a.numero.toLowerCase()}`} className="font-sans font-medium text-navy underline-offset-4 hover:underline">
                    {NORMAS[a.norma_codigo]}{a.secao === "adct" ? ", ADCT" : ""}, art. {a.numero}
                  </Link>
                  <p className="mt-2 line-clamp-3 font-serif text-navy/80">{a.texto}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function Indice() {
  return (
    <>
      <SEO title="Consulta de legislação: CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP e CPP | Honorífico" description="Consulte artigos da Constituição Federal, CPC, Código Civil, CLT, CDC, Estatuto da OAB, Lei do Inquilinato, Código Penal e CPP com o texto da compilação oficial do Planalto, link para a fonte e jurisprudência relacionada." path="/legislacao" />
      <section className="mx-auto max-w-[1120px] px-6 py-16 md:py-24">
        <h1 className="text-h1 text-navy">Consulta de legislação</h1>
        <p className="mt-4 max-w-[68ch] font-serif text-lg leading-relaxed text-navy/80">Constituição Federal, CPC, Código Civil, CLT, CDC, Estatuto da OAB, Lei do Inquilinato, Código Penal e CPP, com o texto da compilação oficial do Planalto e o link para conferir. A coleta não certifica vigência: confira a redação aplicável ao caso.</p>
        <div className="mt-8"><Busca /></div>
        <p className="mt-6 font-sans text-navy"><Link to="/legislacao/clt" className="underline underline-offset-4">Consultar todos os artigos da CLT</Link></p>
        <h2 className="mt-16 text-h2 text-navy">Artigos em destaque</h2>
        <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2 lg:grid-cols-3">
          {ARTIGOS_CHAVE.map(a => (
            <Link key={`${a.norma}-${a.numero}`} to={`/legislacao/${a.norma}/${a.numero}`} className="bg-white p-5 transition-colors duration-150 hover:bg-cream">
              <span className="block font-sans text-sm text-navy/60">{NORMAS[a.norma]}, art. {a.numero}</span>
              <span className="mt-1 block font-serif text-lg text-navy">{a.tema}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function RaioX({ norma, numero }: { norma: Norma; numero: string }) {
  const navigate = useNavigate();
  const registrado = LEGISLACAO_CATALOG.find(a => a.norma === norma && a.numero.toLowerCase() === numero.toLowerCase());
  const { data: artigo, isPending, isError } = useQuery({
    queryKey: ['legislacao-artigo', norma, numero.toLowerCase()],
    queryFn: async (): Promise<Artigo | null> => {
      if (registrado) {
        const { default: rows } = await import('@/seo/legislacaoSnapshot.json');
        const row = rows.find(a => a.norma === norma && a.numero.toLowerCase() === numero.toLowerCase());
        if (!row) throw new Error('Texto oficial indisponível');
        return { ...row, norma_codigo: norma, secao: 'principal' };
      }
      const r = await consultar(`art. ${numero}`, norma);
      return r.artigos.find(a => a.numero.toUpperCase() === numero.toUpperCase() && a.secao === 'principal') ?? null;
    },
    staleTime: Infinity,
  });
  if (!isPending && !isError && !artigo) return <NotFound />;
  const nome = artigoHeading({ norma, numero });
  const tema = artigoTema({ norma, numero });
  const relacionados = artigoLinks({ norma, numero });
  const vizinhos = artigosVizinhos({ norma, numero });
  const copiar = async () => {
    if (!artigo) return;
    await navigator.clipboard.writeText(citacao(artigo));
    toast.success("Citação copiada");
  };
  return (
    <>
      <SEO title={`Art. ${numero.toUpperCase()} do ${norma === "cf" ? "CF" : norma.toUpperCase()}${tema ? `: ${tema}` : ""} | Honorífico`} description={`${nome}: texto da compilação oficial do Planalto, link para a fonte e jurisprudência relacionada no Honorífico.`} path={`/legislacao/${norma}/${numero}`} ogType="article" />
      <section className="mx-auto max-w-[1120px] px-6 py-16 md:py-24">
        <p className="font-sans text-sm text-navy/60"><Link to="/legislacao" className="underline-offset-4 hover:underline">Consulta de legislação</Link>, {NORMAS[norma]}</p>
        <h1 className="mt-3 text-h1 text-navy">{nome}</h1>
        {tema && <p className="mt-2 font-serif text-xl text-navy/70">{tema}</p>}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="rounded-lg border border-cream-dark border-t-[3px] border-t-gold bg-white p-6 md:p-8">
              {isPending && <p className="font-sans text-navy/60">Carregando o texto oficial.</p>}
              {isError && <p role="alert" className="font-sans text-navy/70">A consulta está indisponível. Tente novamente.</p>}
              {artigo && <div className="max-w-[68ch] whitespace-pre-line font-serif text-lg leading-relaxed text-navy">{artigo.texto}</div>}
            </div>
            <p className="mt-4 max-w-[60ch] font-sans text-sm text-navy/60">{registrado ? LEGISLACAO_AVISO : 'A coleta não certifica vigência nem aplicabilidade ao caso. Confira a redação no Planalto.'}</p>
            {vizinhos.length > 0 && <nav aria-label="Artigos vizinhos" className="mt-6 flex flex-wrap gap-4">{vizinhos.map(a => <Link key={a.numero} to={artigoPath(a)} className="font-sans text-navy underline underline-offset-4">{artigoHeading(a)}</Link>)}</nav>}
          </article>
          <aside className="lg:col-span-4">
            <div className="overflow-hidden rounded-lg border border-cream-dark">
              <div className="grid gap-px bg-cream-dark">
                <div className="bg-white p-5">
                  <h2 className="font-serif text-xl font-semibold text-navy">Conferir e citar</h2>
                  <div className="mt-4 flex flex-col gap-2">
                    {artigo && <a href={linkArtigoPlanalto(artigo.fonte_url, artigo.texto)} target="_blank" rel="noopener noreferrer" className="font-sans text-navy underline underline-offset-4">Conferir no Planalto</a>}
                    <Button variant="outline" className="rounded" disabled={!artigo} onClick={copiar}>Copiar citação</Button>
                  </div>
                </div>
                <div className="bg-white p-5">
                  <h2 className="font-serif text-xl font-semibold text-navy">Jurisprudência</h2>
                  <p className="mt-2 font-sans text-sm text-navy/70">Pesquise o tema no acervo. A busca não garante decisões que citem este artigo.</p>
                  <Button variant="outline" className="mt-3 w-full rounded" onClick={() => navigate(`/jurisprudencia?q=${encodeURIComponent(tema ?? `art. ${numero} ${norma}`)}`, { state: { autoSearch: true } })}>Buscar decisões</Button>
                </div>
                {relacionados.length > 0 && <div className="bg-white p-5"><h2 className="font-serif text-xl font-semibold text-navy">Calculadoras e guias</h2><ul className="mt-3 space-y-3">{relacionados.map(l => <li key={l.to}><Link to={l.to} className="font-sans text-navy underline underline-offset-4">{l.label}</Link></li>)}</ul></div>}
                <div className="bg-white p-5">
                  <h2 className="font-serif text-xl font-semibold text-navy">Usar na petição</h2>
                  <p className="mt-2 font-sans text-sm text-navy/70">A Petição usa IA e está sujeita ao plano e às cotas. Confira os fundamentos antes de usar a minuta.</p>
                  <Button className="mt-3 w-full rounded bg-gold text-navy hover:bg-gold-light" onClick={() => navigate("/peticao")}>Gerar petição</Button>
                </div>
              </div>
            </div>
          </aside>
        </div>
        <div className="mt-16">
          <h2 className="font-serif text-[1.75rem] font-medium text-navy">Consultar outro artigo</h2>
          <div className="mt-6"><Busca normaInicial={norma} /></div>
        </div>
      </section>
    </>
  );
}

function IndiceCLT() {
  return <section className="mx-auto max-w-[1120px] px-6 py-16 md:py-24">
    <SEO title="CLT: artigos com texto oficial | Honorífico" description="Consulte os artigos da CLT com fonte oficial." path="/legislacao/clt" />
    <Link to="/legislacao" className="font-sans text-navy underline underline-offset-4">Consulta de legislação</Link>
    <h1 className="mt-4 text-h1 text-navy">CLT: artigos com texto oficial</h1>
    <p className="mt-4 max-w-[68ch] text-body-serif text-navy/80">{LEGISLACAO_AVISO}</p>
    <ul className="mt-8 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-3 lg:grid-cols-4">
      {LEGISLACAO_CATALOG.filter(a => a.norma === 'clt').map(a => <li key={a.numero} className="bg-white p-4"><Link to={artigoPath(a)} className="font-sans text-navy underline-offset-4 hover:underline">Art. {a.numero}{artigoTema(a) ? `: ${artigoTema(a)}` : ''}</Link></li>)}
    </ul>
  </section>;
}

export default function Legislacao() {
  const { norma, artigo } = useParams();
  const valida = norma && norma in NORMAS && artigo && /^\d{1,4}(-[a-z]{1,2}){0,2}$/i.test(artigo);
  if (norma && !valida && !(norma === 'clt' && !artigo)) return <NotFound />;
  return <div className="min-h-screen bg-cream"><AppHeader /><main>{valida ? <RaioX norma={norma as Norma} numero={artigo!} /> : norma === 'clt' ? <IndiceCLT /> : <Indice />}</main><AppFooter /></div>;
}
