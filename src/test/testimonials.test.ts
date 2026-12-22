import { describe, expect, it } from "vitest";
import { HOME_TESTIMONIALS_MAX, homeTestimonials, testimonialError } from "@/lib/testimonials";

const row = (position: number, published = true, consent_confirmed = true) => ({ position, published, consent_confirmed });
const draft = { name: "Pessoa de teste", role: "", company: "", quote: "Um relato com tamanho suficiente para o teste.", published: true, consent_confirmed: true };

describe("depoimentos da página inicial", () => {
  it("não mostra nenhum depoimento com a seção desligada no admin", () => {
    expect(homeTestimonials(false, [row(1), row(2)])).toEqual([]);
  });

  it("mostra só publicados e autorizados, na ordem definida no admin", () => {
    const shown = homeTestimonials(true, [row(3), row(1, false), row(2, true, false), row(1)]);
    expect(shown.map(r => r.position)).toEqual([1, 3]);
    expect(shown.every(r => r.published && r.consent_confirmed)).toBe(true);
  });

  it("limita a quantidade exibida", () => {
    expect(homeTestimonials(true, Array.from({ length: 10 }, (_, i) => row(i)))).toHaveLength(HOME_TESTIMONIALS_MAX);
  });

  it("não publica sem a autorização da pessoa", () => {
    expect(testimonialError({ ...draft, consent_confirmed: false })).toMatch(/autorizou/);
    expect(testimonialError({ ...draft, consent_confirmed: false, published: false })).toBeNull();
    expect(testimonialError(draft)).toBeNull();
  });

  it("exige nome e texto do depoimento", () => {
    expect(testimonialError({ ...draft, name: " " })).toMatch(/nome/);
    expect(testimonialError({ ...draft, quote: "curto" })).toMatch(/caracteres/);
  });
});
