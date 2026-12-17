# Revisão jurídica editorial com acesso restrito

## Objetivo e limite

Permitir que Antônio Paulo revise regras e trechos pendentes, sem revisar integralmente cada página e sem acesso à coleta, cobranças ou dados dos usuários. Automatizar conferências objetivas, sem prometer autenticidade, vigência ou correção jurídica garantidas por IA.

Este trabalho não avança ao Ponto 3. Cada etapa termina com apresentação do resultado e conferência; a seguinte só começa depois do ok de Wagner. Aprovar este plano autoriza apenas a Etapa 1, não a implantação de todas as etapas.

## Situação confirmada

- Existem as áreas `/admin/ingestao` e `/admin/coleta`, protegidas pelo papel de administrador.
- O cadastro de papéis contém `admin` e `user`; usuários autenticados podem ler somente seus próprios papéis e a gestão deles é reservada ao serviço.
- A consulta ao catálogo não encontrou tabelas com nomes de revisão/editorial. Será criado um módulo isolado, sem reutilizar o acesso de administrador geral para Antônio.
- Os conteúdos iniciais estão em `calculadoraSituacoes.ts` e `documentosNecessarios.ts`; a revisão deve preservar a correspondência entre o conteúdo mostrado no site e o entregue aos buscadores.

## Processo editorial

```text
Trecho e fonte identificados por versão
        |
Conferências objetivas e testes de cálculo
        |
        +-- Referência localizada e testes coerentes: registrar evidências
        |
        +-- Interpretação, exceção ou divergência: revisão humana
                    |
          Aprovar / Pedir ajuste / Rejeitar
                    |
         Preparar alteração e conferir prévia
                    |
           Publicação somente com autorização
```

Localizar o artigo não comprova que ele sustenta uma interpretação. O sistema separará “referência localizada”, “exemplo calculado” e “interpretação aprovada”, sem transformar essas verificações em um selo genérico de conteúdo correto.

## Etapa 1. Inventário e critérios, sem mudar o site

1. Classificar as afirmações das páginas de prazos dos dois lotes e dos blocos “O que você vai precisar”.
2. Agrupar regras reutilizadas, para Antônio revisar uma regra e suas aplicações identificadas, em vez de páginas inteiras.
3. Para cada item, apresentar trecho exato, páginas afetadas, fonte oficial, evidência disponível, tipo de conferência e motivo de eventual revisão humana.
4. Separar fatos literais, exemplos de cálculo, recomendações práticas, interpretações e regras dependentes do tribunal ou de informação ausente.
5. Apresentar a lista real de pendências e os critérios de encaminhamento. Não antecipar quantas pendências existirão nem dizer que já estão validadas.

**Entrega e conferência:** relatório compacto com rastreabilidade de cada afirmação. Nenhuma mudança de texto público, permissão ou publicação nesta etapa. Wagner aprova o escopo antes da Etapa 2.

## Etapa 2. Acesso e registro seguro

- Criar uma autorização específica de revisor jurídico, independente de `admin`, gerida somente pelo proprietário por operação protegida.
- Criar registros próprios de regras, versões, referências e decisões de revisão. Não incluir documentos de clientes ou dados de usuários nesse módulo editorial.
- Registrar autor da decisão, data, versão revisada, motivo e fontes. Preservar o histórico de decisões, sem sobrescrever uma aprovação anterior.
- Confirmar a conta do Antônio antes de conceder acesso. Não criar conta, confirmar e-mail nem ampliar permissões automaticamente.

**Conferência:** visitante e usuário comum não acessam o módulo; revisor acessa somente revisão; revisor não pode conceder acesso, coletar decisões, consultar cobranças nem ler dados de outros usuários. Testar também as chamadas diretas, não apenas a ausência de menus.

## Etapa 3. Conferências automáticas

- Conferir identificação da norma, existência do artigo, vínculo com a fonte e versão do texto capturado.
- Comparar citações literais com o texto oficial normalizado, indicando diferenças sem reescrever conteúdo jurídico.
- Reproduzir exemplos pelos motores existentes e testes, com premissas explícitas de feriados, suspensão e termo inicial.
- Sinalizar afirmações sem fonte, aplicações interpretativas, exceções e condições locais para revisão humana.
- Alteração do trecho ou da fonte invalida a aprovação daquela versão. Uma aprovação não se estende automaticamente a um uso materialmente diferente da mesma regra.
- Nesta primeira versão, não depender de IA para aprovar conteúdo. Uma futura IA poderá sugerir triagem, nunca substituir evidência ou decisão jurídica.

**Conferência:** testes de fonte ausente, artigo inexistente, citação divergente, exemplo incorreto, versão alterada e reutilização incompatível. Não certificar vigência a partir da cópia armazenada.

## Etapa 4. Área de revisão do Antônio

- Disponibilizar `/admin/revisao-juridica` como área independente das demais áreas administrativas.
- Mostrar pendências agrupadas por regra, trecho exato, fonte, motivo e páginas afetadas.
- Permitir aprovar a versão, pedir ajuste ou rejeitar com justificativa. A aprovação não publica nem modifica páginas automaticamente.
- Mostrar o que mudou desde uma aprovação anterior, sem exigir revisão integral de material inalterado.
- Apresentar opções visuais antes de definir a aparência da área, conforme a preferência de Wagner.

**Conferência:** testar as três decisões, histórico, acessos restritos e versão alterada entre abertura e aprovação.

## Etapa 5. Piloto e rotina editorial

- Executar o piloto nas páginas inventariadas na Etapa 1.
- Reutilizar apenas regras aprovadas com contexto compatível. Conteúdo novo com interpretação pendente fica fora da publicação; material existente não será removido ou alterado automaticamente.
- Revisar na entrada de nova interpretação, mudança relevante de fonte ou correção detectada. Não exigir revisão humana a cada página nem a cada resposta gerada para usuários.
- Como rotina inicial, oferecer uma conferência semanal das pendências e uma checagem mensal das fontes, sem promessa de detectar toda alteração legal. Mudanças conhecidas de lei ou entendimento exigem revisão específica.
- Medir número de regras reaproveitadas, pendências, tempo de revisão e divergências. Ajustar a frequência ao volume real com Wagner.

**Conferência:** garantir que conteúdo público e HTML para buscadores permaneçam consistentes; validar testes, acessos e prévia antes de qualquer publicação autorizada.

## Detalhes técnicos

- Lovable Cloud para persistência. Migrações somente pela ferramenta de migração, na etapa aprovada.
- Autorização editorial separada em tabela própria; não alterar o significado de `admin` nem usá-lo para o revisor.
- Tabelas propostas: autorizações de revisores, regras editoriais versionadas, referências vinculadas e decisões de revisão. Definir campos e políticas na Etapa 2 a partir do inventário, evitando dados sem necessidade.
- Regras de acesso nas tabelas e verificação do usuário em toda operação protegida. Sem acesso anônimo, sem autoatribuição de revisor e sem credenciais no navegador.
- Aprovação vinculada a identificadores verificáveis do conteúdo e da fonte, com rejeição de aprovação sobre versão desatualizada.
- Integração inicial limitada ao conteúdo editorial público, sem alterar geração de Petição, Diagnóstico ou Análise de documentos.
- Sem rotinas diárias de IA ou consultas recorrentes nesta primeira versão. A conferência ocorre ao preparar ou alterar conteúdo; a rotina mensal de fontes começa como procedimento editorial explícito.

## Fora do escopo

Revisão de cada resposta gerada, auditoria de processos de clientes, monitoramento DataJud/DJEN, Honorífico MCP, alterações de anúncios e Ponto 3. Nenhuma automação será apresentada como garantia jurídica.
