import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { FaqSection, buildFaqJsonLd } from "@/components/FaqSection";
import { Button } from "@/components/ui/button";
import { Copy, Download, FileDown } from "lucide-react";
import { getMinuta, minutaToPlainText, MINUTAS } from "@/data/minutas";
import { ROUTE_CONTENT } from "@/seo/routeContent";
import { DocumentosNecessarios } from "@/components/DocumentosNecessarios";
import { getRouteMeta } from "@/seo/routeMeta";
import { minutaJsonLd } from "@/seo/minutasSeo";
import { exportToPDF, exportToDOCX, slugify, TRANSPARENCY_NOTE } from "@/lib/exportDocument";
import { useToast } from "@/hooks/use-toast";
import NotFound from "./NotFound";

/** Ferramentas do site úteis em cada tipo de peça, para ligação interna. */
const RELATED_TOOLS: Record<string, { to: string; label: string }[]> = {
  Trabalhista: [
    { to: "/calculadoras/rescisao-trabalhista", label: "Calculadora de rescisão trabalhista" },
    {
      to: "/calculadoras/correcao-monetaria-juros-lei-14905",
      label: "Correção monetária e juros",
    },
    { to: "/calculadoras/prazo-processual", label: "Calculadora de prazo processual" },
  ],
  Cível: [
    {
      to: "/calculadoras/correcao-monetaria-juros-lei-14905",
      label: "Correção monetária e juros",
    },
    { to: "/calculadoras/custas-tjsp", label: "Custas processuais do TJSP" },
    { to: "/calculadoras/prazo-processual", label: "Calculadora de prazo processual" },
  ],
  Recursos: [
    { to: "/calculadoras/prazo-processual", label: "Calculadora de prazo processual" },
    { to: "/calculadoras/custas-tjsp", label: "Custas processuais do TJSP" },
    { to: "/jurisprudencia", label: "Consulta processual e jurisprudência" },
  ],
  Extrajudicial: [
    {
      to: "/calculadoras/correcao-monetaria-juros-lei-14905",
      label: "Correção monetária e juros",
    },
    { to: "/calculadoras/operacoes-datas", label: "Operações com datas" },
    { to: "/calculadoras/validador-cpf-cnpj", label: "Validador de CPF e CNPJ" },
  ],
  Contratos: [
    { to: "/calculadoras/validador-cpf-cnpj", label: "Validador de CPF e CNPJ" },
    {
      to: "/calculadoras/correcao-monetaria-juros-lei-14905",
      label: "Correção monetária e juros",
    },
    { to: "/planos", label: "Planos do Honorífico" },
  ],
};

export default function MinutaDetalhe() {
  const { slug } = useParams();
  const minuta = getMinuta(slug);
  const { toast } = useToast();
  const [withNote, setWithNote] = useState(false);

  if (!minuta) return <NotFound />;

  const sections = minuta.sections.map((s) => ({ heading: s.heading, body: s.body }));
  const filename = slugify(minuta.title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(minutaToPlainText(minuta) + (withNote ? `\n\n${TRANSPARENCY_NOTE}` : ""));
      toast({ title: "Modelo copiado", description: "O texto está na área de transferência." });
    } catch {
      toast({ title: "Não foi possível copiar", variant: "destructive" });
    }
  };

  const related = MINUTAS.filter((m) => m.slug !== minuta.slug && m.category === minuta.category).slice(0, 3);
  const tools = RELATED_TOOLS[minuta.category] ?? [];
  const content = ROUTE_CONTENT[`/modelos-de-minutas/${minuta.slug}`];
  const faq = content?.faq ?? [];
  const update = content?.update;

  const minutaPath = `/modelos-de-minutas/${minuta.slug}`;
  const jsonLd: Record<string, unknown>[] = minutaJsonLd(
    getRouteMeta(minutaPath) ?? { path: minutaPath, title: minuta.title, description: minuta.metaDescription },
  );

  if (faq.length) {
    jsonLd.push(buildFaqJsonLd(faq));
  }

  return (
    <div className="min-h-screen bg-cream text-navy">
      <AppHeader />
      <SEO
        title={`${minuta.title}, Modelo Editável | Honorífico`}
        description={minuta.metaDescription}
        path={`/modelos-de-minutas/${minuta.slug}`}
        ogType="article"
        jsonLd={jsonLd}
      />
      <main className="container max-w-[1120px] space-y-10 px-4 py-12 sm:px-6 md:space-y-12 md:py-16">
        <Link to="/modelos-de-minutas" className="inline-flex font-sans text-sm text-navy/70 underline-offset-4 hover:text-navy hover:underline">
          Todos os modelos
        </Link>

        <header className="max-w-[68ch] space-y-4">
          <p className="font-sans text-note text-navy/50">{minuta.category}</p>
          <h1 className="text-h1 text-navy">{minuta.title}</h1>
          <p className="text-body-serif text-navy/80">{minuta.shortDescription}</p>
        </header>

        {update && (
          <section aria-labelledby="atualizacao-legislativa" className="max-w-[68ch] border-t border-cream-dark pt-8">
            <h2 id="atualizacao-legislativa" className="text-h3 text-navy">{update.title}</h2>
            <p className="mt-3 text-body-serif text-navy/80">{update.text}</p>
            <Link to={update.link.to} className="mt-4 inline-block font-sans text-sm font-medium text-navy underline decoration-navy/30 underline-offset-4 hover:decoration-navy">
              {update.link.label}
            </Link>
          </section>
        )}

        <section aria-label="Opções do modelo" className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
          <label className="flex max-w-[68ch] cursor-pointer items-start gap-3 font-sans text-[0.9375rem] leading-relaxed text-navy/70">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-navy" checked={withNote} onChange={(e) => setWithNote(e.target.checked)} />
            Incluir nota de transparência sobre uso de IA, conferência de fontes oficiais e revisão humana
          </label>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-cream-dark pt-5">
            <Button onClick={handleCopy} variant="outline" size="sm" className="rounded border-cream-dark bg-white text-navy hover:bg-cream hover:text-navy">
              <Copy className="mr-2 h-4 w-4" /> Copiar texto
            </Button>
            <Button
              onClick={() => exportToPDF(minuta.title, sections, filename, { transparencyNote: withNote })}
              variant="outline"
              size="sm"
              className="rounded border-cream-dark bg-white text-navy hover:bg-cream hover:text-navy"
            >
              <FileDown className="mr-2 h-4 w-4" /> PDF
            </Button>
            <Button
              onClick={() => exportToDOCX(minuta.title, sections, filename, { transparencyNote: withNote })}
              variant="outline"
              size="sm"
              className="rounded border-cream-dark bg-white text-navy hover:bg-cream hover:text-navy"
            >
              <Download className="mr-2 h-4 w-4" /> Word
            </Button>
            <Button asChild size="sm" className="rounded">
              <Link to="/peticao">Adaptar com IA</Link>
            </Button>
          </div>
        </section>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
          <article className="overflow-hidden rounded-lg border border-cream-dark bg-white">
            <header className="border-b border-cream-dark px-5 py-5 sm:px-8 sm:py-6">
              <h2 className="text-h3 text-navy">Conteúdo do modelo</h2>
            </header>
            {minuta.sections.map((s) => (
              <section key={s.heading} className="border-b border-cream-dark px-5 py-6 last:border-b-0 sm:px-8 sm:py-8">
                <h3 className="text-h3 text-navy">{s.heading}</h3>
                <div className="mt-4 whitespace-pre-wrap break-words text-body-serif leading-[1.65] text-navy/85">
                  {s.body}
                </div>
              </section>
            ))}
          </article>

          <aside className="overflow-hidden rounded-lg border border-cream-dark bg-white">
            <section className="p-5 sm:p-6">
              <h2 className="text-h3 text-navy">Base legal</h2>
              <div className="mt-4 space-y-3">
                {minuta.baseLegal.map((b) => (
                  <p key={b} className="font-sans text-sm leading-relaxed text-navy/70">{b}</p>
                ))}
              </div>
            </section>

            <DocumentosNecessarios path={`/modelos-de-minutas/${minuta.slug}`} className="border-t border-cream-dark p-5 sm:p-6" />

            <section className="border-t border-cream-dark p-5 sm:p-6">
              <h2 className="text-h3 text-navy">Checklist antes do protocolo</h2>
              <ol className="mt-4 space-y-3">
                {minuta.checklist.map((c, index) => (
                  <li key={c} className="grid grid-cols-[1.5rem_1fr] gap-2 font-sans text-sm leading-relaxed text-navy/70">
                    <span className="tabular-nums text-navy/45">{String(index + 1).padStart(2, "0")}</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ol>
            </section>

            {related.length > 0 && (
              <section className="border-t border-cream-dark p-5 sm:p-6">
                <h2 className="text-h3 text-navy">Modelos relacionados</h2>
                <ul className="mt-4 space-y-3">
                  {related.map((r) => (
                    <li key={r.slug}>
                      <Link to={`/modelos-de-minutas/${r.slug}`} className="font-sans text-sm leading-relaxed text-navy underline decoration-navy/30 underline-offset-4 hover:decoration-navy">
                        {r.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {minuta.slug === "notificacao-extrajudicial" && (
              <section className="border-t border-cream-dark p-5 sm:p-6">
                <h2 className="text-h3 text-navy">Jurisprudência relacionada</h2>
                <Link to="/jurisprudencia/tema/contratos-agrarios" className="mt-4 block font-sans text-sm leading-relaxed text-navy underline decoration-navy/30 underline-offset-4 hover:decoration-navy">
                  Notificação de retomada no arrendamento rural
                </Link>
              </section>
            )}

            {tools.length > 0 && (
              <section className="border-t border-cream-dark p-5 sm:p-6">
                <h2 className="text-h3 text-navy">Ferramentas para esta peça</h2>
                <ul className="mt-4 space-y-3">
                  {tools.map((t) => (
                    <li key={t.to}>
                      <Link to={t.to} className="font-sans text-sm leading-relaxed text-navy underline decoration-navy/30 underline-offset-4 hover:decoration-navy">
                        {t.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>

        {faq.length > 0 && <FaqSection items={faq} className="max-w-[760px] border-t border-cream-dark pt-10" />}

        <p className="max-w-[68ch] border-t border-cream-dark pt-6 font-sans text-note leading-relaxed text-navy/60">
          Conteúdo informativo. Os campos entre colchetes devem ser preenchidos com os dados do caso
          concreto, e a peça deve ser revisada por advogado(a) habilitado(a) antes do protocolo.
        </p>
      </main>
      <AppFooter />
    </div>
  );
}
