import type { ShowcaseDecision } from "./HomeShowcase";

interface MemoryRow {
  mes: string;
  indice: string;
  saldo: string;
}

export function HomeProofStage({ decision, rows }: { decision: ShowcaseDecision; rows: MemoryRow[] }) {
  return (
    <aside aria-labelledby="home-prova-titulo" className="min-w-0 rounded-lg border border-cream/15 bg-navy p-3 text-cream sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-cream/15 pb-3">
        <h2 id="home-prova-titulo" className="font-sans text-base font-medium">Verificação na fonte oficial</h2>
        <span className="rounded border border-cream/25 px-2 py-1 text-xs text-cream/80">CNJ/DataJud + Séries BCB</span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <article className="flex min-w-0 flex-col rounded border border-cream-dark bg-card p-3 text-navy">
          <span className="self-start rounded border border-cream-dark bg-cream px-2 py-1 text-xs font-medium">Fonte localizada</span>
          <h3 className="mt-3 font-sans text-sm font-medium">{decision.tribunal}</h3>
          <p className="mt-1 break-all font-mono text-xs leading-relaxed">{decision.numeroCnj}</p>
          <p className="mt-2 flex-1 font-serif text-sm leading-relaxed">Direito civil e do consumidor. Rescisão contratual. Dever de informação. Cláusula penal afastada. Provimento.</p>
          <div className="mt-3 border-t border-cream-dark pt-3">
            <p className="text-xs leading-relaxed text-navy/75">{decision.relatoria}</p>
            <a href={decision.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy">Ver fonte no tribunal</a>
          </div>
        </article>
        <article className="flex min-w-0 flex-col rounded border border-cream-dark bg-card p-3 text-navy">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded border border-cream-dark bg-cream px-2 py-1 text-xs font-medium">Lei 14.905/2024</span>
            <span className="rounded border border-cream-dark px-2 py-1 text-xs font-medium">BCB</span>
          </div>
          <h3 className="mt-3 font-sans text-sm font-medium">Memória de cálculo</h3>
          <p className="mt-1 text-xs leading-relaxed text-navy/75">R$ 10.000,00 desde 15/01/2024</p>
          <table className="mt-3 w-full text-left text-xs tabular-nums">
            <caption className="sr-only">Recorte histórico de três meses, com regime e saldo corrigido</caption>
            <thead><tr className="border-y border-cream-dark"><th className="py-1.5 font-medium">Mês</th><th className="px-1 py-1.5 font-medium">Regime</th><th className="py-1.5 text-right font-medium">Saldo</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.mes} className="border-b border-cream-dark"><td className="py-1.5 align-top">{row.mes}</td><td className="px-1 py-1.5 align-top leading-relaxed">{row.mes === "07/2024" ? "Selic" : row.mes === "08/2024" ? "Transição" : "IPCA + TL"}</td><td className="py-1.5 text-right align-top whitespace-nowrap">{row.saldo}</td></tr>)}</tbody>
          </table>
          <div className="mt-auto pt-2">
            <p className="text-xs text-navy/75">Saldo corrigido em 09/2024, sem juros</p>
            <p className="mt-1 font-serif text-xl font-medium tabular-nums">{rows[rows.length - 1].saldo}</p>
            <p className="mt-1 text-xs leading-relaxed text-navy/75">SGS 433 e 29543. Em 30/08/2024: Selic passa a IPCA + Taxa Legal (TL).</p>
          </div>
        </article>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-cream/80">Exemplos: precedente existente e cálculo histórico. Não é uma consulta ao vivo.</p>
    </aside>
  );
}