// Pixel checks of computed worlds. 1: things from the library that stand in one are solid, however much light falls on them.
// They once turned see-through in lamplight, because alpha held the share of ambient light and the world read it as coverage.
// 2: a scanned skin lies on a computed shape, with detail and without changing how bright the surface is. 3: pixels that throw dice (a negative distance) come out calm.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const at = p => fileURLToPath(new URL(p, import.meta.url)), dir = await mkdtemp(join(tmpdir(), 'cinema-')), deck = join(dir, 'worlds.html');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  execFileSync('node', [at('../skill/cinema-deck/assets/fidelity/build.mjs'), at('./fixtures/worlds.json'), deck, '--draft'], { stdio: 'pipe' });
  const page = await (await browser.newContext({ offline: true, viewport: { width: 960, height: 540 } })).newPage(); page.setDefaultTimeout(3e5);
  await page.goto(pathToFileURL(deck).href + '?headless'); await page.waitForFunction(() => window.ready === true); await page.evaluate(() => window.__deck.test.seek('opaque', 0, 3.4));
  const png = (await page.screenshot()).toString('base64');
  // share of green pixels in a box (x, y, w, h): the wall beside the house, its roof, its front
  const green = await page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(960, 540).getContext('2d'); g.drawImage(im, 0, 0);
    return [[100, 200, 200, 100], [500, 190, 110, 40], [490, 260, 160, 80]].map(b => { const d = g.getImageData(...b).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > d[i] + 30 && d[i + 1] > d[i + 2] + 30) n++; return n / (d.length / 4); }); }, png);
  assert.ok(green[0] > .3, 'the striped wall is missing: ' + green); assert.ok(green[1] < .01, 'the wall shines through the roof: ' + green); assert.ok(green[2] < .01, 'the wall shines through the front: ' + green);
  console.log('world: things from the library are solid in full light');
  // mean and spread of the brightness left and right of the middle
  const halves = async scene => { await page.evaluate(id => window.__deck.test.seek(id, 0, 3.4), scene); const shot = (await page.screenshot()).toString('base64');
    return page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(960, 540).getContext('2d'); g.drawImage(im, 0, 0);
      return [[80, 200, 340, 220], [540, 200, 340, 220]].map(b => { const d = g.getImageData(...b).data; let n = 0, m = 0, q = 0; for (let i = 0; i < d.length; i += 4) { const l = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; n++; m += l; q += l * l; } m /= n; return { mean: m, spread: Math.sqrt(Math.max(q / n - m * m, 0)) }; }); }, shot); };
  const [scan, plain] = await halves('skins');
  assert.ok(plain.mean > 40, 'the floor is dark: ' + JSON.stringify([scan, plain])); assert.ok(Math.abs(scan.mean / plain.mean - 1) < .15, 'the skin changes the brightness: ' + JSON.stringify([scan, plain])); assert.ok(scan.spread > 5 && scan.spread > plain.spread * 3, 'the skin has no detail: ' + JSON.stringify([scan, plain]));
  console.log('world: a scanned skin has detail (' + scan.spread.toFixed(1) + ' against ' + plain.spread.toFixed(1) + ') and keeps the brightness');
  const [calm, raw] = await halves('dice');
  assert.ok(calm.mean > 40 && Math.abs(calm.mean / raw.mean - 1) < .15 && calm.spread < raw.spread * .6, 'rough mirrors are not averaged: ' + JSON.stringify([calm, raw]));
  console.log('world: pixels that throw dice are averaged (' + calm.spread.toFixed(1) + ' against ' + raw.spread.toFixed(1) + ')');
} finally { await browser.close(); await rm(dir, { recursive: true, force: true }); }
