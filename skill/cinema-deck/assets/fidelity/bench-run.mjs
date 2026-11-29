// Run deck.html?bench in Chromium on this machine's GPU and print the frame-time table.
// node bench-run.mjs deck.html [--fast] [--size 1920x1080] [--json out.json]
// Use it on the computer that will present. It reports the GPU it ran on; "SwiftShader" means no GPU was used
// and the numbers say nothing about the talk.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const argv = process.argv.slice(2);
const deck = argv.find(a => !a.startsWith('--') && /\.html?$/.test(a));
if (!deck) { console.error('Usage: node bench-run.mjs deck.html [--fast] [--size 1920x1080] [--json out.json]'); process.exit(1); }
const at = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const [w, h] = (at('--size') || '1920x1080').split('x').map(Number);
const browser = await chromium.launch({ channel: 'chromium', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'] });
try {
  const page = await (await browser.newContext({ offline: true, viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await page.goto(pathToFileURL(resolve(deck)).href + '?bench' + (argv.includes('--fast') ? '=fast' : ''));
  const gpu = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g?.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; });
  console.log('GPU: ' + gpu + '  viewport ' + w + 'x' + h);
  await page.waitForFunction(() => window.__bench?.rows, null, { timeout: 30 * 60 * 1000, polling: 1000 });
  const result = await page.evaluate(() => window.__bench);
  const rows = result.rows || result;
  for (const r of rows) console.log(r.label.padEnd(26) + String(r.median).padStart(7) + String(r.p95).padStart(7) + String(r.worst).padStart(8) + String(r.resolution).padStart(6) + (r.p95 > 33.4 ? '  slow' : ''));
  const p95 = Math.max(...rows.map(r => r.p95));
  console.log('worst beat p95: ' + p95 + ' ms ' + (p95 <= 33.4 ? '(ok)' : '(above 33 ms)'));
  if (at('--json')) await writeFile(resolve(at('--json')), JSON.stringify({ gpu, viewport: [w, h], rows }, null, 2) + '\n');
} finally { await browser.close(); }
