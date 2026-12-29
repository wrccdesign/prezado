// Coleta mensal dos "Espelhos de acórdãos" do STJ no Portal de Dados Abertos (CC-BY).
// Só o agendamento chama esta função. Cada chamada trabalha por um tempo curto e continua de onde a anterior parou:
// lê as páginas dos conjuntos, registra arquivos novos e importa os pendentes, com 10 segundos entre acessos ao portal.
// A ementa é gravada como veio. Nenhuma IA participa, e nada em calculadoras, modelos ou guias é alterado aqui.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import {
  INTERVALO_MS, PAGINA_CONJUNTOS, PORTAL, emLotes, enderecoPermitido, lerArquivo, listarArquivosJson,
  listarConjuntos, orgaoDoConjunto, situacaoInicial,
} from "./portal.ts";

const AGENTE = "HonorificoBot/1.0 (+https://honorifico.com.br; contato@honorifico.com.br)";
const ORCAMENTO_MS = 95_000; // depois disso nenhum acesso novo começa; o restante fica para a próxima chamada
const CICLO_DIAS = 20;
const LIMITE_BYTES = 60 * 1024 * 1024;
const MAX_TENTATIVAS = 3;
const LOTE = 200;

const Corpo = z.object({ origem: z.enum(["agendada", "manual"]).default("agendada") }).strict();

interface Erro { etapa: string; alvo: string; mensagem: string }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);
  const negado = authenticateCronRequest(req);
  if (negado) return negado;

  const lido = Corpo.safeParse(await req.json().catch(() => ({})));
  if (!lido.success) return json({ error: lido.error.flatten().fieldErrors }, 400);

  const inicio = Date.now();
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Uma execução por vez: duas ao mesmo tempo quebrariam o intervalo entre acessos ao portal.
  const recente = new Date(inicio - 5 * 60_000).toISOString();
  const emCurso = await db.from("stj_ingestao_execucoes").select("id").eq("status", "em_andamento").gte("iniciado_em", recente).limit(1);
  if (emCurso.error) return json({ error: "Falha ao consultar execuções." }, 500);
  if (emCurso.data.length) return json({ ignorada: "Há uma execução em andamento." });

  const exec = await db.from("stj_ingestao_execucoes").insert({ origem: lido.data.origem }).select("id").single();
  if (exec.error) return json({ error: "Falha ao registrar a execução." }, 500);

  const erros: Erro[] = [];
  const arquivosLidos: Record<string, unknown>[] = [];
  const tot = { paginas: 0, descobertos: 0, lidos: 0, novos: 0, atualizados: 0, fila: 0 };
  let ultimoAcesso = 0;
  let falhou = false;

  const haTempo = () => Date.now() - inicio + Math.max(0, ultimoAcesso + INTERVALO_MS - Date.now()) < ORCAMENTO_MS;
  const acessar = async (url: string, limiteMs: number): Promise<Response> => {
    if (!enderecoPermitido(url)) throw new Error("Endereço fora da área permitida do portal.");
    const espera = ultimoAcesso + INTERVALO_MS - Date.now();
    if (espera > 0) await new Promise((r) => setTimeout(r, espera));
    try {
      const res = await fetch(url, { headers: { "User-Agent": AGENTE }, signal: AbortSignal.timeout(limiteMs), redirect: "follow" });
      if (!res.ok) { await res.body?.cancel(); throw new Error(`O portal respondeu ${res.status}.`); }
      return res;
    } finally {
      ultimoAcesso = Date.now();
    }
  };
  const texto = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 300);

  try {
    // 1. Conjuntos por órgão julgador, relidos uma vez por ciclo.
    const corte = new Date(inicio - CICLO_DIAS * 86_400_000).toISOString();
    const conhecidos = await db.from("stj_datasets").select("slug, listado_em, verificado_em");
    if (conhecidos.error) throw conhecidos.error;
    let conjuntos = conhecidos.data;
    if (!conjuntos.length || conjuntos.every((c) => c.listado_em < corte)) {
      try {
        const html = await (await acessar(PAGINA_CONJUNTOS, 30_000)).text();
        tot.paginas++;
        const slugs = listarConjuntos(html);
        if (!slugs.length) throw new Error("Nenhum conjunto de espelhos de acórdãos encontrado na página.");
        const agora = new Date().toISOString();
        const gravado = await db.from("stj_datasets").upsert(slugs.map((slug) => ({ slug, listado_em: agora })), { onConflict: "slug" }).select("slug, listado_em, verificado_em");
        if (gravado.error) throw gravado.error;
        conjuntos = gravado.data;
      } catch (e) {
        erros.push({ etapa: "conjuntos", alvo: PAGINA_CONJUNTOS, mensagem: texto(e) });
      }
    }

    // 2. Página de cada conjunto: registra os arquivos JSON que ainda não conhecemos.
    for (const c of conjuntos.filter((x) => !x.verificado_em || x.verificado_em < corte)) {
      if (!haTempo()) break;
      const pagina = `${PORTAL}/dataset/${c.slug}`;
      try {
        const html = await (await acessar(pagina, 30_000)).text();
        tot.paginas++;
        const arquivos = listarArquivosJson(html, c.slug);
        if (!arquivos.length) throw new Error("Nenhum arquivo JSON encontrado na página do conjunto.");
        const orgao = orgaoDoConjunto(html, c.slug);
        const ja = await db.from("stj_arquivos").select("resource_id").eq("dataset_slug", c.slug);
        if (ja.error) throw ja.error;
        const registrados = new Set(ja.data.map((r) => r.resource_id));
        const situacao = situacaoInicial(arquivos, registrados.size > 0);
        const novos = arquivos.filter((a) => !registrados.has(a.resourceId)).map((a) => ({
          dataset_slug: c.slug, orgao_julgador: orgao, resource_id: a.resourceId, nome_arquivo: a.nome,
          url_download: a.urlDownload, url_pagina: a.urlPagina, data_extracao: a.dataExtracao, status: situacao.get(a.resourceId)!,
        }));
        if (novos.length) {
          const ins = await db.from("stj_arquivos").upsert(novos, { onConflict: "resource_id", ignoreDuplicates: true });
          if (ins.error) throw ins.error;
          tot.descobertos += novos.filter((n) => n.status === "pendente").length;
        }
        const ok = await db.from("stj_datasets").update({ titulo: orgao, verificado_em: new Date().toISOString() }).eq("slug", c.slug);
        if (ok.error) throw ok.error;
      } catch (e) {
        erros.push({ etapa: "conjunto", alvo: pagina, mensagem: texto(e) });
      }
    }

    // 3. Arquivos pendentes, do mais antigo para o mais novo.
    const fila = await db.from("stj_arquivos")
      .select("id, nome_arquivo, orgao_julgador, url_download, tentativas, status")
      .or(`status.eq.pendente,and(status.eq.erro,tentativas.lt.${MAX_TENTATIVAS})`)
      .order("data_extracao", { ascending: true, nullsFirst: false }).order("id").limit(30);
    if (fila.error) throw fila.error;
    for (const a of fila.data) {
      if (!haTempo()) break;
      const soma = { lidos: 0, novos: 0, atualizados: 0, fila: 0 };
      try {
        const res = await acessar(a.url_download, 60_000);
        const tamanho = Number(res.headers.get("content-length") ?? 0);
        if (tamanho > LIMITE_BYTES) { await res.body?.cancel(); throw new Error("Arquivo acima do limite de 60 MB."); }
        const itens = lerArquivo(await res.text());
        for (const lote of emLotes(itens, LOTE)) {
          const r = await db.rpc("stj_importar_lote", { p_arquivo_id: a.id, p_itens: lote });
          if (r.error) throw r.error;
          const d = r.data as { lidos: number; novos: number; atualizados: number; fila: number };
          soma.lidos += d.lidos; soma.novos += d.novos; soma.atualizados += d.atualizados; soma.fila += d.fila;
        }
        const fim = await db.from("stj_arquivos").update({
          status: "concluido", tentativas: a.tentativas + 1, itens_lidos: soma.lidos, itens_novos: soma.novos,
          itens_atualizados: soma.atualizados, erro: null, processado_em: new Date().toISOString(),
        }).eq("id", a.id);
        if (fim.error) throw fim.error;
        arquivosLidos.push({ arquivo: a.nome_arquivo, orgao: a.orgao_julgador, lidos: soma.lidos, novos: soma.novos, atualizados: soma.atualizados, fila: soma.fila });
      } catch (e) {
        const mensagem = texto(e);
        erros.push({ etapa: "arquivo", alvo: `${a.orgao_julgador}, ${a.nome_arquivo}`, mensagem });
        await db.from("stj_arquivos").update({ status: "erro", tentativas: a.tentativas + 1, erro: mensagem, processado_em: new Date().toISOString() }).eq("id", a.id);
      }
      // Lotes já gravados antes de uma falha também contam: a nova tentativa não os duplica.
      tot.lidos += soma.lidos; tot.novos += soma.novos; tot.atualizados += soma.atualizados; tot.fila += soma.fila;
    }
  } catch (e) {
    falhou = true;
    erros.push({ etapa: "execucao", alvo: "ingest-stj", mensagem: texto(e) });
    console.error("ingest-stj", e);
  }

  const status = falhou ? "falhou" : erros.length ? "concluida_com_erros" : "concluida";
  const fim = await db.from("stj_ingestao_execucoes").update({
    status, concluido_em: new Date().toISOString(), paginas_lidas: tot.paginas, arquivos_descobertos: tot.descobertos,
    arquivos_lidos: arquivosLidos, itens_lidos: tot.lidos, itens_novos: tot.novos, itens_atualizados: tot.atualizados,
    itens_fila: tot.fila, erros,
  }).eq("id", exec.data.id);
  if (fim.error) console.error("ingest-stj log", fim.error);

  return json({ status, paginas: tot.paginas, arquivos: arquivosLidos.length, novos: tot.novos, atualizados: tot.atualizados, fila: tot.fila, erros: erros.length }, falhou ? 500 : 200);
});
