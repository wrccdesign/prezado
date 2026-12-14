import { describe, it, expect } from 'vitest';
import { getRouteMeta, SITE_URL } from 'virtual:runtime-route-meta';
import { ROUTE_META } from '../seo/routeMeta';

describe('compact runtime metadata', () => {
  it('preserves canonical head fields for every registered public page', () => {
    expect(SITE_URL).toBe('https://honorifico.com.br');
    for (const route of ROUTE_META) {
      expect(getRouteMeta(route.path)).toEqual({
        title: route.title, description: route.description, ogImage: route.ogImage,
        ogType: route.ogType, noindex: route.noindex,
      });
    }
  });
  it('keeps trailing-slash lookup and unknown-page behavior', () => {
    expect(getRouteMeta('/planos/')).toEqual(getRouteMeta('/planos'));
    expect(getRouteMeta('/unknown-lcp-test')).toBeUndefined();
  });
});