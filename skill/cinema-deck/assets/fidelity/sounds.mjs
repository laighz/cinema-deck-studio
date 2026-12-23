#!/usr/bin/env node
// The sound board: every effect, place and song of the skill (and the reference's own beds) on one page to listen to.
//   node sounds.mjs [soundboard.html]            open the page, click, listen, copy the lines for the topic JSON
//   node sounds.mjs --list                       names only
import { realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cinemaSound } from './sound.mjs';

const from = 'var So=Math.PI*2,$T=36.708', to = 'var pA="precision highp float; in vec3 position;';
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
export const referenceEffects = ['tick', 'click', 'type', 'select', 'delete', 'whoosh', 'thud', 'snap', 'riser', 'boom', 'shimmer', 'pop', 'drip', 'creak', 'wave', 'paper', 'slam', 'domino', 'bell', 'sub', 'rise', 'splash'];
