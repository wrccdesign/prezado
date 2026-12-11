# Núcleo normativo, etapa 1

Parser determinístico de HTML oficial do Planalto para CF (incluindo ADCT com numeração separada), CPC, CC e CLT. Não usa IA, embeddings ou tarefas agendadas.

1. Instale `requirements.txt` em um ambiente Python.
2. Obtenha os quatro HTMLs indicados em `parse.py`, salvando-os fora do projeto como `cf.html`, `cpc.html`, `cc.html`, `clt.html`.
3. Rode `python3 -m unittest discover -s scripts/legislation -p 'test_*.py'`.
4. Rode `python3 scripts/legislation/bootstrap.py /diretorio/das/fontes /tmp/bootstrap.sql`.
5. Confira contagens, amostras, notas e hashes antes de aplicar pelo mecanismo de migrações do projeto. O bootstrap cria tabelas novas: não é um atualizador e não deve ser reaplicado em tabelas existentes.

A importação exclui redações explicitamente tachadas, preserva as notas do texto compilado e rejeita numeração duplicada dentro da mesma seção. Não certifica vigência atual, efeitos futuros, constitucionalidade ou aplicabilidade ao caso. `status_vigencia` inicia como `nao_verificada`; as tabelas não têm acesso público ou de clientes autenticados nesta etapa.

Uma nova coleta requer comparação jurídica e uma migração/importação específica, nunca sobrescrita automática. O repositório ctresb/leis é referência secundária; esta carga utiliza somente o Planalto.

Etapas 2 (integração na Bancada) e 3 (consulta pública) dependem de aprovação separada do proprietário. Nenhum gerador existente foi modificado.
