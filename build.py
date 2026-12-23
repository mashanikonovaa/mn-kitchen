# Python-копия prototype-site/build.mjs (на машине нет Node.js)
import pathlib, re, shutil, sys
root = pathlib.Path(sys.argv[1])
frag = (root/'src/prototype.html').read_text(encoding='utf-8')
assert 'id="mn-kitchen-v3"' in frag and '__MN_ATLAS__' not in frag
bm = (root/'build.mjs').read_text(encoding='utf-8')
def const(name):
    m = re.search(r"const %s = (`|')(.*?)\1;" % name, bm, re.S); return m.group(2)
icons = (root/'src/vendor/icons.js').read_text(encoding='utf-8')
fonts = (root/'src/vendor/fonts.css').read_text(encoding='utf-8')
for name in ['pantry', 'memory', 'week']:
    slot = f'/*{name.upper()}*/'
    assert frag.count(slot) == 1, f'Нет места под {name}.js'
    frag = frag.replace(slot, (root/f'src/{name}.js').read_text(encoding='utf-8'))
known = set(re.search(r'const iconAndAliases = \{ (.*?) \};', icons).group(1).split(', '))
used = {a or b for a, b in re.findall(r'data-lucide="([a-z0-9-]+)"|\bicon\(\'([a-z0-9-]+)\'\)', frag)}
missing = {n for n in used if ''.join(p.capitalize() for p in n.split('-')) not in known}
assert not missing, f'Добавь иконки в src/vendor/icons.js: {missing}'
page, n = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', lambda m: f'<style>{fonts}</style>', frag)
assert n == 1, 'Не найдена ссылка на Google Fonts в prototype.html'
title = const('title'); icon = const('icon'); base = const('base'); tail = const('tail').replace('${iconSource}', icons)
desc = re.search(r'<meta name="description" content="(.*?)">', bm).group(1)
html = f'<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="description" content="{desc}"><meta name="robots" content="noindex,nofollow"><title>{title}</title>{icon}{base}</head><body>{page}{tail}</body></html>'
artifact = f'<title>{title}</title><meta name="claude:viewport-fit-sides" content="cover">{base}{frag}{tail}'
(root/'dist').mkdir(exist_ok=True); (root/'docs').mkdir(exist_ok=True)
for d in ['dist', 'docs']: shutil.copytree(root/'src/fonts', root/d/'fonts', dirs_exist_ok=True, copy_function=shutil.copyfile)
# docs/index.html собирает recipes/build_app.py --release: он подставляет рецепты в dist/index.html
(root/'dist/index.html').write_text(html, encoding='utf-8')
(root/'dist/artifact.html').write_text(artifact, encoding='utf-8')
(root/'docs/.nojekyll').write_text('', encoding='utf-8')
print('built', len(html.encode()), 'bytes')
