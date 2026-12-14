import type { Plugin } from 'vite';
import { ROUTE_META, SITE_URL } from '../src/seo/routeMeta';

// Keep the canonical registry at build time. The browser needs only head fields,
// not every guide, FAQ, legal catalog and JSON-LD used to generate static pages.
export function runtimeRouteMeta(): Plugin {
  const id = 'virtual:runtime-route-meta';
  const resolved = `\0${id}`;
  return {
    name: 'runtime-route-meta',
    resolveId(source) { return source === id ? resolved : undefined; },
    load(source) {
      if (source !== resolved) return;
      const routes = Object.fromEntries(ROUTE_META.map(({ path, title, description, ogImage, ogType, noindex }) =>
        [path, { title, description, ogImage, ogType, noindex }]));
      return `const routes=${JSON.stringify(routes)};export const SITE_URL=${JSON.stringify(SITE_URL)};export function getRouteMeta(path){return routes[path.length>1?path.replace(/\\/+$/, ''):path];}`;
    },
  };
}