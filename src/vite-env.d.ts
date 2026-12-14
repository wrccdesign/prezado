/// <reference types="vite/client" />

declare module 'virtual:runtime-route-meta' {
  export const SITE_URL: string;
  export function getRouteMeta(path: string): {
    title: string;
    description: string;
    ogImage: string;
    ogType?: 'website' | 'article';
    noindex?: boolean;
  } | undefined;
}
