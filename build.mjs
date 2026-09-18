import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';
const fragment = await readFile(new URL('./src/prototype.html', import.meta.url), 'utf8');
if (!fragment.includes('id="mn-kitchen-v3"') || fragment.includes('__MN_ATLAS__')) throw new Error('Incomplete prototype');
const scripts = [...fragment.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((source, i) => new Script(source, {filename: `script-${i}.js`}));
const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Что приготовить из остатков, персональный план и покупки — прототип MN Kitchen."><meta name="robots" content="noindex,nofollow"><title>MN Kitchen — MVP</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2313874b'/%3E%3Ctext x='16' y='23' text-anchor='middle' font-family='sans-serif' font-size='21' fill='white'%3Em%3C/text%3E%3C/svg%3E"><style>:root{color-scheme:light;background:#fff}body{margin:0;background:#fff}button,input,select,textarea{font:inherit}svg{flex-shrink:0}</style></head><body>${fragment}<script src="https://unpkg.com/lucide@1.17.0/dist/umd/lucide.js" onload="lucide.createIcons({attrs:{width:20,height:20}})"></script></body></html>`;
if (process.argv.includes('--check')) console.log(`Checked ${scripts.length} scripts and required markup.`);
else {
 await mkdir(new URL('./dist/', import.meta.url), {recursive:true});
 await writeFile(new URL('./src/index.html', import.meta.url), html);
 await writeFile(new URL('./dist/index.html', import.meta.url), html);
 console.log(`Built dist/index.html (${Buffer.byteLength(html)} bytes).`);
}
