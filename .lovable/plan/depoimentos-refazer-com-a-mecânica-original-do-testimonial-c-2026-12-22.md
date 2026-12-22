# Depoimentos: refazer com a mecânica original do Testimonial Coverflow

## O que você vai ver

Um palco com profundidade real. O relato central fica de frente, nítido e em tamanho cheio. Os vizinhos ficam girados para dentro, menores, mais apagados e levemente desfocados, e esse efeito cresce quanto mais longe do centro. Ao arrastar, os cartões seguem o dedo ou o mouse; ao soltar, o impulso leva ao relato mais próximo com uma desaceleração suave, sem salto.

## O que eu errei na versão atual (conferido no código)

- A posição só muda de um relato inteiro para outro, com uma transição fixa de 250 ms. Não existe posição intermediária contínua, por isso não há sensação de palco.
- Giro lateral de 12 graus (o original usa 38), sem recuo em profundidade e sem desfoque.
- Só o vizinho imediato aparece; os demais somem.
- Soltar o arraste não considera a velocidade: não há impulso.
- Aspas, texto e foto se movem juntos, sem camadas.
- No celular o giro foi desligado e os vizinhos ficam fora da tela.

## O que será feito

1. Palco 3D
   - Perspectiva no palco e cada cartão posicionado por uma única posição contínua (ex.: 1,37 entre o 2º e o 3º relato).
   - Por distância do centro: giro lateral até 38 graus, tamanho reduzindo 12% por passo, recuo em profundidade, opacidade caindo e desfoque crescendo, como no original.
2. Arraste com impulso
   - Eventos de ponteiro (mouse, toque, caneta), cartões presos ao dedo, velocidade medida durante o movimento.
   - Ao soltar: impulso proporcional à velocidade e encaixe no relato mais próximo, com mola suave. Resistência elástica nas duas pontas.
   - Arraste vertical continua rolando a página normalmente.
3. Controles
   - Setas de anterior e próximo, redondas, com resposta ao toque.
   - Pontos com o indicador que estica no relato ativo, mais a barra de progresso contínua do original.
   - Teclado: setas esquerda e direita, Home e End. Leitor de tela anuncia o relato atual.
4. Parallax em camadas
   - Aspas, texto e bloco da foto com nome deslizam em velocidades diferentes enquanto o cartão atravessa o palco.
5. Fluidez
   - Só `transform`, `opacity` e `filter` nos cartões. Nenhuma animação de largura, altura ou posição.
   - Altura do palco fixada pelo relato mais alto, medida uma vez, para a página não pular ao trocar.
   - A barra de progresso passa a crescer por escala, não por largura.
6. Celular
   - Cartão central com largura quase total e texto em tamanho de leitura.
   - Vizinhos aparecem só como uma fresta nas bordas, com o mesmo giro e desfoque.
   - Deslizar com o dedo troca de relato; deslizar na vertical rola a página.
7. Movimento reduzido e ritmo
   - Com a preferência de movimento reduzido: sem giro, sem desfoque, sem parallax, troca direta.
   - Sem troca automática.

## Branding do Honorífico (só cor, tipografia e borda)

- Fundo creme, cartão branco com borda cream-dark, raio de 8 px.
- Texto do relato em Source Serif, nome em serif 500, função e empresa em Source Sans.
- Aspas em navy suave; dourado apenas no indicador ativo e na barra de progresso.
- Fica de fora do original: brilho azul de fundo, degradê, sombra colorida e peso 700.
- As setas entram como exceção pedida por você à regra de não usar seta em botão, restrita a este carrossel.

## Conteúdo

- Site publicado: nada muda. A seção só aparece com relatos reais, autorizados e com a seção ligada no admin.
- Prévia: enquanto não houver relato real, o carrossel mostra quatro cartões neutros, sem nome, cargo, empresa, número ou foto, com o texto "Espaço reservado para um relato autorizado" e a marca "Exemplo de layout". Servem só para você avaliar o movimento e nunca aparecem no site publicado.
- O cadastro no admin continua igual.

## Entrega

- Só na prévia, sem publicar.
- Capturas no computador e no celular, mais uma captura no meio de um arraste para mostrar a profundidade.
- Conferência de arraste, impulso, teclado, pontos, setas e movimento reduzido no navegador.

## Detalhes técnicos

- Adicionar `framer-motion` (o original depende dele: `useMotionValue`, `useTransform`, `animate` com mola 140/17).
- Carregar `HomeTestimonials` sob demanda (`lazy`), para a Home não ficar mais pesada quando a seção está desligada.
- Reescrever `src/components/landing/HomeTestimonials.tsx` seguindo o `Card` e o `TestimonialCoverflow` enviados; `src/lib/testimonials.ts`, políticas e admin ficam intocados.
- Placeholders: lista local usada apenas quando o host não é o de produção (classificador existente em `src/lib/payment-env.ts`) e a lista real vem vazia.
- Remover de `src/index.css` as regras `.testimonial-coverflow-card`, `.testimonial-deck` e a transição fixa.
- Atualizar `src/test/testimonials-carousel.test.tsx`: teclado (setas, Home, End), limites nas pontas, placeholders ausentes em produção, seção oculta sem relatos em produção.
- Atualizar a memória `features/posicionamento-home.md` com a exceção das setas e a regra dos placeholders só na prévia.

## Ideias opcionais

- Roda do mouse horizontal (trackpad) também navegando o carrossel.
