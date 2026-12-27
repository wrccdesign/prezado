import { Link } from "react-router-dom";

const acoes = [
  { id: "conferir", tag: "Sem cadastro", title: "Conferir", benefit: "Confira artigos, prazos e valores da minuta, com link para a fonte.", label: "Conferir com exemplo", to: "/conferir-protocolo?exemplo=1" },
  { id: "calcular", tag: "Grátis, sem cadastro", title: "Calcular", benefit: "Calcule correção e juros, com memória mês a mês pelas séries oficiais.", label: "Abrir calculadoras", to: "/calculadoras" },
  { id: "consultar", tag: "Com link da fonte", title: "Consultar", benefit: "Consulte decisões e abra a origem. Se não localizar, a busca informa.", label: "Consultar decisões", to: "/jurisprudencia" },
  { id: "redigir", tag: "Com conta", title: "Redigir", benefit: "Organize fatos e pedidos em uma petição para revisar antes de usar.", label: "Gerar uma petição", to: "/peticao" },
];

export function HomeActions() {
  return (
    <section aria-labelledby="home-acoes-titulo">
      <h2 id="home-acoes-titulo" className="sr-only">O que fazer agora: conferir, calcular, consultar e redigir</h2>
      <ul className="grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2 lg:grid-cols-4">
        {acoes.map(a => (
          <li key={a.id} className="flex min-w-0 flex-col bg-card p-6 sm:p-7">
            <p className="text-xs text-navy/75">{a.tag}</p>
            <h3 className="mt-3 font-serif text-2xl font-semibold leading-tight text-navy">{a.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-navy/80">{a.benefit}</p>
            <Link to={a.to} className="mt-6 self-start text-sm font-medium text-navy underline decoration-navy/40 underline-offset-4 transition-colors duration-150 hover:decoration-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy focus-visible:outline-offset-4">{a.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
