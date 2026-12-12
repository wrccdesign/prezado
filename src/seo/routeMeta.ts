// Fonte única de verdade das meta tags por rota pública.
// Consumido no cliente (páginas via Helmet/SEO) e no build (plugin
// "static-route-meta" em vite.config.ts). Sem imports de React ou de
// APIs de browser, este arquivo roda também em Node.
// O sitemap é gerado deste registro na compilação (src/seo/sitemap.ts).

import {
  buildFaqJsonLd,
  FAQ_CORRECAO_MONETARIA,
  FAQ_PLANOS,
  FAQ_PRAZO_PROCESSUAL,
  FAQ_IA_JURIDICA,
} from "./faqData";
import { RESCISAO_SITUACOES, rescisaoPath } from "./rescisaoSituacoes";
import { CORRECAO_INDICES, CORRECAO_BASE_PATH, correcaoPath } from "./correcaoIndices";
import { JURISPRUDENCIA_TEMAS, jurisTemaPath } from "./jurisprudenciaTemas";
import { GUIAS, guiaJsonLd } from "./guias";

export type RouteMeta = {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  /** Open Graph type; "article" em páginas de conteúdo (temas e minutas). */
  ogType?: "website" | "article";
  /** JSON-LD injetado no HTML estático da rota (plugin static-route-meta). */
  jsonLd?: Record<string, unknown>[];
};

export const SITE_URL = "https://honorifico.com.br";

const OG_DEFAULT = `${SITE_URL}/og/home.jpg`;

export const ROUTE_META: RouteMeta[] = [
  {
    path: "/",
    title: "Honorífico | IA jurídica com fonte oficial e calculadoras grátis",
    description:
      "Sete calculadoras jurídicas gratuitas pelas séries do Banco Central e Código Civil. IA jurídica para análise de casos, consulta ao acervo do CNJ e redação de petições.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/calculadoras",
    title: "Calculadoras jurídicas grátis | Honorífico",
    description:
      "Sete calculadoras gratuitas: custas do TJSP, correção monetária e juros, prazo processual, rescisão, pensão alimentícia, CPF/CNPJ e operações com datas.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/calculadoras/correcao-monetaria-juros-lei-14905",
    title: "Correção monetária e juros | Honorífico",
    description:
      "Atualize valores por IPCA, INPC, IGP-M, Selic e Taxa Legal com séries do Banco Central e juros da Lei 14.905/2024. Memória de cálculo mês a mês, grátis.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Calculadoras", item: `${SITE_URL}/calculadoras` },
          { "@type": "ListItem", position: 3, name: "Calculadora de Correção Monetária e Juros", item: `${SITE_URL}/calculadoras/correcao-monetaria-juros-lei-14905` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Calculadora de Correção Monetária e Juros",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/calculadoras/correcao-monetaria-juros-lei-14905`,
        description:
          "Atualize valores de condenação, dívidas e verbas com índices oficiais do Banco Central (IPCA, INPC, IGP-M, Selic e Taxa Legal) e juros conforme a Lei 14.905/2024.",
        inLanguage: "pt-BR",
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
      },
      buildFaqJsonLd(FAQ_CORRECAO_MONETARIA),
    ],
  },
  {
    path: "/calculadoras/prazo-processual",
    title: "Prazo processual em dias úteis | Honorífico",
    description:
      "Conte prazos em dias úteis do CPC com feriados forenses, suspensões e recesso, a partir da disponibilização no DJe e da publicação. Grátis, sem login.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Calculadoras", item: `${SITE_URL}/calculadoras` },
          { "@type": "ListItem", position: 3, name: "Calculadora de Prazo Processual", item: `${SITE_URL}/calculadoras/prazo-processual` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Calculadora de Prazo Processual",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/calculadoras/prazo-processual`,
        description:
          "Calcule prazos processuais em dias úteis ou corridos considerando feriados nacionais, estaduais e municipais, suspensões forenses, recesso de final de ano e a distinção entre disponibilização no DJe e publicação.",
        inLanguage: "pt-BR",
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
      },
      buildFaqJsonLd(FAQ_PRAZO_PROCESSUAL),
    ],
  },
  {
    path: "/calculadoras/validador-cpf-cnpj",
    title: "Validador de CPF e CNPJ | Honorífico",
    description:
      "Confira os dígitos verificadores de CPF e CNPJ pelo algoritmo de módulo 11. O número é processado no navegador, sem consulta à Receita Federal.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/calculadoras/operacoes-datas",
    title: "Operações com datas | Honorífico",
    description:
      "Some ou subtraia dias úteis e corridos, calcule a diferença entre duas datas e veja se a data cai em dia útil. Para prazos contratuais e controle interno.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/calculadoras/custas-tjsp",
    title: "Custas processuais do TJSP | Honorífico",
    description:
      "Taxa judiciária do TJSP pela Lei 11.608/2003: 1,5% do valor da causa, UFESP vigente, piso de 5 e teto de 3.000 UFESPs, com memória de cálculo detalhada.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/calculadoras/rescisao-trabalhista",
    title: "Cálculo de rescisão trabalhista | Honorífico",
    description:
      "Saldo de salário, aviso prévio, 13º e férias proporcionais, FGTS e multa, na dispensa sem justa causa, no pedido de demissão e no acordo do art. 484-A.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Calculadoras", item: `${SITE_URL}/calculadoras` },
          {
            "@type": "ListItem",
            position: 3,
            name: "Calculadora de Rescisão Trabalhista",
            item: `${SITE_URL}/calculadoras/rescisao-trabalhista`,
          },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Calculadora de Rescisão Trabalhista",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/calculadoras/rescisao-trabalhista`,
        description:
          "Saldo de salário, aviso prévio, 13º e férias proporcionais, FGTS e multa, na dispensa sem justa causa, no pedido de demissão e no acordo do art. 484-A.",
        inLanguage: "pt-BR",
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
      },
    ],
  },
  {
    path: "/calculadoras/pensao-alimenticia",
    title: "Cálculo de pensão alimentícia | Honorífico",
    description:
      "Estime a faixa de pensão pelo binômio necessidade e possibilidade do art. 1.694 do Código Civil, considerando renda, filhos, moradia e padrão de vida.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/diagnostico",
    title: "Diagnóstico jurídico do caso | Honorífico",
    description:
      "Descreva o caso em linguagem comum e receba uma análise estruturada: direito envolvido, próximos passos, custos estimados, onde entrar e nível de urgência.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Diagnóstico jurídico", item: `${SITE_URL}/diagnostico` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Diagnóstico jurídico | Honorífico",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/diagnostico`,
        inLanguage: "pt-BR",
        description:
          "Descreva um caso em linguagem comum e receba uma análise estruturada: direito envolvido, próximos passos, custos estimados, foro e urgência.",
      },
    ],
  },
  {
    path: "/jurisprudencia",
    title: "Consulta processual e jurisprudência | Honorífico",
    description:
      "Consulte processos nos dados oficiais do CNJ, com link para a fonte no tribunal. Acervo de jurisprudência com ementa em expansão e resumo por IA.",
    ogImage: `${SITE_URL}/og/jurisprudencia.jpg`,
  },

  {
    path: "/modelos-de-minutas",
    title: "Modelos de minutas jurídicas | Honorífico",
    description:
      "Minutas editáveis e gratuitas: petição inicial, contestação, apelação, notificação, procuração, contrato de honorários e acordo, com base legal citada.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/modelos-de-minutas/peticao-inicial-cobranca",
    title: "Petição inicial de cobrança | Honorífico",
    description:
      "Modelo editável de petição inicial de cobrança pelo procedimento comum (art. 319 do CPC), com fatos, fundamentação, pedidos, valor da causa e checklist.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/requerimento-transparencia-algoritmica",
    title: "Requerimento de transparência algorítmica | Honorífico",
    description:
      "Modelo editável de requerimento para pedir informação sobre uso de IA em ato judicial, com base na CF, no CPC e na Resolução CNJ 615/2025.",
    ogImage: OG_DEFAULT,
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/contestacao-civel",
    title: "Modelo de contestação cível | Honorífico",
    description:
      "Modelo de contestação cível (arts. 335 a 342 do CPC) e geração da contestação a partir da petição inicial analisada, com preliminares, impugnação específica e pedidos.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/reclamacao-trabalhista",
    title: "Reclamação trabalhista | Honorífico",
    description:
      "Modelo editável de reclamação trabalhista com pedidos líquidos (art. 840, §1º, da CLT), verbas rescisórias, horas extras e requerimentos processuais.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/notificacao-extrajudicial",
    title: "Notificação extrajudicial | Honorífico",
    description:
      "Modelo editável de notificação extrajudicial para constituição em mora, com prazo para cumprimento, advertência sobre medidas judiciais e checklist de envio.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/procuracao-ad-judicia",
    title: "Procuração ad judicia | Honorífico",
    description:
      "Modelo editável de procuração ad judicia et extra com poderes especiais do art. 105 do CPC, para representação judicial e extrajudicial do cliente.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/recurso-apelacao",
    title: "Recurso de apelação | Honorífico",
    description:
      "Modelo de apelação (arts. 1.009 a 1.014 do CPC) e geração da apelação a partir da sentença analisada: interposição, razões, preliminares e pedido de reforma.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/contrato-prestacao-servicos-advocaticios",
    title: "Contrato de honorários | Honorífico",
    description:
      "Modelo editável de contrato de honorários advocatícios: objeto, honorários fixos e de êxito, reembolso de despesas, hipóteses de rescisão e foro eleito.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/modelos-de-minutas/acordo-extrajudicial-homologacao",
    title: "Acordo extrajudicial | Honorífico",
    description:
      "Modelo editável de acordo extrajudicial com petição conjunta de homologação judicial (arts. 515, III, e 725, VIII, do CPC), com cláusulas e checklist.",
    ogImage: OG_DEFAULT, // TODO: OG própria
    ogType: "article",
  },
  {
    path: "/chatgpt-juridico",
    title: "ChatGPT jurídico e IA para advogados | Honorífico",
    description:
      "Por que IAs generalistas inventam precedentes e como usar IA jurídica que cita a fonte: acervo do CNJ, verificação das citações e cálculo pelas séries do Banco Central.",
    ogImage: OG_DEFAULT,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "ChatGPT jurídico e IA para advogados", item: `${SITE_URL}/chatgpt-juridico` },
        ],
      },
      buildFaqJsonLd(FAQ_IA_JURIDICA),
    ],
  },
  {
    path: "/legislacao",
    title: "Consulta de legislação: CF, CPC, CC, CLT, CDC, OAB, Inquilinato, CP e CPP | Honorífico",
    description: "Consulte artigos da Constituição Federal, CPC, Código Civil, CLT, CDC, Estatuto da OAB, Lei do Inquilinato, Código Penal e CPP com o texto da compilação oficial do Planalto, link para a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Legislação", item: `${SITE_URL}/legislacao` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Consulta de legislação",
        url: `${SITE_URL}/legislacao`,
        inLanguage: "pt-BR",
        description:
          "Artigos da Constituição Federal, CPC, Código Civil, CLT, CDC, Estatuto da OAB, Lei do Inquilinato, Código Penal e CPP, com o texto da compilação oficial do Planalto e link para a fonte.",
      },
    ],
  },
  {
    path: "/legislacao/cpc/300",
    title: "Art. 300 do CPC: Tutela de urgência | Honorífico",
    description: "Código de Processo Civil, art. 300 (tutela de urgência): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/cpc/335",
    title: "Art. 335 do CPC: Prazo da contestação | Honorífico",
    description: "Código de Processo Civil, art. 335 (prazo da contestação): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/cpc/1009",
    title: "Art. 1009 do CPC: Apelação | Honorífico",
    description: "Código de Processo Civil, art. 1009 (apelação): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/cpc/1003",
    title: "Art. 1003 do CPC: Prazo para recorrer | Honorífico",
    description: "Código de Processo Civil, art. 1003 (prazo para recorrer): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/cc/186",
    title: "Art. 186 do CC: Ato ilícito | Honorífico",
    description: "Código Civil, art. 186 (ato ilícito): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/cc/927",
    title: "Art. 927 do CC: Obrigação de indenizar | Honorífico",
    description: "Código Civil, art. 927 (obrigação de indenizar): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/cc/406",
    title: "Art. 406 do CC: Juros de mora | Honorífico",
    description: "Código Civil, art. 406 (juros de mora): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/cf/5",
    title: "Art. 5 do CF: Direitos e garantias fundamentais | Honorífico",
    description: "Constituição Federal, art. 5 (direitos e garantias fundamentais): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/clt/477",
    title: "Art. 477 do CLT: Verbas rescisórias | Honorífico",
    description: "Consolidação das Leis do Trabalho, art. 477 (verbas rescisórias): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/legislacao/clt/482",
    title: "Art. 482 do CLT: Justa causa | Honorífico",
    description: "Consolidação das Leis do Trabalho, art. 482 (justa causa): texto da compilação oficial do Planalto, link para conferir a fonte e jurisprudência relacionada.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/comparativo",
    title: "Comparativo de ferramentas | Honorífico",
    description:
      "Comparativo entre o Honorífico, assistentes de IA generalistas, portais de jurisprudência e sistemas de gestão: origem do precedente, link para a fonte oficial, cálculo com série do Banco Central e exportação em PDF e Word.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/planos",
    title: "Planos e preços | Honorífico",
    description:
      "Gratuito, Profissional a R$ 49/mês e Escritório. Teste de 7 dias a partir da primeira Análise, Diagnóstico ou Petição, sem cartão, cobrança em reais.",
    ogImage: `${SITE_URL}/og/planos.jpg`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        name: "Honorífico, IA jurídica",
        description:
          "Cálculos e prazos jurídicos com fonte oficial, mais petições, análise de documentos e consulta processual com IA.",
        brand: { "@type": "Brand", name: "Honorífico" },
        offers: [
          { "@type": "Offer", name: "Gratuito", price: "0", priceCurrency: "BRL", url: `${SITE_URL}/planos` },
          { "@type": "Offer", name: "Profissional", price: "49", priceCurrency: "BRL", url: `${SITE_URL}/planos` },
          { "@type": "Offer", name: "Escritório", price: "149", priceCurrency: "BRL", url: `${SITE_URL}/planos` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Planos", item: `${SITE_URL}/planos` },
        ],
      },
      buildFaqJsonLd(FAQ_PLANOS),
    ],
  },
  {
    path: "/guias",
    title: "Guias de correção monetária e juros | Honorífico",
    description:
      "Guias sobre taxa legal da Lei 14.905/2024, índice de correção em ação cível e termo inicial de correção e juros, com base legal e exemplos.",
    ogImage: OG_DEFAULT,
  },
  ...GUIAS.map((g) => ({
    path: g.path,
    title: g.title,
    description: g.description,
    ogImage: OG_DEFAULT,
    ogType: "article" as const,
    jsonLd: guiaJsonLd(g.path),
  })),
  {
    path: "/mapa-do-site",
    title: "Mapa do site | Honorífico",
    description:
      "Todas as páginas públicas do Honorífico reunidas: calculadoras, consulta processual, modelos de minutas, comparativo, planos e documentos legais.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/sobre",
    title: "Quem faz o Honorífico",
    description:
      "Conheça quem está por trás do Honorífico e como a plataforma trabalha: fonte rastreável, transparência quando não encontra decisão e conferência automática.",
    ogImage: OG_DEFAULT,
  },
  {
    path: "/termos",
    title: "Termos e condições de uso | Honorífico",
    description:
      "Condições de uso do Honorífico: contratação e planos, cotas de uso, responsabilidades das partes, propriedade intelectual e encerramento da conta.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/reembolso",
    title: "Política de reembolso | Honorífico",
    description:
      "Como pedir reembolso de uma assinatura do Honorífico: prazo de 30 dias, forma de solicitação, situações cobertas e prazo para devolução do valor pago.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  {
    path: "/privacidade",
    title: "Aviso de privacidade | Honorífico",
    description:
      "Como o Honorífico trata dados pessoais: base legal conforme a LGPD, finalidades de uso, compartilhamento com operadores, retenção e direitos do titular.",
    ogImage: OG_DEFAULT, // TODO: OG própria
  },
  ...RESCISAO_SITUACOES.map((s) => ({
    path: rescisaoPath(s.slug),
    title: `${s.seoTitle} | Honorífico`,
    description: s.seoDescription,
    ogImage: OG_DEFAULT,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Calculadoras", item: `${SITE_URL}/calculadoras` },
          {
            "@type": "ListItem",
            position: 3,
            name: "Calculadora de Rescisão Trabalhista",
            item: `${SITE_URL}/calculadoras/rescisao-trabalhista`,
          },
          { "@type": "ListItem", position: 4, name: s.title, item: `${SITE_URL}${rescisaoPath(s.slug)}` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: s.title,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}${rescisaoPath(s.slug)}`,
        description: s.description,
        inLanguage: "pt-BR",
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
      },
      buildFaqJsonLd(s.faq),
    ],
  })),
  ...CORRECAO_INDICES.map((i) => ({
    path: correcaoPath(i.slug),
    title: `${i.seoTitle} | Honorífico`,
    description: i.seoDescription,
    ogImage: OG_DEFAULT,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Calculadoras", item: `${SITE_URL}/calculadoras` },
          {
            "@type": "ListItem",
            position: 3,
            name: "Calculadora de Correção Monetária e Juros",
            item: `${SITE_URL}${CORRECAO_BASE_PATH}`,
          },
          { "@type": "ListItem", position: 4, name: i.title, item: `${SITE_URL}${correcaoPath(i.slug)}` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: i.title,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}${correcaoPath(i.slug)}`,
        description: i.description,
        inLanguage: "pt-BR",
        offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
      },
      buildFaqJsonLd(i.faq),
    ],
  })),
  ...JURISPRUDENCIA_TEMAS.map((t) => ({
    path: jurisTemaPath(t.slug),
    title: `${t.seoTitle} | Honorífico`,
    description: t.seoDescription,
    ogImage: `${SITE_URL}/og/jurisprudencia.jpg`,
    ogType: "article",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Jurisprudência", item: `${SITE_URL}/jurisprudencia` },
          { "@type": "ListItem", position: 3, name: t.title, item: `${SITE_URL}${jurisTemaPath(t.slug)}` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: t.title,
        description: t.description,
        inLanguage: "pt-BR",
        url: `${SITE_URL}${jurisTemaPath(t.slug)}`,
        mainEntityOfPage: `${SITE_URL}${jurisTemaPath(t.slug)}`,
        author: { "@type": "Organization", name: "Honorífico", url: SITE_URL },
        publisher: { "@type": "Organization", name: "Honorífico", url: SITE_URL },
        about: t.legislacao.map((l) => ({ "@type": "Legislation", name: l.norma, description: l.conteudo })),
        citation: t.decisoes.map((d) => ({
          "@type": "CreativeWork",
          name: `${d.tribunal}, ${d.tipo} ${d.numero}`,
          url: d.fonte,
          datePublished: d.data,
        })),
      },
      buildFaqJsonLd(t.faq),
    ],
  })),
];

export function getRouteMeta(path: string): RouteMeta | undefined {
  const normalized = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return ROUTE_META.find((m) => m.path === normalized);
}
