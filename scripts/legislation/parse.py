"""Deterministic Planalto snapshot parser. No AI or legal applicability inference."""
import hashlib
import re
from bs4 import BeautifulSoup

SOURCES = {
    'cf': ('Constituição Federal', '1988', 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicaocompilado.htm'),
    'cpc': ('Código de Processo Civil', '13.105/2015', 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm'),
    'cc': ('Código Civil', '10.406/2002', 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm'),
    'clt': ('Consolidação das Leis do Trabalho', '5.452/1943', 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm'),
    'cdc': ('Código de Defesa do Consumidor', '8.078/1990', 'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm'),
    'oab': ('Estatuto da Advocacia e da OAB', '8.906/1994', 'https://www.planalto.gov.br/ccivil_03/leis/l8906.htm'),
    'cp': ('Código Penal', '2.848/1940', 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm'),
    'cpp': ('Código de Processo Penal', '3.689/1941', 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689compilado.htm'),
    'inq': ('Lei do Inquilinato', '8.245/1991', 'https://www.planalto.gov.br/ccivil_03/leis/l8245.htm'),
    'l9099': ('Lei dos Juizados Especiais', '9.099/1995', 'https://www.planalto.gov.br/ccivil_03/leis/l9099.htm'),
}
ARTICLE = re.compile(r'^Art(?:\.\s*)*\s*(\d+(?:\.\d{3})*)(?:\s*[º°o])?((?:-[A-Za-z])+(?=[\s.]|$))?(?=[\s.\-–:]|$)', re.I)
DEVICE = re.compile(r'^(?:§|Par[áa]grafo\s+[úu]nico|[IVXLCDM]+\s*[-–—.]|[a-z]\))', re.I)

def clean(text):
    return re.sub(r'\s+', ' ', text.replace('\u00ad', '')).strip()

def parse_html(html, code):
    soup = BeautifulSoup(html, 'html.parser')
    # Old redactions must never silently become the current snapshot.
    for el in list(soup.select('strike, s, del, [style*="line-through"], script, style')):
        if el.parent is not None:
            el.decompose()
    articles, current = [], None
    section = 'principal'
    started = code != 'clt'
    for p in soup.find_all('p'):
        if p.find_parent('p'):
            continue
        text = clean(p.get_text())
        if not text:
            continue
        if code == 'clt' and text.upper() == 'CONSOLIDAÇÃO DAS LEIS DO TRABALHO':
            started = True
            current = None
            continue
        if not started:
            continue
        if code == 'cf' and p.find('a', attrs={'name': 'adct'}):
            section, current = 'adct', None
            continue
        m = ARTICLE.match(text)
        if m:
            number = m[1].replace('.', '') + (m[2].upper() if m[2] else '')
            anchors = [a.get('name') or a.get('id') for a in p.select('a[name], a[id]')]
            anchor = next((a for a in anchors if re.match(r'^(?:adct)?art\d', a, re.I)), None)
            current = {'norma_codigo': code, 'secao': section, 'numero': number,
                       'caput': text, 'dispositivos': [], 'fonte_url': SOURCES[code][2] + ('#' + anchor if anchor else '')}
            articles.append(current)
        elif current and (DEVICE.match(text) or text.startswith('(')):
            current['dispositivos'].append(text)
        elif current:
            # Section headings and signatures must not leak into the last article.
            current = None
    seen = set()
    for a in articles:
        key = (a['secao'], a['numero'])
        if key in seen:
            raise ValueError(f'{code}: duplicate article {key}; review source before import')
        seen.add(key)
        a['texto'] = '\n\n'.join([a['caput'], *a['dispositivos']])
        a['texto_sha256'] = hashlib.sha256(a['texto'].encode()).hexdigest()
    if not articles:
        raise ValueError(f'{code}: no articles found')
    return articles
