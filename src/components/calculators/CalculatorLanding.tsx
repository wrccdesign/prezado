import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { FaqSection, buildFaqJsonLd } from "@/components/FaqSection";
import { Link } from "react-router-dom";

import { CALCULADORA_SITUACOES } from '@/seo/calculadoraSituacoes';
import { guiasParaCalculadora } from '@/seo/guias';
import { DocumentosNecessarios } from '@/components/DocumentosNecessarios';
import { track } from '@/lib/track';

export interface CalculatorFaq {
  question: string;
  answer: string;
}

interface CalculatorLandingProps {
  title: string;
  description: string;
  path: string;
  keywords: string[];
  features: string[];
  /** Título usado em title/og:title. Se omitido, usa `${title} | Honorífico`. */
  seoTitle?: string;
  /** Meta description. Se omitida, usa `description`. */
  seoDescription?: string;
  /** Conteúdo editorial adicional, exibido abaixo de "Como funciona". */
  content?: React.ReactNode;
  /** Perguntas frequentes: renderizadas na página e marcadas como FAQPage. */
  faq?: CalculatorFaq[];
  /** Resposta curta exibida logo abaixo do título, para quem chega pela busca. */
  respostaDireta?: React.ReactNode;
  children: React.ReactNode;
}

const SITE_URL = "https://honorifico.com.br";

/** Modelos de minuta que costumam acompanhar cada cálculo, para ligação interna. */
const RELATED_MINUTAS: Record<string, { to: string; label: string }[]> = {
  "/calculadoras/rescisao-trabalhista": [
    {
      to: "/modelos-de-minutas/reclamacao-trabalhista",
      label: "Modelo de reclamação trabalhista",
    },
    {
      to: "/modelos-de-minutas/acordo-extrajudicial-homologacao",
      label: "Modelo de acordo extrajudicial",
    },
    {
      to: "/calculadoras/correcao-monetaria-juros-lei-14905",
      label: "Atualizar parcelas de pensão em atraso",
    },
  ],
  "/calculadoras/correcao-monetaria-juros-lei-14905": [
    {
      to: "/modelos-de-minutas/peticao-inicial-cobranca",
      label: "Modelo de petição inicial de cobrança",
    },
    {
      to: "/modelos-de-minutas/notificacao-extrajudicial",
      label: "Modelo de notificação extrajudicial",
    },
  ],
  "/calculadoras/prazo-processual": [
    { to: "/modelos-de-minutas/contestacao-civel", label: "Modelo de contestação cível" },
    { to: "/modelos-de-minutas/recurso-apelacao", label: "Modelo de recurso de apelação" },
  ],
  "/calculadoras/custas-tjsp": [
    {
      to: "/modelos-de-minutas/peticao-inicial-cobranca",
      label: "Modelo de petição inicial de cobrança",
    },
    { to: "/modelos-de-minutas/recurso-apelacao", label: "Modelo de recurso de apelação" },
    {
      to: "/calculadoras/correcao-monetaria-juros-lei-14905",
      label: "Atualizar o valor da causa pela Lei 14.905/2024",
    },
  ],
  "/calculadoras/pensao-alimenticia": [
    {
      to: "/modelos-de-minutas/acordo-extrajudicial-homologacao",
      label: "Modelo de acordo extrajudicial",
    },
    {
      to: "/modelos-de-minutas/notificacao-extrajudicial",
      label: "Modelo de notificação extrajudicial",
    },
  ],
  "/calculadoras/validador-cpf-cnpj": [
    {
      to: "/modelos-de-minutas/procuracao-ad-judicia",
      label: "Modelo de procuração ad judicia",
    },
    {
      to: "/modelos-de-minutas/contrato-prestacao-servicos-advocaticios",
      label: "Modelo de contrato de honorários",
    },
  ],
  "/calculadoras/operacoes-datas": [
    {
      to: "/modelos-de-minutas/notificacao-extrajudicial",
      label: "Modelo de notificação extrajudicial",
    },
    { to: "/modelos-de-minutas/contestacao-civel", label: "Modelo de contestação cível" },
    {
      to: "/jurisprudencia/tema/contratos-agrarios",
      label: "Prazo de seis meses para notificar no arrendamento rural",
    },
  ],
};

export function CalculatorLanding({
  title,
  description,
  path,
  keywords,
  features,
  seoTitle,
  seoDescription,
  content,
  faq,
  respostaDireta,
  children,
}: CalculatorLandingProps) {
  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Calculadoras", item: `${SITE_URL}/calculadoras` },
        { "@type": "ListItem", position: 3, name: title, item: `${SITE_URL}${path}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: title,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: `${SITE_URL}${path}`,
      description,
      inLanguage: "pt-BR",
      offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    },
  ];

  const relatedKey = Object.keys(RELATED_MINUTAS).find(
    key => path === key || path.startsWith(`${key}/`),
  );
  const relatedMinutas = relatedKey ? RELATED_MINUTAS[relatedKey] : [];

  if (faq?.length) {
    jsonLd.push(buildFaqJsonLd(faq));
  }

  return (
    <div className="min-h-screen bg-cream text-navy">
      <AppHeader />
      <SEO
        title={seoTitle || `${title} | Honorífico`}
        description={seoDescription || description}
        path={path}
        jsonLd={jsonLd}
      />
      <main className="container px-4 py-12 sm:px-6 md:py-16">
        <div className="max-w-[60ch] space-y-5">
          <h1 className="text-h1 text-navy">{title}</h1>
          <p className="text-body-serif text-navy/80">{description}</p>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-12 lg:col-span-2">
        {respostaDireta ? (
          <section
            aria-labelledby="resposta-direta"
            className="order-2 max-w-[68ch] rounded-lg lg:order-1 border border-cream-dark bg-white p-5 sm:p-6"
          >
            <h2 id="resposta-direta" className="text-h3 text-navy">Resposta direta</h2>
            <div className="mt-3 space-y-3 text-body-serif text-navy/80">{respostaDireta}</div>
          </section>
        ) : null}
            <section className="order-1 lg:order-2">
              <h2 className="text-h3 text-navy">Calcule agora</h2>
              <div className="mt-5 rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
                {children}
              </div>
            </section>

            <section className="order-3 border-t border-cream-dark pt-10">
              <h2 className="text-h2 text-navy">Como funciona</h2>
              <div className="mt-4 max-w-[68ch] space-y-4 text-body-serif text-navy/80 [&_a]:text-navy [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-h3 [&_h2]:text-navy [&_h2]:mt-8">
                <p>O cálculo é livre, sem conta.</p>
                {content}
              </div>
            </section>

            {faq?.length ? (
              <section className="order-3 border-t border-cream-dark pt-10">
                <FaqSection items={faq} />
              </section>
            ) : null}
          </div>

          <aside className="space-y-10">
            <section>
              <h2 className="text-h3 text-navy">O que esta calculadora entrega</h2>
              <ul className="mt-4">
                {features.map(f => (
                  <li key={f} className="border-t border-cream-dark py-3 text-sm text-navy/80">
                    {f}
                  </li>
                ))}
              </ul>
            </section>

            <DocumentosNecessarios path={path} className="border-t border-cream-dark pt-6" />

            <section className="border-t border-cream-dark pt-6">
              <h2 className="text-h3 text-navy">Todas as calculadoras</h2>
              <p className="mt-3 text-sm text-navy/70">
                Correção monetária, prazo processual, custas, rescisão, pensão, datas e validação de
                CPF e CNPJ, no mesmo lugar.
              </p>
              <Link
                to="/calculadoras"
                className="mt-3 inline-block text-navy underline underline-offset-4 hover:text-gold"
              >
                Ver todas
              </Link>
            </section>

            {CALCULADORA_SITUACOES.some(s => s.base === path) && <section className="border-t border-cream-dark pt-6"><h2 className="text-h3 text-navy">Calcular por situação</h2><ul className="mt-4">{CALCULADORA_SITUACOES.filter(s => s.base === path).map(s => <li key={s.path} className="border-t border-cream-dark py-3 text-sm"><Link to={s.path} className="text-navy underline underline-offset-4">{s.title}</Link></li>)}</ul></section>}
            {guiasParaCalculadora(path).length > 0 && (
              <section className="border-t border-cream-dark pt-6">
                <h2 className="text-h3 text-navy">Guias sobre este cálculo</h2>
                <ul className="mt-4">
                  {guiasParaCalculadora(path).map(g => (
                    <li key={g.to} className="border-t border-cream-dark py-3 text-sm">
                      <Link
                        to={g.to}
                        onClick={() => track('calc_guia_clicked', { calculadora: path, guia: g.to })}
                        className="text-navy underline underline-offset-4 hover:text-gold"
                      >
                        {g.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {relatedMinutas.length > 0 && (
              <section className="border-t border-cream-dark pt-6">
                <h2 className="text-h3 text-navy">Modelos que acompanham este cálculo</h2>
                <ul className="mt-4">
                  {relatedMinutas.map(m => (
                    <li key={m.to} className="border-t border-cream-dark py-3 text-sm">
                      <Link
                        to={m.to}
                        className="text-navy underline underline-offset-4 hover:text-gold"
                      >
                        {m.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
