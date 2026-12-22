import { supabase } from "@/integrations/supabase/client";

export const TESTIMONIAL_BUCKET = "testimonial-photos";
export const TESTIMONIALS_SECTION = "home_testimonials";
export const HOME_TESTIMONIALS_MAX = 6;
export const QUOTE_MIN = 20;
export const QUOTE_MAX = 600;

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  photo_path: string | null;
  position: number;
  published: boolean;
  consent_confirmed: boolean;
  photoUrl?: string | null;
}

export type TestimonialDraft = Pick<Testimonial, "name" | "role" | "company" | "quote" | "published" | "consent_confirmed">;

/** Mesmas regras do banco, para avisar antes de enviar. */
export function testimonialError(d: TestimonialDraft): string | null {
  const name = d.name.trim();
  const quote = d.quote.trim();
  if (name.length < 2 || name.length > 80) return "Informe o nome da pessoa, com até 80 caracteres.";
  if (d.role.trim().length > 80 || d.company.trim().length > 80) return "Função e empresa aceitam até 80 caracteres cada.";
  if (quote.length < QUOTE_MIN || quote.length > QUOTE_MAX) return `O depoimento precisa ter de ${QUOTE_MIN} a ${QUOTE_MAX} caracteres.`;
  if (d.published && !d.consent_confirmed) return "Para publicar, confirme que a pessoa autorizou o uso do nome, da foto e do texto.";
  return null;
}

/** O que a página inicial mostra: nada com a seção desligada, só publicados e autorizados, na ordem definida. */
export function homeTestimonials<T extends Pick<Testimonial, "published" | "consent_confirmed" | "position">>(enabled: boolean, rows: T[]): T[] {
  if (!enabled) return [];
  return rows.filter(r => r.published && r.consent_confirmed).sort((a, b) => a.position - b.position).slice(0, HOME_TESTIMONIALS_MAX);
}

export const testimonialByline = (t: Pick<Testimonial, "role" | "company">) => [t.role, t.company].map(s => s.trim()).filter(Boolean).join(", ");

const COLUMNS = "id,name,role,company,quote,photo_path,position,published,consent_confirmed";

async function withPhotos(rows: Testimonial[]): Promise<Testimonial[]> {
  const paths = rows.map(r => r.photo_path).filter((p): p is string => !!p);
  if (!paths.length) return rows;
  const { data } = await supabase.storage.from(TESTIMONIAL_BUCKET).createSignedUrls(paths, 3600);
  const urls = new Map((data ?? []).filter(d => !d.error && d.signedUrl).map(d => [d.path, d.signedUrl]));
  return rows.map(r => ({ ...r, photoUrl: r.photo_path ? urls.get(r.photo_path) ?? null : null }));
}

async function sectionEnabled(): Promise<boolean> {
  const { data, error } = await supabase.from("site_sections").select("enabled").eq("key", TESTIMONIALS_SECTION).maybeSingle();
  if (error) throw error;
  return !!data?.enabled;
}

/** Visitantes recebem os depoimentos e os links das fotos pela função pública; o armazenamento das fotos não é aberto a eles. */
export async function loadHomeTestimonials(): Promise<Testimonial[]> {
  if (!(await sectionEnabled())) return [];
  const { data, error } = await supabase.functions.invoke("depoimentos-publicos", { body: {} });
  if (error) throw error;
  const items = ((data as { items?: Omit<Testimonial, "photo_path" | "published" | "consent_confirmed">[] } | null)?.items ?? [])
    .map(t => ({ ...t, photo_path: null, published: true, consent_confirmed: true }));
  return homeTestimonials(true, items);
}

export async function loadAdminTestimonials(): Promise<{ enabled: boolean; items: Testimonial[] }> {
  const [enabled, rows] = await Promise.all([
    sectionEnabled(),
    supabase.from("testimonials").select(COLUMNS).order("position").order("created_at").limit(200),
  ]);
  if (rows.error) throw rows.error;
  return { enabled, items: await withPhotos((rows.data ?? []) as Testimonial[]) };
}
