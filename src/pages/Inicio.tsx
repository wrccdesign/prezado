import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { LegalDisclaimer } from "@/components/LegalDisclaimer";
import { UsageSummary } from "@/components/UsageSummary";
import { formatDateBR } from "@/lib/date";
import { useSubscription } from "@/hooks/useSubscription";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { firstDisplayName, analysisDisplayTitle } from "@/lib/recentAnalysis";
import {
  BriefcaseBusiness,
  Calculator,
  FileSearch,
  FileSignature,
  Files,
  MessageCircle,
  MessagesSquare,
  Scale,
  Search,
} from "lucide-react";

type Recente = {
  id: string;
  titulo: string;
  tipo: string;
  data: string;
  para: string;
  arquivo?: string | null;
};

const ATALHOS = [
  {
    to: "/analise",
    titulo: "Meu caso",
    texto: "Envie um documento ou descreva a situação e receba direitos, riscos e próximos passos.",
    icon: FileSearch,
  },
  {
    to: "/jurisprudencia",
    titulo: "Jurisprudência",
    texto: "Busque decisões com link para a fonte no tribunal.",
    icon: Scale,
  },
  {
    to: "/peticao",
    titulo: "Petição",
    texto: "Monte a peça em etapas, com a fundamentação conferida.",
    icon: FileSignature,
  },
  {
    to: "/chat",
    titulo: "Chat jurídico",
    texto: "Tire dúvidas sobre um caso que você já analisou.",
    icon: MessageCircle,
  },
  {
    to: "/calculadoras",
    titulo: "Calculadoras",
    texto: "Correção, prazos, rescisão, pensão e custas, sem limite de uso.",
    icon: Calculator,
  },
  {
    to: "/modelos-de-minutas",
    titulo: "Modelos de minutas",
    texto: "Pontos de partida prontos para editar.",
    icon: Files,
  },
];

const PRIMEIROS_PASSOS = [
  {
    to: "/calculadoras",
    titulo: "Calcular correção ou rescisão",
    texto: "Índices oficiais e memória de cálculo pronta para anexar.",
    icon: Calculator,
  },
  {
    to: "/analise",
    titulo: "Analisar um documento ou caso",
    texto: "Envie o PDF ou descreva a situação e receba direitos, riscos e próximos passos.",
    icon: FileSearch,
  },
  {
    to: "/peticao",
    titulo: "Elaborar uma petição",
    texto: "Monte a peça em etapas, com a fundamentação conferida na fonte.",
    icon: FileSignature,
  },
];

export default function Inicio() {
  const { user } = useAuth();
  const { isLawyer } = useUserProfile();
  const { isAdmin } = useIsAdmin();
  const { isTrial, trialDaysLeft } = useSubscription();
  const [recentes, setRecentes] = useState<Recente[]>([]);
  const [carregou, setCarregou] = useState(false);
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const hoje = new Date().toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo",
  });

  const primeiroNome = (() => {
    const nome =
      (user?.user_metadata?.full_name as string | undefined) ||
      (user?.user_metadata?.name as string | undefined) ||
      "";
    return firstDisplayName(nome);
  })();

  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      const [analyses, petitions] = await Promise.all([
        supabase.from("analyses").select("id, file_name, result, created_at").order("created_at", { ascending: false }).limit(3),
        supabase.from("petitions").select("id, petition_type, created_at").order("created_at", { ascending: false }).limit(3),
      ]);

      const itens: Recente[] = [
        ...(analyses.data ?? []).map((a) => ({
          id: `a-${a.id}`,
          titulo: analysisDisplayTitle(a.result),
          arquivo: a.file_name,
          tipo: "Análise",
          data: a.created_at,
          para: "/historico",
        })),
        ...(petitions.data ?? []).map((p) => ({
          id: `p-${p.id}`,
          titulo: p.petition_type || "Petição",
          tipo: "Petição",
          data: p.created_at,
          para: "/historico",
        })),
      ]
        .sort((x, y) => (x.data < y.data ? 1 : -1))
        .slice(0, 3);

      if (ativo) {
        setRecentes(itens);
        setCarregou(true);
      }
    };
    carregar();
    return () => {
      ativo = false;
    };
  }, [user?.id]);

  const atalhos = [
    ...ATALHOS,
    {
      to: "/conferir-protocolo",
      titulo: "Confira antes de protocolar",
      texto: "Confira referências de lei, prazos e valores da minuta, com fontes e limites explícitos.",
      icon: BriefcaseBusiness,
    },
    ...(isLawyer || isAdmin
      ? [{
          to: "/resumo-cliente",
          titulo: "Resumo para o cliente",
          texto: "Explique o andamento do processo em linguagem simples, pronto para enviar.",
          icon: MessagesSquare,
        }]
      : []),
    ...(isLawyer
      ? [{
          to: "/painel-advogado",
          titulo: "Painel do advogado",
          texto: "Clientes, petições e modelos do escritório.",
          icon: BriefcaseBusiness,
        }]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <SEO
        title="Início | Honorífico"
        description="Por onde começar: seu caso, jurisprudência, petição, chat e calculadoras."
        path="/"
      />
      <LegalDisclaimer />

      <main className="flex-1 bg-cream">
        <div className="container max-w-[1120px] px-4 py-10 sm:px-6 md:py-14">
        <header className="mb-10 border-b border-border pb-8 md:mb-12 md:pb-10">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h1 className="text-h2 text-navy">
              {primeiroNome ? `Olá, ${primeiroNome}.` : "Olá."}
            </h1>
            <p className="text-note text-navy/55">{hoje}</p>
          </div>
          <p className="mt-3 max-w-[60ch] text-body-serif text-navy/70">
            Comece pelo caso que está na sua mesa agora, ou escolha uma das ferramentas abaixo.
          </p>
          {isTrial && (
            <p className="mt-4 max-w-[60ch] text-note text-navy/60">
              Teste do plano Profissional com todas as ferramentas liberadas,{" "}
              {trialDaysLeft === 1 ? "último dia" : `${trialDaysLeft} dias restantes`}. Sem cobrança
              automática ao fim do período.
            </p>
          )}
          <form
            role="search"
            className="mt-6 flex max-w-3xl flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              const q = busca.trim();
              if (q) navigate(`/jurisprudencia?q=${encodeURIComponent(q)}`, { state: { autoSearch: true } });
            }}
          >
            <label htmlFor="busca-inicio" className="sr-only">Buscar jurisprudência</label>
            <div className="relative flex-1">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/40" />
              <input
                id="busca-inicio"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar jurisprudência por tese, tema ou número CNJ"
                className="h-12 w-full rounded border border-border bg-card pl-10 pr-3 text-base text-navy placeholder:text-navy/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <button type="submit" className="h-12 rounded bg-gold px-6 text-base font-medium text-navy transition-colors duration-150 hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Buscar
            </button>
          </form>
          <ul className="mt-4 flex flex-wrap gap-2">
            {[
              { to: "/analise", t: "Analisar um documento" },
              { to: "/peticao", t: "Redigir uma petição" },
              { to: "/calculadoras/correcao-monetaria-juros-lei-14905/taxa-legal", t: "Calcular com a Taxa Legal" },
            ].map((c) => (
              <li key={c.to}>
                <Link to={c.to} className="inline-flex h-9 items-center rounded border border-navy/25 px-3 text-sm text-navy transition-colors duration-150 hover:border-navy hover:bg-card">
                  {c.t}
                </Link>
              </li>
            ))}
          </ul>
        </header>

        {carregou && recentes.length === 0 && (
          <section className="mb-12 md:mb-16">
            <div className="max-w-2xl">
              <h2 className="text-h2 text-navy">Comece por aqui</h2>
              <p className="mt-2 text-body-serif text-navy/70">
                Três caminhos que resolvem algo hoje. O resultado fica salvo para você continuar depois.
              </p>
            </div>
            <ol className="mt-6 divide-y divide-border border-y border-border">
              {PRIMEIROS_PASSOS.map((p, i) => {
                const Icon = p.icon;
                return (
                  <li key={p.to}>
                    <Link
                      to={p.to}
                      className="group grid grid-cols-[auto_1fr] items-start gap-x-4 py-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[auto_auto_1fr] sm:items-center sm:gap-x-5"
                    >
                      <span className="text-note tabular-nums text-navy/45">{i + 1}</span>
                      <span className="hidden h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-navy transition-colors duration-150 group-hover:border-gold group-hover:text-gold sm:flex">
                        <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span className="block">
                        <span className="block font-serif text-xl font-medium text-navy transition-colors duration-150 group-hover:text-gold">
                          {p.titulo}
                        </span>
                        <span className="mt-1 block max-w-[52ch] text-sm leading-relaxed text-navy/65">
                          {p.texto}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        )}


        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-12 lg:col-span-8">
            {recentes.length > 0 && (
              <section>
                <div className="flex items-end justify-between gap-6 border-b border-border pb-3">
                  <h2 className="text-h3 text-navy">Continuar de onde parou</h2>
                  <Link to="/historico" className="shrink-0 text-sm font-medium text-navy underline decoration-navy/30 underline-offset-4 transition-colors hover:decoration-gold">
                    Ver histórico
                  </Link>
                </div>
                <ul className="divide-y divide-border overflow-hidden rounded-lg border-x border-b border-border bg-card">
                  {recentes.map((r) => {
                    const RecentIcon = r.tipo === "Petição" ? FileSignature : FileSearch;
                    return (
                      <li key={r.id}>
                        <Link
                          to={r.para}
                          className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-4 transition-colors duration-150 hover:bg-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5"
                        >
                          <span className="flex h-10 w-10 items-center justify-center rounded border border-border bg-cream text-navy/70">
                            <RecentIcon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
                          </span>
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="rounded border border-navy/20 px-1.5 py-0.5 text-xs font-medium text-navy/70">{r.tipo}</span>
                              <span className="line-clamp-1 font-medium text-navy">{r.titulo}</span>
                            </span>
                            <span className="mt-1 block truncate text-note tabular-nums text-navy/55">
                              {r.arquivo ? `${r.arquivo}, ` : ""}{formatDateBR(r.data)}
                            </span>
                          </span>
                          <span className="hidden text-sm font-medium text-navy underline decoration-navy/30 underline-offset-4 group-hover:decoration-gold sm:inline">
                            Retomar
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <section>
              <h2 className="text-h2 text-navy">Análise e redação</h2>
              <p className="mt-2 max-w-[60ch] text-body-serif text-navy/70">
                O documento analisado vira a base da peça: contestação a partir da inicial, apelação a partir da sentença.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {atalhos.slice(0, 3).filter((x) => x.to !== "/jurisprudencia").map((a) => {
                  const Icon = a.icon;
                  return (
                    <Link
                      key={a.to}
                      to={a.to}
                      className="group flex flex-col rounded-lg border border-border border-t-navy border-t-2 bg-card p-6 transition-colors duration-150 hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icon aria-hidden="true" className="h-6 w-6 text-navy" strokeWidth={1.5} />
                      <span className="mt-5 font-serif text-2xl font-medium text-navy">{a.titulo}</span>
                      <span className="mt-2 text-sm leading-relaxed text-navy/65">{a.texto}</span>
                      <span className="mt-6 text-sm font-medium text-navy underline decoration-navy/30 underline-offset-4 group-hover:decoration-gold">
                        {a.to === "/analise" ? "Analisar documento" : "Redigir peça"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-h3 text-navy">Consultas e ferramentas</h2>
              <ul className="mt-4 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
                {atalhos.filter((x) => x.to !== "/analise" && x.to !== "/peticao").map((a) => {
                  const Icon = a.icon;
                  return (
                    <li key={a.to} className="bg-card">
                      <Link to={a.to} className="group flex h-full items-start gap-4 p-5 transition-colors duration-150 hover:bg-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                        <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-navy/60 group-hover:text-navy" strokeWidth={1.75} />
                        <span>
                          <span className="block font-medium text-navy">{a.titulo}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-navy/60">{a.texto}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <UsageSummary />
            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="font-serif text-lg font-medium text-navy">Acessos rápidos</h2>
              {[
                { t: "Calculadoras", itens: [
                  { to: "/calculadoras/correcao-monetaria-juros-lei-14905", t: "Correção e juros, Lei 14.905" },
                  { to: "/calculadoras/prazo-processual", t: "Prazo processual em dias úteis" },
                  { to: "/calculadoras/rescisao-trabalhista", t: "Rescisão trabalhista" },
                ]},
                { t: "Minutas", itens: [
                  { to: "/modelos-de-minutas/contestacao-civel", t: "Contestação cível" },
                  { to: "/modelos-de-minutas/recurso-apelacao", t: "Recurso de apelação" },
                  { to: "/modelos-de-minutas/contrato-prestacao-servicos-advocaticios", t: "Contrato de honorários" },
                ]},
              ].map((g) => (
                <div key={g.t} className="mt-4 border-t border-border pt-4">
                  <h3 className="text-note text-navy/55">{g.t}</h3>
                  <ul className="mt-2 space-y-2">
                    {g.itens.map((i) => (
                      <li key={i.to}>
                        <Link to={i.to} className="text-sm text-navy underline decoration-transparent underline-offset-4 transition-colors hover:decoration-gold">{i.t}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </aside>
        </div>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
