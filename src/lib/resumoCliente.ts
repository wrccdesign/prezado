/**
 * Resumo do andamento para o cliente: regras puras, compartilhadas pela tela,
 * pela cópia e pelo PDF. O texto é do advogado: a ferramenta só avisa o que
 * consegue conferir no próprio texto, nunca corrige nem bloqueia.
 */
export const ANDAMENTO_MIN = 20;
export const ANDAMENTO_MAX = 6000;

export interface ResumoBlocos {
  o_que_aconteceu: string;
  o_que_significa: string;
  proximos_passos: string;
}

export const BLOCOS: { chave: keyof ResumoBlocos; titulo: string }[] = [
  { chave: "o_que_aconteceu", titulo: "O que aconteceu" },
  { chave: "o_que_significa", titulo: "O que significa para você" },
  { chave: "proximos_passos", titulo: "Próximos passos" },
];

export const NOTA_COMUNICADO =
  "Comunicado informativo sobre o andamento do processo. Não substitui a consulta aos autos nem a intimação oficial.";

export interface ComunicadoDados {
  cliente?: string;
  processo?: string;
  blocos: ResumoBlocos;
  assinatura?: string[];
}

export function saudacao(cliente?: string): string {
  const nome = cliente?.trim();
  return nome ? `Olá, ${nome}.` : "Olá.";
}

export function linhaProcesso(processo?: string): string {
  const n = processo?.trim();
  return n ? `Segue uma atualização do processo nº ${n}.` : "Segue uma atualização do seu processo.";
}

/** Texto pronto para colar. `negrito` usa o asterisco que o WhatsApp entende. */
export function textoComunicado(d: ComunicadoDados, negrito = false): string {
  const h = (t: string) => (negrito ? `*${t}*` : t);
  const partes = [saudacao(d.cliente), linhaProcesso(d.processo)];
  for (const b of BLOCOS) {
    const corpo = d.blocos[b.chave]?.trim();
    if (corpo) partes.push(`${h(b.titulo)}\n${corpo}`);
  }
  const ass = (d.assinatura ?? []).filter(Boolean);
  if (ass.length) partes.push(ass.join("\n"));
  return partes.join("\n\n");
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const PROMESSAS: RegExp[] = [
  /\b(vamos|iremos|vai|ira|voce vai|voce ira) (ganhar|vencer|receber)\b/,
  /\bcausa ganha\b/,
  /\bvitoria (certa|garantida)\b/,
  /\bgarantid[oa]s?\b/,
  /\bgarantimos\b/,
  /\bcom certeza\b/,
  /\bcertamente\b/,
  /\bsem duvida\b/,
  /\b100 ?%/,
  /\bnao ha risco\b/,
];

const DATA = /\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g;
const PRAZO = /\b\d{1,3}\s+dias?(?:\s+(?:uteis|corridos))?\b/g;

/**
 * Avisos objetivos sobre o comunicado (gerado ou editado):
 * expressão que promete resultado, e data ou prazo que não aparece no
 * andamento colado. Não julga o conteúdo jurídico.
 */
export function avisosResumo(blocos: ResumoBlocos, andamento: string): string[] {
  const texto = semAcento(BLOCOS.map((b) => blocos[b.chave] ?? "").join(" \n "));
  const fonte = semAcento(andamento).replace(/\s+/g, " ");
  const avisos: string[] = [];

  for (const re of PROMESSAS) {
    const m = texto.match(re);
    if (m) {
      avisos.push(`A expressão "${m[0]}" pode ser lida como promessa de resultado. Confira antes de enviar.`);
      break;
    }
  }

  const vistos = new Set<string>();
  for (const re of [DATA, PRAZO]) {
    for (const m of texto.match(re) ?? []) {
      const item = m.replace(/\s+/g, " ");
      if (vistos.has(item) || fonte.includes(item)) continue;
      vistos.add(item);
      avisos.push(`"${item}" não aparece no andamento colado. Confira essa data ou prazo nos autos.`);
    }
  }
  return avisos;
}

export function blocosPreenchidos(b: ResumoBlocos | null): b is ResumoBlocos {
  return !!b && BLOCOS.every((x) => b[x.chave]?.trim());
}
