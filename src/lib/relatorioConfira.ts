import type { ExportSection } from "./exportDocument";
import type { Sinal } from "./conferenciaProtocolo";

/**
 * Relatório da conferência: só o que apareceu na tela, item por item, com estado,
 * fonte oficial e data. Nunca leva o texto da minuta nem promove um estado.
 */
export interface ItemRelatorio {
  rotulo: string;
  sinal: Sinal;
  detalhe: string;
  fonte?: string;
}
export interface DadosRelatorio {
  leis: ItemRelatorio[];
  prazos: ItemRelatorio[];
  valores: ItemRelatorio[];
  /** Data da conferência, ISO. */
  conferidoEm: string;
  exemplo?: boolean;
}

export const SINAL_ROTULO: Record<Sinal, string> = {
  localizado: "Localizado",
  atencao: "Atenção",
  nao_localizado: "Não localizado",
};
export const LIMITES_RELATORIO =
  "A lista não é exaustiva e não autoriza o protocolo. Nenhum estado certifica vigência, tese jurídica, tempestividade ou suficiência da peça. Não localizado não significa inexistência ou revogação. A revisão humana continua necessária.";

export function contarSinais(d: Pick<DadosRelatorio, "leis" | "prazos" | "valores">): Record<Sinal, number> {
  const total: Record<Sinal, number> = { localizado: 0, atencao: 0, nao_localizado: 0 };
  for (const item of [...d.leis, ...d.prazos, ...d.valores]) total[item.sinal] += 1;
  return total;
}

export function dataHoraBR(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "data não informada";
  return d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function linhas(itens: ItemRelatorio[], vazio: string, data: string): string {
  if (!itens.length) return vazio;
  return itens
    .map((i) => [`[${SINAL_ROTULO[i.sinal]}] ${i.rotulo}`, i.detalhe, i.fonte ? `Fonte oficial: ${i.fonte}` : "Fonte oficial: não localizada nesta conferência", `Conferido em ${data}`].join("\n"))
    .join("\n\n");
}

export function montarRelatorioConfira(d: DadosRelatorio): { titulo: string; sections: ExportSection[] } {
  const data = dataHoraBR(d.conferidoEm);
  const n = contarSinais(d);
  return {
    titulo: "Relatório de conferência antes do protocolo",
    sections: [
      {
        heading: "Resumo",
        body: [
          `Conferência realizada em ${data} (horário de Brasília).`,
          `Localizado: ${n.localizado}`,
          `Atenção: ${n.atencao}`,
          `Não localizado: ${n.nao_localizado}`,
          ...(d.exemplo ? ["Minuta de exemplo fictícia, sem caso, parte ou processo real."] : []),
          "O texto da minuta não consta deste relatório e não foi armazenado.",
        ].join("\n"),
      },
      { heading: "Leis citadas", body: linhas(d.leis, "Nenhuma referência de lei reconhecida nesta conferência.", data) },
      { heading: "Prazos mencionados", body: linhas(d.prazos, "Nenhum prazo reconhecido nesta conferência.", data) },
      { heading: "Valores mencionados", body: linhas(d.valores, "Nenhum valor reconhecido nesta conferência.", data) },
      { heading: "Limites desta conferência", body: LIMITES_RELATORIO },
    ],
  };
}
