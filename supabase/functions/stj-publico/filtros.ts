/** The portal has ten canonical judging bodies. Normalize only the filter, never the ementa. */
export function orgaosCompativeis(orgaos: readonly string[], filtro: string): string[] {
  const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return orgaos.filter(o => normalizar(o).includes(normalizar(filtro)));
}
