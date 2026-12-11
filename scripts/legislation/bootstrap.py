"""Prepare a reviewed-input migration; never writes to the database itself.
Usage: python3 scripts/legislation/bootstrap.py /tmp/nucleo-leis /tmp-output.sql
Install parser requirement: python3 -m pip install -r scripts/legislation/requirements.txt
"""
import hashlib
import json
import sys
from pathlib import Path
from parse import SOURCES, parse_html

def literal(value):
    return "'" + str(value).replace("'", "''") + "'"

SCHEMA = '''CREATE TABLE public.legislacao_normas (
 codigo text PRIMARY KEY,
 titulo text NOT NULL,
 identificacao text NOT NULL,
 fonte_url text NOT NULL,
 fonte_sha256 text NOT NULL,
 capturado_em timestamptz NOT NULL DEFAULT now(),
 status_vigencia text NOT NULL DEFAULT 'nao_verificada',
 observacao text NOT NULL DEFAULT 'Cópia do texto compilado. A captura não certifica vigência nem aplicabilidade temporal.'
);
GRANT ALL ON public.legislacao_normas TO service_role;
ALTER TABLE public.legislacao_normas ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.legislacao_normas IS 'Núcleo normativo interno, ainda não integrado aos geradores ou às páginas públicas. Sem leitura por anon/authenticated.';
CREATE TABLE public.legislacao_artigos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 norma_codigo text NOT NULL REFERENCES public.legislacao_normas(codigo),
 secao text NOT NULL,
 numero text NOT NULL,
 caput text NOT NULL,
 dispositivos jsonb NOT NULL DEFAULT '[]'::jsonb,
 texto text NOT NULL,
 texto_sha256 text NOT NULL,
 fonte_url text NOT NULL,
 status_vigencia text NOT NULL DEFAULT 'nao_verificada',
 search_tsv tsvector GENERATED ALWAYS AS (to_tsvector('portuguese'::regconfig, texto)) STORED,
 UNIQUE(norma_codigo, secao, numero)
);
GRANT ALL ON public.legislacao_artigos TO service_role;
ALTER TABLE public.legislacao_artigos ENABLE ROW LEVEL SECURITY;
CREATE INDEX legislacao_artigos_search_idx ON public.legislacao_artigos USING gin(search_tsv);
COMMENT ON COLUMN public.legislacao_artigos.status_vigencia IS 'Não inferir vigência, revogação ou correspondência de dispositivos pela presença de palavras ou pela data da captura.';
'''

def build(source_dir):
    sql = [SCHEMA]
    counts = {}
    for code, (title, identification, url) in SOURCES.items():
        html = (Path(source_dir) / f'{code}.html').read_text()
        rows = parse_html(html, code)
        counts[code] = len(rows)
        values = [code, title, identification, url, hashlib.sha256(html.encode()).hexdigest()]
        sql.append('INSERT INTO public.legislacao_normas (codigo,titulo,identificacao,fonte_url,fonte_sha256) VALUES (' + ','.join(map(literal, values)) + ');')
        for start in range(0, len(rows), 100):
            entries = []
            for row in rows[start:start+100]:
                vals = [code, row['secao'], row['numero'], row['caput'], json.dumps(row['dispositivos'],ensure_ascii=False), row['texto'], row['texto_sha256'], row['fonte_url']]
                entries.append('(' + ','.join(map(literal, vals)) + ')')
            sql.append('INSERT INTO public.legislacao_artigos (norma_codigo,secao,numero,caput,dispositivos,texto,texto_sha256,fonte_url) VALUES\n' + ',\n'.join(entries) + ';')
    return '\n'.join(sql), counts

if __name__ == '__main__':
    sql, counts = build(sys.argv[1])
    Path(sys.argv[2]).write_text(sql)
    print(json.dumps(counts))
