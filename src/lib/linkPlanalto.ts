// Leis antigas no Planalto não têm âncora por artigo. Sem "#", usa Text Fragment
// (#:~:text=) com o início do caput, que o navegador localiza na página oficial.
export function linkArtigoPlanalto(url: string, texto: string): string {
  if (!url || url.includes('#')) return url;
  const inicio = (texto || '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 6).join(' ').replace(/[,;:]$/, '');
  if (!inicio) return url;
  return `${url}#:~:text=${encodeURIComponent(inicio).replace(/-/g, '%2D')}`;
}
