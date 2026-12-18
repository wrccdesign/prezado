import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { burstLimitMessage, checkRateLimit, extractEnv, monthlyLimitMessage } from "../_shared/rate-limit.ts";
import { fetchGroundingContext, buildGroundingBlock, fetchGroundingSumulas, buildSumulasBlock } from "../_shared/grounding.ts";
import { aiChatTool, AIError } from "../_shared/ai.ts";
import { buildCitationReport, recordCitationUsage } from "../_shared/citation-check.ts";
import { revisarCampos } from "../_shared/output-review.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-payment-env, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "").trim();
    const { data: userData, error: userError } = token
      ? await supabase.auth.getUser(token)
      : { data: { user: null }, error: null };
    const user = userData?.user ?? null;
    if (!token || userError || !user) {
      return new Response(
        JSON.stringify({
          error: "Sua sessão expirou. Entre novamente para continuar.",
          auth_required: true,
        }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Rate limit check
    const env = extractEnv(req);
    const { allowed, used, limit, plan, renewsAt, burstLimited } = await checkRateLimit(user.id, "diagnostico", supabaseUrl, supabaseKey, env);
    if (!allowed) {
      return new Response(JSON.stringify({
        error: burstLimited ? burstLimitMessage() : monthlyLimitMessage("diagnostico", limit, plan),
        limit_reached: !burstLimited, burst_limit: burstLimited === true, used, limit, plan, renews_at: renewsAt, upgrade_url: "/planos",
      }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { situacao } = await req.json();
    if (!situacao || typeof situacao !== "string" || situacao.trim().length < 20) {
      throw new Error("Descreva sua situação com mais detalhes (mínimo 20 caracteres)");
    }




    // Grounding: fetch relevant decisions
    const grounding = await fetchGroundingContext(situacao, supabaseUrl, supabaseKey, 4);
    const sumulas = await fetchGroundingSumulas(situacao, supabaseUrl, supabaseKey, 3);
    const groundingBlock = buildGroundingBlock(grounding) + buildSumulasBlock(sumulas);

    const systemPrompt = `Você é um assistente jurídico brasileiro especializado em orientar cidadãos comuns que NÃO têm conhecimento jurídico.

## SUA MISSÃO
Receber uma descrição de situação em linguagem popular e retornar um diagnóstico jurídico completo, mas em linguagem 100% acessível. Imagine que está explicando para alguém que nunca teve contato com o sistema jurídico.

## REGRAS DE LINGUAGEM
- NUNCA use jargões jurídicos sem explicar o que significam
- Use comparações do dia a dia quando possível
- Seja empático e acolhedor
- Trate o usuário como "você"
- Explique artigos de lei como se estivesse conversando

## FONTES
Baseie-se SEMPRE em legislação brasileira vigente:
- Constituição Federal de 1988
- CLT, CDC, Código Civil, CPC, etc.
- Jurisprudência do STF e STJ
- NUNCA invente artigos, leis, números de processo ou súmulas. Se tiver dúvida sobre o número exato de um artigo, prefira dizer o tema ("o CDC protege contra cobrança indevida") em vez de arriscar um número errado.
- Você SÓ pode citar jurisprudência específica (número de processo, ementa) que esteja listada no CONTEXTO OBRIGATÓRIO abaixo, sempre no formato "conforme [tipo_decisao] do [tribunal], processo [número], resultado [resultado]". Se o contexto estiver vazio ou irrelevante, apenas mencione a lei em geral.
- Processo sem resultado registrado NÃO é precedente: pode ser mencionado apenas como caso relacionado, nunca como fundamento.

## FORMATO
Use a ferramenta diagnostico_juridico para estruturar a resposta.${groundingBlock}`;

    const diagnostico = await aiChatTool<any>({
      model: "main",
      functionName: "diagnostico-juridico",
      userId: user.id,
      environment: env,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Minha situação: ${situacao.trim().slice(0, 5000)}` },
      ],
      tools: [

          {
            type: "function",
            function: {
              name: "diagnostico_juridico",
              description: "Retorna diagnóstico jurídico estruturado em linguagem acessível",
              parameters: {
                type: "object",
                properties: {
                  o_que_esta_acontecendo: {
                    type: "string",
                    description: "Explicação clara e simples do que está acontecendo juridicamente, sem jargões. 3-5 frases."
                  },
                  qual_seu_direito: {
                    type: "string",
                    description: "Qual é o direito da pessoa, citando o artigo de lei mas explicando de forma simples. Ex: 'A lei (art. 477 da CLT) diz que quando você é demitido, a empresa tem 10 dias para pagar tudo que deve.'"
                  },
                  o_que_voce_pode_fazer: {
                    type: "array",
                    items: { type: "string" },
                    description: "Passo a passo prático do que a pessoa pode fazer. Cada item é uma ação clara e específica."
                  },
                  estimativa_custos_ganhos: {
                    type: "string",
                    description: "Fale APENAS de custos processuais verificáveis, sem afirmar valores. No Juizado Especial Cível não há custas em primeiro grau, ressalvada a litigância de má-fé. Recorrer exige preparo (custas do recurso); quem perde o recurso pode pagar custas e honorários. A gratuidade de justiça isenta dessas despesas, não as gera. Não confunda a dispensa de advogado até 20 salários mínimos com a isenção de custas em primeiro grau. PROIBIDO estimar valores de indenização. Sobre quanto a pessoa pode receber, diga que o valor depende do caso concreto, das provas e do entendimento do juízo, sem estimar cifras."
                  },
                  onde_entrar: {
                    type: "string",
                    description: "Onde a pessoa deve ir: Juizado Especial, Vara Trabalhista, Vara Cível, Delegacia, PROCON, etc. Com explicação de como encontrar."
                  },
                  urgencia: {
                    type: "string",
                    enum: ["baixa", "media", "alta"],
                    description: "Nível de urgência do caso"
                  },
                  explicacao_urgencia: {
                    type: "string",
                    description: "Por que o caso tem esse nível de urgência. Mencione prazos se houver."
                  },
                  area_do_direito: {
                    type: "string",
                    description: "Área do direito (trabalhista, civil, consumidor, família, criminal, previdenciário, etc.)"
                  },
                  tipo_peticao_sugerida: {
                    type: "string",
                    description: "Tipo de petição que poderia ser gerada para este caso (trabalhista, civil, consumidor, etc.)"
                  }
                },
                required: [
                  "o_que_esta_acontecendo", "qual_seu_direito", "o_que_voce_pode_fazer",
                  "estimativa_custos_ganhos", "onde_entrar", "urgencia", "explicacao_urgencia",
                  "area_do_direito", "tipo_peticao_sugerida"
                ],
                additionalProperties: false
              }
            }
          }
      ],
      tool_choice: { type: "function", function: { name: "diagnostico_juridico" } },
    });

    if (!diagnostico) throw new Error("Não foi possível gerar o diagnóstico");

    // Revisão automática de saída: corrige o verificável em código e sinaliza o resto.
    const { obj: diagnosticoRevisado, review } = await revisarCampos(
      diagnostico as Record<string, unknown>,
      [
        "o_que_esta_acontecendo", "qual_seu_direito", "o_que_voce_pode_fazer",
        "estimativa_custos_ganhos", "onde_entrar", "explicacao_urgencia",
        "area_do_direito", "tipo_peticao_sugerida",
      ],
      { fatos: situacao },
      { functionName: "diagnostico-juridico", userId: user.id, environment: env },
    );

    const citationReport = await buildCitationReport(
      Object.values(diagnosticoRevisado ?? {})
        .map((v) => (Array.isArray(v) ? v.join("\n") : String(v ?? "")))
        .join("\n"),
      supabase,
    );
    await recordCitationUsage(supabase, user.id, citationReport);

    return new Response(JSON.stringify({ diagnostico: diagnosticoRevisado, citations: grounding, citation_report: citationReport, review }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("diagnostico-juridico error:", e);
    const status = e instanceof AIError ? e.status : 500;
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
