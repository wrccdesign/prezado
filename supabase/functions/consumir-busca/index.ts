import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { requireQuota } from "../_shared/calculo-guard.ts";

/**
 * Debita uma busca da cota mensal da conta autenticada. O servidor MCP chama
 * esta função antes de cada pesquisa, para que o assistente conectado use a
 * mesma cota, a mesma trava por hora e as mesmas mensagens do site.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método não permitido" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const quota = await requireQuota(req, "search", corsHeaders);
  if (quota instanceof Response) return quota;
  return new Response(JSON.stringify({ ok: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
