# TRF4: Etapa 2, armazenamento privado e piloto interrompido

Conferência em 30/12/2026. O site não foi publicado. O serviço privado foi instalado
no Lovable Cloud compartilhado, sem página pública nem agendamento TRF4.

## O que está entregue

- Acórdãos em tabelas próprias com identificador único, processo, classe, UF,
  órgão, relator, julgamento, publicação, ementa, dispositivo e fonte oficial.
- Reserva global exclusiva; requisições com intervalo persistido de três segundos
  a partir do término do acesso anterior. Reserva expirada não retoma sozinha.
- Confirmação atômica dos registros, versões da fonte, página e próximo cursor.
  A página repetida ou divergente não é parcialmente gravada.
- Até dez páginas por chamada, orçamento de 95 segundos, timeout de acesso,
  limite de 8 MB por resposta, ISO-8859-1 e interrupção sem contorno de bloqueio.
- Sessão e campos oficiais privados entre chamadas. Formulário completo e
  fragmento AJAX são tratados sem perder datas ou campos anteriores.
- Privacidade local sem alteração do texto. Tanto SQL como coletor retêm sinais.
  Não há acesso de visitante ou conta comum às tabelas nem às RPCs.
- A ação mensal está bloqueada no código. Nenhuma nova rotina foi criada.

## Piloto de 30/11/2026

O portal anunciou 749 itens em oito páginas. A primeira página foi confirmada com
100 acórdãos novos. Quatro estão marcados por sinais locais de privacidade.
Os 100 textos de ementa e dispositivo são iguais aos snapshots capturados. A tabela
de acórdãos com seus índices ocupa aproximadamente 1,6 MB nesta conferência;
isso não é estimativa de custo mensal.

A segunda página foi recusada: repete 14 identificadores da primeira. Não foi
avançado o cursor além da página 2, não foram descartados os repetidos e não há
alegação de carga completa. O ciclo está interrompido, sem reserva ativa.

A confirmação independente usando Python requests, sessão única, formulário e
campos da validação anterior também retornou 14 repetições. Uma consulta sem
agrupamento igualmente repetiu identificadores. Isso confirma inconsistência na
sequência observada; não prova o algoritmo interno nem a causa da ordenação.
Não fazer novas tentativas automáticas.

A consulta comparativa já baixada tinha 86 identificadores em comum com os registros
guardados: as 86 ementas coincidem. Os dispositivos tinham diferenças de espaços
entre as duas renderizações, com conteúdo igual após retirar espaços. Não foi
reescrito o texto guardado para esconder essa diferença; o snapshot da captura
original é a referência de integridade.

## Verificações

- 551 testes do projeto passaram, incluindo 22 testes novos de coleta e os 12 do
  contrato da fonte. Testes cobrem datas, privacidade, campos do leitor real,
  fragmento AJAX, retomada, limite de páginas/tempo e parada diante de falhas.
- Testes transacionais privilegiados passaram: reserva, intervalo, página
  atômica, rejeição de salto/repetição, retomada manual, versão alterada e
  reserva expirada. Todas as fixtures sintéticas foram desfeitas.
- Compilação da aplicação e verificação Deno do coletor passaram.
- Serviço real: sem autorização 401; mensal bloqueada 409; entrada inválida 400;
  leitura direta da tabela e chamada anônima da RPC 401.
- RLS ligada e nenhuma permissão de leitura para visitantes/contas comuns nas
  seis tabelas privadas. Lista de agendamentos sem TRF4.

## O que impede o próximo passo

1. Validar uma sequência completa sem repetição nem salto, com total conferido.
   O piloto não tem aceite enquanto o portal repetir itens entre páginas.
2. Confirmar as condições oficiais de reutilização antes de coleta mensal ou
   exibição pública. Não atribuir licença do STJ ao TRF4.
3. A Etapa 3 (fila e página) requer aceite da Etapa 2 e novo ok do Wagner.

Nenhuma calculadora, guia, modelo, checkout, autenticação, busca geral ou MCP foi
alterado por esta etapa.
