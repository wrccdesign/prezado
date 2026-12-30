# TRF4: validação offline da fonte

A Etapa 1 não contém coletor, agendamento, migração nem acesso ao banco.
`fonte.ts` recebe o DOM do HTML oficial e verifica os campos. `conferir-amostras.ts`
lê duas amostras externas ao repositório e imprime apenas métricas e hashes, sem
ementas, nomes ou processos. Não executa scripts do portal nem acessa a rede.

Para repetir a conferência offline do período do piloto:

```sh
bun scripts/trf4/conferir-amostras.ts /tmp/trf4-validacao/pagina1-ordenada.html /tmp/trf4-validacao/pagina2-sessao.html
bun run test -- src/test/trf4-fonte.test.ts --maxWorkers=2
```

As amostras são temporárias e não acompanham o código. Testes permanentes usam
somente textos sintéticos. Nunca adicionar páginas brutas ou dados pessoais como
fixtures. Condições de reutilização não estão confirmadas; não ativar coleta ou
publicação por causa de um HTTP 200 ou de robots.txt ausente.

Contrato confirmado no piloto: datas visíveis e ocultas em toda requisição,
`selOrdenacao=1` desde a primeira consulta, sessão preservada, opção de 100 itens,
origem TRF4 e tipo Acórdão. Ementa e DECISÃO saem dos blocos completos. O controle
de período e duplicação deve parar a carga diante de divergência.


## Etapa 2: armazenamento privado e piloto

O contrato é compartilhado com `supabase/functions/ingest-trf4/fonte.ts`.
`coleta.ts` mantém o texto literal, filtra localmente sinais de privacidade sem
reescrever a fonte e usa RPCs privadas para reserva, intervalo e página atômica.
O serviço exige a autenticação do agendamento mesmo no piloto. Não há agendamento
instalado e a ação mensal responde 409. Nenhuma conta comum lê as tabelas.

Uma chamada trata até dez páginas e para antes de esgotar o orçamento de 95 s.
Sessão e campos de formulário ficam privados no ciclo e seguem com cada página
confirmada. A resposta AJAX pode conter só o fragmento de resultados: nesse caso,
os campos retornados atualizam o formulário anterior sem perder o período.
Seletores múltiplos vazios, campos desativados e o valor padrão de checkbox devem
ser serializados como no navegador. Nunca inferir uma página vazia de metadados
faltantes.

Reserva expirada e erro interrompem o ciclo. Uma retomada após erro precisa de
`retomar: true` e de conferência prévia, nunca de retry automático. Não seguir
redirecionamentos nem contornar bloqueios; erros de gravação conhecidos têm
mensagens objetivas sem incluir contexto interno ou texto da decisão.

`armazenamento.sql` foi aplicado como migração. `test-storage.sql` foi executado
pela ferramenta privilegiada com fixtures sintéticas desfeitas em subtransação.
Nunca executá-lo por psql restrito. Os testes de formulário e coleta rodam com:

```sh
bun run test -- src/test/trf4-fonte.test.ts src/test/trf4-coleta.test.ts --maxWorkers=2
```

O piloto de 30/11/2026 está **interrompido**, não concluído: a primeira página
confirmou 100 registros, mas a segunda repete 14 identificadores. A reprodução
independente com a sessão e campos do teste anterior também repetiu 14. Sem
grupamento continuou havendo repetição. Não eliminar os repetidos silenciosamente,
não avançar o cursor e não anunciar as 749 decisões do total do portal como carga.
A Etapa 3 espera aceite do piloto. Reutilização e ativação mensal continuam pendentes.
