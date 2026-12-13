import { useState } from "react";
import { Link } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { RescisaoCalc } from "@/components/calculators/RescisaoCalc";
import { PensaoCalc } from "@/components/calculators/PensaoCalc";
import { PrazoCalc } from "@/components/calculators/PrazoCalc";
import { CorrecaoCalc } from "@/components/calculators/CorrecaoCalc";
import { CpfCnpjCalc } from "@/components/calculators/CpfCnpjCalc";
import { DateCalc } from "@/components/calculators/DateCalc";
import { CustasCalc } from "@/components/calculators/CustasCalc";
import { AppFooter } from "@/components/AppFooter";

type CalculatorType = null | "rescisao" | "pensao" | "prazo" | "correcao" | "cpfcnpj" | "datas" | "custas";

const mainCalculators = [
  { id: "rescisao" as const, title: "Rescisão trabalhista", desc: "Verbas rescisórias: saldo de salário, férias, 13º, aviso prévio e FGTS." },
  { id: "pensao" as const, title: "Pensão alimentícia", desc: "Estimativa do valor mensal com base na renda informada." },
  { id: "correcao" as const, title: "Correção monetária e juros", desc: "Atualização por índices oficiais do Banco Central e juros da Lei 14.905/2024." },
  { id: "prazo" as const, title: "Prazo processual", desc: "Contagem em dias úteis ou corridos, com feriados oficiais e recesso forense." },
  { id: "custas" as const, title: "Custas processuais no TJSP", desc: "Taxa judiciária com UFESP, piso, teto e isenções, com base legal." },
  { id: "cpfcnpj" as const, title: "Validador de CPF e CNPJ", desc: "Conferência dos dígitos verificadores, sem consulta à Receita Federal." },
  { id: "datas" as const, title: "Operações com datas", desc: "Soma de dias, diferença entre datas e informações sobre a data escolhida." },
];

const calcComponents: Record<string, () => JSX.Element> = {
  rescisao: RescisaoCalc,
  pensao: PensaoCalc,
  prazo: PrazoCalc,
  correcao: CorrecaoCalc,
  cpfcnpj: CpfCnpjCalc,
  datas: DateCalc,
  custas: CustasCalc,
};

export default function Calculators() {
  const [active, setActive] = useState<CalculatorType>(null);

  const ActiveCalc = active ? calcComponents[active] : null;
  const activeInfo = active ? mainCalculators.find(c => c.id === active) : null;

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

        <p className="mt-6 text-note"><Link to="/calculadoras/para-seu-site" className="underline underline-offset-4">Usar as calculadoras no seu site</Link></p>

        {!active && (
          <section className="mt-12 md:mt-16" aria-labelledby="calculadoras-heading">
            <h2 id="calculadoras-heading" className="text-h2 text-navy">Escolha uma calculadora</h2>
            <ul className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark md:grid-cols-2 lg:grid-cols-3">
              {mainCalculators.map((c, index) => (
                <li key={c.id} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setActive(c.id)}
                    className="flex h-full min-h-56 w-full flex-col items-start bg-white p-6 text-left transition-colors duration-150 hover:bg-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
                  >
                    <span className="text-note tabular-nums text-navy/50">{String(index + 1).padStart(2, "0")}</span>
                    <span className="mt-5 text-h3 text-navy">{c.title}</span>
                    <span className="mt-3 text-note leading-relaxed text-navy/70">{c.desc}</span>
                    <span className="mt-auto pt-6 text-sm font-medium text-navy underline underline-offset-4">Abrir calculadora</span>
                  </button>
                </li>
              ))}
              <li aria-hidden="true" className="hidden bg-white md:block lg:hidden" />
              <li aria-hidden="true" className="hidden bg-white lg:block" />
              <li aria-hidden="true" className="hidden bg-white lg:block" />
            </ul>
          </section>
        )}

        {active && activeInfo && (
          <div className="mt-10 space-y-6">
            <Button variant="ghost" size="sm" className="-ml-3" onClick={() => setActive(null)}>
              Voltar às calculadoras
            </Button>
            <section className="overflow-hidden rounded-lg border border-cream-dark bg-white">
              <header className="border-b border-cream-dark px-5 py-5 sm:px-6">
                <h2 className="text-h3 text-navy">{activeInfo.title}</h2>
              </header>
              <div className="p-5 sm:p-6">{ActiveCalc && <ActiveCalc />}</div>
            </section>
          </div>
        )}
      </main>
      <AppFooter />
    </div>
  );
}
