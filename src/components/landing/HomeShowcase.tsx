export interface ShowcaseDecision {
  tribunal: string;
  tipo: string;
  numeroCnj: string;
  ementa: string;
  relatoria: string;
  sourceUrl: string;
}

const DELIVERIES = [
  { number: "01", label: "Fontes oficiais", title: "Cita a fonte ou avisa que não encontrou", description: "Cada lei é checada no texto do Planalto e cada decisão remete ao acervo do CNJ/DataJud." },
  { number: "02", label: "Memória auditável", title: "Cálculo mês a mês pronto para anexar", description: "Índices oficiais do Banco Central com memória mensal pronta para conferir e exportar." },
  { number: "03", label: "Controle do advogado", title: "Petição para revisar, nunca piloto automático", description: "Você mantém a autoria técnica e decide o que protocolar, com verificação lado a lado." },
];

export function HomeShowcase({ decision }: { decision: ShowcaseDecision }) {
  const sources = [
    { title: "Lei 14.905/2024", origin: "Planalto", detail: "Alterações dos arts. 389 e 406 do Código Civil.", url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14905.htm", link: "Conferir no Planalto" },
    { title: "Série 433, IPCA", origin: "Banco Central", detail: "Série oficial de variação mensal do IPCA.", url: "https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json&dataInicial=01/07/2024&dataFinal=30/09/2024", link: "Conferir série no BCB" },
    { title: "Precedente CNJ/DataJud", origin: decision.tribunal, detail: decision.numeroCnj, url: decision.sourceUrl, link: "Conferir precedente no tribunal" },
  ];

  return (
    <section id="telas" aria-labelledby="home-vitrine-titulo" className="scroll-mt-20 bg-navy py-12 text-cream md:py-14">
      <div className="container mx-auto max-w-[1120px] px-4 sm:px-6">
        <header className="max-w-[68ch]">
          <p className="text-sm font-medium text-cream/72">Da conferência ao documento final</p>
          <h2 id="home-vitrine-titulo" className="mt-2 text-h2 text-cream">Rigor visível em cada entrega</h2>
          <p className="mt-3 text-base leading-relaxed text-cream/75">Sem prometer resultado de causa e sem esconder de onde veio cada citação. Você revisa o texto, confere a origem e exporta pronto para o protocolo.</p>
        </header>

        <div className="mt-7 grid items-stretch gap-5 lg:grid-cols-12">
          <figure className="min-w-0 lg:col-span-8">
            <div className="overflow-hidden rounded-lg border border-cream/20 bg-cream text-navy">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-dark px-4 py-3 text-xs sm:px-5">
                <span className="font-medium">honorifico.com.br</span>
                <span className="text-navy/70">Exportação PDF / Word</span>
              </div>
              <div className="grid gap-4 p-4 sm:grid-cols-12 sm:p-5">
                <article aria-label="Documento ilustrativo com timbre" className="min-w-0 rounded border border-cream-dark bg-card p-4 sm:col-span-7 sm:p-5">
                  <header className="border-b border-cream-dark pb-3">
                    <p className="font-serif text-base font-semibold">Timbre do seu escritório</p>
                    <p className="mt-1 text-xs leading-relaxed text-navy/65">Logo, nome e contatos configuráveis no plano Escritório</p>
                  </header>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-lg font-semibold">Petição, minuta para revisão</h3>
                    <span className="rounded border border-gold/60 bg-gold/10 px-2 py-1 text-[11px] font-medium">Citações conferidas, exemplo</span>
                  </div>
                  <div className="mt-4 space-y-4 font-serif text-sm leading-relaxed">
                    <div>
                      <h4 className="font-semibold">1. Critérios de atualização</h4>
                      <p className="mt-1">A Lei 14.905/2024 alterou as disposições do Código Civil sobre atualização monetária e juros. A aplicação ao caso exige conferir o período e o regime pertinente.</p>
                    </div>
                    <div>
                      <h4 className="font-semibold">2. Memória de cálculo</h4>
                      <p className="mt-1">A memória discrimina os índices e os valores de cada mês. A série 433 do Banco Central permite consultar a variação mensal do IPCA na fonte oficial.</p>
                    </div>
                    <div>
                      <h4 className="font-semibold">3. Conferência do precedente</h4>
                      <p className="mt-1">O acórdão do TJPR trata de rescisão contratual e dever de informação. A pertinência ao caso deve ser avaliada antes de inserir a citação na peça.</p>
                    </div>
                  </div>
                  <p className="mt-5 border-t border-cream-dark pt-3 text-xs leading-relaxed text-navy/65">Texto ilustrativo. Revisão jurídica necessária antes do protocolo.</p>
                </article>

                <aside aria-labelledby="vitrine-verificacao-titulo" className="min-w-0 sm:col-span-5">
                  <h3 id="vitrine-verificacao-titulo" className="font-sans text-sm font-medium">Painel de verificação</h3>
                  <p className="mt-1 text-xs leading-relaxed text-navy/65">Três fontes para conferência neste exemplo.</p>
                  <ul className="mt-3 divide-y divide-cream-dark border-y border-cream-dark">
                    {sources.map((source, index) => (
                      <li key={source.title} className="py-3">
                        <p className="text-[11px] text-navy/60">0{index + 1} / {source.origin}</p>
                        <h4 className="mt-1 text-sm font-medium">{source.title}</h4>
                        <p className={`mt-1 break-words text-xs leading-relaxed text-navy/75 ${index === 2 ? "font-mono" : ""}`}>{source.detail}</p>
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block rounded text-xs font-medium underline underline-offset-4 hover:text-navy/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy">{source.link}</a>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-relaxed text-navy/65">Fonte localizada não certifica vigência nem adequação da tese.</p>
                </aside>
              </div>
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-cream/60">Prévia ilustrativa do formato, não uma conferência ao vivo. Fontes reais; texto e timbre de exemplo.</figcaption>
          </figure>

          <div className="grid gap-3 lg:col-span-4 lg:grid-rows-3 lg:pb-9">
            {DELIVERIES.map((item) => (
              <article key={item.number} className="flex flex-col justify-center rounded-lg border border-cream/20 bg-navy-medium px-5 py-5">
                <p className="flex items-center gap-3 text-xs text-cream/65"><span className="tabular-nums">{item.number}</span><span>{item.label}</span></p>
                <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-cream">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-cream/72">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
