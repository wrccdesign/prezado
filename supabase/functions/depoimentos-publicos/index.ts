// Public read of the home testimonials. Returns only published rows with recorded consent while the section is on,
// with short-lived photo links signed here, so visitors never get direct access to the private photo bucket.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const BUCKET = 'testimonial-photos';
const MAX = 6;
// Curto de propósito: depois de despublicar, o link antigo deixa de abrir a foto em poucos minutos.
const LINK_SECONDS = 1200;

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (body: unknown, status = 200, cache = 'no-store') =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': cache } });
  if (req.method !== 'POST' && req.method !== 'GET') return json({ error: 'Método não permitido.' }, 405);
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const section = await admin.from('site_sections').select('enabled').eq('key', 'home_testimonials').maybeSingle();
    if (section.error) throw section.error;
    if (!section.data?.enabled) return json({ items: [] });
    const rows = await admin.from('testimonials')
      .select('id,name,role,company,quote,photo_path,position')
      .eq('published', true).eq('consent_confirmed', true)
      .order('position').order('created_at').limit(MAX);
    if (rows.error) throw rows.error;
    const paths = (rows.data ?? []).map(r => r.photo_path).filter((p): p is string => !!p);
    const urls = new Map<string, string>();
    if (paths.length) {
      const signed = await admin.storage.from(BUCKET).createSignedUrls(paths, LINK_SECONDS);
      for (const s of signed.data ?? []) if (!s.error && s.signedUrl && s.path) urls.set(s.path, s.signedUrl);
    }
    const items = (rows.data ?? []).map(({ photo_path, ...r }) => ({ ...r, photoUrl: photo_path ? urls.get(photo_path) ?? null : null }));
    // Links last 20 minutes; a short cache keeps them valid for whoever receives a cached answer.
    return json({ items }, 200, 'public, max-age=300');
  } catch {
    return json({ error: 'Depoimentos indisponíveis no momento.' }, 503);
  }
});
