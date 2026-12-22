# Depoimentos em carrossel, com a identidade do Honorífico

## Objetivo
Adaptar a seção de depoimentos da Home ao modelo enviado: um depoimento central em destaque e os vizinhos nas laterais, com profundidade discreta e navegação intuitiva. Entregar apenas na prévia. Publicação depende do ok do Wagner.

## O que muda
- Substituir a apresentação atual, que mostra uma citação grande e uma lista de pessoas, por um carrossel inspirado no coverflow enviado.
- Destacar o cartão central, mantendo os vizinhos parcialmente visíveis no computador. Aplicar inclinação e redução de escala moderadas, sem dificultar a leitura do depoimento ativo.
- Manter fundo creme, cartões brancos com bordas cream-dark, texto navy, Source Serif 4 nas citações e Source Sans 3 nas informações e controles. Raio de 8px nos cartões.
- Remover do modelo azul-celeste, gradientes, brilhos, sombras decorativas, parallax interno e efeito elástico pronunciado. Dourado restrito a um indicador de seleção.
- Mostrar foto ou iniciais, nome, função e empresa/profissão conforme os dados cadastrados. Empresa aparece como texto, sem criar logo ou marca fictícia.
- Preservar o título e a descrição atuais. Não alterar outros textos da Home, preços ou planos.

## Interação e tamanhos de tela
- Navegação por arraste horizontal, teclado e controles com os textos “Anterior” e “Próximo”, sem setas decorativas. Indicadores permitem selecionar diretamente um depoimento.
- Transição breve e suave em resposta à navegação, sem troca automática nesta versão, para permitir leitura no ritmo da pessoa.
- No celular, um cartão legível por vez, com indicação discreta do seguinte. Arraste horizontal não impede a rolagem vertical da página.
- Ajustar a altura ao conteúdo para comportar os relatos de até 600 caracteres aceitos pelo cadastro, sem cortar texto, nomes ou funções.
- Com movimento reduzido, remover profundidade e deslocamentos animados, mantendo todos os controles utilizáveis.
- Com apenas um relato, mostrar um cartão estático sem navegação desnecessária. Sem relatos disponíveis, não ocupar espaço na Home.

## O que fica preservado
O painel já permite ligar/desligar a seção e cadastrar depoimentos com autorização. A mudança será somente de apresentação: manter cadastro, ordem, publicação, consentimento e entrega protegida das fotos pelo serviço público existente. Não alterar tabelas, permissões ou os apontamentos de segurança.
Não cadastrar os nomes, empresas, fotos ou relatos fictícios do exemplo enviado.

## Detalhes técnicos
- Adaptar `src/components/landing/HomeTestimonials.tsx` e os estilos específicos de depoimentos em `src/index.css`.
- Reutilizar `loadHomeTestimonials`, `testimonialByline` e o tipo `Testimonial` existentes.
- O projeto não tem `framer-motion` instalado. Preferir os recursos de React e CSS para esta versão contida, sem copiar as dependências e os efeitos desnecessários do exemplo.
- Manter estado de seleção válido quando a lista mudar, limites de navegação e tratamento de cancelamento do arraste.
- Identificar o carrossel e seus controles em português; expor o relato ativo a leitores de tela e não anunciar cada quadro de animação.

## Conferência e entrega
1. Adaptar apenas a seção e conferir a prévia no computador e no celular, incluindo navegação, arraste, teclado, movimento reduzido e texto longo.
2. Conferir zero, um e vários relatos com dados de demonstração isolados do armazenamento real. Não ativar a seção nem publicar depoimentos de teste no site no ar.
3. Executar os testes pertinentes e conferir os erros da prévia.
4. Apresentar capturas da seção adaptada para o Wagner aprovar. Encerrar esta etapa sem publicar nem avançar para outras seções da Home.
