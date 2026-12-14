# Plano de correções da revisão de 13/12/2026

Base conferida: main no commit 96d1343, o mesmo que está no ar. Nada foi alterado. Esforço: P até 1 hora, M meio dia, G um dia ou mais.

## Parecer por item

| # | Confirma? | Causa no código | Correção | Esf. | Risco | Verificação |
|---|---|---|---|---|---|---|
| 1 Cadastro | Sim | `src/pages/Auth.tsx:39` usa `useState(false)` e nunca lê `mode` | Iniciar em cadastro quando `mode=signup`; apontar todos os botões "Criar conta grátis" para `/auth?mode=signup` | P | Baixo | Teste de componente e navegador nos 2 tamanhos |
| 2 Links internos | Sim | Só `CorrecaoMonetariaLanding` e `CorrecaoIndiceLanding` importam `GUIAS`; a home não cita `/guias` | Novo `src/seo/linksInternos.ts` (calculadora, guias, pergunta para a IA, exemplo pré-preenchido); bloco "Guias sobre este cálculo" em `CalculatorLanding` e após o resultado; guia abre a calculadora com o exemplo; faixa de guias na home; mesmo mapa no HTML estático | M | Baixo, fórmulas intactas | Teste do mapa (toda calculadora tem guia ou fica declarada sem), `check:seo` |
| 3 Article nos guias | Sim | `src/seo/guias.ts:10-33` emite só BreadcrumbList e FAQPage; `ogImage` cai em `/og/home.jpg` | Article com datas reais guardadas em `guiasData.ts`, autor e editora; linha "Revisado por"; uma imagem 1200x630 por guia | M | Ver pergunta 1 | `check-jsonld`, validador de dados estruturados |
| 4 Imagens | Sim | Três PNG de 1344x756 (1.374, 1.001 e 979 KB) em `LandingPage.tsx:11-13`, reusados em "Áreas de prática" a 600 px; sem `srcset`; o armazenamento não redimensiona (testei `?width=`, veio o mesmo arquivo) | Gerar WebP em 480, 800 e 1200 px com JPEG de reserva, componente único de imagem com `srcset`, `sizes`, dimensões e `lazy`; `alt` nas áreas de prática; logo em SVG ou WebP 2x | M | Médio, visual | Peso da home antes e depois, Lighthouse, capturas |
| 5 JavaScript | Sim: 3.017 KB, 866 KB gzip, arquivo único | `src/App.tsx:8-55` importa todas as páginas de forma estática; `vite.config.ts` sem divisão | `React.lazy` por rota; `docx`, `jspdf`, `qrcode` e leitor de PDF carregados só no clique | G | Médio: telas em branco se faltar `Suspense`; exportações | Tamanho por rota no build, teste de exportação PDF e Word, navegação completa |
| 6 Hero | Sim | `LandingPage.tsx:125-131` envia só para jurisprudência; "Teste com um caso seu" está na linha 238; título na 434 | Campo com abas Perguntar, Buscar decisão e Calcular; subir o bloco; imagem real do produto; novo título dos planos | G | Médio, conversão | Opções em imagem antes de construir; navegador; evento por aba |
| 7 ",u00a0" | Sim | `LandingPage.tsx:392-393`: o escape não sobrevive ao CSS gerado | Trocar por vírgula e espaço normais no texto | P | Nenhum | Captura no desktop |
| 8 "Seu plano" | Sim | `Planos.tsx:404`: visitante tem `planId` "free", então `isCurrent` vale | Exigir `user` no rótulo | P | Nenhum | Teste deslogado e logado |
| 9 "Mais escolhido" | Sim | `LandingPage.tsx:450`, `Planos.tsx:416` | Trocar por "Recomendado para advogados autônomos" | P | Nenhum | Busca no código sem ocorrências |
| 10 Palavras-chave | Sim | `CalculatorLanding.tsx:167` | Remover a linha; no celular, formulário antes de "Resposta direta" | P | Baixo | Captura 390 px |
| 11 Canônicos | Sim | `/ia-juridica` (`App.tsx:145`) e páginas privadas não têm HTML próprio e recebem o da home | `/ia-juridica` com HTML próprio apontando o canônico para `/chatgpt-juridico` e redirecionando no navegador; páginas privadas com HTML `noindex, follow` e descrição própria, fora do sitemap | M | Baixo | `curl` como Googlebot em cada rota |
| 12 Marca | Parcial | Caixa alta com espaçamento só em `Auth.tsx:174`, `AnalysisResult.tsx:282` e `UsageSummary.tsx:43`; Title Case em cerca de 55 pontos | Normalizar para sentence case, inclusive títulos de página e HTML estático | M | Baixo; títulos mudam no Google | Teste que falha se `uppercase` ou `tracking-` voltar |
| 13a | Sim | `HeroConsole.tsx:19` | Rótulo e destino da correção monetária | P | Nenhum | Teste |
| 13b | Sim | `Planos.tsx:522` troca 0 por vazio | "Não incluso" | P | Nenhum | Teste |
| 13c | Sim, no ar só Organization e WebSite | Rotas de minutas em `routeMeta.ts:217+` sem `jsonLd` | Dados compartilhados entre página e HTML estático | M | Baixo | `check-jsonld` |
| 13d Robôs | Parcial | `index.html:44` só barra `webdriver`; o evento `sessao_humana` já existe (`track.ts:116`) | Não dá para filtrar por país na coleta. Só iniciar a medição após o primeiro gesto real, ou manter e usar público "sessão humana" no GA4 | P | Perde visitas sem gesto | Comparar 7 dias |
| 13e Ativação | Falta construir | Existe só `TrialBanner` e os e-mails dos dias 1, 5 e 7 (desligados) | Painel do teste, tela de fim, `trial_feedback`, eventos, e-mails D0, D2, D5, D6 desligados | G | Médio: cobrança e textos | Testes de regra, navegador |
| 13f Loops | Parcial | QR abre a calculadora com `utm_source=memoria` (`exportDocument.ts:56`); link copiado com UTM só na correção | UTM `pdf_qr` e botão; UTM nas demais; guia da Taxa Legal pela série 29543; indicação | G | Indicação mexe em cobrança | Testes, navegador |
| 13g UTM | Parcial | Primeira origem gravada no cadastro (`AuthContext.tsx:44`); compra leva só identificadores do GA4 | Copiar a origem para a assinatura e para o evento de compra | P | Baixo | Teste ponta a ponta com conta de teste |
| 14 FGTS | Discordo | Ver abaixo | Nenhuma, pendente do Dr. Antônio | | | |
