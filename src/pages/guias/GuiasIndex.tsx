import { Link } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { GUIAS, GUIAS_HEADING } from "@/seo/guias";

export default function GuiasIndex() {
  return (
    <div className="min-h-screen bg-cream text-navy">
      <SEO title="Guias | Honorífico" description="Guias de correção monetária, juros, contrato de experiência e honorários advocatícios, com fontes oficiais, exemplos e calculadoras gratuitas." path="/guias" />
      <AppHeader />
      <main className="container max-w-[1120px] flex-1 px-4 py-12 sm:px-6 md:py-16">
        <header className="max-w-[68ch]">
          <h1 className="text-h1 text-navy">{GUIAS_HEADING}</h1>
          <p className="mt-4 text-body-serif text-navy/80">Correção monetária, juros, contrato de experiência e honorários advocatícios, com fontes oficiais e exemplos para conferir nas calculadoras gratuitas.</p>
        </header>
        <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark md:mt-16 md:grid-cols-2">
          {GUIAS.map((g, index) => (
            <li key={g.path} className="bg-white">
              <Link to={g.path} className="flex h-full min-h-56 flex-col p-6 transition-colors duration-150 hover:bg-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold sm:p-8">
                <span className="font-sans text-note tabular-nums text-navy/50">{String(index + 1).padStart(2, "0")}</span>
                <h2 className="mt-5 text-h3 text-navy">{g.h1}</h2>
                <p className="mt-3 font-sans text-sm leading-relaxed text-navy/70">{g.description}</p>
                <span className="mt-auto pt-6 font-sans text-sm font-medium text-navy underline underline-offset-4">Ler guia</span>
              </Link>
            </li>
          ))}
          {GUIAS.length % 2 === 1 && <li aria-hidden="true" className="hidden bg-white md:block" />}
        </ul>
      </main>
      <AppFooter />
    </div>
  );
}
