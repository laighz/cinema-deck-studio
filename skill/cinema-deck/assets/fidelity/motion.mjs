#!/usr/bin/env node
// node motion.mjs deck.html [deck.html ...] [--out folder] [--scenes a,b] [--topic topic.json]
// node motion.mjs deck.html --flicker [--scenes a,b]   does anything crackle? See the comment at `flicker`.
// The topic file (default: topic.json next to the deck) only tells which scene is meant as the peak.
// How the picture moves inside every beat, not only from one end frame to the next. Every beat is sampled each quarter second at 320 x 180 and
// each sample is compared with the one before (mean change of the picture per second, 0 to 1). Prints per beat how fast the picture changes at its
// peak, how much is left at the end and when the main action is over, and per deck the middle values. It also names moments that no end frame
// shows: a flash (much more pure white than at the start and at the end of the beat) and a hole (the picture is black in between). The reference deck:
// middle of 43 beats: peak .39, .035 left at the end, main action over after 6 s, in motion for 43 % of the beat. Software rendering is fine: the clock is set by hand.
// It also writes down which effects would sound at which second and holds them against the movement: the largest movement of a beat without a sound, a blow where nothing moves.
// Every beat is measured a second time with the lens stopped (last column: the change of the whole picture and of its busiest field in the strongest second, caption left out).
// A beat in which almost nothing is left then has a camera move and no event. If the move itself is what the beat says, the script says so: "Camera alone, beat 2: why" (script/<scene>.md).
// With --out the list goes to <deck>-motion.json; sounds.mjs --deck topic.json out.wav --cues <that file> then plays the whole talk with its effects.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { events, lensOnly, soundOnPicture } from './metrics.mjs';
import { lensAlone } from './script.mjs';
import { openDeck } from './open.mjs';
import { chromium } from './browser.mjs';


const args = process.argv.slice(2), take = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const crackle = args.includes('--flicker'); if (crackle) args.splice(args.indexOf('--flicker'), 1);
const out = take('--out'), topic = take('--topic'), STEP = .25, named = [...(take('--scenes')?.split(',') || []), ...args.filter(a => /^[a-z][a-z0-9-]*$/.test(a) && !existsSync(a))], only = named.length ? named : null; for (const a of named) if (args.includes(a)) args.splice(args.indexOf(a), 1);   // motion.mjs deck.html heater, like review.mjs
if (!args.length) { console.error('Usage: node motion.mjs deck.html [...] [--out folder] [scene ...] [--topic topic.json] [--flicker]   (--flicker is a run of its own)'); process.exit(1); }
const quart = v => { const s = [...v].sort((a, b) => a - b), at = q => s[Math.min(s.length - 1, Math.floor(q * s.length))]; return s.length ? [at(.25), at(.5), at(.75)] : [0, 0, 0]; };
const middle = v => quart(v)[1];

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const eye = await (await browser.newContext()).newPage();   // decodes the screenshots and compares each with the one before
await eye.evaluate(() => { let prev = null; window.diff = async (b64, first) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(160, 90).getContext('2d'); g.drawImage(im, 0, 0, 160, 90);
  const a = g.getImageData(0, 0, 160, 90).data; let e = 0, w = 0, m = 0; for (let i = 0; i < a.length; i += 4) { const lo = Math.min(a[i], a[i + 1], a[i + 2]); if (lo > 246) w++; m += Math.max(a[i], a[i + 1], a[i + 2]); if (!first) e += Math.max(Math.abs(a[i] - prev[i]), Math.abs(a[i + 1] - prev[i + 1]), Math.abs(a[i + 2] - prev[i + 2])); } prev = a; const n = 160 * 90; return [e / (n * 255), w / n, m / (n * 255)]; };
  // two pictures taken with the same lens, a second apart: the change of each of 16 x 9 fields
  window.fields = async (...two) => { const d = []; for (const b64 of two) { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const g = new OffscreenCanvas(160, 90).getContext('2d'); g.drawImage(im, 0, 0, 160, 90); d.push(g.getImageData(0, 0, 160, 90).data); }
    const f = new Array(144).fill(0), [a, b] = d; for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) { const i = (y * 160 + x) * 4; f[Math.floor(y / 10) * 16 + Math.floor(x / 10)] += Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) / 25500; } return f; }; });

if (topic && !existsSync(topic)) { console.error(`No file ${topic}`); process.exit(1); }
const peakOf = file => existsSync(file) ? Object.entries(JSON.parse(readFileSync(file, 'utf8')).board || {}).find(([, b]) => b?.peak)?.[0] : undefined;

const reasons = (deck, id) => { const f = join(dirname(resolve(topic || join(dirname(resolve(deck)), 'topic.json'))), 'script', id + '.md'); return existsSync(f) ? lensAlone(readFileSync(f, 'utf8')) : {}; };

// The end of every beat as it runs on stage: 1280 x 720, a sixtieth of a second from frame to frame. A pixel flickers when it gets clearly brighter and
// at once darker again, or the other way round: a thing that moves does not do that, a light smaller than a pixel does. The frame is cut into 16 x 9 fields,
// the number is the share of flickering pixels per frame in the worst one. No still and no sample every quarter second can show this fault.
const LIMIT = .013, LOOK = .008, flicker = async deck => {
  const page = await (await browser.newContext({ offline: true, viewport: { width: 1280, height: 720 } })).newPage(), look = await (await browser.newContext()).newPage(); page.setDefaultTimeout(9e5); look.setDefaultTimeout(9e5);
  await look.evaluate(() => { const W = 1280, H = 720, g = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }); let F = []; window.add = async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H).data, v = new Uint8Array(W * H); for (let i = 0; i < v.length; i++) v[i] = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); F.push(v); };
    window.worst = () => { const n = new Float64Array(144), k = F.length - 2; for (let f = 0; f < k; f++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = F[f + 1][i] - F[f][i], b = F[f + 2][i] - F[f + 1][i]; if (a * b < 0 && Math.min(Math.abs(a), Math.abs(b)) > 16) n[Math.floor(y / 80) * 16 + Math.floor(x / 80)]++; } F = []; const m = n.indexOf(Math.max(...n)); return [n[m] / (6400 * k), m % 16, Math.floor(m / 16)]; }; });
  await openDeck(page, deck);
  const scenes = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, ends: s.beats.map(b => (b.delay || 0) + b.dur + 1) }))), bad = [], near = []; console.log(`\n${basename(deck)}\nscene         beat  flicker, worst field`);
  for (const s of scenes) { if (only && !only.includes(s.id)) continue; for (const [i, end] of s.ends.entries()) {
    for (let k = 0; k < 18; k++) { await page.evaluate(([id, i, t]) => window.__deck.test.seek(id, i, t), [s.id, i, end + k / 60]); if (k > 7) await look.evaluate(b => add(b), (await page.screenshot()).toString('base64')); }
    const [v, x, y] = await look.evaluate(() => worst()), place = `${['left', 'middle', 'right'][Math.floor(x / 5.4)]} ${['top', 'middle', 'bottom'][Math.floor(y / 3)]}`; if (v > LOOK) (v > LIMIT ? bad : near).push(`${s.id} beat ${i + 1} (${(v * 100).toFixed(1)} %, ${place})`); console.log(`${s.id.padEnd(14)}${String(i + 1).padEnd(6)}${(v * 100).toFixed(2)} %  ${place}`); } }
  console.log(bad.length ? `crackle: ${bad.join(', ')}. Something there is smaller than a pixel and jumps from frame to frame. Make it at least one pixel large in both directions or fade it out (references/worlds.md, "Lights on the horizon that crackle").` : 'Nothing crackles.'); if (near.length) console.log(`look there once at full size: ${near.join(', ')}. Grass in the wind and polished metal may reach 1.2 %, lights and windows may not.`); await page.close(); await look.close();
};

for (const deck of args) {
  if (crackle) { await flicker(deck); continue; }
  const page = await (await browser.newContext({ offline: true, viewport: { width: 320, height: 180 } })).newPage(); page.setDefaultTimeout(9e5);
  await openDeck(page, deck);
  const heard = readFileSync(resolve(deck), 'utf8').includes('__cinemaCues'); await page.evaluate(() => { globalThis.__cinemaCues = null; });   // decks built before kit.cues wrote its list say nothing about sound
  // seek plays a scene from its first second in steps of a sixtieth, every beat for its delay, its length and at most 1.5 s of hold: one seek to the end fires every effect once, at its time
  const cuesOf = id => page.evaluate(async id => { const s = window.__deck.scenes.find(s => s.id === id), n = s.beats.length - 1, long = b => (b.delay || 0) + b.dur + Math.min(1.5, b.hold ?? 1.5); globalThis.__cinemaCues = []; await window.__deck.test.seek(id, n, long(s.beats[n])); const all = globalThis.__cinemaCues; globalThis.__cinemaCues = null;
    const starts = s.beats.map((b, i) => s.beats.slice(0, i).reduce((t, b) => t + long(b), 0)); return s.beats.map((b, i) => all.filter(c => c[0] === i).map(([, t, name, o]) => [Math.max(0, Math.round((t - starts[i]) * 100) / 100), name, o])); }, id);
  const scenes = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.map(b => ({ dur: b.dur, delay: b.delay || 0 })) }))), rows = [];
  const holds = readFileSync(resolve(deck), 'utf8').includes('__cinemaHold'); await page.evaluate(() => { globalThis.__cinemaHold = {}; }); let words = []; const alone = [], scripts = {};   // decks built before the lens could be stopped say nothing about it
  console.log(`\n${basename(deck)}\n${'scene'.padEnd(14)}beat  peak   rest  over after    lens stopped`);
  const lost = (only || []).filter(id => !scenes.some(s => s.id === id)); if (lost.length) { console.error(`No scene ${lost.join(', ')}. The deck has: ${scenes.map(s => s.id).join(', ')}`); process.exit(1); }
  for (const s of scenes) { if (only && !only.includes(s.id)) continue;
    const sounds = heard ? await cuesOf(s.id) : [];
    for (const [i, b] of s.beats.entries()) { const end = b.delay + b.dur + 1.5, n = Math.min(60, Math.ceil(end / STEP)), step = end / n, curve = [], white = [], light = [], shoot = async t => { await page.evaluate(([id, i, t]) => window.__deck.test.seek(id, i, t), [s.id, i, t]); return (await page.screenshot()).toString('base64'); };
      const jump = i ? (await eye.evaluate(x => window.diff(x), await shoot(.1)))[0] : 0;   // a tenth of a second after the click against the last frame before it (reference: middle .002 at the click itself, never more than .06 a tenth later)
     
      const fields = [], caption = () => page.evaluate(() => globalThis.__cinemaCaption?.box ?? null); words = words.slice(-1);
      for (let k = 0; k <= n; k++) { const shot = await shoot(k * step), [v, w, m] = await eye.evaluate(([x, first]) => window.diff(x, first), [shot, !k && !i]); white.push(w); light.push(m); if (k) curve.push(+(v / step).toFixed(5)); words.push(await caption());
        if (holds && k % 4 === 0 && k + 2 <= n) { const to = Math.min(n, k + 4); await page.evaluate(() => { __cinemaHold.on = true; }); const later = await shoot(to * step); await page.evaluate(() => { __cinemaHold.on = false; }); fields.push((await eye.evaluate(x => window.fields(...x), [shot, later])).map(v => v / ((to - k) * step))); } }
      const free = [...Array(144).keys()].filter(f => !words.some(b => b && f % 16 * 120 < b[2] && f % 16 * 120 + 120 > b[0] && Math.floor(f / 16) * 120 < b[3] && Math.floor(f / 16) * 120 + 120 > b[1])), still = fields.map(f => [free.reduce((a, q) => a + f[q], 0) / free.length, Math.max(...free.map(q => f[q]))]);   // the caption does not count: a line that comes in is no event
      const c = curve.slice(1), peak = [...c].sort((a, b) => b - a)[1] ?? 0, rest = middle(c.slice(-4)), big = c.map((v, k) => v > rest + .25 * (peak - rest) ? k : -1).filter(k => k >= 0), acts = peak > .05;   // the first sample is the cut into the beat
      // moments between the end frames; the first half second belongs to the cut
      const from = Math.ceil(.5 / step), top = Math.max(...white.slice(from)), flash = top > Math.max(white[from], white.at(-1)) + .06 ? white.indexOf(top, from) * step : 0;
      const holes = light.slice(from, -1).filter(m => m < .012).length * step, hole = light[from] > .02 && light.at(-1) > .02 && holes >= .5 ? holes : 0;
      const idle = lensOnly(still, !i), why = idle !== null && (scripts[s.id] ||= reasons(deck, s.id))[i + 1]; if (idle !== null) alone.push({ id: s.id, beat: i + 1, idle, why });
      const odd = [jump > .1 && !await page.evaluate(() => globalThis.__cinemaHero?.flat) && `the picture jumps at the click (${jump.toFixed(2)}): a cut inside the scene, or something is switched instead of moved`, flash && `flash at ${flash.toFixed(1)} s: ${Math.round(top * 100)} % of the frame is pure white, at the end ${Math.round(white.at(-1) * 100)} %`, hole && `black for ${hole.toFixed(1)} s in between`].filter(Boolean).join(', ');
      const row = { scene: s.id, beat: i + 1, still, step, curve, peak, rest, cues: sounds[i], jump, odd, over: acts ? (big.at(-1) + 2) * step : 0, share: acts ? big.length / c.length : 0 }; rows.push(row);
      console.log(`${s.id.padEnd(14)}${String(i + 1).padEnd(6)}${peak.toFixed(3)}  ${rest.toFixed(3)}  ${(acts ? row.over.toFixed(1) + ' s' : 'stands still').padEnd(14)}${still.length ? Math.max(...still.map(x => x[0])).toFixed(3) + ' / ' + Math.max(...still.map(x => x[1])).toFixed(2) : ''}   ${odd}`); } }
  if (holds) { const open = alone.filter(a => !a.why); console.log(`\nlens stopped: ${open.length ? 'almost nothing happens in ' + open.map(a => `${a.id} beat ${a.beat} (${a.idle.toFixed(2)})`).join(', ') + '. A camera move alone is no event: let the thing itself do something. Or write into script/<scene>.md why the move is what the beat says: "Camera alone, beat ' + open[0].beat + ': …"' : 'something happens in every beat.'}`); alone.filter(a => a.why).forEach(a => console.log(`  ${a.id} beat ${a.beat}: only the lens moves, and the script says why: ${a.why}`)); }
  const act = rows.filter(r => r.peak > .05), line = (name, v, d = 3) => console.log(name.padEnd(30) + quart(v).map(x => x.toFixed(d)).join('  '));
  console.log(`\n${rows.length} beats, ${rows.length - act.length} without a main action. Quarter, middle, three quarters:`);
  line('peak (change per second)', rows.map(r => r.peak)); line('what is left at the end', rows.map(r => r.rest)); line('jump at the click', rows.filter(r => r.beat > 1).map(r => r.jump)); line('main action over after (s)', act.map(r => r.over), 1); line('share of the beat in action', act.map(r => r.share), 2);
  // one event per scene: in the reference eleven of thirteen scenes have a beat that reaches .5 or more, after a quiet first beat (middle .08)
  const found = events(rows, peakOf(topic || join(dirname(resolve(deck)), 'topic.json'))); console.log(`\nlargest event of every scene (reference: middle .64)       ${found.list.map(([id, v]) => id + ' ' + v.toFixed(2)).join(', ')}`); found.say.forEach(x => console.log(x));
  if (heard) { const mute = scenes.filter(s => rows.some(r => r.scene === s.id) && !rows.some(r => r.scene === s.id && r.cues.length)).map(s => s.id), odd = rows.filter(r => !mute.includes(r.scene)).flatMap(r => soundOnPicture(r).map(x => `${r.scene} beat ${r.beat}: ${x}`));
    console.log(`\nsound and picture: ${rows.reduce((n, r) => n + r.cues.length, 0)} effects in ${rows.length} beats.${odd.length || mute.length ? '' : ' Every large movement has its sound, every blow hits something.'}`); odd.forEach(x => console.log('  ' + x)); if (mute.length) console.log('  no effects at all: ' + mute.join(', ')); }
  if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, basename(deck, '.html') + '-motion.json'), JSON.stringify(rows)); }
  await page.close();
}
await browser.close();
