// Screenshot review: one frame at the end of every beat and one at the midpoint of every cut, a contact sheet,
// image metrics per frame (metrics.json) and optional side-by-side sheets against look targets.
//
// node review.mjs deck.html review-folder [scene-id ...] [--strips] [--compare scene=glob ...] [--size 960x540]
//
//   --strips                                      one film strip per scene, strip-<scene>.png: every beat in four frames, at 15, 45
//                                                 and 75 % of its time and at its end. Shows whether something happens in a beat
//                                                 and whether the picture then stands. strips.png puts all of them on one sheet.
//   --compare land=reference/targets/lamp-*.jpg   puts the frames of scene "land" next to the matching target
//                                                 frames in compare-land.png. Repeat for more scenes. A glob may
//                                                 also point at any folder of JPEG or PNG files.
//   --compare all=path/to/targets                 one sheet per reviewed scene against every image in the folder
//
// A second review into the same folder names the beats that look different from the first one and shows them side by side in before.png.
//
// Look at contact.png, squint.png (is there one hero shape per frame?) and every compare-*.png before you call a scene finished. metrics.json lists, per frame,
// the value range, dark anchor, highlights and haze, and the rules a frame misses (see metrics.mjs).
import { createRequire } from 'node:module';
import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { resolve, join, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { measure, judge, row, changed, planes, ground } from './metrics.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const argv = process.argv.slice(2);
const compare = [];
const positional = [];
let size = [960, 540], strips = false, plain = false;   // --plain: pictures only, no rules (closeup.mjs)
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--compare') compare.push(argv[++i]);
  else if (argv[i].startsWith('--compare=')) compare.push(argv[i].slice(10));
  else if (argv[i] === '--strips') strips = true;
  else if (argv[i] === '--plain') plain = true;
  else if (argv[i] === '--size') size = argv[++i].split('x').map(Number);
  else positional.push(argv[i]);
}
const [deck, folder = 'review', ...named] = positional, only = named.flatMap(n => n.split(',')).map(n => n.trim()).filter(Boolean);
if (!deck) { console.error('Usage: node review.mjs deck.html review-folder [scene-id ...] [--strips] [--compare scene=glob ...]'); process.exit(1); }

/** Minimal glob: a folder, or a path whose last segment may contain * and ?. */
async function expand(pattern) {
  const full = resolve(pattern);
  const images = f => /\.(png|jpe?g|webp)$/i.test(f);
  try { return (await readdir(full)).filter(images).sort().map(f => join(full, f)); } catch {}
  const dir = dirname(full), re = new RegExp('^' + basename(full).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  try { return (await readdir(dir)).filter(f => re.test(f) && images(f)).sort().map(f => join(dir, f)); } catch { return []; }
}

const out = resolve(folder);
await mkdir(out, { recursive: true });
// The pictures of the last review move to last/, and every beat is compared with its earlier self: a repair in one beat must not
// quietly break another one (a light that went out, an object that no longer arrives).
const last = join(out, 'last'), old = new Set(); if (!plain) { await rm(last, { recursive: true, force: true }); await mkdir(last, { recursive: true }); }
const keep = async name => { if (!plain) try { await rename(join(out, name), join(last, name)); old.add(name); } catch {} };
const sandbox = process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0;
const args = process.env.CINEMA_TEST_WEBGL === 'gpu' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ chromiumSandbox: sandbox, args });
const errors = [];
const shots = [], film = new Map(), AT = [.15, .45, .75];
const html = (body, cols, w) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:16px;background:#111;color:#ddd;font:14px system-ui;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:14px}
  figure{margin:0}img{width:${w}px;height:${Math.round(w * 9 / 16)}px;object-fit:cover;display:block}figcaption{padding:4px 2px}
  figcaption b{color:#f6b26b;font-weight:500}h2{grid-column:1/-1;margin:8px 0 0;font:600 15px system-ui;color:#fff}</style></head><body>${body}</body></html>`;
async function sheet(name, body, cols, w) {
  await writeFile(join(out, name + '.html'), html(body, cols, w));
  const page = await (await browser.newContext({ viewport: { width: cols * (w + 14) + 32, height: 400 } })).newPage();
  await page.goto(pathToFileURL(join(out, name + '.html')).href);
  await page.screenshot({ path: join(out, name + '.png'), fullPage: true });
  await page.close();
}
let report = [], how = {}, moved = [];
try {
  const page = await (await browser.newContext({ offline: true, viewport: { width: size[0], height: size[1] } })).newPage(); page.setDefaultTimeout(1000 * (+process.env.CINEMA_TEST_PATIENCE || 300));   // software rendering is slow
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(pathToFileURL(resolve(deck)).href + '?headless');
  // an error while the deck starts would leave the wait hanging for minutes: say it at once
  for (const t = Date.now(); !await page.evaluate(() => window.ready === true);) { if (errors.length || Date.now() - t > 300000) { console.error('The deck does not start: ' + (errors[0] || 'nothing after five minutes')); process.exit(1); } await page.waitForTimeout(100); }
  const scenes = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.length })));
  how = await page.evaluate(() => JSON.parse(document.querySelector('meta[name="cinema-render"]')?.content || '{}'));
  const active = scenes.filter(s => !only.length || only.includes(s.id)), unknown = only.filter(id => !scenes.some(s => s.id === id));
  if (unknown.length) { console.error('No scene named ' + unknown.join(', ') + '. This deck has: ' + scenes.map(s => s.id).join(', ')); await browser.close(); process.exit(1); }
  for (const scene of active) {
    const index = scenes.findIndex(s => s.id === scene.id);
    if (index > 0) {
      const carried = await page.evaluate(async id => { globalThis.__cinemaCarried = undefined; globalThis.__cinemaGauge = true; await window.__deck.test.trans(id, .5); globalThis.__cinemaGauge = false; return globalThis.__cinemaCarried ?? null; }, scene.id);
      const name = 'cut-' + scene.id + '.png'; await keep(name);
      await page.screenshot({ path: join(out, name) });
      shots.push({ file: name, label: 'cut into ' + scene.id, scene: scene.id, cut: true, ...(carried ? { carried } : {}) });
    }
    if (strips) { await mkdir(join(out, 'strips'), { recursive: true }); film.set(scene.id, []); }
    for (let beat = 0; beat < scene.beats; beat++) {
      if (strips) for (const f of AT) {
        await page.evaluate(async ([id, i, k]) => { const d = window.__deck, e = d.scenes.find(s => s.id === id).beats[i]; await d.test.seek(id, i, (e.delay || 0) + e.dur * k); }, [scene.id, beat, f]);
        const name = join('strips', scene.id + '-' + (beat + 1) + '-' + Math.round(f * 100) + '.jpg');
        await page.screenshot({ path: join(out, name), type: 'jpeg', quality: 88 });
        film.get(scene.id).push({ file: name, label: 'beat ' + (beat + 1) + ' · ' + Math.round(f * 100) + ' %' });
      }
      await page.evaluate(async ([id, i]) => {
        const d = window.__deck, e = d.scenes.find(s => s.id === id).beats[i];
        globalThis.__cinemaGauge = true; globalThis.__cinemaDepth = undefined; globalThis.__cinemaLabels = undefined; globalThis.__cinemaHero = undefined; globalThis.__cinemaCaption = null;   // kit scenes set it again while rendering; reference scenes leave it empty
        await d.test.seek(id, i, (e.delay || 0) + e.dur + .4);
      }, [scene.id, beat]);
      const name = scene.id + '-' + (beat + 1) + '.png'; await keep(name);
      await page.screenshot({ path: join(out, name) });
      if (strips) film.get(scene.id).push({ file: name, label: 'beat ' + (beat + 1) + ' · end' });
      const [cap, look, hero, labels] = await page.evaluate(([id, i]) => { const h = globalThis.__cinemaHero;
        return [globalThis.__cinemaCaption ?? null, window.__deck.scenes.find(s => s.id === id).beats[i].look ?? null, h ?? null, Object.entries(globalThis.__cinemaLabels || {}).filter(([, l]) => l).map(([text, l]) => ({ text, ...l }))]; }, [scene.id, beat]);
      const [depth, view] = await page.evaluate(() => { const d = globalThis.__cinemaDepth; globalThis.__cinemaGauge = false; return [d ?? null, globalThis.__cinemaView ?? null]; });
      shots.push({ ...(depth ? { planes: planes(depth) } : {}), ...(depth && view ? { ground: ground(depth, view) } : {}), file: name, label: scene.id + ' · beat ' + (beat + 1), scene: scene.id, caption: cap && { box: cap.box, ink: cap.ink }, look, hero, labels: [...labels.filter(l => l.text.trim()).map(l => { const same = (cap?.lines || []).find(c => c.text === l.text); return same && l.box && same.box && Math.abs(l.box[0] - same.box[0]) + Math.abs(l.box[1] - same.box[1]) > 60 ? { ...l, twice: true } : same ? null : l; }).filter(Boolean), ...(cap?.lines || []).map(l => ({ ...l, line: true }))] });
    }
  }
  const boxes = shots.map(s => s.caption ? [s.caption.box[0] / 1920, s.caption.box[1] / 1080, s.caption.box[2] / 1920, s.caption.box[3] / 1080] : null);
  let end = null; const before = shots.map((s, i) => { if (s.cut) return undefined; const b = end !== null && shots[end].scene === s.scene ? end : undefined; end = i; return b; });   // the end frame of the beat before, in the same scene
  const metrics = await measure(shots.map(s => join(out, s.file)), undefined, boxes, before, shots.map(s => s.labels), shots.map(s => s.hero?.onscreen && !s.hero.flat ? s.hero.box : null));
  report = shots.map((s, i) => { const m = { ...metrics[i], ...(s.caption ? { ink: s.caption.ink, captionBox: s.caption.box } : {}), ...(s.hero ? { hero: s.hero } : {}) }; return { ...s, ...m, misses: s.cut ? [] : judge(m, s.look) }; });
  await writeFile(join(out, 'metrics.json'), JSON.stringify(report, null, 2) + '\n');
  const tag = r => plain ? '' : r.misses.length ? ' <b>' + r.misses.map(m => m.key).join(', ') + '</b>' : '';
  const broken = errors.length ? `<h2 style="color:#ff6b5e">This deck has errors, so pictures below may be missing something or show an older state: ${[...new Set(errors)].map(e => e.replace(/[<&]/g, ' ').slice(0, 220)).slice(0, 3).join(' · ')}</h2>` : '';
  await sheet('contact', broken + report.map(r => `<figure><img src="${r.file}"><figcaption>${r.label}${tag(r)}</figcaption></figure>`).join(''), 3, 480);
  // Squint test: small, blurred, grey. The hero must still read as one clear shape, away from the caption corner.
  await sheet('squint', report.filter(r => !r.cut).map(r => `<figure><img src="${r.file}" style="filter:grayscale(1) blur(3px) contrast(1.1)"><figcaption>${r.label}</figcaption></figure>`).join(''), 6, 220);

  // What looks different from the last review: before.png shows each of these pairs, the earlier picture on the left
  const again = shots.filter(s => old.has(s.file)); if (again.length) { const d = await changed(again.map(s => [join(last, s.file), join(out, s.file)])); moved = again.map((s, i) => ({ ...s, d: d[i] })).filter(s => s.d > .04).sort((a, b) => b.d - a.d);
    if (moved.length) await sheet('before', moved.map(m => `<figure><img src="last/${m.file}"><figcaption>${m.label} · last review</figcaption></figure><figure><img src="${m.file}"><figcaption>${m.label} · now, changed by ${m.d.toFixed(2)}</figcaption></figure>`).join(''), 2, 640); }

  const cells = list => list.map(f => `<figure><img src="${f.file}"><figcaption>${f.label}</figcaption></figure>`).join('');
  for (const [id, list] of film) await sheet('strip-' + id, '<h2>' + id + '</h2>' + cells(list), 4, 400);
  if (film.size > 1) await sheet('strips', [...film].map(([id, list]) => '<h2>' + id + '</h2>' + cells(list)).join(''), 4, 300);

  for (const spec of compare) {
    const eq = spec.indexOf('=');
    if (eq < 1) { console.error('Use --compare scene=glob, got ' + spec); process.exitCode = 1; continue; }
    const key = spec.slice(0, eq), targets = await expand(spec.slice(eq + 1));
    if (!targets.length) { console.error('No target images for ' + spec); process.exitCode = 1; continue; }
    const ids = key === 'all' ? active.map(s => s.id) : [key];
    const allMetrics = await measure(targets);
    // With many targets ("all"), each scene is compared with four of them: those made the same way (render.how in the storyboard), and among these the closest in value, saturation and warmth.
    const KIN = { scanned: 'aim|dominoes|lamp-[12]', traced: 'lamp-[34]|swarm-[34]|futures|boat', landscape: 'futures|boat|lamp-[34]', simulated: 'dominoes|boat|aim', crowd: 'swarm|lamp-[12]|dominoes', paper: 'tower|calendar|pile', print: 'loop|office', type: 'office|loop|questions' };
    const dist = (a, b) => Math.abs(a.mean - b.mean) + Math.abs(a.p5 - b.p5) + Math.abs(a.p95 - b.p95) + Math.abs(a.saturation - b.saturation) + Math.abs(a.warmth - b.warmth);
    for (const id of ids) {
      const mine = report.filter(r => r.scene === id && !r.cut);
      if (!mine.length) { console.error('No reviewed frames for scene ' + id); process.exitCode = 1; continue; }
      let pick = targets.map((f, i) => i);
      const kin = KIN[how[id]] && new RegExp('^(' + KIN[how[id]] + ')'), near = kin ? pick.filter(i => kin.test(basename(targets[i]))) : [];
      if (pick.length > 6) pick = (near.length ? near : pick).map(i => [i, Math.min(...mine.map(m => dist(m, allMetrics[i])))]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(([i]) => i);
      const targetsHere = pick.map(i => targets[i]), targetMetrics = pick.map(i => allMetrics[i]);
      const rows = Math.max(mine.length, targetsHere.length);
      let body = '<h2>' + id + ' (left) · look targets (right)</h2>';
      const fmt = m => `range ${m.contrast} · p5 ${m.p5} · p95 ${m.p95} · haze ${m.haze}`;
      for (let i = 0; i < rows; i++) {
        const a = mine[i], b = targetsHere[i], bm = targetMetrics[i];
        body += a ? `<figure><img src="${a.file}"><figcaption>${a.label} · ${fmt(a)}${tag(a)}</figcaption></figure>` : '<figure></figure>';
        body += b ? `<figure><img src="${pathToFileURL(b).href}"><figcaption>${basename(b)} · ${fmt(bm)}</figcaption></figure>` : '<figure></figure>';
      }
      await sheet('compare-' + id, body, 2, 640);
    }
  }
} finally { await browser.close(); }
if (!only.length) for (const w of row(report)) console.warn('look: ' + w);
for (const r of report) if (r.carried && (r.carried.size > 1.5 || r.carried.off > .4)) console.warn('look: ' + r.label + ': the thing that is carried over stands elsewhere in the next picture (' + (r.carried.size > 1.5 ? r.carried.size + ' times the size' : '') + (r.carried.size > 1.5 && r.carried.off > .4 ? ', ' : '') + (r.carried.off > .4 ? 'moved by ' + Math.round(r.carried.off * 50) + ' % of the frame height' : '') + '). Set the first camera key of ' + r.scene + ' so that it has the same place and size as in the last frame before the cut.');
console.log(shots.length + ' frames, contact.png and metrics.json in ' + out);
if (old.size) console.log(moved.length ? 'changed since the last review: ' + moved.map(m => m.label + ' (' + m.d.toFixed(2) + ')').join(', ') + '. Did you mean to change every one of them? Look at before.png' : 'nothing looks different from the last review');
for (const r of report) for (const m of r.misses) console.warn('look: ' + r.label + ': ' + m.why);
if (errors.length) { console.error('Page errors:\n' + [...new Set(errors)].join('\n')); process.exitCode = 1; }
