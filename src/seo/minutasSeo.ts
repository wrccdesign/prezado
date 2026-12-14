import { SITEMAP_LASTMOD } from "./lastmod";

const SITE = "https://honorifico.com.br";
export const MINUTAS_PATH = "/modelos-de-minutas";

/** Dados estruturados de um modelo de minuta, iguais na página e no HTML estático. */
export function minutaJsonLd(meta: { path: string; title: string; description: string }): Record<string, unknown>[] {
  const name = meta.title.replace(/ \| Honorífico$/, "");
  const url = `${SITE}${meta.path}`;
  const modified = SITEMAP_LASTMOD[meta.path];
  const org = { "@type": "Organization", name: "Honorífico", url: `${SITE}/` };
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: name,
      description: meta.description,
      url,
      mainEntityOfPage: url,
      inLanguage: "pt-BR",
      isAccessibleForFree: true,
      author: org,
      publisher: org,
      ...(modified ? { dateModified: modified } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Modelos de minutas", item: `${SITE}${MINUTAS_PATH}` },
        { "@type": "ListItem", position: 3, name, item: url },
      ],
    },
  ];
}
