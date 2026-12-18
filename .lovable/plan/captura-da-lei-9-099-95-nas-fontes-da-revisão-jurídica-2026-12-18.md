# Captura da Lei 9.099/95 nas fontes da revisão jurídica

## Objetivo

Incluir a Lei 9.099/95 na captura de fontes da revisão jurídica interna e refazer a checagem das três referências hoje pendentes na página de recurso inominado. Nada muda no site público.

## O que foi confirmado antes deste plano

- A captura interna tem hoje 23 dispositivos (CPC, Código Civil e CLT), cada um com endereço oficial, data de captura, texto e código de integridade.
- As três referências pendentes ficam todas em `/calculadoras/prazo-processual/recurso-inominado`, no grupo R04:
  - T063: "10 dias úteis, Lei 9.099/95, arts. 42 e 12-A"
  - T066: base legal e termo inicial (art. 42 e art. 12-A)
  - T068: preparo em 48 horas e resposta do recorrido (art. 42, §§ 1º e 2º)
- A página oficial `planalto.gov.br/ccivil_03/leis/l9099.htm` respondeu agora e traz os arts. 12-A e 42 completos, com os §§ 1º e 2º. O acesso direto falha, mas a leitura pelo serviço de consulta de páginas funcionou.
- A Lei 9.099/95 não está na base de leis do Lovable Cloud, que hoje guarda Constituição, CPC, CC, CLT, CDC, Estatuto da OAB, Inquilinato, CP, CPP e as normas da jornada de 2026.

## Etapas

1. Capturar a página oficial do Planalto, guardar a cópia fora do projeto e registrar o código de integridade da página inteira.
2. Extrair os arts. 42 e 12-A com o mesmo leitor determinístico já usado nas outras leis, sem IA, preservando as notas do texto ("Incluído pela Lei nº 13.728, de 2018") e descartando redação tachada, se houver.
3. Gravar os dois dispositivos na captura interna no mesmo formato dos outros 23: norma, número, texto, endereço oficial, data da captura e código de integridade do texto. A captura passa a ter 25 dispositivos.
4. Rodar de novo a checagem completa e extrair o resultado de T063, T066 e T068, um a um: conferiu, divergiu ou segue pendente, com o motivo.
5. Atualizar os dados da tela interna de revisão a partir dessa checagem.
   - Se as três conferirem: R04 sai de "Fonte pendente" e passa a "Depende de revisão jurídica", como as demais regras de interpretação. Continua sem aprovação.
   - Se alguma divergir ou não for localizada: R04 continua bloqueada, a tela mostra a divergência e eu trago o trecho do site ao lado do texto da lei. Não corrijo texto público.
6. Ajustar os testes que hoje esperam três referências fora da captura e R04 bloqueada, para refletirem o resultado real, e rodar a suíte inteira.
7. Relatar só o essencial: capturou, o que conferiu, o que segue pendente e quantos testes passaram.

## O que a checagem consegue e não consegue afirmar

- Confirma: o artigo citado existe na cópia oficial, o endereço é o do Planalto, o texto guardado está íntegro e, quando houver trecho entre aspas, se ele bate letra a letra.
- Não confirma: que a paráfrase está juridicamente correta, que o parágrafo citado sustenta a frase, nem a vigência. Os três trechos são paráfrases, sem aspas, então "conferiu" significará "artigo localizado e íntegro na fonte oficial", não "interpretação aprovada".
- A suspensão de 20/12 a 20/01 no Juizado e a contagem do preparo continuam sendo pontos para o Dr. Antônio, mesmo com a fonte capturada.

## O que não será feito

- Nenhum selo público e nenhuma mudança em texto público.
- Nenhuma decisão de revisão gravada e nenhum acesso concedido.
- As 4 recomendações documentais sem fonte específica ficam como estão.
- Nenhuma publicação.
- A lei não entra na base de leis do Lovable Cloud nem na consulta pública de legislação: fica só na captura interna da revisão.

## Detalhes técnicos

- Captura pelo serviço de leitura de páginas (HTML bruto), salva em `/tmp`; SHA-256 da página registrado junto dos dispositivos.
- Extração com `scripts/legislation/parse.py`, estendido só se necessário para a Lei 9.099/95, com teste em `test_parse.py` para os arts. 42 e 12-A.
- `scripts/editorial/sources.json`: dois registros novos com `norma: "l9099"`, `fonte_url` terminando em `/l9099.htm` (padrão já reconhecido em `checks.ts`), `capturado_em` e `texto_sha256`.
- Regenerar `src/data/editorialReview.json` com `bun run build:editorial-review` e o relatório com `bun run check:editorial`.
- A mudança de fonte altera as impressões digitais de T063, T066, T068 e de R04, o que é esperado e não afeta nenhuma decisão, porque não há decisões gravadas.
- Ajustar `src/test/editorial-review-screen.test.ts` e `src/test/editorial-checks.test.ts`; rever o rótulo interno "Referências à Lei 9.099/95 fora da captura" em `src/lib/editorialReview.ts` e a mensagem de `run-checks.ts` para não afirmarem algo que deixou de ser verdade.
- Atualizar `scripts/editorial/README.md` e o `roadmap.md`.
- Sem migração de banco.

## Optional ideas

- Capturar também os arts. 41 e 54 da Lei 9.099/95 (cabimento do recurso e abrangência do preparo), que as páginas ainda não citam.
