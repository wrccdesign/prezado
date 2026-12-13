import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Logo } from '@/components/Logo';
import { CorrecaoCalc } from '@/components/calculators/CorrecaoCalc';
import { RescisaoCalc } from '@/components/calculators/RescisaoCalc';
import { calculatorSiteUrl, EMBED_CALCULATORS, isEmbedCalculator, partnerCode } from '@/lib/calculatorEmbed';
import { track } from '@/lib/track';
import NotFound from '@/pages/NotFound';

export default function CalculatorEmbed() {
  const { calculadora } = useParams();
  const [sp] = useSearchParams();
  const parceiro = partnerCode(sp.get('parceiro'));
  const valid = isEmbedCalculator(calculadora);
  useEffect(() => {
    document.querySelectorAll('link[rel="canonical"], script[data-static-ld]').forEach(el => el.remove());
    if (valid) track('embed_view', { calculadora });
  }, [calculadora, valid]);
  if (!valid) return <NotFound />;
  const info = EMBED_CALCULATORS[calculadora];
  return <main className="min-h-screen bg-cream p-4 text-navy sm:p-6">
    <Helmet>
      <title>{info.title}, calculadora gratuita | Honorífico</title>
      <meta name="robots" content="noindex, follow" />
      <meta name="description" content={`Calculadora gratuita de ${info.title.toLowerCase()} do Honorífico.`} />
    </Helmet>
    <header className="mb-6 border-b border-cream-dark pb-5">
      <a href={calculatorSiteUrl(calculadora, {}, parceiro)} target="_blank" rel="noopener noreferrer" aria-label="Abrir Honorífico em nova aba"><Logo variant="onLight" className="h-7" /></a>
      <h1 className="mt-5 text-h2">{info.title}</h1>
      <p className="mt-2 text-note text-navy/70">Calcule grátis, sem conta. A exportação gratuita e os recursos de IA ficam no Honorífico.</p>
    </header>
    {calculadora === 'correcao' ? <CorrecaoCalc embedded /> : <RescisaoCalc embedded />}
    <footer className="mt-6 border-t border-cream-dark pt-4 text-note text-navy/70">
      <a href={calculatorSiteUrl(calculadora, {}, parceiro)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" onClick={() => track('embed_backlink_clicked', { calculadora })}>Calculadora gratuita do Honorífico</a>
      <p className="mt-2">Os resultados são estimativas para conferência. A IA é um recurso separado, sujeito ao plano e às cotas.</p>
    </footer>
  </main>;
}
