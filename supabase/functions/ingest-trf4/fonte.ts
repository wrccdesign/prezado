/// <reference lib="dom" />
// Contrato literal do HTML oficial, compartilhado com as conferências offline.
export const TRF4_BASE = 'https://jurisprudencia.trf4.jus.br/eproc2trf4/';
const ACOES = ['listar_resultados', 'ajax_paginar_resultado', 'download_inteiro_teor'];
export function enderecoPermitido(url: string): boolean {
  try {
    const u = new URL(url, TRF4_BASE);
    return u.origin === new URL(TRF4_BASE).origin && !u.username && !u.password &&
      u.pathname === '/eproc2trf4/externo_controlador.php' &&
      ACOES.some(a => u.searchParams.get('acao') === `jurisprudencia@jurisprudencia/${a}`);
  } catch { return false; }
}
export function formularioPagina(form: ParentNode, inicio: string, fim: string, pagina: number): URLSearchParams {
  if (!Number.isSafeInteger(pagina) || pagina < 1) throw new Error('Página inválida.');
  const data = new URLSearchParams();
  for (const e of Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'))) {
    if (!e.name || e.disabled || e.hasAttribute('disabled')) continue;
    if (e.tagName === 'SELECT') {
      const select = e as HTMLSelectElement;
      const options = Array.from(select.querySelectorAll('option'));
      const chosen = options.filter(o => o.selected || o.hasAttribute('selected'));
      const multiple = select.multiple || select.hasAttribute('multiple');
      for (const o of chosen.length ? chosen : multiple ? [] : options.slice(0, 1)) data.append(e.name, o.value);
    } else {
      const input = e as HTMLInputElement;
      if (['submit', 'button', 'file', 'reset'].includes(input.type)) continue;
      if (['checkbox', 'radio'].includes(input.type) && !input.checked && !input.hasAttribute('checked')) continue;
      const checkable = ['checkbox', 'radio'].includes(input.type);
      data.append(e.name, checkable && !e.hasAttribute('value') ? 'on' : e.value);
    }
  }
  for (const [k, v] of Object.entries({ dtPublicacaoInicio: inicio, hdnPublicacaoInicio: inicio,
    dtPublicacaoFim: fim, hdnPublicacaoFim: fim, selOrdenacao: '1', selTamanhoPagina: '100', hdnPaginaAtual: String(pagina), txtPesquisa: '' })) data.set(k, v);
  data.delete('selOrigem[]'); data.append('selOrigem[]', '1');
  data.delete('selTipoDocumento[]'); data.append('selTipoDocumento[]', '1');
  return data;
}
export interface AmostraTrf4 {
  id: string; processo: string; classe: string | null; uf: string | null; orgao: string | null;
  relator: string | null; julgamento: string | null; publicacao: string | null;
  tipo: string; ementa: string; decisao: string; fonte: string;
}
export function lerPagina(doc: Document) {
  // Não confundir referência a captcha na jurisprudência com um desafio de acesso.
  if (doc.querySelector('iframe[src*="captcha"], .g-recaptcha, .h-captcha, input[name="captcha"]') ||
      /acesso (?:bloqueado|negado)|verifique que você é humano/i.test(doc.querySelector('h1')?.textContent ?? ''))
    throw new Error('Bloqueio identificado. Não continuar.');
  const numero = (name: string) => {
    const value = doc.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value;
    if (!value || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) throw new Error(`Metadado ausente ou inválido: ${name}`);
    return Number(value);
  };
  const pagina = numero('hdnPaginaAtual'), paginas = numero('hdnTotalPaginas'), total = numero('hdnTotalResultado');
  const itens: AmostraTrf4[] = Array.from(doc.querySelectorAll('.resultadoItem')).map(card => {
    const id = card.querySelector<HTMLInputElement>('.chkDocumento')?.value ?? '';
    if (!/^\d+$/.test(id)) throw new Error('Identificador oficial inválido.');
    const campo = (label: string) => {
      const node = Array.from(card.querySelectorAll('.resLabel')).find(n => n.textContent?.trim() === label);
      return node?.nextElementSibling?.textContent?.trim() || null;
    };
    // Os blocos completos evitam o corte visual de 5.000 caracteres do dispositivo.
    const literal = (name: string) => {
      const n = Array.from(card.querySelectorAll('[id]')).find(e => e.id === `campo-completo-${id}-${name}`);
      if (!n) throw new Error(`Bloco completo ausente: ${name}`);
      return n.textContent ?? '';
    };
    const rawLink = card.querySelector('.inteiroTeor')?.getAttribute('data-link') ?? '';
    const fonte = new URL(rawLink, TRF4_BASE).href;
    if (!enderecoPermitido(fonte) || new URL(fonte).searchParams.get('id_jurisprudencia') !== id)
      throw new Error('Fonte oficial não corresponde ao identificador.');
    const processo = card.querySelector('.numero-processo')?.textContent?.match(/\d{7}-\d{2}\.\d{4}\.4\.04\.\d{4}/)?.[0];
    if (!processo) throw new Error('Número CNJ ausente ou inválido.');
    return { id, processo, classe: card.querySelector('.numero-processo')?.parentElement?.nextElementSibling?.textContent?.trim() || null,
      uf: campo('UF'), orgao: campo('ÓRGÃO JULGADOR'), relator: campo('RELATOR') ?? campo('RELATORA'), julgamento: campo('DATA DO JULGAMENTO'),
      publicacao: campo('DATA DA PUBLICAÇÃO'), tipo: card.querySelector('.resValueTipoJurisprudencia')?.textContent?.trim() ?? '',
      ementa: literal('EMENTA'), decisao: literal('DECISÃO'), fonte };
  });
  if (itens.some(a => !a.ementa.trim() || !a.decisao.trim())) throw new Error('Texto completo vazio.');
  if (total > 0 && !itens.length) throw new Error('Resultados anunciados sem blocos reconhecidos.');
  return { pagina, paginas, total, itens };
}
export function conferirAmostra(p: ReturnType<typeof lerPagina>, de: string, ate: string, anteriores: Set<string> = new Set()) {
  const iso = (d: string) => {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(d)) throw new Error('Data inválida.');
    const s = d.split('/').reverse().join('-');
    if (new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) !== s) throw new Error('Data inválida.');
    return s;
  };
  const inicio = iso(de), fim = iso(ate);
  if (inicio > fim) throw new Error('Período invertido.');
  const vistos = new Set(anteriores);
  for (const a of p.itens) {
    if (a.tipo !== 'Acórdão') throw new Error('Documento não é acórdão.');
    if (!a.publicacao || iso(a.publicacao) < inicio || iso(a.publicacao) > fim) throw new Error('Publicação ausente ou fora do período.');
    if (vistos.has(a.id)) throw new Error('Identificador repetido entre páginas. Coleta não validada.');
    vistos.add(a.id);
  }
  return vistos;
}
