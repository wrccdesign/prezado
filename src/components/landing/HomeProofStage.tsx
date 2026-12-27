import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ShowcaseDecision } from "./HomeShowcase";

interface MemoryRow {
  mes: string;
  indice: string;
  saldo: string;
}

export function HomeProofStage({ decision, rows }: { decision: ShowcaseDecision; rows: MemoryRow[] }) {
  const documentClass = "mt-5 rounded border border-cream-dark bg-card p-5 text-navy focus-visible:ring-cream sm:p-6";
  const tabClass = "min-h-11 rounded-none border-b-2 border-transparent px-0 pb-3 text-sm text-cream/70 transition-colors duration-150 data-[state=active]:border-cream data-[state=active]:bg-transparent data-[state=active]:text-cream data-[state=active]:shadow-none focus-visible:ring-cream";

  return (
    <aside aria-labelledby="home-prova-titulo" className="min-w-0 rounded-lg border border-cream/15 bg-navy p-5 text-cream sm:p-7">
      <h2 id="home-prova-titulo" className="font-serif text-2xl font-medium leading-tight sm:text-[1.75rem]">Verificação na fonte oficial</h2>
      <Tabs defaultValue="precedente" className="mt-5 min-w-0">
        <TabsList aria-label="Exemplos de fontes oficiais" className="h-auto w-full justify-start gap-5 rounded-none border-b border-cream/20 bg-transparent p-0">
          <TabsTrigger value="precedente" className={tabClass}>Precedente CNJ</TabsTrigger>
          <TabsTrigger value="memoria" className={tabClass}>Memória de cálculo</TabsTrigger>
        </TabsList>
        <TabsContent value="precedente" className={documentClass}>
          <article aria-label="Exemplo de precedente">
            <h3 className="text-sm font-medium">{decision.tribunal}</h3>
            <p className="mt-2 break-all font-mono text-xs leading-relaxed">{decision.numeroCnj}</p>
            <p className="mt-6 font-serif text-lg leading-relaxed">{decision.ementa}</p>
            <div className="mt-6 border-t border-cream-dark pt-4">
              <p className="text-xs leading-relaxed text-navy/75">{decision.relatoria}</p>
              <a href={decision.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy">Ver fonte no tribunal</a>
            </div>
          </article>
        </TabsContent>
        <TabsContent value="memoria" className={documentClass}>
          <article aria-label="Exemplo de memória de cálculo">
            <h3 className="text-sm font-medium">Memória de cálculo</h3>
            <p className="mt-2 text-sm leading-relaxed text-navy/75">R$ 10.000,00 desde 15/01/2024</p>
            <table className="mt-6 w-full text-left text-xs tabular-nums sm:text-sm">
              <caption className="sr-only">Recorte histórico de três meses, com regime e saldo corrigido</caption>
              <thead><tr className="border-y border-cream-dark"><th scope="col" className="py-3 font-medium">Mês</th><th scope="col" className="px-2 py-3 font-medium">Regime</th><th scope="col" className="py-3 text-right font-medium">Saldo</th></tr></thead>
              <tbody>{rows.map(row => <tr key={row.mes} className="border-b border-cream-dark"><td className="py-3 align-top">{row.mes}</td><td className="px-2 py-3 align-top leading-relaxed">{row.mes === "07/2024" ? "Selic" : row.mes === "08/2024" ? "Transição" : "IPCA + TL"}</td><td className="whitespace-nowrap py-3 text-right align-top">{row.saldo}</td></tr>)}</tbody>
            </table>
            <div className="mt-5">
              <p className="text-xs text-navy/75">Saldo corrigido em 09/2024, sem juros</p>
              <p className="mt-2 font-serif text-2xl font-medium tabular-nums">{rows[rows.length - 1].saldo}</p>
              <p className="mt-3 text-xs leading-relaxed text-navy/75">Lei 14.905/2024, SGS 433 e 29543. Em 30/08/2024: Selic passa a IPCA + Taxa Legal (TL).</p>
            </div>
          </article>
        </TabsContent>
      </Tabs>
      <p className="mt-4 text-xs leading-relaxed text-cream/70">Exemplos: precedente existente e cálculo histórico. Não é uma consulta ao vivo.</p>
    </aside>
  );
}
