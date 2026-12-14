"""Extract only official public text from the reviewed migration, never execute SQL.

The input is the deterministic Planalto snapshot already imported by this project.
Run from project root: python3 scripts/legislation/public_snapshot.py
Changing the capture requires review; a build never downloads or queries live data.
"""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'drizzle/migrations/0004_nucleo_normativo_etapa_um.sql'
CAPTURED_AT = '2026-12-11T20:56:51.350121Z'  # verified legislacao_normas capture
MAX_ARTICLES = 1200
THIN_LIMIT = 150  # substantive characters; amendment notes in parentheses do not count
SELECTED = {'cpc': {'300', '335', '1009', '1003'}, 'cc': {'186', '927', '406'}, 'cf': {'5'}}


def extract(sql):
    quoted = r"'((?:[^']|'')*)'"
    pattern = re.compile(r'\(' + ','.join([quoted] * 8) + r'\)', re.S)
    articles = []
    seen = set()
    for match in pattern.finditer(sql):
        code, section, number, caput, devices, text, sha, url = [v.replace("''", "'") for v in match.groups()]
        if section != 'principal' or not (code == 'clt' or number in SELECTED.get(code, set())):
            continue
        if hashlib.sha256(text.encode()).hexdigest() != sha:
            raise ValueError(f'Invalid text hash: {code}/{number}')
        key = (code, number.lower())
        if key in seen:
            raise ValueError(f'Duplicate: {key}')
        seen.add(key)
        if not url.startswith('https://www.planalto.gov.br/'):
            raise ValueError('Non-official source')
        articles.append({'norma': code, 'numero': number, 'texto': text, 'fonte_url': url,
                         'texto_sha256': sha, 'capturado_em': CAPTURED_AT})
    if not 500 < len(articles) <= MAX_ARTICLES:
        raise ValueError('Unexpected snapshot size')
    return articles


def substantive_length(text):
    """Length of the provision itself, without notes such as (Revogado pela Lei ...)."""
    previous = None
    while previous != text:
        previous = text
        text = re.sub(r'\([^()]*\)', '', text)
    return len(re.sub(r'\s+', ' ', text).strip())


def is_thin(text):
    return substantive_length(text) < THIN_LIMIT


if __name__ == '__main__':
    articles = extract(SOURCE.read_text())
    catalog = [{**{k: v for k, v in a.items() if k != 'texto'}, 'raso': is_thin(a['texto'])} for a in articles]
    for name, data in [('legislacaoSnapshot.json', articles), ('legislacaoCatalog.json', catalog)]:
        (ROOT / 'src/seo' / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(articles)} official articles, hashes verified')