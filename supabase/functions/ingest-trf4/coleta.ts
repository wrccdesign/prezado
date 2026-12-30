import { conferirAmostra, formularioPagina, lerPagina, TRF4_BASE } from './fonte.ts';
import { inspectDecisionText } from '../_shared/decision-privacy.ts';
export const INTERVALO_MS = 3000;
export const MAX_PAGINAS = 10;
export const MAX_BYTES = 8 * 1024 * 1024;
export const AGENTE = 'HonorificoBot/1.0 (+https://honorifico.com.br; contato@honorifico.com.br)';
export const FORMULARIO = `${TRF4_BASE}externo_controlador.php?acao=jurisprudencia@jurisprudencia/pesquisar`;
export function erroArmazenamento(message: string) {
  const mensagens = ['Identificador repetido', 'Total divergente', 'Página ou total inválido', 'Reserva inválida',
    'Reserva inválida ou acesso não concluído', 'Registro inválido', 'Publicação fora do período',
    'Existe outro ciclo não concluído', 'Ciclo não encontrado', 'Período inválido', 'Somente mês anterior', 'Acesso concorrente'];
  return mensagens.includes(message) ? message : 'Falha de armazenamento.';
}
export function mesAnterior(agora = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' }).formatToParts(agora);
  const ano = Number(partes.find(p => p.type === 'year')!.value), mes = Number(partes.find(p => p.type === 'month')!.value);
  return { inicio: new Date(Date.UTC(ano, mes - 2, 1)).toISOString().slice(0, 10), fim: new Date(Date.UTC(ano, mes - 1, 0)).toISOString().slice(0, 10) };
}
export function dataIso(s: string | null) {
  if (!s) return null;
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(s)) throw new Error('Data inválida.');
  const iso = s.split('/').reverse().join('-');
  if (new Date(`${iso}T00:00:00Z`).toISOString().slice(0, 10) !== iso) throw new Error('Data inválida.');
  return iso;
}
export function itensParaGravar(p: ReturnType<typeof lerPagina>) {
  return p.itens.map(a => {
    const checks = [a.ementa, a.decisao, a.classe, a.uf, a.orgao, a.relator].filter((v): v is string => v !== null).map(inspectDecisionText);
    return { ...a, julgamento: dataIso(a.julgamento), publicacao: dataIso(a.publicacao), privacidade_pendente: checks.some(c => c.pending || c.changed) };
  });
}
export async function lerResposta(r: Response) {
  if (!r.ok || r.redirected) { await r.body?.cancel(); throw new Error('Erro ou redirecionamento do tribunal.'); }
  if (!/text\/html/i.test(r.headers.get('content-type') ?? '')) { await r.body?.cancel(); throw new Error('Resposta não é HTML.'); }
  if (Number(r.headers.get('content-length')) > MAX_BYTES) { await r.body?.cancel(); throw new Error('Resposta excede limite.'); }
  const reader = r.body?.getReader(); if (!reader) throw new Error('Resposta vazia.');
  const chunks: Uint8Array[] = []; let bytes = 0;
  try {
    for (;;) { const { done, value } = await reader.read(); if (done) break; bytes += value.length; if (bytes > MAX_BYTES) throw new Error('Resposta excede limite.'); chunks.push(value); }
  } catch (e) { await reader.cancel(); throw e; } finally { reader.releaseLock(); }
  const full = new Uint8Array(bytes); let offset = 0;
  for (const chunk of chunks) { full.set(chunk, offset); offset += chunk.length; }
  return { html: new TextDecoder('iso-8859-1').decode(full), bytes };
}
interface Ciclo { id: string; inicio: string; fim: string; proxima_pagina: number; sessao: { form?: [string,string][]; cookies?: Record<string,string> } }
export interface Dependencias {
 rpc: (nome: string, args: Record<string, unknown>) => Promise<any>;
 fetch: typeof fetch; parse: (html: string) => Document;
 agora: () => number; esperar: (ms: number) => Promise<void>;
}
export async function coletar(cicloId: string, retomar: boolean, d: Dependencias) {
  const reserva = await d.rpc('trf4_reservar', { p_ciclo: cicloId, p_retomar: retomar });
  if (!reserva.token) return reserva;
  const token = reserva.token as string, ciclo = reserva.ciclo as Ciclo;
  const deadline = d.agora() + 95_000;
  const cookies: Record<string,string> = { ...(ciclo.sessao.cookies ?? {}) };
  let form = ciclo.sessao.form ? new URLSearchParams(ciclo.sessao.form) : null;
  let paginas = 0, novos = 0, atualizados = 0, bytes = 0, concluido = false;
  const br = (s: string) => s.split('-').reverse().join('/');
  const acessar = async (url: string, body?: URLSearchParams) => {
    // Fixed request targets only; never follow redirects or fetch inteiro teor.
    if (![FORMULARIO, ...['listar_resultados','ajax_paginar_resultado'].map(a => `${TRF4_BASE}externo_controlador.php?acao=jurisprudencia@jurisprudencia/${a}`)].includes(url)) throw new Error('Endereço não permitido.');
    for (;;) { const ms = await d.rpc('trf4_requisicao', { p_token: token, p_concluida: false }); if (!ms) break; await d.esperar(ms); }
    try {
      const res = await d.fetch(url, { method: body ? 'POST' : 'GET', body,
        headers: { 'User-Agent': AGENTE, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
          ...(Object.keys(cookies).length ? { Cookie: Object.entries(cookies).map(([k,v]) => `${k}=${v}`).join('; ') } : {}) },
        redirect: 'error', signal: AbortSignal.timeout(20_000) });
      for (const raw of res.headers.getSetCookie?.() ?? []) {
        const pair = raw.split(';')[0], at = pair.indexOf('=');
        if (at > 0) cookies[pair.slice(0, at)] = pair.slice(at + 1);
      }
      return await lerResposta(res);
    } finally { await d.rpc('trf4_requisicao', { p_token: token, p_concluida: true }); }
  };
  try {
    if (!form) {
      const response = await acessar(FORMULARIO); bytes += response.bytes;
      const doc = d.parse(response.html);
      if (doc.querySelector('.g-recaptcha,.h-captcha,input[name="captcha"],iframe[src*="captcha"]')) throw new Error('Bloqueio identificado. Não continuar.');
      const initial = doc.querySelector<HTMLFormElement>('form#frmJurisprudenciaPesquisa') ?? doc.querySelector<HTMLFormElement>('form');
      if (!initial || !initial.querySelector('[name="selTipoDocumento[]"]') || !initial.querySelector('[name="hdnPublicacaoInicio"]')) throw new Error('Formulário oficial não reconhecido.');
      form = formularioPagina(initial, br(ciclo.inicio), br(ciclo.fim), 1);
    }
    for (let pagina = ciclo.proxima_pagina; paginas < MAX_PAGINAS && d.agora() + 25_000 < deadline; pagina++) {
      const began = d.agora();
      for (const [k,v] of Object.entries({ dtPublicacaoInicio: br(ciclo.inicio), hdnPublicacaoInicio: br(ciclo.inicio), dtPublicacaoFim: br(ciclo.fim), hdnPublicacaoFim: br(ciclo.fim), hdnPaginaAtual: String(pagina), selOrdenacao: '1', selTamanhoPagina: '100' })) form.set(k,v);
      form.delete('selOrigem[]'); form.append('selOrigem[]','1'); form.delete('selTipoDocumento[]'); form.append('selTipoDocumento[]','1'); form.set('txtPesquisa','');
      const acao = pagina === 1 ? 'listar_resultados' : 'ajax_paginar_resultado';
      const response = await acessar(`${TRF4_BASE}externo_controlador.php?acao=jurisprudencia@jurisprudencia/${acao}`,form); bytes += response.bytes;
      const doc = d.parse(response.html), p = lerPagina(doc);
      if (p.pagina !== pagina) throw new Error('Página retornada não corresponde à solicitada.');
      conferirAmostra(p, br(ciclo.inicio), br(ciclo.fim));
      const resultForm = doc.querySelector<HTMLFormElement>('#frmJurisprudenciaResultado');
      // AJAX replaces the results inside the existing form, not the form itself.
      // Preserve prior controls and overlay only the returned, validated fields.
      const updated = formularioPagina(resultForm ?? doc, br(ciclo.inicio), br(ciclo.fim), pagina + 1);
      if (resultForm) form = updated;
      else for (const key of new Set(updated.keys())) {
        form.delete(key);
        for (const value of updated.getAll(key)) form.append(key, value);
      }
      const result = await d.rpc('trf4_confirmar_pagina', { p_token: token, p_pagina: pagina, p_total_paginas: p.paginas, p_total_itens: p.total,
        p_itens: itensParaGravar(p), p_sessao: { form: Array.from(form.entries()), cookies }, p_bytes: response.bytes, p_duracao_ms: d.agora() - began });
      paginas++; novos += result.novos; atualizados += result.atualizados; concluido = result.concluido;
      if (concluido) break;
    }
    await d.rpc('trf4_encerrar', { p_token: token, p_erro: null });
    return { status: concluido ? 'concluido' : 'pendente', paginas, novos, atualizados, bytes };
  } catch (e) {
    // Never put source text, session cookies or database context into logs/responses.
    const erro = e instanceof Error && /^(Total divergente|Registro inválido|Existe outro ciclo|Ciclo não encontrado|Período inválido|Somente mês anterior|Acesso concorrente|Reserva inválida|Bloqueio|Data inválida|Publicação|Página retornada|Formulário|Metadado|Identificador|Documento não|Texto completo|Bloco completo|Fonte oficial|Número CNJ|Resposta |Erro ou redirecionamento|Endereço)/.test(e.message) ? e.message.slice(0,180) : 'Falha de acesso, validação ou gravação. Conferir antes de retomar.';
    await d.rpc('trf4_encerrar', { p_token: token, p_erro: erro });
    return { status: 'interrompido', paginas, novos, atualizados, bytes, erro };
  }
}
