# Python-копия prototype-site/build.mjs (на машине нет Node.js)
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
frag = (root/'src/prototype.html').read_text(encoding='utf-8')
assert 'id="mn-kitchen-v3"' in frag and '__MN_ATLAS__' not in frag
bm = (root/'build.mjs').read_text(encoding='utf-8')
def const(name):
    m = re.search(r"const %s = (`|')(.*?)\1;" % name, bm, re.S); return m.group(2)
title = const('title'); icon = const('icon'); base = const('base'); tail = const('tail')
desc = re.search(r'<meta name="description" content="(.*?)">', bm).group(1)
html = f'<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="description" content="{desc}"><meta name="robots" content="noindex,nofollow"><title>{title}</title>{icon}{base}</head><body>{frag}{tail}</body></html>'
artifact = f'<title>{title}</title><meta name="claude:viewport-fit-sides" content="cover">{base}{frag}{tail}'
(root/'dist').mkdir(exist_ok=True); (root/'docs').mkdir(exist_ok=True)
for p in ['src/index.html','dist/index.html','docs/index.html']: (root/p).write_text(html, encoding='utf-8')
(root/'dist/artifact.html').write_text(artifact, encoding='utf-8')
(root/'docs/.nojekyll').write_text('', encoding='utf-8')
print('built', len(html.encode()), 'bytes')
