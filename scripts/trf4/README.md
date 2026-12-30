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
