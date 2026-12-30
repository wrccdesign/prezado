# TRF4: validação da fonte, Etapa 1

Conferência técnica em 30/12/2026. Nenhuma decisão importada para Lovable Cloud, nenhuma função implantada, nenhuma rotina ativada e nenhuma página publicada.

## Resultado da amostra
- Formulário público respondeu sem login nem desafio de captcha nesta conferência. HTML ISO-8859-1.
- Período de teste: 30/11/2026 a 30/11/2026, exclusivamente origem TRF4 e tipo Acórdão, sem palavra-chave.
- Duas páginas com 100 registros cada, 200 identificadores distintos, zero repetições entre as páginas na execução corrigida.
- Todas as 200 publicações foram 30/11/2026 e todos os documentos estavam rotulados Acórdão.
- Todos os 200 registros tinham blocos completos de ementa e DECISÃO, processo CNJ, classe, UF, órgão e relator/relatora identificados.
- O portal anunciou 749 resultados em oito páginas. Só duas foram verificadas; não há alegação de completude nem 749 decisões importadas.
- Um link de inteiro teor respondeu HTTP 200, HTML ISO-8859-1, sem desafio identificado. Isso não garante disponibilidade futura.

## Cuidados confirmados
1. Enviar `dtPublicacaoInicio/Fim` e `hdnPublicacaoInicio/Fim` preenchidos em toda requisição. Na página de resultados, os campos visíveis vêm vazios no HTML e o navegador os preenche. Uma serialização incompleta perdeu o período na primeira tentativa de paginação. Essa resposta foi descartada, sem importação.
2. Fixar `selOrdenacao=1` desde a primeira pesquisa e conservar na paginação. Quando a primeira pesquisa deixou a ordenação implícita, houve 14 identificadores repetidos na segunda página mesmo com o período correto. Com ordenação explícita desde a primeira consulta e sessão única, a amostra não teve repetições. A execução mudou os dois fatores, portanto não comprova que a ordenação isolada explica toda a diferença.
3. Preservar a sessão e serializar o formulário público real, incluindo opções selecionadas implicitamente pelo navegador. Não inventar tokens.
4. Ler `campo-completo-<id>-EMENTA` e `campo-completo-<id>-DECISÃO`, nunca o bloco do dispositivo com corte visual de 5.000 caracteres.
5. Aceitar rótulos RELATOR e RELATORA. Campo ausente permanece ausente.
6. Identificadores oficiais têm muitos dígitos: mantê-los como texto, sem converter em número.
7. Extrair textos dos blocos completos preservando conteúdo, espaços e quebras após decodificação HTML. Só metadados auxiliares usam trim. Nenhuma IA participa.
8. Conferir cada página contra período, tipo, identificadores anteriores e link oficial. Uma divergência impede tratar a coleta como concluída.

## Fontes e condições de uso
- Formulário: https://jurisprudencia.trf4.jus.br/pesquisa/pesquisa.php
- Pesquisa e paginação: ações `listar_resultados` e `ajax_paginar_resultado` no controlador público indicado no pedido.
- JavaScript do próprio portal confirma serialização de `frmJurisprudenciaResultado` na paginação e preenchimento dos campos visíveis a partir dos ocultos.
- Apresentação oficial do novo sistema: https://www.trf4.jus.br/trf4/controlador.php?acao=noticia_visualizar&id_noticia=28787
- Descrição oficial do serviço: https://www.trf4.jus.br/trf4/controlador.php?acao=pagina_visualizar&id_pagina=3938
- `/robots.txt` respondeu 404. Não é licença nem permissão de redistribuição.
- As buscas realizadas e o formulário consultado não confirmaram uma licença específica ou autorização explícita de coleta mensal e republicação comercial. Não atribuir CC-BY ao TRF4. A confirmação jurídica das condições de reutilização continua pendente antes de ativar coleta ou publicar.

## Verificações guardadas
Contrato offline em `scripts/trf4/fonte.ts` e verificador de duas amostras locais. Doze testes com dados sintéticos cobrem preservação, campos completos, datas, origem/tipo, ordenação, duplicatas, bloqueio e links. Nenhuma ementa real ou HTML bruto foi adicionado ao repositório.

Os testes de rede respeitaram identificação do Honorífico, intervalo mínimo de três segundos e acesso aos endereços oficiais. Amostras brutas temporárias ficaram somente em `/tmp/trf4-validacao`, sem envio externo.

## Próxima etapa
Etapa 2 aguarda o ok do Wagner. Condições de reutilização devem ser esclarecidas antes da carga mensal e publicação. A integração MCP, a busca geral e alterações em calculadoras, modelos e guias não fazem parte desta etapa.
