import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Testimonials = lazy(() => import("./HomeTestimonials").then(module => ({ default: module.HomeTestimonials })));

// Avoid competing with the hero image/fonts for network and CPU. Once loaded,
// keep the carousel mounted so scrolling never resets the selected testimony.
export function DeferredHomeTestimonials() {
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
  return <div ref={container}>{ready && <Suspense fallback={null}><Testimonials /></Suspense>}</div>;
}