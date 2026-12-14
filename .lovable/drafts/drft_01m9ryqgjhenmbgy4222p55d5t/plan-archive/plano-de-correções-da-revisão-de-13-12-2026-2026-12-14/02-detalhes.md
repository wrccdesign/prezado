## Detalhes técnicos

### Caminhos que levam ao cadastro (item 1)
- Já com `?mode=signup`, mas abrindo em Entrar: cabeçalho (`AppHeader.tsx:270` e `369`), `Planos.tsx:457`, `Chat.tsx:306`, `DiagnosticoLanding.tsx:103` e `230`.
- Botão "Criar conta grátis" apontando para `/auth` puro: `LandingPage.tsx:487`, `Sobre.tsx:122`, `ChatgptJuridico.tsx:187`, `Comparativo.tsx:165`.
- Entradas neutras, que continuam em Entrar: `GuestExportGate.tsx:45`, `UsarNaPeticaoButton.tsx:40`, `Diagnostico.tsx:195`, `Jurisprudencia.tsx:192` e `430`, `Index.tsx:375`, itens bloqueados do cabeçalho, rotas protegidas (`App.tsx:69`).

### Imagens (item 4)
| Arquivo | Formato e dimensão | Hoje | Exibição | Alvo |
|---|---|---|---|---|
| fachada-tribunal | PNG 1344x756, sem transparência | 1.374 KB | cerca de 350 px | WebP 480 e 800, até 60 KB |
| advogada-revisao | PNG | 1.001 KB | metade da tela e 350 px | WebP 480, 800, 1200, até 120 KB |
| mesa-calculos | PNG | 979 KB | cartão de etapa e 350 px | WebP 480 e 800, até 60 KB |
| justica-fontes, livros, reuniao, redacao, profissional | WebP 1344x756 | 80 a 92 KB | 350 a 450 px | WebP 480 e 800, até 45 KB |
| painel-honorifico-tablet | WebP, sem dimensões no código | a medir | 600 px de altura | WebP 2x, até 150 KB, com dimensões |
| Logo claro e escuro | PNG 864x210 com transparência | 10 e 11 KB | cerca de 150 px | Manter transparência; SVG ou WebP 300 px |
| Equipe (Antônio, Wagner) | WebP 600x438 e 800x1096 | 19 e 51 KB | 320 px | Wagner em 640 px, até 30 KB |
| og home, jurisprudência, planos | JPEG 1200x630/640 | 62 a 82 KB | compartilhamento | Manter; criar os dos guias |
| favicon | PNG 64x64 | 1 KB | | Manter |

A medição completa de cada tamanho de exibição nos dois formatos de tela é o primeiro passo da Fase B. Meta: home abaixo de 1 MB.

### JavaScript (item 5)
Hoje toda página carrega 866 KB gzip. Esperado após a divisão, a confirmar no build: páginas públicas de texto (lei, guias, planos) de 150 a 200 KB; home e calculadoras de 200 a 280 KB; exportação de PDF e Word, mais 250 a 350 KB só no clique; petição e painel fora do carregamento inicial.

### FGTS no contrato de experiência (item 14, sem alteração)
`src/lib/rescisaoExperiencia.ts`, final de `calcularExperiencia`:

```text
depositos = baseFgts informado, ou
            (salarios + decimoVinculo + aviso indenizado, se houver) x 8%
multa     = depositos x 40%, só na dispensa pelo empregador
```

No teste: outubro R$ 3.000 + 15 dias de novembro R$ 1.500 = R$ 4.500; 13º proporcional de 2/12 = R$ 500. (4.500 + 500) x 8% = R$ 400. O 13º já está na base: sem ele o resultado seria R$ 360. Ficam fora férias proporcionais, o terço e a indenização do art. 479, por serem indenizatórias. Segue pendente a validação do Dr. Antônio.

### 404 real e redirecionamento
A hospedagem atual entrega arquivos prontos e responde 200 a qualquer endereço; `404.html` não muda isso. Status 404 e redirecionamento 301 de verdade exigem mudar a base do app para a versão com resposta do servidor (migração para TanStack Start) ou colocar um serviço na frente do domínio. Proposta: decidir depois da Fase C; até lá vale o `noindex` já existente.

### Rascunho antigo "Fase 1 SEO e funil"
Não confirmo que foi superado. O commit 2f8d8a9 não está no histórico do main: o rascunho tem 2 commits próprios (a35ace1 e 2f8d8a9), partindo de 532bb3c, e o main tem 2 que ele não tem. São 62 arquivos de diferença. O assunto é o mesmo já entregue no main por outro caminho, então aceitar esse rascunho hoje geraria conflito. Recomendo comparar o conteúdo antes de descartar. Nada foi descartado.
