import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { avatarInitials } from "@/lib/profileAvatar";
import { testimonialByline, type Testimonial } from "@/lib/testimonials";

/** Um cartão do palco. `placeholder` marca o exemplo de layout exibido só na prévia. */
export type CoverflowItem = Pick<Testimonial, "id" | "name" | "role" | "company" | "quote"> & { photoUrl?: string | null; placeholder?: boolean };

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function Card({ item, i, count, pos, w, reduce, active }: { item: CoverflowItem; i: number; count: number; pos: MotionValue<number>; w: number; reduce: boolean; active: boolean }) {
  const d = useTransform(pos, p => i - p);
  const x = useTransform(d, v => (reduce ? v * (w + 16) : Math.sign(v) * Math.min(Math.abs(v), 1) * w * 0.62 + Math.max(0, Math.abs(v) - 1) * w * 0.3 * Math.sign(v)));
  const rotateY = useTransform(d, v => (reduce ? 0 : clamp(v, -1.4, 1.4) * -38));
  const scale = useTransform(d, v => (reduce ? 1 : 1 - Math.min(Math.abs(v), 2) * 0.12));
  const z = useTransform(d, v => (reduce ? 0 : -Math.min(Math.abs(v), 2) * 120));
  const opacity = useTransform(d, v => Math.max(0, 1 - Math.abs(v) * (reduce ? 1 : 0.38)));
  const zIndex = useTransform(d, v => 100 - Math.round(Math.abs(v) * 10));
  const filter = useTransform(d, v => (reduce ? "blur(0px)" : `blur(${Math.min(Math.abs(v), 2) * 1.6}px)`));
  // Parallax: aspas, texto e assinatura deslizam em velocidades diferentes enquanto o cartão cruza o palco.
  const textX = useTransform(d, v => (reduce ? 0 : v * -26));
  const markX = useTransform(d, v => (reduce ? 0 : v * -12));
  const personX = useTransform(d, v => (reduce ? 0 : v * 18));
  const byline = testimonialByline(item);
  return (
    <motion.li role="group" aria-roledescription="depoimento" aria-label={`${i + 1} de ${count}`} aria-hidden={!active}
      className="col-start-1 row-start-1 list-none justify-self-center will-change-transform"
      style={{ width: w, x, rotateY, scale, z, opacity, zIndex, filter, pointerEvents: active ? "auto" : "none" }}>
      <figure className="flex h-full flex-col overflow-hidden rounded-lg border border-cream-dark bg-card p-6 sm:p-10">
        <motion.span aria-hidden="true" style={{ x: markX }} className="testimonial-serif block h-9 text-6xl leading-none text-navy/20">“</motion.span>
        <motion.blockquote style={{ x: textX }} className="testimonial-serif mt-4 flex-1 whitespace-pre-line break-words text-[1.125rem] leading-[1.55] text-navy sm:text-[1.375rem] sm:leading-[1.5]">{item.quote}</motion.blockquote>
        <figcaption className="mt-8 border-t border-cream-dark pt-6">
          <motion.span style={{ x: personX }} className="flex items-center gap-4">
            {item.photoUrl ? <img src={item.photoUrl} alt="" width={56} height={56} loading="lazy" decoding="async" draggable={false} className="h-14 w-14 shrink-0 rounded-full object-cover" />
              : <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cream-dark text-base font-medium text-navy/70">{item.placeholder ? "" : avatarInitials(item.name)}</span>}
            <span className="min-w-0 break-words">
              <span className="testimonial-serif block text-lg font-medium text-navy">{item.name}</span>
              {byline && <span className="mt-1 block text-note text-navy/60">{byline}</span>}
            </span>
          </motion.span>
        </figcaption>
      </figure>
    </motion.li>
  );
}

/** Ponto que estica no relato ativo: duas pontas e um miolo movidos só por transform. */
function Dot({ i, pos }: { i: number; pos: MotionValue<number> }) {
  const a = useTransform(pos, p => clamp(1 - Math.abs(i - p), 0, 1));
  const left = useTransform(a, v => v * -6);
  const right = useTransform(a, v => v * 6);
  const part = "absolute left-1/2 top-0 h-1.5";
  return (
    <span aria-hidden="true" className="relative block h-1.5 w-[18px]">
      {["bg-navy/25", "bg-gold"].map((color, layer) => (
        <motion.span key={color} className="absolute inset-0" style={layer ? { opacity: a } : undefined}>
          <motion.span className={`${part} -ml-[3px] w-1.5 rounded-full ${color}`} style={{ x: left }} />
          <motion.span className={`${part} -ml-[3px] w-1.5 rounded-full ${color}`} style={{ x: right }} />
          <motion.span className={`${part} -ml-[6px] w-3 ${color}`} style={{ scaleX: a }} />
        </motion.span>
      ))}
    </span>
  );
}

/** Mecânica do Testimonial Coverflow (palco 3D, arraste com impulso, parallax) com o branding do Honorífico. */
export default function TestimonialCoverflow({ items }: { items: CoverflowItem[] }) {
  const reduce = !!useReducedMotion();
  const count = items.length;
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(340);
  const [index, setIndex] = useState(0);
  const [grabbing, setGrabbing] = useState(false);
  const pos = useMotionValue(0);
  const down = useRef<{ id: number; x: number; p: number; t: number; v: number } | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => { if (el.offsetWidth) setW(Math.max(220, Math.min(560, el.offsetWidth - 56))); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback((n: number, velocity = 0) => {
    const target = clamp(n, 0, count - 1);
    setIndex(target);
    animate(pos, target, reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 17, velocity });
  }, [count, pos, reduce]);

  useEffect(() => { if (index > count - 1) goTo(count - 1); }, [count, index, goTo]);

  // Os cartões seguem o ponteiro; ao soltar, a velocidade vira impulso até o relato mais próximo.
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (count < 2 || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pos.stop();
    down.current = { id: e.pointerId, x: e.clientX, p: pos.get(), t: performance.now(), v: 0 };
    setGrabbing(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d || d.id !== e.pointerId) return;
    let next = d.p - (e.clientX - d.x) / (w * 0.62);
    if (next < 0) next *= 0.35;
    if (next > count - 1) next = count - 1 + (next - (count - 1)) * 0.35;
    const now = performance.now();
    const instant = (next - pos.get()) / Math.max(1, now - d.t) * 1000;
    d.v = d.v * 0.4 + instant * 0.6;
    d.t = now;
    pos.set(next);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d || d.id !== e.pointerId) return;
    down.current = null;
    setGrabbing(false);
    const v = performance.now() - d.t > 120 ? 0 : clamp(d.v, -12, 12);
    const from = Math.round(d.p);
    goTo(clamp(Math.round(pos.get() + v * 0.12), from - 1, from + 1), v); // um relato por gesto, mesmo em arraste muito rápido
  };
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === "ArrowRight" ? index + 1 : e.key === "ArrowLeft" ? index - 1 : e.key === "Home" ? 0 : e.key === "End" ? count - 1 : null;
    if (to === null) return;
    e.preventDefault();
    goTo(to);
  };
  const progress = useTransform(pos, p => (count > 1 ? clamp(p / (count - 1), 0, 1) : 1));
  const arrow = "flex h-11 w-11 items-center justify-center rounded-full border border-cream-dark bg-card text-navy transition-colors duration-150 hover:bg-cream-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/40 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-card";

  return (
    <section id="depoimentos" aria-labelledby="depoimentos-titulo" aria-roledescription="carrossel" className="scroll-mt-20 overflow-hidden border-t border-cream-dark bg-cream py-16 text-navy md:py-24">
      <div className="container mx-auto max-w-[1120px] px-4 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div className="max-w-[60ch]">
            <h2 id="depoimentos-titulo" className="text-h2 text-navy">Na prática de quem usa</h2>
            <p className="mt-3 text-body-serif text-navy/75">Relatos de quem usa o Honorífico no trabalho, publicados com autorização.</p>
          </div>
          {count > 1 && <div className="flex shrink-0 gap-2">
            {[-1, 1].map(n => (
              <motion.button key={n} type="button" aria-label={n < 0 ? "Anterior" : "Próximo"} onClick={() => goTo(index + n)} disabled={index + n < 0 || index + n > count - 1}
                whileTap={reduce ? undefined : { scale: 0.88 }} className={arrow}>
                {n < 0 ? <ChevronLeft className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
              </motion.button>
            ))}
          </div>}
        </div>

        <div ref={wrap} role="group" tabIndex={count > 1 ? 0 : undefined}
          aria-label={count > 1 ? "Depoimentos, use as teclas esquerda e direita ou arraste para navegar" : "Depoimento"}
          onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          className={`-mx-4 mt-8 touch-pan-y select-none rounded-lg py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/40 sm:mx-0 ${count > 1 ? (grabbing ? "cursor-grabbing" : "cursor-grab") : ""}`}
          style={{ perspective: 1000 }}>
          <ul className="m-0 grid p-0" style={{ transformStyle: "preserve-3d" }}>
            {items.map((item, i) => <Card key={item.id} item={item} i={i} count={count} pos={pos} w={w} reduce={reduce} active={i === index} />)}
          </ul>
        </div>

        {count > 1 && <div className="mt-2 flex items-center gap-4">
          <div aria-hidden="true" className="h-0.5 flex-1 overflow-hidden rounded-full bg-cream-dark">
            <motion.div className="h-full origin-left bg-gold" style={{ scaleX: progress }} />
          </div>
          <div role="group" aria-label="Escolher depoimento" className="flex">
            {items.map((item, i) => (
              <button key={item.id} type="button" aria-label={`Mostrar depoimento ${i + 1} de ${count}`} aria-current={i === index ? "true" : undefined} onClick={() => goTo(i)}
                className="flex h-11 w-8 items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/40">
                <Dot i={i} pos={pos} />
              </button>
            ))}
          </div>
          <p aria-live="polite" aria-atomic="true" className="sr-only">Depoimento {index + 1} de {count}{items[index]?.name ? `: ${items[index].name}` : ""}</p>
        </div>}
      </div>
    </section>
  );
}
