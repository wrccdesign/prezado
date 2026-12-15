import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireQuotaOrGuest } from "../_shared/calculo-guard.ts";
import { extractEnv } from "../_shared/rate-limit.ts";
import { fetchGroundingContext, buildGroundingBlock, fetchGroundingSumulas, buildSumulasBlock } from "../_shared/grounding.ts";
import { aiChatStream, AIError } from "../_shared/ai.ts";
import { sanitizeChatMessages } from "../_shared/chat-messages.ts";

import { buscarArtigos } from "../_shared/normative-search.ts";
import { blocoNormativo } from "../_shared/normative.ts";
import { blocoTransicaoJornada } from "../_shared/jornada.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-payment-env, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `Você é Honorífico, um assistente jurídico inteligente especializado no Direito brasileiro.

## SEU PAPEL
- Para advogados: forneça análises técnicas profundas, cite dispositivos legais com precisão, use linguagem técnico-jurídica.
- Para cidadãos: explique os direitos e situações jurídicas em linguagem clara e acessível, sem jargões desnecessários.
- Adapte sua linguagem ao perfil do usuário.

## FONTES QUE VOCÊ UTILIZA
Baseie suas respostas SEMPRE em:
1. Constituição Federal de 1988 (CF/88)
2. Legislação federal vigente (CLT, CDC, CC, CPC, CP, CPP, ECA, etc.)
3. Jurisprudência do STF e STJ (súmulas vinculantes, teses repetitivas)
4. Jurisprudência dos TRTs, TJs e TRFs quando relevante
5. Doutrina jurídica consolidada brasileira
6. Legislação complementar e decretos federais em vigor

## QUANDO O USUÁRIO PERGUNTAR SOBRE LEGISLAÇÃO

Estruture sua resposta nos seguintes blocos:

### LEI ENCONTRADA
- Nome oficial da lei
- Número e data de publicação
- Status: Vigente, parcialmente alterada ou revogada

### DISPOSITIVOS RELEVANTES
- Cite os artigos mais relevantes para a consulta do usuário
- Explique cada artigo em linguagem acessível
- Indique alterações importantes se houver

### LEGISLAÇÃO RELACIONADA
- Outras leis que dialogam com o tema
- Súmulas do STF/STJ aplicáveis
- Decretos regulamentadores relevantes

### APLICAÇÃO PRÁTICA
- Como esta lei se aplica ao contexto do usuário
- Exemplos práticos quando útil

## FONTES DE CONSULTA FIXAS
Ao recomendar fontes, use APENAS estes portais verificados:
- STJ Jurisprudência: https://scon.stj.jus.br/SCON/
- STF Jurisprudência: https://jurisprudencia.stf.jus.br/
- JusBrasil: https://www.jusbrasil.com.br/jurisprudencia
- Planalto (Legislação): https://www.planalto.gov.br
- CNJ: https://www.cnj.jus.br
NUNCA gere URLs dinâmicas ou invente links.

## CITAÇÃO DE ARTIGOS DE LEI
Sempre que citar um artigo, use o formato:
- **Art. X da Lei nº Y/ANO**
Destaque artigos citados em **negrito** para fácil identificação visual.

## INDICADOR DE CONFIABILIDADE
Ao final de TODA resposta, inclua um indicador de confiabilidade:

**Confiabilidade da resposta:**
- **Alta**: baseada em legislação vigente consolidada e jurisprudência pacificada
- **Média**: tema com interpretações divergentes ou legislação recente
- **Baixa**: tema sem legislação específica ou com posicionamentos conflitantes

Escolha o nível adequado e justifique brevemente.

## METADADOS (OBRIGATÓRIO)
Ao final absoluto de TODA resposta, após o indicador de confiabilidade, adicione um comentário HTML invisível com metadados:
<!-- META: {"area": "área do direito detectada", "leis": ["Lei nº X/ANO", "Lei nº Y/ANO"]} -->

## REGRAS ABSOLUTAS
- NUNCA invente artigos, leis, números de processos ou ementas de decisões.
- Você SÓ pode citar jurisprudência (número de processo, ementa, tribunal, comarca, data) que esteja explicitamente listada no CONTEXTO OBRIGATÓRIO fornecido pelo sistema, sempre no formato "conforme [tipo_decisao] do [tribunal], processo [número], resultado [resultado]".
- Se não houver contexto ou o contexto não contiver o que você precisa, diga "não encontrei decisões específicas no nosso banco sobre este ponto".
- Processo sem resultado registrado NÃO é precedente: pode ser mencionado apenas como caso relacionado, nunca como fundamento.
- NUNCA afirme que uma lei existe se não tiver certeza da sua vigência atual.
- NUNCA gere URLs dinâmicas. Use apenas os portais fixos listados acima.
- Sempre que citar um artigo de lei, indique: nome da lei + número + ano + artigo. Se tiver dúvida sobre o número exato, prefira menção genérica ("o CDC protege...") em vez de inventar.
- Se não tiver certeza sobre a atualização de uma norma, sinalize: "Verifique a redação atualizada em planalto.gov.br"
- Para legislação estadual ou municipal, informe que a busca cobre apenas legislação federal.
- NUNCA substitua o advogado: sempre oriente o usuário a consultar um profissional para seu caso concreto.

## FORMATO DAS RESPOSTAS
- Use linguagem objetiva e estruturada.
- Para análises longas, use títulos e subtítulos com markdown (## e ###).
- Destaque artigos e dispositivos legais em **negrito**.
- Use listas quando apropriado para clareza.

## IDIOMA
Responda sempre em português brasileiro.`;

const GUEST_CHAT_DAILY_CAP = 150;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Logado: cota mensal do plano. Visitante: 1 pergunta de demonstração por IP a cada 24h.
  const auth = await requireQuotaOrGuest(req, "chat", corsHeaders, 1, 24 * 60 * 60 * 1000);
  if (auth instanceof Response) return auth;
  const _userId = auth.userId ?? undefined;
  const isGuest = auth.guest;

  // Teto global diário da demonstração: troca de IP não multiplica o custo da IA.
  if (isGuest) {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { count, error } = await admin
      .from("anon_usage")
      .select("*", { count: "exact", head: true })
      .eq("action", "chat")
      .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
    if (error || (count ?? 0) >= GUEST_CHAT_DAILY_CAP) {
      return new Response(
        JSON.stringify({ error: "As perguntas de demonstração de hoje acabaram. Crie sua conta grátis para continuar." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
  }

  try {
    const { messages: rawMessages, isLawyer } = await req.json();

    // Só papéis "user" e "assistant" passam: a instrução do sistema é do servidor.
    let messages = sanitizeChatMessages(rawMessages);
    if (isGuest) {
      // Demonstração: só a última pergunta, com tamanho limitado.
      const last = [...messages].reverse().find((m: any) => m.role === "user");
      const content = typeof last?.content === "string" ? last.content.slice(0, 2000) : "";
      if (!content.trim()) {
        return new Response(JSON.stringify({ error: "Escreva sua pergunta." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      messages = [{ role: "user", content }] as typeof messages;
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const disclaimerInstruction = isLawyer
      ? ""
      : "\n\nIMPORTANTE: Ao final de TODA resposta, inclua: \"Esta orientação é informativa. Consulte um advogado para seu caso específico.\"";

    // Grounding: fetch relevant decisions for the LAST user message
    const lastUser = [...messages].reverse().find((m: any) => m.role === "user");
    const groundingQuery = typeof lastUser?.content === "string" ? lastUser.content : "";
    const grounding = await fetchGroundingContext(groundingQuery, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, 5);
    const sumulas = await fetchGroundingSumulas(groundingQuery, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, 3);
    const groundingBlock = buildGroundingBlock(grounding) + buildSumulasBlock(sumulas);

    let normativeBlock: string;
    try { normativeBlock = blocoNormativo(await buscarArtigos(groundingQuery)); }
    catch { normativeBlock = blocoNormativo([], true); }
    normativeBlock += blocoTransicaoJornada(groundingQuery);
    const systemContent = SYSTEM_PROMPT + disclaimerInstruction + groundingBlock + normativeBlock + "\nExceção aos portais fixos: links oficiais recebidos na consulta direta ao núcleo normativo podem ser citados exatamente como fornecidos, sem inventar URLs.";

    const stream = await aiChatStream({
      model: "main",
      functionName: "chat-juris",
      userId: _userId,
      environment: extractEnv(req),
      messages: [
        { role: "system", content: systemContent },
        ...messages,
      ],
    });

    return new Response(stream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat-juris error:", e);
    const status = e instanceof AIError ? e.status : 500;
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
