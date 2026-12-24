import { Link } from "react-router-dom";

// Exemplos verificáveis: o artigo e o cálculo podem ser refeitos pelo próprio link;
// a decisão é o registro real exibido na ficha do topo.
const acoes = [
  {
    eyebrow: "Sem cadastro",
    title: "Conferir",
    benefit: "Leis, prazos e valores da minuta conferidos na fonte, item por item.",
    example: "art. 300 do CPC: localizado, com link para o Planalto.",
    link: { label: "Testar com exemplo", to: "/conferir-protocolo?exemplo=1" },
  },
  {
    eyebrow: "Grátis, sem cadastro",
    title: "Calcular",
    benefit: "Correção e juros com séries do Banco Central e memória mês a mês.",
    example: "R$ 10.000,00 desde 15/01/2024: saldo corrigido de R$ 10.751,12 em 09/2024.",
    link: { label: "Calcular correção e juros", to: "/calculadoras/correcao-monetaria-juros-lei-14905" },
  },
  {
    eyebrow: "Com link da fonte",
    title: "Consultar",
    benefit: "Decisões com link do tribunal e leis no texto oficial. Sem resultado, a busca avisa.",
    example: "TJPR, processo 0035130-32.2024.8.16.0182, com ementa e link de origem.",
    link: { label: "Consultar decisões", to: "/jurisprudencia" },
  },
  {
    eyebrow: "Com conta",
    title: "Redigir",
    benefit: "Fatos e pedidos viram uma Petição para revisar, com a verificação das citações exibida.",
    example: "Contestação ou Apelação a partir de um documento analisado.",
    link: { label: "Gerar uma petição", to: "/peticao" },
    extra: { label: "Ver modelos de minutas, sem conta", to: "/modelos-de-minutas" },
  },
];

const linkClass = "text-sm font-medium text-navy underline decoration-navy/35 underline-offset-4 transition-colors duration-150 hover:decoration-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2";

export function HomeActions() {
  return (
    <section aria-labelledby="home-acoes-titulo">
      <h2 id="home-acoes-titulo" className="sr-only">O que fazer agora: conferir, calcular, consultar e redigir</h2>
      <ul className="grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2">
        {acoes.map((a) => (
          <li key={a.title} className="flex flex-col bg-card p-5 lg:p-4 xl:p-5">
            <p className="text-note text-navy/65">{a.eyebrow}</p>
            <h3 className="mt-1 font-serif text-2xl font-medium leading-tight text-navy">{a.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-navy/80">{a.benefit}</p>
            <p className="mt-3 flex-1 border-l-2 border-cream-dark pl-3 text-note text-navy/70">
              <span className="font-medium text-navy">Exemplo: </span>{a.example}
            </p>
            <div className="mt-4 flex flex-col items-start gap-2">
              <Link to={a.link.to} className={linkClass}>{a.link.label}</Link>
              {a.extra && <Link to={a.extra.to} className="text-note text-navy/70 underline decoration-navy/30 underline-offset-4 hover:text-navy">{a.extra.label}</Link>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-note text-navy/70">
        Também no Honorífico:{" "}
        <Link to="/diagnostico" className="text-navy underline underline-offset-4">Diagnóstico</Link>,{" "}
        <Link to="/analise" className="text-navy underline underline-offset-4">Análise de documentos</Link> e{" "}
        <Link to="/chat" className="text-navy underline underline-offset-4">Chat jurídico</Link>.
      </p>
    </section>
  );
}
