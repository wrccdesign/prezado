# Etapa 4 da Home, somente na prévia

## Objetivo e limites

Refinar a vitrine escura, encurtar a Home, atualizar a apresentação dos planos e valorizar a equipe real. Manter navy #0B1628, gold #CEA546, cream #F6F3EE, Source Serif 4 e Source Sans 3.

Não publicar, não avançar para a Etapa 5 e não alterar rotas, calculadoras, autenticação, dados ou checkout do Asaas. Não usar travessões nem setas em botões ou links.

## 1. Vitrine e remoção da repetição

Adicionar abaixo dos três títulos de “Rigor visível em cada entrega” as frases fornecidas:

- Fontes oficiais: “Cada lei é checada no texto do Planalto e cada decisão remete ao acervo do CNJ/DataJud.”
- Memória auditável: “Índices oficiais do Banco Central com memória mensal pronta para conferir e exportar.”
- Controle do advogado: “Você mantém a autoria técnica e decide o que protocolar, com verificação lado a lado.”

Manter os avisos existentes de exemplo ilustrativo e ausência de certificação. As frases descrevem os recursos apresentados, não uma garantia de que toda referência será localizada.

Retirar da Home a seção “Da conferência ao documento que você entrega”, hoje renderizada por HomeBenefits. Remover somente sua chamada e importação na Home. Preservar o componente e todos os arquivos e recursos fora da página inicial.

## 2. Planos em fundo claro

Usar o título “Comece grátis. Evolua quando precisar.”, fundo creme e três cartões brancos lado a lado no desktop, empilhados no celular. Destacar Profissional apenas com borda dourada sutil.

Conferido em /planos:

| Recurso mensal | Gratuito | Profissional | Escritório |
|---|---:|---:|---:|
| Preço | R$ 0 | R$ 49 | R$ 149 |
| Consultas processuais | 20 | 400 | 1500 |
| Mensagens no chat | 10 | 200 | 800 |
| Diagnósticos | 1 | 60 | 200 |
| Análises de documentos | 3 | 40 | 150 |
| Leituras/OCR | 5 | 80 | 300 |
| Petições | 0 | 60 | 200 |
| Reanálises por análise | 1 | 5 | 10 |

Calculadoras ilimitadas nos três planos. PDF/Word, histórico e modelos conforme a página vigente. Painel do advogado nos planos pagos; timbre personalizado somente no Escritório. Opções anuais vigentes: R$ 409 e R$ 1.249, respectivamente.

A Home atualmente resume apenas parte desses recursos. Atualizar os três cartões com informações fiéis à página /planos, sem criar benefícios ou mudar limites.

Usar “Criar conta grátis”, “Assinar Profissional” e “Assinar Escritório”. O gratuito leva ao cadastro existente; as opções pagas levam a /planos, onde o fluxo atual decide assinatura, plano atual e gerenciamento. Não duplicar cobrança na Home.

## 3. Equipe real

Trocar o título por “Feito por pessoas reais, com experiência de bancada e de produto”.

Manter os dois retratos existentes, com proporção 4:5, enquadramento pelo rosto e tamanho equivalente, sem imagens genéricas, imagens de IA ou substitutos.

Exibir:

- Wagner Rosati: Fundador e Product Designer.
- Antônio Paulo da Costa Carvalho: Curadoria Jurídica, OAB/SP 29.106, advogado, ex-juiz e ex-defensor público.

Resumo proposto: “Experiência jurídica e design de produto orientam a conferência com fontes oficiais. Na conferência rápida, a minuta não é salva nem enviada à IA. Apenas os identificadores dos artigos e as entradas dos cálculos são consultados.”

Esse comportamento foi conferido no código de ConfiraProtocolo. Não estender a afirmação de privacidade a todas as ferramentas nem sugerir revisão individual da equipe em cada resposta. Preservar o link “Conhecer a equipe” e o nome público compartilhado com Sobre.

## 4. Rodapé

Manter identificação do Honorífico e navegação limpa. Acrescentar na Home uma linha de fontes com links oficiais para Planalto, CNJ/DataJud e séries do Banco Central. Preservar páginas legais, contato e navegação existentes, sem redesenhar o rodapé das demais páginas.

## 5. Conferência e entrega

- Conferir no navegador em 1280 × 1800 e no celular em 430 × 786.
- Validar os três textos da vitrine, ausência da seção duplicada, preços e limites, contraste, retratos e ausência de rolagem horizontal.
- Exercitar cadastro gratuito, links de assinatura para /planos, equipe e fontes, sem realizar pagamentos.
- Conferir o texto estático da Home para manter os novos títulos e informações coerentes com a página visível.
- Conferir a compilação e os testes existentes pertinentes.
- Mostrar capturas da vitrine, planos e equipe no desktop e no celular para validação. Não publicar nem iniciar a Etapa 5.

## Detalhes técnicos

Alterações concentradas em LandingPage.tsx, HomeShowcase.tsx e no conteúdo da Home em routeContent.ts. Caso necessário, habilitar a linha de fontes por opção explícita de AppFooter usada somente pela Home, preservando o rodapé das outras rotas. Não alterar o conteúdo de Sobre nem os responsáveis pelo checkout.

Ao executar, registrar as novas funções públicas da equipe e a retirada da faixa de benefícios das regras de memória, preservando as preferências anteriores não substituídas.
