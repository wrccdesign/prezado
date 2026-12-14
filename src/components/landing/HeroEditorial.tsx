import { useEffect, useRef, type ReactNode } from "react";
import { landingImageProps } from "@/lib/landingImages";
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
      const { x, y } = pointer;
      photo.current.style.transform = `translate3d(${x * -10}px, ${distance * 0.045 + y * -8}px, 0) scale(1.1)`;
      document.current.style.transform = `perspective(1000px) translate3d(${x * 14}px, ${distance * -0.025 + y * 10}px, 0) rotateX(${y * -3}deg) rotateY(${x * 3}deg)`;
    };
    const pointer = { x: 0, y: 0 };
    const move = (event: PointerEvent) => {
      if (!container.current) return;
      const rect = container.current.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      pointer.y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      schedule();
    };
    const leave = () => { pointer.x = 0; pointer.y = 0; schedule(); };
    const section = container.current?.closest("section") ?? container.current;
    section?.addEventListener("pointermove", move);
    section?.addEventListener("pointerleave", leave);
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    preference.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      section?.removeEventListener("pointermove", move);
      section?.removeEventListener("pointerleave", leave);
      preference.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={container} className="relative pb-0 lg:pb-4" aria-label="Fotografia editorial e decisão com fonte">
      <div className="aspect-[4/3] sm:aspect-[5/4] lg:aspect-square overflow-hidden rounded-lg bg-cream-dark">
        <img ref={photo} {...landingImageProps(professional.url, "(min-width: 1024px) 420px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)")} alt="Profissional em um escritório moderno" width={768} height={1024} {...{ fetchpriority: "high" }} className="h-full w-full object-cover object-[center_25%] transition-transform duration-700 ease-out will-change-transform" />
      </div>
      <div ref={document} className="home-float-card relative transition-transform duration-500 ease-out will-change-transform -mt-16 mx-3 sm:mx-6 lg:mx-0 lg:-ml-10 lg:mr-12">
        {children}
      </div>
    </div>
  );
}