#!/usr/bin/env node
// node scripts/motion.mjs deck.html [deck.html ...] [--out folder] [--scenes a,b]
// How the picture moves inside every beat, not only from one end frame to the next. Every beat is sampled each quarter second at 320 x 180 and
// each sample is compared with the one before (mean change of the picture per second, 0 to 1). Prints per beat how fast the picture changes at its
// peak, how much is left at the end and when the main action is over, and per deck the middle values. The reference deck is
// skill/cinema-deck/assets/fidelity/source.html; its values are in docs/findings.md. Software rendering is fine: the clock is set by hand.
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2), take = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const out = take('--out'), only = take('--scenes')?.split(','), STEP = .25;
if (!args.length) { console.error('Usage: node scripts/motion.mjs deck.html [...] [--out folder] [--scenes a,b]'); process.exit(1); }
const quart = v => { const s = [...v].sort((a, b) => a - b), at = q => s[Math.min(s.length - 1, Math.floor(q * s.length))]; return s.length ? [at(.25), at(.5), at(.75)] : [0, 0, 0]; };
const middle = v => quart(v)[1];

const browser = await chromium.launch({ chromiumSandbox: false, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const eye = await (await browser.newContext()).newPage();   // decodes the screenshots and compares each with the one before
await eye.evaluate(() => { let prev = null; window.diff = async (b64, first) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(160, 90).getContext('2d'); g.drawImage(im, 0, 0, 160, 90);
  const a = g.getImageData(0, 0, 160, 90).data; let e = 0; if (!first) for (let i = 0; i < a.length; i += 4) e += Math.max(Math.abs(a[i] - prev[i]), Math.abs(a[i + 1] - prev[i + 1]), Math.abs(a[i + 2] - prev[i + 2])); prev = a; return e / (160 * 90 * 255); }; });

for (const deck of args) {
  const page = await (await browser.newContext({ offline: true, viewport: { width: 320, height: 180 } })).newPage(); page.setDefaultTimeout(9e5);
  await page.goto(pathToFileURL(resolve(deck)).href + '?headless'); await page.waitForFunction(() => window.ready === true);
  const scenes = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.map(b => ({ dur: b.dur, delay: b.delay || 0 })) }))), rows = [];
  console.log(`\n${basename(deck)}\n${'scene'.padEnd(14)}beat  peak   rest  over after`);
  for (const s of scenes) { if (only && !only.includes(s.id)) continue;
    for (const [i, b] of s.beats.entries()) { const end = b.delay + b.dur + 1.5, n = Math.min(60, Math.ceil(end / STEP)), step = end / n, curve = [];
      for (let k = 0; k <= n; k++) { await page.evaluate(([id, i, t]) => window.__deck.test.seek(id, i, t), [s.id, i, k * step]); const v = await eye.evaluate(([x, first]) => window.diff(x, first), [(await page.screenshot()).toString('base64'), !k]); if (k) curve.push(+(v / step).toFixed(5)); }
      const c = curve.slice(1), peak = [...c].sort((a, b) => b - a)[1] ?? 0, rest = middle(c.slice(-4)), big = c.map((v, k) => v > rest + .25 * (peak - rest) ? k : -1).filter(k => k >= 0), acts = peak > .05;   // the first sample is the cut into the beat
      const row = { scene: s.id, beat: i + 1, step, curve, peak, rest, over: acts ? (big.at(-1) + 2) * step : 0, share: acts ? big.length / c.length : 0 }; rows.push(row);
      console.log(`${s.id.padEnd(14)}${String(i + 1).padEnd(6)}${peak.toFixed(3)}  ${rest.toFixed(3)}  ${acts ? row.over.toFixed(1) + ' s' : 'stands still'}`); } }
  const act = rows.filter(r => r.peak > .05), line = (name, v, d = 3) => console.log(name.padEnd(30) + quart(v).map(x => x.toFixed(d)).join('  '));
  console.log(`\n${rows.length} beats, ${rows.length - act.length} without a main action. Quarter, middle, three quarters:`);
  line('peak (change per second)', rows.map(r => r.peak)); line('what is left at the end', rows.map(r => r.rest)); line('main action over after (s)', act.map(r => r.over), 1); line('share of the beat in action', act.map(r => r.share), 2);
  if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, basename(deck, '.html') + '-motion.json'), JSON.stringify(rows)); }
  await page.close();
}
await browser.close();
