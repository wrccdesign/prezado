import { Link, useLocation } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { getGuia, guiaJsonLd, GUIA_CTA_TITULO, GUIA_IA } from "@/seo/guias";
import { track } from "@/lib/track";
import { parseBlocks, parseInline, type Block, type Inline } from "@/seo/guiasMarkdown";
import NotFound from "@/pages/NotFound";

const linkCls = "text-navy underline underline-offset-4 decoration-navy/40 hover:decoration-gold";

function Inl({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((i, k) =>
        i.t === "text" ? (
          <span key={k}>{i.v}</span>
        ) : i.t === "strong" ? (
          <strong key={k} className="font-semibold text-navy">{i.v}</strong>
        ) : i.t === "em" ? (
          <em key={k}>{i.v}</em>
        ) : (
          <Link key={k} to={i.href} className={linkCls}>{i.v}</Link>
        ),
      )}
    </>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, k) => {
        if (b.t === "p") return <p key={k}><Inl items={b.inl} /></p>;
        if (b.t === "ul")
          return (
            <ul key={k} className="list-disc space-y-2 pl-6 marker:text-navy/40">
              {b.items.map((it, j) => <li key={j}><Inl items={it} /></li>)}
            </ul>
          );
        if (b.t === "ol")
          return (
            <ol key={k} className="list-decimal space-y-2 pl-6 marker:text-navy/50">
              {b.items.map((it, j) => <li key={j}><Inl items={it} /></li>)}
            </ol>
          );
        return (
          <div key={k} className="overflow-x-auto rounded-lg border border-cream-dark bg-white">
            <table className="w-full font-sans text-[0.95rem] tabular-nums">
              <thead>
                <tr className="border-b border-cream-dark text-left">
                  {b.head.map((c, j) => <th key={j} className="p-3 font-medium text-navy"><Inl items={c} /></th>)}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, j) => (
                  <tr key={j} className="border-b border-cream-dark last:border-0">
                    {r.map((c, x) => <td key={x} className="p-3 text-navy/80"><Inl items={c} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </>
  );
}

export default function GuiaPage() {
  const { pathname } = useLocation();
  const g = getGuia(pathname.replace(/\/$/, ""));
  if (!g) return <NotFound />;
  const [primary, ...secondary] = g.cta.links;

  return (
    <div className="min-h-screen bg-cream text-navy">
      <SEO title={g.title} description={g.description} path={g.path} ogType="article" jsonLd={guiaJsonLd(g.path)} />
      <AppHeader />
      <main className="container max-w-[1120px] flex-1 px-4 py-12 sm:px-6 md:py-16">
        <article className="max-w-[760px]">
          <nav aria-label="Trilha" className="font-sans text-note text-navy/60">
            <Link to="/" className="underline-offset-4 hover:underline">Início</Link>
            <span aria-hidden="true"> / </span>
            <Link to="/guias" className="underline-offset-4 hover:underline">Guias</Link>
          </nav>
          <h1 className="mt-6 text-h1 text-navy">{g.h1}</h1>
          <p className="mt-8 rounded-lg border border-cream-dark bg-white p-5 text-body-serif text-navy/90 sm:p-6">{g.resposta}</p>

          <div className="mt-10">
            {g.sections.map((s) => (
              <section key={s.heading} className="border-t border-cream-dark py-10">
                <h2 className="text-h2 text-navy">{s.heading}</h2>
                <div className="mt-6 space-y-5 text-body-serif text-navy/80">
                  <Blocks blocks={parseBlocks(s.markdown)} />
                </div>
              </section>
            ))}

            <section className="border-t border-cream-dark py-10">
              <h2 className="text-h2 text-navy">Perguntas frequentes</h2>
              <dl className="mt-6 text-body-serif text-navy/80">
                {g.faq.map((f) => (
                  <div key={f.question} className="border-t border-cream-dark py-5 first:border-t-0 first:pt-0">
                    <dt className="text-h3 text-navy">{f.question}</dt>
                    <dd className="mt-3">{f.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <section className="rounded-lg border border-cream-dark bg-white p-6 sm:p-8">
            <h2 className="text-h2 text-navy">{g.cta.titulo ?? GUIA_CTA_TITULO}</h2>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild className="h-11 rounded bg-gold px-6 font-medium text-navy hover:bg-gold-light">
                <Link to={primary.to} onClick={() => track("guia_calc_clicked", { guia: g.path, destino: primary.to })}>{primary.label}</Link>
              </Button>
              {secondary.map((l) => <Link key={l.to} to={l.to} className={`font-sans ${linkCls}`}>{l.label}</Link>)}
            </div>
            <p className="mt-6 font-sans text-navy/70">
              <Inl items={parseInline(g.cta.plano)} />{" "}
              <Link to="/planos" className={linkCls}>Ver planos</Link>
            </p>
            <p className="mt-4 border-t border-cream-dark pt-4 font-sans text-navy/70">{g.cta.ia ?? GUIA_IA.texto}</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-sans">
              {GUIA_IA.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkCls} onClick={() => track("guia_ia_clicked", { guia: g.path, destino: l.to })}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </section>

          <footer className="mt-10 border-t border-cream-dark pt-8 font-sans text-note text-navy/70">
            <p className="font-medium text-navy">Guias relacionados</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {g.cta.related.map((l) => <li key={l.to}><Link to={l.to} className={linkCls}>{l.label}</Link></li>)}
            </ul>
            <p className="mt-8 max-w-[68ch] text-navy/60">{g.cta.aviso}</p>
          </footer>
        </article>
      </main>
      <AppFooter />
    </div>
  );
}
