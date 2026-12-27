import { Link } from "react-router-dom";

const acoes = [
  { id: "conferir", tag: "Sem cadastro", title: "Conferir", benefit: "Confira artigos, prazos e valores da minuta, com link para a fonte.", label: "Conferir com exemplo", to: "/conferir-protocolo?exemplo=1" },
  { id: "calcular", tag: "Grátis, sem cadastro", title: "Calcular", benefit: "Calcule correção e juros, com memória mês a mês pelas séries oficiais.", label: "Abrir calculadoras", to: "/calculadoras" },
  { id: "consultar", tag: "Com link da fonte", title: "Consultar", benefit: "Consulte decisões e abra a origem. Se não localizar, a busca informa.", label: "Consultar decisões", to: "/jurisprudencia" },
  { id: "redigir", tag: "Com conta", title: "Redigir", benefit: "Organize fatos e pedidos em uma petição para revisar antes de usar.", label: "Gerar uma petição", to: "/peticao" },
];

function ActionPreview({ id }: { id: string }) {
  const frame = "h-24 overflow-hidden rounded border border-cream-dark bg-cream p-3 text-navy";
  if (id === "conferir") return (
    <div className={frame}>
      <p className="text-xs font-medium">Artigos da minuta</p>
      <div className="mt-1 flex items-center justify-between gap-2 border-t border-cream-dark pt-1 text-xs"><span>Art. 300, CPC</span><span>Planalto</span></div>
      <div className="mt-1 flex items-center justify-between gap-2 border-t border-cream-dark pt-1 text-xs"><span>Art. 406, CC</span><span>Lei 14.905</span></div>
    </div>
  );
  if (id === "calcular") return (
    <div className={frame}>
      <p className="text-xs font-medium">IPCA + Taxa Legal</p>
      <svg viewBox="0 0 220 56" role="img" aria-label="Gráfico ilustrativo de formato, sem representar taxas" className="mt-1 h-10 w-full text-navy/60">
        <path d="M0 54H220" stroke="currentColor" strokeWidth="1" />
        {[26, 34, 30, 40, 38, 46, 49].map((height, i) => <rect key={i} x={12 + i * 29} y={54 - height} width="16" height={height} rx="1" fill="currentColor" />)}
      </svg>
    </div>
  );
  if (id === "consultar") return (
    <div className={frame}>
      <div className="flex items-center justify-between gap-2 text-xs"><span className="font-medium">Processo CNJ</span><span className="rounded border border-navy/20 px-1.5 py-0.5">Tribunal</span></div>
      <p className="mt-2 break-all font-mono text-[10px]">0035130-32.2024.8.16.0182</p>
      <p className="mt-1 border-t border-cream-dark pt-1 font-serif text-xs">TJPR. Rescisão contratual, dever de informação.</p>
    </div>
  );
  return (
    <div className="h-24 overflow-hidden rounded border border-navy bg-navy p-3 text-cream">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-medium">Petição para revisar</p><span className="rounded border border-gold/50 px-1.5 py-0.5 text-[10px] text-gold">Timbre PDF</span></div>
      <div className="mt-2 grid grid-cols-2 gap-2 border-t border-cream/20 pt-2 font-serif text-xs"><p>Dos fatos</p><p>Dos pedidos</p></div>
      <p className="mt-1 text-[10px] text-cream/80">Timbre no plano Escritório.</p>
    </div>
  );
}

export function HomeActions() {
  return (
    <section aria-labelledby="home-acoes-titulo">
      <h2 id="home-acoes-titulo" className="sr-only">O que fazer agora: conferir, calcular, consultar e redigir</h2>
      <ul className="grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2 lg:grid-cols-4">
        {acoes.map(a => (
          <li key={a.id} className="flex min-w-0 flex-col bg-card p-4">
            <ActionPreview id={a.id} />
            <p className="mt-1 text-xs text-navy/75">{a.tag}</p>
            <h3 className="mt-1 font-serif text-xl font-semibold leading-tight text-navy">{a.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/80">{a.benefit}</p>
            <Link to={a.to} className="mt-3 self-start text-sm font-medium text-navy underline decoration-navy/40 underline-offset-4 transition-colors duration-150 hover:decoration-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy focus-visible:outline-offset-4">{a.label}</Link>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-navy/75">Miniaturas ilustrativas da apresentação, não resultados de uma consulta atual.</p>
    </section>
  );
}
