import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';

const html = await readFile(new URL('./src/index.html', import.meta.url), 'utf8');
if (!html.includes('id="mn-kitchen-v3"') || html.includes('__MN_ATLAS__')) throw new Error('Incomplete prototype');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((source, i) => new Script(source, {filename: `script-${i}.js`}));
if (process.argv.includes('--check')) {
  console.log(`Checked ${scripts.length} scripts and required markup.`);
} else {
  await mkdir(new URL('./dist/', import.meta.url), {recursive:true});
  await writeFile(new URL('./dist/index.html', import.meta.url), html);
  console.log(`Built dist/index.html (${Buffer.byteLength(html)} bytes).`);
}
