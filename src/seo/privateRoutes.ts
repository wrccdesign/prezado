/**
 * Telas de conta e de trabalho: abrem para quem tem o endereço, mas ficam fora
 * dos buscadores. Não entram em ROUTE_META, no sitemap nem no índice llms.
 */
export const PRIVATE_ROUTES = [
  { path: "/auth", title: "Entrar ou cadastrar" },
  { path: "/reset-password", title: "Redefinir senha" },
  { path: "/inicio", title: "Início" },
  { path: "/analise", title: "Análise de documentos" },
  { path: "/peticao", title: "Petição" },
  { path: "/historico", title: "Histórico" },
  { path: "/conta", title: "Minha conta" },
  { path: "/painel-advogado", title: "Painel do advogado" },
  { path: "/resumo-cliente", title: "Resumo para o cliente" },
  { path: "/conferir-protocolo", title: "Confira antes de protocolar" },
  { path: "/admin/ingestao", title: "Administração" },
  { path: "/admin/coleta", title: "Administração" },
  { path: "/admin/revisao-juridica", title: "Revisão jurídica" },
  { path: "/admin/depoimentos", title: "Depoimentos" },
] as const;

export const isPrivateRoute = (path: string) => PRIVATE_ROUTES.some((r) => r.path === path.replace(/\/+$/, ""));
