import { useParams, Link } from "react-router-dom";
import { CalculatorLanding } from "@/components/calculators/CalculatorLanding";
import NotFound from "@/pages/NotFound";
import { RescisaoExperienciaCalc } from "@/components/calculators/RescisaoExperienciaCalc";
import { RescisaoCalc } from "@/components/calculators/RescisaoCalc";
import type { TipoDemissao } from "@/lib/rescisao";
import { RESCISAO_SITUACOES, rescisaoPath } from "@/seo/rescisaoSituacoes";

/** Tipo de rescisão que cada página de situação já abre selecionado. */
export const TIPO_POR_SITUACAO: Record<string, TipoDemissao> = {
  "demissao-sem-justa-causa": "sem_justa_causa",
  "pedido-de-demissao": "pedido_demissao",
  "acordo-484a": "acordo_mutuo",
  "justa-causa": "com_justa_causa",
};

export default function RescisaoSituacaoLanding() {
  const { situacao } = useParams<{ situacao: string }>();
  const dados = RESCISAO_SITUACOES.find(s => s.slug === situacao);

  if (!dados) {
    return <NotFound />;
  }

  const outras = RESCISAO_SITUACOES.filter(s => s.slug !== dados.slug);

  return (
    <CalculatorLanding
      title={dados.title}
      description={dados.description}
      path={rescisaoPath(dados.slug)}
      seoTitle={`${dados.seoTitle} | Honorífico`}
      seoDescription={dados.seoDescription}
      keywords={dados.keywords}
      features={dados.features}
      content={
        <>
          {dados.paragraphs.map(p => (
            <div key={p.heading}>
              <h2 className="text-h3 text-navy">{p.heading}</h2>
              <p className="mt-3">{p.body}</p>
            </div>
          ))}

          {dados.slug === "contrato-de-experiencia" && <div>
            <h2 className="text-h3 text-navy">Fontes oficiais</h2>
            <ul className="space-y-3">
              <li><a href="https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm" target="_blank" rel="noopener noreferrer">CLT: arts. 445, 477, 479, 480 e 481</a></li>
              <li><a href="https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm" target="_blank" rel="noopener noreferrer">Lei 8.036/1990: depósitos, multa e saque do FGTS</a></li>
              <li><a href="https://www.planalto.gov.br/ccivil_03/decreto/d99684.htm" target="_blank" rel="noopener noreferrer">Decreto 99.684/1990: art. 14</a></li>
              <li><a href="https://jurisprudencia-backend2.tst.jus.br/rest/documentos/39e6b832b579d170f6304c333f340474" target="_blank" rel="noopener noreferrer">TST: cumulação da multa do FGTS com a indenização do art. 479</a></li>
            </ul>
          </div>}
          <h2 className="text-h3 text-navy">Outras situações de rescisão</h2>
          <ul>
            {outras.map(s => (
              <li key={s.slug} className="border-t border-cream-dark py-3">
                <Link
                  to={rescisaoPath(s.slug)}
                  className="text-navy underline underline-offset-4 hover:text-gold"
                >
                  {s.title}
                </Link>
              </li>
            ))}
            <li className="border-t border-cream-dark py-3">
              <Link
                to="/calculadoras/rescisao-trabalhista"
                className="text-navy underline underline-offset-4 hover:text-gold"
              >
                Calculadora de rescisão trabalhista, todas as situações
              </Link>
            </li>
          </ul>
        </>
      }
      faq={dados.faq}
    >
      {dados.slug === "contrato-de-experiencia" ? <RescisaoExperienciaCalc key={dados.slug} /> : <RescisaoCalc key={dados.slug} tipoInicial={TIPO_POR_SITUACAO[dados.slug]} />}
    </CalculatorLanding>
  );
}
