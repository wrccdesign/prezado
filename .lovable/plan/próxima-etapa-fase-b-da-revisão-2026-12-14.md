# Próxima etapa: Fase B da revisão

## Objetivo
Deixar o Honorífico mais leve no celular, sem redesenhar as páginas, alterar cálculos, preços, cotas ou regras dos e-mails.

O roadmap registra a Fase B como pendente: imagens adequadas ao dispositivo e carregamento separado por página. A entrada do app importa diretamente as páginas públicas e internas. A publicação mais recente foi informada pelo Wagner; a conferência dos fluxos publicados será o primeiro passo.

## Ordem de execução

### 1. Conferir a publicação
- Abrir no domínio oficial o cadastro e conferir que o consentimento de e-mails inicia desmarcado.
- Conferir uma página de artigo curto e outra elegível para indexação, comparando a informação para buscadores e o sitemap publicado.
- Testar as duas calculadoras incorporáveis em uma página de outra origem, incluindo a abertura do resultado no Honorífico.
- Consultar o histórico e o estado da rotina de e-mails, sem disparar mensagens, criar testes artificiais ou alterar consentimentos.
- Corrigir divergências confirmadas relacionadas à publicação antes de otimizar.

### 2. Medir antes de alterar
- Registrar tamanho dos arquivos carregados e comportamento inicial da home, das calculadoras, de um guia e de uma página de legislação.
- Usar condições comparáveis antes e depois; medições de laboratório não substituem dados de visitantes reais.

### 3. Otimizar imagens
- Servir tamanhos adequados para celular e computador, preservando fotos, recortes e proporções aprovados.
- Manter dimensões explícitas para evitar deslocamento do conteúdo.
- Priorizar somente a imagem inicial relevante; carregar posteriormente as imagens fora da primeira tela.
- Não gerar novas fotos nem mudar a identidade visual.

### 4. Separar o carregamento das páginas
- Carregar ferramentas internas e páginas secundárias apenas quando abertas.
- Evitar que dependências de exportação e telas administrativas aumentem desnecessariamente o carregamento público inicial.
- Preservar navegação, sessão, retorno após entrada na conta e HTML destinado aos buscadores.
- Exibir um estado de carregamento discreto quando necessário.

### 5. Validar e entregar
- Comparar as medições antes e depois, sem prometer uma pontuação fixa.
- Conferir navegação direta e interna, celular e computador, cadastro, calculadoras e páginas públicas.
- Rodar os testes relevantes e a validação das páginas para buscadores; corrigir os erros encontrados.
- Entregar a Fase B para publicação com resultados medidos e limitações explícitas.

## Acompanhamento paralelo
- Indexação: avaliações semanais durante quatro semanas após a publicação das páginas de legislação, antes de ampliar para outras leis.
- E-mails: acompanhar consentimentos, reservas de envio, entregas e cancelamentos reais. Não tratar os testes recebidos pelo Wagner como comprovação do ciclo automático completo.
- Fontes de decisões: manter sem associação aos artigos até validar tribunal, fonte oficial e citação explícita. A limpeza de links não substitui essa validação.
- Institucional: primeira concessão depende do nome da instituição e dos e-mails reais fornecidos pelo Wagner; não bloqueia a Fase B.

## Próxima etapa depois desta
Fase C da revisão: conferir ligações entre calculadoras, guias e IA, dados estruturados públicos, exclusão das páginas privadas dos buscadores e atribuição da visita até a assinatura. Primeiro verificar o que já está atendido para não repetir trabalho.

## Fora do escopo
- Redesenho da home e novas opções visuais.
- Mudanças de preços, cotas ou posicionamento.
- Ampliação automática das páginas de lei.
- Mudança de hospedagem, DNS ou implementação do HTTP 404 real.
- Disparos de teste ou concessões institucionais sem destinatários autorizados.

## Detalhes técnicos
- Aplicar divisão por rota em src/App.tsx com carregamento sob demanda e limites de carregamento adequados.
- Verificar dependências compartilhadas e importações que possam trazer telas ou bibliotecas pesadas para a entrada pública.
- Manter o registro público de rotas e a geração de HTML e sitemaps coerentes.
- Usar variantes de imagem e atributos de seleção por tamanho quando suportados, sem substituir os ativos aprovados.
- Não requer alteração de esquema ou de permissões do Lovable Cloud.

## Esforço e riscos
Esforço médio. Principal risco: regressão na navegação ou na entrada na conta ao separar carregamentos. Mitigação: alterações graduais, comparação antes/depois e verificação dos fluxos públicos e internos.
