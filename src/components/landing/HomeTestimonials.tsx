import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPaymentEnvironmentSafe } from "@/lib/payment-env";
import { loadHomeTestimonials, type Testimonial } from "@/lib/testimonials";
import type { CoverflowItem } from "./TestimonialCoverflow";

// O carrossel e a biblioteca de animação só são baixados quando há o que mostrar.
const TestimonialCoverflow = lazy(() => import("./TestimonialCoverflow"));

/** Exemplo de layout exibido somente fora do site publicado, sem nome, cargo, empresa, número ou foto. */
export const PLACEHOLDER_TESTIMONIALS: CoverflowItem[] = [0, 1, 2, 3].map(i => ({
  id: `exemplo-${i}`, name: "Exemplo de layout", role: "Nome, função e empresa entram aqui", company: "",
  quote: "Espaço reservado para um relato autorizado.", placeholder: true,
}));

/** Depoimentos reais do admin. No site publicado, a lista vazia não ocupa espaço na Home. */
export function HomeTestimonials({ items }: { items?: Testimonial[] }) {
  const query = useQuery({ queryKey: ["home-testimonials"], queryFn: loadHomeTestimonials, enabled: !items, staleTime: 30 * 60_000, retry: false });
  const real: CoverflowItem[] = items ?? query.data ?? [];
  const preview = !items && query.isSuccess && getPaymentEnvironmentSafe() === "sandbox";
  const list = real.length ? real : preview ? PLACEHOLDER_TESTIMONIALS : [];
  if (!list.length) return null;
  return <Suspense fallback={null}><TestimonialCoverflow items={list} /></Suspense>;
}
