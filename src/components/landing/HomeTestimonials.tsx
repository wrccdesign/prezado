import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { avatarInitials } from "@/lib/profileAvatar";
import { loadHomeTestimonials, testimonialByline, type Testimonial } from "@/lib/testimonials";

function Photo({ t, size }: { t: Testimonial; size: "sm" | "lg" }) {
  const box = size === "lg" ? "h-14 w-14 text-base" : "h-11 w-11 text-sm";
  return t.photoUrl
    ? <img src={t.photoUrl} alt="" width={112} height={112} loading="lazy" decoding="async" className={`${box} shrink-0 rounded-full object-cover`} />
    : <span aria-hidden="true" className={`${box} flex shrink-0 items-center justify-center rounded-full bg-cream-dark font-sans font-medium text-navy/70`}>{avatarInitials(t.name)}</span>;
}

/**
 * Depoimentos reais, gerenciados em /admin/depoimentos. Sem `items`, lê do banco e
 * não ocupa espaço enquanto a seção estiver desligada ou vazia.
 */
export function HomeTestimonials({ items }: { items?: Testimonial[] }) {
  const query = useQuery({ queryKey: ["home-testimonials"], queryFn: loadHomeTestimonials, enabled: !items, staleTime: 30 * 60_000, retry: false });
  const list = items ?? query.data ?? [];
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(false);
  const count = list.length;
  const active = list[Math.min(index, count - 1)];

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      setAuto(window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches ?? false);
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [count > 0]);

  if (!active) return null;
  const byline = testimonialByline(active);
  const choose = (i: number) => { setAuto(false); setIndex(i); };

  return (
    <section ref={section} id="depoimentos" aria-labelledby="depoimentos-titulo" className="scroll-mt-20 border-t border-cream-dark bg-cream py-16 text-navy md:py-24">
      <div className={`testimonial-reveal container mx-auto max-w-[1120px] px-4 sm:px-6 ${visible ? "is-visible" : ""}`}>
        <div className="max-w-[60ch]">
          <h2 id="depoimentos-titulo" className="text-h2 text-navy">Na prática de quem usa</h2>
          <p className="mt-3 text-body-serif text-navy/75">Relatos de quem usa o Honorífico no trabalho, publicados com autorização.</p>
        </div>

        <div className={`mt-10 grid gap-6 lg:grid-cols-12 lg:gap-10 ${count > 1 ? "" : "max-w-[820px]"}`}>
          <figure className={`rounded-lg border border-cream-dark bg-card p-6 sm:p-10 lg:p-12 ${count > 1 ? "lg:col-span-8" : "lg:col-span-12"}`} aria-live={auto ? "off" : "polite"}>
            <div key={active.id} className="testimonial-quote flex h-full flex-col">
              <span aria-hidden="true" className="block h-8 select-none testimonial-serif text-6xl leading-none text-navy/20">“</span>
              <blockquote className="mt-4 flex-1 testimonial-serif text-[1.375rem] leading-[1.45] text-navy sm:text-[1.625rem] sm:leading-[1.4] lg:min-h-[9rem]">
                {active.quote}
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4 border-t border-cream-dark pt-6">
                <Photo t={active} size="lg" />
                <span className="min-w-0">
                  <span className="block testimonial-serif text-lg font-medium text-navy">{active.name}</span>
                  {byline && <span className="mt-0.5 block text-note text-navy/60">{byline}</span>}
                </span>
              </figcaption>
            </div>
          </figure>

          {count > 1 && (
            <div role="tablist" aria-label="Escolher depoimento" aria-orientation="vertical" className="testimonial-people flex flex-col divide-y divide-cream-dark self-start overflow-hidden rounded-lg border border-cream-dark bg-card lg:col-span-4">
              {list.map((t, i) => {
                const on = t.id === active.id;
                const line = testimonialByline(t);
                return (
                  <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => choose(i)}
                    className={`relative flex items-center gap-3 px-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy/40 ${on ? "bg-cream/60" : "hover:bg-cream/40"}`}>
                    {on && (
                      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-cream-dark">
                        <span key={`${t.id}-${auto}`} onAnimationEnd={() => setIndex((i + 1) % count)}
                          className={`testimonial-progress block h-full w-full bg-gold ${auto ? "is-running" : "is-static"}`} />
                      </span>
                    )}
                    <Photo t={t} size="sm" />
                    <span className="min-w-0">
                      <span className={`block truncate text-sm font-medium ${on ? "text-navy" : "text-navy/75"}`}>{t.name}</span>
                      {line && <span className="block truncate text-note text-navy/55">{line}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
