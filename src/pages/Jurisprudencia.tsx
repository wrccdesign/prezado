import { Fragment, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams, Link } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { SEO } from "@/components/SEO";
import { AppFooter } from "@/components/AppFooter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Check } from "lucide-react";
import { formatCitation } from "@/lib/citation";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { notifyUsageConsumed } from "@/hooks/useUsage";
import { formatDateBR } from "@/lib/date";
import { SELO_STJ, citacaoStj, linhaStj, nomeProprio, processoStj, stjCabeNosFiltros, type StjAcordao } from "@/lib/stjAcordaos";
import { buscarAcordaosStj } from "@/lib/stjAcordaosApi";
import { buscarDecisoesCuradas, formatCnj, instanciaLabel, linkFonteConfiavel, relatorExibivel, sumulaRelevante } from "@/lib/jurisprudencia";

interface Decision {
  id: string;
  tribunal: string | null;
  instancia: string | null;
  uf: string | null;
  comarca: string | null;
  numero_processo: string | null;
  data_decisao: string | null;
  relator: string | null;
  orgao_julgador: string | null;
  tipo_decisao: string | null;
  resultado: string | null;
  resultado_descricao: string | null;
  temas_juridicos: string[];
  ramos_direito: string[];
  ementa: string | null;
  resumo_ia: string | null;
  comarca_pequena: boolean;
  upvotes: number;
  view_count: number;
  score_utilidade: number;
  source_url: string | null;
  created_at: string;
  rank: number;
}

interface Sumula {
  id: string;
  tribunal: string;
  tipo: string;
  numero: number;
  enunciado: string;
  area: string | null;
  source_url: string | null;
}

interface SearchResponse {
  results: Decision[];
  sumulas?: Sumula[];
  ai_expansion: {
    query_expandida: string;
    keywords: string[];
    consultas_alternativas: string[];
    intencao_detectada: string;
  } | null;
  query_used: string;
  total: number;
  guest_preview?: boolean;
  related?: boolean;

}

const TRIBUNAIS = [
  "STJ",
  "TST",
  "TRF1",
  "TRF3",
  "TJAC",
  "TJAL",
  "TJAM",
  "TJAP",
  "TJBA",
  "TJCE",
  "TJDF",
  "TJES",
  "TJGO",
  "TJMA",
  "TJMG",
  "TJMS",
  "TJMT",
  "TJPA",
  "TJPB",
  "TJPE",
  "TJPI",
  "TJPR",
  "TJRJ",
  "TJRN",
  "TJRO",
  "TJRR",
  "TJRS",
  "TJSC",
  "TJSE",
  "TJSP",
  "TJTO",
];
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const INSTANCIAS = [
  { value: "1grau", label: "1º Grau" },
  { value: "2grau", label: "2º Grau" },
  { value: "superior", label: "Superior" },
];

export default function Jurisprudencia() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Decision[]>([]);
  const [sumulas, setSumulas] = useState<Sumula[]>([]);
  const [aiExpansion, setAiExpansion] = useState<SearchResponse["ai_expansion"]>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [guestPreview, setGuestPreview] = useState(false);
  const [guestLimitMessage, setGuestLimitMessage] = useState<string | null>(null);
  const [relacionadas, setRelacionadas] = useState(false);
  const [stj, setStj] = useState<{ itens: StjAcordao[]; total: number; consulta: string } | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleCopyCitation = (e: React.MouseEvent, d: Decision) => {
    e.preventDefault();
    e.stopPropagation();
    const citation = formatCitation(d);
    navigator.clipboard.writeText(citation);
    setCopiedId(d.id);
    toast({ title: "Citação copiada!", description: "Formatada no padrão processual brasileiro." });
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filters
  const [tribunal, setTribunal] = useState<string>("");
  const [uf, setUf] = useState<string>("");
  const [instancia, setInstancia] = useState<string>("");
  const [comarcaPequena, setComarcaPequena] = useState(false);

  const decisoes = results.filter((d) => !!d.ementa);
  const andamentos = results.filter((d) => !d.ementa);

  const handleSearch = async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    setHasSearched(true);
    setGuestLimitMessage(null);
    setStj(null);
    try {
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/search-jurisprudencia`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? ""}`,
    "x-payment-env": import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN?.startsWith("test_") ? "sandbox" : "live",
  },
  body: JSON.stringify({
    query: q,
    filters: {
      tribunal: tribunal || null,
      uf: uf || null,
      instancia: instancia || null,
      comarca_pequena: comarcaPequena || null,
    },
  }),
});

if (!res.ok) {
        const errData = await res.json().catch(() => null);
        if (res.status === 429 && errData?.burst_limit) {
          toast({
            title: "Muitas buscas em pouco tempo",
            description: errData.error || "Aguarde alguns minutos antes de tentar novamente.",
            variant: "destructive",
          });
          setHasSearched(false);
          setLoading(false);
          return;
        }
        if (res.status === 429 && errData?.limit_reached) {
          toast({
            title: "Limite mensal atingido",
            description: errData.error || "Você atingiu o limite de buscas do plano gratuito.",
            variant: "destructive",
            action: (
              <Button variant="outline" size="sm" onClick={() => navigate("/planos")}>
                Ver planos
              </Button>
            ),
          });
          setHasSearched(false);
          setLoading(false);
          return;
        }
        if (res.status === 401 || (res.status === 429 && errData?.guest_limit)) {
          const msg =
            errData?.error ||
            "As buscas de demonstração acabaram. Com a conta gratuita, o teste de 7 dias do plano Profissional começa na primeira Análise, Diagnóstico ou Petição.";
          setGuestLimitMessage(msg);
          setResults([]);
          setSumulas([]);
          toast({
            title: "Crie sua conta grátis para continuar",
            description: msg,
            action: (
              <Button variant="outline" size="sm" onClick={() => navigate("/auth")}>
                Criar conta
              </Button>
            ),
          });
          setLoading(false);
          return;
        }
        throw new Error(errData?.error || `Erro ${res.status}`);
      }

      const response = await res.json() as SearchResponse;
      notifyUsageConsumed();
      setGuestPreview(!!response.guest_preview);
      setRelacionadas(!!response.related);
      let found = response.results || [];
      if (found.length === 0) {
        // Sem retorno da busca principal: consulta as decisões curadas das páginas de tema.
        found = buscarDecisoesCuradas(q).map((c) => ({
          id: c.id, tribunal: c.tribunal, instancia: null, uf: null, comarca: null,
          numero_processo: c.numero, data_decisao: c.data, relator: c.relator, orgao_julgador: null,
          tipo_decisao: c.tipo, resultado: null, resultado_descricao: null, temas_juridicos: [],
          ramos_direito: [], ementa: c.ementa, resumo_ia: null, comarca_pequena: false, upvotes: 0,
          view_count: 0, score_utilidade: 0, source_url: c.fonte, created_at: c.data, rank: 0,
        }));
      }
      setResults(found);
      setSumulas((response.sumulas || []).filter((s) => sumulaRelevante(q, s.enunciado, s.area)));
      setAiExpansion(response.ai_expansion);
      // Acórdãos do STJ (Dados Abertos): só quando os filtros não excluem o tribunal. Falha aqui não derruba a busca.
      if (stjCabeNosFiltros({ tribunal, uf, instancia, comarcaPequena })) {
        buscarAcordaosStj({ consulta: q, por_pagina: 3 })
          .then((r) => setStj(r.total > 0 ? { itens: r.itens, total: r.total, consulta: q.trim() } : null))
          .catch(() => setStj(null));
      }


    } catch (e: any) {
      console.error("Search error:", e);
      toast({
        title: "Erro na busca",
        description: e.message || "Não foi possível realizar a busca.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const hasSearchedRef = useRef(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q && !hasSearchedRef.current) {
      hasSearchedRef.current = true;
      setQuery(q);
      if ((location.state as { autoSearch?: boolean } | null)?.autoSearch === true) {
        handleSearch(q);
      }
    }
  }, [searchParams, location.state, handleSearch]);



  return (
    <div className="min-h-screen flex flex-col bg-cream text-navy font-sans">
      <AppHeader />
      <SEO
        title="Consulta processual e jurisprudência | Honorífico"
        description="Consulte processos nos dados oficiais do CNJ, com link para a fonte no tribunal. Acervo de jurisprudência com ementa em expansão e resumo por IA."
        path="/jurisprudencia"
        image="/og/jurisprudencia.jpg"
        imageAlt="Consulta processual com dados oficiais do CNJ | Honorífico"

        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Honorífico",
            url: "https://honorifico.com.br/",
            inLanguage: "pt-BR",
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: "https://honorifico.com.br/jurisprudencia?q={search_term_string}",
              },
              "query-input": "required name=search_term_string",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Início", item: "https://honorifico.com.br/" },
              {
                "@type": "ListItem",
                position: 2,
                name: "Jurisprudência",
                item: "https://honorifico.com.br/jurisprudencia",
              },
            ],
          },
        ]}
      />
      <main className="flex-1">
        <section className="py-12 md:py-16" aria-labelledby="jurisprudencia-heading">
          <div className="container max-w-[1120px] px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-12">
                <h1 id="jurisprudencia-heading" className="text-h1 max-w-[18ch]">Consulta processual e jurisprudência</h1>
                <p className="text-body-serif text-navy/80 max-w-[60ch] mt-5">
                  Descreva a situação ou cole o número CNJ. A busca cobre o acervo indexado; com conta, também a consulta ao vivo no DataJud.
                </p>
              </div>

              <div className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6 lg:col-span-12 lg:max-w-[880px]">

                <form
                  className="flex flex-col gap-3 sm:flex-row"
                  onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
                >
                  <Input
                    aria-label="Descreva a situação ou cole o número CNJ"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    maxLength={500}
                    placeholder="Descreva a situação ou cole o número CNJ"
                    className="h-12 min-w-0 flex-1 rounded border-cream-dark bg-white font-sans text-navy placeholder:text-navy/50 focus-visible:ring-gold"
                  />
                  <Button
                    type="submit"
                    disabled={loading || !query.trim()}
                    className="h-12 shrink-0 bg-gold px-8 text-navy hover:bg-gold-light"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Buscar"}
                  </Button>
                </form>

                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className="mt-4 text-note text-navy/70 underline underline-offset-4 hover:text-navy"
                  aria-expanded={showFilters}
                >
              {showFilters ? "Ocultar filtros avançados" : "Filtros avançados"}
            </button>

            {showFilters && (
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-cream-dark pt-5 sm:grid-cols-4">
                <Select value={tribunal} onValueChange={setTribunal}>
                  <SelectTrigger className="h-12 rounded border-cream-dark bg-white text-sm text-navy focus:ring-gold">
                    <SelectValue placeholder="Tribunal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {TRIBUNAIS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select value={uf} onValueChange={setUf}>
                  <SelectTrigger className="h-12 rounded border-cream-dark bg-white text-sm text-navy focus:ring-gold">
                    <SelectValue placeholder="UF" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {UFS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select value={instancia} onValueChange={setInstancia}>
                  <SelectTrigger className="h-12 rounded border-cream-dark bg-white text-sm text-navy focus:ring-gold">
                    <SelectValue placeholder="Instância" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {INSTANCIAS.map(i => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
                  </SelectContent>
                </Select>

                    <div className="flex h-12 items-center gap-2 rounded border border-cream-dark bg-white px-3">
                  <Checkbox
                    id="comarca-pequena"
                    checked={comarcaPequena}
                    onCheckedChange={(v) => setComarcaPequena(!!v)}
                    className="border-navy/30"
                  />
                  <label htmlFor="comarca-pequena" className="text-note text-navy/80 cursor-pointer">
                    Interior
                  </label>
                </div>
              </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-cream-dark" aria-label="Resultados da consulta">
          <div className="container max-w-[1120px] px-4 py-12 sm:px-6 md:py-16">
          {aiExpansion && (
            <section className="mb-8 rounded-lg border border-cream-dark bg-white p-5 sm:p-6" aria-labelledby="secao-ia">
              <h2 id="secao-ia" className="text-h3 text-navy">
                Busca expandida por IA
              </h2>

              <p className="text-note text-navy/70 mt-1">
                {aiExpansion.intencao_detectada}
              </p>
              {aiExpansion.consultas_alternativas?.length > 0 && (
                <p className="text-note text-navy/70 mt-2">
                  {aiExpansion.consultas_alternativas.map((alt, i) => (
                    <span key={i}>
                      {i > 0 ? ", " : ""}
                      <button
                        onClick={() => { setQuery(alt); handleSearch(alt); }}
                        className="text-navy underline underline-offset-4 hover:text-gold"
                      >
                        {alt}
                      </button>
                    </span>
                  ))}
                </p>
              )}
            </section>
          )}

          {guestLimitMessage && !loading && (
            <div className="mb-8 flex flex-col gap-3 rounded-lg border border-cream-dark bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-navy">Crie sua conta grátis para continuar</p>
                <p className="mt-1 text-base leading-relaxed text-navy/80">{guestLimitMessage}</p>
              </div>
              <Button className="shrink-0 bg-gold text-navy hover:bg-gold-light" onClick={() => navigate("/auth")}>
                Criar conta
              </Button>
            </div>
          )}

          {hasSearched && !loading && !guestLimitMessage && (
            <>
              <h2 className="sr-only">Resultados da busca</h2>
              <p className="text-note text-navy/70 mb-6">
                {relacionadas
                  ? "Nenhum resultado traz todos os termos da busca. Abaixo estão resultados relacionados do acervo, com termos parecidos. Não encontrar aqui não significa que a decisão não existe."
                  : decisoes.length === 0 && andamentos.length === 0
                  ? "Nenhuma decisão encontrada."
                  : decisoes.length === 0
                    ? "Nenhuma decisão com ementa encontrada."
                    : `${decisoes.length} ${decisoes.length === 1 ? "decisão encontrada" : "decisões encontradas"}`}
              </p>
            </>
          )}

          {guestPreview && !loading && results.length > 0 && (
            <div className="mb-8 border border-cream-dark bg-white rounded-lg p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-navy">Você está vendo uma prévia limitada</p>
                <p className="text-base leading-relaxed text-navy/70">
                  Crie sua conta grátis para ver todos os resultados, usar a expansão de busca com IA e filtros avançados.
                </p>
              </div>
              <Button className="shrink-0 bg-gold text-navy hover:bg-gold-light" onClick={() => navigate("/auth")}>
                Criar conta grátis
              </Button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-gold" />
              <p className="text-note text-navy/70">Buscando jurisprudência</p>
            </div>
          )}

          {!loading && sumulas.length > 0 && (
            <section aria-labelledby="sumulas-heading" className="mb-12">
              <h2 id="sumulas-heading" className="text-h2">Súmulas relacionadas</h2>
              <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark">
                {sumulas.map((s) => (
                  <article key={s.id} className="bg-white p-5 sm:p-6">
                    <p className="text-sm font-medium text-navy">
                      {s.tipo === "vinculante"
                        ? `Súmula Vinculante ${s.numero} do ${s.tribunal}`
                        : `Súmula ${s.numero} do ${s.tribunal}`}
                      {s.area ? `, ${s.area}` : ""}
                    </p>
                    <p className="text-body-serif text-navy/80 max-w-[68ch] mt-3">{s.enunciado}</p>
                    {s.source_url && (
                      <a
                        href={s.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-note underline underline-offset-4 mt-3 inline-block"
                      >
                        Ver no site do tribunal
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {!loading && !guestLimitMessage && stj && (
            <section aria-labelledby="stj-heading" className="mb-12">
              <h2 id="stj-heading" className="text-h2">Acórdãos do STJ</h2>
              <p className="text-note text-navy/70 mt-2 max-w-[60ch]">
                Ementas como publicadas pelo STJ, sem resumo por IA. Acervo a partir de novembro de 2026.
              </p>
              <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark">
                {stj.itens.map((a) => (
                  <article key={a.id} className="bg-white p-5 sm:p-6">
                    <p className="text-sm font-medium text-navy">{linhaStj(a)}</p>
                    <Link to={`/jurisprudencia/stj/${a.id}`} className="block mt-2 group">
                      <p className="text-body-serif max-w-[68ch] text-navy transition-colors group-hover:text-gold line-clamp-3">{a.ementa}</p>
                    </Link>
                    <p className="text-note text-navy/70 mt-2 tabular-nums">
                      {[processoStj(a), a.ministro_relator ? `Rel. ${nomeProprio(a.ministro_relator)}` : ""].filter(Boolean).join(", ")}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-note">
                      <Link to={`/jurisprudencia/stj/${a.id}`} className="text-navy underline underline-offset-4 hover:text-gold">Ver ementa completa</Link>
                      <button
                        type="button"
                        onClick={() => { navigator.clipboard.writeText(citacaoStj(a)); toast({ title: "Citação copiada" }); }}
                        className="text-navy underline underline-offset-4 hover:text-gold"
                      >
                        Citar
                      </button>
                      <a href={a.fonte_url} target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-4 hover:text-gold">Ver na fonte oficial</a>
                    </div>
                    <p className="text-note text-navy/60 mt-3">{SELO_STJ}</p>
                  </article>
                ))}
              </div>
              {stj.total > stj.itens.length && (
                <p className="text-note mt-4">
                  <Link to={`/jurisprudencia/stj?q=${encodeURIComponent(stj.consulta)}`} className="text-navy underline underline-offset-4 hover:text-gold">
                    Ver os {stj.total.toLocaleString("pt-BR")} acórdãos do STJ com esses termos
                  </Link>
                </p>
              )}
            </section>
          )}

          <div className="space-y-6">
            {[...decisoes, ...andamentos].map((d, i) => (
              <Fragment key={d.id}>
              {i === decisoes.length && andamentos.length > 0 && (
                <div className="mt-10 mb-2">
                  <h2 className="text-h3 text-navy">Andamentos processuais</h2>
                  <p className="text-note text-navy/60 mt-1">
                    {andamentos.length} {andamentos.length === 1 ? "processo" : "processos"} sem ementa, só com dados de tramitação do CNJ. Não contam como decisão.
                  </p>
                </div>
              )}
              <article className="rounded-lg border border-cream-dark bg-white p-5 sm:p-6">
                <p className="text-sm font-medium text-navy">
                  {[
                    d.tribunal,
                    instanciaLabel(d.instancia, d.tribunal),
                    d.data_decisao ? formatDateBR(d.data_decisao) : null,
                  ].filter(Boolean).join(", ")}
                  {!d.ementa ? " (andamento processual)" : ""}
                  {d.comarca_pequena ? " (interior)" : ""}
                </p>

                <Link to={`/decisao/${d.id}`} className="block mt-2 group">
                  {(d.ementa || d.resumo_ia) ? (
                    <>
                       <p className={`text-body-serif max-w-[68ch] text-navy transition-colors group-hover:text-gold ${expandedId === d.id ? "" : "line-clamp-3"}`}>
                        {d.ementa || d.resumo_ia}
                      </p>
                      {!d.ementa && (
                        <p className="text-note text-navy/60 mt-1">
                          Resumo gerado a partir dos metadados oficiais do CNJ
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="font-serif text-base text-navy/70 group-hover:text-gold">
                      Sem teor decisório disponível, apenas dados de tramitação.
                    </p>
                  )}
                </Link>


                {d.numero_processo && !d.numero_processo.includes('<UNKNOWN>') && (
                  <p className="font-mono text-note text-navy/70 mt-2">
                    {formatCnj(d.numero_processo)}
                  </p>
                )}

                <p className="text-note text-navy/60 mt-1">
                  {[
                    relatorExibivel(d.relator) ? `Rel. ${relatorExibivel(d.relator)}` : null,
                    d.orgao_julgador,
                    d.comarca && d.uf ? `${d.comarca}/${d.uf}` : null,
                    d.resultado,
                  ].filter(Boolean).join(", ")}
                </p>

                {d.resumo_ia && expandedId === d.id && (
                  <div className="mt-3 border-l-2 border-cream-dark pl-4">
                    <p className="text-note text-navy/70">Resumo por IA</p>
                    <p className="text-base leading-[1.65] text-navy/80 mt-1">{d.resumo_ia}</p>
                  </div>
                )}

                {d.temas_juridicos?.length > 0 && expandedId === d.id && (
                  <p className="text-note text-navy/70 mt-3">
                    Temas: {d.temas_juridicos.join(", ")}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-note">
                  <button
                    onClick={() => setExpandedId(expandedId === d.id ? null : d.id)}
                    className="text-navy underline underline-offset-4 hover:text-gold"
                  >
                    {expandedId === d.id ? "Ver menos" : "Ver mais"}
                  </button>

                  <button
                    onClick={(e) => handleCopyCitation(e, d)}
                    className="text-navy underline underline-offset-4 hover:text-gold inline-flex items-center gap-1"
                    title="Copiar citação formatada"
                  >
                    {copiedId === d.id ? <Check className="h-3.5 w-3.5" /> : null}
                    {copiedId === d.id ? "Copiado" : "Citar"}
                  </button>

                  {d.numero_processo && !d.numero_processo.includes('<UNKNOWN>') && (
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(d.numero_processo!);
                        toast({ title: "Nº CNJ copiado", description: "Cole na consulta processual do tribunal de origem." });
                      }}
                      className="text-navy underline underline-offset-4 hover:text-gold"
                      title="Copiar número CNJ do processo"
                    >
                      Copiar nº CNJ
                    </button>
                  )}

                  {linkFonteConfiavel(d.source_url, d.tribunal, d.numero_processo) ? (
                    <a
                      href={linkFonteConfiavel(d.source_url, d.tribunal, d.numero_processo)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-navy underline underline-offset-4 hover:text-gold"
                      title="Abrir a decisão na fonte oficial"
                    >
                      Ver no tribunal
                    </a>
                  ) : d.numero_processo && !d.numero_processo.includes('<UNKNOWN>') ? (
                    <span className="text-navy/60">Consulte pelo nº CNJ no portal do tribunal</span>
                  ) : null}
                </div>
              </article>
              </Fragment>
            ))}
          </div>

          {!hasSearched && (
            <div className="rounded-lg border border-cream-dark bg-white p-6 md:p-8">
              <h2 className="text-h2 text-navy">Consulte processos e decisões</h2>
              <p className="text-navy/70 max-w-[60ch] mt-3">
                A busca localiza processos nos dados oficiais do CNJ e decisões com ementa já indexadas. Todo resultado traz tribunal, número e link para a fonte.
              </p>
              <p className="text-note text-navy/70 max-w-[60ch] mt-4">
                Para decisões já reunidas sobre arrendamento rural e cédula de produto rural, veja a{" "}
                <Link
                  to="/jurisprudencia/tema/contratos-agrarios"
                  className="text-navy underline underline-offset-4 hover:text-gold"
                >
                  página de jurisprudência sobre contratos agrários
                </Link>
                .
              </p>
              <p className="text-note text-navy/70 max-w-[60ch] mt-3">
                As ementas dos acórdãos do STJ, como publicadas no Portal de Dados Abertos, ficam na{" "}
                <Link to="/jurisprudencia/stj" className="text-navy underline underline-offset-4 hover:text-gold">
                  página de jurisprudência do STJ
                </Link>
                .
              </p>
            </div>
          )}
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
