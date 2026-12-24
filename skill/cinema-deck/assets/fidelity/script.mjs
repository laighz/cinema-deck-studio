// The script of a scene: what stands in the picture, where, how large, why, and what happens to it second by second. Written before the scene is built, one file per scene:
// script/<scene>.md beside the topic JSON. The format with a complete example is in references/script.md. The build stops when a script is missing or leaves a gap.
//
//   node script.mjs new topic.json [scene]            an empty script for every scene that has none, filled with what the storyboard knows
//   node script.mjs check topic.json [scene]          what is missing, what vanishes, what is planned flat, which numbers contradict each other
//   node script.mjs draw topic.json [scene]           script/<scene>.png: first and last frame of every beat and the ground from above, drawn from the numbers. Look at it before you build
//   node script.mjs gaps topic.json scene             the question for somebody who knows nothing but the script: what would you have to guess?
//   node script.mjs brief topic.json scene            everything the builder of this scene needs, on one page
//   node script.mjs compare topic.json deck.html [scene]   where the built scene differs from its script (measured with xray.mjs)
//   node script.mjs draft xray/<scene>.json > <scene>.md   a scene that exists as a first script: everything that can be measured is filled in, names and reasons are missing
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// the fields of a beat: [heading, what it has to say, words at least]
export const FIELDS = [
  ['Says', 'what is said here and why the picture shows exactly this', 8], ['First and last frame', 'a table Thing | x | y | Colour | Note with every thing that matters, in percent of the picture, and where the eye goes', 6],
  ['Depth', 'a table Layer | From the lens | y in the picture | What stands there: front, middle, back, horizon', 20], ['Ground', 'what grows or lies on it at the feet of the lens, how it goes over into the distance, what hides its edge', 10],
  ['Camera', 'a table s | Lens at | Looks at | Angle with the start and the end of the beat, how it gets there, what is sharp', 8], ['Light and air', 'source, direction, colours as #hex, shadows, haze', 15], ['Seconds', 'a table s | What happens, the one event of the beat marked with "Event:"', 10],
  ['Things', 'one line per thing: stays, enters, moves, changes or leaves', 3], ['Words and sound', 'the words, their place, the calm ground behind them, the sounds', 8], ['Not like this', 'the obvious cheap solution that is forbidden', 6], ['Hand-over', 'what the next beat or the next scene takes over', 2]];
const AGAIN = new Set(['depth', 'ground', 'camera', 'light and air']);   // these may say "As beat 1"
const HEAD = [['claim', 6], ['style', 6], ['place', 8], ['units', 4]];
const VERBS = { stay: 'stays', stays: 'stays', enter: 'enters', enters: 'enters', move: 'moves', moves: 'moves', change: 'changes', changes: 'changes', leave: 'leaves', leaves: 'leaves' };
// Things with a body. Drawn flat they look cheap, whatever the paper they are printed on.
const BODIED = /\b(buildings?|houses?|huts?|barns?|churches|church|towers?|bridges?|piers?|dams?|pylons?|chains?|links?|joints?|eye ?bars?|anchors?|ships?|boats?|ferr(?:y|ies)|cars?|lorr(?:y|ies)|trucks?|vans?|pickups?|sedans?|bus(?:es)?|trains?|planes?|aircraft|helicopters?|bicycles?|bikes?|wheels?|engines?|machines?|robots?|tools?|hammers?|wrench(?:es)?|screws?|bolts?|nuts?|beams?|girders?|pipes?|valves?|pumps?|tanks?|barrels?|buckets?|bottles?|glass(?:es)?|cups?|mugs?|pots?|bowls?|box(?:es)?|crates?|chests?|tables?|desks?|chairs?|benche?s?|beds?|lamps?|lanterns?|torch(?:es)?|clocks?|phones?|computers?|laptops?|servers?|people|persons?|m[ae]n|wom[ae]n|child(?:ren)?|figures?|workers?|hands?|heads?|bod(?:y|ies)|animals?|dogs?|cats?|horses?|cows?|birds?|fish(?:es)?|trees?|crowns?|bush(?:es)?|plants?|stones?|rocks?|boulders?|mountains?|hills?|islands?|statues?|stairs?|ladders?|keys?|locks?|coins?|balls?|bags?|shoes?|hats?|kettles?|fridges?|heat pumps?)\b/i;
const REALLY_FLAT = /\b(photo(?:graph)?s?|maps?|shadows?|reflections?|signs?|stamps?|newspapers?|tickets?|pages?|charts?|diagrams?|x-?rays?|satellite|silhouettes?|labels?|captions?|numbers?|words?|letters?|lines?)\b/i;
const VAGUE = /\b(some|somehow|several|various|a few|many|nice|beautiful|atmospheric|cinematic|dramatic|stunning|impressive|realistic|appropriate|suitable|fitting|etc|and so on|as needed|if needed|maybe|perhaps|probably|or similar|something like|somewhere|roughly in|t\.?b\.?d\.?|todo)\b/i;
const NUMBER = /\d/, LENGTH = /\d\s*(?:to\s*\d+(?:\.\d+)?\s*)?(?:m|cm|mm|km|metres?|meters?|units?)\b/i, SIDE = /\b(left|right|behind|above|below|front|over|overhead|back|side|from|through)\b/i;

const plain = s => String(s ?? '').replace(/\*\*|__|`/g, '').trim(), key = s => plain(s).toLowerCase().replace(/[^a-z0-9äöüß%]+/g, ' ').trim(), count = s => (plain(s).match(/[\p{L}\d#]+/gu) || []).length;
const stem = s => key(s).split(' ').map(w => w.replace(/(?<=\w{2})ies$/, 'y').replace(/(?<=[xz]|[sc]h|ss)es$|(?<=\w{2}[^s])s$/, '')).join(' ');
function tableOf(lines) { const rows = lines.filter(l => /^\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); if (rows.length < 2) return []; const head = rows[0].map(key); return rows.slice(rows[1].every(c => /^:?-{2,}:?$/.test(c)) ? 2 : 1).map(r => Object.assign(Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])), { cells: r })); }

/** A script as data: { id, head, plan, things, beats: [{ n, seconds, caption, fields: { says: { text, rows }, … } }] } */
export function readScript(source) {
  const out = { id: '', head: {}, plan: [], things: [], beats: [] }; let beat = null, put = null, buf = [];
  const close = () => { if (put) put(buf.join('\n').trim(), buf); put = null; buf = []; };
  for (const line of String(source).replace(/<!--[\s\S]*?-->/g, '').split('\n')) { let m;
    if ((m = line.match(/^# (.+)$/))) { close(); out.id = plain(m[1]); }
    else if ((m = line.match(/^## Beat (\d+)\s*·\s*(\d+(?:[.,]\d+)?)\s*s\s*(?:·\s*(.*))?$/i))) { close(); out.beats.push(beat = { n: +m[1], seconds: parseFloat(m[2].replace(',', '.')), caption: plain(m[3]), fields: {} }); }
    else if ((m = line.match(/^## (.+)$/))) { close(); beat = null; const k = key(m[1]); put = (t, l) => { if (k === 'plan') out.plan = tableOf(l); else if (k === 'things') out.things = tableOf(l); else out.head[k] ??= t; }; }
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
    const said = plain(m[2]), verb = VERBS[(said.match(/^(?:both |all |each )?(\w+)/i) || [])[1]?.toLowerCase()] || null, cause = s => { const c = s.match(/\bby (?:the )?(camera|actions?|light|cut)\b/i); if (c) return c[1].toLowerCase(); const t = s.match(/\bby (?:the )?([\w ]{3,40})/i); if (!t) return null; const w = stem(t[1]).split(' '); return [...alias.keys()].find(a => a.split(' ').some(x => x.length > 3 && w.slice(0, 3).includes(x))) ? 'action' : null; };
    const later = verb === 'leaves' ? '' : said.slice((said.match(/^\w+/) || [''])[0].length), goes = later.match(/\bleaves?\b[^.;]*/i);
    out.push({ names, unknown, verb, how: cause(said), gone: verb === 'leaves' || !!goes, goneHow: verb === 'leaves' ? cause(said) : goes ? cause(goes[0]) : null, text: said }); }
  return out;
}

// ---- numbers: the plan and the camera are read by the machine. x to the right, y up, z towards the lens, in metres. A place is the middle of the foot of a thing
const span = s => { const m = plain(s).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g)?.map(Number); return !m ? null : /\d\s*(?:to|\.\.|–)\s*-?\d/.test(plain(s)) && m.length > 1 ? [m[0], m[1]] : [m[0], m[0]]; };
const point = s => { const p = plain(s).replace(/^[^\d-]*/, '').split(/,\s*/).slice(0, 3).map(span); return p.length === 3 && p.every(Boolean) ? p : null; }, one = s => point(s)?.map(v => (v[0] + v[1]) / 2) ?? null;
const sizes = s => { const m = plain(s).match(/\d+(?:\.\d+)?(?:\s*[×x]\s*\d+(?:\.\d+)?)*/); if (!m) return null; const v = m[0].split(/[×x]/).map(Number), cm = /\bcm\b/.test(s) ? .01 : 1; return (v.length > 2 ? v.slice(0, 3) : v.length === 2 ? [v[0], v[1], Math.min(...v)] : [v[0], v[0], v[0]]).map(x => x * cm); };
/** The plan as places: Map name → { from: [x, y, z], to: [x, y, z], size: [w, h, d], field } */
export function places(s) { const out = new Map(); for (const r of s.plan) { const p = point(r.cells[1]); if (!p || /^lens\b/i.test(plain(r.cells[0]))) continue; out.set(plain(r.cells[0]), { from: p.map(v => Math.min(...v)), to: p.map(v => Math.max(...v)), size: sizes(r.cells[2]) || [1, 1, 1], field: p.some(v => Math.abs(v[1] - v[0]) > 1e-6), note: plain(r.cells[3]) }); } return out; }
/** The way of the lens in a beat: [{ t, at, look, angle }] */
export const way = b => (b.fields.camera?.rows || []).map(r => ({ t: span(r.cells[0])?.[0], at: one(r.cells[1]), look: one(r.cells[2]), angle: parseFloat(plain(r.cells[3])) })).filter(c => c.at && c.look && c.angle > 0);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** Where a point of the scene stands in the picture: [x %, y %, distance]. angle: from the lower to the upper edge of the picture */
export function project(p, { at, look, angle }) { const f = unit(sub(look, at)), r = unit(cross(f, Math.abs(f[1]) > .999 ? [0, 0, -1] : [0, 1, 0])), u = cross(r, f), d = sub(p, at), z = dot(d, f), k = Math.max(.05, z) * Math.tan(angle * Math.PI / 360); return [50 + 50 * dot(d, r) / k / (16 / 9), 50 - 50 * dot(d, u) / k, z]; }
/** The box of a thing in the picture: { x: [from, to], y: [from, to], far, out } cut off at the edges */
export function boxOf({ from, to, size: [w, h, d] }, cam) { const c = []; for (const x of [from[0] - w / 2, to[0] + w / 2]) for (const y of [from[1], to[1] + h]) for (const z of [from[2] - d / 2, to[2] + d / 2]) c.push(project([x, y, z], cam)); if (c.every(p => p[2] < .05)) return { out: true }; const v = c.filter(p => p[2] >= .05), cut = (k) => [Math.max(0, Math.min(...v.map(p => p[k]))), Math.min(100, Math.max(...v.map(p => p[k])))], x = cut(0), y = cut(1); return { x, y, far: v.reduce((s, p) => s + p[2], 0) / v.length, out: x[1] <= x[0] || y[1] <= y[0] }; }
/** The rows of a frame table: [{ name, first, x, y, colours, note }]. "boat, first" speaks of the first frame, everything else of the last */
export const frameRows = b => (b.fields['first and last frame']?.rows || []).map(r => { const n = plain(r.cells[0]); return { full: n, name: n.replace(/,\s*(first|last|at [\d.]+ s)$/i, '').trim(), first: /,\s*first$/i.test(n), x: range(r.x), y: range(r.y), colours: (r.cells.join(' ').match(/#[0-9a-f]{6}\b/gi) || []), note: plain(r.note) }; });

const range = s => { const m = plain(s).match(/-?\d+(?:\.\d+)?/g); if (!m) return null; const a = m.map(Number); return /\d\s*(?:–|-|to)\s*-?\d/.test(plain(s)) && a.length > 1 ? [a[0], Math.abs(a[1]) < a[0] && a[1] < 0 ? -a[1] : a[1]] : [a[0], a[0]]; };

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
    if (/^flat\b/i.test(body) && BODIED.test(n) && !REALLY_FLAT.test(n) && !/silhouette|under 1 ?%/i.test(body)) bad(w, 'has a body and is planned flat. Only what is flat in reality may be flat: paper, a map, a poster, type, a chart, a photo. A drawn ' + n.match(BODIED)[0].toLowerCase() + ' looks cheap. Take it from the 3D library or let the kit make it, and vary the light, the place or the scale instead.');
    if (/^solid\b/i.test(body) && flat) bad(w, 'has a body, but the storyboard renders this scene flat (render.how). Give the scene depth, or show only things that are flat in reality.');
    if (count(made) < 2) bad(w, 'Made with: name the technique, a function of the kit or a model of the 3D library.'); if (count(why) < 6) bad(w, 'Why is it there, what fails without it, what does it work with? A thing without a reason goes out.'); if (!NUMBER.test(size) && !/^(light|air)/i.test(body)) bad(w, 'Number and size: how many, how large?'); }
  // the beats
  const beats = s.beats; if (!beats.length) bad('', 'no beat. Every beat starts with "## Beat 1 · 5 s · \\"caption\\"".');
  if (deck && beats.length !== deck.beats.length) bad('', beats.length + ' beats in the script, ' + deck.beats.length + ' in the deck.');
  let there = new Map(), used = new Set();
  beats.forEach((b, i) => { const w = 'beat ' + b.n, f = b.fields, own = k => f[k]?.text || ''; if (b.n !== i + 1) bad(w, 'is number ' + (i + 1) + ' in the file.');
    const again = k => { const m = own(k).match(/^as (?:in )?beat (\d+)/i); return m && AGAIN.has(k) && i > 0 && +m[1] <= i ? +m[1] : 0; };
    for (const [name, what, n] of FIELDS) { const k = key(name).replace('hand over', 'hand-over'), t = own(k); if (!t || /^todo\b/i.test(t)) bad(w, '"### ' + name + '" is missing: ' + what + '.'); else if (/^as (?:in )?beat \d+/i.test(t) && !again(k)) bad(w, name + ': "' + t.slice(0, 40) + '" is only allowed for ' + [...AGAIN].join(', ') + ', and only for an earlier beat.'); else if (!again(k) && count(t) < n) bad(w, name + ': only ' + count(t) + ' words. It has to say ' + what + '.');
      const v = k !== 'not like this' && k !== 'says' && plain(t).replace(/"[^"]*"/g, '').match(VAGUE); if (v) odd(w, name + ': "' + v[0] + '" leaves the builder to guess. How many, how large, which?'); }
    // frames: numbers for the hero
    const rows = f['first and last frame']?.rows || []; if (own('first and last frame') && !rows.length) bad(w, 'First and last frame: needs a table Thing | x | y | Note in percent of the picture.'); for (const r of rows) for (const c of ['x', 'y']) { const v = range(r[c]); if (!v) bad(w, 'First and last frame, "' + plain(r.cells[0]) + '": ' + c + ' needs a number or a range in percent.'); else if (v.some(q => q < -60 || q > 160)) bad(w, 'First and last frame, "' + plain(r.cells[0]) + '": ' + c + ' ' + plain(r[c]) + ' is not percent of the picture.'); }
    const hero = all[0]; if (rows.length && hero && !rows.some(r => stem(r.cells[0]).includes(stem(hero).split(' ').at(-1)))) bad(w, 'First and last frame: the hero ("' + hero + '", the first row of the things) is not in it.');
    if (rows.length && frameRows(b).filter(r => r.colours.length).length < Math.min(3, rows.length)) bad(w, 'First and last frame: colours for at least three things, #light side #dark side, the way they look in the picture. "White" becomes brown in the wrong light.');
    // depth, camera, light
    if (!flat && own('depth') && !again('depth')) { const d = f.depth.rows; if (d.length < 3) bad(w, 'Depth: ' + d.length + ' layers. A picture has a front, a middle and a back, and outdoors a horizon. Each one gets a row with its distance and what stands there.'); else if (d.filter(r => r.cells.some(c => LENGTH.test(c))).length < 2) bad(w, 'Depth: how far away are the layers? Write metres.'); }
    const cams = again('camera') ? way(beats[again('camera') - 1]) : way(b), seen = place => places(s).get(place);
    if (!flat && own('camera') && !again('camera') && cams.length < 2) bad(w, 'Camera: needs the table | s | Lens at | Looks at | Angle | with at least two rows, start and end, as "x, y, z" in metres and the angle from the lower to the upper edge in degrees.');
    if (!flat && cams.length && i) { const p = beats[i - 1].fields.camera?.text.match(/^as (?:in )?beat (\d+)/i), was = way(p ? beats[+p[1] - 1] : beats[i - 1]).at(-1); if (was && !again('camera')) { const reach = Math.hypot(...sub(was.look, was.at)) || 1; if (Math.hypot(...sub(was.at, cams[0].at)) > reach * .06 || Math.abs(was.angle - cams[0].angle) > 2) bad(w, 'Camera: starts at ' + cams[0].at.join(', ') + ' with ' + cams[0].angle + '°, the beat before ends at ' + was.at.join(', ') + ' with ' + was.angle + '°. The lens does not jump inside a scene.'); } }
    if (own('light and air') && !again('light and air')) { if ((own('light and air').match(/#[0-9a-f]{6}\b/gi) || []).length < 2) bad(w, 'Light and air: at least two colours as #hex, the lightest and the darkest place of the picture.'); if (!SIDE.test(own('light and air'))) bad(w, 'Light and air: from which side does the light come, where do the shadows fall?'); }
    // do the plan, the lens and the picture fit together? Only for things that rest in this beat
    if (!flat && cams.length) { const rest = new Set(readStates(own('things'), s.things).filter(l => l.verb === 'stays').flatMap(l => l.names)); for (const q of frameRows(b)) { const p = seen(q.name); if (!p || p.field || !q.x || !q.y || !rest.has(q.name)) continue; const m = boxOf(p, q.first ? cams[0] : cams.at(-1)); if (m.out) { bad(w, 'First and last frame, "' + q.full + '": by the plan and the camera it is not in the picture at all.'); continue; }
      const mid = v => (v[0] + v[1]) / 2, len = v => Math.max(2, v[1] - v[0]), off = Math.max(Math.abs(mid(m.x) - mid(q.x)), Math.abs(mid(m.y) - mid(q.y))), ratio = Math.max(len(m.y) / len(q.y), len(q.y) / len(m.y)); if (off > 12 || ratio > 1.9) bad(w, 'First and last frame, "' + q.full + '" stands at x ' + q.x.join('–') + ', y ' + q.y.join('–') + '. By the plan and the camera it would be x ' + m.x.map(Math.round).join('–') + ', y ' + m.y.map(Math.round).join('–') + '. One of them is wrong.'); } }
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
    if (deck?.beats[i]) { const d = deck.beats[i], say = [d.figure?.value ?? d.figure, d.unit, d.caption].filter(v => typeof v === 'string' || typeof v === 'number').join(' '); if (say && b.caption && !key(b.caption).includes(key(d.caption || say).slice(0, 24))) odd(w, 'the heading says ' + b.caption.slice(0, 60) + ', the deck says "' + say.slice(0, 60) + '".'); if (d.seconds && Math.abs(d.seconds - b.seconds) > .6) odd(w, b.seconds + ' s in the script, ' + d.seconds + ' s in the deck.'); }
    if (own('words and sound') && b.caption && !/\bx\s*\d|\by\s*\d|percent|%/i.test(own('words and sound'))) odd(w, 'Words and sound: where do the words stand (x, y)?'); });
  for (const n of all) if (beats.length && !used.has(n)) bad('Things, "' + n + '"', 'stands in the table and in no beat.');
  // the cut: what the next scene takes over stands in its first beat
  if (beats.length && next && !last) { const hand = plain(beats.at(-1).fields['hand-over']?.text), n = readScript(next), first = n.beats[0], start = first ? readStates(first.fields.things?.text || '', n.things).flatMap(l => l.names) : [], words = new Set(stem(hand).split(' '));
    if (hand && start.length && !start.some(t => stem(t).split(' ').some(x => x.length > 2 && words.has(x)))) bad('beat ' + beats.at(-1).n, 'Hand-over: "' + hand.slice(0, 70) + '". None of it stands in the first beat of ' + n.id + ' (there: ' + start.slice(0, 8).join(', ') + '). Name the thing, the light or the line that both scenes have, with the same word.'); }
  return { errors, warnings, script: s };
}

/** All scripts of a deck. read(id) gives the text of script/<id>.md or null. */
export function checkScripts(content, read) {
  const errors = [], warnings = [], ids = content.sequence.filter(id => content.scenes[id]?.module), texts = new Map(ids.map(id => [id, read(id)])), rich = [];
  for (const id of ids) { const t = texts.get(id); if (!t) { errors.push('script/' + id + '.md: missing. Write the script before the scene: what stands where, how large, why, and what happens to it (references/script.md, script.mjs new topic.json ' + id + ').'); continue; }
    const k = content.sequence.indexOf(id), after = content.sequence[k + 1], r = checkScript(id, t, { deck: content.scenes[id], flat: ['print', 'type'].includes(content.board?.[id]?.render?.how), next: after ? texts.get(after) : null, last: !after }); errors.push(...r.errors); warnings.push(...r.warnings); rich.push([id, r.script.things.length]); }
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
  let html = ''; let lastWay = null, colours = [];
  for (const b of s.beats) { const again = (b.fields.camera?.text || '').match(/^as (?:in )?beat (\d+)/i), w = again ? way(s.beats[+again[1] - 1] || b) : way(b), rows = frameRows(b), cams = w.length ? w : lastWay || []; lastWay = cams; for (const r of rows) if (r.colours[0]) tint.set(r.name, r.colours);
    const cap = (b.fields['words and sound']?.text || '').match(/x\s*(\d+)[^.]*?y\s*(\d+)(?:\s*(?:–|-|to)\s*(\d+))?/i), grid = (b.fields['light and air']?.text || '').match(/#[0-9a-f]{6}\b/gi); if (grid?.length > 1) colours = grid;
    for (const last of [false, true]) { const cam = cams[last ? cams.length - 1 : 0], mine = rows.filter(r => r.first === !last || (!last && !rows.some(q => q.first && q.name === r.name))), drawn = new Set(); let g = '';
      if (cam) { const h = project([cam.at[0] + (cam.look[0] - cam.at[0]) * 1e4, cam.at[1], cam.at[2] + (cam.look[2] - cam.at[2]) * 1e4], cam)[1]; g += `<rect width="${W}" height="${H}" fill="#5a6a7a"/><rect y="${Y(Math.max(0, h))}" width="${W}" height="${H}" fill="#3c4038"/><path d="M0 ${Y(h)}H${W}" stroke="#fff" stroke-opacity=".5"/>`;
        for (const [n, p, m] of [...P].map(([n, p]) => [n, p, boxOf(p, cam)]).filter(q => !q[2].out).sort((a, z) => z[2].far - a[2].far)) { g += rect(m, tint.get(n)?.[0] || '#9aa0a6', p.field ? .25 : .85, n); drawn.add(n); } } else g += `<rect width="${W}" height="${H}" fill="${/#[0-9a-f]{6}/i.test(colours[0]) ? colours[0] : '#444'}"/>`;
      for (const r of mine) if (r.x && r.y && !/^caption|^words/i.test(r.name)) g += rect({ x: r.x, y: r.y }, tint.get(r.name)?.[0] || '#ccc', drawn.has(r.name) || r.x[1] - r.x[0] > 95 ? 0 : .5, drawn.has(r.name) ? '' : r.full, true);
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
/** one: the scene measured with xray.mjs. Parts carry the names of the things (kit.name(S, 'boat', mesh)). Returns lines, worst first */
export function compareScript(id, source, one) {
  const s = readScript(source), out = [], say = (n, beat, what, bad) => out.push({ bad, text: 'beat ' + beat + ', ' + n + ': ' + what }), solid = new Set(s.things.filter(r => /^solid/i.test(plain(Object.entries(r).find(([k]) => /^body/.test(k))?.[1]))).map(r => plain(r.thing || r.cells[0])));
  s.beats.forEach((b, i) => { const look = one.beats[i]?.looks.at(-1); if (!look) return; const parts = look.views.flatMap(v => v.parts).filter(p => p.seen > 0 && p.box), named = n => parts.filter(p => p.name && stem(p.name) === stem(n)), any = parts.some(p => solid.has(p.name));
    for (const q of frameRows(b)) { if (q.first || !q.x || !q.y || /^caption|^words/i.test(q.name)) continue; const mine = named(q.name); let colours = mine.sort((a, z) => z.seen - a.seen)[0]?.colour;
      if (mine.length) { const x = [Math.min(...mine.map(p => p.box[0])), Math.max(...mine.map(p => p.box[2]))], y = [Math.min(...mine.map(p => p.box[1])), Math.max(...mine.map(p => p.box[3]))], mid = v => (v[0] + v[1]) / 2, len = v => Math.max(1.5, v[1] - v[0]), off = Math.max(Math.abs(mid(x) - mid(q.x)), Math.abs(mid(y) - mid(q.y))), big = len(y) / len(q.y), wide = len(x) / len(q.x);
        if (off > 8 || Math.max(big, 1 / big, wide, 1 / wide) > 1.4) say(q.name, b.n, 'planned x ' + q.x.join('–') + ', y ' + q.y.join('–') + ', stands at x ' + x.join('–') + ', y ' + y.join('–') + (Math.max(big, 1 / big) > 1.4 ? ', ' + r3(big) + ' times as high' : ''), off / 8 + Math.max(big, 1 / big)); }
      else if (solid.has(q.name) && any) say(q.name, b.n, 'planned at x ' + q.x.join('–') + ', y ' + q.y.join('–') + ', and no part of the scene with this name is to be seen there', 9);
      else if (look.fine) { const cells = look.fine.filter((_, k) => { const cx = (k % 32 + .5) / .32, cy = ((k / 32 | 0) + .5) / .18; return cx >= q.x[0] && cx <= q.x[1] && cy >= q.y[0] && cy <= q.y[1]; }).sort((a, z) => lab(z)[0] - lab(a)[0]); if (cells.length) colours = [cells[cells.length / 6 | 0], cells[Math.max(0, cells.length - 1 - (cells.length / 6 | 0))]]; }
      if (colours && q.colours.length) q.colours.slice(0, 2).forEach((c, k) => { const m = colours[q.colours.length === 1 ? 0 : k], d = apart(c, m); if (d > 14) say(q.name, b.n, 'planned ' + c + (q.colours.length > 1 ? k ? ' on the dark side' : ' on the light side' : '') + ', is ' + m + (Math.abs(lab(c)[0] - lab(m)[0]) > .12 ? lab(m)[0] < lab(c)[0] ? ', darker' : ', lighter' : ', another hue'), d / 14); }); }
    const cam = way(b).at(-1), is = look.views.find(v => !v.flat)?.camera; if (cam && is) { const reach = Math.hypot(...sub(cam.look, cam.at)) || 1; if (Math.hypot(...sub(cam.at, is.at)) > reach * .15) say('lens', b.n, 'planned at ' + cam.at.join(', ') + ', stands at ' + is.at.join(', '), 2); if (Math.abs(cam.angle - is.lens) > 4) say('lens', b.n, 'planned ' + cam.angle + '°, has ' + is.lens + '°', 2); } });
  return out.sort((a, z) => z.bad - a.bad).map(x => x.text);
}

// ---- texts for the people who work with a script
export const gapsPrompt = (id, source) => `You are going to build this scene for a presentation in 3D. You know nothing but the script below: no pictures, no other files, and nobody answers questions.

Go through it beat by beat and second by second, as if you had to place, model, light and move everything now. List everything you would have to guess and every place where the script contradicts itself. Do the sums: does the thing fit into its box with this camera, do the seconds fit into the beat, do the numbers of the plan and of the table agree?

Answer with one table and nothing else:

| Beat | What is missing or contradictory | What I would guess | Effect on the picture |
|---|---|---|---|

Effect is one of: large (somebody in the last row sees the difference at once), medium (seen at a second look), small (hardly seen). Largest first. Do not praise, do not propose other ideas for the scene.

---

${source}`;
export const RULES = ['Build what the script says. If something is missing or contradicts itself, stop and ask the author instead of guessing; note it in script/<scene>.gaps.md.', 'Call every thing by its name from the script: kit.name(S, "boat", mesh). Then script.mjs compare can measure whether it stands where it was planned.', 'Solid things are solid: from the 3D library (models.mjs) or from the kit. No own models, no drawings instead of bodies.', 'Everything that a later beat needs stands in the picture, or just outside of it, from the first second. Nothing is switched off: a thing goes by camera, by action, by light or by the cut.', 'First the ground, the horizon and the light, then the hero, then everything else from near to far. Look at the picture after each of these steps.', 'After building: film.mjs for the whole scene, then script.mjs compare. Correct the largest difference first.'];
export const briefOf = (id, source, scene) => ['# Build the scene ' + id, '', 'What you get: this page, the folder of the skill, the topic file. What you hand over: scenes/' + (scene?.module?.replace(/^.*\//, '') || id + '.js') + ', a film of the scene, the output of script.mjs compare, and the list of what you had to guess.', '', ...RULES.map((r, i) => (i + 1) + '. ' + r), '', 'Read references/script.md for the units of the tables and references/custom-scenes.md for the kit.', '', '---', '', source].join('\n');
/** An empty script for a scene of the topic: what the storyboard knows is filled in, everything else is TODO. */
export function newScript(id, scene, board = {}, next = null) {
  const todo = what => 'TODO: ' + what, b0 = scene.beats, own = (b, i) => { const say = [b.figure?.value ?? b.figure, b.unit, b.caption].filter(v => typeof v === 'string' || typeof v === 'number').join(' '), plan = board.beats?.[i] || {};
    return ['## Beat ' + (i + 1) + ' · ' + (b.seconds || 5) + ' s · "' + (say || '') + '"', '', ...FIELDS.flatMap(([name, what]) => ['### ' + name, ...(name === 'First and last frame' ? ['| Thing | x | y | Colour | Note |', '|---|---|---|---|---|', '| ' + (board.hero?.what || (typeof board.hero === "string" && board.hero) || '') + ' |  |  |  | ' + (plan.frame || '') + ' |'] : name === 'Camera' ? ['| s | Lens at | Looks at | Angle |', '|---|---|---|---|', '| 0 |  |  |  |', '| ' + (b.seconds || 5) + ' |  |  |  |', plan.view ? 'Storyboard: ' + plan.view : ''] : name === 'Seconds' ? ['| s | What happens |', '|---|---|', '| 0 |  |', '|  | Event: ' + (plan.change || '') + ' |'] : name === 'Hand-over' && i === b0.length - 1 && next ? [todo('what does ' + next + ' take over?') + (board.link ? ' Storyboard: ' + board.link : '')] : [todo(what)]), ''])]; };
  return ['# ' + id, '', '**Claim:** ' + (board.claim || todo('one sentence')), '**Style:** ' + (board.medium || todo('how does it look: painted, photographed, printed? Shapes, softness, colours')), '**Place:** ' + (board.world || todo('where are we, what time, what weather')), '**Units:** 1 unit is 1 m. x to the right, y up, z towards the lens.', '', '## Plan', '', '| Thing | x, y, z | Size | Note |', '|---|---|---|---|', '| ' + (board.hero?.what || (typeof board.hero === "string" && board.hero) || '') + ' |  |  |  |', '', '## Things', '', '| Thing | Body | Made with | Number, size, shape | Why it is there, what fails without it, what it works with | Ends |', '|---|---|---|---|---|---|', '| ' + (board.hero?.what || (typeof board.hero === "string" && board.hero) || '') + ' | solid |  |  |  |  |', '', ...b0.flatMap(own)].join('\n') + '\n';
}
/** Open gaps from script/<scene>.gaps.md: rows with a large or medium effect and nothing in "Closed by". */
export const openGaps = text => tableOf(String(text || '').split('\n')).filter(r => { const c = Object.entries(r), e = c.find(([k]) => /^effect/.test(k))?.[1], done = c.find(([k]) => /^closed/.test(k))?.[1]; return /^\W*(large|medium)/i.test(plain(e)) && !plain(done); }).map(r => plain(r.cells[1] || r.cells[0]));

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const [cmd, file, ...rest] = process.argv.slice(2), usage = 'Usage: node script.mjs new|check|draw topic.json [scene] · gaps|brief topic.json scene · compare topic.json deck.html [scene] · draft xray/<scene>.json';
  const browser = async f => { const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright'), b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0 }); try { return await f(b); } finally { await b.close(); } };
  try {
    if (!file || !existsSync(file)) throw new Error(usage);
    if (cmd === 'draft') { const id = file.replace(/^.*[\\/]|\.json$/g, ''); console.log(draftScript(id, JSON.parse(await readFile(file, 'utf8')))); }
    else if (cmd === 'draw' && /\.md$/.test(file)) { const id = file.replace(/^.*[\\/]|\.md$/g, ''), out = rest[0] || file.replace(/\.md$/, '.png'), html = drawScript(id, await readFile(file, 'utf8')); await browser(async b => { const p = await b.newPage({ viewport: { width: 1314, height: 800 } }); await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); }); console.log(out); }
    else if (cmd === 'check' && /\.md$/.test(file)) { const id = file.replace(/^.*[\\/]|\.md$/g, ''), r = checkScript(id, await readFile(file, 'utf8'), { flat: rest.includes('--flat'), last: true }); for (const e of r.errors) console.log('✗ ' + e); for (const w of r.warnings) console.log('· ' + w); console.log(r.errors.length + ' errors, ' + r.warnings.length + ' warnings'); if (r.errors.length) process.exitCode = 1; }
    else { const topic = JSON.parse(await readFile(file, 'utf8')), dir = join(dirname(resolve(file)), 'script'), at = id => join(dir, id + '.md'), read = id => existsSync(at(id)) ? readFileSync(at(id), 'utf8') : null, own = topic.sequence.filter(id => topic.scenes[id]?.module), deck = cmd === 'compare' ? rest.shift() : null, ids = rest.length ? rest : own, wrong = ids.filter(id => !topic.scenes[id]);
      if (wrong.length) throw new Error('No scene ' + wrong.join(', ') + '. The topic has: ' + topic.sequence.join(', '));
      const need = id => { const t = read(id); if (!t) throw new Error('script/' + id + '.md is missing. Start it with: node script.mjs new ' + file + ' ' + id); return t; };
      if (cmd === 'new') { await mkdir(dir, { recursive: true }); for (const id of ids) { if (read(id)) { console.log('script/' + id + '.md exists, left as it is'); continue; } const next = topic.sequence[topic.sequence.indexOf(id) + 1]; await writeFile(at(id), newScript(id, topic.scenes[id], topic.board?.[id], next)); console.log('script/' + id + '.md'); } }
      else if (cmd === 'check') { const r = checkScripts({ ...topic, sequence: rest.length ? topic.sequence.filter(id => ids.includes(id)) : topic.sequence }, read); for (const e of r.errors) console.log('✗ ' + e); for (const w of r.warnings) console.log('· ' + w); console.log(r.errors.length + ' errors, ' + r.warnings.length + ' warnings in ' + ids.length + ' scenes'); if (r.errors.length) process.exitCode = 1; }
      else if (cmd === 'draw') await browser(async b => { const p = await b.newPage({ viewport: { width: 1314, height: 800 } }); for (const id of ids) { await p.setContent(drawScript(id, need(id))); await p.screenshot({ path: join(dir, id + '.png'), fullPage: true }); console.log('script/' + id + '.png'); } });
      else if (cmd === 'gaps') for (const id of ids.slice(0, 1)) console.log(gapsPrompt(id, need(id)));
      else if (cmd === 'brief') for (const id of ids.slice(0, 1)) console.log(briefOf(id, need(id), topic.scenes[id]));
      else if (cmd === 'compare') { if (!deck || !existsSync(deck)) throw new Error(usage); const { xray } = await import('./xray.mjs'), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright'), out = join(dirname(resolve(deck)), 'xray'), m = await xray({ deck, out, only: ids, at: [0, 1], chromium }); for (const id of ids) { const l = compareScript(id, need(id), m[id]); console.log('## ' + id + ': ' + (l.length ? l.length + ' differences, largest first' : 'stands as planned')); for (const x of l) console.log('- ' + x); } }
      else throw new Error(usage); }
  } catch (e) { console.error('Cinema Deck: ' + e.message); process.exitCode = 1; }
}
