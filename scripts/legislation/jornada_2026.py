"""EC 141/2026, Decreto 13.173/2026 e Portaria MTE 2.041/2026: gera a migração revisável.

Uso: python3 scripts/legislation/jornada_2026.py /dir/das/fontes /tmp/saida.sql
Fontes salvas fora do projeto: emc141.html e d13173.html (Planalto), p2041.pdf (texto
compilado do MTE) e p2041.md (texto extraído do mesmo PDF). Nunca grava no banco.
Só insere normas novas: não atualiza nem sobrescreve artigos já importados.
"""
import hashlib
import json
import re
import sys
from pathlib import Path
from bs4 import BeautifulSoup
from parse import clean

CAPTURA = '2026-12-15T12:00:00Z'
NORMAS = {
    'ec141': ('Emenda Constitucional nº 141, de 2026', 'EC 141/2026', 'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc141.htm', 'emc141.html'),
    'd13173': ('Decreto nº 13.173, de 2026', '13.173/2026', 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D13173.htm', 'd13173.html'),
    'p2041': ('Portaria MTE nº 2.041, de 2026', 'MTE 2.041/2026', 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/Portaria2041de19denovembrode2026compiladaem11.12.26.pdf', 'p2041.pdf'),
}
OBS = {
    'ec141': 'Cópia do texto publicado pelo Planalto. A captura não certifica vigência nem aplicabilidade temporal.',
    'd13173': 'Cópia do texto publicado pelo Planalto. A captura não certifica vigência nem aplicabilidade temporal.',
    'p2041': 'Cópia do texto compilado pelo MTE em 11/12/2026, com as alterações das Portarias MTE 2.141 e 2.184, de 2026. A captura não certifica vigência nem aplicabilidade temporal.',
}
ARTIGO = re.compile(r'^Art\.\s*(\d+)\s*[º°o]?\.?(?=\s)')
ROTULO = re.compile(r'^(§\s*\d+º|Parágrafo único|[IVXLC]+\s*-)')
FIM = re.compile(r'^(Brasília,|LUIZ MARINHO|Este texto não substitui)')


def paragrafos_html(html):
    soup = BeautifulSoup(html, 'html.parser')
    for el in list(soup.select('strike, s, del, [style*="line-through"], script, style')):
        if el.parent is not None:
            el.decompose()
    return [t for t in (clean(p.get_text()) for p in soup.find_all('p') if not p.find_parent('p')) if t]


def paragrafos_md(md):
    # O PDF compilado traz a redação substituída tachada (~~...~~): ela nunca entra.
    md = re.sub(r'~~[^~]*~~(?:\s*-\s*(?=~~))?', ' ', md.replace('**', ''))
    saida, iniciou = [], False
    for bloco in re.split(r'\n\s*\n', md):
        t = clean(bloco).replace('\\.', '.').strip('_')
        if not t or t == '* * *' or t.startswith('#'):
            continue
        # Espaços e hífen perdidos na extração do PDF, conferidos contra o original.
        t = re.sub(r'^([IVXLC]+)\s*-\s*', r'\1 - ', t)
        for de, para in (('mêscalendário', 'mês-calendário'), ('Seção1,', 'Seção 1,'), ('de3 de dezembro', 'de 3 de dezembro'), ('página207)', 'página 207)')):
            t = t.replace(de, para)
        iniciou = iniciou or bool(ARTIGO.match(t))
        if iniciou and saida and not (ARTIGO.match(t) or ROTULO.match(t) or FIM.match(t)):
            saida[-1] += ' ' + t  # continuação após quebra de página
        else:
            saida.append(t)
    return saida


def artigos(paragrafos, codigo, url):
    lista, atual = [], None
    for t in paragrafos:
        if FIM.match(t):
            if lista:
                break
            continue
        m = ARTIGO.match(t)
        if m:
            atual = {'numero': m[1], 'caput': t, 'dispositivos': []}
            lista.append(atual)
        elif atual:
            atual['dispositivos'].append(t)
    for a in lista:
        # Redação substituída: fica só o dispositivo com a nota "(Redação dada pela ...)".
        novos = {ROTULO.match(d)[1] for d in a['dispositivos'] if ROTULO.match(d) and '(Redação dada pela' in d}
        vistos, filtrados = set(), []
        for d in a['dispositivos']:
            r = ROTULO.match(d)
            chave = r[1] if r else None
            if chave in novos and '(Redação dada pela' not in d:
                continue
            filtrados.append(d)
        a['dispositivos'] = filtrados
        a['texto'] = '\n\n'.join([a['caput'], *a['dispositivos']])
        a['texto_sha256'] = hashlib.sha256(a['texto'].encode()).hexdigest()
        a['fonte_url'] = url + (f"#art{a['numero']}" if codigo != 'p2041' else '')
    numeros = [a['numero'] for a in lista]
    if numeros != [str(i) for i in range(1, len(lista) + 1)]:
        raise ValueError(f'{codigo}: numeração inesperada {numeros}')
    return lista


def literal(v):
    return "'" + str(v).replace("'", "''") + "'"


def build(pasta):
    pasta, sql, tudo = Path(pasta), [], {}
    for codigo, (titulo, ident, url, arquivo) in NORMAS.items():
        bruto = (pasta / arquivo).read_bytes()
        if codigo == 'p2041':
            pars = paragrafos_md((pasta / 'p2041.md').read_text())
        else:
            pars = paragrafos_html(bruto.decode('latin-1'))
        linhas = artigos(pars, codigo, url)
        tudo[codigo] = linhas
        sql.append('INSERT INTO public.legislacao_normas (codigo,titulo,identificacao,fonte_url,fonte_sha256,capturado_em,observacao) VALUES ('
                   + ','.join(map(literal, [codigo, titulo, ident, url, hashlib.sha256(bruto).hexdigest(), CAPTURA, OBS[codigo]])) + ');')
        valores = ['(' + ','.join(map(literal, [codigo, 'principal', a['numero'], a['caput'], json.dumps(a['dispositivos'], ensure_ascii=False), a['texto'], a['texto_sha256'], a['fonte_url']])) + ')' for a in linhas]
        sql.append('INSERT INTO public.legislacao_artigos (norma_codigo,secao,numero,caput,dispositivos,texto,texto_sha256,fonte_url) VALUES\n' + ',\n'.join(valores) + ';')
    return '\n'.join(sql) + '\n', tudo


if __name__ == '__main__':
    texto, tudo = build(sys.argv[1])
    Path(sys.argv[2]).write_text(texto)
    print({k: len(v) for k, v in tudo.items()})
