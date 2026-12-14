import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { FonteTable } from "@/components/FonteTable";

const columns = [
  "Honorífico",
  "IA generalista (ChatGPT, Claude, Gemini)",
  "Portal de jurisprudência com IA (Jus IA)",
  "Gestão de escritório (Advbox)",
];

const rows: { label: string; cells: string[] }[] = [
  {
    label: "Origem do precedente",
    cells: [
      "CNJ/DataJud, registro oficial do Judiciário",
      "Vem do modelo, sem registro oficial vinculado",
      "Acervo próprio da plataforma",
      "Não se aplica",
    ],
  },
  {
    label: "Link para conferir na fonte oficial",
    cells: [
      "Sim, para o tribunal de origem",
      "Depende do uso, sem vínculo ao registro oficial",
      "Para o acervo da própria plataforma",
      "Não se aplica",
    ],
  },
  {
    label: "Quando não há decisão",
    cells: [
      "A resposta diz que não encontrou",
      "Pode preencher o vazio",
      "Depende do acervo",
      "Não se aplica",
    ],
  },
  {
    label: "Cálculo com série oficial",
    cells: [
      "Banco Central (SGS), com memória de cálculo mês a mês",
      "Sem série oficial vinculada",
      "Não é o foco",
      "Depende do módulo",
    ],
  },
  {
    label: "Petição a partir dos fatos",
    cells: [
      "Sim, em etapas com aprovação de teses e precedentes",
      "Sim, sem fonte vinculada",
      "Sim, com o acervo da plataforma",
      "Modelos e templates",
    ],
  },
  {
    label: "Verificação das citações depois de gerar",
    cells: [
      "Sim, cada citação é conferida contra o acervo; o não localizado aparece explicitamente",
      "Não há checagem depois de gerar",
      "Depende do fluxo",
      "Não se aplica",
    ],
  },
  {
    label: "Exportação",
    cells: [
      "Petição e memória de cálculo em PDF e Word",
      "Texto para copiar",
      "Depende do plano",
      "Depende do plano",
    ],
  },
];

export default function Comparativo() {
  return (
    <div className="flex min-h-screen flex-col bg-cream font-sans text-navy">
      <SEO
        title="Comparativo de ferramentas"
        description="Comparativo entre o Honorífico, assistentes de IA generalistas, portais de jurisprudência e sistemas de gestão."
        path="/comparativo"
      />
      <AppHeader />

      <main className="flex-1">
        <section className="bg-cream py-12 text-navy md:py-16">
          <div className="container max-w-[1120px] px-4 sm:px-6">
            <header className="max-w-[68ch]">
              <h1 className="max-w-[20ch] text-h1">Por que a fonte importa mais que a ferramenta</h1>
              <p className="mt-6 max-w-[60ch] text-body-serif text-navy/80">
                Toda IA jurídica gera texto. A diferença está no que acontece depois: a IA escreve, o Honorífico confere as citações contra o acervo e sinaliza o que não encontrou.
              </p>
            </header>

            <section id="assinatura-marca" className="mt-12 border-t border-cream-dark pt-10 md:mt-16">
              <h2 className="text-h2 text-navy">A IA escreve. Nós conferimos.</h2>
              <p className="mt-3 font-sans text-base text-navy/70">
                Toda citação, contra o acervo, antes de você protocolar.
              </p>

              <ul className="mt-8 grid max-w-[760px] grid-cols-1 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2">
                <li className="bg-white px-5 py-4 font-sans text-sm text-navy/80">4 de 5 citações verificadas</li>
                <li className="bg-white px-5 py-4 font-sans text-sm text-navy/80">1 não localizada no acervo</li>
              </ul>

              <p className="mt-4 text-note text-navy/60">
                Exemplo de como aparece em cada diagnóstico e petição gerados.
              </p>
            </section>

            <section className="mt-12" aria-label="Comparação entre categorias de ferramentas">
              <div className="overflow-hidden rounded-lg border border-cream-dark bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[960px] border-collapse text-left font-sans text-sm">
                    <thead>
                      <tr className="border-b border-cream-dark bg-cream/60 align-bottom">
                        <th scope="col" className="sticky left-0 bg-cream px-5 py-4 font-medium text-navy/60">Recurso</th>
                        {columns.map((c) => (
                          <th key={c} scope="col" className="px-5 py-4 align-bottom font-medium text-navy">{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.label} className="border-b border-cream-dark last:border-b-0">
                          <th scope="row" className="sticky left-0 bg-white px-5 py-5 align-top font-medium text-navy">{r.label}</th>
                          {r.cells.map((cell, i) => (
                            <td key={i} className={`px-5 py-5 align-top leading-relaxed ${i === 0 ? "text-navy" : "text-navy/70"}`}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="mt-4 max-w-[68ch] text-note text-navy/60">
                As colunas de terceiros descrevem a categoria de ferramenta, não uma auditoria de produto. Verifique as condições atuais em cada serviço.
              </p>
            </section>
          </div>
        </section>

        <section className="border-t border-cream-dark bg-cream py-16 text-navy md:py-24">
          <div className="container max-w-[1120px] px-4 sm:px-6">
            <FonteTable
              title="Sem fonte e com fonte, lado a lado"
              linkLabel="Consultar processos"
              linkTo="/jurisprudencia"
            />
          </div>
        </section>

        <section className="bg-navy py-16 md:py-24">
          <div className="container max-w-[1120px] px-4 text-center sm:px-6">
            <h2 className="text-h2 text-cream">Comece pelo caso que está na sua mesa agora.</h2>
            <div className="mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row">
              <Button asChild size="lg" className="rounded bg-gold text-navy hover:bg-gold-light">
                <Link to="/auth?mode=signup">Criar conta grátis</Link>
              </Button>
              <Link to="/planos" className="text-cream/72 underline underline-offset-4 hover:text-cream">
                Ver planos
              </Link>
            </div>
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
