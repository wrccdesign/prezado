import { Link, useLocation } from 'react-router-dom';
import { CALCULADORA_SITUACOES } from '@/seo/calculadoraSituacoes';
import { CalculatorLanding } from '@/components/calculators/CalculatorLanding';
import { PrazoCalc } from '@/components/calculators/PrazoCalc';
import { PensaoCalc } from '@/components/calculators/PensaoCalc';
import NotFound from '@/pages/NotFound';

export default function CalculadoraSituacaoLanding() {
  const { pathname } = useLocation();
  const dados = CALCULADORA_SITUACOES.find(s => s.path === pathname.replace(/\/$/, ''));
  if (!dados) return <NotFound />;
  return <CalculatorLanding title={dados.title} description={dados.description} path={dados.path} keywords={[]} features={dados.features} faq={dados.faq} content={<>
    {dados.sections?.map(section => <section key={section.title}>
      <h2 className="text-h3 text-navy">{section.title}</h2>
      <p>{section.text}</p>
    </section>)}
    {dados.sources?.map(source => <p key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-navy underline underline-offset-4">{source.label}</a></p>)}
    <h2 className="text-h3 text-navy">Conferir o caso antes de usar</h2>
    <p>{dados.faq[0].answer}</p>
    <Link to={dados.base} className="text-navy underline underline-offset-4">Ver todas as opções desta calculadora</Link>
  </>}>
    {dados.calculator === 'prazo' ? <PrazoCalc tipoPrazoInicial={dados.preset} /> : <PensaoCalc filhosInicial={dados.preset} />}
  </CalculatorLanding>;
}