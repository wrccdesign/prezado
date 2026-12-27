import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileDown } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { DeferredCorrecaoCalc } from "@/components/landing/DeferredCorrecaoCalc";
import { savePeticaoPrefill } from "@/lib/peticaoPrefill";
import { FonteTable } from "@/components/FonteTable";
import { HeroConsole } from "@/components/landing/HeroConsole";
import { HomeShowcase } from "@/components/landing/HomeShowcase";
import { HomeActions } from "@/components/landing/HomeActions";
import { HomeProofStage } from "@/components/landing/HomeProofStage";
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

const plans = [
  { name: "Gratuito", price: "R$ 0", period: "para sempre", desc: "Acesso básico para conhecer a plataforma", annualNote: "Sem cartão", features: ["Calculadoras ilimitadas", "20 consultas processuais/mês", "10 mensagens de chat/mês", "1 diagnóstico e 3 análises/mês", "5 leituras/OCR de documentos/mês", "1 reanálise incluída por análise"], limitationNote: "Petições não estão incluídas neste plano.", cta: "Criar conta grátis", to: "/auth?mode=signup", highlight: false },
  { name: "Profissional", price: "R$ 49", period: "/mês", desc: "Para advogados que precisam de mais produtividade", annualNote: "ou R$ 409 por ano", annualEquivalent: "Equivale a R$ 34,08 por mês", features: ["Calculadoras ilimitadas", "400 consultas e 200 mensagens/mês", "60 petições e 60 diagnósticos/mês", "40 análises de documentos/mês", "80 leituras/OCR de documentos/mês", "5 reanálises incluídas por análise", "Painel do advogado: clientes, petições e modelos"], cta: "Assinar Profissional", to: "/planos", highlight: true },
  { name: "Escritório", price: "R$ 149", period: "/mês", desc: "Para escritórios com alto volume de trabalho", annualNote: "ou R$ 1.249 por ano", annualEquivalent: "Equivale a R$ 104,08 por mês", features: ["Calculadoras ilimitadas", "1500 consultas e 800 mensagens/mês", "200 petições e 200 diagnósticos/mês", "150 análises de documentos/mês", "300 leituras/OCR de documentos/mês", "10 reanálises incluídas por análise", "Painel do advogado: clientes, petições e modelos", "Timbre personalizado nas petições"], cta: "Assinar Escritório", to: "/planos", highlight: false },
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
      <section className="bg-cream text-navy py-6 md:py-6 border-b border-cream-dark">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
        <div className="grid gap-7 lg:gap-x-7 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
          <p className="font-sans text-sm font-medium text-navy/75">Conferência jurídica aberta do Brasil</p>
          <h1 className="mt-3 font-serif text-[2.5rem] font-medium leading-[1.08] text-navy lg:text-5xl">
            Não confie. Confira na fonte.
          </h1>
          <p className="font-sans text-base leading-relaxed text-navy/80 max-w-[58ch] mt-4">
            IA jurídica que confere leis no texto do Planalto, calcula correção pelas séries oficiais do Banco Central e cita precedentes reais do CNJ/DataJud. Sem caixa preta.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button asChild className="home-interaction h-11 rounded bg-gold px-4 text-sm text-navy hover:bg-gold-light"><Link to="/conferir-protocolo">Conferir minuta ou peça</Link></Button>
            <Button asChild variant="outline" className="h-11 rounded border-navy/30 bg-transparent px-4 text-sm text-navy hover:bg-card"><Link to="/calculadoras">Calculadoras grátis</Link></Button>
          </div>
          <div className="mt-4 max-w-[540px]">
            <dl aria-label="Preços dos planos" className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark">
              {plans.map((plan, i) => (
                <div key={plan.name} className="bg-card px-3 py-2">
                  <dt className="text-xs text-navy/75">{plan.name}</dt>
                  <dd className="mt-0.5 font-sans text-lg font-medium text-navy tabular-nums">{plan.price}</dd>
                  <dd className="text-xs text-navy/70">{i > 0 ? "por mês" : "sem cartão"}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs leading-relaxed text-navy/75">Conferir e calcular não exige conta nem cartão. <Link to="/planos" className="text-navy underline underline-offset-4">Ver o que cada plano inclui</Link></p>
          </div>
          </div>
          <div className="lg:col-span-7">
            <HomeProofStage decision={heroDecision} rows={memoriaSample} />
          </div>
        </div>
        <div className="mt-4"><HomeActions /></div>
        </div>
      </section>

      <HomeShowcase decision={heroDecision} />

      <HomeAudience />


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
                    <th scope="col" className="px-3 py-3 font-medium lg:whitespace-nowrap lg:px-4">Mês<span className="lg:hidden"> e índice</span></th>
                    {["Índice", "Variação", "Fator acum."].map((h) => (
                      <th key={h} scope="col" className="hidden whitespace-nowrap px-4 py-3 font-medium lg:table-cell">{h}</th>
                    ))}
                    <th scope="col" className="px-3 py-3 font-medium lg:whitespace-nowrap lg:px-4">Saldo corrigido</th>
                    <th scope="col" className="px-3 py-3 font-medium lg:whitespace-nowrap lg:px-4">Juros do mês (Taxa Legal)</th>
                  </tr>
                </thead>
                <tbody>
                  {memoriaSample.map((l) => (
                    <tr key={l.mes} className="border-t border-cream-dark align-top">
                      <td className="px-3 py-3 tabular lg:whitespace-nowrap lg:px-4">
                        {l.mes}
                        <span className="mt-1 block text-note leading-snug text-navy/70 lg:hidden">{l.indice}. Variação {l.variacao}, fator {l.fator}.</span>
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3 lg:table-cell">{l.indice}</td>
                      <td className="hidden whitespace-nowrap px-4 py-3 tabular lg:table-cell">{l.variacao}</td>
                      <td className="hidden whitespace-nowrap px-4 py-3 tabular lg:table-cell">{l.fator}</td>
                      <td className="whitespace-nowrap px-3 py-3 tabular lg:px-4">{l.saldo}</td>
                      <td className="whitespace-nowrap px-3 py-3 tabular lg:px-4">{l.juros}</td>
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
              <h2 className="text-h2 text-navy">Feito por pessoas reais, com experiência de bancada e de produto</h2>
              <p className="text-body-serif text-navy/72 max-w-[52ch] mt-4">Experiência jurídica e design de produto orientam a conferência com fontes oficiais. Na conferência rápida, a minuta não é salva nem enviada à IA. Apenas os identificadores dos artigos e as entradas dos cálculos são consultados.</p>
              <Link to="/sobre" className="inline-block mt-6 text-navy text-sm font-medium border-b border-navy/30 hover:border-gold hover:text-gold transition-colors">Conhecer a equipe</Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:col-span-7">
              {[
                { photo: wagnerPhoto, srcSet: undefined as string | undefined, name: WAGNER_FULL_NAME, role: "Fundador e Product Designer", credential: "" },
                { photo: antonioPhoto, srcSet: antonioPhotoSrcSet, name: "Antônio Paulo da Costa Carvalho", role: "Curadoria Jurídica", credential: "OAB/SP 29.106, advogado, ex-juiz e ex-defensor público" },
              ].map((m) => (
                <figure key={m.name}>
                  <img src={m.photo} srcSet={m.srcSet} sizes={m.srcSet ? "(min-width: 768px) 300px, 45vw" : undefined} alt={m.name} width={320} height={400} loading="lazy" decoding="async" className="aspect-[4/5] w-full rounded-lg object-cover object-[center_30%]" />
                  <figcaption className="mt-4 border-t border-navy/15 pt-3">
                    <span className="block font-serif text-lg font-medium text-navy">{m.name}</span>
                    <span className="block text-note text-navy/72 mt-1">{m.role}</span>
                    {m.credential && <span className="block text-note text-navy/72 mt-2">{m.credential}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DeferredHomeTestimonials />

      {/* PLANOS */}
      <section id="planos" aria-labelledby="home-planos-titulo" className="bg-cream py-16 text-navy md:py-24">
        <div className="container mx-auto max-w-[1120px] px-4 sm:px-6">
          <h2 id="home-planos-titulo" className="text-h2 text-navy">Comece grátis. Evolua quando precisar.</h2>
          <p className="mt-4 max-w-[68ch] text-body-serif text-navy/72">Petições, Análise de documentos, Diagnóstico e Chat jurídico, com histórico salvo. As calculadoras seguem livres em todos os planos.</p>
          <p className="mt-3 text-note text-navy/72">O teste de 7 dias do Profissional começa na primeira Análise, Diagnóstico ou Petição, sem cartão.</p>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {plans.map((p) => (
              <article key={p.name} aria-label={`Plano ${p.name}`} className={`flex min-w-0 flex-col rounded-lg border bg-card p-6 ${p.highlight ? "border-gold" : "border-cream-dark"}`}>
                <h3 className="text-h3 text-navy">{p.name}</h3>
                <p className="mt-2 min-h-12 text-sm leading-relaxed text-navy/72">{p.desc}</p>
                <div className="mt-5 flex flex-wrap items-baseline gap-1">
                  <span className="font-sans text-3xl font-medium tabular-nums">{p.price}</span>
                  <span className="text-note text-navy/65">{p.period}</span>
                </div>
                <p className="mt-2 min-h-12 text-note text-navy/65">{p.annualNote}{p.annualEquivalent && <span className="block">{p.annualEquivalent}</span>}</p>
                <ul className="my-5 divide-y divide-cream-dark border-y border-cream-dark">
                  {p.features.map((f) => <li key={f} className="py-2.5 text-sm leading-relaxed text-navy/80">{f}</li>)}
                </ul>
                {p.limitationNote && <p className="mb-5 text-note text-navy/65">{p.limitationNote}</p>}
                {p.highlight
                  ? <Button className="mt-auto w-full rounded bg-navy font-medium text-cream hover:bg-navy-medium" asChild><Link to={p.to}>{p.cta}</Link></Button>
                  : <Button variant="outline" className="mt-auto w-full rounded border-navy/25 bg-transparent font-medium text-navy hover:bg-cream" asChild><Link to={p.to}>{p.cta}</Link></Button>}
              </article>
            ))}
          </div>
          <p className="mt-5 max-w-[68ch] text-note leading-relaxed text-navy/72">Todos os planos incluem consulta pública de andamentos e decisões publicadas, modelos de minutas e petições, exportação em PDF e Word e histórico de consultas. As cotas são mensais, sem acúmulo. Reanálises incluídas não consomem cota.</p>
          <Link to="/planos" className="mt-3 inline-block text-sm font-medium text-navy underline underline-offset-4">Comparar todos os recursos e formas de pagamento</Link>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="bg-navy border-t border-cream/15 py-16 md:py-20">
        <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
          <div className="max-w-[68ch]">
            <h2 className="text-h2 text-cream">Comece pelo caso que está na sua mesa agora.</h2>
            <p className="mt-3 text-reading text-cream/72">Crie a conta quando quiser salvar o trabalho e continuar depois.</p>
            <div className="mt-8 flex flex-wrap gap-6 items-center">
              <Button size="lg" className="bg-gold text-navy hover:bg-gold-light font-medium rounded" asChild><Link to="/auth?mode=signup">Criar conta grátis</Link></Button>
              <Link to="/planos" className="text-cream underline underline-offset-4 hover:text-cream">Ver planos</Link>
            </div>
          </div>
        </div>
      </section>

      <AppFooter showOfficialSources />
    </div>
  );
}
