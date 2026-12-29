/**
 * Nota de conferência: uma frase curta, escrita para o usuário final, que abre
 * o texto da resposta e é o primeiro campo do resultado estruturado. Fica junto
 * do dado para que o assistente não entregue o resultado sem o seu limite.
 */
export const ROTULO_NOTA = "Nota de conferência, repasse ao usuário junto do resultado:";

export function textoComNota(saida: { nota_conferencia: string }) {
  return `${ROTULO_NOTA} ${saida.nota_conferencia}\n\n${JSON.stringify(saida, null, 2)}`;
}

/** AAAA-MM-DD (ou ISO) para DD/MM/AAAA; devolve null quando não é data. */
export function dataBr(valor: unknown) {
  const m = typeof valor === "string" ? /^(\d{4})-(\d{2})-(\d{2})/.exec(valor) : null;
  return m ? `${m[3]}/${m[2]}/${m[1]}` : null;
}
