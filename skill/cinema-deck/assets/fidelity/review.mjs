// Screenshot review: one frame at the end of every beat and one at the midpoint of every cut, plus a contact sheet.
// node review.mjs deck.html review-folder [scene-id ...]
// Look at contact.png next to ../../references/frames.jpg before you call a scene finished.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const [deck, folder = 'review', ...only] = process.argv.slice(2);
if (!deck) { console.error('Usage: node review.mjs deck.html review-folder [scene-id ...]'); process.exit(1); }
const out = resolve(folder);
await mkdir(out, { recursive: true });
const sandbox = process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0;
const args = process.env.CINEMA_TEST_WEBGL === 'gpu' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ chromiumSandbox: sandbox, args });
const errors = [];
const shots = [];
try {
  const page = await (await browser.newContext({ offline: true, viewport: { width: 960, height: 540 } })).newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(pathToFileURL(resolve(deck)).href + '?headless');
  await page.waitForFunction(() => window.ready === true, null, { timeout: 90000, polling: 100 });
  const scenes = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.length })));
  const active = scenes.filter(s => !only.length || only.includes(s.id));
  for (const scene of active) {
    const index = scenes.findIndex(s => s.id === scene.id);
    if (index > 0) {
      await page.evaluate(id => window.__deck.test.trans(id, .5), scene.id);
      const name = 'cut-' + scene.id + '.png';
      await page.screenshot({ path: join(out, name) });
      shots.push([name, 'cut into ' + scene.id]);
    }
    for (let beat = 0; beat < scene.beats; beat++) {
      await page.evaluate(async ([id, i]) => {
        const d = window.__deck, e = d.scenes.find(s => s.id === id).beats[i];
        await d.test.seek(id, i, (e.delay || 0) + e.dur + .4);
      }, [scene.id, beat]);
      const name = scene.id + '-' + (beat + 1) + '.png';
      await page.screenshot({ path: join(out, name) });
      shots.push([name, scene.id + ' · beat ' + (beat + 1)]);
    }
  }
  const tiles = shots.map(([file, label]) => `<figure><img src="${file}"><figcaption>${label}</figcaption></figure>`).join('');
  await writeFile(join(out, 'contact.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body{margin:0;padding:16px;background:#111;color:#ddd;font:14px system-ui;display:grid;grid-template-columns:repeat(3,480px);gap:14px}
    figure{margin:0}img{width:480px;height:270px;display:block}figcaption{padding:4px 2px}</style></head><body>${tiles}</body></html>`);
  const sheet = await (await browser.newContext({ viewport: { width: 1500, height: 400 } })).newPage();
  await sheet.goto(pathToFileURL(join(out, 'contact.html')).href);
  await sheet.screenshot({ path: join(out, 'contact.png'), fullPage: true });
} finally { await browser.close(); }
console.log(shots.length + ' frames and contact.png in ' + out);
if (errors.length) { console.error('Page errors:\n' + [...new Set(errors)].join('\n')); process.exitCode = 1; }
