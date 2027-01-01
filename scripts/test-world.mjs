// Pixel checks of computed worlds. 1: things from the library that stand in one are solid, however much light falls on them.
// They once turned see-through in lamplight, because alpha held the share of ambient light and the world read it as coverage.
// 2: a scanned skin lies on a computed shape, with detail and without changing how bright the surface is. 3: pixels that throw dice (a negative distance) come out calm.
// 5: light and shadow follow a sun that moves, and the land does not turn black after sunset.
// 6: undefined maths (a square written as pow() of a negative number) leaves no hole, on cards that take the rule literally. The whole file runs on such a card.
// 7: a colour named by its look on the screen (SEEN) comes out as that colour.
// 4: at a click the picture does not jump: the shade behind the type stays and the old caption leaves in its own time.
// 8: the shade behind the type is there only while there are words.
// 9: kit.godrays draws nothing when the sun stands free, and something when posts or a cloud of the sky cut its light. Its mask once was black in every scene and nobody noticed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { metal } from '../skill/cinema-deck/assets/fidelity/metal.mjs';

const at = p => fileURLToPath(new URL(p, import.meta.url)), dir = await mkdtemp(join(tmpdir(), 'cinema-')), deck = join(dir, 'worlds.html');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  execFileSync('node', [at('../skill/cinema-deck/assets/fidelity/build.mjs'), at('./fixtures/worlds.json'), deck, '--draft'], { stdio: 'pipe' });
  const page = await (await browser.newContext({ offline: true, viewport: { width: 960, height: 540 } })).newPage(); page.setDefaultTimeout(3e5); await page.addInitScript(metal);
  await page.goto(pathToFileURL(deck).href + '?headless'); await page.waitForFunction(() => window.ready === true); await page.evaluate(() => window.__deck.test.seek('opaque', 0, 3.4));
  const png = (await page.screenshot()).toString('base64');
  // share of green pixels in a box (x, y, w, h): the wall beside the house, its roof, its front
  const green = await page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(960, 540).getContext('2d'); g.drawImage(im, 0, 0);
    return [[100, 200, 200, 100], [500, 190, 110, 40], [490, 260, 160, 80]].map(b => { const d = g.getImageData(...b).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > d[i] + 30 && d[i + 1] > d[i + 2] + 30) n++; return n / (d.length / 4); }); }, png);
  assert.ok(green[0] > .3, 'the striped wall is missing: ' + green); assert.ok(green[1] < .01, 'the wall shines through the roof: ' + green); assert.ok(green[2] < .01, 'the wall shines through the front: ' + green);
  console.log('world: things from the library are solid in full light');
  // mean and spread of the brightness left and right of the middle
  const halves = async (scene, beat = 0, t = 3.4) => { await page.evaluate(([id, b, t]) => window.__deck.test.seek(id, b, t), [scene, beat, t]); const shot = (await page.screenshot()).toString('base64');
    return page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(960, 540).getContext('2d'); g.drawImage(im, 0, 0);
      return [[80, 200, 340, 220], [540, 200, 340, 220]].map(b => { const d = g.getImageData(...b).data; let n = 0, m = 0, q = 0; for (let i = 0; i < d.length; i += 4) { const l = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; n++; m += l; q += l * l; } m /= n; return { mean: m, spread: Math.sqrt(Math.max(q / n - m * m, 0)) }; }); }, shot); };
  const [scan, plain] = await halves('skins');
  assert.ok(plain.mean > 40, 'the floor is dark: ' + JSON.stringify([scan, plain])); assert.ok(Math.abs(scan.mean / plain.mean - 1) < .15, 'the skin changes the brightness: ' + JSON.stringify([scan, plain])); assert.ok(scan.spread > 5 && scan.spread > plain.spread * 3, 'the skin has no detail: ' + JSON.stringify([scan, plain]));
  console.log('world: a scanned skin has detail (' + scan.spread.toFixed(1) + ' against ' + plain.spread.toFixed(1) + ') and keeps the brightness');
  const [calm, raw] = await halves('dice');
  assert.ok(calm.mean > 40 && Math.abs(calm.mean / raw.mean - 1) < .15 && calm.spread < raw.spread * .6, 'rough mirrors are not averaged: ' + JSON.stringify([calm, raw]));
  console.log('world: pixels that throw dice are averaged (' + calm.spread.toFixed(1) + ' against ' + raw.spread.toFixed(1) + ')');
  // a pillar in the middle: its shadow falls away from the sun, on the left half first, then on the right half
  const right = await halves('sun', 0), left = await halves('sun', 1), dusk = await halves('sun', 2);
  assert.ok(right[1].mean > right[0].mean * 1.05 && left[0].mean > left[1].mean * 1.05, 'the shadow does not follow the sun: ' + JSON.stringify([right, left])); assert.ok(dusk[0].mean > 30 && dusk[0].mean < left[0].mean, 'three degrees after sunset the ground is black or as bright as by day: ' + JSON.stringify(dusk));
  console.log('world: the shadow follows the sun (' + [...right, ...left].map(v => v.mean.toFixed(0)).join(', ') + '), dusk is dim and not black (' + dusk[0].mean.toFixed(0) + ')');
  const [hole, whole] = await halves('powers');
  assert.ok(whole.mean > 60 && Math.abs(hole.mean / whole.mean - 1) < .02, 'a square of a negative number is a hole on cards that take pow() literally: ' + JSON.stringify([hole, whole]));
  console.log('world: undefined maths leaves no hole (' + hole.mean.toFixed(0) + ' and ' + whole.mean.toFixed(0) + ')');
  // colours asked for with SEEN(#rrggbb), measured on the screen
  await page.evaluate(() => window.__deck.test.seek('seen', 0, 3)); const fields = (await page.screenshot()).toString('base64');
  const shown = await page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(960, 540).getContext('2d'); g.drawImage(im, 0, 0); return [120, 360, 600, 840].map(x => [...g.getImageData(x, 200, 1, 1).data].slice(0, 3)); }, fields);
  const asked = [[233, 223, 208], [115, 67, 14], [93, 63, 89], [142, 160, 171]]; assert.ok(shown.every((c, i) => c.every((v, k) => Math.abs(v - asked[i][k]) <= 4)), 'SEEN misses the colour: ' + JSON.stringify(shown) + ' for ' + JSON.stringify(asked));
  console.log('world: a colour asked for with SEEN comes out on the screen (' + shown.map(c => c.join(' ')).join(', ') + ')');
  // the same words at the end of one step and at the start of the next: the whole frame, headline included, has to be the same picture
  const frame = async (beat, t) => { await page.evaluate(([b, t]) => window.__deck.test.seek('steps', b, t), [beat, t]); const shot = (await page.screenshot()).toString('base64');
    return page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(96, 54).getContext('2d'); g.drawImage(im, 0, 0, 96, 54); const d = g.getImageData(0, 0, 90, 50).data; return Array.from({ length: d.length / 4 }, (_, i) => d[i * 4 + 1]); }, shot); };
  const gap = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length, open = await frame(0, .05), old = await frame(0, 5), click = await frame(1, .02), later = await frame(1, .75);
  assert.ok(gap(old, click) < 1, 'the picture jumps at the click: ' + gap(old, click)); assert.ok(gap(old, later) > 1, 'the old caption is still there after .75 s');
  const low = f => f.slice(90 * 22).reduce((a, b) => a + b, 0) / (f.length - 90 * 22); assert.ok(Math.abs(low(open) / low(old) - 1) < .04, 'the picture gets darker when the caption arrives: ' + [low(open), low(old)]);
  console.log('world: a click moves nothing by itself (' + gap(old, click).toFixed(2) + '), the caption darkens nothing (' + low(open).toFixed(0) + ' and ' + low(old).toFixed(0) + ')');
  // the shade belongs to the words: none between two lines that are seconds apart, none after a line that ends inside its beat
  const wall = async (beat, t) => { await page.evaluate(([b, t]) => window.__deck.test.seek('pause', b, t), [beat, t]); const shot = (await page.screenshot()).toString('base64');
    return page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(960, 540).getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(300, 100, 1, 1).data[0]; }, shot); };
  const lit = [await wall(0, 3.5), await wall(1, 2), await wall(1, 5.8), await wall(1, 7.8)];
  assert.ok(lit[0] < 215 && lit[2] < 215, 'no shade behind light type on a white wall: ' + lit); assert.ok(Math.abs(lit[1] - 233) <= 4, 'a shade without words, between two lines: ' + lit); assert.ok(Math.abs(lit[3] - 233) <= 4, 'a shade without words, after a line that has ended: ' + lit);
  console.log('world: the shade comes and goes with the words (' + lit.join(', ') + ')');
  const small = async beat => { await page.evaluate(b => window.__deck.test.seek('rays', b, 1), beat); const shot = (await page.screenshot()).toString('base64');
    return page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(160, 90).getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 160, 90); const d = g.getImageData(0, 0, 160, 80).data; return Array.from({ length: d.length / 4 }, (_, i) => .2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2]); }, shot); };
  const drawn = []; for (const b of [0, 2, 4]) { const off = await small(b), on = await small(b + 1); drawn.push(off.filter((v, i) => Math.abs(v - on[i]) > 4).length / off.length); }
  assert.ok(drawn[0] < .001, 'a sun that stands free throws rays: ' + drawn); assert.ok(drawn[1] > .05, 'no rays between the posts: ' + drawn); assert.ok(drawn[2] > .004, 'a cloud does not cut the light: ' + drawn);
  console.log('world: rays need a thing that cuts them (free sun ' + drawn.map(v => (v * 100).toFixed(1) + ' %').join(', posts ').replace(/, posts ([^,]*)$/, ', cloud $1') + ' of the picture)');
} finally { await browser.close(); await rm(dir, { recursive: true, force: true }); }
