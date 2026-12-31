// Puts the sound book into a deck: checks the "sound" fields of the topic JSON, collects what the scenes need, patches the renderer.
//   "sound": { "theme": [8, 0, 12, …] }                              once per deck, only if the tune should not come from the title
//   "sound": { "own": { "icebreak": { "file", "hear", "from" } } }      sounds the book does not have (ownsound.mjs)
//   scenes.<id>.sound: { "scheme": "climb", "place": "city" }        or { "song": "stroll", "place": "canteen" }; levels: "level", "placeLevel"
//   scenes.<id>.beats[n].room: 0 … 1                                  how loud the place is at this beat (1 if left out)
//   scenes.<id>.beats[n].music: "hint" | "build" | "full" | "hush" | "drop" | "slow" | "rush" | 0 … 1
import { readFileSync } from 'node:fs';
import { cinemaSound } from './sound.mjs';
import * as BOOK from './soundbook.mjs';
import { checkOwn } from './ownsound.mjs';
import { TABLES, catalogue } from './sounds.mjs';

const TRIMS = JSON.parse(readFileSync(new URL('./sound.levels.json', import.meta.url), 'utf8')).trims;
const EFFECTS = new Set(Object.values(BOOK.EFFECTS).flat()), REFERENCE = new Set(BOOK.EFFECTS['from the reference']);
const distance = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return d[a.length][b.length]; };
const closest = (name, list) => { const best = [...list].map(n => [distance(String(name), n), n]).sort((a, b) => a[0] - b[0])[0]; return best && best[0] <= Math.max(2, String(name).length / 2) ? ' Did you mean "' + best[1] + '"?' : ''; };

/** Names of effects a scene module plays: ctx.sfx('name') and the lists given to kit.cues(). */
export function cuesIn(expression) {
  const text = String(expression).replace(/\/\/[^\n]*/g, ''), out = [];
  for (const m of text.matchAll(/\bsfx\s*\(\s*['"`]([\w-]+)['"`]/g)) out.push(m[1]);
  for (const m of text.matchAll(/\.update\s*\(\s*\w+\s*,\s*\[/g)) {   // cue.update(state, [[when, 'name', { … }], …])
    let depth = 1, i = m.index + m[0].length, from = i; for (; i < text.length && depth; i++) { const c = text[i]; if (c === "'" || c === '"' || c === '`') { for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++; } else if (c === '[' || c === '(' || c === '{') depth++; else if (c === ']' || c === ')' || c === '}') depth--; }
    for (const q of text.slice(from, i).matchAll(/,\s*['"`]([\w-]+)['"`]\s*(?=[,\]])/g)) out.push(q[1]);
  }
  return [...new Set(out)];
}

/** Errors for names that do not exist and for homemade sound, warnings where the talk would not sound like one piece. */
export function checkSound(content, customFiles = new Map()) {
  const known = new Set([...EFFECTS, ...Object.keys(content.sound?.own || {})]), played = new Set();
  const errors = [], warnings = [], deck = content.sound, seq = content.sequence, songs = new Set(), used = {};
  if (deck !== undefined) { if (!deck || typeof deck !== 'object' || Array.isArray(deck)) errors.push('sound: use an object, for example { "theme": [8, 0, 12, 10] }.');
    else { for (const k of Object.keys(deck)) if (!['theme', 'level', 'own'].includes(k)) errors.push('sound.' + k + ': unknown field. A deck has "theme", "level" and "own"; schemes, songs and places belong to scenes.');
      if (deck.theme !== undefined && (!Array.isArray(deck.theme) || !deck.theme.length || deck.theme.length > 16 || !deck.theme.every(v => v === 0 || [8, 9, 10, 11, 12, 13.5, 15, 16, 18, 20, 22, 24].includes(v)) || deck.theme.filter(Boolean).length < 3)) errors.push('sound.theme: up to 16 steps out of 0 (rest) 8 9 10 11 12 13.5 15 16 18 20 22 24, at least three notes. These are numbers in the overtone row everything is tuned to.'); errors.push(...checkOwn(deck.own)); } }
  seq.forEach((id, i) => {
    const scene = content.scenes[id], s = scene.sound, at = 'scenes.' + id + '.sound', file = customFiles.get(id), custom = !!scene.module;
    if (file) { for (const cue of cuesIn(file.expression)) { played.add(cue); if (!known.has(cue)) errors.push('scene ' + id + ': there is no effect "' + cue + '".' + closest(cue, known) + ' See sounds.mjs --list, or bring a sound of your own (references/sound.md, "A sound the book does not have").'); }
      if (/\b(AudioContext|createOscillator|createBufferSource|AudioBuffer|new\s+Audio\b)/.test(file.expression)) errors.push('scene ' + id + ': makes its own sound. Take effects, places, songs and schemes from the sound book, so that the whole talk sounds like one piece.'); }
    scene.beats.forEach((b, k) => { if (b.music === undefined) return; const here = 'scenes.' + id + '.beats[' + k + '].music';
      if (!(typeof b.music === 'number' ? b.music >= 0 && b.music <= 1 : Object.hasOwn(BOOK.MOODS, b.music))) errors.push(here + ': use ' + Object.keys(BOOK.MOODS).join(', ') + ' or a number from 0 to 1.'); else if (!s?.song && !s?.scheme) warnings.push(here + ': the scene has no song and no scheme, so this does nothing.'); });
    scene.beats.forEach((b, k) => { if (b.room !== undefined && !(Number.isFinite(b.room) && b.room >= 0 && b.room <= 1)) errors.push('scenes.' + id + '.beats[' + k + '].room: a number from 0 (silent) to 1.'); else if (b.room !== undefined && !s?.place) warnings.push('scenes.' + id + '.beats[' + k + '].room: the scene has no place.'); });
    if (s === undefined) { if (custom && !scene.soundBed) warnings.push(at + ': missing. Choose a scheme (what the sound does) and a place (sounds.mjs --list).'); return; }
    if (!s || typeof s !== 'object' || Array.isArray(s)) { errors.push(at + ': use an object, for example { "scheme": "climb", "place": "city" }.'); return; }
    for (const k of Object.keys(s)) if (!['scheme', 'song', 'place', 'level', 'placeLevel', 'tools'].includes(k)) errors.push(at + '.' + k + ': unknown field.');
    for (const [k, list] of [['scheme', BOOK.SCHEMES], ['song', BOOK.SONGS], ['place', BOOK.PLACES]]) if (s[k] != null && !Object.hasOwn(list, s[k])) errors.push(at + '.' + k + ': there is no ' + k + ' "' + s[k] + '".' + closest(s[k], Object.keys(list)));
    if (s.scheme && s.song) errors.push(at + ': take a scheme or a song, not both. Two pieces of music at once are mud.'); if (!s.scheme && !s.song && !s.place) errors.push(at + ': empty. Name a scheme, a song or a place.');
    for (const k of ['level', 'placeLevel']) if (s[k] !== undefined && !(Number.isFinite(s[k]) && s[k] >= 0 && s[k] <= 1.5)) errors.push(at + '.' + k + ': a number from 0 to 1.5. Everything is balanced already, 1 is right for most scenes.');
    if (s.tools !== undefined) { if (!Array.isArray(s.tools) || !s.tools.length || s.tools.length > 4) errors.push(at + '.tools: one to four effects.'); else for (const t of s.tools) { played.add(t); if (!known.has(t)) errors.push(at + '.tools: there is no effect "' + t + '".' + closest(t, known)); } if (!['work', 'dread'].includes(s.scheme)) warnings.push(at + '.tools: only the schemes work and dread play tools.'); }
    if (scene.soundBed) warnings.push(at + ': replaces soundBed "' + scene.soundBed + '", which can go.');
    if (s.song) songs.add(s.song); if (s.scheme) (used[s.scheme] ||= []).push(id); const before = i ? content.scenes[seq[i - 1]].sound : null;
    if (before && s.scheme && before.scheme === s.scheme) warnings.push(at + ': the slide before already uses the scheme "' + s.scheme + '". The ear should notice that something new begins.');
  });
  for (const n of Object.keys(deck?.own || {})) if (customFiles.size && !played.has(n) && !EFFECTS.has(n)) warnings.push('sound.own.' + n + ': no scene plays it, so it stays out of the deck.');
  if (songs.size > 4) warnings.push('sound: ' + songs.size + ' different songs. Two or three that return hold a talk together better.');
  for (const [n, ids] of Object.entries(used)) if (ids.length > 2) warnings.push('sound: the scheme "' + n + '" appears in ' + ids.join(', ') + '. Its effect wears off after two.');
  const last = content.scenes[seq.at(-1)]; if (seq.length > 3 && last.sound && !['open', 'dawn', 'reveal', 'rewind'].includes(last.sound.scheme) && !last.sound.song && last.sound.scheme) warnings.push('sound: the last scene ends on "' + last.sound.scheme + '". Close with open, dawn, reveal or the main song.');
  return { errors, warnings };
}

/** What cinemaSound needs to know about this deck; null when no scene uses the sound book. */
export function soundConf(content, customFiles = new Map(), trims = TRIMS, own = {}) {
  const scenes = {}, use = new Set(), n = content.sequence.length, book = catalogue({ title: content.title, theme: content.sound?.theme });
  content.sequence.forEach((id, i) => { const { sound: s, beats } = content.scenes[id], file = customFiles.get(id);
    if (file) for (const cue of cuesIn(file.expression)) if (EFFECTS.has(cue) && !REFERENCE.has(cue)) use.add(cue);
    if (!s) return; scenes[id] = { ...(s.scheme ? { scheme: s.scheme, schemeLevel: s.level } : {}), ...(s.song ? { song: s.song, songLevel: s.level } : {}), ...(s.place ? { place: s.place, placeLevel: s.placeLevel } : {}), ...(s.tools ? { tools: s.tools } : {}), beats: beats.length, share: n > 1 ? Math.round(i / (n - 1) * 100) / 100 : 1, ...(beats.some(b => b.music !== undefined) ? { moods: beats.map(b => b.music ?? null) } : {}), ...(beats.some(b => b.room !== undefined) ? { rooms: beats.map(b => b.room ?? 1) } : {}) };
    for (const name of book.needs(s)) use.add(name); });
  if (!use.size && !Object.keys(scenes).length && !Object.keys(own).length) return null;
  const names = new Set(Object.values(scenes).flatMap(s => [s.place, s.song, s.scheme])), trim = Object.fromEntries(Object.entries(trims).filter(([k]) => names.has(k)));
  return { title: content.title, ...(content.sound?.theme ? { theme: content.sound.theme } : {}), ...(content.sound?.level !== undefined ? { master: content.sound.level } : {}), use: [...use].sort(), ...(Object.keys(own).length ? { own } : {}), trim, scenes };
}

const once = (html, find, put, what) => { const i = html.indexOf(find); if (i < 0 || html.indexOf(find, i + 1) >= 0) throw new Error('The reference HTML did not match while adding ' + what + '.'); return html.slice(0, i) + put + html.slice(i + find.length); };
export function patchSound(html, conf) {
  if (!conf) return html; const safe = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  html = once(html, 't=t||D3(k3())', 't=t||D3(__cinemaBank(k3()))', 'the sound samples');
  html = once(html, 'L=O3(M,', 'L=O3(M,__cinemaBeds.get(y)??', 'the scene sounds');
  return once(html, 'C3({createDeck:A3,scenes:[', 'const __cinemaBeds=new Map(' + safe(Object.keys(conf.scenes).map(id => [id, 'sound:' + id])) + '),__cinemaBank=(' + cinemaSound.toString() + ')(' + TABLES + ',' + safe(conf) + ').install();\nC3({createDeck:A3,scenes:[', 'the sound book');
}
