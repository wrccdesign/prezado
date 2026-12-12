import { describe, it, expect } from 'vitest';
import { linkArtigoPlanalto } from '@/lib/linkPlanalto';
describe('linkArtigoPlanalto', () => {
  it('mantém a âncora oficial quando existe', () => {
    expect(linkArtigoPlanalto('https://x/l.htm#art300', 'Art. 300. A tutela')).toBe('https://x/l.htm#art300');
  });
  it('sem âncora, aponta para o início do caput', () => {
    expect(linkArtigoPlanalto('https://x/l.htm', 'Art. 6º São direitos básicos do consumidor:'))
      .toBe('https://x/l.htm#:~:text=Art.%206%C2%BA%20S%C3%A3o%20direitos%20b%C3%A1sicos%20do');
  });
  it('codifica hífen de artigos com sufixo', () => {
    expect(linkArtigoPlanalto('https://x/l.htm', 'Art. 359-M-A. Quando')).toContain('359%2DM%2DA.');
  });
});
