// The table of costs (?cost): every beat has its lines, the large things stand there by name, and the scene is whole again afterwards.
// The frames are not drawn here, only counted: what a thing costs can be read on a real graphics card alone.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const kit = fileURLToPath(new URL('../skill/cinema-deck/assets/fidelity/', import.meta.url)), dir = await mkdtemp(join(tmpdir(), 'cinema-')), deck = process.argv[2] || join(dir, 'deck.html'), topic = join(kit, '.cost-' + process.pid + '.json');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  if (!process.argv[2]) { const t = JSON.parse(await readFile(join(kit, 'example-templates.json'), 'utf8')); t.sequence = ['still']; t.scenes = { still: t.scenes.still }; await writeFile(topic, JSON.stringify(t)); execFileSync('node', [join(kit, 'build.mjs'), topic, deck, '--draft', '--cost'], { stdio: 'pipe' }); }
  const page = await (await browser.newContext({ offline: true, viewport: { width: 240, height: 135 } })).newPage(); page.setDefaultTimeout(3e5); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { const state = () => (globalThis.__stages || []).map(S => { const m = []; S.world.traverse(o => m.push(o.layers.mask)); return [!!S.shadow, !!S.mirror, S.frame?.samples ?? 0, ...m].join(); }).join('|');
    const t = setInterval(() => { const d = window.__deck; if (!d?.probe || d.counted) return; clearInterval(t); d.fast = true; d.counted = []; d.probe = () => { d.counted.push(state()); return [10, 5]; }; }, 5); });
  await page.goto(pathToFileURL(deck).href + '?quick&cost'); await page.waitForFunction(() => window.benchDone, null, { polling: 250 });
  const { costs, counted, beats, hold } = await page.evaluate(() => ({ costs: window.__bench.costs, counted: window.__deck.counted, hold: window.__deck.hold, beats: window.__deck.scenes.flatMap(s => s.beats.map((_, b) => s.id + ' ' + (b + 1))) }));
  assert.deepEqual(errors, []); assert.deepEqual(costs.map(c => c.name), beats, 'every beat has a table'); assert.ok(!hold, 'the talk stands still after the table');
  for (const c of costs) { const rows = c.list.map(r => r[0]); for (const need of ['everything', 'half of the pixels', 'all things gone', 'no shadow map']) assert.ok(rows.includes(need), c.name + ': no line "' + need + '", only ' + rows.join(', ')); assert.ok(rows.some(r => /^#\d+ \S.* \d+k x\d+$/.test(r)), c.name + ': no thing stands in the table: ' + rows.join(', ')); }
  assert.ok(new Set(counted).size > 3, 'nothing was ever taken away'); assert.equal(counted.at(-1), counted[0], 'the scene is whole again at the end');
  console.log('cost: ' + costs.length + ' tables, ' + costs.reduce((n, c) => n + c.list.length, 0) + ' lines, the scene is whole again');
} finally { await browser.close(); await rm(dir, { recursive: true, force: true }); await rm(topic, { force: true }); }
