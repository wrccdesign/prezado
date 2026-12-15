import { Link } from "react-router-dom";
import { CalculatorLanding } from "@/components/calculators/CalculatorLanding";
import { RescisaoCalc } from "@/components/calculators/RescisaoCalc";
import { RESCISAO_SITUACOES, rescisaoPath } from "@/seo/rescisaoSituacoes";

export default function RescisaoTrabalhistaLanding() {
  return (
    <CalculatorLanding
      title="Calculadora de rescisão trabalhista"
      description="Estime as verbas rescisórias a partir do salário, das datas de admissão e demissão e do tipo de rescisão: saldo de salário, aviso prévio proporcional, 13º e férias proporcionais, férias vencidas com 1/3, FGTS do mês e multa rescisória."
      path="/calculadoras/rescisao-trabalhista"
      seoTitle="Calcular rescisão trabalhista online, grátis"
      seoDescription="Calcule saldo de salário, aviso prévio, 13º e férias proporcionais, FGTS e multa rescisória para demissão sem justa causa, pedido de demissão ou acordo (art. 484-A da CLT). Grátis, sem login."
      keywords={[
        "rescisão trabalhista",
        "cálculo trabalhista",
        "aviso prévio",
        "FGTS",
        "verbas rescisórias",
        "acordo art. 484-A CLT",
      ]}
      features={[
        "Saldo de salário pelos dias trabalhados no mês da saída",
        "Aviso prévio proporcional (Lei 12.506/2011): 30 dias + 3 por ano completo, limitado a 90",
        "13º salário proporcional aos meses do ano",
        "Férias proporcionais e férias vencidas, ambas com 1/3 constitucional",
        "FGTS do mês da rescisão (8%) e multa de 40% (sem justa causa) ou 20% (acordo mútuo)",
        "Quatro tipos de rescisão: sem justa causa, pedido de demissão, justa causa e acordo mútuo",
      ]}
      content={
        <>
          <h2 className="text-h3 text-navy">O que muda em cada tipo de rescisão</h2>
          <p>
            Na <strong>dispensa sem justa causa</strong> o trabalhador recebe o conjunto completo:
            saldo de salário, aviso prévio indenizado proporcional, 13º proporcional, férias
            proporcionais e vencidas com 1/3, FGTS do mês e multa de 40% sobre o saldo do FGTS
            acrescido do depósito do mês.
          </p>
          <p>
            No <strong>pedido de demissão</strong> não há aviso prévio indenizado a favor do
            empregado nem multa do FGTS; permanecem o saldo de salário, o 13º proporcional e as
            férias proporcionais e vencidas com 1/3. Na <strong>dispensa por justa causa</strong>{" "}
            ficam apenas o saldo de salário e as férias vencidas com 1/3, quando existirem, 13º e
            férias proporcionais não são pagos.
          </p>

          <h2 className="text-h3 text-navy">Acordo mútuo (art. 484-A da CLT)</h2>
          <p>
            No distrato por acordo entre empregado e empregador, previsto no art. 484-A da CLT, o
            aviso prévio indenizado é pago pela metade e a multa do FGTS cai para 20%. As demais
            verbas, saldo de salário, 13º e férias proporcionais, férias vencidas e 1/3, são
            devidas integralmente. A calculadora aplica essas reduções automaticamente ao selecionar
            o acordo mútuo.
          </p>

          <h2 className="text-h3 text-navy">Base de cálculo e aviso prévio proporcional</h2>
          <p>
            A remuneração usada como base soma o salário-base às horas extras habituais e às
            comissões informadas. Para chegar à média das horas extras, a calculadora converte a
            quantidade de horas em valor com o divisor da data em que foram trabalhadas: 220 até
            15/12/2026, 210 de 16/12/2026 a 15/12/2027 e 200 a partir de 16/12/2027, conforme a
            Emenda Constitucional 141/2026 e o art. 5º do Decreto 13.173/2026. O aviso prévio segue a Lei 12.506/2011: 30 dias, mais 3 dias por
            ano completo de serviço, até o limite de 90 dias. O resultado é uma estimativa a partir
            dos dados informados e não considera descontos de INSS, IRRF, faltas, adiantamentos ou
            verbas previstas em convenção coletiva.
          </p>

          <h2 className="text-h3 text-navy">Cálculo por situação de saída</h2>
          <p>
            Cada situação tem regra própria de aviso prévio, FGTS e verbas proporcionais. As páginas
            abaixo trazem a explicação específica, a base legal e as perguntas mais comuns de cada
            uma.
          </p>
          <ul>
            {RESCISAO_SITUACOES.map(s => (
              <li key={s.slug} className="border-t border-cream-dark py-3">
                <Link
                  to={rescisaoPath(s.slug)}
                  className="text-navy underline underline-offset-4 hover:text-gold"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      }
      respostaDireta={
        <>
          <p>
            Na dispensa sem justa causa, o trabalhador recebe saldo de salário, aviso prévio
            proporcional, 13º proporcional, férias proporcionais e vencidas com 1/3, FGTS do mês e
            multa de 40% sobre o saldo do FGTS. O aviso prévio é de 30 dias, mais 3 por ano completo
            de serviço, até 90 dias (Lei 12.506/2011).
          </p>
          <p>
            No pedido de demissão não há aviso prévio indenizado a favor do empregado nem multa do
            FGTS. No acordo mútuo (art. 484-A da CLT), o aviso prévio indenizado e a multa do FGTS
            caem pela metade: a multa passa a 20%.
          </p>
        </>
      }
      faq={[
        {
          question: "Como calcular o valor do aviso prévio proporcional por tempo de serviço?",
          answer:
            "Divida o salário por 30 e multiplique pelos dias de aviso. São 30 dias, mais 3 dias por ano completo de serviço, com limite de 90 dias (Lei 12.506/2011). Quem tem 4 anos completos, por exemplo, tem 42 dias de aviso.",
        },
        {
          question: "Qual a porcentagem da multa do FGTS em demissão por acordo mútuo?",
          answer:
            "No acordo do art. 484-A da CLT a multa é de 20% sobre o saldo do FGTS, metade dos 40% da dispensa sem justa causa. O trabalhador pode sacar até 80% do saldo e não tem direito ao seguro-desemprego.",
        },
        {
          question: "Quem pede demissão tem direito a receber o décimo terceiro salário proporcional?",
          answer:
            "Sim. No pedido de demissão o empregado recebe o 13º proporcional aos meses trabalhados no ano, além do saldo de salário e das férias proporcionais e vencidas com 1/3. Não recebe multa do FGTS nem aviso prévio indenizado.",
        },
        {
          question: "O cálculo substitui a homologação ou o TRCT?",
          answer:
            "Não. O resultado é uma estimativa de referência a partir dos dados informados. O termo de rescisão e os valores efetivamente devidos devem ser conferidos com o empregador e, quando for o caso, com o sindicato ou um advogado trabalhista.",
        },
        {
          question: "O que muda no acordo mútuo do art. 484-A da CLT?",
          answer:
            "O aviso prévio indenizado é pago pela metade e a multa do FGTS é de 20%, em vez dos 40% da dispensa sem justa causa. As demais verbas rescisórias continuam devidas integralmente.",
        },
        {
          question: "Como funciona o aviso prévio proporcional?",
          answer:
            "Pela Lei 12.506/2011 são 30 dias de aviso prévio, acrescidos de 3 dias por ano completo de serviço, com limite total de 90 dias. A calculadora aplica esse cálculo com base nas datas de admissão e demissão.",
        },
        {
          question: "Qual divisor usar no salário-hora das horas extras depois de 16/12/2026?",
          answer:
            "Depende da data em que as horas foram trabalhadas. Até 15/12/2026 vale o divisor 220, da jornada de 44 horas semanais. De 16/12/2026 a 15/12/2027 o limite é de 42 horas e o divisor é 210. A partir de 16/12/2027 o limite é de 40 horas e o divisor é 200 (Emenda Constitucional 141/2026, art. 6º, e Decreto 13.173/2026, art. 5º). Divisor menor previsto em lei, norma coletiva ou contrato prevalece quando for mais favorável ao empregado. Saldo de salário, férias, 13º, aviso prévio e FGTS seguem as mesmas fórmulas.",
        },
        {
          question: "O cálculo já desconta INSS e Imposto de Renda?",
          answer:
            "Não. A calculadora apresenta os valores brutos das verbas rescisórias. Descontos previdenciários, fiscais e outros ajustes (faltas, adiantamentos, previsões de convenção coletiva) não são considerados.",
        },
        {
          question: "Preciso de conta para calcular?",
          answer:
            "Não. O cálculo é livre e sem login. A conta gratuita só é necessária para exportar o resultado em PDF e salvar o histórico.",
        },
      ]}
    >
      <RescisaoCalc />
    </CalculatorLanding>
  );
}
