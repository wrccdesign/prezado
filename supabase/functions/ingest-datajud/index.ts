import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireUser } from "../_shared/auth.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { generateEmbeddings } from "../_shared/embeddings.ts";
import { aiChatTool } from "../_shared/ai.ts";
import { requireLocallySafeText, requireProtectedDecision } from "../_shared/decision-privacy.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-payment-env, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};


const EXTRACTION_SYSTEM_PROMPT = `Você é um especialista em direito brasileiro. Analise o texto judicial fornecido e extraia metadados estruturados usando a função extract_metadata.

Regras:
- Extraia APENAS informações presentes no texto. Não invente dados.
- tribunal: APENAS a sigla oficial (ex: TJSP, STJ, TST, TRT2, TRF1). NUNCA inclua UF, nome do gabinete, nome por extenso ou qualquer texto além da sigla. Exemplos corretos: "STJ" (não "STJ, UF: DF"), "TJSP" (não "Tribunal de Justiça de São Paulo").
- orgao_julgador: câmara, turma ou órgão julgador (ex: "3ª Câmara Cível", "2ª Turma", "Gabinete do Ministro X"). Separar do tribunal.
- comarca_pequena: true se a comarca tiver menos de 100 mil habitantes (use seu conhecimento geral)
- resultado: use termos padronizados como "Provido", "Desprovido", "Parcialmente Provido", "Extinto", "Procedente", "Improcedente"
- resumo_ia: máximo 3 frases objetivas resumindo a decisão
- temas_juridicos e ramos_direito: use termos técnicos padronizados
- legislacao_citada: liste artigos e leis mencionados (ex: "Art. 927 do CC", "Art. 5º da CF")
- argumentos_principais: liste os 3-5 argumentos mais relevantes da decisão`;

const EXTRACTION_TOOL = {
  type: "function",
  function: {
    name: "extract_metadata",
    description: "Extrai metadados estruturados de uma decisão judicial brasileira",
    parameters: {
      type: "object",
      properties: {
        tribunal: { type: "string", description: "Sigla OFICIAL do tribunal, apenas letras e números (ex: TJSP, STJ, TST, TRT2). Sem UF, sem nome extenso, sem gabinete." },
        orgao_julgador: { type: "string", description: "Câmara, turma ou órgão julgador (ex: '3ª Câmara Cível', '2ª Turma', 'Gabinete do Ministro X')" },
        instancia: { type: "string", description: "Instância (1ª Instância, 2ª Instância, Superior)" },
        uf: { type: "string", description: "UF do tribunal (ex: SP, RJ, MG)" },
        comarca: { type: "string", description: "Nome da comarca" },
        comarca_pequena: { type: "boolean", description: "Se a comarca tem menos de 100 mil habitantes" },
        vara: { type: "string", description: "Vara responsável" },
        numero_processo: { type: "string", description: "Número unificado do processo (CNJ)" },
        data_decisao: { type: "string", description: "Data da decisão no formato YYYY-MM-DD" },
        relator: { type: "string", description: "Nome do relator/juiz" },
        tipo_decisao: { type: "string", description: "Tipo (Acórdão, Sentença, Decisão Interlocutória, Despacho)" },
        resultado: { type: "string", description: "Resultado padronizado" },
        resultado_descricao: { type: "string", description: "Descrição breve do resultado" },
        ementa: { type: "string", description: "Ementa da decisão (se presente no texto)" },
        resumo_ia: { type: "string", description: "Resumo em até 3 frases" },
        temas_juridicos: { type: "array", items: { type: "string" }, description: "Temas jurídicos abordados" },
        ramos_direito: { type: "array", items: { type: "string" }, description: "Ramos do direito (Civil, Penal, Trabalho, etc.)" },
        argumentos_principais: { type: "array", items: { type: "string" }, description: "Argumentos principais da decisão" },
        legislacao_citada: { type: "array", items: { type: "string" }, description: "Legislação citada" },
        jurisprudencias_citadas: { type: "array", items: { type: "string" }, description: "Jurisprudências citadas" },
        autor_recorrente: { type: "string", description: "Nome do autor/recorrente (anonimizado se pessoa física)" },
        reu_recorrido: { type: "string", description: "Nome do réu/recorrido (anonimizado se pessoa física)" },
      },
      required: ["tribunal", "resumo_ia", "temas_juridicos", "ramos_direito"],
      additionalProperties: false,
    },
  },
};

// Sanitize date strings from AI/DataJud into YYYY-MM-DD
function sanitizeDate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const stripped = raw.replace(/[-/\s:T]/g, "");
  const match = stripped.match(/^(\d{4})(\d{2})(\d{2})/);
  if (match) {
    const [, y, m, d] = match;
    if (+m >= 1 && +m <= 12 && +d >= 1 && +d <= 31) return `${y}-${m}-${d}`;
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.substring(0, 10);
  return null;
}

// Normalize tribunal sigla: strip everything after comma, keep only uppercase alphanumeric
function normalizeTribunal(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const beforeComma = raw.split(",")[0].trim();
  const clean = beforeComma.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return clean || null;
}

// Map tribunal siglas to DataJud API endpoint names (91 endpoints)
function getDatajudEndpoint(tribunal: string): string {
  const sigla = tribunal.toLowerCase().replace(/[-_\s]/g, "");

  const explicit: Record<string, string> = {
    tjdf: "api_publica_tjdft",
    tjdft: "api_publica_tjdft",
    tjmmg: "api_publica_tjmmg",
    tjmrs: "api_publica_tjmrs",
    tjmsp: "api_publica_tjmsp",
  };
  if (explicit[sigla]) return explicit[sigla];

  const treMatch = sigla.match(/^tre([a-z]{2})$/);
  if (treMatch) return `api_publica_tre-${treMatch[1]}`;

  return `api_publica_${sigla}`;
}

// Build upsert data, preferring non-null new values over existing nulls
function buildDecisionData(metadata: any, source: any, tribunal: string, externalId: string) {
  // Só o STJ tem a consulta em processo.stj.jus.br; nos demais tribunais o link fica vazio
  // e a interface orienta a consulta pelo nº CNJ no portal de origem.
  const sourceUrl = source.numeroProcesso && String(tribunal).toUpperCase() === "STJ"
    ? `https://processo.stj.jus.br/processo/pesquisa/?tipoPesquisa=tipoPesquisaNumeroUnico&termo=${source.numeroProcesso}`
    : null;

  return {
    external_id: externalId,
    source: "datajud",
    source_url: sourceUrl,
    tribunal: normalizeTribunal(metadata.tribunal) || normalizeTribunal(source.tribunal) || tribunal.toUpperCase(),
    orgao_julgador: metadata.orgao_julgador || source.orgaoJulgador?.nome || null,
    instancia: metadata.instancia || (source.grau === "G1" ? "1ª Instância" : source.grau === "G2" ? "2ª Instância" : source.grau === "SUP" ? "Superior" : null),
    uf: metadata.uf || null,
    comarca: metadata.comarca || null,
    comarca_pequena: metadata.comarca_pequena ?? false,
    vara: metadata.vara || source.orgaoJulgador?.nome || null,
    numero_processo: metadata.numero_processo || source.numeroProcesso || null,
    data_decisao: sanitizeDate(metadata.data_decisao) || sanitizeDate(source.dataAjuizamento) || null,
    relator: metadata.relator || null,
    tipo_decisao: metadata.tipo_decisao || source.classeProcessual?.nome || null,
    resultado: metadata.resultado || null,
    resultado_descricao: metadata.resultado_descricao || null,
    ementa: metadata.ementa || null,
    resumo_ia: metadata.resumo_ia || null,
    full_text: null as string | null, // set by caller
    temas_juridicos: metadata.temas_juridicos || [],
    ramos_direito: metadata.ramos_direito || [],
    argumentos_principais: metadata.argumentos_principais || [],
    legislacao_citada: metadata.legislacao_citada || [],
    jurisprudencias_citadas: metadata.jurisprudencias_citadas || [],
    autor_recorrente: metadata.autor_recorrente || null,
    reu_recorrido: metadata.reu_recorrido || null,
  };
}

// deno-lint-ignore no-explicit-any
async function embedPending(supabase: any, items: { externalId: string; text: string }[], userId: string) {
  try {
    const vectors = await generateEmbeddings(items.map((i) => i.text), {
      functionName: "ingest-datajud",
      userId,
    });
    await Promise.all(
      items.map((item, idx) =>
        supabase
          .from("decisions")
          .update({ embedding: `[${vectors[idx].join(",")}]` })
          .eq("external_id", item.externalId),
      ),
    );
  } catch (e) {
    console.warn(`[ingest-datajud] embeddings adiados para o backfill (${items.length}):`, e instanceof Error ? e.message : e);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const _auth = await requireUser(req);
  if (_auth instanceof Response) return _auth;

  // Somente admin: ingestão escreve na tabela compartilhada `decisions` e é a
  // operação mais cara do sistema (IA + API do CNJ).
  {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", _auth.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Acesso restrito a administradores" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  }

  try {
    const { tribunal, query: rawQuery, size: rawSize = 10 } = await req.json();
    const query = typeof rawQuery === "string" ? requireLocallySafeText(rawQuery) : "";

    if (!tribunal || !query) {
      return new Response(JSON.stringify({ error: "tribunal e query são obrigatórios" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Teto de custo: no máximo 50 itens por chamada.
    const size = Number(rawSize);
    if (!Number.isFinite(size) || size < 1 || size > 50) {
      return new Response(JSON.stringify({ error: "size deve ser um número entre 1 e 50" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }






    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const DATAJUD_API_KEY = Deno.env.get("DATAJUD_API_KEY");
    if (!DATAJUD_API_KEY) throw new Error("DATAJUD_API_KEY não configurada");
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Step 1: Query DataJud API
    const endpoint = getDatajudEndpoint(tribunal);
    const datajudUrl = `https://api-publica.datajud.cnj.jus.br/${endpoint}/_search`;

    console.log(`Querying DataJud: ${datajudUrl} for "${query}" (size=${size})`);

    const datajudResponse = await fetch(datajudUrl, {
      method: "POST",
      headers: {
        "Authorization": `APIKey ${DATAJUD_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        size,
        query: {
          bool: {
            should: [
              { match: { "assuntos.nome": query } },
              { match: { "classeProcessual.nome": query } },
            ],
            minimum_should_match: 1,
          },
        },
        sort: [{ "@timestamp": { order: "desc" } }],
      }),
    });

    if (!datajudResponse.ok) {
      const errText = await datajudResponse.text();
      console.error("DataJud API error:", datajudResponse.status, errText);
      throw new Error(`DataJud API retornou ${datajudResponse.status}`);
    }

    const datajudData = await datajudResponse.json();
    const hits = datajudData.hits?.hits || [];
    console.log(`DataJud returned ${hits.length} hits`);

    let ingested = 0;
    let updated = 0;
    let skipped = 0;
    const errors: string[] = [];
    const pendingEmbeddings: { externalId: string; text: string }[] = [];
    // Dois hits do DataJud podem trazer o mesmo numero_processo: o upsert
    // atualizaria a linha e a contagem inflaria. Deduplicamos no lote.
    const seenNumeros = new Set<string>();

    // Step 2: Process each hit
    for (const hit of hits) {
      const source = hit._source || {};
      const externalId = `datajud_${hit._id || source.numeroProcesso || ""}`;
      const numeroProcesso = source.numeroProcesso || null;

      if (numeroProcesso && seenNumeros.has(numeroProcesso)) {
        skipped++;
        continue;
      }
      if (numeroProcesso) seenNumeros.add(numeroProcesso);

      try {
        // Fast pre-filter: pula se já existe por external_id OU por numero_processo
        // (o upsert por numero_processo atualizaria em vez de inserir).
        const { data: existing } = await supabase
          .from("decisions")
          .select("id")
          .or(
            numeroProcesso
              ? `external_id.eq.${externalId},numero_processo.eq.${numeroProcesso}`
              : `external_id.eq.${externalId}`,
          )
          .limit(1)
          .maybeSingle();

        if (existing) {
          skipped++;
          continue;

        }

        // Build raw text for AI extraction
        const rawParts = [
          source.classeProcessual?.nome ? `Classe: ${source.classeProcessual.nome}` : "",
          source.numeroProcesso ? `Processo: ${source.numeroProcesso}` : "",
          source.tribunal ? `Tribunal: ${source.tribunal}` : "",
          source.grau ? `Grau: ${source.grau}` : "",
          source.orgaoJulgador?.nome ? `Órgão Julgador: ${source.orgaoJulgador.nome}` : "",
          ...(source.movimentos || []).map((m: any) =>
            `Movimento (${m.dataHora || ""}): ${m.nome || ""} - ${m.complementosTabelados?.map((c: any) => `${c.nome}: ${c.valor}`).join(", ") || ""}`
          ),
          ...(source.assuntos || []).map((a: any) => `Assunto: ${a.nome || ""} (código ${a.codigo || ""})`),
        ].filter(Boolean);

        const rawText = requireLocallySafeText(rawParts.join("\n"));

        // Step 3: AI metadata extraction via tool calling
        let metadata: any = null;
        try {
          metadata = await aiChatTool<any>({
            model: "light",
            functionName: "ingest-datajud",
            userId: _auth.userId,
            messages: [
              { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
              { role: "user", content: `Extraia os metadados desta decisão judicial:\n\n${rawText}` },
            ],
            tools: [EXTRACTION_TOOL],
            tool_choice: { type: "function", function: { name: "extract_metadata" } },
          });
        } catch (e) {
          errors.push(`AI error para ${numeroProcesso || externalId}: ${e instanceof Error ? e.message : e}`);
          continue;
        }

        if (!metadata) {
          errors.push(`AI não retornou metadados para ${numeroProcesso || externalId}`);
          continue;
        }


        // Step 4: Upsert into decisions table (ON CONFLICT numero_processo)
        const decisionData = requireProtectedDecision({ ...buildDecisionData(metadata, source, tribunal, externalId), full_text: rawText });

        if (!decisionData.numero_processo) {
          // No numero_processo — do a simple insert (can't upsert without the conflict key)
          const { error: insertError } = await supabase.from("decisions").insert(decisionData);
          if (insertError) {
            console.error("Insert error:", insertError);
            errors.push(`Erro ao inserir ${numeroProcesso || externalId}: ${insertError.message}`);
            continue;
          }
          ingested++;
        } else {
          // Insert real: só conta como ingerido quando a linha é nova.
          const { error: insertError } = await supabase.from("decisions").insert(decisionData);

          if (insertError) {
            if (insertError.code === "23505") {
              // Corrida com outra ingestão: a linha já existe → atualiza e conta como update.
              const { error: updateError } = await supabase
                .from("decisions")
                .update(decisionData)
                .eq("numero_processo", decisionData.numero_processo);
              if (updateError) {
                errors.push(`Erro ao atualizar ${numeroProcesso}: ${updateError.message}`);
                continue;
              }
              updated++;
            } else {
              console.error("Insert error:", insertError);
              errors.push(`Erro ao inserir ${numeroProcesso}: ${insertError.message}`);
              continue;
            }
          } else {
            ingested++;
          }
        }


        // Embedding fica fora do caminho síncrono: coletado e enviado em lote no fim.
        const embText = [decisionData.ementa, decisionData.resumo_ia].filter(Boolean).join(" ");
        if (embText.length >= 20) pendingEmbeddings.push({ externalId, text: embText });
      } catch (e) {
        errors.push(`Erro processando ${externalId}: ${e instanceof Error ? e.message : "desconhecido"}`);
      }
    }

    // Um único lote para a Voyage, em segundo plano. Se falhar (ex.: 429),
    // a linha fica com embedding NULL e o backfill-embeddings completa depois.
    if (pendingEmbeddings.length > 0) {
      const task = embedPending(supabase, pendingEmbeddings, _auth.userId);
      // deno-lint-ignore no-explicit-any
      const runtime = (globalThis as any).EdgeRuntime;
      if (runtime?.waitUntil) runtime.waitUntil(task);
      else task.catch(() => {});
    }

    return new Response(JSON.stringify({
      ingested,
      updated,
      skipped,
      errors,
      embeddings_pending: pendingEmbeddings.length,
      total_hits: datajudData.hits?.total?.value || hits.length,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ingest-datajud error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
