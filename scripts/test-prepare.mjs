// A deck gets everything ready before its first picture: every scene, every beat and every cut is drawn behind the loading bar.
// 1: while the talk runs nothing is compiled any more (that is what a picture that hangs at the first showing of a scene comes from).
// 2: every beat was timed, and a scene that is too slow starts at the resolution this computer can hold, instead of stumbling over it in front of the audience.
// 3: ?quick and a link to a scene (#kitchen-3) open at once. 4: a key ends the preparation, the deck starts all the same.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const at = p => fileURLToPath(new URL(p, import.meta.url)), dir = await mkdtemp(join(tmpdir(), 'cinema-')), deck = process.argv[2] || join(dir, 'deck.html');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async suffix => {
  const page = await (await browser.newContext({ offline: true, viewport: { width: 320, height: 180 } })).newPage(); page.setDefaultTimeout(6e5); page.on('pageerror', e => { throw e; });
  await page.addInitScript(() => { window.__links = 0; const P = WebGL2RenderingContext.prototype, old = P.linkProgram; P.linkProgram = function (p) { window.__links++; return old.call(this, p); };
    new MutationObserver(() => { const l = document.querySelector('.load'); if (l) window.__bar = l.innerText; }).observe(document, { childList: true, subtree: true }); });
  await page.goto(pathToFileURL(deck).href + suffix); return page;
};
const ready = page => page.waitForFunction(() => window.ready === true, null, { polling: 100 });
try {
  if (!process.argv[2]) execFileSync('node', [at('../skill/cinema-deck/assets/fidelity/build.mjs'), at('../skill/cinema-deck/assets/fidelity/example-traced.json'), deck], { stdio: 'pipe' });
  {
    const page = await open(''); await ready(page);
    const { bar, pace, scenes, title, links } = await page.evaluate(() => ({ bar: window.__bar, pace: window.__deck.pace, title: document.title, links: window.__links, scenes: window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.length })) }));
    assert.ok(bar, 'no loading bar was shown'); assert.ok(bar.includes(title), 'the bar names the deck: ' + bar);
    const beats = scenes.flatMap(s => Array.from({ length: s.beats }, (_, b) => s.id + ' ' + (b + 1)));
    assert.deepEqual(pace?.map(p => p.scene + ' ' + p.beat), beats, 'every beat is timed'); assert.ok(pace.every(p => p.ms > 0 && p.step > 0 && p.step <= 1), JSON.stringify(pace));
    for (const s of scenes) for (let b = 0; b < s.beats; b++) {
      await page.evaluate(([id, b]) => window.__deck.jump(id, b), [s.id, b]); await page.waitForFunction(([id, b]) => { const i = window.__deck.info(); return i.scene === id && i.beat === b && !window.__deck.trans; }, [s.id, b]);
      await page.evaluate(() => new Promise(done => { let n = 0; const next = () => ++n > 2 ? done() : requestAnimationFrame(next); next(); }));
    }
    assert.equal(await page.evaluate(() => window.__links), links, 'shaders were compiled during the talk'); console.log('prepare: ' + links + ' shaders before the first picture, none after it; ' + pace.length + ' beats timed');
    await page.close();
  }
  for (const suffix of ['?quick', '#' + 'ID']) {
    const page = await open('?headless'); await ready(page); const id = await page.evaluate(() => window.__deck.scenes.at(-1).id); await page.close();
    const p2 = await open(suffix.replace('ID', id)); await ready(p2); assert.equal(await p2.evaluate(() => window.__bar || ''), '', suffix + ' waits for nothing'); await p2.close();
  }
  { const page = await open(''); await page.waitForFunction(() => window.__bar); await page.keyboard.press('Enter'); await ready(page); const n = await page.evaluate(() => [window.__deck.pace.length, window.__deck.scenes.reduce((n, s) => n + s.beats.length, 0), window.__deck.info().beat]);
    assert.ok(n[0] < n[1], 'a key ends the preparation: ' + n); assert.equal(n[2], 0, 'and is not taken for a click'); console.log('prepare: ?quick, a link and a key start at once'); }
} finally { await browser.close(); await rm(dir, { recursive: true, force: true }); }
