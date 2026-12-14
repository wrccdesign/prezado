import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { MINUTAS, MINUTA_CATEGORIES } from "@/data/minutas";

export default function ModelosMinutas() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MINUTAS.filter((m) => {
      const matchCat = !category || m.category === category;
      const matchQ =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.shortDescription.toLowerCase().includes(q) ||
        m.keywords.some((k) => k.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [query, category]);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Modelos de minutas e peças jurídicas",
      description:
        "Biblioteca gratuita de modelos de minutas e peças jurídicas editáveis, com base legal e checklist de conferência.",
      url: "https://honorifico.com.br/modelos-de-minutas",
      hasPart: MINUTAS.map((m) => ({
        "@type": "CreativeWork",
        name: m.title,
        url: `https://honorifico.com.br/modelos-de-minutas/${m.slug}`,
        about: m.category,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: "https://honorifico.com.br/" },
        {
          "@type": "ListItem",
          position: 2,
          name: "Modelos de minutas",
          item: "https://honorifico.com.br/modelos-de-minutas",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-cream text-navy">
      <AppHeader />
      <SEO
        title="Modelos de minutas e Peças Jurídicas Editáveis | Honorífico"
        description="Biblioteca gratuita de modelos de minutas jurídicas: petição inicial, contestação, apelação, notificação extrajudicial, procuração, contratos e acordos. Com base legal e checklist."
        path="/modelos-de-minutas"
        jsonLd={jsonLd}
      />
      <main className="container max-w-[1120px] space-y-12 px-4 py-12 sm:px-6 md:space-y-16 md:py-16">
        <header className="max-w-[68ch] space-y-4">
          <h1 className="text-h1 text-navy">Modelos de minutas e peças jurídicas</h1>
          <p className="text-body-serif text-navy/80">
            Modelos editáveis de uso corrente na advocacia brasileira, com indicação da base legal e
            checklist de conferência antes do protocolo. Copie, exporte em PDF ou Word e adapte ao seu
            caso ou gere uma minuta personalizada com a IA do Honorífico.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild className="rounded">
              <Link to="/peticao">Gerar minuta com IA</Link>
            </Button>
            <Button asChild variant="outline" className="rounded border-cream-dark bg-white text-navy hover:bg-cream hover:text-navy">
              <Link to="/calculadoras">Calculadoras jurídicas</Link>
            </Button>
          </div>
        </header>

        <section aria-label="Filtrar modelos" className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/50" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar modelo (ex.: contestação, apelação, acordo)"
              className="rounded border-cream-dark bg-white pl-9 text-navy placeholder:text-navy/50 focus-visible:ring-gold"
              aria-label="Buscar modelo de minuta"
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-cream-dark pt-5" aria-label="Filtrar por categoria">
            <Button
              size="sm"
              variant="outline"
              className={`rounded ${category === null ? "border-navy bg-navy text-cream hover:bg-navy-medium hover:text-cream" : "border-cream-dark bg-white text-navy hover:bg-cream hover:text-navy"}`}
              onClick={() => setCategory(null)}
              aria-pressed={category === null}
            >
              Todas
            </Button>
            {MINUTA_CATEGORIES.map((c) => (
              <Button
                key={c}
                size="sm"
                variant="outline"
                className={`rounded ${category === c ? "border-navy bg-navy text-cream hover:bg-navy-medium hover:text-cream" : "border-cream-dark bg-white text-navy hover:bg-cream hover:text-navy"}`}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
              >
                {c}
              </Button>
            ))}
          </div>
        </section>

        <section aria-labelledby="modelos-disponiveis-heading">
          <h2 id="modelos-disponiveis-heading" className="text-h2 text-navy">Modelos disponíveis</h2>
          {filtered.length > 0 ? (
            <ul className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((m) => (
                <li key={m.slug} className="bg-white">
                  <Link
                    to={`/modelos-de-minutas/${m.slug}`}
                    className="group flex h-full min-h-60 flex-col p-6 transition-colors duration-150 hover:bg-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
                  >
                    <span className="text-note text-navy/70">{m.category}</span>
                    <span className="mt-5 text-h3 text-navy">{m.title}</span>
                    <span className="mt-3 text-note leading-relaxed text-navy/70">{m.shortDescription}</span>
                    <span className="mt-auto pt-6 font-sans text-sm font-medium text-navy underline-offset-4 group-hover:underline group-focus-visible:underline">Abrir modelo</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 rounded-lg border border-cream-dark bg-white p-6 text-sm text-navy/70">
              Nenhum modelo encontrado para essa busca.
            </p>
          )}
        </section>

        <section className="grid gap-6 border-t border-cream-dark pt-10 md:grid-cols-[minmax(220px,0.8fr)_minmax(0,2fr)] md:gap-12">
          <h2 className="text-h2 text-navy">Como usar os modelos com segurança</h2>
          <div className="max-w-[68ch] space-y-5 text-body-serif text-navy/80">
            <p>
              Cada modelo é um ponto de partida estruturado, não uma peça pronta. Antes de protocolar,
              confira a competência, os prazos aplicáveis, a atualização dos valores e a existência de
              precedentes vinculantes sobre a matéria. Os campos entre colchetes devem ser substituídos
              pelos dados concretos do caso.
            </p>
            <p>
              O Honorífico não substitui a atuação de advogado(a). O uso dos modelos é de
              responsabilidade do profissional que os subscreve.
            </p>
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
