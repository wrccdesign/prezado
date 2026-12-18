"""Adds provisions of one official Planalto page to the editorial source capture.

Usage: python3 scripts/editorial/capture_source.py [--via intermediario] [--replace-intermediary]
       <html file> <norm code> <article> [<article> ...]
Deterministic: same parser as scripts/legislation, no AI. Fails closed when an article is
missing, duplicated or already captured; never overwrites a directly captured provision.

--via intermediario     the page was read through a reading service, not straight from Planalto.
                        The provision is marked so the review screen shows that condition.
--replace-intermediary  a direct capture replaces a provision marked 'intermediario'. The mark
                        goes away and the switch is recorded with its date in the provision.
"""
import hashlib, json, sys
from datetime import datetime, timezone
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'legislation'))
from parse import SOURCES, parse_html

def apply(sources, rows, code, numbers, page_hash, captured, via='direta', replace=False):
    """Returns the new capture list. Raises SystemExit without saving anything on any refusal."""
    if via not in ('direta', 'intermediario'):
        raise SystemExit(f'unknown provenance: {via}')
    if replace and via != 'direta':
        raise SystemExit('only a direct capture can replace an intermediary one')
    out = list(sources)
    for n in numbers:
        if n not in rows:
            raise SystemExit(f'{code}, art. {n}: not found in the official page; nothing saved')
        old = next((s for s in out if s['norma'] == code and s['numero'] == n), None)
        r = rows[n]
        new = {'capturado_em': captured, 'fonte_url': SOURCES[code][2], 'norma': code, 'numero': n,
               'texto': r['texto'], 'texto_sha256': r['texto_sha256'], 'pagina_sha256': page_hash}
        if via == 'intermediario':
            new['proveniencia'] = 'intermediario'
        if old is None:
            out.append(new)
            continue
        if not replace or old.get('proveniencia') != 'intermediario':
            raise SystemExit(f'{code}, art. {n}: already captured; a new capture needs explicit review')
        new['proveniencia_historico'] = old.get('proveniencia_historico', []) + [{
            'em': captured, 'de': 'intermediario', 'para': 'direta', 'captura_anterior': old['capturado_em'],
            'texto_sha256_anterior': old['texto_sha256'], 'pagina_sha256_anterior': old.get('pagina_sha256')}]
        out[out.index(old)] = new
    return out

def main(argv):
    via, replace, args = 'direta', False, []
    it = iter(argv)
    for a in it:
        if a == '--via': via = next(it, '')
        elif a == '--replace-intermediary': replace = True
        else: args.append(a)
    html_path, code, numbers = args[0], args[1], args[2:]
    html = Path(html_path).read_text(encoding='utf-8')
    page_hash = hashlib.sha256(html.encode('utf-8')).hexdigest()
    rows = {r['numero']: r for r in parse_html(html, code)}
    target = Path(__file__).resolve().parent / 'sources.json'
    sources = json.loads(target.read_text(encoding='utf-8'))
    captured = datetime.now(timezone.utc).isoformat(timespec='seconds')
    sources = apply(sources, rows, code, numbers, page_hash, captured, via, replace)
    target.write_text(json.dumps(sources, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'page_sha256': page_hash, 'articles_in_page': len(rows), 'saved': numbers, 'via': via, 'total': len(sources)}))

if __name__ == '__main__':
    main(sys.argv[1:])
