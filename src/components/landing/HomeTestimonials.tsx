import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { avatarInitials } from "@/lib/profileAvatar";
import { loadHomeTestimonials, testimonialByline, type Testimonial } from "@/lib/testimonials";

/** Depoimentos reais do admin. A lista vazia não ocupa espaço na Home. */
export function HomeTestimonials({ items }: { items?: Testimonial[] }) {
  const query = useQuery({ queryKey: ["home-testimonials"], queryFn: loadHomeTestimonials, enabled: !items, staleTime: 30 * 60_000, retry: false });
  const list = items ?? query.data ?? [];
  const [selected, setSelected] = useState(0);
  const [drag, setDrag] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState<number>();
  const activeCard = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);
  const count = list.length;
  const index = Math.min(selected, Math.max(0, count - 1));
  const mobile = width < 640;
  const cardWidth = Math.min(620, Math.max(1, width - (mobile ? 48 : 120)));
  const step = cardWidth * (mobile ? 1.06 : 0.72);
  const choose = (n: number) => { setSelected(Math.max(0, Math.min(count - 1, n))); setDrag(0); };

  useEffect(() => {
    setSelected(i => Math.min(i, Math.max(0, count - 1)));
    setDrag(0);
    pointer.current = null;
  }, [count]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [count > 0]);

  useEffect(() => {
    const el = activeCard.current;
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [index, count, width, list[index]?.quote]);

  if (!count) return null;

  return (
    <section id="depoimentos" aria-labelledby="depoimentos-titulo" aria-roledescription="carrossel" className="scroll-mt-20 border-t border-cream-dark bg-cream py-16 text-navy md:py-24">
      <div className="container mx-auto max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-[60ch]">
          <h2 id="depoimentos-titulo" className="text-h2 text-navy">Na prática de quem usa</h2>
          <p className="mt-3 text-body-serif text-navy/75">Relatos de quem usa o Honorífico no trabalho, publicados com autorização.</p>
        </div>
        <div ref={stage} role="group" aria-label={count > 1 ? "Depoimentos, use as teclas esquerda e direita para navegar" : "Depoimento"}
          tabIndex={count > 1 ? 0 : undefined}
          className={`testimonial-stage mt-8 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/40 ${drag ? "is-dragging" : ""}`}
          onKeyDown={e => {
            if (e.key === "ArrowRight") { e.preventDefault(); choose(index + 1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); choose(index - 1); }
            if (e.key === "Home") { e.preventDefault(); choose(0); }
            if (e.key === "End") { e.preventDefault(); choose(count - 1); }
          }}
          onPointerDown={e => {
            if (count < 2 || e.button !== 0) return;
            pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, horizontal: false };
          }}
          onPointerMove={e => {
            const p = pointer.current;
            if (!p || p.id !== e.pointerId) return;
            const dx = e.clientX - p.x;
            const dy = e.clientY - p.y;
            if (!p.horizontal) {
              if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { pointer.current = null; return; }
              if (Math.abs(dx) < 8) return;
              p.horizontal = true;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
            setDrag(Math.max(-step, Math.min(step, dx)) * ((index === 0 && dx > 0) || (index === count - 1 && dx < 0) ? 0.2 : 1));
          }}
          onPointerUp={e => {
            const p = pointer.current;
            if (!p || p.id !== e.pointerId) return;
            const dx = e.clientX - p.x;
            pointer.current = null;
            choose(index + (p.horizontal && Math.abs(dx) > Math.min(70, step * 0.2) ? (dx < 0 ? 1 : -1) : 0));
          }}
          onPointerCancel={() => { pointer.current = null; setDrag(0); }}
          onLostPointerCapture={() => { pointer.current = null; setDrag(0); }}>
          <div className="testimonial-deck mx-auto grid" style={{ width: width ? cardWidth : "calc(100% - 48px)", height }}>
            {list.map((t, i) => {
              const distance = i - index;
              const active = distance === 0;
              const byline = testimonialByline(t);
              const style = {
                "--testimonial-x": `${distance * step + drag}px`,
                "--testimonial-rotate": `${mobile ? 0 : Math.max(-1, Math.min(1, distance)) * -12}deg`,
                "--testimonial-scale": active ? 1 : mobile ? 0.96 : 0.9,
                opacity: active ? 1 : Math.abs(distance) === 1 ? 0.5 : 0,
                zIndex: active ? 10 : 10 - Math.abs(distance),
                pointerEvents: active ? "auto" : "none",
              } as CSSProperties;
              return (
                <figure ref={active ? activeCard : undefined} key={t.id} role="group" aria-roledescription="depoimento" aria-label={`${i + 1} de ${count}`} aria-hidden={!active}
                  className="testimonial-coverflow-card flex min-w-0 flex-col rounded-lg border border-cream-dark bg-card p-6 sm:p-10" style={style}>
                  <span aria-hidden="true" className="testimonial-serif h-9 select-none text-6xl leading-none text-navy/20">“</span>
                  <blockquote className="testimonial-serif mt-4 flex-1 whitespace-pre-line break-words text-[1.25rem] leading-[1.5] text-navy sm:text-[1.5rem]">{t.quote}</blockquote>
                  <figcaption className="mt-8 flex items-start gap-4 border-t border-cream-dark pt-6">
                    {t.photoUrl ? <img src={t.photoUrl} alt="" width={56} height={56} loading="lazy" decoding="async" draggable={false} className="h-14 w-14 shrink-0 rounded-full object-cover" />
                      : <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cream-dark text-base font-medium text-navy/70">{avatarInitials(t.name)}</span>}
                    <span className="min-w-0 break-words"><span className="testimonial-serif block text-lg font-medium text-navy">{t.name}</span>
                      {byline && <span className="mt-1 block text-note text-navy/60">{byline}</span>}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
        {count > 1 && <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button type="button" onClick={() => choose(index - 1)} disabled={index === 0} className="testimonial-control">Anterior</button>
          <div role="group" aria-label="Escolher depoimento" className="flex flex-wrap justify-center">
            {list.map((t, i) => <button key={t.id} type="button" aria-label={`Mostrar depoimento ${i + 1} de ${count}`} aria-current={i === index ? "true" : undefined} onClick={() => choose(i)} className="flex h-11 w-11 items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/40">
              <span aria-hidden="true" className={`h-1.5 rounded-full transition-all duration-200 ${i === index ? "w-5 bg-gold" : "w-1.5 bg-navy/25"}`} />
            </button>)}
          </div>
          <button type="button" onClick={() => choose(index + 1)} disabled={index === count - 1} className="testimonial-control">Próximo</button>
          <p aria-live="polite" aria-atomic="true" className="sr-only">Depoimento {index + 1} de {count}: {list[index].name}</p>
        </div>}
      </div>
    </section>
  );
}
