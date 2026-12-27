# Custas judiciais além do TJSP: arquitetura unificada

Etapa 1 de planejamento. Nada é editado nem publicado até o seu ok. Nenhuma alíquota, faixa ou unidade fiscal de TJRS, TJPR, TJMG e TJRJ entra neste plano: os valores chegam depois, pela revisão jurídica.

## 1. Como a calculadora do TJSP está hoje

| Parte | Onde | Situação |
|---|---|---|
| Regras | tabela `custas_regras` (7 linhas, só TJSP) | percentual ou valor fixo, piso e teto em UFESP, vigência por data, guia, código de receita, link de emissão, fonte normativa |
| Unidade fiscal | tabela `unidades_fiscais` (UFESP 2015 a 2027) | uma linha por exercício |
| Motor | `supabase/functions/_shared/custas-engine.ts` | puro e testável; escolhe a regra pela data do ato e a UFESP pelo primeiro dia do mês do recolhimento |
| Função | `supabase/functions/calcular-custas/index.ts` | lê as duas tabelas, assume TJSP quando o tribunal não vem, conta como cálculo gratuito |
| Tela | `src/components/calculators/CustasCalc.tsx` (704 linhas) | três passos: ato, dados, resultado; exporta PDF e Word |
| Página | `src/pages/calculators/CustasTjspLanding.tsx` | texto, perguntas frequentes e SEO escritos à mão |
| Busca | `routeMeta.ts`, `routeContent.ts`, `lastmod.ts`, rodapé, grade de calculadoras | uma entrada fixa para `/calculadoras/custas-tjsp` |
| Testes | `src/test/custas.test.ts`, `_shared/custas-engine.test.ts` | cobrem as regras do TJSP |

As duas tabelas só são lidas pelo servidor, e isso continua.

O motor já lê alíquota, piso e teto do banco, mas cinco coisas ainda estão presas ao TJSP dentro do código:

1. Textos de isenção citando a Lei estadual 11.608/2003.
2. Avisos sobre DARE, FEDTJ e GRD e o vencimento da guia em 5 dias.
3. Acréscimo de litisconsórcio de 10 unidades por grupo de 10 autores.
4. Critério da unidade fiscal (primeiro dia do mês do recolhimento).
5. Resultado com um único valor, sem componentes, e lista de atos fixa na tela.

Também não existe hoje, em lugar nenhum, a data da última conferência nem o link para a tabela oficial do tribunal.

## 2. Arquitetura proposta

Duas fontes, cada uma com um papel:

- Banco: tudo o que altera o valor calculado.
- Registro em código (`src/seo/custasTribunais.ts`): tudo o que é exibido e lido por buscadores (lei, link oficial, data de conferência, textos). Fica em código porque as páginas estáticas para buscadores são geradas sem acesso ao banco.

### 2.1 Banco

Nova tabela `custas_tribunais`, uma linha por tribunal:

| Coluna | Uso |
|---|---|
| `tribunal` (chave), `uf` | TJSP, TJRS, ... |
| `status` | `rascunho`, `em_revisao`, `publicado`. A função só calcula para `publicado` |
| `unidade_fiscal_codigo` | UFESP, ou vazio quando a tabela é em reais |
| `criterio_unidade_fiscal` | `primeiro_dia_mes_recolhimento`, `data_ato` ou `exercicio_ato` |
| `isencoes` (jsonb) | hipóteses e fundamento de cada uma |
| `litisconsorcio` (jsonb, opcional) | tamanho do grupo e acréscimo |
| `avisos` (jsonb) | outras guias e regra de emissão |

Tabela `custas_regras` (existente) ganha colunas, todas com padrão que mantém o TJSP igual:

| Coluna nova | Uso |
|---|---|
| `componente` | `custas`, `taxa_judiciaria`, `distribuicao`, `fundo`, ... Padrão `taxa_judiciaria` |
| `componente_rotulo` | nome exibido no detalhamento |
| `modelo` | `percentual`, `fixo` ou `faixas` |
| `base_componentes` | para fundo calculado sobre outros componentes |
| `ordem` | posição no detalhamento |

Um ato passa a poder ter várias regras vigentes, uma por componente. A base de cálculo ganha a opção `componentes`. Piso e teto aceitam a unidade `BRL` (valor em reais, sem consulta à unidade fiscal).

Nova tabela `custas_faixas`, para o modelo escalonado:

| Coluna | Uso |
|---|---|
| `regra_id` | regra do modelo `faixas` |
| `ordem`, `limite_inferior`, `limite_superior` | faixa do valor da causa; último limite vazio |
| `unidade_limite` | reais ou unidade fiscal |
| `valor_qtd` | valor da faixa |
| `aliquota_excedente` (opcional) | percentual sobre o que passar do limite inferior |

`unidades_fiscais` não muda de formato; recebe as unidades dos outros estados quando forem conferidas.

As três tabelas ficam restritas ao servidor, como as atuais.

### 2.2 Motor

`_shared/custas-engine.ts` continua puro e passa a:

- receber a configuração do tribunal junto com regras, faixas e unidades;
- calcular cada componente vigente pelo seu modelo (percentual, fixo, faixas, sobre componentes);
- devolver `componentes[]` (rótulo, valor, fundamento, guia) e o total;
- manter a memória de cálculo linha a linha, agora agrupada por componente;
- ler isenções, litisconsórcio, avisos e critério da unidade fiscal da configuração.

Os campos atuais do resultado permanecem, para a tela, as exportações e os links já compartilhados continuarem funcionando.

### 2.3 Função

`calcular-custas` carrega o tribunal, recusa quem não estiver `publicado`, carrega faixas e chama o motor. O TJSP continua sendo o padrão quando o tribunal não é informado.

### 2.4 Registro e tela

`src/seo/custasTribunais.ts`, uma entrada por tribunal:

- sigla, UF, rota, `publicado`;
- lei estadual, nome da unidade fiscal, link da tabela oficial, link de emissão, data da última conferência;
- atos disponíveis com rótulo e campo de valor;
- título, descrição, texto explicativo, perguntas frequentes.

`CustasCalc.tsx` recebe o tribunal e lê atos e rótulos do registro. O resultado ganha:

- tabela de componentes com total;
- bloco "Base legal oficial": lei, unidade fiscal aplicada, data da última conferência e link para a tabela do tribunal.

PDF e Word recebem os mesmos dois blocos.

## 3. Rotas

| Rota | Estado |
|---|---|
| `/calculadoras/custas-tjsp` | mantida, mesmo endereço |
| `/calculadoras/custas-tjrs` | criada só quando publicada |
| `/calculadoras/custas-tjpr` | idem |
| `/calculadoras/custas-tjmg` | idem |
| `/calculadoras/custas-tjrj` | idem |

- Uma página só, `src/pages/calculators/CustasTribunalLanding.tsx`, substitui `CustasTjspLanding.tsx`. As rotas saem do registro; sigla desconhecida ou não publicada mostra a página de não encontrado.
- Seletor de tribunal no topo da calculadora: lista só os publicados e navega para a rota dedicada.
- `routeMeta.ts`, `routeContent.ts`, mapa do site, índices para IA, rodapé e grade de calculadoras passam a ler o registro. Tribunal não publicado não aparece em nenhum deles.
- Cada página leva dados estruturados de navegação e de perguntas frequentes, e o estado no título e na descrição.
- A versão para incorporar em sites parceiros continua só com TJSP nesta fase.

## 4. Ondas

Onda 0, base (única que executo após o seu ok): tabelas, motor, função, registro, página única e seletor, com TJSP idêntico ao de hoje. Nenhum estado novo visível.

Ondas 1 a 4, um tribunal por vez, nesta ordem: TJRS, TJPR, TJMG, TJRJ. Em cada uma:

1. Você envia a tabela oficial e a lei.
2. Cadastro como `rascunho`, visível só na prévia para administrador.
3. Revisão jurídica, com casos de teste conferidos contra o simulador ou a tabela do tribunal.
4. Com a sua aprovação, `publicado` no banco e no registro.

O modelo de cada tribunal (percentual ou faixas, por ato) é definido na revisão. A estrutura aceita os dois no mesmo tribunal, então nada do plano depende de eu presumir qual é.

## 5. Conferência da Onda 0

- Testes atuais do TJSP passam sem alteração de valores esperados.
- Testes novos do motor com regras fictícias marcadas como teste: faixas, componentes somados, fundo sobre componentes, piso e teto em reais, tribunal não publicado recusado.
- Comparação do resultado do TJSP antes e depois para os cinco atos, na prévia.
- Página do TJSP no computador e no celular; texto estático conferido.
- Teste garantindo que tribunal não publicado fica fora das rotas e do mapa do site.

## 6. Preciso de você na execução

- Data e responsável pela última conferência das regras do TJSP, para exibir no bloco de base legal. Sem isso, o bloco do TJSP mostra a fonte normativa e omite a data.
- Link da tabela oficial de custas do TJSP que você quer exibir.

## Detalhes técnicos

- Migração única: cria `custas_tribunais` e `custas_faixas`, adiciona colunas a `custas_regras`, insere a linha TJSP com o conteúdo hoje fixo no motor. Sem políticas de leitura para visitantes.
- Seleção de regra: por tribunal, ato, componente e data do ato; a mais recente vigente de cada componente.
- Faixas: escolhida a faixa que contém a base; limites convertidos pela unidade fiscal quando `unidade_limite` não for reais.
- Compatibilidade: `valor_devido`, `memoria`, `regra_aplicada` e `unidade_fiscal` continuam no resultado; `regra_aplicada` espelha o componente principal.
- `/calculadoras/custas-tjsp` mantém título, descrição, H1 e data de modificação.
- Arquivos: `custas-engine.ts`, `custas-engine.test.ts`, `calcular-custas/index.ts`, `src/test/custas.test.ts`, `CustasCalc.tsx`, `CustasTribunalLanding.tsx` (novo), `custasTribunais.ts` (novo), `App.tsx`, `routeMeta.ts`, `routeContent.ts`, `lastmod.ts`, `Calculators.tsx`, `AppFooter.tsx`.
- Sem mudança em autenticação, cotas, checkout ou nas demais calculadoras.

## Ideias opcionais

- Página índice `/calculadoras/custas` com a lista de tribunais.
- Histórico de conferências por tribunal no banco.
- Custas na versão para sites parceiros dos novos tribunais.
