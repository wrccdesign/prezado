import { CUSTAS_PUBLICADOS } from "@/seo/custasTribunais";
import { Link } from "react-router-dom";
import { CALCULADORA_SITUACOES } from "@/seo/calculadoraSituacoes";
import { RESCISAO_SITUACOES, rescisaoPath } from "@/seo/rescisaoSituacoes";
import { CORRECAO_INDICES, correcaoPath } from "@/seo/correcaoIndices";
import { AppHeader } from "@/components/AppHeader";
import { SEO } from "@/components/SEO";
import { AppFooter } from "@/components/AppFooter";

const mainCalculators = [
  { to: "/calculadoras/rescisao-trabalhista", title: "Rescisão trabalhista", desc: "Verbas rescisórias: saldo de salário, férias, 13º, aviso prévio e FGTS." },
  { to: "/calculadoras/pensao-alimenticia", title: "Pensão alimentícia", desc: "Estimativa do valor mensal com base na renda informada." },
  { to: "/calculadoras/correcao-monetaria-juros-lei-14905", title: "Correção monetária e juros", desc: "Atualização por índices oficiais do Banco Central e juros da Lei 14.905/2024." },
  { to: "/calculadoras/prazo-processual", title: "Prazo processual", desc: "Contagem em dias úteis ou corridos, com feriados oficiais e recesso forense." },
  ...CUSTAS_PUBLICADOS.map(t => ({ to: t.path, title: `Custas processuais no ${t.tribunal}`, desc: t.description })),
  { to: "/calculadoras/validador-cpf-cnpj", title: "Validador de CPF e CNPJ", desc: "Conferência dos dígitos verificadores, sem consulta à Receita Federal." },
  { to: "/calculadoras/operacoes-datas", title: "Operações com datas", desc: "Soma de dias, diferença entre datas e informações sobre a data escolhida." },
];

const situacoes = (base: string) => CALCULADORA_SITUACOES.filter(s => s.base === base).map(s => ({ to: s.path, label: s.title }));
const porSituacao = [
  { title: "Prazo processual", items: situacoes("/calculadoras/prazo-processual") },
  { title: "Rescisão trabalhista", items: RESCISAO_SITUACOES.map(s => ({ to: rescisaoPath(s.slug), label: s.title })) },
  { title: "Correção monetária e juros", items: CORRECAO_INDICES.map(i => ({ to: correcaoPath(i.slug), label: i.title })) },
  { title: "Pensão alimentícia", items: situacoes("/calculadoras/pensao-alimenticia") },
];

export default function Calculators() {
  return (
    <div className="min-h-screen bg-cream text-navy">
      <AppHeader />
      <SEO title="Calculadoras Jurídicas | Honorífico" description="Sete ferramentas grátis do Honorífico: custas processuais do TJSP, correção monetária e juros (Lei 14.905/2024), prazos processuais, rescisão trabalhista, pensão alimentícia, validador de CPF/CNPJ e operações com datas." path="/calculadoras" />
      <main className="container max-w-[1120px] px-4 sm:px-6 py-12 md:py-16">
        <div className="max-w-[60ch] space-y-4">
          <h1 className="text-h1 text-navy">Calculadoras de correção, juros, prazos e verbas jurídicas</h1>
          <p className="text-body-serif text-navy/80">
            O cálculo é livre, sem conta. Todo resultado vem com memória de cálculo ou com a lista
            dos dias descartados, para conferência e anexo ao processo.
          </p>
          <p className="text-note text-navy/70">
            Se o cálculo envolve arrendamento rural ou cédula de produto rural, as decisões sobre o
            tema estão na{" "}
            <Link
              to="/jurisprudencia/tema/contratos-agrarios"
              className="text-navy underline underline-offset-4 hover:text-gold"
            >
              página de jurisprudência sobre contratos agrários
            </Link>
            .
          </p>
        </div>

        <section className="mt-12 md:mt-16" aria-labelledby="calculadoras-heading">
          <h2 id="calculadoras-heading" className="text-h2 text-navy">Escolha uma calculadora</h2>
          <ul className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark md:grid-cols-2 lg:grid-cols-3">
            {mainCalculators.map((c, index) => (
              <li key={c.to} className="bg-white">
                <Link
                  to={c.to}
                  className="group flex h-full min-h-56 w-full flex-col items-start bg-white p-6 text-left transition-colors duration-150 hover:bg-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
                >
                  <span className="text-note tabular-nums text-navy/60">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mt-5 text-h3 text-navy">{c.title}</span>
                  <span className="mt-3 text-note leading-relaxed text-navy/70">{c.desc}</span>
                  <span className="mt-auto pt-6 text-sm font-medium text-navy underline-offset-4 group-hover:underline group-focus-visible:underline">Abrir calculadora</span>
                </Link>
              </li>
            ))}
            <li aria-hidden="true" className="hidden bg-white md:block lg:hidden" />
            <li aria-hidden="true" className="hidden bg-white lg:block" />
            <li aria-hidden="true" className="hidden bg-white lg:block" />
          </ul>
          <p className="mt-8 border-t border-cream-dark pt-6 text-note text-navy/70">
            Tem um site ou blog jurídico? As calculadoras podem ser incorporadas.{" "}
            <Link to="/calculadoras/para-seu-site" className="text-navy underline underline-offset-4 hover:text-gold">
              Usar as calculadoras no seu site
            </Link>
          </p>
        </section>

        <section className="mt-12 border-t border-cream-dark pt-10 md:mt-16" aria-labelledby="situacoes-heading">
          <h2 id="situacoes-heading" className="text-h2 text-navy">Calcular por situação</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {porSituacao.map(g => (
              <div key={g.title}>
                <h3 className="text-h3 text-navy">{g.title}</h3>
                <ul className="mt-4">
                  {g.items.map(i => (
                    <li key={i.to} className="border-t border-cream-dark py-3 text-sm">
                      <Link to={i.to} className="text-navy underline underline-offset-4 hover:text-gold">{i.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
