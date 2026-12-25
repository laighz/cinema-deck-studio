// Sounds of one's own in a deck: a short WAV beside the topic, embedded as samples and played like every other effect.
//   "sound": { "own": { "icebreak": { "file": "sounds/icebreak.wav", "hear": "ice cracking on a lake", "from": "made with earshot, ice/crack" } } }
//   file   a WAV, or up to six takes of the same thing that take turns; listen.mjs --make and --pick write and choose them
//   hear   what somebody who does not see the picture should hear, in plain words; listen.mjs --topic asks a listener for it
//   from   who made it: a sentence for a sound calculated by a tool, { name, author, licence, url } for a recording
// A name of the sound book may be used again: then the deck plays the new sound wherever that effect is asked for.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { measureHit } from './sounds.mjs';

export const RATE = 24000, LONGEST = 8, GOAL = -27;   // the effects of the sound book lie between -44 and -17 LUFS, their middle at -28.9

/** What is wrong with the list of own sounds, in words. */
export function checkOwn(own) {
  if (own === undefined) return []; if (!own || typeof own !== 'object' || Array.isArray(own)) return ['sound.own: use an object, for example { "icebreak": { "file": "sounds/icebreak.wav", "hear": "ice cracking on a lake", "from": "made with earshot, ice/crack" } }.'];
  const errors = [], text = v => typeof v === 'string' && v.trim().length > 3;
  for (const [name, o] of Object.entries(own)) { const at = 'sound.own.' + name; if (!/^[a-z][a-z0-9-]*$/.test(name)) errors.push(at + ': names are small letters, digits and hyphens.'); if (!o || typeof o !== 'object') { errors.push(at + ': use an object with "file", "hear" and "from".'); continue; }
    for (const k of Object.keys(o)) if (!['file', 'hear', 'from', 'level', 'seconds'].includes(k)) errors.push(at + '.' + k + ': unknown field.');
    const files = [].concat(o.file ?? []); if (!files.length || files.length > 6) errors.push(at + '.file: one WAV file, or up to six takes of the same sound.'); for (const f of files) if (typeof f !== 'string' || !/\.wav$/i.test(f)) errors.push(at + '.file: ' + f + ' is not a WAV. Convert it first: ffmpeg -i in.mp3 out.wav.');
    if (!text(o.hear)) errors.push(at + '.hear: missing. Say in plain words what somebody hears who does not see the picture, for example "ice cracking on a lake".');
    const f = o.from; if (!f || (typeof f !== 'object' && !text(f))) errors.push(at + '.from: missing. Say which tool calculated the sound, or give { name, author, licence, url } of the recording.');
    else if (typeof f === 'object') { const gone = ['name', 'author', 'licence', 'url'].filter(k => !text(f[k]) && !(k !== 'url' && f[k])); if (gone.length) errors.push(at + '.from: a recording needs ' + gone.join(', ') + '. Read them on the page of the recording.'); if (/\bN[CD]\b|non.?commercial|no.?deriv/i.test(String(f.licence))) errors.push(at + '.from: the licence ' + f.licence + ' forbids paid talks (NC) or changing the file (ND). Take CC0 or CC BY.'); }
    if (o.level !== undefined && !(Number.isFinite(o.level) && o.level > 0 && o.level <= 1.5)) errors.push(at + '.level: a number up to 1.5. The build has brought the sound to the loudness of the others, 1 is right for most.'); }
  for (const [name, o] of Object.entries(own)) if (o?.seconds !== undefined && !(Number.isFinite(o.seconds) && o.seconds >= .05 && o.seconds <= LONGEST)) errors.push('sound.own.' + name + '.seconds: how long it may sound, .05 to ' + LONGEST + '.');
  return errors;
}
/** The line a recording needs in the notes; null for CC0 and for calculated sounds. */
export const creditOf = o => o?.from && typeof o.from === 'object' && !/^(CC0|public domain)/i.test(o.from.licence) ? 'Sound: "' + o.from.name + '" by ' + o.from.author + ', ' + o.from.licence + ', ' + o.from.url : null;

/** WAV → { rate, channels: [Float32Array] }. PCM with 8 to 32 bits and 32 bit float. */
export function readWav(b) {
  if (b.length < 44 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') throw new Error('not a WAV file. Convert it first: ffmpeg -i in.mp3 out.wav');
  let at = 12, f = null, d = null; while (at + 8 <= b.length && !d) { const id = b.toString('latin1', at, at + 4), n = b.readUInt32LE(at + 4); if (id === 'fmt ') f = { kind: b.readUInt16LE(at + 8), ch: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22), sub: n >= 26 ? b.readUInt16LE(at + 32) : 0 }; if (id === 'data') d = b.subarray(at + 8, Math.min(b.length, at + 8 + n)); at += 8 + n + (n & 1); }
  if (!f || !d) throw new Error('not a WAV file with sound in it'); const kind = f.kind === 0xfffe ? f.sub : f.kind, w = f.bits / 8, n = Math.floor(d.length / w / f.ch);
  const get = kind === 3 && w === 4 ? i => d.readFloatLE(i) : kind === 1 && w === 1 ? i => (d[i] - 128) / 128 : kind === 1 && w <= 4 ? i => d.readIntLE(i, w) / 2 ** (f.bits - 1) : null; if (!get) throw new Error('a WAV of an unusual kind (format ' + kind + ', ' + f.bits + ' bits). Convert it: ffmpeg -i in.wav -c:a pcm_s16le out.wav');
  return { rate: f.rate, channels: Array.from({ length: f.ch }, (_, c) => Float32Array.from({ length: n }, (_, i) => get((i * f.ch + c) * w))) };
}

// Another sampling rate with a short window of sin(x)/x; what the new rate cannot hold is taken out before.
function resample(x, from, to) {
  if (from === to) return Float32Array.from(x); const cut = Math.min(1, to / from) * .96, half = Math.ceil(16 / cut), n = Math.floor(x.length * to / from), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = i * from / to, a = Math.max(0, Math.ceil(p - half)), b = Math.min(x.length - 1, Math.floor(p + half)); let s = 0; for (let k = a; k <= b; k++) { const d = p - k, t = Math.PI * d * cut; s += x[k] * (Math.abs(t) < 1e-9 ? 1 : Math.sin(t) / t) * (.5 + .5 * Math.cos(Math.PI * d / half)); } out[i] = s * cut; } return out;
}
export const unpack = data => { const b = Buffer.from(data, 'base64'); return Float32Array.from({ length: b.length / 2 }, (_, i) => b.readInt16LE(i * 2) / 32767); };

/** One channel, 24 kHz, 16 bits, without the silence around it, as loud as it goes; `gain` brings it to the loudness of the sound book. `seconds` cuts it: a pen must stop when the ink does. */
export function packSound({ rate, channels }, seconds) {
  const n = channels[0].length, all = new Float32Array(n), used = channels.filter(c => c.some(v => Math.abs(v) > 1e-4)); if (!used.length) throw new Error('the file is silent'); for (const c of used) for (let i = 0; i < n; i++) all[i] += c[i] / used.length;
  let peak = 0; for (const v of all) peak = Math.max(peak, Math.abs(v)); let a = 0, z = n - 1; while (a < z && Math.abs(all[a]) < peak * .004) a++; while (z > a && Math.abs(all[z]) < peak * .003) z--; a = Math.max(0, a - Math.round(rate * .003)); z = Math.min(n, z + Math.round(rate * .01));
  const cut = seconds && a + seconds * rate < z; if (cut) z = a + Math.round(seconds * rate);
  if ((z - a) / rate > LONGEST) throw new Error('longer than ' + LONGEST + ' seconds. Effects are short; what goes on is a place, a scheme or a song'); const x = resample(all.subarray(a, z), rate, RATE), fade = Math.min(x.length >> 2, RATE * (cut ? .06 : .008) | 0); for (let i = 0; i < fade; i++) x[x.length - 1 - i] *= i / fade;
  peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v)); const b = Buffer.alloc(x.length * 2), pad = new Float32Array(Math.max(48000, x.length * 2 + 9600)); x.forEach((v, i) => { b.writeInt16LE(Math.round(v / peak * 32767), i * 2); pad[i * 2 + 4800] = pad[i * 2 + 4801] = v / peak; });
  const loud = measureHit(pad, pad).lufs; return { data: b.toString('base64'), seconds: x.length / RATE, loud, gain: Math.round(Math.min(.55, Math.max(.03, 10 ** ((GOAL - loud) / 20))) * 1000) / 1000 };
}

/** The packed sound as a WAV again: what the deck will play, and small enough for the repo of a talk. */
export const packedWav = ({ data }) => { const d = Buffer.from(data, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); return Buffer.concat([h, d]); };

/** Reads the own sounds that scenes play: { name: { gain, data: [base64, …] } } for the deck. */
export async function ownSounds(content, base, played = null) {
  const out = {}; for (const [name, o] of Object.entries(content.sound?.own || {})) { if (played && !played.has(name)) continue; const takes = [];
    for (const f of [].concat(o.file)) { let b; try { b = await readFile(resolve(base, f)); } catch { throw new Error('sound.own.' + name + ': there is no file ' + f + ' beside the topic.'); } try { takes.push(packSound(readWav(b), o.seconds)); } catch (e) { throw new Error('sound.own.' + name + ': ' + f + ': ' + e.message + '.'); } }
    out[name] = { gain: Math.round(takes.reduce((s, t) => s + t.gain, 0) / takes.length * (o.level ?? 1) * 1000) / 1000, data: takes.map(t => t.data) }; }
  return out;
}
