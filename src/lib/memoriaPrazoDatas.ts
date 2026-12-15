import type { ExportSection } from "./exportDocument";

/** Entradas capturadas no momento do cálculo, para o documento não refletir o formulário editado depois. */
export interface PrazoEntradas {
  tipoPrazo: string;
  dias: number;
  processo: string;
  uf: string;
  municipio?: string;
  tribunal?: string;
}

export interface PrazoResultadoMemoria {
  data_referencia: string;
  tipo_data: string;
  data_publicacao: string;
  data_inicio_contagem: string;
  data_vencimento: string;
  materia: string;
  contagem: string;
  dias_excluidos: { data: string; motivo: string }[];
  cobertura?: { estadual: boolean; municipal: boolean; forense: boolean };
  base_legal: string[];
}

const MATERIAS: Record<string, string> = { civel: "Cível", trabalhista: "Trabalhista", penal: "Penal" };

/** aaaa-mm-dd para dd/mm/aaaa, sem passar por fuso horário. */
export function dataBRdeISO(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export const LIMITE_PRAZO =
  "Estimativa conforme as entradas informadas e o calendário cadastrado. Não é intimação nem certidão de tempestividade. Confira a intimação, as suspensões e o calendário no sistema do tribunal.";

export const LIMITE_DATAS =
  "Dias úteis excluem sábados, domingos e feriados nacionais. Feriados estaduais, municipais e forenses não entram. Não equivale à contagem de prazo processual do tribunal.";

/** Só descreve o resultado já calculado; não recalcula a contagem. */
export function memoriaPrazoSections(e: PrazoEntradas, r: PrazoResultadoMemoria): ExportSection[] {
  const cobertura: string[] = [];
  if (r.cobertura?.forense === false) cobertura.push(`Sem calendário de suspensão forense cadastrado${e.tribunal ? ` para ${e.tribunal}` : ""}.`);
  if (r.cobertura?.estadual === false) cobertura.push(`Sem feriado estadual cadastrado para ${e.uf}.`);
  if (r.cobertura?.municipal === false) cobertura.push(`Sem feriado municipal cadastrado${e.municipio ? ` para ${e.municipio}` : ""}.`);
  if (e.municipio) cobertura.push("Feriados municipais vêm de base aberta e podem estar incompletos.");

  return [
    {
      heading: "Dados informados",
      body: [
        `Tipo de prazo: ${e.tipoPrazo}`,
        `Prazo: ${e.dias} dias`,
        `Data de referência: ${dataBRdeISO(r.data_referencia)} (${r.tipo_data === "disponibilizacao" ? "disponibilização no DJe" : "publicação ou intimação"})`,
        `Processo: ${e.processo}`,
        `Matéria: ${MATERIAS[r.materia] ?? r.materia}`,
        `Contagem: ${r.contagem === "uteis" ? "dias úteis" : "dias corridos"}`,
        `Estado: ${e.uf}`,
        `Município: ${e.municipio || "não informado"}`,
        `Tribunal: ${e.tribunal || "não informado"}`,
      ].join("\n"),
    },
    {
      heading: "Resultado",
      body: [
        `Publicação considerada: ${dataBRdeISO(r.data_publicacao)}`,
        `Início da contagem: ${dataBRdeISO(r.data_inicio_contagem)}`,
        `Vencimento: ${dataBRdeISO(r.data_vencimento)}`,
      ].join("\n"),
    },
    {
      heading: "Dias não computados",
      body: r.dias_excluidos.length
        ? r.dias_excluidos.map((d) => `${dataBRdeISO(d.data)}: ${d.motivo}`).join("\n")
        : "Nenhum dia excluído no período.",
    },
    { heading: "Cobertura do calendário", body: cobertura.join("\n") },
    { heading: "Base legal", body: r.base_legal.join("\n") },
    { heading: "Limites", body: LIMITE_PRAZO },
  ];
}

export interface DatasMemoria {
  operacao: string;
  entradas: string[];
  resultado: string;
  aviso?: string | null;
  descartados: { data: string; motivo: string }[];
}

export function memoriaDatasSections(m: DatasMemoria): ExportSection[] {
  return [
    { heading: "Dados informados", body: [`Operação: ${m.operacao}`, ...m.entradas].join("\n") },
    { heading: "Resultado", body: [m.resultado, m.aviso ?? ""].filter(Boolean).join("\n") },
    { heading: "Dias não computados", body: m.descartados.map((d) => `${d.data}: ${d.motivo}`).join("\n") },
    { heading: "Limites", body: LIMITE_DATAS },
  ];
}
