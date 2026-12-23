import { readFile, mkdir, writeFile, cp } from 'node:fs/promises';
import { Script } from 'node:vm';
const source = await readFile(new URL('./src/prototype.html', import.meta.url), 'utf8');
if (source.split('/*PANTRY*/').length !== 2) throw new Error('No slot for pantry.js');
const pantry = await readFile(new URL('./src/pantry.js', import.meta.url), 'utf8');
const fragment = source.replace('/*PANTRY*/', () => pantry);
if (!fragment.includes('id="mn-kitchen-v3"') || fragment.includes('__MN_ATLAS__')) throw new Error('Incomplete prototype');
const scripts = [...fragment.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((source, i) => new Script(source, {filename: `script-${i}.js`}));
// Иконки встраиваются в страницу, шрифты лежат рядом в fonts/: приложение не зависит от unpkg и Google Fonts.
const iconSource = await readFile(new URL('./src/vendor/icons.js', import.meta.url), 'utf8');
const fontCss = await readFile(new URL('./src/vendor/fonts.css', import.meta.url), 'utf8');
const fontLink = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/;
if (!fontLink.test(fragment)) throw new Error('Google Fonts link not found in prototype.html');
const pascal = n => n.split('-').map(p => p[0].toUpperCase() + p.slice(1)).join('');
const known = new Set(iconSource.match(/const iconAndAliases = \{ (.*?) \};/)[1].split(', '));
const used = [...fragment.matchAll(/data-lucide="([a-z0-9-]+)"|\bicon\('([a-z0-9-]+)'\)/g)].map(m => m[1] || m[2]);
const missing = [...new Set(used)].filter(n => !known.has(pascal(n)));
if (missing.length) throw new Error(`Add icons to src/vendor/icons.js: ${missing.join(', ')}`);
const title = 'Прототип MN Kitchen';
const icon = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23273413'/%3E%3Ctext x='16' y='23' text-anchor='middle' font-family='sans-serif' font-weight='900' font-size='19' fill='%23DFEF87'%3Emn%3C/text%3E%3C/svg%3E">`;
const base = `<style>html,body{margin:0;background:#E0E6D8}@media(min-width:640px){html,body{background:#FFFFFF}}button,input,select,textarea{font:inherit}svg{flex-shrink:0}</style>`;
const tail = `<script>${iconSource}lucide.createIcons({attrs:{width:20,height:20}});</script><script async src="https://telegram.org/js/telegram-web-app.js" onload="Telegram.WebApp.ready();Telegram.WebApp.expand()"></script>`;
const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="description" content="Неделя еды за 2–3 готовки, список покупок с суммой и блюда из того, что есть дома: прототип MN Kitchen."><meta name="robots" content="noindex,nofollow"><title>${title}</title>${icon}${base}</head><body>${fragment.replace(fontLink, () => `<style>${fontCss}</style>`)}${tail}</body></html>`;
// Тот же прототип для публикации как Artifact: без doctype/head, их добавит хостинг.
const artifact = `<title>${title}</title><meta name="claude:viewport-fit-sides" content="cover">${base}${fragment}${tail}`;
if (process.argv.includes('--check')) console.log(`Checked ${scripts.length} scripts and required markup.`);
else {
 await mkdir(new URL('./dist/', import.meta.url), {recursive:true});
 await mkdir(new URL('./docs/', import.meta.url), {recursive:true});
 for (const dir of ['dist', 'docs']) await cp(new URL('./src/fonts/', import.meta.url), new URL(`./${dir}/fonts/`, import.meta.url), {recursive:true});
 await writeFile(new URL('./src/index.html', import.meta.url), html);
 await writeFile(new URL('./dist/index.html', import.meta.url), html);
 await writeFile(new URL('./dist/artifact.html', import.meta.url), artifact);
 // docs/ публикует GitHub Pages (ветка main, папка /docs); .nojekyll отключает обработку Jekyll.
 await writeFile(new URL('./docs/index.html', import.meta.url), html);
 await writeFile(new URL('./docs/.nojekyll', import.meta.url), '');
 console.log(`Built dist/index.html (${Buffer.byteLength(html)} bytes), dist/artifact.html and docs/index.html.`);
}
