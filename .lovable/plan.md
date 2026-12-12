# Parecer técnico e fases do plano de 90 dias

Nada foi alterado. Este documento responde ao pedido de parecer e propõe a ordem de execução.

## O que conferi hoje no projeto e no site publicado

- Hospedagem: o site é estático, sem servidor próprio. Um endereço desconhecido responde 200 com o HTML da home (testado). A hospedagem do Lovable não permite definir status nem cabeçalhos por rota.
- HTML por rota: a compilação já gera um arquivo próprio para as 62 rotas registradas, com título, descrição, canonical, dados estruturados e texto.
- FAQPage: já está no HTML entregue em /calculadoras/rescisao-trabalhista/contrato-de-experiencia, nas outras quatro situações e nos guias (testado com identificação de Googlebot). O endereço /calculadoras/rescisao/contrato-de-experiencia não existe e devolve a home; se foi esse o testado, explica o diagnóstico. Lacunas reais: a página geral de rescisão e /legislacao não têm dados estruturados próprios.
- Legislação: só 10 dos 6.196 artigos têm HTML próprio. /legislacao/clt/479 entrega título e canonical da home a quem não executa JavaScript.
- Guias: 3 publicados. As duas URLs novas não existem no código.
- GA4: purchase pelo webhook do Asaas existe (1 compra registrada). calc_link_copied só existe na Correção Monetária. As UTMs ficam apenas na sessão do navegador, não na conta.
- Teste gratuito: nasce no cadastro, por gatilho do banco. 33 testes criados, todos expirados; 1 assinatura Asaas ativa.
- E-mail: nenhum domínio de envio configurado no projeto e nenhuma rotina automática. O Brevo está conectado à conta e foi usado manualmente.
- Search Console, 12/11 a 09/12: 3 cliques, 314 impressões (13 no período anterior), posição média 26,8. Quase tudo vem dos 3 guias.
- Incorporação: a resposta do site não traz bloqueio de iframe, então é tecnicamente possível.
- Domínio canônico: honorifico.com.br sem www (o www redireciona). Links de retorno devem usar essa forma.

## Parecer por item

### Pilar 1
- a) Guias: simples. Entram em guiasData, que já alimenta página, HTML estático e FAQ. Falta receber o texto aprovado. Esforço pequeno.
- b) FAQPage: já atendido nas páginas de situação. Resta cobrir a página geral de rescisão e a de legislação. Esforço pequeno.
- c) 404 real: não é possível na hospedagem atual. Hoje a defesa é noindex sem canonical, já validada. Três caminhos: migrar o projeto para TanStack Start dentro do Lovable (páginas montadas no servidor, status correto), colocar um Worker próprio na Cloudflare à frente do domínio (exige mover o DNS do Registro.br para a Cloudflare) ou hospedar fora. Recomendo não travar a Fase 1 nisso: para o Google, noindex resolve o efeito prático.
- d) GA4: viável. Gravar a origem do primeiro acesso na conta no cadastro, levar calc_link_copied às demais calculadoras, conferir se a compra enviada pelo servidor carrega a sessão (sem isso ela aparece sem origem). Robôs: o GA4 não filtra por país na coleta. Proposta: marcar a sessão como humana no primeiro gesto real (rolagem, toque, tecla), não carregar a medição em navegador automatizado e usar esse sinal nos relatórios.

### Pilar 2
- Arquitetura recomendada: HTML estático gerado na compilação, no modelo que já existe. 6.196 artigos mais as rotas atuais ficam muito abaixo do limite de publicação (50.000 arquivos, 3 GiB) e somam segundos de compilação. Páginas sob demanda no servidor só fazem sentido se a migração do item 1c for aprovada.
- Dados: as tabelas de lei são restritas e devem continuar assim. A compilação lê um retrato dos artigos gerado pelo mesmo processo determinístico do Planalto, guardado no projeto. Sem chave privilegiada, sem mudar permissões, sem depender de rede na compilação.
- Risco principal, de SEO e não técnico: texto de lei puro é conteúdo duplicado do Planalto e de portais grandes. Com a autoridade atual do domínio, o Google tende a rastrear e não indexar. A meta de 500 páginas indexadas depende de cada página ter algo próprio: decisões da nossa base que citam o artigo, artigos vizinhos, calculadora ligada por mapa curado (art. 479 da CLT, contrato de experiência). Não recomendo comentário gerado por IA sem revisão.
- Vigência: a regra do projeto é nunca certificar vigência. A página mostra a data da captura da compilação oficial e o link do Planalto, não um selo de "vigente".
- Cauda longa de calculadoras: uma página por situação funciona (já existem cinco). Uma por mês só onde o dado muda de verdade (índice do mês), para não virar página de entrada sem conteúdo.
- Sitemap: passa a ser gerado na compilação, com índice e arquivos por tipo (páginas, calculadoras, guias, uma por lei). Hoje é um arquivo mantido à mão, então a troca precisa de aprovação. llms-full.txt também gerado, com índice das leis e padrão de endereço, sem despejar os artigos.

### Pilar 3
- a) Gatilho do teste: viável, esforço médio. O cadastro deixa de criar o teste; a primeira ação de IA cria, de forma atômica, no servidor. O Asaas não é afetado. Exige ajustar junto a regra de plano no banco e na tela, que hoje são duas implementações.
- b) Incorporável: viável. Rota enxuta sem conta, noindex, com identificador do parceiro para medir. Franqueza: link dentro de iframe não transfere autoridade, e o Google recomenda nofollow em links de widget. O ganho é tráfego de referência e marca. Não dá para restringir por cabeçalho quais sites incorporam.
- c) Ponte para a IA: "Usar na petição" já existe na calculadora de experiência. Estender às demais e criar "Explicar este cálculo". Esforço pequeno.
- d) Cotas: uma tabela única no servidor. Mudar números é trivial; o trabalho está nos textos de planos e avisos.
- e) E-mails dias 1, 5 e 7: exige domínio de envio e agendamento diário. Não existe hoje.
- f) Posicionamento: mudança de texto em home, títulos, OG e llms. Diverge do guia de voz aprovado ("IA jurídica que cita a fonte"); precisa de decisão do Wagner.
- g) Parcerias: já existe a concessão por e-mail antes do cadastro. Falta validade e rótulo da instituição. Sem cupom.

## Fases

### Fase 1, semanas 1 e 2 (esforço pequeno a médio, risco baixo)
1. Publicar os dois guias, com sitemap, mapa do site e llms.
2. Dados estruturados na página geral de rescisão e em /legislacao.
3. Medição: origem gravada na conta, calc_link_copied nas demais calculadoras, sinal de sessão humana, conferência da compra.
4. Registro único de rotas públicas e sitemap gerado com índice (prepara a Fase 2).
5. Gatilho do teste no primeiro uso da IA (maior alavanca de conversão, independe de tráfego).

### Fase 2, semanas 2 a 6 (esforço grande, risco médio)
1. Retrato dos artigos e HTML estático da CLT e dos artigos mais buscados, com decisões relacionadas e mapa de calculadoras.
2. Medir indexação por quatro semanas no Search Console antes de liberar as demais leis.
3. Páginas de situação para outras calculadoras.
4. Ponte do cálculo para a IA em todas as calculadoras.

### Fase 3, semanas 5 a 10 (esforço médio)
1. E-mails do teste.
2. Calculadoras incorporáveis (Lei 14.905 e rescisão).
3. Concessão institucional com validade.
4. Cotas e posicionamento, se aprovados.
5. Decisão sobre 404 real, com base nos dados de indexação.

## Riscos
- Regressão nas calculadoras: baixo se as páginas novas reutilizarem os componentes atuais. Os 165 testes rodam a cada fase.
- Compilação: falha de geração já interrompe a publicação; o limite de rotas sobe de 5.000 para um teto explícito abaixo de 50.000.
- Mudança do teste: erro aqui dá IA grátis ou bloqueia pagante. Precisa de testes de sobreposição entre teste, mensal e anual.
- Migração para TanStack Start: toca rotas, entrada com conta e pré-render. É a mudança de maior risco e custo de créditos; por isso fica isolada.
- Meta de 600 sessões orgânicas em 90 dias: agressiva para um domínio com 3 cliques em 28 dias. A parte técnica não é o gargalo; autoridade e links são.

## Perguntas ao Wagner antes da Fase 1
1. Texto final dos dois guias: pode enviar? Já refletem a correção da multa do FGTS no término normal?
2. Teste: qual ação inicia o relógio (chat, análise, diagnóstico, petição; a busca de jurisprudência conta)? As 33 contas com teste expirado ganham um novo?
3. 404 real: aceita seguir com noindex agora e decidir a migração na Fase 3?
4. Sitemap: aprova trocar o arquivo manual por geração automática?
5. E-mails: enviar pelo envio do próprio Lovable em um subdomínio (fila, descadastro, novas entradas no Registro.br) ou pelo Brevo, que já envia como contato@honorifico.com.br?
6. Parcerias: quantas pessoas por instituição e por quanto tempo?
7. Posicionamento: a nova frase substitui a atual ou convive com ela?

## Detalhes técnicos
- Pré-render: plugin static-route-meta em vite.config.ts, alimentado por src/seo/routeMeta.ts e routeContent.ts. Fase 2 acrescenta um gerador de rotas de artigo a partir de um retrato JSON produzido por scripts/legislation.
- Legislação: legislacao_normas e legislacao_artigos seguem restritas ao service_role; a leitura pública continua pela função legislacao-publica. A coluna status_vigencia não vira selo público.
- Teste: handle_new_user deixa de inserir a linha trial; _shared/rate-limit.ts chama uma função SQL idempotente com unicidade por conta e ambiente; get_user_plan passa a ser a fonte do plano efetivo em useSubscription. trial_started continua atômico por profiles.trial_started_tracked_at.
- Medição: colunas de primeira origem em profiles; session_id no envio do asaas-webhook ao Measurement Protocol; evento de sessão humana em src/lib/track.ts.
- E-mails: tabela de envios por conta e etapa para garantir um e-mail por etapa, função agendada por pg_cron.
- Incorporável: rotas /embed/* sem AuthContext nem exportação, ref do parceiro nos eventos, canonical para a calculadora principal.
- Concessão institucional: validade e rótulo em pending_plan_grants; linhas em subscriptions com provider manual e access_expires_at.
