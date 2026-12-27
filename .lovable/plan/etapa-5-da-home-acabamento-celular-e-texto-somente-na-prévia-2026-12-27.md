# Etapa 5 da Home: acabamento, celular e texto (somente na prévia)

Nada será publicado. Rotas, calculadoras, autenticação, banco de dados e checkout do Asaas ficam intocados.

## 1. Três microajustes no computador

1. Planos: o botão "Assinar Profissional" passa a ter fundo preenchido em azul-marinho (#0B1628) com texto creme. "Criar conta grátis" e "Assinar Escritório" continuam vazados. Escolhi o azul-marinho porque o cartão do Profissional já tem a borda dourada; assim o dourado segue sendo um só destaque por tela. Se preferir o botão dourado, é só dizer na aprovação.
2. Bloco "Redigir": o texto passa a ser "Organize fatos e pedidos em uma petição para revisar antes de usar." O mesmo trecho será alinhado no texto que os buscadores leem, se aparecer lá.
3. Palco escuro do topo: o cartão do TJPR hoje estica a ementa para ocupar a altura do cartão vizinho, o que cria o vazio no meio. Vou distribuir o conteúdo (ementa um pouco mais completa, com o mesmo texto real do precedente, e rodapé de relatoria e link encostado na base sem espaço sobrando), para as duas colunas terminarem equilibradas.

## 2. Revisão no celular, em 390 px de largura

Conferência na prévia em funcionamento, com medição real:

- Memória de cálculo do palco do topo: sem rolagem lateral e sem texto cortado.
- Tabela "Sem fonte verificável" e "No Honorífico": sem rolagem lateral e sem texto cortado.
- Tabela de memória de cálculo da seção e a memória da calculadora: hoje a tabela da seção tem seis colunas dentro de uma área que rola de lado. No celular, ela passará a caber na tela (colunas essenciais visíveis e as demais reorganizadas na própria linha), sem perder nenhum valor.
- Fotos da equipe e os três cartões de planos: conferir espaçamento e alinhamento, corrigindo o que estiver apertado ou desigual.

## 3. Pente-fino obrigatório

- Travessões: a busca no código da Home, de suas seções e do rodapé não encontrou nenhum. Repito a busca no texto renderizado da página, no computador e no celular.
- Setas em botões e links: busca no texto renderizado e nos ícones dentro de botões e links. Os controles anterior e próximo dos depoimentos são navegação do carrossel, não botões de ação; relato o que encontrar.
- Links: abrir cada link da Home e confirmar que chega a uma tela real. No código, todos os destinos já existem como rotas (conferência, calculadoras e suas páginas, consulta, petição, planos, sobre, criar conta, resumo para o cliente). Petição e resumo exigem conta e levam à tela de entrada, como esperado.
- Preços: hoje a faixa do topo e a seção de planos leem a mesma lista (R$ 0, R$ 49 e R$ 149; anual R$ 409 e R$ 1.249), e a página de planos mostra os mesmos valores. Confirmo isso na tela, comparando os três lugares.

## 4. Entrega

- Rodar os testes existentes e conferir que a página monta sem erros.
- Capturas do computador e do celular (390 px) dos pontos ajustados.
- Resumo curto da conferência final, item por item, com o que foi corrigido e o que apenas foi conferido.
- A prévia fica pronta para você publicar. Eu não publico.

## Detalhes técnicos

- `src/pages/LandingPage.tsx`: botão do plano com `highlight` recebe `bg-navy text-cream hover:bg-navy-medium`; os demais mantêm `variant="outline"`. Tabela `#memoria` ajustada para 390 px.
- `src/components/landing/HomeActions.tsx`: texto do bloco "Redigir".
- `src/components/landing/HomeProofStage.tsx`: espaçamento interno do cartão "Fonte localizada".
- `src/seo/routeContent.ts`: apenas se o trecho alterado existir no conteúdo estático.
- Verificação com Playwright em 1440x900 e 390x844: `scrollWidth` do documento e de cada tabela, texto renderizado sem "—" e sem setas, clique em cada link, comparação dos preços entre topo, seção de planos e `/planos`.
- `bun run test -- --maxWorkers=2` e leitura do registro de build.
