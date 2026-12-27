import { z } from "npm:zod@4";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import type { ConfigCustas } from "../_shared/custas-config.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireQuotaOrGuest } from "../_shared/calculo-guard.ts";
import {
  calcularCustas,
  CustasError,
  RODAPE_LEGAL,
  type CustasInput,
  type RegraCustas,
  type UnidadeFiscal,
} from "../_shared/custas-engine.ts";

const BodySchema = z.object({
  tribunal: z.string().trim().toUpperCase().regex(/^TJ[A-Z]{2}$/).default("TJSP"),
  tipo_ato: z.string().min(1).max(80),
  valor_base: z.number().finite().nonnegative().max(1e13).default(0),
  data_ato: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  data_recolhimento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  qtd_autores: z.number().int().min(1).max(100000).optional(),
  justica_gratuita: z.boolean().optional(), parte_isenta: z.boolean().optional(), natureza_isenta: z.boolean().optional(),
  motivo_isencao: z.string().max(1000).optional(),
});

function bad(msg: string, status = 400) {
  return new Response(JSON.stringify({ error: msg }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return bad("Método não permitido.", 405);

  const quota = await requireQuotaOrGuest(req, "calculo", corsHeaders);
  if (quota instanceof Response) return quota;

  let body: CustasInput;
  try {
    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) return bad("Dados inválidos. Confira tribunal, ato, valores e datas.");
    body = parsed.data;
  } catch {
    return bad("Corpo da requisição inválido");
  }

  const tribunal = (body.tribunal || "TJSP").toUpperCase();

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { data: config, error: erroConfig } = await supabase.from("custas_tribunais").select("*").eq("tribunal", tribunal).maybeSingle();
  if (erroConfig) return bad("Não foi possível carregar o tribunal.", 500);
  if (!config || config.status !== "publicado") return bad("Tribunal não disponível para cálculo.");

  const { data: regras, error: erroRegras } = await supabase
    .from("custas_regras")
    .select("*")
    .eq("tribunal", tribunal)
    .eq("tipo_ato", body.tipo_ato);

  if (erroRegras) {
    console.error("erro ao carregar custas_regras", erroRegras);
    return bad("Não foi possível carregar as regras de custas.", 500);
  }

  const { data: unidades, error: erroUnidades } = await supabase
    .from("unidades_fiscais")
    .select("*")
    .in("codigo", [...new Set((regras ?? []).map(r => r.unidade_fiscal).filter(c => c !== "BRL"))]);

  if (erroUnidades) {
    console.error("erro ao carregar unidades_fiscais", erroUnidades);
    return bad("Não foi possível carregar as unidades fiscais.", 500);
  }

  const { data: faixas, error: erroFaixas } = await supabase.from("custas_faixas").select("*").in("regra_id", (regras ?? []).filter(r => r.modelo === "faixas").map(r => r.id)).order("ordem");
  if (erroFaixas) return bad("Não foi possível carregar as faixas de custas.", 500);
  const codigosFaixas = [...new Set((faixas ?? []).map(f => f.unidade_limite).filter(c => c !== "BRL"))];
  if (codigosFaixas.length) {
    const { data: extras, error } = await supabase.from("unidades_fiscais").select("*").in("codigo", codigosFaixas);
    if (error) return bad("Não foi possível carregar as unidades das faixas.", 500);
    unidades?.push(...(extras ?? []));
  }

  try {
    const resultado = calcularCustas(
      { ...body, tribunal },
      (regras ?? []) as unknown as RegraCustas[],
      (unidades ?? []) as unknown as UnidadeFiscal[],
      config as unknown as ConfigCustas,
      faixas ?? [],
    );

    return new Response(
      JSON.stringify({ ...resultado, rodape_legal: RODAPE_LEGAL }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    if (e instanceof CustasError) return bad(e.message);
    console.error("erro no cálculo de custas", e);
    return bad("Não foi possível concluir o cálculo.", 500);
  }
});
