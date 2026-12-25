// A deck as a film to read: every beat second by second, with the times and with what is said.
//
// node film.mjs deck.html film/ [scene ...] [--step .5] [--size 640x360]
// node film.mjs deck.html look/ chain --at 1:0,1:2.6,2:1.4      only these moments (beat:second), 960x540, one file each and look/chain-at.png:
//                                                             the quick look while you build. cut:.5 is the middle of the cut into the scene (0 the old picture, 1 the new one)
//
// Writes one sheet per scene (film/<scene>.png) and film/film.md: for every beat its length, headline, notes and the stretches in which something happens.
// Frames in which nothing has changed since the last one are left out; the label then says how long the picture stands.
// For: writing the script of a deck that exists (references/script.md), and checking a built scene against its script.
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const args = process.argv.slice(2), take = (name, or) => { const i = args.indexOf(name); return i < 0 ? or : args.splice(i, 2)[1]; };
const at = take('--at', ''), step = Number(take('--step', '.5')), size = take('--size', at ? '960x540' : '640x360').split('x').map(Number), [deck, out = 'film', ...only] = args;
if (!deck || !existsSync(deck) || !(step > 0)) { console.error('Usage: node film.mjs deck.html film/ [scene ...] [--step .5] [--size 640x360]'); process.exit(1); }
await mkdir(resolve(out), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async o => { const p = await (await browser.newContext({ offline: true, ...o })).newPage(); p.setDefaultTimeout(9e5); return p; };
const page = await open({ viewport: { width: size[0], height: size[1] } }), eye = await open(), print = await open({ viewport: { width: 1840, height: 900 } });
await eye.evaluate(() => { let prev = null; window.diff = async b64 => { const im = new Image(); im.src = 'data:image/jpeg;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(160, 90).getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 160, 90); const a = g.getImageData(0, 0, 160, 90).data, f = new Float64Array(144); if (prev) for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) { const i = (y * 160 + x) * 4; f[(y / 10 | 0) * 16 + (x / 10 | 0)] += Math.max(Math.abs(a[i] - prev[i]), Math.abs(a[i + 1] - prev[i + 1]), Math.abs(a[i + 2] - prev[i + 2])) / 25500; } const first = !prev; prev = a; return first ? 1 : Math.max(...f); }; });   // the field that changed most: a small thing that leaves counts, too
const said = new Set(); for (const k of ['console', 'pageerror']) page.on(k, m => { if (k === 'console' && m.type() !== 'error') return; const t = String(m.text?.() ?? m.stack ?? m).slice(0, 1500); if (!said.has(t)) { said.add(t); console.error('In the deck: ' + t); } });   // a shader that does not compile stays black without a word
await page.goto(pathToFileURL(resolve(deck)).href + '?headless'); await page.waitForFunction(() => window.ready === true);
const scenes = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.map(b => ({ dur: b.dur, delay: b.delay || 0, notes: b.notes || '' })) }))), unknown = only.filter(id => !scenes.some(s => s.id === id));
if (unknown.length) { console.error('No scene ' + unknown.join(', ') + '. The deck has: ' + scenes.map(s => s.id).join(', ')); await browser.close(); process.exit(1); }
if (at) { const id = only[0] || scenes[0].id, cells = [], beats = scenes.find(s => s.id === id).beats;
  for (const m of at.split(',')) { const cut = m.startsWith('cut:'), [b, t = beats[b - 1]?.dur] = m.split(':').map(Number), fault = cut ? (!(t >= 0 && t <= 1) ? 'cut:0 to cut:1' : scenes[0].id === id ? 'no cut leads into the first scene.' : '') : !beats[b - 1] || !(t >= 0) ? 'beat:second, ' + id + ' has ' + beats.length + ' beats.' : '';
    if (fault) { console.error('--at ' + m + ': ' + fault); process.exitCode = 1; continue; }
    if (cut) await page.evaluate(([id, x]) => window.__deck.test.trans(id, x), [id, t]); else await page.evaluate(([id, i, t]) => window.__deck.test.seek(id, i, t), [id, b - 1, Math.max(t, .001)]);
    const png = await page.screenshot(), file = join(out, id + '-' + (cut ? 'cut' : b) + '-' + t + '.png'); await writeFile(resolve(file), png); cells.push(`<figure><img src="data:image/png;base64,${png.toString('base64')}"><figcaption>${cut ? 'cut · ' + Math.round(t * 100) + ' %' : 'beat ' + b + ' · ' + t + ' s'}</figcaption></figure>`); console.log(file); }
  await print.setContent(`<style>body{margin:0;padding:10px;background:#111;color:#ddd;font:15px system-ui}figure{display:inline-block;margin:0 8px 8px 0;width:890px}img{width:890px;display:block}</style>${cells.join('')}`); await print.waitForFunction(() => [...document.images].every(i => i.complete)); await print.screenshot({ path: join(resolve(out), id + '-at.png'), fullPage: true }); console.log(join(out, id + '-at.png')); await browser.close(); process.exit(); }
const esc = s => String(s).replace(/[&<]/g, c => c === '&' ? '&amp;' : '&lt;'), md = ['# Film of ' + deck.replace(/^.*[\\/]/, ''), ''];
for (const s of scenes) { if (only.length && !only.includes(s.id)) continue; const cells = []; md.push('## ' + s.id, '');
  for (const [i, b] of s.beats.entries()) { const end = b.delay + b.dur + 1, shots = []; let still = null; const moves = [];
    for (let t = i ? .05 : .3, k = 0; t <= end + 1e-6; t = Math.min(end, ++k * step + (i ? .05 : .3)) || end) {
      await page.evaluate(([id, i, t]) => window.__deck.test.seek(id, i, t), [s.id, i, t]); const jpg = (await page.screenshot({ type: 'jpeg', quality: 86 })).toString('base64'), d = await eye.evaluate(x => diff(x), jpg);
      if (d > .035) moves.push(t); if (!shots.length || d > .035 || t >= end) { if (still) shots.at(-1).until = still; shots.push({ t, jpg }); still = null; } else still = t; if (t >= end) break; }
    cells.push(`<h2>${esc(s.id)} · beat ${i + 1} · ${b.dur.toFixed(1)} s</h2>` + shots.map(x => `<figure><img src="data:image/jpeg;base64,${x.jpg}"><figcaption>${x.t.toFixed(1)} s${x.until ? ' · stands until ' + x.until.toFixed(1) + ' s' : ''}</figcaption></figure>`).join(''));
    const runs = []; for (const t of moves) { const r = runs.at(-1); if (r && t - r[1] < step * 1.6) r[1] = t; else runs.push([Math.max(0, t - step), t]); }
    md.push(`### Beat ${i + 1}, ${b.dur.toFixed(1)} s`, '', 'Something happens: ' + (runs.map(r => r.map(v => v.toFixed(1)).join(' to ') + ' s').join(', ') || 'nothing'), '', ...(b.notes ? ['Notes: ' + b.notes.replace(/\s+/g, ' '), ''] : [])); }
  await print.setContent(`<style>body{margin:0;padding:16px;background:#111;color:#ddd;font:15px system-ui}h2{font-size:18px;margin:14px 0 8px}figure{display:inline-block;margin:0 8px 10px 0;width:352px}img{width:352px;display:block}</style>${cells.join('')}`); await print.waitForFunction(() => [...document.images].every(i => i.complete)); await print.screenshot({ path: join(resolve(out), s.id + '.png'), fullPage: true }); console.log(join(out, s.id + '.png')); }
await writeFile(join(resolve(out), 'film.md'), md.join('\n') + '\n'); await browser.close();
