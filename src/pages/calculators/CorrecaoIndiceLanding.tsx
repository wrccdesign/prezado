import { Navigate, useParams, Link } from "react-router-dom";
import { CalculatorLanding } from "@/components/calculators/CalculatorLanding";
import { CorrecaoCalc } from "@/components/calculators/CorrecaoCalc";
import { CORRECAO_INDICES, CORRECAO_BASE_PATH, correcaoPath } from "@/seo/correcaoIndices";
import { Button } from "@/components/ui/button";
import { GUIAS } from "@/seo/guias";
import { TAXA_LEGAL_EXAMPLE, TAXA_LEGAL_EXAMPLE_URL, TAXA_LEGAL_SOURCES } from "@/seo/taxaLegalExample";

export default function CorrecaoIndiceLanding() {
  const { indice } = useParams<{ indice: string }>();
  const dados = CORRECAO_INDICES.find((i) => i.slug === indice);

  if (!dados) {
    return <Navigate to={CORRECAO_BASE_PATH} replace />;
  }

  const outros = CORRECAO_INDICES.filter((i) => i.slug !== dados.slug);

  return (
    <CalculatorLanding
      title={dados.title}
      description={dados.description}
      path={correcaoPath(dados.slug)}
      seoTitle={`${dados.seoTitle} | Honorífico`}
      seoDescription={dados.seoDescription}
      keywords={dados.keywords}
      features={dados.features}
      content={
        <>
          {dados.slug === "taxa-legal" && (
            <>
              <h2 className="text-h3 text-navy">{TAXA_LEGAL_EXAMPLE.heading}</h2>
              <p>{TAXA_LEGAL_EXAMPLE.description}</p>
              <div className="overflow-x-auto rounded-lg border border-cream-dark">
                <table className="w-full text-left font-sans text-sm tabular-nums">
                  <caption className="sr-only">Parâmetros do exemplo de Taxa Legal</caption>
                  <thead className="bg-cream-dark">
                    <tr><th scope="col" className="p-3 font-medium">Parâmetro</th><th scope="col" className="p-3 font-medium">Valor</th></tr>
                  </thead>
                  <tbody>
                    {TAXA_LEGAL_EXAMPLE.rows.map(([label, value]) => (
                      <tr key={label} className="border-t border-cream-dark">
                        <th scope="row" className="p-3 font-medium">{label}</th>
                        <td className="p-3">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>{TAXA_LEGAL_EXAMPLE.explanation}</p>
              <Button asChild variant="outline" className="h-auto whitespace-normal text-center">
                <Link to={TAXA_LEGAL_EXAMPLE_URL}>Conferir este exemplo na calculadora</Link>
              </Button>
              <p className="font-sans text-sm">{TAXA_LEGAL_EXAMPLE.verification}</p>
            </>
          )}
          {dados.paragraphs.map((p) => (
            <div key={p.heading}>
              <h2 className="text-h3 text-navy">{p.heading}</h2>
              <p className="mt-3">{p.body}</p>
            </div>
          ))}

          {dados.slug === "taxa-legal" && (
            <>
              <h2 className="text-h3 text-navy">Fontes para conferir o cálculo</h2>
              <ul>
                {TAXA_LEGAL_SOURCES.map((source) => (
                  <li key={source.to} className="border-t border-cream-dark py-3">
                    <a href={source.to} target="_blank" rel="noopener noreferrer">{source.label}</a>
                  </li>
                ))}
              </ul>
              <h2 className="text-h3 text-navy">Guias de correção e juros</h2>
              <ul>
                {GUIAS.map((guia) => (
                  <li key={guia.path} className="border-t border-cream-dark py-3">
                    <Link to={guia.path}>{guia.h1}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 className="text-h3 text-navy">Outros índices de atualização</h2>
          <ul>
            {outros.map((i) => (
              <li key={i.slug} className="border-t border-cream-dark py-3">
                <Link
                  to={correcaoPath(i.slug)}
                  className="text-navy underline underline-offset-4 hover:text-gold"
                >
                  {i.title}
                </Link>
              </li>
            ))}
            <li className="border-t border-cream-dark py-3">
              <Link
                to={CORRECAO_BASE_PATH}
                className="text-navy underline underline-offset-4 hover:text-gold"
              >
                Calculadora de correção monetária e juros, todos os índices
              </Link>
            </li>
          </ul>
        </>
      }
      faq={dados.faq}
    >
      <CorrecaoCalc />
    </CalculatorLanding>
  );
}
