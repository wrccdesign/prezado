# Jurisprudência do TRF4 no Honorífico

## Objetivo e limites
Criar coleta mensal de acórdãos publicados no mês anterior e a página `/jurisprudencia/trf4`, seguindo a apresentação do STJ. Manter ementa e dispositivo literais, fonte oficial, revisão humana e proteção local de dados pessoais.

Trabalhar por etapas, com validação entre elas. Aprovar este plano autoriza começar pela Etapa 1, não publicar o site nem ligar a rotina mensal. Não alterar calculadoras, modelos, guias, autenticação, checkout ou a coleta do STJ. Integração com MCP e com a busca geral fica para uma etapa posterior, mediante pedido específico.

## O que foi conferido
- O arquivo enviado especifica os endereços POST, campos de período, paginação, intervalo mínimo de três segundos e interrupção diante de erro, captcha ou bloqueio.
- O formulário oficial respondeu e declara ISO-8859-1. Apresenta origem TRF4 com valor `1`, tipo Acórdão com valor `1` e os quatro campos de publicação indicados.
- Um único POST de teste, para novembro de 2026, respondeu sem login nem captcha, com `hdnPaginaAtual=1`, `hdnTotalPaginas=160` e `hdnTotalResultado=15926`. Esses números são do retorno do portal, não contagem de acórdãos importados ou validados. Ainda falta confirmar que cada resultado respeita o período e o tipo e que a segunda página mantém a pesquisa.
- O endereço `/robots.txt` respondeu 404. Isso não equivale a autorização para coleta ou redistribuição. A licença CC-BY do STJ não deve ser atribuída ao TRF4. Termos de uso e eventuais condições de reutilização ainda precisam ser verificados.
- O projeto tem coletor mensal do STJ, página pública, fila editorial e controle local de privacidade separados. A página individual do STJ usa `noindex, follow`; a fila só registra a avaliação e não altera conteúdo do produto.

## Etapa 1: validar a fonte, sem carga mensal
1. Verificar condições oficiais de acesso e reutilização. Não assumir licença, autorização irrestrita ou ausência permanente de captcha. Se houver restrição ou dúvida material não resolvida, apresentar o impedimento antes da coleta automática ou exibição pública.
2. Ler o formulário real, preservar campos ocultos necessários e cookies da sessão, usando somente os endereços oficiais previstos. Não guardar senhas nem usar login.
3. Testar primeira e segunda páginas de um período pequeno, com mínimo de três segundos entre requisições, User-Agent identificando Honorífico e contato oficial.
4. Confirmar filtro exclusivo de acórdãos do TRF4, datas efetivas de publicação, tamanho de página, total e ausência de repetição entre páginas. Distinguir publicação de disponibilização se o portal misturar as duas.
5. Identificar no HTML os campos exigidos, o bloco EMENTA, o bloco DECISÃO e o identificador real que compõe o link de inteiro teor. Verificar uma amostra de links oficiais.
6. Guardar amostras mínimas para testes locais, sem divulgar dados pessoais. Se aparecer erro, captcha ou bloqueio, encerrar e registrar, sem contornar nem insistir.

**Entrega:** amostra conferida, contrato de extração e eventuais bloqueios. Aguardar o ok antes da Etapa 2.

## Etapa 2: armazenamento e coleta retomável
- Criar estrutura própria `trf4_acordaos` com identificador oficial único, processo CNJ, classe, UF quando informada, órgão, relator, julgamento, publicação, ementa completa, dispositivo, link oficial e data da ingestão. Não inventar UF ou completar campos ausentes por IA.
- Guardar texto extraído do HTML sem resumo ou reescrita. Decodificar entidades e preservar quebras textuais significativas; retirar apenas marcação de apresentação. Comparar a extração com o texto da fonte.
- Manter períodos, páginas pendentes e logs em estruturas privadas próprias. Salvar página confirmada e seus registros de forma atômica para que uma retomada não salte decisões.
- Fazer importação idempotente por `id_jurisprudencia`, sem duplicatas. Mudança real na fonte deve ficar rastreável e reabrir revisão pertinente.
- Aplicar proteção local à ementa e ao dispositivo. Reter registros sensíveis ou duvidosos sem editar o original. Leitores públicos nunca devolvem esses registros, inclusive por identificador.
- Criar `ingest-trf4` autenticada para a rotina: no máximo dez páginas por chamada, ou menos se atingir o orçamento de tempo, com limite de resposta e timeout.
- Usar reserva atômica de trabalho e intervalo persistido de três segundos entre requisições ao tribunal, inclusive entre chamadas. Uma execução por vez; impedir concorrência e ciclos sobrepostos.
- Encerrar o ciclo diante de erro de rede, resposta inválida, mudança de HTML, captcha ou bloqueio. Guardar o último ponto confirmado e o motivo. Não rearmar automaticamente o ciclo interrompido; retomada somente após conferência.
- Prever disparo mensal em horário de Brasília para o mês anterior, sem histórico retroativo. Se a primeira carga fosse feita agora, o período seria novembro de 2026; quando executada, calcular o mês anterior real.
- Processar continuação apenas enquanto houver páginas pendentes. Usar despertar por fila e, se necessário, agendamento temporário autenticado, removido ao concluir ou interromper. Não instalar verificações permanentes de fila vazia.

**Entrega:** carga piloto, logs, repetição sem duplicatas e testes de interrupção. Aguardar o ok antes da Etapa 3. A rotina mensal permanece desligada.

## Etapa 3: revisão jurídica e página na prévia
### Revisão
- Acrescentar fila TRF4 em `/admin/revisao-juridica`, com os acessos de administrador e revisor já usados pelo projeto.
- Encaminhar somente referências explícitas a temas STJ/STF ou dispositivos usados pelo Honorífico, guardando o trecho que motivou a correspondência. Não tratar qualquer menção a STJ/STF como tema nem inferir alteração de lei.
- Reutilizar a lista de dispositivos monitorados como entrada da conferência, sem alterar regras do STJ. Registrar motivo, fonte, avaliador, data e conclusão.
- Aprovação só registra conclusão. Nenhuma calculadora, modelo ou guia muda automaticamente.

### Exibição
- Criar `/jurisprudencia/trf4` e detalhe por identificador, reutilizando o padrão visual existente do STJ, sem propor nova direção visual.
- Mostrar processo, classe, órgão, relator, `Julgamento` e `Publicação` em dd/mm/aaaa. Omitir datas vazias, sem substituí-las pela data de ingestão.
- Mostrar ementa literal completa no detalhe e dispositivo separado. Na lista, eventual corte é apenas visual e não altera o texto guardado.
- Usar o selo solicitado `Fonte: TRF4 – Jurisprudência pública`, sem selo de aprovação jurídica ou licença inventada. O separador faz parte apenas desse rótulo de fonte.
- Oferecer `Ver inteiro teor no TRF4` com o identificador oficial, sem baixar automaticamente o inteiro teor.
- Buscar por termo e processo com ou sem máscara, com paginação e total do conjunto correspondente. A consulta pública lê a base local; cada busca do visitante não consulta o tribunal.
- Manter tabelas fechadas a visitantes e uma função pública que devolve apenas os campos publicáveis.
- Registrar a página principal na descoberta pública compartilhada e no conteúdo estático. Detalhes e buscas parametrizadas ficam fora do sitemap; detalhes usam `noindex, follow`, como no STJ. Dados estruturados incluem processo, órgão, datas conhecidas e fonte, sem alegação de acervo completo.

**Entrega:** página e fila na prévia, conferidas em computador e celular. Aguardar autorização separada para publicar e ativar a rotina.

## Testes e critérios de aceite
- Extração ISO-8859-1 com acentos, entidades, quebras, campos ausentes e identificadores longos preservados como texto.
- Ementa e dispositivo iguais ao texto da fonte após a extração documentada, sem IA.
- Período mensal correto na virada de ano e em fevereiro; resultado fora do período interrompe a carga, não passa silenciosamente.
- Paginação sem repetição ou salto; total validado ao final e divergências explicitadas no log. Total do portal não é anunciado como volume disponível.
- Reexecução sem duplicatas, retomada após gravação parcial e reserva concorrente de trabalho.
- Intervalo mínimo respeitado entre chamadas; erro, captcha ou bloqueio interrompem o ciclo e não iniciam novas páginas.
- Correspondências explícitas entram na fila; números de tema sem STJ/STF identificado e menções genéricas não geram associações inventadas.
- Visitante e usuário comum não acessam tabelas privadas ou registros retidos. Revisão limitada aos papéis permitidos.
- Busca por termo e CNJ, filtros aplicados antes da paginação, links reais e omissão correta de campos vazios.
- Conferência visual desktop/mobile, teclado, ausência de rolagem lateral, metadados e conteúdo estático coerentes.
- Rodar testes novos e existentes, conferir a compilação e apresentar logs do piloto antes de cada avanço.

## Custos e limites
Coleta e busca propostas não usam IA paga nem fornecedor de scraping. Há consumo de Lovable Cloud por processamento, armazenamento e consultas. Medir páginas, bytes e duração do piloto antes de estimar custo mensal; não extrapolar a partir do STJ nem prometer valor fixo.

O POST inicial não comprova estabilidade, licença de reutilização, completude ou permanência do link. A validação da Etapa 1 é obrigatória antes de uma carga mensal. Nenhuma publicação ou ativação ocorrerá nesta aprovação inicial.
