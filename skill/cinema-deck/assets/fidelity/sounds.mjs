#!/usr/bin/env node
// The workbench for sound.mjs: listen, look things up, and check that everything still sounds like the reference.
//   node sounds.mjs [soundboard.html]          every scheme, place, song and effect on one page: click, listen, copy the JSON
//   node sounds.mjs --list                     names and what they are for
//   node sounds.mjs --check [name …]           plays them in headless Chromium and measures loudness, brightness, width, tuning
//   node sounds.mjs --calibrate                the same, then writes the trims to sound.levels.json
//   node sounds.mjs --reference                measures the reference's own thirteen beds again (sound.levels.json → reference)
//   node sounds.mjs --wav folder [name …]      writes what was measured as WAV files
//   node sounds.mjs --deck topic.json out.wav [--cues deck-motion.json]   the soundtrack of a whole talk: places, schemes, songs, cuts, and the effects of the scenes
//                                              at the seconds motion.mjs --out has written down
//   node sounds.mjs --schema                   writes sound.schema.json from the sound book
import { realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cinemaSound } from './sound.mjs';
import * as BOOK from './soundbook.mjs';

const from = 'var So=Math.PI*2,$T=36.708', to = 'var pA="precision highp float; in vec3 position;', ROW = 36.708, SR = 48000;
/** The audio engine of the reference as a script of its own, and the tables the sound module works on. */
export const TABLES = '{H:Gt,buf:hn,tone:We,sweep:ii,noise:en,done:rn,crumple:e0,Filter:Pi,rand:Eo,clamp:Vn,lerp:jn,smooth:qn,spectrum:_o,partials:lc,fx:Sr,pads:cc,ins:n0,trims:uA,beds:fA,Bed:qi,tuned:dA}';
export async function engine() {
  const source = await readFile(new URL('./source.html', import.meta.url), 'utf8'), a = source.indexOf(from), b = source.indexOf(to);
  if (a < 0 || b < a) throw new Error('The audio engine was not found in source.html.');
  return source.slice(a, b);
}
/** Names and needs without a browser: the tables are plain data and functions, nothing is played. */
export function catalogue(conf = {}) {
  const rand = i => { let t = i * 2654435761 >>> 0 || 1; return () => (t ^= t << 13, t >>>= 0, t ^= t >>> 17, t ^= t << 5, t >>>= 0, t / 4294967296); };
  return cinemaSound({ H: x => x, rand, clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth: v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }, fx: {}, pads: {} }, conf);
}
export const referenceEffects = BOOK.EFFECTS['from the reference'];
export const BEDS = { office: 3, tower: 4, boat: 3, loop: 4, swarm: 4, dominoes: 3, calendar: 4, lamp: 3, selectall: 3, aim: 4, futures: 3, pile: 2, questions: 3 };
const LEVELS = new URL('./sound.levels.json', import.meta.url);
export const levels = async () => { try { return JSON.parse(await readFile(LEVELS, 'utf8')); } catch { return { trims: {}, reference: {} }; } };

/* ------------------------------------------------ playing without speakers ------------------------------------------------ */
// jobs: [{ name, seconds, beats, scene?: { place, song, scheme, moods, tools }, bed? }]. The beats pass evenly over the seconds.
// A job may bring a timeline instead of evenly spaced beats: [{ at, scene, beat, cut?: { name, dur } }].
export async function render(jobs, { title = 'Sound check', trims = {}, visit, conf: given } = {}) {
  const { chromium } = await import('playwright'), scenes = given?.scenes || {};
  jobs.forEach((j, i) => { j.key = j.bed || (j.effect ? '' : 'sound:job' + i); if (!j.bed && !j.effect && !j.timeline) scenes['job' + i] = { share: 1, ...j.scene, beats: j.beats }; });
  const page = `<!doctype html><script>(()=>{${await engine()}
    const sound=(${cinemaSound.toString()})(${TABLES},${JSON.stringify(given || { title, trim: trims, scenes })}), add=sound.install(); let bank;
    window.play=async j=>{ bank??=D3(add(k3())); bank.all(); const ctx=new OfflineAudioContext(2,${SR}*j.seconds,${SR}), a=G3({context:ctx,bank}), dt=.05, line=j.timeline;
      if(line){ let k=0; for(let i=0;i*dt<j.seconds;i++) ctx.suspend(i*dt).then(()=>{ while(k<line.length-1&&line[k+1].at<=i*dt+1e-6){ k++; if(line[k].cut) a.emit('transition',line[k].cut); } const q=line[k]; a.update(dt,{scene:q.scene,beat:q.beat}); for(const h of j.hits||[]) if(!h.done&&h.at<=i*dt+1e-6){ h.done=1; a.hit(h.name,h.opts); } ctx.resume(); }); }
      else
      for(let i=0;i*dt<j.seconds;i++) ctx.suspend(i*dt).then(()=>{ a.update(dt,{scene:j.key,beat:Math.min(j.beats-1,Math.floor(i*dt/j.seconds*j.beats))}); if(j.effect&&i===4) a.hit(j.effect,{}); ctx.resume(); });
      const b=await ctx.startRendering(), text=c=>{ const u=new Uint8Array(b.getChannelData(c).buffer); let s=''; for(let i=0;i<u.length;i+=8192) s+=String.fromCharCode(...u.subarray(i,i+8192)); return btoa(s); };
      return { L:text(0), R:text(1), error:a._?.err?String(a._.err.stack||a._.err).slice(0,400):'' }; }; })();</script>`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  try { const tab = await browser.newPage(); tab.on('pageerror', e => { throw e; }); await tab.setContent(page);
    const f = s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, run = j => tab.evaluate(q => window.play(q), { key: j.key, seconds: j.seconds, beats: j.beats, effect: j.effect, timeline: j.timeline, hits: j.hits });
    // every offline context renders on its own thread: four at a time, reported in order
    const under = []; for (let i = 0; i < jobs.length; i++) { while (under.length < 4 && i + under.length < jobs.length) under.push(run(jobs[i + under.length])); const r = await under.shift(); await visit(jobs[i], f(r.L), f(r.R), r.error); }
  } finally { await browser.close(); }
}

/** When which beat of a talk plays if nobody waits: [{ at, scene, beat, cut }] and the length in seconds. */
export function timelineOf(content, conf) {
  const line = []; let at = 0; content.sequence.forEach((id, i) => { const s = content.scenes[id]; s.beats.forEach((b, k) => { line.push({ at, scene: conf.scenes[id] ? 'sound:' + id : s.soundBed || id, beat: k, ...(k || !i ? {} : { cut: { name: s.transition || 'fade', dur: 1.8, from: content.sequence[i - 1], to: id } }) }); at += (b.delay || 0) + (b.seconds ?? b.dur ?? 4) + (b.hold ?? 3); }); });
  return { line, seconds: Math.ceil(at) };
}

/** The effects motion.mjs has written down, on the clock of the whole talk. */
export const hitsOf = (line, rows) => rows.flatMap(r => { const q = line.find(l => l.scene.replace(/^sound:/, '') === r.scene && l.beat === r.beat - 1); return q ? (r.cues || []).map(([t, name, opts]) => ({ at: Math.round((q.at + t) * 100) / 100, name, opts })) : []; }).sort((a, b) => a.at - b.at);

/* ------------------------------------------------ measuring ------------------------------------------------ */
// K-weighting of ITU-R BS.1770 at 48 kHz: a shelf above 1.7 kHz and a high-pass at 38 Hz, as two biquads.
const K = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585], [1, -2, 1, -1.99004745483398, .99007225036621]];
const weigh = x => { let y = x; for (const [b0, b1, b2, a1, a2] of K) { const o = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < y.length; i++) { const v = y[i], w = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = w; o[i] = w; } y = o; } return y; };
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const w = -2 * Math.PI / len, h = len >> 1; for (let k = 0; k < h; k++) { const c = Math.cos(w * k), s = Math.sin(w * k); for (let i = k; i < n; i += len) { const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } } } }
// Pitch classes of the overtone row the reference tunes to, in cents above the root: 8 9 10 11 12 13.5 14 15 and the minor colours 16/15, 6/5, 8/5.
const CLASSES = [8, 9, 10, 11, 12, 13.5, 14, 15, 8 * 16 / 15, 9.6, 12.8].map(n => 1200 * Math.log2(n / 8)).sort((a, b) => a - b);
export function measure(L, R, skip = 3) {
  const kl = weigh(L), kr = weigh(R), win = SR / 2, loud = []; let peak = 0, bad = 0;
  for (let i = 0; i < L.length; i++) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (v > peak) peak = v; if (!Number.isFinite(L[i] + R[i])) bad++; }
  for (let i = 0; i + win <= L.length; i += win) { let e = 0; for (let k = 0; k < win; k++) e += kl[i + k] ** 2 + kr[i + k] ** 2; loud.push(-.691 + 10 * Math.log10(e / win + 1e-12)); }
  const part = loud.slice(skip * 2), heard = part.filter(v => v > -70), mean = a => a.length ? -.691 + 10 * Math.log10(a.reduce((s, v) => s + 10 ** ((v + .691) / 10), 0) / a.length) : -99, sorted = [...part].sort((a, b) => a - b);
  // average spectrum over windows of 1.4 s
  const N = 65536, re = new Float64Array(N), im = new Float64Array(N), P = new Float64Array(N / 2); let frames = 0, lr = 0, ll = 0, rr = 0;
  for (let i = skip * SR; i < L.length; i++) { lr += L[i] * R[i]; ll += L[i] ** 2; rr += R[i] ** 2; }
  for (let i = skip * SR; i + N <= L.length; i += N / 2, frames++) { for (let k = 0; k < N; k++) { re[k] = (L[i + k] + R[i + k]) / 2 * (.5 - .5 * Math.cos(2 * Math.PI * k / N)); im[k] = 0; } fft(re, im); for (let k = 0; k < N / 2; k++) P[k] += re[k] ** 2 + im[k] ** 2; }
  const hz = SR / N; let all = 1e-20, logf = 0, high = 0; for (let k = Math.ceil(30 / hz); k < N / 2; k++) { all += P[k]; logf += P[k] * Math.log(k * hz); if (k * hz > 4000) high += P[k]; }
  // tuning: how much of what stands out as a tone between 90 and 1800 Hz lies on the overtone row
  let on = 0, tones = 0; for (let k = Math.ceil(90 / hz); k < 1800 / hz; k++) { if (!(P[k] > P[k - 1] && P[k] >= P[k + 1])) continue; const near = []; for (let q = -40; q <= 40; q++) if (Math.abs(q) > 6) near.push(P[k + q] || 0); near.sort((a, b) => a - b); if (P[k] < near[near.length >> 1] * 40) continue;
    const y0 = Math.log(P[k - 1] + 1e-30), y1 = Math.log(P[k] + 1e-30), y2 = Math.log(P[k + 1] + 1e-30), d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1), c = ((1200 * Math.log2((k + d) * hz / ROW)) % 1200 + 1200) % 1200, off = Math.min(...CLASSES.flatMap(q => [Math.abs(c - q), Math.abs(c - q - 1200)])); const w = Math.sqrt(P[k]); tones += w; if (off < 22) on += w; }
  const r1 = (v, n = 1) => Math.round(v * 10 ** n) / 10 ** n;
  return { lufs: r1(mean(heard)), quiet: r1(sorted[Math.floor(sorted.length * .1)] ?? -99), loud: r1(sorted[Math.floor(sorted.length * .95)] ?? -99), peak: r1(peak, 3), centre: Math.round(Math.exp(logf / all)), air: r1(10 * Math.log10(high / all + 1e-9)), width: r1(1 - (ll * rr > 0 ? lr / Math.sqrt(ll * rr) : 1), 2), tuned: tones ? r1(on / tones, 2) : null, silent: r1(part.filter(v => v < -62).length / Math.max(1, part.length), 2), bad };
}
export const wav = (L, R) => { const n = L.length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { b.writeInt16LE(Math.max(-1, Math.min(1, L[i])) * 32767 | 0, 44 + i * 4); b.writeInt16LE(Math.max(-1, Math.min(1, R[i])) * 32767 | 0, 46 + i * 4); } return b; };

/** One effect: its loudest 0.4 s, its peak, how long it rings (until 40 dB below its loudest moment). */
export function measureHit(L, R) {
  const kl = weigh(L), kr = weigh(R), step = SR / 100, e = []; let peak = 0, bad = 0; for (let i = 0; i < L.length; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); if (!Number.isFinite(L[i] + R[i])) bad++; }
  for (let i = 0; i + step <= L.length; i += step) { let q = 0; for (let k = 0; k < step; k++) q += kl[i + k] ** 2 + kr[i + k] ** 2; e.push(q / step); }
  let best = 0, sum = 0; for (let i = 0; i < e.length; i++) { sum += e[i] - (i >= 40 ? e[i - 40] : 0); best = Math.max(best, sum / 40); } const top = Math.max(...e); let last = 0; e.forEach((v, i) => { if (v > top * 1e-4) last = i; });
  return { lufs: Math.round((-.691 + 10 * Math.log10(best + 1e-12)) * 10) / 10, peak: Math.round(peak * 1000) / 1000, rings: Math.round((last / 100 - .2) * 100) / 100, bad };
}

/* ------------------------------------------------ the check ------------------------------------------------ */
// Loudness a listener should get. The reference's music lies between -28 and -22 LUFS, its quiet rooms between -48 and -40.
// A scheme gets the loudness of the bed it was taken from (sound.levels.json → reference); effects stay in the range of its 22 effects.
export const TARGET = { song: -24.5, reveal: -25, work: -26, figure: -30 };
export const WINDOW = { place: [-45, -24], song: [-27.5, -21.5], effect: [-46, -14] };
export function jobsFor(names = []) {
  const want = n => !names.length || names.includes(n), jobs = [];
  for (const n of Object.keys(BOOK.PLACES)) if (want(n)) jobs.push({ name: n, kind: 'place', seconds: 18, beats: 1, scene: { place: n } });
  for (const n of Object.keys(BOOK.SONGS)) if (want(n)) jobs.push({ name: n, kind: 'song', seconds: 22, beats: 1, scene: { song: n, moods: ['full'] } });
  if (!names.length || names.includes('effects') || names.some(n => Object.values(BOOK.EFFECTS).flat().includes(n))) for (const n of Object.values(BOOK.EFFECTS).flat()) if (want(n) || names.includes('effects')) jobs.push({ name: n, kind: 'effect', effect: n, seconds: 5, beats: 1 });
  for (const n of Object.keys(BOOK.SCHEMES)) if (want(n)) jobs.push({ name: n, kind: 'scheme', seconds: n === 'dawn' ? 36 : 30, beats: 3, scene: { scheme: n } });
  return jobs;
}
/** What is wrong with a measured sound, in words. */
export const goalOf = (kind, name, reference = {}) => kind === 'song' ? TARGET.song : kind === 'scheme' ? TARGET[name] ?? reference[BOOK.SCHEMES[name]?.from]?.lufs ?? -25.5 : null;
export function verdict(kind, name, m, reference = {}) {
  const goal = goalOf(kind, name, reference), out = [], [lo, hi] = kind === 'scheme' ? [goal - 3, goal + 3] : WINDOW[kind] || [-60, -20]; if (m.bad) out.push(`${m.bad} broken samples`); if (m.peak > .9) out.push(`peaks at ${m.peak}`); if (name !== 'open' && (m.lufs < lo || m.lufs > hi)) out.push(`${m.lufs} LUFS is outside ${lo} … ${hi}`);
  if (kind === 'effect') return out;
  if (m.silent > ({ open: 1, miss: .5, figure: .4 }[name] ?? .12))   // these three are meant to be nearly empty at one end
    out.push(`silent for ${Math.round(m.silent * 100)} % of the time`); if (m.air > (kind === 'place' ? -6 : -14)) out.push(`too sharp: ${m.air} dB of its energy lies above 4 kHz`); if (kind !== 'place' && m.tuned !== null && m.tuned < .6) out.push(`only ${Math.round(m.tuned * 100)} % of its tones lie on the overtone row`); return out;
}

/** JSON Schema of the sound fields in a topic JSON, for editors and agents. Generated from the sound book. */
export function schema() {
  const named = (list, description) => ({ description, oneOf: Object.entries(list).map(([n, d]) => ({ const: n, description: d.says ? d.says + ' ' + d.beats : d })) }), effect = { enum: Object.values(BOOK.EFFECTS).flat() }, level = { type: 'number', minimum: 0, maximum: 1.5, default: 1 };
  return { $schema: 'https://json-schema.org/draft/2020-12/schema', title: 'Sound of a cinema deck', description: 'Generated by sounds.mjs --schema from soundbook.mjs. The fields "sound" of the deck and its scenes and "music" of a beat.', type: 'object',
    properties: { sound: { $ref: '#/$defs/deckSound' }, scenes: { type: 'object', additionalProperties: { type: 'object', properties: { sound: { $ref: '#/$defs/sceneSound' }, beats: { type: 'array', items: { type: 'object', properties: { music: { $ref: '#/$defs/music' }, room: { description: 'How loud the place is at this beat.', type: 'number', minimum: 0, maximum: 1, default: 1 } } } } } } } },
    $defs: {
      deckSound: { type: 'object', additionalProperties: false, properties: { theme: { description: 'The tune of the talk as numbers in the overtone row, 0 is a rest. Left out, it is drawn from the title.', type: 'array', minItems: 3, maxItems: 16, items: { enum: [0, 8, 9, 10, 11, 12, 13.5, 15, 16, 18, 20, 22, 24] } }, level,
        own: { description: 'Sounds the book does not have, by name. A name of the book may be used again; then the deck plays this one instead.', type: 'object', propertyNames: { pattern: '^[a-z][a-z0-9-]*$' }, additionalProperties: { type: 'object', additionalProperties: false, required: ['file', 'hear', 'from'], properties: { file: { description: 'A WAV beside the topic, or up to six takes that take turns.', anyOf: [{ type: 'string', pattern: '[.][wW][aA][vV]$' }, { type: 'array', minItems: 1, maxItems: 6, items: { type: 'string', pattern: '[.][wW][aA][vV]$' } }] }, hear: { description: 'What somebody hears who does not see the picture.', type: 'string', minLength: 4 },
          from: { description: 'The tool that calculated the sound, or name, author, licence and url of the recording.', anyOf: [{ type: 'string', minLength: 4 }, { type: 'object', additionalProperties: false, required: ['name', 'author', 'licence', 'url'], properties: { name: { type: 'string' }, author: { type: 'string' }, licence: { type: 'string' }, url: { type: 'string' } } }] }, seconds: { description: 'Cuts the sound to the length of what is seen.', type: 'number', minimum: 0.05, maximum: 8 }, level: { type: 'number', exclusiveMinimum: 0, maximum: 1.5 } } } } } },
      sceneSound: { type: 'object', additionalProperties: false, minProperties: 1, not: { required: ['scheme', 'song'] }, properties: { scheme: named(BOOK.SCHEMES, 'How the sound behaves from the first beat to the last.'), song: named(BOOK.SONGS, 'A piece of music instead of a scheme.'), place: named(BOOK.PLACES, 'What the room sounds like.'), level, placeLevel: level, tools: { description: 'Effects that the schemes work and dread play.', type: 'array', minItems: 1, maxItems: 4, items: { anyOf: [effect, { description: 'A sound of the talk\'s own (sound.own).', type: 'string', pattern: '^[a-z][a-z0-9-]*$' }] } } } },
      music: { description: 'What the music does at this beat.', oneOf: [...named(BOOK.MOODS).oneOf, { type: 'number', minimum: 0, maximum: 1 }] }, effect } };
}

async function main() {
  const args = process.argv.slice(2), flag = n => args.includes('--' + n), folder = flag('wav') ? resolve(args[args.indexOf('--wav') + 1]) : null, cueFile = flag('cues') ? args[args.indexOf('--cues') + 1] : null, names = args.filter((a, i) => !a.startsWith('--') && !['--wav', '--cues'].includes(args[i - 1]));
  if (flag('list')) { for (const [title, list] of [['schemes', BOOK.SCHEMES], ['places', BOOK.PLACES], ['songs', BOOK.SONGS], ['moods', BOOK.MOODS]]) { console.log('\n' + title); for (const [n, d] of Object.entries(list)) console.log('  ' + n.padEnd(12) + (d.says ? d.says + ' ' + d.beats : d)); } console.log('\neffects'); for (const [g, l] of Object.entries(BOOK.EFFECTS)) console.log('  ' + g + ': ' + l.join(' ')); return; }
  if (flag('deck')) { const [input, out = 'soundtrack.wav'] = names, topic = JSON.parse(await readFile(resolve(input), 'utf8')), { soundConf } = await import('./sounddeck.mjs'), { ownSounds } = await import('./ownsound.mjs'), conf = soundConf(topic, new Map(), undefined, await ownSounds(topic, dirname(resolve(input)))); if (!conf) throw new Error('No scene of this talk uses the sound book.'); const { line, seconds } = timelineOf(topic, conf); conf.use = undefined;
    const rows = cueFile ? JSON.parse(await readFile(resolve(cueFile), 'utf8')) : [], hits = hitsOf(line, rows); if (cueFile && !hits.length) throw new Error(cueFile + ' names no effects. Write it with motion.mjs deck.html --out folder, from a deck built with this kit.');
    await render([{ name: 'talk', timeline: line, hits, seconds, beats: 1 }], { conf, visit: async (j, L, R, error) => { if (error) throw new Error(error); await mkdir(dirname(resolve(out)), { recursive: true }); await writeFile(resolve(out), wav(L, R)); const kl = weigh(L), kr = weigh(R);
      line.forEach((q, k) => { const a = Math.floor(q.at * SR), b = Math.min(L.length, Math.floor((line[k + 1]?.at ?? seconds) * SR)); let e = 0; for (let i = a; i < b; i++) e += kl[i] ** 2 + kr[i] ** 2; console.log(`${String(Math.round(q.at)).padStart(4)} s  ${q.scene.padEnd(16)} beat ${q.beat + 1}  ${(-.691 + 10 * Math.log10(e / (b - a) + 1e-12)).toFixed(1)} LUFS`); }); const m = measure(L, R); console.log(`${out}: ${seconds} s, ${m.lufs} LUFS, peak ${m.peak}`); } }); return; }
  if (flag('schema')) { await writeFile(new URL('./sound.schema.json', import.meta.url), JSON.stringify(schema(), null, 1) + '\n'); console.log('Written: sound.schema.json'); return; }
  if (flag('check') || flag('calibrate') || flag('reference') || folder) {
    const known = await levels(), jobs = flag('reference') ? Object.entries(BEDS).map(([bed, beats]) => ({ name: bed, kind: 'bed', bed, seconds: beats * 10, beats })) : jobsFor(names), trims = flag('calibrate') ? {} : known.trims, seen = {}; let faults = 0; if (folder) await mkdir(folder, { recursive: true });
    if (!jobs.length) throw new Error('Unknown name. See --list.');
    await render(jobs, { trims, visit: async (j, L, R, error) => { const m = seen[j.name] = j.effect ? measureHit(L, R) : measure(L, R), wrong = [...(error ? ['error: ' + error] : []), ...(j.kind === 'bed' || flag('calibrate') ? [] : verdict(j.kind, j.name, m, known.reference))]; faults += wrong.length; if (folder) await writeFile(join(folder, j.name + '.wav'), wav(L, R));
      console.log(j.effect ? `${wrong.length ? '✗' : '·'} effect ${j.name.padEnd(12)}${String(m.lufs).padStart(6)} LUFS  peak ${m.peak}  rings ${m.rings} s${wrong.length ? '\n    ' + wrong.join('\n    ') : ''}` : `${wrong.length ? '✗' : '·'} ${j.kind.padEnd(7)}${j.name.padEnd(12)}${String(m.lufs).padStart(6)} LUFS (${m.quiet} … ${m.loud})  peak ${m.peak}  centre ${m.centre} Hz  air ${m.air} dB  width ${m.width}  tuned ${m.tuned ?? '-'}${wrong.length ? '\n    ' + wrong.join('\n    ') : ''}`); } });
    if (flag('reference')) { known.reference = seen; await writeFile(LEVELS, JSON.stringify(known, null, 1) + '\n'); console.log('Written to sound.levels.json.'); }
    if (flag('calibrate')) { for (const j of jobs) { const goal = goalOf(j.kind, j.name, known.reference); if (goal === null || j.name === 'open') continue; known.trims[j.name] = Math.round(Math.min(2.2, Math.max(.35, 10 ** ((goal - seen[j.name].lufs) / 20))) * 100) / 100; if (known.trims[j.name] === 1) delete known.trims[j.name]; } await writeFile(LEVELS, JSON.stringify(known, null, 1) + '\n'); console.log('Trims written to sound.levels.json.'); }
    if (faults) process.exitCode = 1; else if (flag('check')) console.log(`sound: ${jobs.length} checked, all in the reference's range`); return;
  }
  const out = resolve(names[0] || 'out/soundboard.html'), { board } = await import('./soundboard.mjs'); await mkdir(dirname(out), { recursive: true }); await writeFile(out, await board()); console.log('Sound board: ' + out);
}
const self = fileURLToPath(import.meta.url); if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(self)) main().catch(e => { console.error(e.message || e); process.exitCode = 1; });
