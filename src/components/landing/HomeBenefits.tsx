import { Link } from "react-router-dom";

const benefits = [
  {
    id: "timbre",
    title: "Seu escritório no documento",
    description: "Adicione logo, nome, endereço e contatos. Exporte a petição em PDF ou Word com a marca do seu escritório.",
    note: "Timbre disponível no plano Escritório.",
    action: "Conhecer o plano Escritório",
    to: "/planos",
  },
  {
    id: "memoria",
    title: "Cálculo com memória",
    description: "Confira as séries do Banco Central e acompanhe a atualização mês a mês. Exporte a memória de cálculo em PDF ou Word.",
    note: "Calcule sem cadastro. Crie uma conta para exportar.",
    action: "Calcular correção e juros",
    to: "/calculadoras/correcao-monetaria-juros-lei-14905",
  },
  {
    id: "resumo",
    title: "Resumo para o cliente",
    description: "Transforme o andamento em uma explicação clara. Revise o texto antes de copiar ou baixar o PDF.",
    note: "Requer conta. Cada resumo usa uma mensagem do Chat jurídico.",
    action: "Criar resumo para o cliente",
    to: "/resumo-cliente",
  },
];

// Structural previews only: no invented identity, legal text or calculation result.
function DocumentPreview({ kind }: { kind: string }) {
  return (
    <div className="mx-5 mt-5 flex h-64 flex-col items-center justify-end overflow-hidden rounded bg-navy px-5 pt-6 sm:mx-6 sm:mt-6">
      <div aria-hidden="true" className="h-48 w-full max-w-[280px] shrink-0 overflow-hidden rounded-t border border-cream-dark bg-card px-5 pt-5 text-navy motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out motion-safe:group-hover:-translate-y-1.5 motion-safe:group-focus-within:-translate-y-1.5">
        {kind === "timbre" ? (
          <>
            <div className="flex items-center gap-3 border-b border-cream-dark pb-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-navy/20 bg-cream text-xs text-navy/70">Logo</span>
              <div><p className="font-serif text-sm leading-snug">Nome do escritório</p><p className="mt-1 text-xs text-navy/60">Endereço e contatos</p></div>
            </div>
            <p className="mt-4 font-serif text-base">Petição</p>
            <div className="mt-3 space-y-2.5"><div className="h-px w-full bg-navy/15" /><div className="h-px w-full bg-navy/15" /><div className="h-px w-3/4 bg-navy/15" /></div>
          </>
        ) : kind === "memoria" ? (
          <>
            <p className="font-serif text-base">Memória de cálculo</p>
            <p className="mt-1 text-xs text-navy/60">Séries do Banco Central</p>
            <table className="mt-4 w-full text-left text-xs"><thead><tr className="border-y border-cream-dark"><th className="py-2 font-medium">Mês</th><th className="py-2 font-medium">Índice</th><th className="py-2 font-medium text-right">Valor</th></tr></thead><tbody>{["Período inicial", "Mês seguinte", "Total"].map(label => <tr key={label} className="border-b border-cream-dark"><td className="py-2">{label}</td><td><span className="block h-px w-5 bg-navy/20" /></td><td><span className="ml-auto block h-px w-7 bg-navy/20" /></td></tr>)}</tbody></table>
          </>
        ) : (
          <>
            <p className="font-serif text-base">Comunicado de andamento</p>
            {["O que aconteceu", "O que significa", "Próximos passos"].map(label => <div key={label} className="mt-3 border-t border-cream-dark pt-2"><p className="text-xs font-medium">{label}</p><div className="mt-2 h-px w-4/5 bg-navy/15" /></div>)}
          </>
        )}
      </div>
      <p className="shrink-0 py-3 text-center text-xs text-cream/60">Demonstração de formato</p>
    </div>
  );
}

export function HomeBenefits() {
  return (
    <section aria-labelledby="home-benefits-title" className="border-y border-cream-dark bg-cream py-16 text-navy md:py-24">
      <div className="container mx-auto max-w-[1120px] px-4 sm:px-6">
        <h2 id="home-benefits-title" className="text-h2 max-w-[34ch]">Da conferência ao documento que você entrega</h2>
        <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark lg:grid-cols-3">
          {benefits.map(benefit => (
            <article key={benefit.id} aria-labelledby={`benefit-${benefit.id}`} className="group flex min-w-0 flex-col bg-card">
              <DocumentPreview kind={benefit.id} />
              <div className="flex flex-1 flex-col px-6 pb-6 pt-7 sm:px-7 sm:pb-7">
                <h3 id={`benefit-${benefit.id}`} className="text-h3">{benefit.title}</h3>
                <p className="mt-3 text-body text-navy/75">{benefit.description}</p>
                <div className="mt-auto pt-7">
                  <div className="border-t border-cream-dark pt-4">
                    <p className="text-note text-navy/60 lg:min-h-[3.8rem]">{benefit.note}</p>
                    <Link to={benefit.to} className="mt-2 inline-flex min-h-11 items-center rounded text-sm font-medium text-navy underline decoration-navy/30 underline-offset-4 transition-colors duration-150 hover:decoration-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{benefit.action}</Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}