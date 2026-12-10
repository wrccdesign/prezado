import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Painel com o documento analisado, para conferir a minuta lado a lado. */
export function SourcePanel({ peca, texto, analise, onCitar }: { peca: string; texto: string; analise: string; onCitar?: (trecho: string, origem: string) => void }) {
  const [busca, setBusca] = useState("");
  const textoRef = useRef<HTMLParagraphElement>(null);
  const [selecao, setSelecao] = useState<{ trecho: string; top: number; left: number } | null>(null);
  const lerSelecao = () => {
    const sel = window.getSelection();
    const trecho = sel?.toString().trim() ?? "";
    if (!onCitar || !sel || sel.rangeCount === 0 || trecho.length < 3 || !textoRef.current?.contains(sel.anchorNode)) { setSelecao(null); return; }
    const r = sel.getRangeAt(0).getBoundingClientRect();
    setSelecao({ trecho, top: Math.max(8, r.top - 44), left: Math.min(window.innerWidth - 160, Math.max(8, r.left + r.width / 2 - 70)) });
  };
  const termo = busca.trim();
  const { partes, total } = useMemo(() => {
    if (termo.length < 3) return { partes: [texto], total: 0 };
    const re = new RegExp(`(${termo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    const partes = texto.split(re);
    return { partes, total: (partes.length - 1) / 2 };
  }, [texto, termo]);
  const origem = peca === "Apelação" ? "Sentença analisada" : "Petição inicial analisada";

  return (
    <section aria-label={origem} className="flex h-full flex-col rounded-lg border border-cream-dark bg-white">
      <header className="border-b border-cream-dark p-4">
        <h2 className="font-serif text-xl font-medium text-navy">{origem}</h2>
        <p className="mt-1 text-sm text-muted-foreground">Confira os argumentos da outra parte enquanto revisa a minuta.</p>
        <Input className="mt-3" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Localizar no documento" aria-label="Localizar no documento" />
        {termo.length >= 3 && <p className="mt-2 text-sm text-muted-foreground tabular-nums" aria-live="polite">{total === 0 ? "Nenhuma ocorrência." : `${total} ${total === 1 ? "ocorrência" : "ocorrências"}.`}</p>}
      </header>
      <div className="flex-1 overflow-y-auto p-4">
        {onCitar && <p className="mb-3 text-sm text-muted-foreground">Selecione um trecho para citá-lo na minuta.</p>}
        <p ref={textoRef} onMouseUp={lerSelecao} onKeyUp={lerSelecao} onTouchEnd={() => setTimeout(lerSelecao, 0)} className="whitespace-pre-wrap font-serif text-[0.95rem] leading-relaxed text-navy">
          {partes.map((p, i) => (i % 2 === 1 ? <mark key={i} className="rounded-sm bg-gold-light/60 text-navy">{p}</mark> : p))}
        </p>
        {analise && (
          <details className="mt-6 border-t border-cream-dark pt-4">
            <summary className="cursor-pointer text-sm font-medium text-navy">Pontos apontados pela análise</summary>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{analise}</p>
          </details>
        )}
      </div>
      {selecao && (
        <Button size="sm" className="fixed z-50 bg-navy text-cream hover:bg-navy-medium" style={{ top: selecao.top, left: selecao.left }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => { onCitar?.(selecao.trecho, origem); setSelecao(null); window.getSelection()?.removeAllRanges(); }}>
          Citar na minuta
        </Button>
      )}
    </section>
  );
}
