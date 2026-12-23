#!/usr/bin/env node
// The light board: shows the kit's light in every palette on the same white, grey and coloured things and measures the white ones.
//   node lightboard.mjs [outdir] [--check] [--palette hall,night]
// White must stay white: in the shade its blue may exceed its red by at most the palette's `cool` (kit.mjs, PALETTES). Prints one line per palette, writes
// board.png, and with --check exits 1 when a palette breaks the rule. Run it after every change to light.mjs or to a palette.
import { mkdir, writeFile, rm, mkdtemp, copyFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const only = opt('--palette'), check = args.includes('--check'), out = resolve(args.filter(a => !a.startsWith('--'))[0] || 'out/lightboard');
export const PALETTES = ['night', 'dusk', 'dawn', 'sunset', 'gold', 'hall', 'studio'];
const SLACK = 1.3;   // the film curve and the grade push colours a little further than the light itself

const { chromium } = createRequire(import.meta.url)('playwright');
await mkdir(out, { recursive: true });
const dir = await mkdtemp(join(tmpdir(), 'lightboard-')), names = only ? only.split(',') : PALETTES;
const topic = { title: 'Light board', locale: 'en', sequence: names, scenes: Object.fromEntries(names.map(n => [n, { title: n, module: './lightboard.js', options: { palette: n }, beats: [{ caption: '', notes: 'Light board.', seconds: 2 }] }])) };
await writeFile(join(dir, 'topic.json'), JSON.stringify(topic)); await copyFile(join(HERE, 'scenes/lightboard.js'), join(dir, 'lightboard.js'));
const built = spawnSync(process.execPath, [join(HERE, 'build.mjs'), join(dir, 'topic.json'), join(dir, 'board.html'), '--draft'], { encoding: 'utf8' });
if (built.status) { console.error(built.stdout + built.stderr); process.exit(1); }
const browser = await chromium.launch({ chromiumSandbox: process.getuid?.() !== 0, args: process.env.CINEMA_TEST_WEBGL === 'gpu' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ offline: true, viewport: { width: 960, height: 540 } })).newPage(), errors = [], shots = []; let bad = 0;
page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 1200)));
await page.goto('file://' + join(dir, 'board.html') + '?headless'); await page.waitForFunction(() => window.ready === true, null, { timeout: 120000, polling: 100 });
const probe = await (await browser.newContext()).newPage();
for (const n of names) {
  await page.evaluate(async id => { const d = window.__deck, b = d.scenes.find(s => s.id === id).beats[0]; await d.test.seek(id, 0, (b.delay || 0) + b.dur + .4); }, n);
  const png = await page.screenshot({ timeout: 120000 }), at = await page.evaluate(() => globalThis.__lightboard); shots.push([n, png]); await writeFile(join(out, n + '.png'), png);
  const px = await probe.evaluate(async ([src, at]) => { const i = new Image(); i.src = src; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0);
    const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, pick = ([x, y]) => { const d = g.getImageData(Math.round(x * i.width) - 3, Math.round(y * i.height) - 3, 7, 7).data, s = [0, 0, 0]; for (let k = 0; k < d.length; k += 4) for (let q = 0; q < 3; q++) s[q] += d[k + q] / (d.length / 4); return s; };
    return Object.fromEntries(['lit', 'shade', 'under', 'cast'].map(k => { const c = pick(at[k]); return [k, { rgb: c.map(Math.round), blue: lin(c[2]) / Math.max(lin(c[0]), 1e-4), bright: c[0] * .3 + c[1] * .59 + c[2] * .11 }]; })); }, ['data:image/png;base64,' + png.toString('base64'), at]);
  const limit = at.cool * SLACK, over = ['shade', 'under', 'cast'].filter(k => px[k].blue > limit && px[k].bright > 40);   // near black the eye sees no hue
  if (over.length) bad++;
  console.log(n.padEnd(8), ['lit', 'shade', 'under', 'cast'].map(k => `${k} ${px[k].rgb.join(',').padEnd(12)} b:r ${px[k].blue.toFixed(2)}`).join('  '), ` lit:shade ${(px.lit.bright / Math.max(px.shade.bright, 1)).toFixed(1)}  limit ${limit.toFixed(2)}`, over.length ? 'TOO BLUE: ' + over.join(', ') : 'ok');
}
await probe.setViewportSize({ width: 1300, height: 200 });
await probe.setContent(`<body style="margin:0;padding:12px;background:#111;color:#ddd;font:15px system-ui;display:grid;grid-template-columns:1fr 1fr;gap:12px">${shots.map(([n, b]) => `<figure style="margin:0"><img style="width:100%;display:block" src="data:image/png;base64,${b.toString('base64')}"><figcaption>${n}</figcaption></figure>`).join('')}</body>`);
await writeFile(join(out, 'board.png'), await probe.screenshot({ fullPage: true })); await browser.close(); await rm(dir, { recursive: true, force: true });
if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exitCode = 1; }
if (check && bad) process.exitCode = 1;
console.log(`${join(out, 'board.png')}`);
