import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@4";
import { requireQuota } from "../_shared/calculo-guard.ts";
import { buscarArtigos } from "../_shared/normative-search.ts";
import { AVISO_NORMATIVO } from "../_shared/normative.ts";

const schema = z.object({
  consulta: z.string().trim().min(2).max(500),
  norma: z.enum(["cf", "cpc", "cc", "clt", "cdc", "oab", "inq", "cp", "cpp", "ec141", "d13173", "p2041"]).optional(),
});

/**
 * Consulta ao texto oficial para o assistente conectado (MCP). Exige conta,
 * fica fora da cota mensal (ação `legislacao`), mas passa pela trava por hora
 * da conta e deixa o uso registrado. Devolve só o que está na base: nunca
 * completa artigo ausente.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: "Solicitação inválida." }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "Informe um artigo ou termo com 2 a 500 caracteres e uma norma válida.", campos: z.flattenError(parsed.error).fieldErrors }, 400);
  }

  const quota = await requireQuota(req, "legislacao", corsHeaders);
  if (quota instanceof Response) return quota;

  try {
    const artigos = await buscarArtigos(parsed.data.consulta, parsed.data.norma);
    return json({ artigos: artigos.map(({ id: _id, ...a }) => a), aviso: AVISO_NORMATIVO });
  } catch {
    return json({ error: "A consulta à legislação está indisponível. Tente novamente." }, 503);
  }
});
