// The script of a scene: what stands in the picture, where, how large, why, and what happens to it second by second. Written before the scene is built, one file per scene:
// script/<scene>.md beside the topic JSON. The format with a complete example is in references/script.md. The build stops when a script is missing or leaves a gap.
//
//   node script.mjs new topic.json [scene]            an empty script for every scene that has none, filled with what the storyboard knows
//   node script.mjs check topic.json [scene]          what is missing, what vanishes, what is planned flat, which numbers contradict each other
//   node script.mjs fill topic.json [scene] [--all]   x and y of every thing in the frame tables, worked out from the plan and the camera. Empty cells only; --all after a change of the camera
//   node script.mjs draw topic.json [scene]           script/<scene>.png: first and last frame of every beat and the ground from above, drawn from the numbers. Look at it before you build
//   node script.mjs gaps topic.json scene             the question for somebody who knows nothing but the script: what would you have to guess?
//   node script.mjs faults topic.json scene           the question for somebody who sees only the finished pictures: is any of this to be seen?
//   node script.mjs brief topic.json scene            everything the builder of this scene needs, on one page
//   node script.mjs code topic.json [scene]           scenes/<scene>.js, a scene that runs: the camera, the places, sizes, colours and words of the script, a grey box for every thing
//   node script.mjs compare topic.json deck.html [scene]   where the built scene differs from its script (measured with xray.mjs)
//   node script.mjs draft xray/<scene>.json > <scene>.md   a scene that exists as a first script: everything that can be measured is filled in, names and reasons are missing
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyFacts } from './facts.mjs';
import { chromium } from './browser.mjs';

// the fields of a beat: [heading, what it has to say, words at least]
export const FIELDS = [
  ['Says', 'what is said here and why the picture shows exactly this', 8], ['First and last frame', 'a table Thing | x | y | Colour | Note with every thing that matters, in percent of the picture, then where the eye goes and what else could catch it', 6],
  ['Depth', 'a table Layer | From the lens | y in the picture | What stands there: front, middle, back, horizon', 20], ['Ground', 'what grows or lies on it at the feet of the lens, how it goes over into the distance, what hides its edge', 10],
  ['Camera', 'a table s | Lens at | Looks at | Angle with the start and the end of the beat, how it gets there, what is sharp', 8], ['Light and air', 'source, direction, colours as #hex, shadows, haze', 15], ['Seconds', 'a table s | What happens, the one event of the beat marked with "Event:"', 10],
  ['Things', 'one line per thing: stays, enters, moves, changes or leaves', 3], ['Words and sound', 'the words, their place, the calm ground behind them, the sounds', 8], ['Not like this', 'the obvious cheap solution that is forbidden', 6], ['Hand-over', 'what the next beat or the next scene takes over', 2]];
const AGAIN = new Set(['depth', 'ground', 'camera', 'light and air']);   // these may say "As beat 1"
// Life: who is here, what they do, what moves by itself in which layer. A place that shows nobody and nothing of it looks left behind, however good its light is.
export const LIFE = { front: /\b(front|near|foreground|feet)/i, middle: /\b(middle|hero|mid)/i, back: /\b(back|far|distance|horizon|sky|air|background)/i };
/** What moves quietly in which beat: { here, rows: [{ layer, name, text, beats }], empty: [{ beats, layers, why }] }. layers: null for the whole place */
export function lifeOf(s) { const n = s.beats.length, on = v => { const t = plain(v); if (!t || /\b(all|every|always)\b/i.test(t)) return s.beats.map(b => b.n); const out = new Set(); for (const m of t.matchAll(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/g)) for (let i = +m[1]; i <= Math.min(n, +(m[2] ?? m[1])); i++) out.add(i); return [...out]; }, text = s.life?.text || '', empty = [];
  for (const m of text.matchAll(/^\W*empty(?: on purpose)?\b,?\s*(?:(?:in )?beats?\s*([\d–\-, toand]+))?([^:\n]*):\**\s*(.*)$/gim)) { const only = Object.keys(LIFE).filter(k => LIFE[k].test(m[2])); empty.push({ beats: on(m[1]), layers: only.length ? only : null, why: plain(m[3]) }); }
  const word = Object.entries(LIFE); return { here: plain((text.match(/^\W*here\W*:\**\s*([\s\S]*?)(?=\n\s*\n|\n\s*\||\n\W*empty\b|$)/im) || [])[1]), empty, rows: (s.life?.rows || []).map(q => ({ layer: word.find(([, re]) => re.test(plain(q.cells[0])))?.[0] ?? null, said: plain(q.cells[0]), name: plain(q.cells[1]), text: plain(q.cells[2]), beats: on(Object.entries(q).find(([k]) => /^beats?$/.test(k))?.[1]) })) }; }
/** Beats in which the move of the lens is itself what the beat says: "Camera alone, beat 2: we climb as high as the water stood". motion.mjs stops the lens and asks what is left. { beat: why } */
export function lensAlone(source) { const out = {}; for (const m of String(source).matchAll(/^\W*camera alone\b,?\s*(?:in )?beats?\s*([\d–\-, toand]+):\**\s*(\S.*)$/gim)) for (const q of m[1].matchAll(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/g)) for (let i = +q[1]; i <= +(q[2] ?? q[1]); i++) out[i] = plain(m[2]); return out; }
// What counts as a fault: three to five things that somebody who sees only the finished picture can answer with yes or no.
const VERDICT = /\b(unrealistic|realistic|ugly|cheap|boring|bad|badly|wrong|poor|weak|nice|beautiful|artificial|unnatural|generic|amateurish)\b/i;
/** The points of the section: [{ text, beats, where, things }]. "Beat 2, tower: its foot ends in the air." */
export function faultsOf(s) { const names = s.things.flatMap(t => [plain(t.thing), ...plain(t.thing).split(',')]).map(stem).filter(Boolean);
  return (s.faults?.text || '').split('\n').map(l => l.match(/^\s*[-*]\s+(.+)$/)?.[1]).filter(Boolean).map(plain).map(text => { const head = text.match(/^\W*beats?\s*(\d+(?:\s*(?:,|and|to|–|-)\s*\d+(?=\s*(?:,|and\b|to\b|–|-|:)))*)/i), beats = []; if (head) for (const m of head[1].matchAll(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/g)) for (let i = +m[1]; i <= Math.min(99, +(m[2] ?? m[1])); i++) beats.push(i);
    const said = ' ' + stem(text) + ' '; return { text, beats: beats.length ? beats : s.beats.map(b => b.n), things: names.filter(n => said.includes(' ' + n + ' ')) }; }); }
const HEAD = [['claim', 6], ['style', 6], ['place', 8], ['units', 4]];
const VERBS = { stay: 'stays', stays: 'stays', enter: 'enters', enters: 'enters', move: 'moves', moves: 'moves', change: 'changes', changes: 'changes', leave: 'leaves', leaves: 'leaves' };
// Things with a body. Drawn flat they look cheap, whatever the paper they are printed on.
const BODIED = /\b(buildings?|houses?|huts?|barns?|churches|church|towers?|bridges?|piers?|dams?|pylons?|chains?|links?|joints?|eye ?bars?|anchors?|ships?|boats?|ferr(?:y|ies)|cars?|lorr(?:y|ies)|trucks?|vans?|pickups?|sedans?|bus(?:es)?|trains?|planes?|aircraft|helicopters?|bicycles?|bikes?|wheels?|engines?|machines?|robots?|tools?|hammers?|wrench(?:es)?|screws?|bolts?|nuts?|beams?|girders?|pipes?|valves?|pumps?|tanks?|barrels?|buckets?|bottles?|glass(?:es)?|cups?|mugs?|pots?|bowls?|box(?:es)?|crates?|chests?|tables?|desks?|chairs?|benche?s?|beds?|lamps?|lanterns?|torch(?:es)?|clocks?|phones?|computers?|laptops?|servers?|people|persons?|m[ae]n|wom[ae]n|child(?:ren)?|figures?|workers?|hands?|heads?|bod(?:y|ies)|animals?|dogs?|cats?|horses?|cows?|birds?|fish(?:es)?|trees?|crowns?|bush(?:es)?|plants?|stones?|rocks?|boulders?|mountains?|hills?|islands?|statues?|stairs?|ladders?|keys?|locks?|coins?|balls?|bags?|shoes?|hats?|kettles?|fridges?|heat pumps?)\b/i;
const REALLY_FLAT = /\b(photo(?:graph)?s?|maps?|shadows?|reflections?|signs?|stamps?|newspapers?|tickets?|pages?|charts?|diagrams?|x-?rays?|satellite|silhouettes?|cut-?outs?|stencils?|stickers?|posters?|cards?|sheets?|labels?|captions?|numbers?|words?|letters?|lines?)\b/i;
/** What about this name has a body? null for things that are flat in reality: a map of a bridge, the photo of a house */
export const bodyOf = name => { const head = String(name).split(/,|\b(?:with|beside|on|in|under|over|behind|before|from|and|that|which)\b/i).find(h => h.trim()) || ''; const [what, whole = ''] = head.split(/\bof\b/i); return REALLY_FLAT.test(what) || /^\s*(?:the |a )?(?:head|foot|body|box|table|key)\s*$/i.test(what) && REALLY_FLAT.test(whole) ? null : (head.match(BODIED) || [null])[0]; };
const VAGUE = /\b(some|somehow|several|various|a few|many|nice|beautiful|atmospheric|cinematic|dramatic|stunning|impressive|realistic|appropriate|suitable|fitting|etc|and so on|as needed|if needed|maybe|perhaps|probably|or similar|something like|somewhere|roughly in|t\.?b\.?d\.?|todo)\b/i;
const NUMBER = /\d/, LENGTH = /\d\s*(?:to\s*\d+(?:\.\d+)?\s*)?(?:m|cm|mm|km|metres?|meters?|units?)\b/i, SIDE = /\b(left|right|behind|above|below|front|over|overhead|back|side|from|through)\b/i;

const plain = s => String(s ?? '').replace(/\*\*|__|`/g, '').trim(), key = s => plain(s).toLowerCase().replace(/[^a-z0-9äöüß%]+/g, ' ').trim(), count = s => (plain(s).match(/[\p{L}\d#]+/gu) || []).length;
const stem = s => key(s).split(' ').map(w => w.replace(/(?<=\w{2})ies$/, 'y').replace(/(?<=[xz]|[sc]h|ss)es$|(?<=\w{2}[^s])s$/, '')).join(' ');
// The first table of a field is the one the tools read. A further one, after other text or an empty line and with a head of its own, is free: what stands on a drawing, a timetable.
function tableOf(lines) { const line = l => /^\s*\|/.test(l), rule = l => /^\s*\|(\s*:?-{2,}:?\s*\|)+\s*$/.test(l || ''), first = lines.findIndex(line), next = lines.findIndex((l, i) => i > first && line(l) && !line(lines[i - 1]) && rule(lines[i + 1]));
  const rows = lines.slice(0, next < 0 ? undefined : next).filter(line).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); if (rows.length < 2) return []; const head = rows[0].map(key); return rows.slice(rows[1].every(c => /^:?-{2,}:?$/.test(c)) ? 2 : 1).map(r => Object.assign(Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])), { cells: r })); }

/** A script as data: { id, head, plan, things, beats: [{ n, seconds, caption, fields: { says: { text, rows }, … } }] } */
export function readScript(source) {
  const out = { id: '', head: {}, plan: [], things: [], life: null, faults: null, beats: [] }; let beat = null, put = null, buf = [];
  const close = () => { if (put) put(buf.join('\n').trim(), buf); put = null; buf = []; };
  for (const line of String(source).replace(/<!--[\s\S]*?-->/g, '').split('\n')) { let m;
    if ((m = line.match(/^# (.+)$/))) { close(); out.id = plain(m[1]); }
    else if ((m = line.match(/^## Beat (\d+)\s*·\s*(\d*(?:[.,]\d+)?)\s*s\s*(?:·\s*(.*))?$/i))) { close(); out.beats.push(beat = { n: +m[1], seconds: parseFloat(m[2].replace(',', '.')), caption: plain(m[3]), fields: {} }); }
    else if ((m = line.match(/^## (.+)$/))) { close(); beat = null; const k = key(m[1]); put = (t, l) => { if (k === 'plan') out.plan = tableOf(l); else if (k === 'things') out.things = tableOf(l); else if (k === 'life') out.life = { text: t, rows: tableOf(l) }; else if (k === 'counts as a fault') out.faults = { text: t }; else out.head[k] ??= t; }; }
    else if ((m = line.match(/^### (.+)$/))) { close(); const k = key(m[1]).replace('hand over', 'hand-over'), b = beat; put = (t, l) => { if (b) b.fields[k] = { text: t, rows: tableOf(l) }; }; }
    else if (!put && !beat && (m = line.match(/^\*\*([^*:]+):\*\*\s*(.*)$/))) out.head[key(m[1])] = m[2].trim();
    else if (put) buf.push(line); }
  close(); return out;
}

/** What the lines of a "Things" field say: [{ names, verb, how, text }]. Names are looked up in the table of things. */
export function readStates(text, table) {
  const alias = new Map(); for (const t of table) { const full = plain(t.thing); for (const a of [full, ...full.split(',')]) if (stem(a)) alias.set(stem(a), full); }
  const find = s => alias.get(stem(s)) ?? alias.get(stem(s).replace(/^(?:the|a|an|both|all) /, '')) ?? null, out = [];
  for (const line of String(text).split('\n')) { const m = line.match(/^\s*[-*]\s+([^:]+):\s*(.*)$/); if (!m) continue;
    const parts = m[1].split(/,\s*(?:and\s+)?/), names = [], unknown = []; for (let i = 0; i < parts.length;) { let j = parts.length, hit = null; for (; j > i && !hit; j--) hit = find(parts.slice(i, j).join(', ')); if (hit) { if (!names.includes(hit)) names.push(hit); i = j + 1; } else { const two = parts[i].split(/\s+and\s+/).map(find); if (two.length > 1 && two.every(Boolean)) names.push(...two.filter(n => !names.includes(n))); else unknown.push(plain(parts[i])); i++; } }
    const said = plain(m[2]), verb = VERBS[(said.match(/^(?:both |all |each )?(\w+)/i) || [])[1]?.toLowerCase()] || null, cause = s => { const c = s.match(/\b(?:by|with|through) (?:the )?(camera|actions?|light|cut)\b/i); if (c) return c[1].toLowerCase(); const t = s.match(/\bby (?:the )?([\w ]{3,40})/i); if (!t) return null; const w = stem(t[1]).split(' '); return [...alias.keys()].find(a => a.split(' ').some(x => x.length > 3 && w.slice(0, 3).includes(x))) ? 'action' : null; };
    const later = verb === 'leaves' ? '' : said.slice((said.match(/^\w+/) || [''])[0].length), goes = later.match(/(?:\b(?:and|then|it|they|each|all|both|later|finally)\s+|[,;.]\s*)leaves?(?=\s*(?:$|[,;.]|(?:by|with|at|through|to|towards?|in|when|after|as|from|on)\b|the (?:picture|frame|scene|stage)\b))[^.;]*/i);   // the verb, not the leaves of a tree
    out.push({ names, unknown, verb, how: cause(said), gone: verb === 'leaves' || !!goes, goneHow: verb === 'leaves' ? cause(said) : goes ? cause(goes[0]) : null, text: said }); }
  return out;
}

// ---- numbers: the plan and the camera are read by the machine. x to the right, y up, z towards the lens, in metres. A place is the middle of the foot of a thing
const span = s => { const m = plain(s).replace(/−/g, '-').match(/-?(?:\d+(?:\.\d+)?|\.\d+)/g)?.map(Number); return !m ? null : /\d\s*(?:to|\.\.|–)\s*-?\.?\d/.test(plain(s)) && m.length > 1 ? [m[0], m[1]] : [m[0], m[0]]; };
const point = s => { const p = plain(s).replace(/^[^\d.-]*/, '').split(/,\s*/).slice(0, 3).map(span); return p.length === 3 && p.every(Boolean) ? p : null; }, one = s => point(s)?.map(v => (v[0] + v[1]) / 2) ?? null;
/** How many metres one unit of a script is, from its line "Units: 1 unit is 1 cm". */
export const metresOf = units => { const m = String(units || '').match(/\b1 unit is (?:about )?(\d+(?:\.\d+)?|\.\d+)\s*(mm|cm|km|m|inch(?:es)?|in|foot|feet|ft)\b/i); return m ? +m[1] * { mm: .001, cm: .01, km: 1e3, m: 1, in: .0254, inch: .0254, inches: .0254, ft: .3048, foot: .3048, feet: .3048 }[m[2].toLowerCase()] : 1; };
const sizes = (s, unit = 1) => { const m = plain(s).match(/(?:\d+(?:\.\d+)?|\.\d+)(?:\s*[×x]\s*(?:\d+(?:\.\d+)?|\.\d+))*/); if (!m) return null; const v = m[0].split(/[×x]/).map(Number), cm = /\bcm\b/.test(s) ? .01 / unit : 1; return (v.length > 2 ? v.slice(0, 3) : v.length === 2 ? [v[0], v[1], Math.min(...v)] : [v[0], v[0], v[0]]).map(x => x * cm); };
/** The plan as places: Map name → { from: [x, y, z], to: [x, y, z], size: [w, h, d], field } */
export function places(s) { const out = new Map(), metre = metresOf(s.head?.units); for (const r of s.plan) { const p = point(r.cells[1]); if (!p || /^lens\b/i.test(plain(r.cells[0]))) continue; out.set(plain(r.cells[0]), { from: p.map(v => Math.min(...v)), to: p.map(v => Math.max(...v)), size: sizes(r.cells[2], metre) || [1, 1, 1], field: p.some(v => Math.abs(v[1] - v[0]) > 1e-6), note: plain(r.cells[3]) }); } return out; }
/** The way of the lens in a beat: [{ t, at, look, angle }] */
export const way = b => (b.fields.camera?.rows || []).map(r => ({ t: span(r.cells[0])?.[0], at: one(r.cells[1]), look: one(r.cells[2]), angle: parseFloat(plain(r.cells[3])) })).filter(c => c.at && c.look && c.angle > 0);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** Where a point of the scene stands in the picture: [x %, y %, distance]. angle: from the lower to the upper edge of the picture */
export function project(p, { at, look, angle }) { const f = unit(sub(look, at)), r = unit(cross(f, Math.abs(f[1]) > .999 ? [0, 0, -1] : [0, 1, 0])), u = cross(r, f), d = sub(p, at), z = dot(d, f), k = Math.max(.05, z) * Math.tan(angle * Math.PI / 360); return [50 + 50 * dot(d, r) / k / (16 / 9), 50 - 50 * dot(d, u) / k, z]; }
/** The box of a thing in the picture: { x: [from, to], y: [from, to], far, out } cut off at the edges */
export function boxOf({ from, to, size: [w, h, d] }, cam) { const c = []; for (const x of [from[0] - w / 2, to[0] + w / 2]) for (const y of [from[1], to[1] + h]) for (const z of [from[2] - d / 2, to[2] + d / 2]) c.push([x, y, z]);
  // a road, a wall or a bridge runs past the lens: where an edge crosses the plane just in front of it, the picture begins
  const own = c.map(q => project(q, cam)), pts = own.filter(p => p[2] >= .05); for (let i = 0; i < 8; i++) for (const k of [1, 2, 4]) { const j = i | k; if (i === j) continue; const a = own[i][2], z = own[j][2]; if ((a < .05) !== (z < .05)) { const t = (.06 - a) / (z - a); pts.push(project(c[i].map((v, n) => v + (c[j][n] - v) * t), cam)); } }
  c.length = 0; c.push(...pts); if (!c.length) return { out: true }; const v = c.filter(p => p[2] >= .05), cut = (k) => [Math.max(0, Math.min(...v.map(p => p[k]))), Math.min(100, Math.max(...v.map(p => p[k])))], x = cut(0), y = cut(1); return { x, y, far: v.reduce((s, p) => s + p[2], 0) / v.length, out: x[1] <= x[0] || y[1] <= y[0] }; }
/** The rows of a frame table: [{ name, first, x, y, colours, note }]. "boat, first" speaks of the first frame, everything else of the last */
export const frameRows = b => (b.fields['first and last frame']?.rows || []).map(r => { const n = plain(r.cells[0]); return { full: n, name: n.replace(/,\s*(first|last|at [\d.]+ s)$/i, '').trim(), first: /,\s*first$/i.test(n), x: range(r.x), y: range(r.y), colours: (r.cells.join(' ').match(/#[0-9a-f]{6}\b/gi) || []), note: plain(r.note) }; });

const range = s => { const m = plain(s).match(/-?(?:\d+(?:\.\d+)?|\.\d+)/g); if (!m) return null; const a = m.map(Number); return /\d\s*(?:–|-|to)\s*-?\.?\d/.test(plain(s)) && a.length > 1 ? [a[0], Math.abs(a[1]) < a[0] && a[1] < 0 ? -a[1] : a[1]] : [a[0], a[0]]; };

// a thing that comes with the cut and then moves is not where the plan has it; a thing that is partly hidden shows a part of its box only
const ONWARD = /\b(?:then|and) (?:moves|falls|drops|rises|glides|runs|tips|turns|flies|lands)\b|\bfrom above\b|\blands\b|, moves\b/i, PARTLY = /\b(?:hid(?:den|es?)|behind|under ?water|cover(?:ed|s)?|edge|the rest|cut)\b/i;
const WORDS_ON = /^(?:caption|source|headline|number|words?|label)s?\b(?! (?:strip|sheet|board|card|tag|plate|on a))/i;   // words are laid over a place, they do not fill it
/** Fills x and y of the frame tables from the plan and the lens: { text, filled, notes }. Empty cells only; all: also the numbers of things that rest and are not hidden. What hides what is not known here: whoever stands behind something gets the part that shows by hand. */
export function fillFrames(source, { all = false } = {}) {
  const s = readScript(source), plan = places(s), lines = String(source).split('\n'), notes = [], empty = c => !/\d/.test(c || ''), pct = v => v.map(x => Math.round(x)).join('–'); let filled = 0, beat = null, inside = false, head = null, done = false, told = null;
  const lens = b => { const m = b.fields.camera?.text.match(/^as (?:in )?beat (\d+)/i); return way(m ? s.beats[+m[1] - 1] ?? b : b); };
  const missing = () => { if (!told) return; for (const [name, p] of plan) { if (told.has(name) || !told.here.has(name)) continue; const m = boxOf(p, lens(beat).at(-1)); if (!m.out && (m.x[1] - m.x[0]) * (m.y[1] - m.y[0]) >= 30) notes.push('beat ' + beat.n + ', not in the table: | ' + name + ' | ' + pct(m.x) + ' | ' + pct(m.y) + ' |  |  |'); } told = null; };
  for (let i = 0; i < lines.length; i++) { const l = lines[i], b = l.match(/^## Beat (\d+)/i);
    if (/^##/.test(l)) { missing(); if (b) beat = s.beats.find(q => q.n === +b[1]); else if (/^## /.test(l)) beat = null; inside = !!beat && /^### First and last frame\s*$/i.test(l); head = null; done = false; continue; }
    if (!inside || done) continue; if (!/^\s*\|/.test(l)) { if (head) { done = true; } continue; }
    const cells = l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()); if (!head) { head = cells.map(key); const lines_ = readStates(beat.fields.things?.text || '', s.things); told = new Set(); told.here = new Set(lines_.filter(q => !q.gone).flatMap(q => q.names)); told.rest = new Set(lines_.filter(q => q.verb === 'stays' || q.verb === 'enters' && q.how === 'cut' && !ONWARD.test(q.text)).flatMap(q => q.names)); continue; }
    if (cells.every(c => /^:?-{2,}:?$/.test(c)) || head.indexOf('x') < 0 || head.indexOf('y') < 0) continue;
    const full = plain(cells[0]), first = /,\s*first$/i.test(full), name = full.replace(/,\s*first$/i, '').trim(), p = plan.get(name), X = head.indexOf('x'), Y = head.indexOf('y'), blank = empty(cells[X]) && empty(cells[Y]); told.add(name); const cams = lens(beat);
    if (!p || !cams.length || !(blank || all && told.rest.has(name) && !p.field && !PARTLY.test(cells.slice(Y + 1).join(' ')))) { if (blank && name) notes.push('beat ' + beat.n + ', "' + full + '": ' + (p ? 'the beat has no camera table yet' : 'not in the plan, write x and y by hand')); continue; }
    const m = boxOf(p, first ? cams[0] : cams.at(-1)); if (m.out) { notes.push('beat ' + beat.n + ', "' + full + '": by the plan and the camera it is not in the picture'); continue; }
    if (blank && !told.rest.has(name) && !first) notes.push('beat ' + beat.n + ', "' + full + '" moves or changes: filled with its place in the plan, correct it if it lands elsewhere');
    const x = pct(m.x), y = pct(m.y); if (cells[X] === x && cells[Y] === y) continue; cells[X] = x; cells[Y] = y; lines[i] = '| ' + cells.join(' | ') + ' |'; filled++; }
  missing(); return { text: lines.join('\n'), filled, notes };
}
/** The largest rectangle of a last frame that no row of its table covers: { x, y, share } in percent. In the first rebuild tests every such hole came out as an empty place, or as whatever the builder thought of. */
export function emptyAt(rows) { const N = 50, g = Array.from({ length: N }, () => new Array(N).fill(false)), high = new Array(N).fill(0); let best = { x: [0, 0], y: [0, 0], share: 0 };
  for (const r of rows) if (r.x && r.y && !r.first && !WORDS_ON.test(r.full)) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) * 2, y = (j + .5) * 2; if (x >= r.x[0] && x <= r.x[1] && y >= r.y[0] && y <= r.y[1]) g[j][i] = true; }
  for (let j = 0; j < N; j++) { for (let i = 0; i < N; i++) high[i] = g[j][i] ? 0 : high[i] + 1; for (let i = 0; i < N; i++) { let h = high[i]; for (let k = i; k < N && h; k++) { h = Math.min(h, high[k]); const share = Math.round(h * (k - i + 1) / N / N * 100); if (share > best.share) best = { x: [i * 2, (k + 1) * 2], y: [(j - h + 1) * 2, (j + 1) * 2], share }; } } }
  return best; }
/** Is a thing seen before this ground? Two lists of #hex, the light side and the dark side of each: a step of lightness apart, or clearly another hue */
export function standsOut(thing, ground) { const mean = l => l.map(lab).reduce((a, v) => a.map((q, i) => q + v[i] / l.length), [0, 0, 0]), a = mean(thing), b = mean(ground); return Math.abs(a[0] - b[0]) >= .085 || Math.hypot(a[1] - b[1], a[2] - b[2]) >= .075; }

// Widths of the caption font (the display face), in hundredths of its size: the letters from the space to ~, then the others. Measured in the browser with the font of the deck.
const EM = Object.fromEntries([...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), ...'’‘“”–—…×°€äöüÄÖÜßé'].map((c, i) => [c, [28, 26, 38, 81, 75, 117, 85, 21, 30, 30, 51, 62, 23, 33, 24, 40, 88, 44, 77, 79, 77, 76, 81, 67, 83, 81, 27, 28, 62, 62, 62, 63, 100, 87, 83, 90, 88, 75, 72, 93, 89, 27, 76, 81, 72, 115, 92, 94, 76, 94, 79, 79, 77, 85, 86, 130, 75, 85, 75, 35, 40, 35, 62, 48, 29, 77, 77, 71, 77, 70, 51, 76, 71, 24, 24, 66, 24, 113, 72, 75, 77, 77, 48, 66, 53, 71, 69, 108, 61, 69, 62, 38, 27, 38, 62, 24, 23, 41, 42, 63, 113, 64, 62, 40, 50, 77, 75, 71, 87, 94, 85, 80, 70][i]]));
/** How wide words of the caption font are, in percent of the picture (px of 1920 × 1080). */
export const wordWidth = (text, px) => [...String(text)].reduce((a, c) => a + (EM[c] ?? 74), 0) * px / 1920;
// the shortest stretch from the word "caption" to a size: "year 176 px, caption 70 px" is 70
const captionPx = said => [...said.matchAll(/(?=(\bcaption\b[^.]*?\d+(?:\.\d+)?\s*px))/gi)].map(m => m[1]).sort((a, z) => a.length - z.length)[0];
/** Does a caption fit where the script puts it? text: ' / ' marks a wanted break. Answers with a sentence, or nothing. */
export function captionFit(text, px, room, lines) {
  const parts = String(text).replace(/^["“]|["”]$/g, '').split(/\s+\/\s+/), wide = p => wordWidth(p, px), fits = v => v <= room + 2;
  if (parts.length < 2 && lines > 1) {   // no wanted break: is there any way to break it that fits?
    const words = parts[0].split(' '), need = max => { let n = 1, now = ''; for (const w of words) { const t = now ? now + ' ' + w : w; if (now && wide(t) > max) { n++; now = w; } else now = t; } return n; }; let max = Math.max(...words.map(wide)); while (need(max) > lines) max += .5;
    return fits(max) ? '' : `at ${px} px the caption needs ${Math.round(max)} % of the width for ${lines} lines, it has ${Math.round(room)} %. Take ${Math.floor(px * room / max)} px, give it more room, or mark the break with " / " in the heading of the beat.`; }
  const p = parts.reduce((a, b) => wide(b) > wide(a) ? b : a); return fits(wide(p)) ? '' : `"${p}" is ${Math.round(wide(p))} % of the picture wide at ${px} px, the caption has ${Math.round(room)} %. Take ${Math.floor(px * room / wide(p))} px, or give it more room.`; }
// type on a thing, and the words that say which type
const TYPED = /\b(?:digits?|numerals?|letters|lettering|numbers? (?:printed|painted|stamped|on (?:it|the|both|every)|in))\b/i, FACE = /\b(?:display|sans|serif|grotesk|arial|typewriter|mono(?:space)?|handwrit\w*|handwriting|hand-?written|script face|same (?:font|face|letters|hand)|anton|capitals|light|regular|medium|bold|heavy|black weight|weight \d{3})\b/i;
/** Checks one script. deck: the scene of the topic ({ beats }), flat: a scene that is a sheet of paper by nature, next: the script of the following scene. */
export function checkScript(id, source, { deck = null, flat = false, next = null, last = false } = {}) {
  const errors = [], warnings = [], at = 'script/' + id + '.md', s = readScript(source), bad = (where, what) => errors.push(at + ' ' + where + ': ' + what), odd = (where, what) => warnings.push(at + ' ' + where + ': ' + what);
  for (const [k, n] of HEAD) if (count(s.head[k]) < n) bad('**' + k[0].toUpperCase() + k.slice(1) + '**', count(s.head[k]) ? 'only ' + count(s.head[k]) + ' words.' : 'missing.');
  // the plan and the things
  if (!s.plan.length) bad('Plan', 'missing. A table Thing | Where | Size: the lens first, then everything that has a place, in ' + (flat ? 'percent of the sheet' : 'metres') + '.');
  else { const where = places(s); if (!flat && where.size < 2) bad('Plan', 'the machine reads it: | Thing | x, y, z | width × height × depth | Note |, in metres, the middle of the foot, x to the right, y up, z towards the lens. Ranges are written "-6 to 7".'); for (const r of s.plan) if (r.cells.slice(1).every(c => !NUMBER.test(c))) bad('Plan', '"' + plain(r.cells[0]) + '" has no number. Where is it and how large?'); }
  if (!s.things.length) bad('Things', 'missing. A table Thing | Body | Made with | Number and size | Why it is there, what fails without it, what it works with | Ends. The first row is the hero.');
  const col = (r, re) => plain(Object.entries(r).find(([k]) => k !== 'cells' && re.test(k))?.[1]), all = s.things.map(r => plain(r.thing || r.cells[0])); for (const r of s.things) r.thing ??= r.cells[0];
  for (const r of s.things) { const n = plain(r.thing), body = col(r, /^body/), made = col(r, /^made/), why = col(r, /^why/), size = col(r, /number|size/), w = 'Things, "' + n + '"';
    if (!/^(solid|flat|light|air)\b/i.test(body)) bad(w, 'Body starts with solid, flat, light or air. It says "' + body + '".');
    if (/^flat\b/i.test(body) && bodyOf(n) && !/silhouette|under 1 ?%/i.test(body)) bad(w, 'has a body and is planned flat. Only what is flat in reality may be flat: paper, a map, a poster, type, a chart, a photo. A drawn ' + bodyOf(n).toLowerCase() + ' looks cheap. Take it from the 3D library or let the kit make it, and vary the light, the place or the scale instead.');
    if (/^solid\b/i.test(body) && flat) bad(w, 'has a body, but the storyboard renders this scene flat (render.how). Give the scene depth, or show only things that are flat in reality.');
    if (count(made) < 2) bad(w, 'Made with: name the technique, a function of the kit or a model of the 3D library.'); if (count(why) < 6) bad(w, 'Why is it there, what fails without it, what does it work with? A thing without a reason goes out.'); if (!NUMBER.test(size) && !/^(light|air)/i.test(body)) bad(w, 'Number and size: how many, how large?');
    if (TYPED.test(made + ' ' + size) && !FACE.test(body.slice(5) + ' ' + made + ' ' + size)) odd(w, 'carries type and names no typeface. Which face, which weight, which colour? "digits in the display face, light, #5e514b". A builder takes a heavy one, and the thing looks like a sign.');
    if (/^(light|air)\b/i.test(body) && /\b(glow|halo|haze|mist|fog)\b/i.test(n) && new Set(size.match(/\b(?:at|after) \d*\.?\d+(?![\d.]| ?(?:s|%|°|seconds?)(?!\w))|\d*\.?\d+ ?(?:mm|cm|m|km|units?)\b|\d+ ?% of the (?:picture|width|height)/gi) || []).size < 2) odd(w, 'light in the air is a curve, not one width. Say at two or three distances how bright it is, or how thick: "#69370a at 20 cm, #291101 at 60 cm, black at 2 m". One number is built as a small ball in a black room.'); }
  // the beats
  const beats = s.beats; if (!beats.length) bad('', 'no beat. Every beat starts with "## Beat 1 · 5 s · \\"caption\\"".');
  if (deck && beats.length !== deck.beats.length) bad('', beats.length + ' beats in the script, ' + deck.beats.length + ' in the deck.');
  let there = new Map(), used = new Set();
  beats.forEach((b, i) => { const w = 'beat ' + b.n, f = b.fields, own = k => f[k]?.text || ''; if (b.n !== i + 1) bad(w, 'is number ' + (i + 1) + ' in the file.');
    const again = k => { const m = own(k).match(/^as (?:in )?beat (\d+)/i); return m && AGAIN.has(k) && i > 0 && +m[1] <= i ? +m[1] : 0; };
    for (const [name, what, n] of FIELDS) { const k = key(name).replace('hand over', 'hand-over'), t = own(k); if (!t || /^todo\b/i.test(t)) bad(w, '"### ' + name + '" is missing: ' + what + '.'); else if (/^as (?:in )?beat \d+/i.test(t) && !again(k)) bad(w, name + ': "' + t.slice(0, 40) + '" is only allowed for ' + [...AGAIN].join(', ') + ', and only for an earlier beat.'); else if (!again(k) && count(t) < (flat && AGAIN.has(k) && k !== 'light and air' ? 3 : n)) bad(w, name + ': only ' + count(t) + ' words. It has to say ' + what + '.');
      const v = k !== 'not like this' && k !== 'says' && plain(t).replace(/"[^"]*"/g, '').match(VAGUE); if (v) odd(w, name + ': "' + v[0] + '" leaves the builder to guess. How many, how large, which?'); }
    // frames: numbers for the hero
    const rows = f['first and last frame']?.rows || []; if (own('first and last frame') && !rows.length) bad(w, 'First and last frame: needs a table Thing | x | y | Note in percent of the picture.'); for (const r of rows) for (const c of ['x', 'y']) { const v = range(r[c]); if (!v) bad(w, 'First and last frame, "' + plain(r.cells[0]) + '": ' + c + ' needs a number or a range in percent.'); else if (v.some(q => q < -60 || q > 160)) bad(w, 'First and last frame, "' + plain(r.cells[0]) + '": ' + c + ' ' + plain(r[c]) + ' is not percent of the picture.'); }
    if (rows.length && frameRows(b).filter(r => r.colours.length).length < Math.min(3, rows.length)) bad(w, 'First and last frame: colours for at least three things, #light side #dark side, the way they look in the picture. "White" becomes brown in the wrong light.');
    if (rows.length && !/\b(?:eyes?|looks? (?:first|at)|sees? first|first thing)\b/i.test(own('first and last frame').split('\n').filter(l => !/^\s*\|/.test(l)).join(' '))) odd(w, 'First and last frame: where does the eye go, and what else could catch it? A small bright thing beside the hero wins, however good its reason in the table of things.');
    // the whole picture has names, and the hero is seen before what lies behind it
    const F = frameRows(b), hole = emptyAt(F); if (rows.length && hole.share >= 3) (hole.share >= 8 ? bad : odd)(w, 'First and last frame: nothing in the table stands at x ' + hole.x.join('–') + ', y ' + hole.y.join('–') + ' (' + hole.share + ' % of the picture). The audience sees something there: name it, with its colour. A builder leaves it empty.');
    const star = plain(s.things[0]?.thing).toLowerCase(), me = F.find(r => !r.first && r.x && r.y && r.colours.length && r.name.toLowerCase() === star), size = r => (r.x[1] - r.x[0]) * (r.y[1] - r.y[0]);
    if (me && size(me) > 0 && size(me) < 6000) { const under = F.filter(r => r !== me && !r.first && r.x && r.y && r.colours.length && !WORDS_ON.test(r.full) && Math.max(0, Math.min(r.x[1], me.x[1]) - Math.max(r.x[0], me.x[0])) * Math.max(0, Math.min(r.y[1], me.y[1]) - Math.max(r.y[0], me.y[0])) / size(me) > .4);
      if (under.length && !under.some(r => standsOut(me.colours, r.colours))) odd(w, 'First and last frame: "' + me.name + '" hardly stands out from what lies behind it (' + under.map(r => r.name + ' ' + r.colours.join(' ')).join(', ') + '). Make one of them darker, or paler by haze, or give the hero a rim of light.'); }
    // depth, camera, light
    if (!flat && own('depth') && !again('depth')) { const d = f.depth.rows; if (d.length < 3) bad(w, 'Depth: ' + d.length + ' layers. A picture has a front, a middle and a back, and outdoors a horizon. Each one gets a row with its distance and what stands there.'); else if (d.filter(r => r.cells.some(c => LENGTH.test(c))).length < 2) bad(w, 'Depth: how far away are the layers? Write metres.'); }
    const cams = again('camera') ? way(beats[again('camera') - 1]) : way(b), seen = place => places(s).get(place);
    if (!flat && own('camera') && !again('camera') && cams.length < 2) bad(w, 'Camera: needs the table | s | Lens at | Looks at | Angle | with at least two rows, start and end, as "x, y, z" in metres and the angle from the lower to the upper edge in degrees.');
    if (!flat && cams.length && i) { const p = beats[i - 1].fields.camera?.text.match(/^as (?:in )?beat (\d+)/i), was = way(p ? beats[+p[1] - 1] : beats[i - 1]).at(-1); if (was && !again('camera')) { const reach = Math.hypot(...sub(was.look, was.at)) || 1; if (Math.hypot(...sub(was.at, cams[0].at)) > reach * .06 || Math.abs(was.angle - cams[0].angle) > 2) bad(w, 'Camera: starts at ' + cams[0].at.join(', ') + ' with ' + cams[0].angle + '°, the beat before ends at ' + was.at.join(', ') + ' with ' + was.angle + '°. The lens does not jump inside a scene.'); } }
    if (own('light and air') && !again('light and air')) { if ((own('light and air').match(/#[0-9a-f]{6}\b/gi) || []).length < 2) bad(w, 'Light and air: at least two colours as #hex, the lightest and the darkest place of the picture.'); if (!SIDE.test(own('light and air'))) bad(w, 'Light and air: from which side does the light come, where do the shadows fall?'); }
    // do the plan, the lens and the picture fit together? Only for things that rest in this beat
    if (!flat && cams.length) { const rest = new Set(readStates(own('things'), s.things).filter(l => l.verb === 'stays' || l.verb === 'enters' && l.how === 'cut' && !ONWARD.test(l.text)).flatMap(l => l.names)); for (const q of frameRows(b)) { const p = seen(q.name); if (!p || p.field || !q.x || !q.y || !rest.has(q.name)) continue; const m = boxOf(p, q.first ? cams[0] : cams.at(-1)); if (m.out) { bad(w, 'First and last frame, "' + q.full + '": by the plan and the camera it is not in the picture at all.'); continue; }
      const mid = v => (v[0] + v[1]) / 2, len = v => Math.max(2, v[1] - v[0]), off = Math.max(Math.abs(mid(m.x) - mid(q.x)), Math.abs(mid(m.y) - mid(q.y))), ratio = Math.max(len(m.y) / len(q.y), len(q.y) / len(m.y)), inside = ['x', 'y'].every(k => q[k][0] >= m[k][0] - 8 && q[k][1] <= m[k][1] + 8); if ((off > 12 || ratio > 1.9) && !(PARTLY.test(q.note) && inside)) bad(w, 'First and last frame, "' + q.full + '" stands at x ' + q.x.join('–') + ', y ' + q.y.join('–') + '. By the plan and the camera it would be x ' + m.x.map(Math.round).join('–') + ', y ' + m.y.map(Math.round).join('–') + '. One of them is wrong.'); } }
    // seconds
    const sec = f.seconds?.rows || []; if (own('seconds') && sec.length < 2) bad(w, 'Seconds: needs a table s | What happens with at least two rows.'); const events = sec.filter(r => /^\W*event\b/i.test(plain(r.cells[1]))); if (sec.length > 1 && events.length !== 1) bad(w, 'Seconds: ' + (events.length ? events.length + ' rows start' : 'no row starts') + ' with "Event:". One beat has one event, everything else is quiet beside it.');
    let from = -1; for (const r of sec) { const v = range(r.cells[0]); if (!v) { if (!/always|throughout|whole|all the time/i.test(r.cells[0])) bad(w, 'Seconds: "' + plain(r.cells[0]) + '" is no time.'); continue; } if (v[1] > b.seconds + 2.6) bad(w, 'Seconds: ' + plain(r.cells[0]) + ' lies behind the end of the beat (' + b.seconds + ' s).'); if (v[0] < from - 1e-6) odd(w, 'Seconds: the rows are not in the order of time.'); from = v[0]; }
    // the fate of every thing
    const now = new Map(), lines = readStates(own('things'), s.things); for (const l of lines) { for (const u of l.unknown) bad(w, 'Things: "' + u + '" is not in the table of things. Same thing, same word.'); if (!l.verb) { bad(w, 'Things: "' + [...l.names, ...l.unknown].join(', ') + '" says "' + l.text.slice(0, 40) + '". Start with stays, enters, moves, changes or leaves.'); }
      for (const n of l.names) { used.add(n); if (now.has(n)) bad(w, 'Things: "' + n + '" stands in two lines.'); now.set(n, l);
        if (l.verb === 'enters' && !l.how) bad(w, 'Things: "' + n + '" enters. By camera, by action, by light or by the cut?'); if (l.gone && !l.goneHow) bad(w, 'Things: "' + n + '" leaves without a reason. A thing goes by camera, by action, by light or by the cut, nothing just disappears.');
        if (i && ['stays', 'moves', 'changes', 'leaves'].includes(l.verb) && !there.has(n)) bad(w, 'Things: "' + n + '" ' + l.verb + ', but it was not in the picture before. Let it stand there from the first beat on, or say how it enters.'); if (l.verb === 'enters' && there.has(n)) odd(w, 'Things: "' + n + '" enters, but it has been there since the beat before.'); } }
    if (own('things')) for (const n of there.keys()) if (!now.has(n)) bad(w, 'Things: "' + n + '" stood in beat ' + (b.n - 1) + ' and is not mentioned any more. Things do not vanish: does it stay, or by what does it leave?');
    there = new Map([...now].filter(([, l]) => !l.gone));
    const hero = all[0]; if (rows.length && hero && there.has(hero) && !rows.some(r => stem(r.cells[0]).includes(stem(hero).split(' ').at(-1)))) bad(w, 'First and last frame: the hero ("' + hero + '", the first row of the things) is not in it. If it has left the picture, say so under Things.');
    if (deck?.beats[i]) { const d = deck.beats[i], say = [d.figure?.value ?? d.figure, d.unit, d.caption].filter(v => typeof v === 'string' || typeof v === 'number').join(' '); if (say && b.caption && !key(b.caption).includes(key(d.caption || say).slice(0, 24))) odd(w, 'the heading says ' + b.caption.slice(0, 60) + ', the deck says "' + say.slice(0, 60) + '".'); if (d.seconds && Math.abs(d.seconds - b.seconds) > .6) odd(w, b.seconds + ' s in the script, ' + d.seconds + ' s in the deck.'); }
    { const said = plain(own('words and sound')), m = captionPx(said), box = F.findLast(r => !r.first && /^caption\b(?! (?:strip|left|right))/i.test(r.name) && r.x), px = m && +m.match(/(\d+(?:\.\d+)?)\s*px/)[1], x = m && m.match(/\bx\s*(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/), d = deck?.beats[i];
      if (px && b.caption && !d?.figure && !/typewriter|handwrit|hand-writ|capitals|serif|printed|turned|\bfigure\b/i.test(said.slice(0, said.indexOf(m) + m.length + 160))) { const room = box ? box.x[1] - box.x[0] : x ? x[2] - x[1] : 0, high = box?.y || said.slice(said.indexOf(m)).match(/\by\s*(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/)?.slice(1).map(Number), hold = high ? 1 + Math.max(0, Math.floor(((high[1] - high[0]) * 10.8 - .6 * px) / (1.05 * px))) : 9,   // as many lines as the height of the box holds
        lines = Math.min(hold, /\bone line\b/i.test(said) ? 1 : /\bthree lines\b/i.test(said) ? 3 : 2), wrong = room && captionFit(b.caption, px, room, lines); if (wrong) bad(w, 'Words and sound: ' + wrong); }
      if (d?.caption && / \/ /.test(b.caption) && !/\n/.test(d.caption)) bad(w, 'the heading breaks the caption with " / ", the topic does not. Write it there as "' + plain(b.caption).replace(/^["“]|["”]$/g, '').replace(/ \/ /g, '\\n') + '", or the kit breaks it where it likes.'); }
    { const said = deck?.beats[i]?.source; if (said && own('words and sound') && !/\bsource line\b/i.test(own('words and sound')) && !key(own('words and sound')).includes(key(said))) bad(w, 'Words and sound: the beat rests on a fact and shows the source line "' + said + '". Say where it stands and how large it is; what the script does not mention, the builder leaves out.'); }
    if (own('words and sound') && b.caption && !/\bx\s*\d|\by\s*\d|percent|%/i.test(own('words and sound'))) odd(w, 'Words and sound: where do the words stand (x, y)?'); });
  for (const n of all) if (beats.length && !used.has(n)) bad('Things, "' + n + '"', 'stands in the table and in no beat.');
  // what counts as a fault: written before the scene exists, answered by somebody who sees only the pictures
  if (!s.faults?.text || /^\W*todo\b/i.test(s.faults.text)) bad('Counts as a fault', 'missing. Three to five points that somebody who sees only the finished picture can answer with yes or no: "- Beat 2, tower: its foot ends in the air above the water." Take what this scene is most likely to get wrong, not what is wrong in every scene.');
  else { const points = faultsOf(s); if (points.length < 3 || points.length > 5) bad('Counts as a fault', points.length + ' points. It takes three to five: fewer catch nothing, more are not looked at.');
    for (const q of points) { const short = '"' + (q.text.length > 60 ? q.text.slice(0, 57) + '...' : q.text) + '"', verdict = q.text.match(VERDICT), alien = q.beats.filter(n => beats.length && !beats.some(b => b.n === n));
      if (alien.length) bad('Counts as a fault', short + ' stands for beat ' + alien.join(', ') + ', the scene has ' + beats.length + '.');
      if (verdict) bad('Counts as a fault', '"' + verdict[0] + '" is a verdict, in ' + short + '. What exactly does one see then? An edge, a gap, a repetition, a direction of light.');
      else if (count(q.text) < 7) bad('Counts as a fault', short + ' says too little. Which thing, in which beat, and what does one see?');
      else if (!q.things.length) bad('Counts as a fault', short + ' names no thing of the table. Same thing, same word: then everybody looks at the same place.'); } }
  // life: somebody was here a minute ago, and in three layers something moves by itself. Or the place is empty for a reason
  if (!s.life?.text || /^todo\b/i.test(s.life.text)) bad('Life', 'missing. Who is here and what do they do, or what did they leave behind that still works? Then a table Layer | Who or what | What it does, how fast | Beats: something moves quietly in front, in the middle and at the back. A place that is empty on purpose says why: "Empty, beat 2: the road is closed since noon, ...".');
  else { const L = lifeOf(s), bare = beats.every(b => L.empty.some(e => !e.layers && e.beats.includes(b.n))); if (!bare && count(L.here) < 12) bad('Life', '"**Here:**" says who is here and what they do right now, or whose traces we see (' + count(L.here) + ' words).');
    for (const e of L.empty) if (count(e.why) < 8) bad('Life', 'beat ' + e.beats.join(', ') + (e.layers ? ', ' + e.layers.join(' and ') : '') + ' is empty on purpose, and the reason has ' + count(e.why) + ' words. What happened here, and how does the audience see it?');
    for (const q of L.rows) { if (!q.layer) bad('Life', '"' + q.said + '" is no layer. Front, middle or back (or hero, horizon, sky).'); if (count(q.text) < 4) bad('Life', '"' + q.name + '": what does it do, and how fast?'); else if (!NUMBER.test(q.text)) odd('Life', '"' + q.name + '": how fast, how far, how many? Without a number it is built too fast, or not at all.');
      if (q.name && !all.some(n => n.split(',').some(a => stem(q.name).includes(stem(a)) || stem(a).includes(stem(q.name))))) odd('Life', '"' + q.name + '" is not in the table of things. Same thing, same word.'); }
    for (const b of beats) { const why = L.empty.filter(e => e.beats.includes(b.n)), have = new Set(L.rows.filter(q => q.layer && q.beats.includes(b.n)).map(q => q.layer)); if (why.some(e => !e.layers)) continue; if (flat ? !have.size : new Set([...have, ...why.flatMap(e => e.layers)]).size < 3) bad('Life', 'beat ' + b.n + ': ' + (have.size ? 'something moves only in ' + [...have].join(' and ') + '.' : 'nothing moves by itself.') + ' ' + (flat ? 'Even paper has a hand that wrote on it, a light that wanders, an edge that lifts.' : 'It takes the front, the middle and the back, or a line "Empty, beat ' + b.n + ': the reason", for one layer "Empty, beat ' + b.n + ', back: the reason".')); } }
  // the cut: what the next scene takes over stands in its first beat
  if (beats.length && next && !last) { const hand = plain(beats.at(-1).fields['hand-over']?.text), n = readScript(next), first = n.beats[0], start = first ? readStates(first.fields.things?.text || '', n.things).flatMap(l => l.names) : [], words = new Set(stem(hand).split(' '));
    if (hand && start.length && !start.some(t => stem(t).split(' ').some(x => x.length > 2 && words.has(x)))) bad('beat ' + beats.at(-1).n, 'Hand-over: "' + hand.slice(0, 70) + '". None of it stands in the first beat of ' + n.id + ' (there: ' + start.slice(0, 8).join(', ') + '). Name the thing, the light or the line that both scenes have, with the same word.'); }
  return { errors, warnings, script: s };
}

/** All scripts of a deck. read(id) gives the text of script/<id>.md or null, read(id + '.gaps') the answers to the gap test. */
export function checkScripts(content, read) {
  const scenes = applyFacts(content).scenes, errors = [], warnings = [], ids = content.sequence.filter(id => content.scenes[id]?.module), texts = new Map(ids.map(id => [id, read(id)])), rich = [], unread = [];
  for (const id of ids) { const t = texts.get(id); if (!t) { errors.push('script/' + id + '.md: missing. Write the script before the scene: what stands where, how large, why, and what happens to it (references/script.md, script.mjs new topic.json ' + id + ').'); continue; }
    const k = content.sequence.indexOf(id), after = content.sequence[k + 1], r = checkScript(id, t, { deck: scenes[id], flat: ['print', 'type'].includes(content.board?.[id]?.render?.how), next: after ? texts.get(after) : null, last: !after }); errors.push(...r.errors); warnings.push(...r.warnings); rich.push([id, r.script.things.length]);
    const gaps = read(id + '.gaps'); if (gaps === null) unread.push(id); else { const open = openGaps(gaps); if (open.length) errors.push('script/' + id + '.gaps.md: ' + open.length + (open.length > 1 ? ' gaps are open, each changes' : ' gap is open, it changes') + ' the picture ("' + open[0].slice(0, 90) + '"' + (open.length > 1 ? ', …' : '') + '). Say it in the script, then write into "Closed by" where.'); } }
  if (unread.length) warnings.push('script: nobody has read ' + unread.join(', ') + ' with fresh eyes. Give the output of "script.mjs gaps topic.json <scene>" to somebody who knows nothing else, save the table as script/<scene>.gaps.md and close every gap that changes the picture (references/script.md#the-gap-test).');
  // endings get poor when they are written last
  if (rich.length > 2) { const mid = [...rich].map(r => r[1]).sort((a, b) => a - b)[rich.length >> 1], [id, n] = rich.at(-1); if (n < mid * .5) warnings.push('script/' + id + '.md: ' + n + ' things, the middle of the deck has ' + mid + '. The last scene is worked out like the first one.'); }
  return { errors, warnings };
}

// ---- a scene that exists as a first script: what can be measured is filled in
const r3 = v => +Number(v).toPrecision(3), list3 = v => v.map(r3).join(', ');
/** one: the result of xray.mjs for one scene. Names are part numbers, every "?" is a question to the observer. */
export function draftScript(id, one) {
  const md = ['# ' + id, '', '**Claim:** ?', '**Style:** ?', '**Place:** ?', '**Units:** 1 unit is ? m. x to the right, y up, z towards the lens.', '', '## Plan', '', '| Thing | x, y, z | Size | Note |', '|---|---|---|---|'], parts = new Map();
  const deep = l => l.views.filter(v => !v.flat).flatMap(v => v.parts), flat = l => l.views.filter(v => v.flat).flatMap(v => v.parts), nameOf = p => '#' + p.id + (p.name && !/^object_|^mesh/i.test(p.name) ? ' ' + p.name : '');
  for (const b of one.beats) for (const l of b.looks) for (const p of deep(l)) if (p.seen >= .05 && p.at && !parts.has(p.id)) parts.set(p.id, { ...p, beat: b.n });
  for (const p of parts.values()) md.push('| ' + [nameOf(p), list3([p.at[0], p.at[1] - p.size[1] / 2, p.at[2]]), p.size.map(r3).join(' × '), 'first seen in beat ' + p.beat + ', ' + p.far[0] + ' to ' + p.far[2] + ' from the lens'].join(' | ') + ' |');
  md.push('', '## Things', '', '| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |', '|---|---|---|---|---|---|', ...[...parts.values()].map(p => '| ' + nameOf(p) + ' | solid | ? | ' + p.copies + ' × ' + p.tris + ' triangles | ? | ? |'), '');
  let before = null; const seenIn = l => new Map(deep(l).filter(p => p.seen >= .05).map(p => [p.id, p])), box = p => p.box ? [p.box[0] + '–' + p.box[2], p.box[1] + '–' + p.box[3]] : ['', ''];
  for (const b of one.beats) { const first = b.looks[0], last = b.looks.at(-1), A = seenIn(first), Z = seenIn(last), cam = b.camera?.filter(c => c.at) || [], look = c => c.at.map((v, k) => v + c.ahead[k] * ([...Z.values()][0]?.far?.[1] || 10));
    md.push('## Beat ' + b.n + ' · ' + b.seconds + ' s · "?"', '', '### Says', '?', '', '### First and last frame', '| Thing | x | y | Colour | Note |', '|---|---|---|---|---|', ...[...Z.values()].sort((a, z) => z.seen - a.seen).map(p => '| ' + [nameOf(p), ...box(p), (p.colour || []).join(' '), 'seen ' + p.seen + ' %'].join(' | ') + ' |'), ...flat(last).filter(p => p.seen > .2).map(p => '| ' + ['words #' + p.id + ' (' + p.copies + ' letters)', ...box(p), (p.colour || [])[0] || '', ''].join(' | ') + ' |'), ...[...A.values()].filter(p => !Z.has(p.id) || p.box.some((v, k) => Math.abs(v - Z.get(p.id).box[k]) > 4)).map(p => '| ' + [nameOf(p) + ', first', ...box(p), '', ''].join(' | ') + ' |'), '',
      '### Depth', '| Layer | From the lens | y in the picture | What stands there |', '|---|---|---|---|', ...[...Z.values()].filter(p => p.far).sort((a, z) => a.far[1] - z.far[1]).map(p => '| ? | ' + p.far[0] + ' to ' + p.far[2] + ' | ' + box(p)[1] + ' | ' + nameOf(p) + ', ' + p.copies + ' × ' + p.tris + ' triangles |'), '', '### Ground', '?', '',
      '### Camera', '| s | Lens at | Looks at | Angle |', '|---|---|---|---|');
    const keep = cam.filter((c, i) => !i || i === cam.length - 1 || (i % Math.max(1, Math.round(cam.length / 5)) === 0 && Math.hypot(...c.at.map((v, k) => v - cam[0].at[k])) > 1e-3 * Math.hypot(...c.at))); md.push(...keep.map(c => '| ' + [c.t, list3(c.at), list3(look(c)), r3(c.lens) + '°'].join(' | ') + ' |'), '', '### Light and air', '?', 'Measured: ' + last.views.flatMap(v => Object.entries(v.light)).map(([k, v]) => k + ' ' + v.map(r3).join(', ')).slice(0, 12).join(' · ') + '.', 'Colours, 6 × 4 fields from the upper left: ' + (last.grid ? [0, 1, 2, 3].map(y => last.grid.slice(y * 6, y * 6 + 6).join(' ')).join(' / ') : '?'), '',
      '### Seconds', '| s | What happens |', '|---|---|', ...(b.line || []).filter(x => !x.always && x.runs.length).sort((a, z) => a.runs[0][0] - z.runs[0][0]).map(x => '| ' + x.runs.map(r => r.join('–')).join(', ') + ' | ' + x.what + ' ' + x.first + ' → ' + x.last + ' |'), '| always | ' + (b.line || []).filter(x => x.always).map(x => x.what).join(', ') + ' |', '', '### Things');
    const all = new Set([...(before ? before.keys() : []), ...A.keys(), ...Z.keys()]), moved = new Set((b.line || []).filter(x => / place$/.test(x.what)).map(x => +x.what.match(/^#(\d+)/)?.[1])), inScene = new Set(last.views.flatMap(v => v.parts.map(p => p.id)));
    for (const k of all) { const p = parts.get(k); if (!p) continue; const was = before ? before.has(k) : true; md.push('- ' + nameOf(p) + ': ' + (Z.has(k) ? was ? moved.has(k) ? 'moves ?' : 'stays' : 'enters by ' + (A.has(k) ? 'cut' : moved.has(k) ? 'action' : 'camera or light') + ' ?' : was ? 'leaves by ' + (inScene.has(k) ? 'camera' : 'action or light') + ' ?' : 'enters and leaves by ? within the beat')); }
    md.push('', '### Words and sound', '?', '', '### Not like this', '?', '', '### Hand-over', '?', ''); before = Z; }
  return md.join('\n');
}

// ---- the picture before the picture: drawn from the numbers of the script alone
/** HTML with the first and the last frame of every beat and the ground from above. */
export function drawScript(id, source) {
  const s = readScript(source), P = places(s), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), W = 640, H = 360, X = v => (v / 100 * W).toFixed(1), Y = v => (v / 100 * H).toFixed(1), tint = new Map(), body = new Map(s.things.map(r => [plain(r.thing || r.cells[0]), Object.entries(r).find(([k]) => /^body/.test(k))?.[1] || '']));
  const rect = (b, fill, o, label, dash) => `<rect x="${X(b.x[0])}" y="${Y(b.y[0])}" width="${X(b.x[1] - b.x[0])}" height="${Y(b.y[1] - b.y[0])}" fill="${fill}" fill-opacity="${o}" stroke="${dash ? '#fff' : '#000'}" stroke-opacity=".6" ${dash ? 'stroke-dasharray="4 4"' : ''}/>` + (label ? `<text x="${+X(b.x[0]) + 3}" y="${Math.min(H - 4, Math.max(11, +Y(b.y[0]) + 11))}">${esc(label)}</text>` : '');
  let html = ''; let lastWay = null, colours = []; const gone = new Set();
  for (const b of s.beats) { const again = (b.fields.camera?.text || '').match(/^as (?:in )?beat (\d+)/i), w = again ? way(s.beats[+again[1] - 1] || b) : way(b), rows = frameRows(b), cams = w.length ? w : lastWay || []; lastWay = cams; for (const r of rows) if (r.colours[0]) tint.set(r.name, r.colours);
    const cap = (b.fields['words and sound']?.text || '').match(/x\s*(\d+)[^.]*?y\s*(\d+)(?:\s*(?:–|-|to)\s*(\d+))?/i), grid = (b.fields['light and air']?.text || '').match(/#[0-9a-f]{6}\b/gi); if (grid?.length > 1) colours = grid;
    const states = readStates(b.fields.things?.text || '', s.things), before = new Set(gone); for (const l of states) if (l.verb !== 'stays') for (const n of l.names) if (l.verb !== 'enters' || !/\bcut\b|camera/.test(l.how || '')) gone.add(n);
    for (const last of b === s.beats[0] || rows.some(r => r.first) ? [false, true] : [true]) { const cam = cams[last ? cams.length - 1 : 0], mine = rows.filter(r => r.first === !last || (!last && !rows.some(q => q.first && q.name === r.name))), drawn = new Set(); let g = '';
      if (cam) { const h = project([cam.at[0] + (cam.look[0] - cam.at[0]) * 1e4, cam.at[1], cam.at[2] + (cam.look[2] - cam.at[2]) * 1e4], cam)[1]; g += `<rect width="${W}" height="${H}" fill="#5a6a7a"/><rect y="${Y(Math.max(0, h))}" width="${W}" height="${H}" fill="#3c4038"/><path d="M0 ${Y(h)}H${W}" stroke="#fff" stroke-opacity=".5"/>`;
        for (const r of rows.filter(r => !r.first && r.x && r.y && r.x[1] - r.x[0] > 90 && r.colours.length && !/^caption|^words/i.test(r.name)).sort((a, z) => (z.y[1] - z.y[0]) - (a.y[1] - a.y[0]))) { g += `<defs><linearGradient id="g${b.n}${+last}${r.y.join('')}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${r.colours[0]}"/><stop offset="1" stop-color="${r.colours.at(-1)}"/></linearGradient></defs><rect y="${Y(r.y[0])}" width="${W}" height="${Math.max(1.5, +Y(r.y[1] - r.y[0]))}" fill="url(#g${b.n}${+last}${r.y.join('')})"/><text x="3" y="${Math.min(H - 4, +Y(r.y[0]) + 11)}">${esc(r.full)}</text>`; drawn.add(r.name); }
        for (const [n, p, m] of [...P].filter(([n]) => !(last ? gone : before).has(n)).map(([n, p]) => [n, p, boxOf(p, cam)]).filter(q => !q[2].out).sort((a, z) => z[2].far - a[2].far)) if (rows.some(r => r.name === n)) { g += rect(m, tint.get(n)?.[0] || '#9aa0a6', p.field ? .35 : .85, n); drawn.add(n); } else g += rect(m, '#888', .06, ''); } else g += `<rect width="${W}" height="${H}" fill="${/#[0-9a-f]{6}/i.test(colours[0]) ? colours[0] : '#444'}"/>`;
      for (const r of mine) if (r.x && r.y && !/^caption|^words/i.test(r.name)) g += rect({ x: r.x, y: r.y }, tint.get(r.name)?.[0] || '#ccc', drawn.has(r.name) || r.x[1] - r.x[0] > 90 ? 0 : .8, drawn.has(r.name) ? '' : r.full, true);
      if (cap && b.caption && last) { const size = Math.max(9, ((+cap[3] || +cap[2] + 6) - cap[2]) / 100 * H * .8); g += `<text class="c" x="${X(+cap[1])}" y="${Y(+(cap[3] || +cap[2] + 6))}" style="font-size:${size}px">${esc(b.caption.replace(/^"|"$/g, ''))}</text>`; }
      html += `<figure><svg viewBox="0 0 ${W} ${H}">${g}</svg>${esc(id)} · beat ${b.n} · ${last ? 'last' : 'first'} frame${cam ? '' : ' · no camera table'}</figure>`; } }
  // the ground from above: x to the right, the lens below
  const pts = [...P].map(([n, p]) => ({ n, x: [p.from[0] - p.size[0] / 2, p.to[0] + p.size[0] / 2], z: [p.from[2] - p.size[2] / 2, p.to[2] + p.size[2] / 2] })), ways = s.beats.flatMap(b => way(b).map(c => ({ ...c, n: b.n }))), xs = [...pts.flatMap(p => p.x), ...ways.map(c => c.at[0])], zs = [...pts.flatMap(p => p.z), ...ways.map(c => c.at[2])];
  if (xs.length) { const mid = v => (Math.min(...v) + Math.max(...v)) / 2, R = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...zs) - Math.min(...zs)) * 16 / 9, 1) * .54, cx = mid(xs), cz = mid(zs), k = W / 2 / R, gx = x => (W / 2 + (x - cx) * k).toFixed(1), gz = z => (H / 2 + (z - cz) * k).toFixed(1);
    html += `<figure><svg viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#20242a"/>` + pts.sort((a, b) => (b.x[1] - b.x[0]) - (a.x[1] - a.x[0])).map(p => `<rect x="${gx(p.x[0])}" y="${gz(p.z[0])}" width="${Math.max(2, (p.x[1] - p.x[0]) * k).toFixed(1)}" height="${Math.max(2, (p.z[1] - p.z[0]) * k).toFixed(1)}" fill="${tint.get(p.n)?.[0] || '#9aa0a6'}" fill-opacity=".45" stroke="#fff" stroke-opacity=".4"/><text x="${+gx(p.x[0]) + 2}" y="${+gz(p.z[0]) + 10}">${esc(p.n)}</text>`).join('') + ways.map(c => { const a = Math.atan2(c.look[0] - c.at[0], c.look[2] - c.at[2]), f = Math.atan(Math.tan(c.angle * Math.PI / 360) * 16 / 9), l = Math.hypot(c.look[0] - c.at[0], c.look[2] - c.at[2]); return `<path d="M${gx(c.at[0] + Math.sin(a - f) * l)} ${gz(c.at[2] + Math.cos(a - f) * l)}L${gx(c.at[0])} ${gz(c.at[2])}L${gx(c.at[0] + Math.sin(a + f) * l)} ${gz(c.at[2] + Math.cos(a + f) * l)}" fill="none" stroke="#ffd36b" stroke-opacity=".7"/>`; }).join('') + `</svg>${esc(id)} · from above, ${r3(R * 2)} m wide, the views of the lens in yellow</figure>`; }
  return `<style>body{margin:0;padding:12px;background:#111;color:#ccc;font:14px system-ui;display:grid;grid-template-columns:repeat(2,640px);gap:10px}figure{margin:0}svg{width:640px;display:block;overflow:hidden}text{font:10px system-ui;fill:#fff;paint-order:stroke;stroke:#000;stroke-opacity:.6;stroke-width:2px}text.c{font-weight:600}</style>` + html;
}

// ---- built scene against script
const lab = h => { const [r, g, b] = [1, 3, 5].map(k => { const v = parseInt(h.slice(k, k + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), [l, m, s] = [.4122 * r + .5363 * g + .0515 * b, .2119 * r + .6807 * g + .1074 * b, .0883 * r + .2817 * g + .63 * b].map(Math.cbrt); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s]; }, apart = (a, b) => 100 * Math.hypot(...sub(lab(a), lab(b)));
// a grey that turns brown is a small step in numbers and a large one for the eye: say in which direction the hue is off
const hueOff = (plan, is) => { const [, a, b] = lab(plan), [l, c, d] = lab(is), x = c - a, y = d - b; return Math.hypot(x, y) < (l < .3 ? .045 : .036) ? '' : Math.abs(x) > Math.abs(y) ? x > 0 ? 'redder' : 'greener' : y > 0 ? 'yellower' : 'bluer'; };
/** one: the scene measured with xray.mjs. Parts carry the names of the things (kit.name('boat', mesh)). Returns lines, worst first */
export function compareScript(id, source, one) {
  const s = readScript(source), out = [], say = (n, beat, what, bad) => out.push({ bad, text: 'beat ' + beat + ', ' + n + ': ' + what }), solid = new Set(s.things.filter(r => /^solid/i.test(plain(Object.entries(r).find(([k]) => /^body/.test(k))?.[1]))).map(r => plain(r.thing || r.cells[0])));
  s.beats.forEach((b, i) => { const look = one.beats[i]?.looks.at(-1); if (!look) return; const worlds = look.views.filter(v => !v.flat).length, seen = q => { if (!look.fine) return null; const cells = look.fine.filter((_, k) => { const cx = (k % 32 + .5) / .32, cy = ((k / 32 | 0) + .5) / .18; return cx >= q.x[0] && cx <= q.x[1] && cy >= q.y[0] && cy <= q.y[1]; }).sort((a, z) => lab(z)[0] - lab(a)[0]); return cells.length ? [cells[cells.length / 6 | 0], cells[Math.max(0, cells.length - 1 - (cells.length / 6 | 0))]] : null; }; const parts = look.views.flatMap(v => v.parts).filter(p => p.seen > 0 && p.box), named = n => parts.filter(p => p.name && stem(p.name) === stem(n)), any = parts.some(p => solid.has(p.name));
    for (const q of frameRows(b)) { if (q.first || !q.x || !q.y || /^caption|^words/i.test(q.name)) continue; const mine = named(q.name); let colours = mine.sort((a, z) => z.seen - a.seen)[0]?.colour;
      if (mine.length) { const x = [Math.min(...mine.map(p => p.box[0])), Math.max(...mine.map(p => p.box[2]))], y = [Math.min(...mine.map(p => p.box[1])), Math.max(...mine.map(p => p.box[3]))], mid = v => (v[0] + v[1]) / 2, len = v => Math.max(1.5, v[1] - v[0]), off = Math.max(Math.abs(mid(x) - mid(q.x)), Math.abs(mid(y) - mid(q.y))), big = len(y) / len(q.y), wide = len(x) / len(q.x);
        const broad = x[0] <= q.x[0] + 4 && x[1] >= q.x[1] - 4 && y[0] <= q.y[0] + 4 && y[1] >= q.y[1] - 4 && (len(x) >= 90 || worlds > 1);   // a ground, a sky, or a world cut by the split picture: more of it exists than the row describes
        if (broad) colours = seen(q) || colours;
        else if (off > 8 || Math.max(big, 1 / big, wide, 1 / wide) > 1.4) say(q.name, b.n, 'planned x ' + q.x.join('–') + ', y ' + q.y.join('–') + ', stands at x ' + x.join('–') + ', y ' + y.join('–') + (Math.max(big, 1 / big) > 1.4 ? ', ' + r3(big) + ' times as high' : ''), off / 8 + Math.max(big, 1 / big)); }
      else if (solid.has(q.name) && any) say(q.name, b.n, 'planned at x ' + q.x.join('–') + ', y ' + q.y.join('–') + ', and no part of the scene with this name is to be seen there', 9);
      else colours = seen(q);
      if (colours && q.colours.length) q.colours.slice(0, 2).sort((a, z) => lab(z)[0] - lab(a)[0]).forEach((c, k) => { const m = colours[q.colours.length === 1 ? 0 : k], d = apart(c, m), h = hueOff(c, m); if (d > 14 || h) say(q.name, b.n, 'planned ' + c + (q.colours.length > 1 ? k ? ' on the dark side' : ' on the light side' : '') + ', is ' + m + [Math.abs(lab(c)[0] - lab(m)[0]) > .12 ? lab(m)[0] < lab(c)[0] ? ', darker' : ', lighter' : '', h ? ', ' + h : ''].join(''), Math.max(d / 14, h ? 1.2 : 0)); }); }
    const cam = way(b).at(-1), is = look.views.find(v => !v.flat)?.camera; if (cam && is) { const reach = Math.hypot(...sub(cam.look, cam.at)) || 1; if (Math.hypot(...sub(cam.at, is.at)) > reach * .15) say('lens', b.n, 'planned at ' + cam.at.join(', ') + ', stands at ' + is.at.join(', '), 2); if (Math.abs(cam.angle - is.lens) > 4) say('lens', b.n, 'planned ' + cam.angle + '°, has ' + is.lens + '°', 2); } });
  return out.sort((a, z) => z.bad - a.bad).map(x => x.text);
}

// ---- the script runs: its numbers go to the scene as they are, nobody types them off
const r4 = v => +(+v).toFixed(4), bodyIn = (s, n) => { const r = s.things.find(t => stem(t.thing || t.cells[0]) === stem(n)); return { row: r, body: (plain(Object.entries(r || {}).find(([k]) => /^body/.test(k))?.[1]).match(/^(solid|flat|light|air)/i)?.[1] || 'solid').toLowerCase() }; };
/** The numbers of a script. The build hands them to a scene that asks for them, as spec.script:
 *  { unit (metres), places: { thing: { at, from, to, size, body, light, shade } }, beats: [{ seconds, caption, camera: rows for kit.track, words: a place for kit.captions or null, ink: the colour of the caption, frame: { thing: { x, y, light, shade } }, first: the same for the first frame, events: [[from, to, text]] }] } */
export function scriptData(source) {
  const s = readScript(source), out = { unit: metresOf(s.head?.units), places: {}, beats: [] };
  const mix = (a, b, k) => a.map((v, i) => r4(v + (b[i] - v) * k));
  s.beats.forEach((b, i) => { const end = b.seconds || 4, again = (b.fields.camera?.text || '').match(/^as (?:in )?beat (\d+)/i), rows = way(b).map((c, k) => [c.t ?? (k ? end : 0), c.at.map(r4), c.look.map(r4), c.angle]).sort((a, z) => a[0] - z[0]).filter((r, k, l) => !k || r[0] > l[k - 1][0] + 1e-6);
    let camera = rows; const past = rows.findIndex(r => r[0] > end + 1e-6);   // a table that runs on past its beat (the cut before it took time) stops at the beat, on its own way
    if (past > 0) { const p = rows[past - 1], q = rows[past], k = (end - p[0]) / (q[0] - p[0]); camera = [...rows.slice(0, past), ...(end - p[0] > 1e-6 ? [[end, mix(p[1], q[1], k), mix(p[2], q[2], k), r4(p[3] + (q[3] - p[3]) * k)]] : [])]; } else if (past === 0) camera = [[0, ...rows[0].slice(1)]];
    if (!camera.length) { const was = out.beats[again ? +again[1] - 1 : i - 1]?.camera.at(-1); camera = was ? [[0, ...was.slice(1)]] : []; }
    const F = frameRows(b), pick = first => Object.fromEntries(F.filter(r => r.first === first && r.x && r.y).map(r => [r.name, { x: r.x, y: r.y, ...(r.colours[0] ? { light: r.colours[0], shade: r.colours[1] || r.colours[0] } : {}) }]));
    const said = plain(b.fields['words and sound']?.text), m = captionPx(said), rest = m ? said.slice(said.indexOf(m)) : '', box = F.findLast(r => !r.first && /^caption\b(?! (?:strip|left|right))/i.test(r.name) && r.x && r.y), num = re => rest.match(re)?.slice(1).map(Number), px = m && +m.match(/(\d+(?:\.\d+)?)\s*px/)[1];
    const x = box?.x || num(/\bx\s*(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/), y = box?.y || num(/\by\s*(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/);
    out.beats.push({ seconds: end, caption: String(b.caption || '').replace(/^["“]|["”]$/g, ''), camera, words: px && x && y ? { x: Math.round(x[0] * 19.2), y: Math.round(y[0] * 10.8), size: px, maxWidth: Math.round((x[1] - x[0]) * 19.2) } : null, ink: box?.colours[0] || null, frame: pick(false), first: pick(true),
      events: (b.fields.seconds?.rows || []).map(r => { const t = span(r.cells[0]); return t ? [t[0], /^from\b/i.test(plain(r.cells[0])) ? end : t[1], plain(r.cells[1])] : null; }).filter(Boolean) }); });
  for (const [n, p] of places(s)) { const c = out.beats.map(b => b.frame[n] || b.first[n]).find(f => f?.light); out.places[n] = { at: [0, 1, 2].map(i => r4(i === 1 ? p.from[1] : (p.from[i] + p.to[i]) / 2)), from: p.from.map(r4), to: p.to.map(r4), size: p.size.map(r4), body: bodyIn(s, n).body, light: c?.light || '#b9b6b0', shade: c?.shade || '#5f5c58' }; }
  return out;
}
/** The first version of a scene: it runs, every number is the script's, and a grey box in the colour of the script stands for every thing that is not built yet. */
export function codeScript(id, source) {
  const s = readScript(source), D = scriptData(source), q = v => "'" + String(v).replace(/[\\']/g, '\\$&') + "'", line = (t, n = 200) => { const v = plain(t).replace(/\*\//g, '* /').replace(/`/g, "'"); return v.length > n ? v.slice(0, n - 1).replace(/\s+\S*$/, '') + ' …' : v; };
  const seconds = D.beats.map((b, i) => '      // beat ' + (i + 1) + ', ' + b.seconds + ' s' + (b.caption ? ': ' + line(b.caption, 90) : '') + b.events.map(e => '\n      //   ' + e[0] + '–' + e[1] + '  ' + line(e[2], 230)).join('')).join('\n'), cell = (row, k) => plain(Object.entries(row || {}).find(([h]) => k.test(h))?.[1]);
  const cams = D.beats.flatMap(b => b.camera); if (!cams.length || !Object.keys(D.places).length) { if (!D.beats.some(b => Object.keys(b.frame).length)) throw new Error('script/' + id + '.md has neither places in metres nor frames in percent. Run script.mjs check first.');
    return `// ${id}: the script, running. spec.script is script/${id}.md as numbers: the box of every thing in percent of the sheet, its colours, the place of the words. Change the script and the picture changes; type nothing off.
// Build: replace box after box by the real drawing (the list says with what). A number that has to change is changed in the script. Several sheets that lie in each other: one F.poster or F.shader per sheet with a slot (references/flat.md).
(ctx, spec) => {
  const { kit } = ctx, D = spec.script, S = kit.stage({ palette: 'studio' }), F = kit.flat(S), { clamp, smooth, lerp } = kit;

  // ${line(s.head.style, 300)}
${s.things.map(t => '  // ' + plain(t.thing || t.cells[0]) + ' | ' + line([cell(t, /^body/), cell(t, /^made/), cell(t, /number|size/)].filter(Boolean).join(' | '), 260)).join('\n')}

  // the box of a thing at the end of beat i (0 is the first beat), or in its first frame, in px of the sheet of 1920 x 1080
  const at = (i, n, first) => { const f = D.beats[i]?.[first ? 'first' : 'frame'][n]; return f && { x: f.x[0] * 19.2, y: f.y[0] * 10.8, w: (f.x[1] - f.x[0]) * 19.2, h: (f.y[1] - f.y[0]) * 10.8, light: f.light, shade: f.shade }; };
  const lines = [${[...new Set(D.beats.flatMap(b => Object.keys(b.frame)))].filter(n => bodyIn(s, n).body === 'light').map(q).join(', ')}];   // drawn as an outline: they lie round a thing and never cover it
  let beat = 0, now = 0;   // the beat that runs and its second
  F.poster(d => { const names = Object.keys(D.beats[beat].frame).filter(n => !/^caption/i.test(n)).sort((a, z) => at(beat, z).w * at(beat, z).h - at(beat, a).w * at(beat, a).h), go = smooth(clamp(now / 1.2)); d.field('white');
    for (const n of names) { const b = at(beat, n), a = at(beat, n, true) || at(beat - 1, n) || b; const X = lerp(a.x, b.x, go), Y = lerp(a.y, b.y, go), W = lerp(a.w, b.w, go), H = lerp(a.h, b.h, go); if (lines.includes(n)) for (const l of [[X, Y, W, 4], [X, Y + H - 4, W, 4], [X, Y, 4, H], [X + W - 4, Y, 4, H]]) d.rect(...l, b.light); else d.rect(X, Y, W, H, b.light || '#b9b6b0'); d.text(n, b.x + 10, b.y + Math.min(30, b.h * .8), { size: 22, c: b.shade === b.light ? 'ink' : b.shade || 'ink' }); }
    const w = D.beats[beat].words; if (w) d.text(spec.beats[beat].caption || '', w.x, w.y + w.size * .8, { size: w.size, c: D.beats[beat].ink || 'ink' }); });
  const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0), captions: false }), cues = kit.cues();
  kit.hero(S, () => at(beat, ${q(Object.keys(D.beats[0].frame).find(n => stem(n) === stem(plain(s.things[0]?.thing || s.things[0]?.cells[0]))) ?? Object.keys(D.beats[0].frame)[0])}) || { x: 480, y: 270, w: 960, h: 540 });

  return {
    enter() { cues.reset(); },
    update(s) {
      beat = Math.min(s.beat, D.beats.length - 1); now = clamp(s.p[beat] ?? 0) * D.beats[beat].seconds;
${seconds}
      flight.update(s); kit.tick(S, s, 0);
      cues.update(s, []);
    },
    render(target, s) { kit.finish(S, target, s); },
  };
}
`; }
  const P = Object.entries(D.places), far = Math.max(...cams.flatMap(c => P.flatMap(([, p]) => [p.from, p.to].map(v => Math.hypot(...sub(v, c[1])) + Math.hypot(...p.size))))), near = Math.min(...cams.map(c => Math.hypot(...sub(c[1], c[2])))), area = f => (f.x[1] - f.x[0]) * (f.y[1] - f.y[0]), back = Object.entries(D.beats[0].frame).filter(([n, f]) => f.light && !/^caption/i.test(n)).sort((a, z) => /\b(sky|air|haze|fog|dark)\b/i.test(z[0]) - /\b(sky|air|haze|fog|dark)\b/i.test(a[0]) || area(z[1]) - area(a[1]))[0]?.[1];
  const made = n => { const { row } = bodyIn(s, n), c = k => plain(Object.entries(row || {}).find(([h]) => k.test(h))?.[1]); return row ? line([c(/^made/), c(/number|size/)].filter(Boolean).join(' | '), 260) : 'not in the table of things'; }, loose = s.things.map(t => plain(t.thing || t.cells[0])).filter(n => !P.some(([p]) => stem(p) === stem(n)));
  return `// ${id}: the script, running. spec.script is script/${id}.md as numbers: places, sizes, colours, the way of the lens, the place of the words. Change the script and the picture changes; type nothing off.
// Build: replace box after box by the real thing (its line says with what) and keep the name, script.mjs compare finds it by that. A number that has to change is changed in the script.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, D = spec.script, at = n => D.places[n];

  // ${line(s.head.style, 300)}
  const S = kit.stage({ palette: { base: 'day', bg: ${q(back?.shade || '#8d9299')} }, fov: ${cams[0][3]}, near: ${r4(Math.max(near * .01, .001))}, far: ${Math.ceil(far * 1.3)}, fog: 0 });

  // a box as large as the plan has it, standing where the plan has it. A field of many, or a thing that moves over a distance, is a frame of lines
  const box = n => { const p = at(n), wide = [0, 1, 2].map(i => Math.max(p.size[i] + p.to[i] - p.from[i], .002)), many = p.from.some((v, i) => p.to[i] - v > p.size[i]), g = new THREE.BoxGeometry(...wide).translate(0, wide[1] / 2, 0);
    const m = many ? new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: p.light })) : new THREE.Mesh(g, kit.material(S, { tint: p.light })); m.position.set(...p.at); S.world.add(m); return kit.name(n, m); };
  const T = {
${P.map(([n]) => '    ' + q(n) + ': box(' + q(n) + '),   // ' + D.places[n].body + ' | ' + made(n)).join('\n')}
  };${loose.length ? '\n' + loose.map(n => '  // no box, it has no place in the plan: ' + n + ' | ' + bodyIn(s, n).body + ' | ' + made(n)).join('\n') : ''}

  const cam = kit.track(S, spec.beats, D.beats.map(b => b.camera)), captions = kit.captions(S, spec.beats.map((b, i) => ({ ...b, ink: D.beats[i].ink })), { places: D.beats.map(b => b.words) }), cues = kit.cues();
  kit.hero(S, T[${q(P.find(([n]) => stem(n) === stem(plain(s.things[0]?.thing || s.things[0]?.cells[0])))?.[0] ?? P[0][0])}]);

  return {
    enter() { cues.reset(); },
    update(s) {
      const now = i => clamp(s.p[i] ?? 0) * D.beats[i].seconds, go = (i, a, b) => smooth(clamp((now(i) - a) / (b - a)));   // seconds of a beat; go(0, 1.2, 3) runs from 0 to 1 between second 1.2 and 3 of beat 1
${seconds}
      cam.pose(s); captions.update(s);
      cues.update(s, []);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
`;
}

// ---- texts for the people who work with a script
/** The question for somebody who sees only the finished pictures: every point of "Counts as a fault", yes or no. */
export const faultsPrompt = (id, source) => `Look at the pictures of the scene "${id}". You do not know how it was built and what was planned. Open every picture at full size and go through the points below one by one. A point is a fault if it is so, even a little. Do not be kind, and do not guess: what the pictures do not show is "cannot tell".

${faultsOf(readScript(source)).map((q, i) => (i + 1) + '. ' + q.text).join('\n')}

Answer with one table and nothing else:

| Point | yes / no / cannot tell | Picture | Where (x, y in percent from the left and the top) | What exactly is to be seen |
|---|---|---|---|---|
`;
const READING = 'How to read it: x, y, z in the plan is the middle of the foot of a thing, its lowest point, so half its height lies above it. x and y in the frame tables are percent of the picture (16:9) from the left and from the top; "joint, first" is the first frame of the beat, everything else the last one. A box is the visible part of a thing, whatever hides it. The angle of the lens runs from the lower to the upper edge. A name in `code` is a part of the kit, you can take it as given.';
export const gapsPrompt = (id, source) => `You are going to build this scene for a presentation in 3D. You know nothing but the script below: no pictures, no other files, and nobody answers questions.

${READING}

Go through it beat by beat and second by second, as if you had to place, model, light and move everything now. List everything you would have to guess and every place where the script contradicts itself. Do the sums: does the thing fit into its box with this camera, do the seconds fit into the beat, do the numbers of the plan and of the table agree?

Answer with one table and nothing else:

| Beat | What is missing or contradictory | What I would guess | Effect on the picture |
|---|---|---|---|

Effect is one of: large (somebody in the last row sees the difference at once), medium (seen at a second look), small (hardly seen). Largest first. Do not praise, do not propose other ideas for the scene.

---

${source}`;
export const RULES = ['Build what the script says. If something is missing or contradicts itself, stop and ask the author instead of guessing; note it in script/<scene>.gaps.md.', 'Call every thing by its name from the script: kit.name("boat", mesh). Then script.mjs compare can measure whether it stands where it was planned.', 'Solid things are solid: from the 3D library (models.mjs) or from the kit. No own models, no drawings instead of bodies.', 'Everything that a later beat needs stands in the picture, or just outside of it, from the first second. Nothing is switched off: a thing goes by camera, by action, by light or by the cut.', 'Work in five passes (references/passes.md): light and colour on grey bodies, the three largest areas, density, life, taking away. Render and look after each one, beside a target. The section Life says who is here and what moves in front, in the middle and at the back.', 'First the ground, the horizon and the light, then the hero, then everything else from near to far. Look at the picture after each of these steps: film.mjs deck.html look/ <scene> --at 1:0,2:1.4 renders single moments (beat:second).', 'After building: film.mjs for the whole scene, then script.mjs compare. Correct the largest difference first.', 'Before you hand over, open one frame of every beat at full size and answer the points of "Counts as a fault" one by one. Each yes is repaired or written into the hand-over with its reason. After you somebody who knows only the pictures answers the same points (script.mjs faults).'];
export const briefOf = (id, source, scene) => ['# Build the scene ' + id, '', 'What you get: this page, the folder of the skill, the topic file. What you hand over: scenes/' + (scene?.module?.replace(/^.*\//, '') || id + '.js') + ', a film of the scene, the output of script.mjs compare, and the list of what you had to guess.', '', ...RULES.map((r, i) => (i + 1) + '. ' + r), '', READING, '', 'Read references/script.md for the units of the tables and references/custom-scenes.md for the kit. Start with script.mjs code topic.json '+id+': it writes a scene that runs, with the camera, the places, sizes, colours and words of this script in it as spec.script and a grey box for every thing. Replace box after box, keep the names, and never type a number off.', '', '---', '', source].join('\n');
/** An empty script for a scene of the topic: what the storyboard knows is filled in, everything else is TODO. */
export function newScript(id, scene, board = {}, next = null) {
  const todo = what => 'TODO: ' + what, b0 = scene.beats, own = (b, i) => { const say = [b.figure?.value ?? b.figure, b.unit, b.caption].filter(v => typeof v === 'string' || typeof v === 'number').join(' '), plan = board.beats?.[i] || {};
    return ['## Beat ' + (i + 1) + ' · ' + (b.seconds || 5) + ' s · "' + (say || '') + '"', '', ...FIELDS.flatMap(([name, what]) => ['### ' + name, ...(name === 'First and last frame' ? ['| Thing | x | y | Colour | Note |', '|---|---|---|---|---|', '| ' + (board.hero?.what || (typeof board.hero === "string" && board.hero) || '') + ' |  |  |  | ' + (plan.frame || '') + ' |'] : name === 'Camera' ? ['| s | Lens at | Looks at | Angle |', '|---|---|---|---|', '| 0 |  |  |  |', '| ' + (b.seconds || 5) + ' |  |  |  |', plan.view ? 'Storyboard: ' + plan.view : ''] : name === 'Seconds' ? ['| s | What happens |', '|---|---|', '| 0 |  |', '|  | Event: ' + (plan.change || '') + ' |'] : name === 'Hand-over' && i === b0.length - 1 && next ? [todo('what does ' + next + ' take over?') + (board.link ? ' Storyboard: ' + board.link : '')] : [todo(what)]), ''])]; };
  return ['# ' + id, '', '**Claim:** ' + (board.claim || todo('one sentence')), '**Style:** ' + (board.medium || todo('how does it look: painted, photographed, printed? Shapes, softness, colours')), '**Place:** ' + (board.world || todo('where are we, what time, what weather')), '**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens.', '', '## Plan', '', '| Thing | x, y, z | Size | Note |', '|---|---|---|---|', '| ' + (board.hero?.what || (typeof board.hero === "string" && board.hero) || '') + ' |  |  |  |', '', '## Things', '', '| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |', '|---|---|---|---|---|---|', '| ' + (board.hero?.what || (typeof board.hero === "string" && board.hero) || '') + ' | solid |  |  |  |  |', '', '## Life', '', '**Here:** ' + todo('who is here and what do they do right now, or what did they leave behind that still works?'), '', '| Layer | Who or what | What it does, how fast | Beats |', '|---|---|---|---|', '| front |  |  | all |', '| middle |  |  | all |', '| back |  |  | all |', '', '## Counts as a fault', '', '- ' + todo('three to five points that somebody who sees only the picture can answer with yes or no: beat, thing, what one sees when it has gone wrong'), '', ...b0.flatMap(own)].join('\n') + '\n';
}
/** Open gaps from script/<scene>.gaps.md: rows with a large or medium effect and nothing in "Closed by". */
export const openGaps = text => tableOf(String(text || '').split('\n')).filter(r => { const c = Object.entries(r), e = c.find(([k]) => /^effect/.test(k))?.[1], done = c.find(([k]) => /^closed/.test(k))?.[1]; return /^\W*(large|medium)/i.test(plain(e)) && !plain(done); }).map(r => plain(r.cells[1] || r.cells[0]));

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const [cmd, file, ...rest] = process.argv.slice(2), usage = 'Usage: node script.mjs new|check|fill|draw|code topic.json [scene] · gaps|faults|brief topic.json scene · compare topic.json deck.html [scene] · draft xray/<scene>.json';
  const browser = async f => { const b = await chromium.launch(); try { return await f(b); } finally { await b.close(); } };
  try {
    if (!file || !existsSync(file)) throw new Error(usage);
    if (cmd === 'draft') { const id = file.replace(/^.*[\\/]|\.json$/g, ''); console.log(draftScript(id, JSON.parse(await readFile(file, 'utf8')))); }
    else if (cmd === 'draw' && /\.md$/.test(file)) { const id = file.replace(/^.*[\\/]|\.md$/g, ''), out = rest[0] || file.replace(/\.md$/, '.png'), html = drawScript(id, await readFile(file, 'utf8')); await browser(async b => { const p = await b.newPage({ viewport: { width: 1314, height: 800 } }); await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); }); console.log(out); }
    else if (cmd === 'check' && /\.md$/.test(file)) { const id = file.replace(/^.*[\\/]|\.md$/g, ''), r = checkScript(id, await readFile(file, 'utf8'), { flat: rest.includes('--flat'), last: true }); for (const e of r.errors) console.log('✗ ' + e); for (const w of r.warnings) console.log('· ' + w); console.log(r.errors.length + ' errors, ' + r.warnings.length + ' warnings'); if (r.errors.length) process.exitCode = 1; }
    else { const topic = JSON.parse(await readFile(file, 'utf8')), dir = join(dirname(resolve(file)), 'script'), at = id => join(dir, id + '.md'), read = id => existsSync(at(id)) ? readFileSync(at(id), 'utf8') : null, own = topic.sequence.filter(id => topic.scenes[id]?.module), deck = cmd === 'compare' ? rest.shift() : null, ids = rest.some(r => !r.startsWith('--')) ? rest.filter(r => !r.startsWith('--')) : own, wrong = ids.filter(id => !topic.scenes[id]);
      if (wrong.length) throw new Error('No scene ' + wrong.join(', ') + '. The topic has: ' + topic.sequence.join(', '));
      const need = id => { const t = read(id); if (!t) throw new Error('script/' + id + '.md is missing. Start it with: node script.mjs new ' + file + ' ' + id); return t; };
      if (cmd === 'new') { await mkdir(dir, { recursive: true }); for (const id of ids) { if (read(id)) { console.log('script/' + id + '.md exists, left as it is'); continue; } const next = topic.sequence[topic.sequence.indexOf(id) + 1]; await writeFile(at(id), newScript(id, topic.scenes[id], topic.board?.[id], next)); console.log('script/' + id + '.md'); } }
      else if (cmd === 'check') { const r = checkScripts({ ...topic, sequence: rest.length ? topic.sequence.filter(id => ids.includes(id)) : topic.sequence }, read); for (const e of r.errors) console.log('✗ ' + e); for (const w of r.warnings) console.log('· ' + w); console.log(r.errors.length + ' errors, ' + r.warnings.length + ' warnings in ' + ids.length + ' scenes'); if (r.errors.length) process.exitCode = 1; }
      else if (cmd === 'fill') for (const id of ids) { const r = fillFrames(need(id), { all: rest.includes('--all') }); if (r.filled) await writeFile(at(id), r.text); console.log('script/' + id + '.md: ' + r.filled + ' rows filled'); for (const n of r.notes) console.log('· ' + n); }
      else if (cmd === 'draw') await browser(async b => { const p = await b.newPage({ viewport: { width: 1314, height: 800 } }); for (const id of ids) { await p.setContent(drawScript(id, need(id))); await p.screenshot({ path: join(dir, id + '.png'), fullPage: true }); console.log('script/' + id + '.png'); } });
      else if (cmd === 'code') for (const id of ids) { const f = resolve(dirname(resolve(file)), topic.scenes[id].module); if (existsSync(f) && !rest.includes(id)) { console.log(topic.scenes[id].module + ' exists, left as it is'); continue; } if (existsSync(f)) throw new Error(topic.scenes[id].module + ' exists. Move it away first.'); const text = codeScript(id, need(id)); await mkdir(dirname(f), { recursive: true }); await writeFile(f, text); console.log(topic.scenes[id].module); }
      else if (cmd === 'gaps') for (const id of ids.slice(0, 1)) console.log(gapsPrompt(id, need(id)));
      else if (cmd === 'faults') for (const id of ids.slice(0, 1)) console.log(faultsPrompt(id, need(id)));
      else if (cmd === 'brief') for (const id of ids.slice(0, 1)) console.log(briefOf(id, need(id), topic.scenes[id]));
      else if (cmd === 'compare') { if (!deck || !existsSync(deck)) throw new Error(usage); const { xray } = await import('./xray.mjs'), out = join(dirname(resolve(deck)), 'xray'), m = await xray({ deck, out, only: ids, at: [0, 1] }); for (const id of ids) { const l = compareScript(id, need(id), m[id]); console.log('## ' + id + ': ' + (l.length ? l.length + ' differences, largest first' : 'stands as planned')); for (const x of l) console.log('- ' + x); } }
      else throw new Error(usage); }
  } catch (e) { console.error('Cinema Deck: ' + e.message); process.exitCode = 1; }
}
