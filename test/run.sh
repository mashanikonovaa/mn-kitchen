#!/bin/sh
# Проверка подбора по холодильнику, памяти и синтаксиса страницы. На маке нет Node.js, поэтому гоняем встроенным osascript.
cd "$(dirname "$0")" || exit 1
cat ../src/pantry.js pantry.test.js | osascript -l JavaScript - || exit 1
cat ../src/memory.js memory.test.js | osascript -l JavaScript - || exit 1
cat ../src/week.js week.test.js | osascript -l JavaScript - || exit 1
osascript -l JavaScript - "$PWD/../src/prototype.html" <<'JS'
function run([path]){
 ObjC.import('Foundation');
 const html=$.NSString.stringWithContentsOfFileEncodingError(path,$.NSUTF8StringEncoding,null).js;
 const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 scripts.forEach(x=>new Function(x));
 return `Синтаксис страницы в порядке, скриптов: ${scripts.length}`;
}
JS
