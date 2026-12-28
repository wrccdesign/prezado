# Honorífico MCP: o assistente conectado responde tão bem quanto o site

## Objetivo
Quem conecta o Honorífico ao ChatGPT, Claude ou Gemini deve receber respostas com fonte tão boas quanto as do site, e também consultar lei, calcular e conferir minuta sem sair da conversa. Uma etapa por vez, só na prévia, com o seu ok entre cada uma.

## O que encontrei hoje
- O assistente conectado tem três ferramentas: buscar decisões, ver decisão e buscar súmulas.
- A busca do assistente usa só palavras exatas no acervo. A busca do site é mais completa: amplia os termos, busca por sentido e, para quem tem conta, consulta o CNJ ao vivo. Por isso o assistente hoje acha menos do que o site.
- Consulta à legislação, cálculos e conferência de minuta existem no site, mas não estão disponíveis para o assistente.
- Nada disso foi testado com um assistente real, e a versão no ar ainda é a antiga.

## Etapas

### Etapa 2: a mesma busca do site
- A busca de decisões do assistente passa a usar o mesmo mecanismo do site (termos ampliados, busca por sentido e CNJ ao vivo).
- Cada resultado informa de onde veio (acervo ou CNJ ao vivo), com link da fonte.
- Quando nada for encontrado, a resposta diz isso de forma explícita, para o assistente não preencher a lacuna.
- Quando houver filtro de tribunal, UF ou instância, a resposta avisa quais resultados não tiveram o filtro confirmado.
- Continua contando uma busca da cota mensal por chamada, sem cobrança em dobro.
- Conferência: comparar dez consultas reais entre site e assistente.

### Etapa 3: legislação
- Nova ferramenta para consultar artigo ou termo nas 12 normas já disponíveis (CF, CPC, CC, CLT, CDC, Estatuto da OAB, Inquilinato, CP, CPP e as três normas de 2026).
- Devolve o texto oficial, o link do Planalto e o aviso atual de que a cópia não certifica vigência.

### Etapa 4: cálculo
- Correção monetária e juros (inclusive Lei 14.905), com memória mês a mês e fonte do Banco Central.
- Contagem de prazo processual, com a memória das datas.
- Mesmos motores do site, sem regra nova. Custas ficam fora até a revisão jurídica do TJSP.

### Etapa 5: conferência de minuta
- O assistente envia o texto da minuta e recebe o mesmo resultado do Confira: localizado, atenção ou não localizado, com fonte e data.
- O texto da minuta não é guardado.
- Sem certificação: o resultado aponta o que conferir, não aprova a peça.

### Etapa 6: acabamento, publicação e teste real
- Instruções do servidor orientando o assistente: citar o link, nunca inventar número de processo, dizer quando não encontrou.
- Tela de autorização atualizada com tudo o que a conexão passa a permitir.
- Página pública com o passo a passo para conectar no Claude e no ChatGPT.
- Publicação, só com o seu ok, e teste com um assistente de verdade.

## Decisões que peço em cada etapa
- Etapa 3 e 4: legislação e cálculo ficam fora da cota mensal, como no site, ou contam?
- Etapa 5: a conferência pelo assistente fica aberta a toda conta ou só ao Profissional?

## Custo
- Etapa 2: cada busca do assistente passa a usar uma chamada leve de IA e uma de busca por sentido, como já ocorre no site para quem tem conta. As demais etapas não usam IA.

## Fora deste plano
- Histórico da conta (análises, petições e cálculos salvos) continua fora, conforme sua decisão.
- Geração de petição, diagnóstico e análise de documentos pelo assistente.
- Promessa de tamanho de acervo.

## Detalhes técnicos
- Etapa 2: `buscar_jurisprudencia` chama a função `search-jurisprudencia` com o token do chamador, que já debita `search`; remover `debitarBusca` dessa ferramenta e manter em `buscar_sumulas`. Mapear o retorno para campos enxutos (ementa limitada, `source_url`, origem). Sem leitura direta de `search_decisions_vector`.
- Etapa 3: `consultar_legislacao` chama `normative-search` (já exige conta); devolve `AVISO_NORMATIVO` e link via `linkPlanalto`.
- Etapa 4: `calcular_correcao` chama `calcular-atualizacao`; `contar_prazo` chama `calcular-prazo`. Ação `calculo` segue sem teto mensal e com trava de rajada.
- Etapa 5: reutilizar `src/lib/conferenciaProtocolo.ts` (extração e sinais puros) e as mesmas funções que a página `/conferir-protocolo` chama; limite de tamanho do texto; nenhuma gravação.
- Todas as ferramentas: `ctx.isAuthenticated()`, cliente com o token do chamador, sem chave de serviço no MCP, `inputSchema` fechado, anotações de leitura.
- Testes em `src/test/mcp-server.test.ts` por ferramenta (lista exata, débito único, bloqueio com cota esgotada, resposta vazia explícita). Extrair o manifesto após cada alteração.
- Página de conexão registrada em `ROUTE_META`, com conteúdo estático e entrada no mapa do site.
- O MCP só muda no ar com nova publicação.
