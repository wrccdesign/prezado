import { useEffect, useRef, type ReactNode } from "react";
import professional from "@/assets/landing/profissional-escritorio.webp.asset.json";

export function HeroEditorial({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const document = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preference = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!container.current || !photo.current || !document.current) return;
      if (!preference.matches) {
        photo.current.style.transform = "";
        document.current.style.transform = "";
        return;
      }
      const rect = container.current.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const distance = Math.max(-200, Math.min(600, window.scrollY));
      photo.current.style.transform = `translate3d(0, ${distance * 0.045}px, 0) scale(1.08)`;
      document.current.style.transform = `translate3d(0, ${distance * -0.025}px, 0)`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    preference.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      preference.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={container} className="relative pb-0 lg:pb-4" aria-label="Fotografia editorial e decisão com fonte">
      <div className="aspect-[4/3] sm:aspect-[5/4] lg:aspect-square overflow-hidden rounded-lg bg-cream-dark">
        <img ref={photo} src={professional.url} alt="Profissional em um escritório moderno" width={768} height={1024} fetchPriority="high" className="h-full w-full object-cover object-[center_25%]" />
      </div>
      <div ref={document} className="relative -mt-16 mx-3 sm:mx-6 lg:mx-0 lg:-ml-10 lg:mr-12">
        {children}
      </div>
    </div>
  );
}