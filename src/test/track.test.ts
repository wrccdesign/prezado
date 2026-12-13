import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  track,
  captureAttribution,
  firstTouchColumns,
  getFirstTouch,
  initHumanSignal,
  parseGa4SessionId,
  referrerHost,
} from "@/lib/track";

describe("medição", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.gtag = vi.fn();
  });

  it("guarda a primeira origem e não a sobrescreve em visitas seguintes", () => {
    captureAttribution("?utm_source=linkedin&utm_medium=social&utm_campaign=apelacao");
    window.sessionStorage.clear();
    captureAttribution("?utm_source=google");
    const first = getFirstTouch();
    expect(first?.utm_source).toBe("linkedin");
    expect(firstTouchColumns(first!)).toMatchObject({
      first_utm_source: "linkedin",
      first_utm_medium: "social",
      first_utm_campaign: "apelacao",
      first_ref: null,
    });
  });

  it("não envia eventos com o link privado de descadastro", () => {
    window.history.replaceState({}, "", "/email/descadastro?token=privado");
    track("sessao_humana");
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it("ignora o próprio site como origem", () => {
    expect(referrerHost("https://www.honorifico.com.br/planos", "honorifico.com.br")).toBeUndefined();
    expect(referrerHost("https://www.google.com/search?q=x", "honorifico.com.br")).toBe("google.com");
    expect(referrerHost("", "honorifico.com.br")).toBeUndefined();
  });

  it("lê a sessão do GA4 nos dois formatos de cookie", () => {
    expect(parseGa4SessionId("_ga=GA1.1.1.2; _ga_BYDBC1Q8MD=GS1.1.1765000000.3.1.1765000100.0.0.0")).toBe("1765000000");
    expect(parseGa4SessionId("_ga_BYDBC1Q8MD=GS2.1.s1765000000$o3$g1$t1765000100")).toBe("1765000000");
    expect(parseGa4SessionId("_ga=GA1.1.1.2")).toBeNull();
  });

  it("marca a sessão humana uma única vez e só em gesto real", () => {
    initHumanSignal();
    expect(window.gtag).not.toHaveBeenCalled();
    // Evento sintético (isTrusted falso) não conta como gesto humano.
    window.dispatchEvent(new Event("pointerdown"));
    expect(window.gtag).not.toHaveBeenCalled();
    const gesto = () => new Proxy(new Event("pointerdown"), {
      get: (t, k) => (k === "isTrusted" ? true : Reflect.get(t, k)),
    });
    const add = vi.spyOn(window, "addEventListener");
    window.sessionStorage.clear();
    initHumanSignal();
    const handler = add.mock.calls.find((c) => c[0] === "pointerdown")![1] as (e: Event) => void;
    handler(gesto());
    handler(gesto());
    const eventos = (window.gtag as ReturnType<typeof vi.fn>).mock.calls.filter((c) => c[1] === "sessao_humana");
    expect(eventos).toHaveLength(1);
  });
});
