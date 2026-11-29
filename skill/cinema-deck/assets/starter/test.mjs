import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { normalizeDeck, transitionNames } from './src/content/config.js';

const root = dirname(fileURLToPath(import.meta.url));
const inputs = process.argv.slice(2).length ? process.argv.slice(2).map(file => resolve(file))
  : [join(root, 'example.json'), join(root, 'example-qualitative.json')];
const screenshots = process.env.SHOTS_DIR ? resolve(process.env.SHOTS_DIR) : null;
const chosen = process.env.CINEMA_TEST_WEBGL === 'software'
  ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [];
const work = await mkdtemp(join(tmpdir(), 'cinema-deck-test-'));
let browser;

async function open(url, { width = 816, height = 459, fragment = '', headless = true } = {}) {
  const context = await browser.newContext({ offline: true, viewport: { width, height }, serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = new Set();
  const requests = new Set();
  page.on('pageerror', error => errors.add(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.add(msg.text()); });
  page.on('request', req => { if (/^https?:/.test(req.url())) requests.add(req.url()); });
  try {
    const status = headless ? '?headless' : '?quick';
    await page.goto(url + status + fragment);
    await page.waitForFunction(() => window.ready === true, null, { timeout: 45000 });
  } catch (error) {
    await context.close();
    throw new Error(error.message + '\n' + [...errors].join('\n'));
  }
  return { context, page, check() {
    assert.equal(requests.size, 0, 'Unexpected network resources: ' + [...requests].join(', '));
    assert.equal(errors.size, 0, 'Browser errors: ' + [...errors].join('\n'));
  } };
}

function pixelSignature() {
  const renderer = window.__deck.gfx.r;
  renderer.setRenderTarget(null);
  const gl = renderer.getContext();
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const image = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, image);
  const colors = new Set();
  let fingerprint = 2166136261;
  for (let y = 1; y <= 32; y++) for (let x = 1; x <= 56; x++) {
    const a = (Math.floor(w * x / 57) + w * Math.floor(h * y / 33)) * 4;
    const code = (image[a] >> 3) * 1024 + (image[a + 1] >> 3) * 32 + (image[a + 2] >> 3);
    colors.add(code);
    fingerprint = Math.imul(fingerprint ^ code, 16777619);
  }
  return { fingerprint, colors: colors.size };
}

async function still(page, path) {
  if (screenshots) await page.screenshot({ path: join(screenshots, path), timeout: 45000 });
}

async function scenesCheck(url, config, key, full) {
  const run = await open(url);
  try {
    const { page } = run;
    const actual = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.length })));
    assert.deepEqual(actual, config.scenes.map(s => ({ id: s.id, beats: s.beats.length })));
    for (const scene of config.scenes) {
      for (let i = 0; i < scene.beats.length; i++) {
        const beat = scene.beats[i];
        const time = beat.dur + beat.delay + .2;
        await page.evaluate(([id, index, elapsed]) => window.__deck.test.seek(id, index, elapsed), [scene.id, i, time]);
        const signal = await page.evaluate(pixelSignature);
        if (signal.colors <= 2) await still(page, key + '-unexpected-' + scene.id + '-' + (i + 1) + '.png');
        assert.ok(signal.colors > 2, scene.id + ' beat ' + (i + 1) + ' rendered as a blank frame.');
        if (i + 1 === scene.beats.length) await still(page, key + '-' + scene.id + '-' + (i + 1) + '.png');
      }
      run.check();
      console.log(key + ' ' + scene.id + ' ' + scene.beats.length + ' beats');
    }
    if (config.chart) {
      const result = await page.evaluate(() => window.__deck.R.find(r => r.def.id === 'tower')?.inst?.values);
      if (result) {
        const { pts } = config.chart;
        const min = Math.min(0, ...pts.map(p => p.y));
        const max = Math.max(0, ...pts.map(p => p.y));
        result.forEach((value, i) => assert.ok(Math.abs(value - 60 * (pts[i].y / (max - min || 1))) < 1e-8));
      }
    }
    assert.equal(await page.evaluate(() => window.__deck.ctx.snapshots.size), config.scenes.length);
    if (full) {
      assert.ok(config.scenes.length >= 2, 'Transition checks require two scenes.');
      const signatures = new Set();
      for (const kind of transitionNames) {
        let signal;
        for (const time of [.27, .54, .79]) {
          await page.evaluate(([id, p, name]) => window.__deck.test.trans(id, p, name), [config.scenes[1].id, time, kind]);
          signal = await page.evaluate(pixelSignature);
          assert.ok(signal.colors > 2, 'Blank transition ' + kind + ' at ' + time);
          if (time === .54) {
            signatures.add(signal.fingerprint);
            await still(page, key + '-cut-' + kind + '.png');
          }
        }
        run.check();
        console.log(key + ' transition ' + kind);
      }
      assert.equal(signatures.size, transitionNames.length, 'Expected ten visually distinct midpoints.');
      for (const target of config.scenes.slice(1)) {
        await page.evaluate(id => window.__deck.test.trans(id, .59), target.id);
        assert.ok((await page.evaluate(pixelSignature)).colors > 2, 'Blank authored cut into ' + target.id);
      }
      console.log(key + ' ' + (config.scenes.length - 1) + ' authored scene handoffs');
    }
    run.check();
  } finally { await run.context.close(); }
}

async function aspectCheck(url, config, width, height, key) {
  const run = await open(url, { width, height });
  try {
    for (const scene of config.scenes) {
      await run.page.evaluate(([id, beat]) => window.__deck.test.seek(id, beat), [scene.id, scene.beats.length - 1]);
      assert.ok((await run.page.evaluate(pixelSignature)).colors > 2, scene.id + ' blank at ' + width + 'x' + height);
      await still(run.page, key + '-' + width + '-' + scene.id + '.png');
    }
    run.check();
    console.log(key + ' all scene endpoints at ' + width + 'x' + height);
  } finally { await run.context.close(); }
}

async function presenterCheck(url, config) {
  const split = config.scenes.find(s => s.kind === 'futures');
  const stage = split || config.scenes[1] || config.scenes[0];
  const run = await open(url, { width: 640, height: 360, fragment: '#' + stage.id + '-1', headless: false });
  try {
    const page = run.page;
    const info = () => page.evaluate(() => window.__deck.info());
    const wait = (id, beat) => page.waitForFunction(([id, beat]) => {
      const d = window.__deck;
      return !d.trans && d.info().scene === id && d.info().beat === beat;
    }, [id, beat], { timeout: 45000, polling: 100 });
    await wait(stage.id, 0);
    if (split) {
      const mixing = () => page.evaluate(() => window.__deck.ctx.audio.inspect());
      await page.keyboard.press(']');
      await page.waitForFunction(() => window.__deck.ctx.audio.inspect().running &&
        window.__deck.ctx.audio.inspect().parameters.mix < .49, null, { timeout: 12000 });
      const keyMix = (await mixing()).parameters.mix;
      await page.mouse.move(640 * (1 - keyMix), 180);
      await page.mouse.down();
      await page.mouse.move(192, 176, { steps: 5 });
      await page.mouse.up();
      await page.waitForFunction(() => window.__deck.ctx.audio.inspect().parameters.mix > .62);
      await page.keyboard.press('m');
      assert.equal((await mixing()).muted, true);
      await page.keyboard.press('m');
      assert.equal((await mixing()).muted, false);
    }
    await page.keyboard.press('ArrowRight'); await wait(stage.id, 1);
    await page.keyboard.press('ArrowLeft'); await wait(stage.id, 0);
    await page.keyboard.press('n');
    const spoken = (await info()).notes;
    assert.equal(await page.locator('.notes p').innerText(), spoken);
    const popupEvent = page.waitForEvent('popup', { timeout: 10000 });
    await page.keyboard.press('p');
    const notes = await popupEvent;
    assert.equal(await notes.locator('#n').innerText(), spoken);
    await notes.close();
    await page.keyboard.press('o');
    assert.equal(await page.locator('.over button').count(), config.scenes.length);
    await page.keyboard.press('Escape');
    const target = config.scenes.at(-1);
    await page.evaluate(hash => { window.location.hash = hash; }, '#' + target.id + '-999');
    await wait(target.id, target.beats.length - 1);
    run.check();
    console.log(config.title + ' presenter controls, scene links, speaker notes and overview' +
      (split ? ', Web Audio and keyboard/pointer sound mixing' : ''));
  } finally { await run.context.close(); }
}

try {
  if (screenshots) await mkdir(screenshots, { recursive: true });
  browser = await chromium.launch({ args: chosen, chromiumSandbox: process.env.CINEMA_BROWSER_SANDBOX !== 'off',
    executablePath: process.env.CHROMIUM_PATH || undefined });
  for (const [i, input] of inputs.entries()) {
    const config = normalizeDeck(JSON.parse(await readFile(input, 'utf8')));
    const key = basename(input, '.json');
    const output = join(work, key + '.html');
    execFileSync(process.execPath, [join(root, 'build.mjs'), input, output], { stdio: 'pipe' });
    const url = pathToFileURL(output).href;
    await scenesCheck(url, config, key, i === 0 && config.scenes.length > 1);
    if (i === 0) {
      await aspectCheck(url, config, 1024, 768, key);
      await aspectCheck(url, config, 1600, 686, key);
    }
    await presenterCheck(url, config);
  }
  console.log('Cinema Deck checks passed.');
} finally {
  await browser?.close();
  await rm(work, { recursive: true, force: true });
}
