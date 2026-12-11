import { useEffect } from "react";

/** Subtle scroll parallax between the lawyer photo and its floating caption. Desktop only, respects reduced motion. */
export function useFloatParallax() {
  useEffect(() => {
    const preference = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const figure = document.querySelector<HTMLElement>("[data-float-figure]");
      const photo = figure?.querySelector<HTMLElement>("[data-float-photo]");
      const caption = figure?.querySelector<HTMLElement>("[data-float-caption]");
      if (!figure || !photo || !caption) return;
      if (!preference.matches) { photo.style.transform = ""; caption.style.transform = ""; return; }
      const rect = figure.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      photo.style.transform = `translate3d(0, ${progress * 40}px, 0) scale(1.12)`;
      caption.style.transform = `translate3d(0, ${progress * -60}px, 0)`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
}
