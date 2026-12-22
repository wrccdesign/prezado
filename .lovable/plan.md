# Três benefícios com peso igual na Home

## Direção escolhida
Uma faixa horizontal com três cartões equivalentes. Nenhum recurso será protagonista. A alteração fica apenas na prévia, sem publicar e sem mudar preços, planos, ferramentas ou o topo da Home.

## Conteúdo proposto para aprovação
Título: **Da conferência ao documento que você entrega**.

1. **Seu escritório no documento**. “Adicione logo, nome, endereço e contatos. Exporte a petição em PDF ou Word com a marca do seu escritório.” Nota discreta: “Timbre disponível no plano Escritório.” Ação: “Conhecer o plano Escritório”, levando a /planos.
2. **Cálculo com memória**. “Confira as séries do Banco Central e acompanhe a atualização mês a mês. Exporte a memória de cálculo em PDF ou Word.” Nota: “Calcule sem cadastro. Crie uma conta para exportar.” Ação: “Calcular correção e juros”, levando à calculadora existente.
3. **Resumo para o cliente**. “Transforme o andamento em uma explicação clara. Revise o texto antes de copiar ou baixar o PDF.” Ação: “Criar resumo para o cliente”, levando a /resumo-cliente.

Os textos são propostas. Não prometer editor livre de diagramação: o timbre existente aplica a identidade do escritório, não um layout arbitrário.

## Diagramação
- Colocar a faixa depois de “Do fato ao fundamento” e antes de “Cita a fonte ou diz que não encontrou”.
- Usar o container de 1120 px, três colunas de largura igual, títulos e ações alinhados e áreas de demonstração equivalentes.
- Base creme, cartões brancos com divisórias finas e borda cream-dark, raio de 8 px. Dar cor com uma área navy de tamanho igual dentro de cada cartão, com texto creme. Sem um cartão inteiro escuro que rompa a igualdade.
- Cada área navy apresenta um pequeno recorte de uma entrega real: cabeçalho timbrado, memória de cálculo e resumo. Preservar a legibilidade; não exibir dados pessoais, identidade fictícia de escritório ou valores inventados como prova.
- Usar Source Serif 4 nos títulos e Source Sans 3 nas descrições e ações. Sem sombras, gradientes, ícones decorativos, setas ou animação de entrada.
- No celular, empilhar os três cartões na mesma ordem, sem carrossel nem rolagem horizontal. As ações permanecem visíveis, com área confortável para toque.
- A vitrine interativa existente continua como demonstração detalhada; a faixa nova explica benefícios sem repetir o texto da vitrine.

## Implementação e conferência
1. Conferir os resultados e as restrições de acesso nos três caminhos existentes. Capturar somente exemplos autorizados e não sensíveis. Se não houver um documento adequado, usar um recorte estrutural sem conteúdo inventado, identificado como demonstração de formato.
2. Implementar a faixa isolada, com links para destinos existentes. Não alterar exportações, permissões nem regras dos planos.
3. Acrescentar os benefícios pertinentes ao conteúdo estático da Home, mantendo as mesmas ressalvas de acesso.
4. Conferir desktop e celular: igualdade visual, títulos, legibilidade, navegação por teclado, ausência de rolagem horizontal e destinos das ações. Preservar o carregamento leve da abertura: nenhuma imagem nova prioritária ou biblioteca de animação.
5. Mostrar capturas da prévia no desktop e celular para aprovação de texto e acabamento. Encerrar esta etapa sem publicar e aguardar o ok antes de qualquer próxima etapa.

## Detalhes técnicos
- Home em `src/pages/LandingPage.tsx`, com faixa isolada em `src/components/landing` e tokens existentes.
- Atualização correspondente em `src/seo/routeContent.ts`, limitada ao conteúdo desta faixa.
- Consultar os guias das pastas antes de implementar. Conferir os testes existentes e a verificação da plataforma após a alteração.
- Sem mudanças de schema, serviços, política de fotos ou geração de documentos.
