// Copies nobody can see are not drawn (spare in kit.mjs), and equal corners of a body are stored once (weld in living.mjs). Neither may be seen: while the lens walks, turns and zooms, and while copies move
// and their number grows, every pixel has to be the same as with everything drawn. And it has to save something, otherwise the test would pass with the saving switched off.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { openDeck } from '../skill/cinema-deck/assets/fidelity/open.mjs';

const at = p => fileURLToPath(new URL(p, import.meta.url)), dir = await mkdtemp(join(tmpdir(), 'cinema-')), deck = join(dir, 'spare.html');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  execFileSync('node', [at('../skill/cinema-deck/assets/fidelity/build.mjs'), at('./fixtures/spare.json'), deck, '--draft'], { stdio: 'pipe' });
  const page = await (await browser.newContext({ offline: true, viewport: { width: 320, height: 180 } })).newPage(), errors = []; page.setDefaultTimeout(3e5); page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { const P = WebGL2RenderingContext.prototype, W = globalThis.__work = { tri: 0 }; for (const [n, f] of [['drawElements', a => a[1] / 3], ['drawArrays', a => a[2] / 3], ['drawElementsInstanced', a => a[1] / 3 * a[4]], ['drawArraysInstanced', a => a[2] / 3 * a[3]]]) { const old = P[n]; P[n] = function (...a) { if (globalThis.__skip) return; W.tri += f(a); return old.apply(this, a); }; } });
  await openDeck(page, deck); await page.evaluate(() => window.__deck.test.seek('spare', 0, .1));
  const out = await page.evaluate(() => { const d = window.__deck, W = globalThis.__work, gl = d.gfx.r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, z = d.scenes.findIndex(s => s.id === 'spare'), list = [];
    const shot = whole => { globalThis.__cinemaWhole = whole; W.tri = 0; d.test.draw(); const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return [a, W.tri]; };
    for (let i = 0; i < 24; i++) { for (let k = 0; k < 10; k++) { d.R[z].step(1 / 30); if (i % 2) { globalThis.__skip = true; d.test.draw(); globalThis.__skip = false; } } const [a, few] = shot(false), [b, all] = shot(true); let n = 0, sum = 0; for (let j = 0; j < a.length; j++) { if (a[j] !== b[j]) n++; sum += a[j]; } list.push({ n, few, all, mean: sum / a.length }); }
    globalThis.__cinemaWhole = false; return list; });
  assert.deepEqual(errors, []); const bad = out.map((o, i) => [i, o.n]).filter(o => o[1]); assert.deepEqual(bad, [], 'something is missing in the picture when unseen copies are left out: [moment, values that differ]');
  assert.ok(new Set(out.map(o => o.mean.toFixed(3))).size > 18, 'the lens did not move, the test looked at one picture'); const saved = 1 - out.reduce((s, o) => s + o.few, 0) / out.reduce((s, o) => s + o.all, 0); assert.ok(saved > .15, 'hardly anything was left out: ' + (saved * 100).toFixed(0) + ' %');
  console.log('spare: ' + out.length + ' moments of a moving lens, the same picture with ' + Math.round(saved * 100) + ' % fewer triangles');
} finally { await browser.close(); await rm(dir, { recursive: true, force: true }); }
