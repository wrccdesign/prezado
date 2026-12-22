import { useState } from "react";
import { landingImageProps } from "@/lib/landingImages";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, FileDown } from "lucide-react";
import meetingAsset from "@/assets/landing/reuniao-documentos.webp.asset.json";
import booksAsset from "@/assets/landing/livros-juridicos.webp.asset.json";
import justiceAsset from "@/assets/landing/justica-fontes.webp.asset.json";
import writingAsset from "@/assets/landing/redacao-peticao.webp.asset.json";
import professionalAsset from "@/assets/landing/profissional-escritorio.webp.asset.json";
import courthouseAsset from "@/assets/landing/optimized/fachada-tribunal-1344.webp.asset.json";
import deskAsset from "@/assets/landing/optimized/mesa-calculos-1344.webp.asset.json";
import lawyerAsset from "@/assets/landing/optimized/advogada-revisao-1344.webp.asset.json";
import panelAsset from "@/assets/landing/painel-honorifico-tablet.webp.asset.json";
import { HeroEditorial } from "@/components/landing/HeroEditorial";
import { useFloatParallax } from "@/components/landing/useFloatParallax";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { DeferredCorrecaoCalc } from "@/components/landing/DeferredCorrecaoCalc";
import { savePeticaoPrefill } from "@/lib/peticaoPrefill";
import { FonteTable } from "@/components/FonteTable";
import { HeroConsole } from "@/components/landing/HeroConsole";
import { HomeShowcase } from "@/components/landing/HomeShowcase";
import { HomeBenefits } from "@/components/landing/HomeBenefits";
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

const etapas = [
  {
    title: "Diagnóstico",
    body: "Descreva o caso em linguagem comum e receba o enquadramento jurídico, em texto sem jargão.",
    cta: "Fazer um diagnóstico",
    href: "/diagnostico",
    image: meetingAsset.url,
  },
  {
    title: "Análise de documentos",
    body: "Cole a petição ou a decisão e veja pontos fracos, riscos processuais e a fundamentação que faltou.",
    cta: "Analisar um documento",
    href: "/analise",
    image: writingAsset.url,
  },
  {
    title: "Consulta processual",
    body: "Consulte andamentos e decisões por tribunal, com o número CNJ.",
    cta: "Consultar processos",
    href: "/jurisprudencia",
    image: booksAsset.url,
  },
  {
    title: "Petição",
    body: "Informe fatos e pedidos; a peça sai montada, com a fundamentação inferida a partir do que você descreveu.",
    cta: "Gerar uma petição",
    href: "/peticao",
    image: deskAsset.url,
  },
];



const plans: { name: string; price: string; period: string; desc: string; features: string[]; cta: string; highlight: boolean; annualNote?: string; annualEquivalent?: string; limitationNote?: string }[] = [
  { name: "Gratuito", price: "R$ 0", period: "/mês", desc: "Para conhecer a plataforma", annualNote: "Sem cartão", features: ["Calculadoras ilimitadas", "20 consultas processuais/mês", "10 mensagens de chat/mês", "1 diagnóstico jurídico/mês"], limitationNote: "Petições não estão incluídas neste plano.", cta: "Começar grátis", highlight: false },
  { name: "Profissional", price: "R$ 49", period: "/mês", desc: "Para advogados autônomos", annualNote: "ou R$ 409 por ano à vista no cartão", annualEquivalent: "R$ 34,08 por mês, 30% a menos", features: ["Calculadoras ilimitadas", "400 consultas e 200 mensagens/mês", "60 petições e 60 diagnósticos/mês", "40 análises de documentos/mês", "Painel do advogado"], cta: "Assinar", highlight: true },
  { name: "Escritório", price: "R$ 149", period: "/mês", desc: "Para escritórios de advocacia", annualNote: "ou R$ 1.249 por ano à vista no cartão", annualEquivalent: "R$ 104,08 por mês, 30% a menos", features: ["Calculadoras ilimitadas", "1500 consultas e 800 mensagens/mês", "200 petições e 150 análises/mês", "300 leituras/OCR de documentos/mês", "Gestão de clientes e modelos"], cta: "Assinar Escritório", highlight: false },
];

export default function LandingPage() {
  useFloatParallax();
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
      <section className="bg-cream text-navy pt-10 pb-12 md:pt-16 md:pb-16 border-b border-cream-dark">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6 grid gap-8 lg:gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
          <p className="font-sans text-base font-medium text-navy/70">A conferência jurídica aberta do Brasil</p>
          <h1 className="text-display-hero text-navy mt-3">
            Não confie. Confira.
          </h1>
          <p className="font-sans text-lg leading-relaxed text-navy/75 max-w-[58ch] mt-5">
            IA jurídica que confere leis no texto do Planalto, calcula juros com séries do Banco Central e avisa com clareza quando não localiza a fonte. Sem caixa preta.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button asChild className="home-interaction h-12 rounded bg-gold px-6 text-base text-navy hover:bg-gold-light"><Link to="/conferir-protocolo">Conferir minuta ou peça</Link></Button>
            <p className="text-note text-navy/65 max-w-[34ch]">Sem cadastro. Cole o texto e veja o que foi localizado na fonte.</p>
          </div>
          <nav aria-label="Testar sem cadastro" className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:max-w-[540px]">
            {[
              { label: "Correção monetária e juros", to: "/calculadoras/correcao-monetaria-juros-lei-14905" },
              { label: "Prazos processuais", to: "/calculadoras/prazo-processual" },
              { label: "Pesquisa com link do tribunal", to: "/jurisprudencia" },
              { label: "Consultar lei ou artigo", to: "/legislacao" },
            ].map((item) => <Button asChild variant="outline" key={item.to} className="home-interaction h-auto min-h-9 whitespace-normal text-center rounded border-navy/25 bg-transparent px-3 py-2 text-xs text-navy hover:bg-navy/5"><Link to={item.to}>{item.label}</Link></Button>)}
          </nav>
          <ul className="mt-6 flex flex-col sm:flex-row sm:flex-wrap gap-x-8 gap-y-1.5 text-note text-navy/65">
            <li>Leis no texto do Planalto</li>
            <li>Índices do Banco Central</li>
            <li>Memória de cálculo mês a mês</li>
          </ul>
          </div>
          <div className="lg:col-span-5">
          <HeroEditorial>
          <article aria-label="Decisão real do acervo" className="rounded-lg border border-cream-dark border-t-[3px] border-t-gold bg-card p-5 text-left text-navy">
            <p className="font-sans text-sm font-medium text-navy">{heroDecision.tribunal}, {heroDecision.tipo}</p>
            <p className="font-mono text-note text-navy/65 mt-1">{heroDecision.numeroCnj}</p>
            <p className="font-serif text-base leading-relaxed text-navy mt-3 line-clamp-4">{heroDecision.ementa}</p>
            <p className="text-xs text-navy/60 mt-3">{heroDecision.relatoria}</p>
            <div className="mt-3 border-t border-cream-dark pt-3 text-sm">
              <a href={heroDecision.sourceUrl} target="_blank" rel="noopener noreferrer" className="home-source-link text-navy underline underline-offset-4">Ver fonte no tribunal</a>
              <p className="mt-2 text-note text-navy/60">Confira o inteiro teor no tribunal de origem. Quando a busca não localiza uma decisão, o resultado diz que não encontrou.</p>
            </div>
          </article>
          </HeroEditorial>
          </div>
        </div>
      </section>

      <HomeShowcase decision={heroDecision} />

      {/* DO FATO AO FUNDAMENTO */}
      <section id="recursos" className="bg-cream text-navy py-14 md:py-20">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <h2 className="text-h2 text-navy md:col-span-5">Do fato ao fundamento</h2>
            <p className="text-body-serif text-navy/75 max-w-[52ch] md:col-span-7">
              Quatro etapas, na ordem em que o trabalho acontece. Cada etapa entrega algo que você usa na seguinte.
            </p>
          </div>

          <ol className="mt-8 grid overflow-hidden rounded-lg border border-cream-dark bg-cream-dark gap-px md:grid-cols-2 lg:grid-cols-4">
            {etapas.map((e, i) => (
              <li key={e.title} className="home-step group relative flex flex-col bg-card">
                <div className="aspect-[16/9] overflow-hidden"><img {...landingImageProps(e.image, "(min-width: 1024px) 290px, (min-width: 768px) 50vw, calc(100vw - 32px)")} alt="" width={1344} height={756} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" /></div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-h3 text-navy">{e.title}</h3>
                    <span className="font-serif text-xl leading-none text-navy/30 tabular transition-colors duration-300 group-hover:text-gold">0{i + 1}</span>
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75 max-w-[46ch]">{e.body}</p>
                  <Link to={e.href} className="home-step-link self-start text-navy text-sm font-medium mt-4">{e.cta}</Link>
                </div>
              </li>
            ))}
          </ol>

          <p className="border-t border-navy/15 pt-5 text-navy/70 text-reading mt-12">
            O chat jurídico acompanha todas as etapas para dúvidas de legislação e jurisprudência.{" "}
            <Link to="/chat" className="text-navy underline underline-offset-4 hover:text-gold">Abrir o chat</Link>
          </p>

          <figure data-float-figure className="mt-16 grid gap-6 lg:gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 overflow-hidden rounded-lg bg-cream-dark aspect-[3/2]">
              <img data-float-photo {...landingImageProps(lawyerAsset.url, "(min-width: 1024px) 680px, calc(100vw - 32px)")} alt="Advogada revisando documentos com o notebook aberto" loading="lazy" width={1200} height={800} className="w-full h-full object-cover" />
            </div>
            <figcaption data-float-caption className="lg:col-span-6 relative z-10 rounded-lg lg:bg-card lg:border lg:border-cream-dark lg:p-8 lg:-ml-24 will-change-transform">
              <h3 className="text-h2 text-navy">O documento de origem ao lado da minuta.</h3>
              <p className="text-body text-navy/70 mt-4 max-w-[46ch]">Cole a petição ou a decisão e veja pontos fracos, riscos processuais e a fundamentação que faltou.</p>
              <Button asChild className="home-interaction mt-6 rounded bg-gold text-navy hover:bg-gold-light"><Link to="/analise">Analisar um documento</Link></Button>
            </figcaption>
          </figure>
          <div className="mt-16">
            <h3 className="text-h2">Áreas de prática</h3>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
              {["Cível e consumidor", "Bancário", "Trabalhista", "Previdenciário"].map((area, index) => (
                <Link key={area} to={`/jurisprudencia?q=${encodeURIComponent(area)}`} className="home-interaction group overflow-hidden rounded-lg border border-cream-dark bg-card hover:border-navy/40">
                  <img {...landingImageProps([deskAsset.url, courthouseAsset.url, booksAsset.url, meetingAsset.url][index], "(min-width: 1024px) 300px, 50vw")} alt="" loading="lazy" width={600} height={400} className={`aspect-[3/2] w-full object-cover ${index === 2 ? "object-left" : "object-center"}`} />
                  <span className="block min-h-16 px-3 py-4 font-serif text-base font-medium text-navy">{area}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HomeBenefits />

      {/* POR QUE A FONTE IMPORTA */}
      <section id="fonte" className="bg-cream text-navy py-14 md:py-20">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12 md:items-center mb-8">
            <div className="md:col-span-8">
              <h2 className="text-h2">Cita a fonte ou diz que não encontrou.</h2>
              <p className="text-body-serif text-navy/80 max-w-[60ch] mt-3">Consulte decisões do acervo do CNJ/DataJud e confira a fonte no tribunal, quando o link estiver disponível. Não encontrar uma decisão na busca não significa que ela não exista.</p>
            </div>
            <img {...landingImageProps(justiceAsset.url, "(min-width: 768px) 400px, calc(100vw - 32px)")} alt="Estátua da Justiça diante de livros jurídicos" width={1344} height={756} loading="lazy" className="aspect-[3/2] w-full rounded-lg object-cover md:col-span-4" />
          </div>
          <div className="[&>h2]:sr-only [&>p:first-of-type]:sr-only">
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
              <p className="text-note text-navy/60 mt-6 max-w-[60ch] border-t border-cream-dark pt-4">
                O teste de 7 dias do plano Profissional começa na primeira Análise, Diagnóstico ou Petição, sem cartão.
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
                ["Calculadoras com memória", "Correção, juros e prazos com a memória de cálculo pronta para anexar."],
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
            <p className="mt-3 text-reading text-cream/72">7 dias no plano Profissional a partir da primeira Análise, Diagnóstico ou Petição, sem cartão.</p>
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
