// Is the new version better? Two versions of the same frames side by side for somebody who does not know which one is new.
//
// node pairs.mjs <old review folder> <new review folder> <out folder> [frame ...]
//
// Takes every frame both folders have (gate-1.png, gate-2.png from review.mjs, gate-1-2.5.png from film.mjs --at; or only the ones you name), leaves out the ones that look the same, and writes
//   out/a/pair1.jpg ...   the pairs, left and right by a coin
//   out/b/pair1.jpg ...   the same pairs with the sides swapped, for a second critic
//   out/key.txt           which side is new; do not show it to a critic
// Give each critic one folder and the question in references/critic.md#better-or-only-different. A change counts when both choose it; when they choose different versions it was habit (one side looks nicer) or does not matter.
import { createRequire } from 'node:module';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { changed } from './metrics.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [older, newer, out, ...only] = process.argv.slice(2);
if (!older || !newer || !out) { console.error('Usage: node pairs.mjs <old review folder> <new review folder> <out folder> [frame ...]'); process.exit(1); }
const frames = async d => (await readdir(resolve(d)).catch(() => { console.error('Cinema Deck: there is no folder ' + d + '.'); process.exit(1); })).filter(f => /^[a-z][\w-]*-\d+(\.\d+)?\.png$/.test(f) && !/^(cut|strip|compare)-/.test(f));
const have = new Set(await frames(newer)), both = (await frames(older)).filter(f => have.has(f) && (!only.length || only.some(o => f === o || f === o + '.png' || f.replace(/-\d+(\.\d+)?\.png$/, '') === o))).sort();
if (!both.length) { console.error('Cinema Deck: the two folders have no frame in common' + (only.length ? ' with the name ' + only.join(', ') : '') + '.'); process.exit(1); }
const label = f => f.replace('.png', '').replace(/-(\d+)-([\d.]+)$/, ' · beat $1, second $2').replace(/-(\d+)$/, ' · beat $1');   // gate-1.png from review.mjs, gate-1-2.5.png from film.mjs --at
const coin = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 13) & 1; };   // the same frame always lands on the same side

const differ = await changed(both.map(f => [join(resolve(older), f), join(resolve(newer), f)]));
const browser = await chromium.launch({ chromiumSandbox: process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0 }), page = await browser.newPage(), key = []; let n = 0, same = 0;
try {
  for (const d of ['a', 'b']) await mkdir(join(resolve(out), d), { recursive: true });
  for (const [i, f] of both.entries()) {
    if (differ[i] < .015) { same++; continue; }
    const [A, B] = await Promise.all([older, newer].map(async d => 'data:image/png;base64,' + (await readFile(join(resolve(d), f))).toString('base64')));
    const right = coin(f), name = 'pair' + ++n + '.jpg';   // right: the new one stands on the right in folder a
    for (const d of ['a', 'b']) { const pair = right === (d === 'a' ? 1 : 0) ? [A, B] : [B, A];
      const jpg = await page.evaluate(async srcs => { const ims = await Promise.all(srcs.map(async s => { const im = new Image(); im.src = s; await im.decode(); return im; })), w = 960, h = Math.round(960 * ims[0].height / ims[0].width), c = document.createElement('canvas'); c.width = w * 2 + 12; c.height = h + 40;
        const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; ims.forEach((im, i) => { g.drawImage(im, i * (w + 12), 0, w, h); g.fillStyle = '#fff'; g.font = '26px sans-serif'; g.fillText('LR'[i], i * (w + 12) + w / 2 - 8, h + 30); }); return c.toDataURL('image/jpeg', .92).split(',')[1]; }, pair);
      await writeFile(join(resolve(out), d, name), Buffer.from(jpg, 'base64')); }
    key.push(name + '  ' + label(f) + '  new: ' + (right ? 'R' : 'L') + ' in a, ' + (right ? 'L' : 'R') + ' in b');
  }
} finally { await browser.close(); }
await writeFile(join(resolve(out), 'key.txt'), key.join('\n') + '\n');
console.log(n + ' pairs in ' + join(out, 'a') + ' and, with the sides swapped, in ' + join(out, 'b') + (same ? '; ' + same + ' frames look the same and were left out' : '') + '. Which side is new: key.txt');
