import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps } from "react";
import type { CorrecaoCalc } from "@/components/calculators/CorrecaoCalc";

const Calculator = lazy(() => import("@/components/calculators/CorrecaoCalc").then(module => ({ default: module.CorrecaoCalc })));

// Keep calculator dependencies out of the opening download. Start loading before
// the reader reaches the form, and never unmount an edited calculation on scroll.
export function DeferredCorrecaoCalc(props: ComponentProps<typeof CorrecaoCalc>) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) { setReady(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "600px" });
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const fallback = <p role="status" className="text-navy/70">Carregando calculadora de correção e juros...</p>;
  return <div ref={container} className="min-h-[560px] sm:min-h-[440px]">
    {ready ? <Suspense fallback={fallback}><Calculator {...props} /></Suspense> : fallback}
  </div>;
}