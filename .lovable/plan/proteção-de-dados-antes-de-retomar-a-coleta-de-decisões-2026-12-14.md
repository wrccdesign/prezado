# Proteção de dados antes de retomar a coleta de decisões

## Parecer da revisão

A atualização do Firecrawl resolve a chamada ao serviço retirado, mas não resolve a proteção de dados pessoais.

Nos coletores e-SAJ e de portais próprios, a ementa e o resumo produzidos pela extração são gravados diretamente. O texto integral recebe a mesma ementa. Nos caminhos DataJud revisados, também há gravação do texto dos movimentos. As instruções de extração de nomes anonimizados em alguns campos não constituem uma verificação de CPF, endereços e informações de saúde no restante do registro.

O filtro `isPublishableDecision` verifica número de processo e tamanho de ementa ou resumo, não anonimização. Isso confirma a lacuna no código; não demonstra, por si só, quantas decisões salvas contêm dados pessoais. Essa contagem exige revisar o acervo.

## Medida já tomada

O agendamento `cron-ingest-phase2` foi pausado e a pausa foi confirmada. Seu horário e configuração foram preservados. Os agendamentos de e-mails do teste e de índices financeiros permanecem ativos.

A pausa não bloqueia chamadas manuais nem a consulta DataJud ao vivo. Não foram alterados esses caminhos nem apagadas decisões. Não se deve executar coleta manual durante a revisão.

## Recomendação

Manter a coleta estadual automática pausada. Implementar uma proteção comum a todos os caminhos de entrada e conferir o acervo antes de reativar o agendamento. Não basta acrescentar uma frase ao pedido enviado à IA.

## Ordem de execução

### 1. Delimitar a exposição e os caminhos de entrada

- Consultar as políticas de acesso e as funções de leitura para identificar quais campos podem chegar à busca, detalhes, Chat e Petição.
- Fazer uma inspeção somente de leitura do acervo, em lotes limitados, produzindo contagens e identificadores internos de suspeitas, sem reproduzir dados pessoais em relatórios ou registros de execução.
- Distinguir informação identificadora de uma pessoa de menção genérica a tema jurídico, doença ou serviço de saúde.
- Mapear todos os caminhos de gravação, incluindo a consulta ao vivo e acionamentos administrativos.

### 2. Proteger novas entradas

- Criar uma rotina compartilhada de detecção e substituição, aplicável antes da gravação, do retorno ao visitante e da geração de representações para busca.
- Tratar localmente identificadores objetivos, como CPF, antes de qualquer nova transmissão a serviço externo.
- Usar IA para casos contextuais, como endereço residencial e condição de saúde atribuída a uma pessoa. Confirmar primeiro o serviço de processamento, a retenção e a autorização para transmitir o conteúdo mínimo necessário. Não enviar o acervo bruto a um novo serviço durante a revisão.
- Conferir todos os campos textuais relevantes, não apenas nomes das partes ou ementa.
- Preservar número CNJ, tribunal, artigos citados, valores e fundamentos jurídicos. Não remover nomes institucionais, locais de tribunais ou referências genéricas por mera coincidência de palavras.
- Quando a checagem falhar ou não puder concluir com segurança, não publicar nem sobrescrever uma versão já protegida. Registrar somente o motivo técnico e o identificador interno para revisão.
- Aplicar o mesmo contrato aos quatro coletores revisados e à gravação da consulta ao vivo. Qualquer bloqueio temporário necessário deve atingir a gravação insegura, sem desativar calculadoras ou contas.

### 3. Revisar decisões existentes sem apagamento em massa

- Testar primeiro com textos fictícios e uma amostra controlada.
- Propor tratamento por lotes para registros confirmados, com retomada segura e registro das alterações sem guardar os dados removidos em logs.
- Definir uma marcação mínima de revisão e acesso restrito para casos pendentes somente se a inspeção mostrar que são necessários. Conferir esquema, políticas e leitores antes de propor uma alteração desse tipo.
- Atualizar as representações de busca dos textos alterados, sem recomputar o vetor textual em consultas de pesquisa.
- Não considerar o acervo protegido apenas porque o detector não encontrou padrões. Relatar cobertura, limitações e pendências.

### 4. Validar e retomar

- Testar CPF pontuado e sem pontuação, endereço residencial, dado de saúde vinculado a pessoa e ausência de dados pessoais.
- Testar preservação de fundamentos legais, número CNJ, valor monetário, instituição e menções genéricas de saúde.
- Testar falhas do detector, resposta inválida da IA e tentativa de sobrescrever uma decisão segura.
- Exercitar busca, detalhe e uso em Chat/Petição, verificando que não retornam versões não protegidas quando houver restrição de revisão.
- Fazer uma coleta pequena e controlada somente depois dessas verificações, observando a qualidade do texto e os custos.
- Reativar o agendamento somente após apresentar o resultado da revisão e obter autorização de retomada.

## Critérios de entrega

- Os caminhos de entrada não contornam a proteção compartilhada.
- Falhas de revisão não liberam texto potencialmente sensível.
- A anonimização não reescreve fundamentos jurídicos nem inventa conteúdo.
- Os testes passam e as limitações são documentadas.
- O tratamento do acervo tem cobertura conhecida, sem promessa de certificação integral de conformidade com a LGPD.

## Detalhes técnicos

Entradas confirmadas: `scrape-esaj`, `scrape-tj-proprio`, `scrape-tj-fallback`, `ingest-datajud` e a inserção de `search-jurisprudencia`. Acionamento administrativo confirmado: `admin-scrape`. O filtro atual de qualidade fica em `_shared/decision-visibility.ts`.

Manter a integração Firecrawl v2 corrigida. A rotina de proteção deve ficar em `_shared/`, com testes puros e processamento de IA isolado. Não alterar a arquitetura de autenticação, as cotas nem as regras de cálculo para resolver este problema.

Esforço médio a alto: detecção contextual, tratamento do acervo e revisão de todos os leitores precisam ser validados juntos. O principal risco é esconder informação jurídica útil ou deixar dados identificadores em campos secundários. A execução em lotes e os testes de preservação reduzem esses riscos.