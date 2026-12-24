import { useState } from "react";
import { landingImageProps } from "@/lib/landingImages";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, FileDown } from "lucide-react";
import professionalAsset from "@/assets/landing/profissional-escritorio.webp.asset.json";
import panelAsset from "@/assets/landing/painel-honorifico-tablet.webp.asset.json";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { DeferredCorrecaoCalc } from "@/components/landing/DeferredCorrecaoCalc";
import { savePeticaoPrefill } from "@/lib/peticaoPrefill";
import { FonteTable } from "@/components/FonteTable";
import { HeroConsole } from "@/components/landing/HeroConsole";
import { HomeShowcase } from "@/components/landing/HomeShowcase";
import { HomeBenefits } from "@/components/landing/HomeBenefits";
import { HomeActions } from "@/components/landing/HomeActions";
import { HomeAudience } from "@/components/landing/HomeAudience";
import { HomeTrust } from "@/components/landing/HomeTrust";
import { DeferredHomeTestimonials } from "@/components/landing/DeferredHomeTestimonials";
import { WAGNER_FULL_NAME } from "@/pages/Sobre";
import { antonioPhoto, antonioPhotoSrcSet } from "@/lib/teamPhotos";
import wagnerPhoto from "@/assets/equipe/wagner-rosati.webp";

// Registro real da tabela `decisions`, id 2247d42f-1f63-44e9-b884-eda515070ff6
const heroDecision = {
  tribunal: "TJPR, 1ª Turma Recursal",
  tipo: "Acórdão",
  numeroCnj: "0035130-32.2024.8.16.0182",
  ementa:
    "Direito civil e do consumidor. Recurso inominado. Rescisão contratual. Contrato de licença de software. Vício na prestação de serviço evidenciada. Dever de informação. Cláusula penal afastada. Provimento.",
  relatoria: "Relatora Vanessa Bassani. Julgado em 28/03/2026.",
  sourceUrl:
    "https://portal.tjpr.jus.br/jurisprudencia/j/2100000036785951/Ac%C3%B3rd%C3%A3o-0035130-32.2024.8.16.0182",
};

// Linhas reais da função publicada calcular-atualizacao: R$ 10.000,00 a partir de 15/01/2024,
// IPCA (SGS 433) e Taxa Legal (SGS 29543). Até 29/08/2024 vale a Selic do Tema 1.368 STJ.
const memoriaSample = [
  { mes: "07/2024", indice: "Selic (Tema 1.368)", variacao: "0,91%", fator: "1,061774", saldo: "R$ 10.617,74", juros: "R$ 0,00" },
  { mes: "08/2024", indice: "Selic até 29/08, IPCA + Taxa Legal desde 30/08", variacao: "0,81%", fator: "1,070402", saldo: "R$ 10.704,02", juros: "R$ 4,18" },
  { mes: "09/2024", indice: "IPCA + Taxa Legal", variacao: "0,44%", fator: "1,075112", saldo: "R$ 10.751,12", juros: "R$ 72,70" },
];

const plans: { name: string; price: string; period: string; desc: string; features: string[]; cta: string; highlight: boolean; annualNote?: string; annualEquivalent?: string; limitationNote?: string }[] = [
  { name: "Gratuito", price: "R$ 0", period: "/mês", desc: "Para conhecer a plataforma", annualNote: "Sem cartão", features: ["Calculadoras ilimitadas", "20 consultas processuais/mês", "10 mensagens de chat/mês", "1 diagnóstico jurídico/mês"], limitationNote: "Petições não estão incluídas neste plano.", cta: "Começar grátis", highlight: false },
  { name: "Profissional", price: "R$ 49", period: "/mês", desc: "Para advogados autônomos", annualNote: "ou R$ 409 por ano à vista no cartão", annualEquivalent: "R$ 34,08 por mês, 30% a menos", features: ["Calculadoras ilimitadas", "400 consultas e 200 mensagens/mês", "60 petições e 60 diagnósticos/mês", "40 análises de documentos/mês", "Painel do advogado"], cta: "Assinar", highlight: true },
  { name: "Escritório", price: "R$ 149", period: "/mês", desc: "Para escritórios de advocacia", annualNote: "ou R$ 1.249 por ano à vista no cartão", annualEquivalent: "R$ 104,08 por mês, 30% a menos", features: ["Calculadoras ilimitadas", "1500 consultas e 800 mensagens/mês", "200 petições e 150 análises/mês", "300 leituras/OCR de documentos/mês", "Gestão de clientes e modelos"], cta: "Assinar Escritório", highlight: false },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [heroMode, setHeroMode] = useState<"fonte" | "chat">("fonte");
  const [heroQuery, setHeroQuery] = useState("");

  return (
    <div className="min-h-screen font-sans">
      <SEO
        title="Honorífico | IA jurídica com fonte oficial e calculadoras grátis"
        description="IA jurídica com consulta ao acervo do CNJ. Quando a busca não localiza uma decisão, o resultado informa. Calculadoras grátis e petições para revisar."
        path="/"
        image="/og/home.jpg"
        imageAlt="Honorífico: cálculos e prazos jurídicos com fonte oficial"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Honorífico",
          applicationCategory: "LegalService",
          operatingSystem: "Web",
          url: "https://honorifico.com.br/",
          offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
        }}
      />

      <AppHeader />

      {/* HERO */}
      <section className="bg-cream text-navy pt-10 pb-12 md:pt-12 md:pb-16 border-b border-cream-dark">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6 grid gap-8 lg:gap-x-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
          <p className="font-sans text-base font-medium text-navy/70">A conferência jurídica aberta do Brasil</p>
          <h1 className="text-display-hero text-navy mt-3">
            Não confie. Confira.
          </h1>
          <p className="font-sans text-lg leading-relaxed text-navy/75 max-w-[58ch] mt-5">
            IA jurídica que confere leis no texto do Planalto, calcula juros com séries do Banco Central e avisa com clareza quando não localiza a fonte. Sem caixa preta.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button asChild className="home-interaction h-12 rounded bg-gold px-6 text-base text-navy hover:bg-gold-light"><Link to="/conferir-protocolo">Conferir minuta ou peça</Link></Button>
            <p className="text-note text-navy/70 max-w-[34ch]">Sem cadastro. Cole o texto e veja o que foi localizado na fonte.</p>
          </div>
          <div className="mt-6 max-w-[540px]">
            <dl aria-label="Preços dos planos" className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark">
              {[["Gratuito", "R$ 0"], ["Profissional", "R$ 49"], ["Escritório", "R$ 149"]].map(([nome, preco], i) => (
                <div key={nome} className="bg-card px-3 py-3 sm:px-4">
                  <dt className="text-note text-navy/70">{nome}</dt>
                  <dd className="mt-0.5 font-serif text-xl font-medium text-navy tabular">{preco}</dd>
                  <dd className="text-xs text-navy/70">{i > 0 ? "por mês" : "sem cartão"}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-note text-navy/70">Conferir e calcular não exige conta nem cartão. <Link to="/planos" className="text-navy underline underline-offset-4">Ver o que cada plano inclui</Link></p>
          </div>
          </div>
          <div className="lg:col-span-6">
            <HomeActions />
          </div>
        </div>
      </section>

      <HomeShowcase decision={heroDecision} />

      <HomeAudience />

      <HomeBenefits />

      {/* POR QUE A FONTE IMPORTA */}
      <section id="fonte" className="bg-cream text-navy py-14 md:py-20">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
          <HomeTrust />
          <div className="mt-10 [&>h2]:sr-only [&>p:first-of-type]:sr-only">
          <FonteTable
            title="Cita a fonte ou diz que não encontrou."
            intro="Consulte decisões do acervo do CNJ/DataJud e confira a fonte no tribunal, quando o link estiver disponível. Não encontrar uma decisão na busca não significa que ela não exista."
            linkLabel="Consultar processos"
            linkTo="/jurisprudencia"
          />
          </div>
          <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-x-10">
            <div className="lg:col-span-6">
              <h3 className="text-h3 text-navy">Teste com um caso seu</h3>
              <p className="text-body text-navy/70 mt-2 max-w-[52ch]">Busque decisões com fonte ou faça uma pergunta ao chat jurídico, sem criar conta.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = heroQuery.trim();
                  if (!q) return;
                  navigate(heroMode === "chat" ? `/chat?q=${encodeURIComponent(q)}` : `/jurisprudencia?q=${encodeURIComponent(q)}`);
                }}
                className="mt-6 flex max-w-[600px] flex-col items-stretch rounded border border-navy/30 bg-card focus-within:border-navy transition-colors duration-150"
              >
                <label htmlFor="hero-modo" className="sr-only">Tipo de consulta</label>
                <div className="relative shrink-0 border-b border-cream-dark">
                <select
                  id="hero-modo"
                  value={heroMode}
                  onChange={(e) => setHeroMode(e.target.value as "fonte" | "chat")}
                  className="h-12 w-full appearance-none bg-transparent pl-4 pr-10 text-sm leading-none font-medium text-navy focus:outline-none cursor-pointer"
                >
                  <option value="fonte">Consulta com fonte</option>
                  <option value="chat">Dúvida sem conta</option>
                </select>
                <svg aria-hidden="true" viewBox="0 0 12 12" className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 text-navy/60"><path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                </div>
                <div className="flex flex-1 items-stretch">
                  <Input
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    maxLength={2000}
                    placeholder={heroMode === "chat" ? "Ex.: fui demitido e não recebi a rescisão" : "Descreva a situação ou cole o número CNJ"}
                    aria-label={heroMode === "chat" ? "Escreva sua dúvida jurídica" : "Buscar processo ou decisão"}
                    className="h-14 flex-1 min-w-0 border-0 bg-transparent rounded-none px-4 text-base text-navy placeholder:text-navy/45 font-sans focus-visible:ring-0 focus-visible:ring-offset-0"
                  />
                  <Button
                    type="submit"
                    size="lg"
                    className="my-1.5 mr-1.5 h-auto bg-gold text-navy hover:bg-gold-light font-medium rounded px-6"
                  >
                    {heroMode === "chat" ? "Perguntar" : "Buscar"}
                  </Button>
                </div>
              </form>
              <p className="text-note text-navy/55 mt-3">
                {heroMode === "chat"
                  ? "1 pergunta por dia sem conta. A resposta abre no chat jurídico."
                  : "Sem conta, cada busca mostra até 3 decisões, com link para o tribunal."}
              </p>
            </div>
            <div className="lg:col-span-6">
              <HeroConsole />
            </div>
          </div>
        </div>
      </section>


      <section className="bg-cream text-navy border-y border-cream-dark py-14 md:py-20">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <figure className="lg:col-span-7">
            <img {...landingImageProps(panelAsset.url, "(min-width: 1024px) 467px, (min-width: 640px) 640px, calc(100vw - 32px)")} width={1000} height={1287} alt="Painel do Honorífico em um tablet, com a saudação ao usuário, as ferramentas de consulta e o histórico de análises" loading="lazy" className="mx-auto h-auto w-full lg:h-[600px] lg:w-auto" />
          </figure>
          <div className="lg:col-span-5">
            <h2 className="text-h2">O painel do Honorífico</h2>
            <p className="mt-4 text-body-serif text-navy/75 max-w-[48ch]">Análises, petições, consultas e cálculos reunidos num só lugar, para retomar cada caso de onde parou.</p>
            <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark">
              {[
                ["Histórico e continuidade", "Casos, análises e petições salvos para reabrir quando precisar."],
                ["Bancada de redação", "A minuta ao lado do documento de origem, com busca e citação de trechos."],
              ].map(([t, d]) => (
                <div key={t} className="bg-card p-5">
                  <h3 className="text-h3">{t}</h3>
                  <p className="mt-1 text-note text-navy/70">{d}</p>
                </div>
              ))}
            </div>
            <Button asChild className="home-interaction mt-8 rounded bg-gold text-navy hover:bg-gold-light"><Link to="/inicio">Acessar meu painel</Link></Button>
          </div>
        </div>
      </section>

      {/* MEMÓRIA DE CÁLCULO E CALCULADORA */}
      <section id="calcular" className="bg-cream text-navy py-14 md:py-20">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <h2 className="text-h2 md:col-span-7">Calcule e leve a memória para a petição</h2>
            <p className="text-body-serif text-navy/75 max-w-[48ch] md:col-span-5">
              Confira o resultado mês a mês, com o regime legal de cada período, e faça seu cálculo sem cadastro.
            </p>
          </div>

          <div id="memoria" className="mt-10 bg-card rounded-lg border border-cream-dark overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-base">
                <thead>
                  <tr className="font-medium text-navy/70 bg-cream-dark/45 text-note">
                    {["Mês", "Índice", "Variação", "Fator acum.", "Saldo corrigido", "Juros do mês (Taxa Legal)"].map((h) => (
                      <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {memoriaSample.map((l) => (
                    <tr key={l.mes} className="border-t border-cream-dark">
                      <td className="whitespace-nowrap px-4 py-3 tabular">{l.mes}</td>
                      <td className="whitespace-nowrap px-4 py-3">{l.indice}</td>
                      <td className="whitespace-nowrap px-4 py-3 tabular">{l.variacao}</td>
                      <td className="whitespace-nowrap px-4 py-3 tabular">{l.fator}</td>
                      <td className="whitespace-nowrap px-4 py-3 tabular">{l.saldo}</td>
                      <td className="whitespace-nowrap px-4 py-3 tabular">{l.juros}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-cream-dark px-4 py-3 text-note text-navy/60">
              <span aria-label="Exportar memória de cálculo em PDF" className="inline-flex items-center gap-2 rounded-md border border-cream-dark px-3 py-1.5 font-medium text-navy">
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Exportar PDF
              </span>
              <span aria-label="Exportar memória de cálculo em Word" className="inline-flex items-center gap-2 rounded-md border border-cream-dark px-3 py-1.5 font-medium text-navy">
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" /> Exportar Word
              </span>
              <span>Fonte e base legal impressas no rodapé do arquivo.</span>
            </div>
          </div>

          <div className="mt-12 border-t border-cream-dark pt-10">
            <p className="text-reading text-navy/70 max-w-[60ch]">
              O cálculo e a memória de cálculo são livres, sem conta. Baixar em PDF ou Word exige conta grátis.
            </p>
          </div>

          <div className="mt-6 bg-card rounded-lg border border-navy/20 p-5 sm:p-8">
            <DeferredCorrecaoCalc
              usarValorLabel="Gerar petição com este valor"
              usarValorVariant="ghost"
              onUsarValor={(valor, meta) => {
                savePeticaoPrefill({ valor, ...(meta ?? {}) });
                navigate("/peticao");
              }}
            />
          </div>

          <p className="mt-4 text-reading text-navy/70">
            Outras calculadoras:{" "}
            <Link to="/calculadoras/prazo-processual" className="text-navy underline underline-offset-4 hover:text-gold">prazo processual</Link>,{" "}
            <Link to="/calculadoras/custas-tjsp" className="text-navy underline underline-offset-4 hover:text-gold">custas do TJSP</Link> e{" "}
            <Link to="/calculadoras" className="text-navy underline underline-offset-4 hover:text-gold">todas as demais</Link>.
          </p>

          <ul className="mt-6 border-t border-cream-dark pt-4 text-note text-navy/60 sm:flex sm:flex-wrap sm:items-center">
            <li>Séries oficiais do SGS/Banco Central<span className="hidden sm:inline">,&nbsp;</span></li>
            <li>Sincronizadas diariamente<span className="hidden sm:inline">,&nbsp;</span></li>
            <li>Lei 14.905/2024 aplicada, inclusive o mês de transição</li>
            <li className="mt-2 sm:mt-0 sm:ml-auto">
              <Link to="/calculadoras/correcao-monetaria-juros-lei-14905" className="text-navy underline underline-offset-4 hover:text-gold">
                Como calculamos
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="bg-cream text-navy py-16 md:py-24">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
          <div className="grid gap-10 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <h2 className="text-h2 text-navy">Quem faz o Honorífico</h2>
              <p className="text-body-serif text-navy/72 max-w-[52ch] mt-4">Criado por {WAGNER_FULL_NAME}, com o conteúdo jurídico acompanhado por Antônio Paulo da Costa Carvalho, advogado (OAB/SP 29.106) e Juiz de Direito aposentado.</p>
              <Link to="/sobre" className="inline-block mt-6 text-navy text-sm font-medium border-b border-navy/30 hover:border-gold hover:text-gold transition-colors">Conhecer a equipe</Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:col-span-7">
              {[
                { photo: wagnerPhoto, srcSet: undefined as string | undefined, name: WAGNER_FULL_NAME, role: "Criador do Honorífico" },
                { photo: antonioPhoto, srcSet: antonioPhotoSrcSet, name: "Antônio Paulo da Costa Carvalho", role: "Conteúdo jurídico e metodologia" },
              ].map((m) => (
                <figure key={m.name}>
                  <img src={m.photo} srcSet={m.srcSet} sizes={m.srcSet ? "(min-width: 768px) 300px, 45vw" : undefined} alt={m.name} width={320} height={400} loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-lg object-cover object-[center_30%]" />
                  <figcaption className="mt-4 border-t border-navy/15 pt-3">
                    <span className="block font-serif text-lg font-medium text-navy">{m.name}</span>
                    <span className="block text-note text-navy/50 mt-1">{m.role}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DeferredHomeTestimonials />

      {/* PLANOS */}
      <section id="planos" className="bg-navy py-16 md:py-24">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <h2 className="text-h2 text-cream md:col-span-5">A assinatura libera a IA</h2>
            <div className="md:col-span-7">
              <p className="text-body-serif text-cream/72 max-w-[52ch]">
                Petições, análise de documentos, diagnóstico e chat, com histórico salvo e volume de consulta processual. As calculadoras seguem livres em todos os planos.
              </p>
              <p className="text-note text-cream/50 mt-2">O teste de 7 dias do plano Profissional começa na primeira Análise, Diagnóstico ou Petição, sem cartão.</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-px mt-12 overflow-hidden rounded-lg border border-cream/15 bg-cream/15">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`flex flex-col p-7 md:p-8 ${p.highlight ? "bg-cream text-navy" : "bg-navy-medium text-cream"}`}
              >
                <div className={`${p.highlight ? "mb-4" : "hidden lg:block lg:mb-4"} lg:min-h-14`}>
                  {p.highlight && <span className="inline-block rounded-sm bg-navy px-2 py-1 text-note font-medium text-cream">Recomendado para advogados autônomos</span>}
                </div>
                <h3 className="text-h3">{p.name}</h3>
                <p className={`text-reading mt-1 mb-4 ${p.highlight ? "text-navy/80" : "text-cream/72"}`}>{p.desc}</p>
                <div className="mb-2">
                  <span className="text-h2 tabular">{p.price}</span>
                  <span className={`text-note ${p.highlight ? "text-navy/70" : "text-cream/50"}`}>{p.period}</span>
                </div>
                <p className={`mb-6 text-note lg:min-h-[4.25rem] ${p.highlight ? "text-navy/70" : "text-cream/72"}`}>
                  {p.annualNote}
                  {p.annualEquivalent && <span className="block">{p.annualEquivalent}</span>}
                </p>
                <div className={`mb-6 border-t ${p.highlight ? "border-cream-dark" : "border-cream/15"}`} />
                <ul className="space-y-3 mb-7">
                  {p.features.map((f) => (
                    <li key={f} className={`flex items-start gap-2 text-reading ${p.highlight ? "text-navy/80" : "text-cream/72"}`}>
                      <Check className={`mt-1 h-4 w-4 shrink-0 ${p.highlight ? "text-navy" : "text-cream/72"}`} aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                {p.limitationNote && (
                  <p className={`mb-7 text-note ${p.highlight ? "text-navy/60" : "text-cream/50"}`}>{p.limitationNote}</p>
                )}
                <div className="mt-auto pt-2" />
                <Button className={`w-full font-medium rounded-sm ${p.highlight ? "bg-gold text-navy hover:bg-gold-light" : "border border-cream/25 bg-transparent text-cream hover:bg-cream/10"}`} asChild>
                  <Link to="/planos">{p.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="bg-navy border-t border-cream/15 py-16 md:py-20">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6 grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
          <img {...landingImageProps(professionalAsset.url, "(min-width: 768px) 440px, calc(100vw - 32px)")} alt="Profissional em um escritório" width={768} height={1024} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover object-[center_25%] md:col-span-5" />
          <div className="md:col-span-7">
            <h2 className="text-h2 text-cream">Comece pelo caso que está na sua mesa agora.</h2>
            <p className="mt-3 text-reading text-cream/72">Crie a conta quando quiser salvar o trabalho e continuar depois.</p>
            <div className="mt-8 flex flex-wrap gap-6 items-center">
              <Button size="lg" className="bg-gold text-navy hover:bg-gold-light font-medium rounded" asChild><Link to="/auth?mode=signup">Criar conta grátis</Link></Button>
              <Link to="/planos" className="text-cream underline underline-offset-4 hover:text-cream">Ver planos</Link>
            </div>
          </div>
        </div>
      </section>

      <AppFooter />
    </div>
  );
}
