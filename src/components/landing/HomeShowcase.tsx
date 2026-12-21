import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export interface ShowcaseDecision {
  tribunal: string;
  tipo: string;
  numeroCnj: string;
  ementa: string;
  relatoria: string;
  sourceUrl: string;
}

type TabId = "resumo" | "checklist" | "fonte";

const TABS: { id: TabId; label: string; path: string }[] = [
  { id: "resumo", label: "1. Resumo para o cliente", path: "honorifico.com.br/resumo-cliente" },
  { id: "checklist", label: "2. Checklist de pendências", path: "honorifico.com.br/diagnostico" },
  { id: "fonte", label: "3. Jurisprudência com fonte oficial", path: "honorifico.com.br/jurisprudencia" },
];

const CHECKLIST_EXEMPLO = [
  { status: "ok" as const, texto: "Comprovante de residência atualizado anexado ao dossiê" },
  { status: "pendente" as const, texto: "Juntar cópia legível do contrato e aditivos assinados" },
  { status: "pendente" as const, texto: "Indicar testemunhas e documentos de prova antes do protocolo" },
];

export function HomeShowcase({ decision }: { decision: ShowcaseDecision }) {
  const [tab, setTab] = useState<TabId>("resumo");
  const atual = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <section id="telas" className="scroll-mt-20 bg-cream text-navy border-b border-cream-dark py-14 md:py-20">
      <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
        <div className="max-w-[64ch]">
          <h2 className="text-h2 text-navy">Veja a ferramenta funcionando por dentro</h2>
          <p className="mt-3 text-body-serif text-navy/75">
            Alterne entre as telas para conferir como o Honorífico traduz andamentos, aponta pendências antes da petição e vincula decisões ao tribunal de origem.
          </p>
        </div>

        <div role="tablist" aria-label="Telas do Honorífico" className="mt-8 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const ativo = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={ativo}
                aria-controls={`showcase-panel-${t.id}`}
                id={`showcase-tab-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`rounded px-4 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  ativo
                    ? "bg-navy text-cream border border-navy"
                    : "bg-card text-navy border border-cream-dark hover:border-navy/40"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 overflow-hidden rounded-lg border border-cream-dark bg-card">
          <div className="flex items-center gap-3 border-b border-cream-dark bg-cream/60 px-4 py-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-navy/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-navy/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-navy/20" />
            </div>
            <span className="truncate rounded bg-cream px-3 py-1 font-mono text-xs text-navy/65">
              {atual.path}
            </span>
          </div>

          {tab === "resumo" && (
            <div id="showcase-panel-resumo" role="tabpanel" aria-labelledby="showcase-tab-resumo" className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-lg border border-cream-dark bg-cream/40 p-5 lg:col-span-5">
                <div>
                  <p className="text-sm font-medium text-navy/70">Andamento colado do tribunal</p>
                  <p className="mt-3 rounded border border-cream-dark bg-card p-3.5 font-mono text-xs leading-relaxed text-navy/85">
                    DJEN 18/12/2026. Intimação expedida. Ato ordinatório praticado. Ficam as partes intimadas para manifestação acerca do laudo pericial contábil juntado às fls. 342/365 no prazo comum de 15 (quinze) dias, sob pena de preclusão.
                  </p>
                </div>
                <div className="mt-5 space-y-1.5 border-t border-cream-dark pt-4 text-note text-navy/65">
                  <p>Nome do cliente e número do processo ficam só no seu navegador.</p>
                  <p>Cada frase pode ser editada antes de copiar ou baixar o PDF.</p>
                </div>
              </div>

              <div className="rounded-lg border border-cream-dark bg-card p-5 sm:p-6 lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-cream-dark pb-3">
                  <div>
                    <p className="font-serif text-base font-semibold text-navy">Escritório modelo, Advocacia</p>
                    <h3 className="text-h3 text-navy mt-0.5">Comunicado de andamento</h3>
                  </div>
                  <span className="font-mono text-xs text-navy/60">Proc. 5001234-56.2026.8.26.0100</span>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <p className="text-xs font-medium text-navy/60">1. O que aconteceu</p>
                    <p className="mt-1 font-serif text-sm leading-relaxed text-navy">
                      O perito nomeado pelo juiz entregou o laudo técnico com os cálculos pedidos no processo.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-navy/60">2. O que significa para você</p>
                    <p className="mt-1 font-serif text-sm leading-relaxed text-navy">
                      Agora vamos conferir se os valores e os critérios usados pelo perito respeitaram tudo o que pedimos na ação.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-navy/60">3. Próximos passos</p>
                    <p className="mt-1 font-serif text-sm leading-relaxed text-navy">
                      O prazo indicado no andamento é de 15 dias para manifestação. Vamos preparar a resposta e avisar você assim que protocolarmos.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-cream-dark pt-4">
                  <div className="flex flex-wrap gap-2 text-xs text-navy/70">
                    <span className="rounded border border-cream-dark bg-cream/60 px-2.5 py-1">Copiar para WhatsApp</span>
                    <span className="rounded border border-cream-dark bg-cream/60 px-2.5 py-1">Baixar PDF com timbre</span>
                  </div>
                  <Button asChild size="sm" className="rounded bg-gold text-navy hover:bg-gold-light">
                    <Link to="/resumo-cliente">Testar o Resumo para o cliente</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {tab === "checklist" && (
            <div id="showcase-panel-checklist" role="tabpanel" aria-labelledby="showcase-tab-checklist" className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12">
              <div className="rounded-lg border border-cream-dark bg-card p-5 sm:p-6 lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-cream-dark pb-3">
                  <h3 className="text-h3 text-navy">O que ainda falta</h3>
                  <span className="rounded bg-warning/15 px-2.5 py-0.5 text-xs font-medium text-navy">2 pendências em aberto</span>
                </div>
                <p className="mt-3 text-note text-navy/70">
                  Pontos sugeridos a partir do Diagnóstico e da Análise de documentos. Suas marcações ficam salvas no Histórico do caso.
                </p>
                <ul className="mt-4 divide-y divide-cream-dark border-t border-cream-dark">
                  {CHECKLIST_EXEMPLO.map((item) => (
                    <li key={item.texto} className="flex items-start gap-3 py-3 text-sm text-navy">
                      <span
                        className={`mt-0.5 shrink-0 rounded px-2 py-0.5 text-xs font-medium ${
                          item.status === "ok"
                            ? "bg-success/15 text-success"
                            : "bg-warning/15 text-navy"
                        }`}
                      >
                        {item.status === "ok" ? "Conferido" : "Pendente"}
                      </span>
                      <span className={item.status === "ok" ? "line-through text-navy/55" : "text-navy"}>
                        {item.texto}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between rounded-lg border border-cream-dark bg-cream/40 p-5 sm:p-6 lg:col-span-5">
                <div>
                  <h3 className="text-h3 text-navy">Aviso antes de gerar a petição</h3>
                  <p className="mt-3 text-body-serif text-navy/75">
                    Quando há pontos ainda sem marcação, o Honorífico avisa antes da redação da peça para você decidir se confere agora ou segue adiante.
                  </p>
                  <p className="mt-4 rounded border border-warning/50 bg-card p-3.5 text-note text-navy/80">
                    A lista é um apoio de conferência, não substitui a revisão jurídica nem certifica que o caso esteja completo.
                  </p>
                </div>
                <div className="mt-6">
                  <Button asChild size="sm" className="rounded bg-gold text-navy hover:bg-gold-light">
                    <Link to="/diagnostico">Abrir Diagnóstico</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {tab === "fonte" && (
            <div id="showcase-panel-fonte" role="tabpanel" aria-labelledby="showcase-tab-fonte" className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12">
              <article className="rounded-lg border border-cream-dark border-t-[3px] border-t-gold bg-card p-5 sm:p-6 lg:col-span-7">
                <p className="text-sm font-medium text-navy">{decision.tribunal}, {decision.tipo}</p>
                <p className="mt-1 font-mono text-note text-navy/65">{decision.numeroCnj}</p>
                <p className="mt-3 font-serif text-base leading-relaxed text-navy">{decision.ementa}</p>
                <p className="mt-3 text-note text-navy/60">{decision.relatoria}</p>
                <div className="mt-4 border-t border-cream-dark pt-3 text-sm">
                  <a href={decision.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-4 hover:text-gold">
                    Ver fonte no tribunal
                  </a>
                </div>
              </article>

              <div className="flex flex-col justify-between rounded-lg border border-cream-dark bg-cream/40 p-5 sm:p-6 lg:col-span-5">
                <div>
                  <h3 className="text-h3 text-navy">Fonte auditável ou aviso claro</h3>
                  <p className="mt-3 text-body-serif text-navy/75">
                    Cada precedente retornado traz tribunal, número CNJ e link direto para conferir o inteiro teor. Quando não há decisão correspondente na busca, a resposta informa isso sem inventar julgado.
                  </p>
                </div>
                <div className="mt-6">
                  <Button asChild size="sm" className="rounded bg-gold text-navy hover:bg-gold-light">
                    <Link to="/jurisprudencia">Consultar processos e decisões</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}