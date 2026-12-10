/** Formata um trecho do documento analisado como citação para a minuta. */
export function formatarCitacao(trecho: string, origem: string): string {
  const limpo = trecho.replace(/\s+/g, " ").trim();
  return `Conforme consta da ${origem.toLowerCase()}:\n\n"${limpo}"`;
}

/** Insere a citação na posição indicada (ou no fim), separada por linhas em branco. */
export function inserirCitacao(texto: string, citacao: string, posicao?: number | null): { texto: string; cursor: number } {
  const pos = posicao == null || posicao < 0 || posicao > texto.length ? texto.length : posicao;
  const antes = texto.slice(0, pos).replace(/\s*$/, "");
  const depois = texto.slice(pos).replace(/^\s*/, "");
  const prefixo = antes ? `${antes}\n\n` : "";
  const bloco = `${prefixo}${citacao}`;
  return { texto: depois ? `${bloco}\n\n${depois}` : `${bloco}\n`, cursor: bloco.length };
}
