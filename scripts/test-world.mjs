// Pixel check: things from the library that stand in a computed world are solid, however much light falls on them.
// They once turned see-through in lamplight, because alpha held the share of ambient light and the world read it as coverage.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const at = p => fileURLToPath(new URL(p, import.meta.url)), dir = await mkdtemp(join(tmpdir(), 'cinema-')), deck = join(dir, 'opaque.html');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  execFileSync('node', [at('../skill/cinema-deck/assets/fidelity/build.mjs'), at('./fixtures/opaque.json'), deck, '--draft'], { stdio: 'pipe' });
  const page = await (await browser.newContext({ offline: true, viewport: { width: 960, height: 540 } })).newPage(); page.setDefaultTimeout(3e5);
  await page.goto(pathToFileURL(deck).href + '?headless'); await page.waitForFunction(() => window.ready === true); await page.evaluate(() => window.__deck.test.seek('opaque', 0, 3.4));
  const png = (await page.screenshot()).toString('base64');
  // share of green pixels in a box (x, y, w, h): the wall beside the house, its roof, its front
  const green = await page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(960, 540).getContext('2d'); g.drawImage(im, 0, 0);
    return [[100, 200, 200, 100], [500, 190, 110, 40], [490, 260, 160, 80]].map(b => { const d = g.getImageData(...b).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > d[i] + 30 && d[i + 1] > d[i + 2] + 30) n++; return n / (d.length / 4); }); }, png);
  assert.ok(green[0] > .3, 'the striped wall is missing: ' + green); assert.ok(green[1] < .01, 'the wall shines through the roof: ' + green); assert.ok(green[2] < .01, 'the wall shines through the front: ' + green);
  console.log('world: things from the library are solid in full light');
} finally { await browser.close(); await rm(dir, { recursive: true, force: true }); }
