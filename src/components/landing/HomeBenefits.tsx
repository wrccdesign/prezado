import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const benefits = [
  {
    id: "timbre",
    title: "Seu escritório no documento",
    format: "Petição com timbre",
    description: "Adicione logo, nome, endereço e contatos. Exporte a petição em PDF ou Word com a marca do seu escritório.",
    details: [["Cabeçalho", "Logo, nome e contatos"], ["Assinatura", "Nome e OAB"], ["Formatos", "PDF e Word"]],
    note: "Timbre disponível no plano Escritório.",
    action: "Conhecer o plano Escritório",
    to: "/planos",
    example: "Exemplo fictício de petição com timbre",
  },
  {
    id: "memoria",
    title: "Cálculo com memória",
    format: "Memória de cálculo",
    description: "Confira as séries do Banco Central e acompanhe a atualização mês a mês. Exporte a memória de cálculo em PDF ou Word.",
    details: [["Fonte", "Séries do Banco Central"], ["Conferência", "Evolução mês a mês"], ["Formatos", "PDF e Word"]],
    note: "Calcule sem cadastro. Crie uma conta para exportar.",
    action: "Calcular correção e juros",
    to: "/calculadoras/correcao-monetaria-juros-lei-14905",
    example: "Trecho do exemplo de cálculo da Home, não é uma cotação atual",
  },
  {
    id: "resumo",
    title: "Resumo para o cliente",
    format: "Comunicado de andamento",
    description: "Transforme o andamento em uma explicação clara. Revise o texto antes de copiar ou baixar o PDF.",
    details: [["Entrada", "Andamento informado"], ["Revisão", "Texto editável"], ["Entrega", "Texto e PDF"]],
    note: "Requer conta. Cada resumo usa uma mensagem do Chat jurídico.",
    action: "Criar resumo para o cliente",
    to: "/resumo-cliente",
    example: "Exemplo fictício de comunicado, não é um processo real",
  },
];

// Display-only samples: no generation, export or calculation is performed here.
function DocumentExample({ kind }: { kind: string }) {
  if (kind === "memoria") {
    return (
      <>
        <header className="border-b border-navy/25 pb-5">
          <p className="text-note text-navy/75">Honorífico</p>
          <p className="mt-1 font-serif text-xl font-semibold">Memória de cálculo</p>
        </header>
        <dl className="my-6 grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-navy/75">Valor inicial</dt><dd className="mt-1 font-medium tabular-nums">R$ 10.000,00</dd></div>
          <div><dt className="text-navy/75">Data inicial</dt><dd className="mt-1 font-medium tabular-nums">15/01/2024</dd></div>
        </dl>
        <table className="w-full table-fixed text-left text-xs tabular-nums sm:text-sm">
          <caption className="pb-3 text-left text-note text-navy/75">Trecho da evolução mensal</caption>
          <thead><tr className="border-y border-cream-dark"><th scope="col" className="w-1/4 py-3 font-medium">Mês</th><th scope="col" className="py-3 font-medium">Fator</th><th scope="col" className="w-2/5 py-3 text-right font-medium">Saldo corrigido</th></tr></thead>
          <tbody>
            <tr className="border-b border-cream-dark"><td className="py-4">07/2024</td><td>1,061774</td><td className="text-right">R$ 10.617,74</td></tr>
            <tr className="border-b border-cream-dark"><td className="py-4">08/2024</td><td>1,070402</td><td className="text-right">R$ 10.704,02</td></tr>
            <tr className="border-b border-cream-dark"><td className="py-4">09/2024</td><td>1,075112</td><td className="text-right">R$ 10.751,12</td></tr>
          </tbody>
        </table>
        <p className="mt-6 text-note text-navy/75">Fonte: Banco Central, SGS. IPCA, série 433; Taxa Legal, série 29543. O exemplo completo está na seção de memória de cálculo desta página.</p>
      </>
    );
  }

  return (
    <>
      <header className="flex items-center gap-3 border-b border-navy/40 pb-5 sm:gap-4">
        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-navy font-serif text-lg text-cream">EM</span>
        <div>
          <p className="font-serif text-base font-semibold leading-snug sm:text-lg">Escritório modelo, Advocacia</p>
          <p className="mt-1 text-xs leading-relaxed text-navy/75">Identidade ilustrativa, não representa um escritório real</p>
        </div>
      </header>
      {kind === "timbre" ? (
        <div className="mt-6 space-y-5 font-serif text-base leading-relaxed">
          <p className="font-semibold">Excelentíssimo Senhor Doutor Juiz de Direito</p>
          <p>A parte autora requer a concessão de tutela de urgência, nos termos do art. 300 do Código de Processo Civil, diante da probabilidade do direito e do perigo de dano.</p>
          <p>A responsabilidade do fornecedor decorre do art. 14 do Código de Defesa do Consumidor, e as perdas e danos seguem o art. 389 do Código Civil, com atualização monetária e juros.</p>
          <p>Diante do exposto, requer a procedência dos pedidos, com a condenação da parte ré ao pagamento do valor atualizado, conforme a memória de cálculo anexa.</p>
          <p className="border-t border-cream-dark pt-4 text-note font-sans text-navy/75">Trecho ilustrativo. A minuta exige revisão antes do uso.</p>
        </div>
      ) : (
        <div className="mt-6">
          <p className="font-serif text-xl font-semibold">Comunicado de andamento</p>
          <div className="mt-5 space-y-5">
            <div><p className="text-sm font-medium">O que aconteceu</p><p className="mt-2 font-serif text-base leading-relaxed">O perito nomeado pelo juiz entregou o laudo técnico com os cálculos pedidos no processo.</p></div>
            <div className="border-t border-cream-dark pt-4"><p className="text-sm font-medium">O que significa para você</p><p className="mt-2 font-serif text-base leading-relaxed">Agora vamos conferir se os valores e os critérios usados pelo perito respeitaram tudo o que pedimos na ação.</p></div>
            <div className="border-t border-cream-dark pt-4"><p className="text-sm font-medium">Próximos passos</p><p className="mt-2 font-serif text-base leading-relaxed">O prazo indicado no andamento é de 15 dias para manifestação. Vamos preparar a resposta e avisar você assim que protocolarmos.</p></div>
          </div>
        </div>
      )}
    </>
  );
}

export function HomeBenefits() {
  return (
    <section aria-labelledby="home-benefits-title" className="border-y border-cream-dark bg-cream py-16 text-navy md:py-24">
      <div className="container mx-auto max-w-[1120px] px-4 sm:px-6">
        <h2 id="home-benefits-title" className="text-h2 max-w-[34ch]">Da conferência ao documento que você entrega</h2>
        <p className="mt-5 max-w-[60ch] font-serif text-lg leading-relaxed text-navy/75">Petição com timbre, memória de cálculo e resumo para o cliente. Escolha uma entrega para ver o exemplo.</p>
        <Tabs defaultValue="timbre" className="mt-10 overflow-hidden rounded-lg border border-cream-dark bg-card">
          <TabsList aria-label="Entregas do Honorífico" className="grid h-auto w-full grid-cols-3 items-stretch rounded-none border-b border-cream-dark bg-card p-0 text-navy">
            {benefits.map(benefit => (
              <TabsTrigger key={benefit.id} value={benefit.id} className="min-w-0 flex-col items-start justify-start gap-2 whitespace-normal rounded-none border-r border-cream-dark px-3 py-5 text-left text-xs leading-snug text-navy transition-colors duration-150 last:border-r-0 hover:bg-cream focus-visible:z-10 focus-visible:ring-inset focus-visible:ring-navy focus-visible:ring-offset-0 data-[state=active]:bg-navy data-[state=active]:text-cream data-[state=active]:shadow-none sm:px-5 sm:text-sm motion-reduce:transition-none">
                <span>{benefit.title}</span>
                <span className="hidden text-xs font-normal opacity-80 sm:block">{benefit.format}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          {benefits.map(benefit => (
            <TabsContent key={benefit.id} value={benefit.id} className="mt-0 focus-visible:ring-inset focus-visible:ring-navy focus-visible:ring-offset-0">
              <div className="grid lg:grid-cols-12">
                <div className="flex flex-col px-6 py-8 sm:px-9 sm:py-10 lg:col-span-5">
                  <h3 className="text-h3 lg:text-2xl">{benefit.title}</h3>
                  <p className="mt-4 text-body text-navy/75">{benefit.description}</p>
                  <dl className="mt-6 border-t border-cream-dark text-sm">
                    {benefit.details.map(([label, value]) => <div key={label} className="flex justify-between gap-5 border-b border-cream-dark py-4"><dt className="text-navy/75">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}
                  </dl>
                  <div className="mt-auto pt-8 lg:pt-12">
                    <p className="text-note text-navy/75">{benefit.note}</p>
                    <Link to={benefit.to} className="mt-4 inline-flex min-h-11 items-center justify-center rounded border border-navy px-4 py-2.5 text-sm font-medium text-navy transition-colors duration-150 hover:bg-navy hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 motion-reduce:transition-none">{benefit.action}</Link>
                  </div>
                </div>
                <figure className="min-w-0 bg-navy px-4 py-7 sm:px-9 sm:py-10 lg:col-span-7">
                  <figcaption className="mb-4 text-xs leading-relaxed text-cream/80">{benefit.example}</figcaption>
                  <div className="min-h-[470px] rounded border border-cream-dark bg-card px-5 py-7 text-navy sm:px-8 sm:py-8 lg:min-h-[510px]">
                    <DocumentExample kind={benefit.id} />
                  </div>
                </figure>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
