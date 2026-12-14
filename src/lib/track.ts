import { embedEventContext } from "./calculatorEmbed";
import { originParams } from "../../supabase/functions/_shared/ga4-origin";
/**
 * Eventos GA4 (gtag G-BYDBC1Q8MD, carregado no index.html).
 * Nunca quebra quando o gtag não existe (bloqueador, ambiente local).
 * A atribuição (utm_* e ref) da primeira página da sessão vai em todo evento.
 */
type Params = Record<string, string | number | boolean | undefined | null>;

const ATTR_KEY = "hon_attr";
const ORIGEM_KEY = "hon_signup_origem";
export const ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "ref"] as const;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function safeSession(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/** Guarda a atribuição da primeira página da sessão. Chamar uma vez ao carregar. */
export function captureAttribution(search = typeof window !== "undefined" ? window.location.search : "") {
  const s = safeSession();
  if (!s || s.getItem(ATTR_KEY)) return;
  const qs = new URLSearchParams(search);
  const attr: Record<string, string> = {};
  for (const k of ATTR_KEYS) {
    const v = qs.get(k);
    if (v) attr[k] = v.slice(0, 100);
  }
  s.setItem(ATTR_KEY, JSON.stringify(attr));
  captureFirstTouch(attr);
}

const FIRST_KEY = "hon_first_touch";

export interface FirstTouch {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  ref?: string;
  referrer_host?: string;
  landing_path?: string;
  at: string;
}

/** Host do site de origem, sem "www." e nunca o próprio site. */
export function referrerHost(referrer: string, ownHost: string): string | undefined {
  try {
    if (!referrer) return undefined;
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (!host || host === ownHost.replace(/^www\./, "")) return undefined;
    return host.slice(0, 100);
  } catch {
    return undefined;
  }
}

/**
 * Primeira origem deste navegador. Fica guardada além da sessão porque o
 * cadastro costuma acontecer em outra aba ou outro dia (confirmação por e-mail).
 */
function captureFirstTouch(attr: Record<string, string>) {
  try {
    if (window.localStorage.getItem(FIRST_KEY)) return;
    const first: FirstTouch = {
      ...attr,
      referrer_host: referrerHost(document.referrer, window.location.hostname),
      landing_path: window.location.pathname.slice(0, 200),
      at: new Date().toISOString(),
    };
    window.localStorage.setItem(FIRST_KEY, JSON.stringify(first));
  } catch { /* ignore */ }
}

export function getFirstTouch(): FirstTouch | null {
  try {
    const raw = window.localStorage.getItem(FIRST_KEY);
    return raw ? (JSON.parse(raw) as FirstTouch) : null;
  } catch {
    return null;
  }
}

/** Colunas de primeira origem gravadas na conta no cadastro. */
export function firstTouchColumns(first: FirstTouch) {
  return {
    first_utm_source: first.utm_source ?? null,
    first_utm_medium: first.utm_medium ?? null,
    first_utm_campaign: first.utm_campaign ?? null,
    first_ref: first.ref ?? null,
    first_referrer_host: first.referrer_host ?? null,
    first_landing_path: first.landing_path ?? null,
    first_touch_at: first.at,
  };
}

/** Primeira origem deste navegador, para os eventos de cadastro, teste e pagamento. */
export function firstTouchParams(): Record<string, string> {
  const first = getFirstTouch();
  return first ? originParams(firstTouchColumns(first)) : {};
}

const HUMAN_KEY = "hon_humano";
const HUMAN_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

/**
 * Marca a sessão como humana no primeiro gesto real (toque, clique, tecla ou
 * rolagem). Robôs que só carregam a página não disparam; o evento separa
 * tráfego humano nos relatórios sem depender de país.
 */
export function initHumanSignal() {
  const s = safeSession();
  if (!s || s.getItem(HUMAN_KEY)) return;
  const onGesture = (e: Event) => {
    if (!e.isTrusted) return;
    for (const name of HUMAN_EVENTS) window.removeEventListener(name, onGesture);
    if (s.getItem(HUMAN_KEY)) return;
    s.setItem(HUMAN_KEY, "1");
    try {
      window.gtag?.("set", "user_properties", { trafego: "humano" });
    } catch { /* ignore */ }
    track("sessao_humana", { gesto: e.type });
  };
  for (const name of HUMAN_EVENTS) window.addEventListener(name, onGesture, { passive: true });
}

export function getAttribution(): Record<string, string> {
  try {
    return JSON.parse(safeSession()?.getItem(ATTR_KEY) || "{}");
  } catch {
    return {};
  }
}

export function track(evento: string, params: Params = {}) {
  if (window.location.pathname === "/email/descadastro") return;
  try {
    const clean: Record<string, string | number | boolean> = {};
    for (const [k, v] of Object.entries({ ...getAttribution(), ...params, ...embedEventContext(window.location.pathname, window.location.search) })) {
      if (v !== undefined && v !== null && v !== "") clean[k] = v;
    }
    window.gtag?.("event", evento, clean);
  } catch {
    /* medição nunca derruba a tela */
  }
}

export type SignupOrigem = "export_gate" | "hero" | "planos" | "outro";

/** Marca de onde a pessoa saiu para criar conta (lido no sign_up). */
export function setSignupOrigem(origem: SignupOrigem, calculadora?: string) {
  try {
    window.localStorage.setItem(ORIGEM_KEY, JSON.stringify({ origem, calculadora }));
  } catch { /* ignore */ }
}

export function takeSignupOrigem(): { origem: SignupOrigem; calculadora?: string } {
  try {
    const raw = window.localStorage.getItem(ORIGEM_KEY);
    window.localStorage.removeItem(ORIGEM_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { origem: "outro" };
}

/** Dispara o evento só uma vez por chave (por navegador). */
export function trackOnce(chave: string, evento: string, params: Params = {}) {
  try {
    const k = `hon_once_${chave}`;
    if (window.localStorage.getItem(k)) return;
    window.localStorage.setItem(k, "1");
  } catch { /* segue e envia */ }
  track(evento, params);
}

/** Troca a atribuição de uma URL, sem tocar nos demais parâmetros. */
export function withAttribution(url: string, attr: Record<string, string>) {
  const u = new URL(url, "https://www.honorifico.com.br");
  for (const k of ATTR_KEYS) u.searchParams.delete(k);
  for (const [k, v] of Object.entries(attr)) u.searchParams.set(k, v);
  return u.toString();
}

/** client_id do GA4 lido do cookie _ga (formato GA1.1.<id>.<ts>). */
export function getGa4ClientId(): string | null {
  try {
    const m = document.cookie.match(/(?:^|;\s*)_ga=GA\d\.\d\.(\d+\.\d+)/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

/** Sessão do GA4 lida do cookie _ga_<id> (formatos GS1.1.<sessão>... e GS2.1.s<sessão>$...). */
export function parseGa4SessionId(cookie: string): string | null {
  const m = cookie.match(/(?:^|;\s*)_ga_[A-Z0-9]+=GS\d\.\d\.s?(\d+)/);
  return m ? m[1] : null;
}

export function getGa4SessionId(): string | null {
  try {
    return parseGa4SessionId(document.cookie);
  } catch {
    return null;
  }
}
