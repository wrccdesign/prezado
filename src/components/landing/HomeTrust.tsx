const itens = [
  { title: "Fonte", text: "Leis no texto compilado do Planalto, índices das séries do Banco Central e decisões com dados públicos do CNJ, com link para a origem quando disponível." },
  { title: "Não localizado", text: "Quando a busca não encontra a lei ou a decisão, o resultado diz não localizado. Isso não significa que ela não exista." },
  { title: "Privacidade da minuta", text: "Na conferência, a minuta não é salva nem enviada à IA. Só os identificadores dos artigos e as entradas dos cálculos são consultados." },
  { title: "Limites", text: "A conferência não certifica vigência, tese jurídica ou tempestividade, e não substitui a revisão de quem assina a peça." },
];

export function HomeTrust() {
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-12 md:items-end">
        <h2 className="text-h2 md:col-span-6">Em que confiar, e até onde</h2>
        <p className="text-body-serif text-navy/75 max-w-[52ch] md:col-span-6">
          Sem selo e sem certificação. O que sustenta cada resultado é o link para a fonte, que você mesmo abre.
        </p>
      </div>
      <dl className="mt-8 grid gap-px overflow-hidden rounded-lg border border-cream-dark bg-cream-dark sm:grid-cols-2 lg:grid-cols-4">
        {itens.map((i) => (
          <div key={i.title} className="bg-card p-5">
            <dt className="text-h3">{i.title}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-navy/75">{i.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
