export const WAGNER_FULL_NAME = "Wagner Rosati";

import { useState } from "react";
import { Link } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { antonioPhoto, antonioPhotoSrcSet } from "@/lib/teamPhotos";
import wagnerPhoto from "@/assets/equipe/wagner-rosati.webp";

const description = "Conheça quem está por trás do Honorífico e como a plataforma trabalha: fonte rastreável, transparência quando não encontra decisão e conferência automática.";

interface TeamMemberProps {
  name: string;
  credential?: string;
  role: string;
  text: string;
  photo?: string;
  photoSrcSet?: string;
}

function TeamMember({ name, credential, role, text, photo, photoSrcSet }: TeamMemberProps) {
  const [aberto, setAberto] = useState(false);
  const id = `bio-${name.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <article className="flex flex-col">
      {photo && (
        <img src={photo} srcSet={photoSrcSet} sizes={photoSrcSet ? "(min-width: 640px) 330px, 92vw" : undefined} alt={name} width={480} height={600} className="aspect-[4/5] w-full rounded-lg object-cover object-[center_30%]" />
      )}
      <div className="mt-5 border-t border-cream-dark pt-4">
        <h3 className="text-h3 text-navy">{name}</h3>
        <p className="text-reading text-navy/70 mt-1">{role}</p>
        {credential && <p className="text-note text-navy/60 mt-1">{credential}</p>}
        <button
          type="button"
          aria-expanded={aberto}
          aria-controls={id}
          onClick={() => setAberto((v) => !v)}
          className="mt-4 text-sm font-medium text-navy border-b border-navy/30 hover:border-gold hover:text-gold transition-colors"
        >
          {aberto ? "Fechar trajetória" : "Ler trajetória"}
        </button>
        <div id={id} className={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${aberto ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <div className="overflow-hidden">
            <p className="text-body-serif text-navy/75 max-w-[68ch] pt-4">{text}</p>
          </div>
        </div>
      </div>
    </article>
  );
}

const credenciais = [
  { area: "Magistratura", detalhe: "Juiz de Direito em Mato Grosso, 1985 a 1997" },
  { area: "Defensoria", detalhe: "Defensor Público em Mato Grosso do Sul, 1982 a 1984" },
  { area: "Formação", detalhe: "Universidad Internacional de Andalucía (1999) e UFSC (2002)" },
  { area: "Produto digital", detalhe: "Mais de 20 anos em UX/UI Design" },
];

const steps = [
  { title: "Fonte primeiro.", text: "Cada precedente citado vem do acervo consultável, com link para a fonte oficial no tribunal." },
  { title: "Dizer quando não sabe.", text: "Se não há decisão localizada sobre o ponto, a resposta diz isso em vez de preencher a lacuna." },
  { title: "Conferência automática.", text: "Valores, datas e citações passam por verificação antes de chegar a você, e o resultado é exibido." },
];

export default function Sobre() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-cream text-navy">
      <SEO title="Quem faz o Honorífico" description={description} path="/sobre" />
      <AppHeader />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
                <h1 className="text-h1 text-navy">Quem faz o Honorífico</h1>
                <p className="text-body-serif text-navy/75 max-w-[52ch] mt-6">O Honorífico nasceu de uma ideia simples: toda resposta jurídica precisa mostrar de onde veio. Quando há precedente, ele aparece com o link para o tribunal. Quando não há, a resposta diz que não encontrou.</p>
                <h2 className="text-h3 text-navy mt-12">As pessoas por trás da plataforma</h2>
              </div>
              <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
                <TeamMember name={WAGNER_FULL_NAME} role="Criador do Honorífico" photo={wagnerPhoto} text="Profissional de UX/UI Design com mais de 20 anos de experiência no desenvolvimento de produtos digitais, unindo design, tecnologia e inovação. Atua na criação de experiências digitais intuitivas e acessíveis, com experiência recente no uso de inteligência artificial para desenvolver soluções que simplificam tarefas complexas e aproximam a tecnologia das necessidades reais das pessoas." />
                <TeamMember name="Antônio Paulo da Costa Carvalho" credential="Advogado, OAB/SP 29.106" role="Conteúdo jurídico e metodologia" photo={antonioPhoto} photoSrcSet={antonioPhotoSrcSet} text="Mestre em Direito, com título de Master Universitario em Teorias Críticas del Derecho y la Democracia en Iberoamérica pela Universidad Internacional de Andalucía, Espanha (1999), e mestre em Instituições Jurídico-Políticas pela UFSC (2002). Foi Defensor Público em Mato Grosso do Sul (1982 a 1984) e Juiz de Direito em Mato Grosso, nas comarcas de Sinop, Rondonópolis e Cuiabá (1985 a 1997). Acompanha o conteúdo jurídico e o método de verificação de fontes da plataforma." />
              </div>
            </div>
          </div>
        </section>

        <section className="pb-16 md:pb-24">
          <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
            <h2 className="text-h2 text-navy">Trajetória</h2>
            <dl className="mt-8 grid overflow-hidden rounded-lg border border-cream-dark bg-cream-dark gap-px sm:grid-cols-2 lg:grid-cols-4">
              {credenciais.map((c) => (
                <div key={c.area} className="bg-card p-6">
                  <dt className="text-note text-navy/60">{c.area}</dt>
                  <dd className="font-serif text-lg text-navy mt-2">{c.detalhe}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="pb-16 md:pb-24">
          <div className="container max-w-[1120px] mx-auto px-4 sm:px-6">
            <h2 className="text-h2 text-navy">Como trabalhamos</h2>
            <ol className="grid gap-x-8 gap-y-10 md:grid-cols-3 mt-10">
              {steps.map((step, index) => (
                <li key={step.title} className="border-t border-cream-dark pt-6">
                  <span className="font-serif text-5xl leading-none text-navy/15 tabular">0{index + 1}</span>
                  <h3 className="text-h3 text-navy mt-5">{step.title}</h3>
                  <p className="text-reading text-navy/70 max-w-[60ch] mt-3">{step.text}</p>
                </li>
              ))}
            </ol>
            <p className="text-note text-navy/60 border-t border-cream-dark mt-12 pt-6">O Honorífico é uma plataforma de informação e apoio ao trabalho jurídico. Não presta serviços de advocacia nem atende casos individuais. O acompanhamento jurídico descrito nesta página se refere ao conteúdo e à metodologia da plataforma, não a cada resposta gerada.</p>
          </div>
        </section>

        <section className="bg-navy py-16 md:py-20">
          <div className="container max-w-[1120px] mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-h2 text-cream">Comece pelo caso que está na sua mesa.</h2>
            <div className="mt-8 flex flex-wrap gap-6 justify-center items-center">
              <Button size="lg" className="bg-gold text-navy hover:bg-gold-light font-medium rounded" asChild><Link to="/auth?mode=signup">Criar conta grátis</Link></Button>
              <Link to="/planos" className="text-cream underline underline-offset-4 hover:text-gold">Ver planos</Link>
            </div>
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  );
}