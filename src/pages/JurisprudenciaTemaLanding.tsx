import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { FaqSection } from "@/components/FaqSection";
import { JURISPRUDENCIA_TEMAS, jurisTemaPath } from "@/seo/jurisprudenciaTemas";
import { formatDateBR } from "@/lib/date";

export default function JurisprudenciaTemaLanding() {
  const { slug } = useParams<{ slug: string }>();
  const tema = JURISPRUDENCIA_TEMAS.find((t) => t.slug === slug);
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  if (!tema) return <Navigate to="/jurisprudencia" replace />;

  const outros = JURISPRUDENCIA_TEMAS.filter((t) => t.slug !== tema.slug);
  const buscaUrl = `/jurisprudencia?q=${encodeURIComponent(tema.query)}`;
  const tribunais = [...new Set(tema.decisoes.map((d) => d.tribunal))];
  const buscar = (e: FormEvent) => {
    e.preventDefault();
    const termo = q.trim() ? `${tema.query} ${q.trim()}` : tema.query;
    navigate(`/jurisprudencia?q=${encodeURIComponent(termo)}`, { state: { autoSearch: true } });
  };
  const copiar = async (d: (typeof tema.decisoes)[number]) => {
    const texto = `${d.ementa}\n(${d.tribunal}, ${d.tipo} ${d.numero}, Rel. ${d.relator}, j. ${formatDateBR(d.data)}). Fonte: ${d.fonte}`;
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Ementa copiada");
    } catch {
      toast.error("Não foi possível copiar a ementa");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SEO title={tema.seoTitle} description={tema.seoDescription} path={jurisTemaPath(tema.slug)} ogType="article" />
      <AppHeader />

      <main className="flex-1 text-navy">
        <section className="py-12 md:py-20">
          <div className="container mx-auto px-4 sm:px-6">
            <nav aria-label="Trilha" className="text-note text-navy/60 mb-6">
              <Link to="/jurisprudencia" className="underline underline-offset-4 hover:text-navy">
                Jurisprudência
              </Link>
              {" / "}
              {tema.title.replace("Jurisprudência sobre ", "")}
            </nav>
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h1 className="text-h1 max-w-[22ch]">{tema.title}</h1>
                <p className="text-body-serif text-navy/80 max-w-[68ch] mt-6">{tema.description}</p>
              </div>
              <aside className="lg:col-span-5 self-end rounded-lg border border-cream-dark bg-white p-6">
                <p className="text-note text-navy/60">Neste tema</p>
                <dl className="mt-3 grid grid-cols-3 gap-4">
                  <div><dt className="text-note text-navy/60">Decisões</dt><dd className="text-h3 tabular-nums">{tema.decisoes.length}</dd></div>
                  <div><dt className="text-note text-navy/60">Normas</dt><dd className="text-h3 tabular-nums">{tema.legislacao.length}</dd></div>
                  <div><dt className="text-note text-navy/60">Tribunais</dt><dd className="text-h3">{tribunais.join(", ")}</dd></div>
                </dl>
                <form onSubmit={buscar} className="mt-5 flex gap-2">
                  <label htmlFor="busca-tema" className="sr-only">Buscar neste tema</label>
                  <input
                    id="busca-tema"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Buscar neste tema"
                    className="min-w-0 flex-1 rounded border border-cream-dark bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20"
                  />
                  <Button type="submit" className="bg-gold text-navy hover:bg-gold-light">Buscar</Button>
                </form>
              </aside>
            </div>
          </div>
        </section>

        {tema.respostaDireta?.length ? (
          <section className="pb-16 md:pb-24">
            <div className="container mx-auto px-4 sm:px-6">
              <h2 className="text-h2">Resposta direta</h2>
              <ol className="mt-8 grid gap-6 md:grid-cols-3">
                {tema.respostaDireta.map((r, i) => (
                  <li key={i} className="rounded-lg border border-cream-dark bg-white p-6">
                    <span className="text-note tabular-nums text-navy/50">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-body-serif text-navy/85 mt-3">{r}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        ) : null}

        {tema.slug === "contratos-agrarios" ? (
          <section className="border-t border-cream-dark py-16 md:py-24">
            <div className="container mx-auto px-4 sm:px-6">
              <h2 className="text-h2">O prazo que decide a retomada</h2>
              <p className="text-navy/70 mt-3 max-w-[60ch]">Art. 95, IV, do Estatuto da Terra e art. 22 do Decreto 59.566/66.</p>
              <ol className="mt-10 grid gap-8 md:grid-cols-3 border-t-2 border-navy/20 pt-6">
                <li>
                  <p className="font-medium">Contrato em curso</p>
                  <p className="text-navy/70 mt-2 text-sm">O arrendatário usa o imóvel nas condições ajustadas.</p>
                </li>
                <li>
                  <p className="font-medium">Seis meses antes do fim</p>
                  <p className="text-navy/70 mt-2 text-sm">Último momento para notificar, declarando a intenção de retomar ou de não renovar, com prova do recebimento.</p>
                </li>
                <li>
                  <p className="font-medium">Término do contrato</p>
                  <p className="text-navy/70 mt-2 text-sm">Com notificação válida, cabe a retomada. Sem ela, o contrato se renova automaticamente.</p>
                </li>
              </ol>
            </div>
          </section>
        ) : null}

        <section className="border-t border-cream-dark py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6">
            <h2 className="text-h2">Base legal mais citada</h2>
            <div className="overflow-x-auto mt-8 rounded-lg border border-cream-dark bg-white">
              <table className="w-full text-sm text-left min-w-[560px]">
                <thead>
                  <tr className="border-b border-cream-dark bg-cream/60">
                    <th scope="col" className="px-5 py-3 font-medium">Norma</th>
                    <th scope="col" className="px-5 py-3 font-medium">O que estabelece</th>
                  </tr>
                </thead>
                <tbody>
                  {tema.legislacao.map((l) => (
                    <tr key={l.norma} className="border-b border-cream-dark last:border-0">
                      <th scope="row" className="px-5 py-4 font-medium align-top md:whitespace-nowrap">{l.norma}</th>
                      <td className="px-5 py-4 align-top text-navy/80">{l.conteudo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="text-h2 mt-16">O que os tribunais examinam</h2>
            <div className="mt-8 grid gap-10 md:grid-cols-3">
              {tema.paragraphs.map((p) => (
                <div key={p.heading} className="border-t border-cream-dark pt-5">
                  <h3 className="text-h3">{p.heading}</h3>
                  <p className="text-body-serif text-navy/80 mt-3">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-cream-dark py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6">
            <h2 className="text-h2">Decisões do acervo</h2>
            <p className="text-navy/70 mt-3 max-w-[60ch]">
              Registros reais, com número do processo e link para o tribunal de origem.
            </p>
            <ol className="mt-8 grid gap-6">
              {tema.decisoes.map((d) => (
                <li key={d.id} className="rounded-lg border border-cream-dark border-t-[3px] border-t-gold bg-white p-6 md:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium">{d.tribunal}, {d.tipo}</p>
                    <p className="text-note text-navy/60 tabular-nums">Julgado em {formatDateBR(d.data)}</p>
                  </div>
                  <p className="font-mono text-sm text-navy/70 mt-1">{d.numero}</p>
                  <p className="text-note text-navy/60 mt-1">Relatoria de {d.relator}</p>
                  <p className="text-body-serif text-navy/85 mt-4 max-w-[68ch] line-clamp-4">{d.ementa}</p>
                  <div className="mt-5 flex flex-wrap gap-5 border-t border-cream-dark pt-4 text-sm">
                    <a href={d.fonte} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-navy/70">
                      Ver fonte no tribunal
                    </a>
                    <Link to={`/decisao/${d.id}`} className="underline underline-offset-4 hover:text-navy/70">
                      Abrir a decisão
                    </Link>
                    <button type="button" onClick={() => copiar(d)} className="underline underline-offset-4 hover:text-navy/70">
                      Copiar ementa
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <Button asChild size="lg" className="mt-8 bg-gold text-navy hover:bg-gold-light">
              <Link to={buscaUrl} state={{ autoSearch: true }} rel="nofollow">Pesquisar mais decisões</Link>
            </Button>
          </div>
        </section>

        <section className="border-t border-cream-dark py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 grid gap-12 md:grid-cols-2">
            <div>
              <h2 className="text-h3">Para seguir com o caso</h2>
              <ul className="mt-4">
                {tema.ferramentas.map((f) => (
                  <li key={f.to} className="border-t border-cream-dark py-3">
                    <Link to={f.to} className="underline underline-offset-4 hover:text-navy/70">{f.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-h3">Outros temas</h2>
              <ul className="mt-4">
                {outros.map((t) => (
                  <li key={t.slug} className="border-t border-cream-dark py-3">
                    <Link to={jurisTemaPath(t.slug)} className="underline underline-offset-4 hover:text-navy/70">{t.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-cream-dark py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
            <FaqSection items={tema.faq} />
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
