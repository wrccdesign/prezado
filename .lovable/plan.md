# Realinhar a seção de planos da página inicial

## Leitura de direção de arte

O que está errado hoje, olhando a tela enviada:

- O selo "Recomendado para advogados autônomos" está solto no canto superior direito e encosta no nome "Profissional". Ele flutua por cima do conteúdo em vez de fazer parte da coluna, por isso parece um erro de posição.
- O selo é dourado e o botão "Assinar" também. São dois destaques dourados no mesmo bloco, o que enfraquece o botão e contraria a regra da marca de um único dourado por tela.
- Os tiques dourados sobre o fundo creme têm contraste baixo (cerca de 2:1). Quase somem na coluna Profissional.
- As três colunas não fecham na mesma linha: os botões ficam em alturas diferentes e a coluna Gratuito tem um vazio grande entre o preço e a lista.
- A linha do preço anual quebra de forma diferente em cada coluna, com parênteses longos, e o texto de apoio em creme a 50% fica fraco para leitura corrida.

O que a referência enviada ensina e vale trazer: o selo dentro do fluxo da coluna, acima do nome do plano; uma linha fina separando cabeçalho e lista; botões alinhados no rodapé de todas as colunas; a coluna recomendada destacada por inversão de fundo.

O que a referência tem e não entra, por conflitar com a identidade do Honorífico: degradês, coluna ampliada, sombras fortes, animações de entrada, números animados e cantos muito arredondados.

## Como vai ficar

```text
+---------------------+---------------------------+---------------------+
|                     | [Recomendado para         |                     |
|                     |  advogados autônomos]     |                     |
| Gratuito            | Profissional              | Escritório          |
| Para conhecer...    | Para advogados autônomos  | Para escritórios... |
|                     |                           |                     |
| R$ 0 /mês           | R$ 49 /mês                | R$ 149 /mês         |
| Sem cartão          | ou R$ 409 por ano         | ou R$ 1.249 por ano |
|                     | R$ 34,08 por mês, 30% a   | R$ 104,08 por mês,  |
|                     | menos                     | 30% a menos         |
| ------------------- | ------------------------- | ------------------- |
| v Calculadoras...   | v Calculadoras...         | v Calculadoras...   |
| v 20 consultas...   | v 400 consultas...        | v 1500 consultas... |
| ...                 | ...                       | ...                 |
| Petições não estão  |                           |                     |
| incluídas.          |                           |                     |
|                     |                           |                     |
| [ Começar grátis ]  | [       Assinar        ]  | [Assinar Escritório]|
+---------------------+---------------------------+---------------------+
   fundo navy médio        fundo creme (destaque)      fundo navy médio
```

## Mudanças

1. Selo de recomendação
   - Duas posições possíveis, mostradas nas prévias em imagem: opção A, selo acima do nome "Profissional", alinhado à esquerda com o texto; opção B, faixa ocupando o topo inteiro da coluna. A escolhida na pergunta é a que será aplicada.
   - Nas duas, deixa de ser dourado: fundo navy com texto creme. O único dourado do bloco fica sendo o botão "Assinar".
   - As outras duas colunas reservam a mesma altura no topo, para os três nomes de plano ficarem na mesma linha no computador. No celular, esse espaço vazio some.

2. Alinhamento das colunas
   - Nome, descrição, preço, nota anual, linha divisória, lista e botão passam a ocupar as mesmas faixas nas três colunas.
   - Botões sempre colados ao rodapé, na mesma linha.
   - Uma linha fina separa o cabeçalho de preço da lista de recursos.

3. Texto e contraste
   - Tiques da coluna creme passam para navy; nas colunas escuras ficam em creme, sem dourado.
   - Descrição dos planos e itens da lista sobem para creme a 72% nas colunas escuras e navy a 80% na creme. Creme a 50% fica só nas notas pequenas.
   - Nota do preço anual dividida em duas linhas curtas, sem parênteses, com os mesmos valores de hoje.
   - Preço com algarismos alinhados, como já é regra nas tabelas.

4. Página Planos
   - Lá o mesmo selo fica espremido ao lado do nome do plano. Recebe a mesma posição, acima do nome, para as duas páginas ficarem coerentes. Nada mais muda nessa página.

5. Texto novo
   - A coluna Gratuito ganha a nota "Sem cartão" abaixo do preço, para preencher a faixa onde os outros planos mostram o valor anual. É o único texto novo; se preferir, a faixa fica vazia.

## O que não muda

Preços, limites, textos dos recursos, nomes dos botões, links e a ordem das seções. Nenhuma regra de assinatura ou de cobrança é tocada.

## Conferência

Abrir a página inicial e a página Planos no computador, no tablet e no celular e verificar: selo sem encostar em nada, nomes e botões na mesma linha, texto legível nas três colunas e nenhuma rolagem lateral.

## Detalhes técnicos

- `src/pages/LandingPage.tsx`, bloco `#planos`: cada célula vira `flex flex-col`; selo em fluxo com `lg:min-h` reservado nas células sem selo; `mt-auto` no botão; `border-t` entre preço e lista; classes de cor por `p.highlight`.
- A nota anual sai de uma string única em `plans` para dois campos curtos, mantendo os valores atuais.
- `src/pages/Planos.tsx`, linha do selo `plan.popular`: mover para cima do `h2`, sem mexer no rótulo "Seu plano" ou no teste grátis.
- Sem novas dependências; nada de `motion`, `number-flow` ou componentes da referência.
- Tokens existentes apenas: `navy`, `navy-medium`, `cream`, `gold`, `cream-dark`.

## Ideia opcional

Seletor mensal/anual na página inicial, como na referência e como já existe na página Planos. Fica fora deste ajuste, a menos que você queira.
