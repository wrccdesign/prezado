import { Link } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { COMO_USAM as content } from "@/seo/comoAdvogadosUsam";

export default function ComoAdvogadosUsam() {
  return <div className="flex min-h-screen flex-col bg-cream font-sans text-navy">
    <SEO title={content.title} description={content.description} path={content.path} />
    <AppHeader />
    <main className="flex-1">
      <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 md:py-24">
        <h1 className="max-w-[22ch] text-h1">{content.title}</h1>
        <p className="mt-6 max-w-[68ch] text-body-serif text-navy/80">{content.intro}</p>
        <p className="mt-4 max-w-[60ch] text-note text-navy/60">{content.note}</p>
        <nav aria-label="Caminhos de uso" className="mt-10 border-y border-cream-dark py-5">
          <ol className="grid gap-4 md:grid-cols-2">
            {content.flows.map((flow, i) => <li key={flow.title}><a href={`#fluxo-${i + 1}`} className="text-navy underline underline-offset-4">{flow.title}</a></li>)}
          </ol>
        </nav>
        {content.flows.map((flow, i) => <section id={`fluxo-${i + 1}`} key={flow.title} className="scroll-mt-24 border-b border-cream-dark py-12 md:py-16">
          <div className="grid gap-8 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-4">
              <p className="mb-3 text-note tabular-nums text-navy/60">{i + 1} de {content.flows.length}</p>
              <h2 className="text-h2">{flow.title}</h2>
              <p className="mt-4 max-w-[60ch] text-body-serif text-navy/80">{flow.situation}</p>
            </div>
            <div className="md:col-span-7 md:col-start-6">
              <ol className="space-y-5">
                {flow.steps.map((step, n) => <li key={step} className="flex gap-4"><span className="text-navy/50 tabular-nums" aria-hidden="true">{n + 1}.</span><p className="max-w-[60ch] leading-relaxed">{step}</p></li>)}
              </ol>
              <dl className="mt-8 overflow-hidden rounded-lg border border-cream-dark bg-white">
                <div className="px-5 py-4"><dt className="font-medium">O que você obtém</dt><dd className="mt-2 leading-relaxed text-navy/80">{flow.result}</dd></div>
                <div className="border-t border-cream-dark px-5 py-4"><dt className="font-medium">O que conferir</dt><dd className="mt-2 leading-relaxed text-navy/80">{flow.care}</dd></div>
              </dl>
              <Button asChild variant="outline" className="mt-6 h-auto whitespace-normal text-left"><Link to={flow.link.to}>{flow.link.label}</Link></Button>
            </div>
          </div>
        </section>)}
        <section className="border-b border-cream-dark py-12 md:py-16">
          <h2 className="text-h2">{content.usage.title}</h2>
          <p className="mt-5 max-w-[68ch] text-body-serif text-navy/80">{content.usage.text}</p>
          <p className="mt-4 max-w-[60ch] text-note text-navy/60">{content.usage.note}</p>
          <Link to="/conta" className="mt-6 inline-block underline underline-offset-4">Ver uso da minha conta</Link>
        </section>
        <section className="pt-12 md:pt-16">
          <h2 className="text-h2">{content.access.title}</h2>
          <p className="mt-5 max-w-[68ch] text-body-serif text-navy/80">{content.access.text}</p>
        </section>
      </section>
      <section className="bg-navy px-4 py-16 text-center md:py-24">
        <h2 className="text-h2 text-cream">{content.cta}</h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <Button asChild className="bg-gold text-navy hover:bg-gold-light"><Link to="/auth?mode=signup">Criar conta grátis</Link></Button>
          <Link to="/calculadoras" className="text-cream/72 underline underline-offset-4">Explorar calculadoras</Link>
        </div>
      </section>
    </main>
    <AppFooter />
  </div>;
}