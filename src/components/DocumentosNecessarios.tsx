import { documentosPara, DOCUMENTOS_NOTA, DOCUMENTOS_TITULO } from "@/seo/documentosNecessarios";

/** Lista de documentos normalmente necessários de uma página; não renderiza nada quando a página não tem lista. */
export function DocumentosNecessarios({ path, className = "" }: { path: string; className?: string }) {
  const d = documentosPara(path);
  if (!d) return null;
  return (
    <section className={className} aria-labelledby="documentos-necessarios">
      <h2 id="documentos-necessarios" className="text-h3 text-navy">{DOCUMENTOS_TITULO}</h2>
      <p className="mt-3 font-sans text-sm leading-relaxed text-navy/70">{d.contexto}</p>
      <ul className="mt-4 space-y-2 border-t border-cream-dark pt-4">
        {d.itens.map((item) => (
          <li key={item} className="font-sans text-sm leading-relaxed text-navy/80">{item}</li>
        ))}
      </ul>
      {d.base && <p className="mt-4 font-sans text-sm leading-relaxed text-navy/70">{d.base}</p>}
      <p className="mt-3 text-note text-navy/60">{DOCUMENTOS_NOTA}</p>
    </section>
  );
}
