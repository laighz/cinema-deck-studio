import { metal } from './metal.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beatCounts } from './runtime.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const file = resolve(process.argv[2] || 'cinema-deck.html');
const directory = process.env.SHOTS_DIR ? resolve(process.env.SHOTS_DIR) : null;
const only = new Set((process.env.REFERENCE_TEST_SCENES || '').split(',').filter(Boolean));
const viewport = process.env.REFERENCE_WIDTH
  ? { width: +process.env.REFERENCE_WIDTH, height: Math.round(+process.env.REFERENCE_WIDTH * 9 / 16) }
  : { width: 640, height: 360 };
const args = process.env.CINEMA_TEST_WEBGL === 'gpu' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];   // software by default, as in review.mjs: works everywhere
const PATIENCE = 1000 * (+process.env.CINEMA_TEST_PATIENCE || 300);   // seconds a page may take to start. Software rendering of traced worlds on a busy machine is slow, and this is no speed test
let browser;

async function visit(path, suffix, task) {
  const context = await browser.newContext({ offline: true, viewport });
  const page = await context.newPage(); page.setDefaultTimeout(PATIENCE);
  await page.addInitScript(metal);   // the strict rule of Apple's graphics cards: a deck that passes here has no black holes there
  const errors = new Set();
  const requests = new Set();
  page.on('console', message => { if (message.type() === 'error') errors.add(message.text()); });
  page.on('pageerror', error => errors.add(error.message));
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.add(request.url()); });
  try {
    await page.goto(pathToFileURL(path).href + suffix);
    try {
      await page.waitForFunction(() => window.ready === true, null, { timeout: PATIENCE, polling: 75 });
    } catch (error) {
      throw new Error(error.message + '\n' + [...errors].join('\n'));
    }
    await task(page);
    assert.deepEqual([...requests], []);
    assert.deepEqual([...errors], []);
  } finally { await context.close(); }
}

function contrast() {
  const { r } = window.__deck.gfx;
  const gl = r.getContext();
  r.setRenderTarget(null);
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const frame = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, frame);
  const colors = new Set();
  for (let y = 1; y < 24; y++) for (let x = 1; x < 40; x++) {
    const i = (Math.floor(y * h / 24) * w + Math.floor(x * w / 40)) * 4;
    colors.add((frame[i] >> 4) * 256 + (frame[i + 1] >> 4) * 16 + (frame[i + 2] >> 4));
  }
  return colors.size;
}

async function snap(page, name) {
  if (directory) await page.screenshot({ path: join(directory, name + '.png'), timeout: 55000 });
}

async function seek(page, id, beat, t) {
  await page.evaluate(async ([id, i, time]) => {
    const deck = window.__deck;
    const entry = deck.scenes.find(s => s.id === id).beats[i];
    await deck.test.seek(id, i, time ?? ((entry.delay || 0) + entry.dur + .4));
  }, [id, beat, t ?? null]);
  assert.ok(await page.evaluate(contrast) > 2, id + ' beat ' + (beat + 1) + ' is blank.');
}

try {
  if (directory) await mkdir(directory, { recursive: true });
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0, args });
  const paths = process.env.COMPARE_ORIGINAL
    ? [['earlier', process.env.COMPARE_EARLIER], ['original', process.env.COMPARE_ORIGINAL], ['adapted', file]].filter(([, path]) => path)
    : [];
  for (const [name, path] of paths) {
    await visit(path, '?headless#loop', async page => {
      for (const [i, time] of [[0, 6], [1, 6], [3, 8.1]]) {
        await seek(page, 'loop', i, time);
        await snap(page, name + '-loop-' + (i + 1));
      }
    });
    console.log(name + ' loop comparison captured');
  }
  if (process.env.COMPARE_ONLY !== 'yes') {
    let sceneList;
    await visit(file, '?headless', async page => {
      sceneList = await page.evaluate(() => window.__deck.scenes.map(s => ({
        id: s.id, beats: s.beats.length, notes: s.notes.length, transition: s.enterWith,
      })));
      const ids = sceneList.map(scene => scene.id);
      assert.equal(new Set(ids).size, sceneList.length);
      const active = sceneList.filter(scene => !only.size || only.has(scene.id));
      for (const id of only) assert.ok(ids.includes(id), 'Unknown test scene ' + id);
      for (const scene of active) {
        assert.equal(scene.notes, scene.beats);
        for (let beat = 0; beat < scene.beats; beat++) {
          await seek(page, scene.id, beat);
          if (beat === scene.beats - 1) await snap(page, 'scene-' + scene.id);
        }
        // now the scene exists
        const unsaid = await page.evaluate(id => { const set = globalThis.__cinemaSaid?.[id], flat = t => String(t).replace(/\s+/g, ' ').trim(); if (!set) return []; const all = flat(set.join(' '));
          return window.__deck.scenes.find(s => s.id === id).beats.map((b, i) => [i + 1, flat(b.source || '')]).filter(([, t]) => t && !all.includes(t)); }, scene.id);
        assert.deepEqual(unsaid, [], scene.id + ': the source line of beat ' + unsaid.map(([n, t]) => n + ' ("' + t + '")').join(', beat ') + ' is never set. Print beat.source (kit.captions does it by itself). A number without its source is a claim.');
        console.log(scene.id + ': ' + scene.beats + ' beats');
      }
      if (process.env.REFERENCE_TEST_TRANSITIONS !== 'skip') {
        for (const scene of active.filter(scene => scene.id !== ids[0])) {
          await page.evaluate(id => window.__deck.test.trans(id, .57), scene.id);
          assert.ok(await page.evaluate(contrast) > 2, 'Transition into ' + scene.id + ' is blank.');
          await snap(page, 'cut-' + scene.id);
          console.log(scene.transition + ' into ' + scene.id);
        }
      }
    });
    const scene = sceneList.find(entry => !Object.hasOwn(beatCounts, entry.id)) ??
      sceneList.find(entry => entry.id === 'loop') ?? sceneList[0];
    const beat = scene.beats > 1 ? 1 : 0;
    await visit(file, '?quick#' + scene.id + '-' + (beat + 1), async page => {
      const status = () => page.evaluate(() => {
        const info = window.__deck.info();
        return { scene: info.scene, beat: info.beat, notes: info.notes };
      });
      assert.equal((await status()).scene, scene.id);
      assert.equal((await status()).beat, beat);
      await page.keyboard.press('n');
      assert.equal(await page.locator('.notes p').innerText(), (await status()).notes);
      await page.keyboard.press('o');
      assert.equal(await page.locator('.over button').count(), sceneList.length);
      assert.ok((await page.locator('.over .th').first().getAttribute('style')).includes('data:image/'));
      await page.keyboard.press('Escape');
      if (beat > 0) {
        await page.keyboard.press('ArrowLeft');
        await page.waitForFunction(() => window.__deck.info().beat === 0, null, { timeout: PATIENCE });
      }
      await page.keyboard.press('m');
      assert.equal(await page.evaluate(() => window.__deck.muted), true);
      await page.keyboard.press('m');
      assert.equal(await page.evaluate(() => window.__deck.muted), false);
      // Every scene once in the live loop, the way the audience gets it: pace control and background loading do not run in the test mode above, so a mistake there would show nowhere else.
      for (const entry of sceneList) {
        await page.evaluate(id => window.__deck.jump(id, 0), entry.id);
        await page.waitForFunction(id => window.__deck.info().scene === id, entry.id, { timeout: PATIENCE });
        await page.evaluate(() => new Promise(done => { let n = 0; const next = () => ++n > 3 ? done() : requestAnimationFrame(next); next(); }));
      }
      // The picture changes its size while the deck runs (another window, full screen, the pace control): everything on screen is drawn again without a new frame of the scene.
      for (const size of [{ width: 800, height: 450 }, { width: 960, height: 540 }]) { await page.setViewportSize(size); await page.evaluate(() => new Promise(done => { let n = 0; const next = () => ++n > 4 ? done() : requestAnimationFrame(next); next(); })); }
      console.log('Live loop: ' + sceneList.length + ' scenes ran, resized twice.');
    });
    console.log('Offline scene links, overview, notes, stepping and mute passed.');
  }
} finally { await browser?.close(); }
