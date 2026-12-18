"""Adds provisions of one official Planalto page to the editorial source capture.

Usage: python3 scripts/editorial/capture_source.py <html file> <norm code> <article> [<article> ...]
Deterministic: same parser as scripts/legislation, no AI. Fails closed when an article is
missing, duplicated or already captured; never overwrites an existing provision.
"""
import hashlib, json, sys
from datetime import datetime, timezone
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'legislation'))
from parse import SOURCES, parse_html

def main(html_path, code, numbers):
    html = Path(html_path).read_text(encoding='utf-8')
    page_hash = hashlib.sha256(html.encode('utf-8')).hexdigest()
    rows = {r['numero']: r for r in parse_html(html, code)}
    target = Path(__file__).resolve().parent / 'sources.json'
    sources = json.loads(target.read_text(encoding='utf-8'))
    captured = datetime.now(timezone.utc).isoformat(timespec='seconds')
    for n in numbers:
        if n not in rows:
            raise SystemExit(f'{code}, art. {n}: not found in the official page; nothing saved')
        if any(s['norma'] == code and s['numero'] == n for s in sources):
            raise SystemExit(f'{code}, art. {n}: already captured; a new capture needs explicit review')
        r = rows[n]
        sources.append({'capturado_em': captured, 'fonte_url': SOURCES[code][2], 'norma': code, 'numero': n,
                        'texto': r['texto'], 'texto_sha256': r['texto_sha256'], 'pagina_sha256': page_hash})
    target.write_text(json.dumps(sources, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'page_sha256': page_hash, 'articles_in_page': len(rows), 'saved': numbers, 'total': len(sources)}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
