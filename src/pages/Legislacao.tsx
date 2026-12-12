import { linkArtigoPlanalto } from '@/lib/linkPlanalto';
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const NORMAS = { cf: "Constituição Federal", cpc: "Código de Processo Civil", cc: "Código Civil", clt: "Consolidação das Leis do Trabalho", cdc: "Código de Defesa do Consumidor", oab: "Estatuto da Advocacia e da OAB", inq: "Lei do Inquilinato", cp: "Código Penal", cpp: "Código de Processo Penal" } as const;
type Norma = keyof typeof NORMAS;
interface Artigo { norma_codigo: Norma; secao: string; numero: string; texto: string; fonte_url: string }

export const ARTIGOS_CHAVE: { norma: Norma; numero: string; tema: string }[] = [
  { norma: "cpc", numero: "300", tema: "Tutela de urgência" },
  { norma: "cpc", numero: "335", tema: "Prazo da contestação" },
  { norma: "cpc", numero: "1009", tema: "Apelação" },
  { norma: "cpc", numero: "1003", tema: "Prazo para recorrer" },
  { norma: "cc", numero: "186", tema: "Ato ilícito" },
  { norma: "cc", numero: "927", tema: "Obrigação de indenizar" },
  { norma: "cc", numero: "406", tema: "Juros de mora" },
  { norma: "cf", numero: "5", tema: "Direitos e garantias fundamentais" },
  { norma: "clt", numero: "477", tema: "Verbas rescisórias" },
  { norma: "clt", numero: "482", tema: "Justa causa" },
];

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
      <form onSubmit={enviar} className="grid gap-3 md:grid-cols-[220px_1fr_auto]">
        <label className="sr-only" htmlFor="lei-norma">Norma</label>
        <select id="lei-norma" value={norma} onChange={e => setNorma(e.target.value)} className="h-12 rounded border border-cream-dark bg-white px-3 font-sans text-navy">
          <option value="">Todas as normas</option>
          {Object.entries(NORMAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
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
        <h1 className="font-serif text-[2.75rem] font-medium leading-[1.1] text-navy">Consulta de legislação</h1>
        <p className="mt-4 max-w-[68ch] font-serif text-lg leading-relaxed text-navy/80">Constituição Federal, CPC, Código Civil, CLT, CDC, Estatuto da OAB, Lei do Inquilinato, Código Penal e CPP, com o texto da compilação oficial do Planalto e o link para conferir. A coleta não certifica vigência: confira a redação aplicável ao caso.</p>
        <div className="mt-8"><Busca /></div>
        <h2 className="mt-16 font-serif text-[1.75rem] font-medium text-navy md:text-[2rem]">Artigos mais consultados</h2>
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
  const [artigo, setArtigo] = useState<Artigo | null | undefined>(undefined);
  const [aviso, setAviso] = useState("");
  useEffect(() => {
    let vivo = true;
    setArtigo(undefined);
    consultar(`art. ${numero}`, norma).then(r => {
      if (!vivo) return;
      setAviso(r.aviso);
      setArtigo(r.artigos.find(a => a.numero.toUpperCase() === numero.toUpperCase() && a.secao === "principal") ?? null);
    }).catch(() => vivo && setArtigo(null));
    return () => { vivo = false; };
  }, [norma, numero]);
  const nome = `${NORMAS[norma]}, art. ${numero.toUpperCase()}`;
  const tema = ARTIGOS_CHAVE.find(a => a.norma === norma && a.numero === numero)?.tema;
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
        <h1 className="mt-3 font-serif text-[2.75rem] font-medium leading-[1.1] text-navy">{nome}</h1>
        {tema && <p className="mt-2 font-serif text-xl text-navy/70">{tema}</p>}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <div className="rounded-lg border border-cream-dark border-t-[3px] border-t-gold bg-white p-6 md:p-8">
              {artigo === undefined && <p className="font-sans text-navy/60">Carregando o texto oficial.</p>}
              {artigo === null && <p className="font-sans text-navy/70">Não encontramos este artigo na base de CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP e CPP.</p>}
              {artigo && <div className="max-w-[68ch] whitespace-pre-line font-serif text-lg leading-relaxed text-navy">{artigo.texto}</div>}
            </div>
            {aviso && <p className="mt-4 max-w-[60ch] font-sans text-sm text-navy/60">{aviso}</p>}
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
                  <p className="mt-2 font-sans text-sm text-navy/70">Decisões do CNJ/DataJud que tratam do tema.</p>
                  <Button variant="outline" className="mt-3 w-full rounded" onClick={() => navigate(`/jurisprudencia?q=${encodeURIComponent(tema ?? `art. ${numero} ${norma}`)}`)}>Buscar decisões</Button>
                </div>
                <div className="bg-white p-5">
                  <h2 className="font-serif text-xl font-semibold text-navy">Usar na petição</h2>
                  <p className="mt-2 font-sans text-sm text-navy/70">A Bancada consulta este artigo e cita o texto oficial na minuta.</p>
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

export default function Legislacao() {
  const { norma, artigo } = useParams();
  const valida = norma && norma in NORMAS && artigo && /^\d{1,4}(-[a-z]{1,2}){0,2}$/i.test(artigo);
  return (
    <div className="min-h-screen bg-cream">
      <AppHeader />
      <main>{valida ? <RaioX norma={norma as Norma} numero={artigo!} /> : <Indice />}</main>
      <AppFooter />
    </div>
  );
}
