// The script of a scene: what stands in the picture, where, how large, why, and what happens to it second by second. Written before the scene is built, one file per scene:
// script/<scene>.md beside the topic JSON. The format with a complete example is in references/script.md. The build stops when a script is missing or leaves a gap.
//
//   node script.mjs new topic.json [scene]            an empty script for every scene that has none, filled with what the storyboard knows
//   node script.mjs check topic.json [scene]          what is missing, what vanishes, what is planned flat
//   node script.mjs gaps topic.json scene             the question for somebody who knows nothing but the script: what would you have to guess?
//   node script.mjs brief topic.json scene            everything the builder of this scene needs, on one page
//   node script.mjs compare topic.json deck.html [scene]   where the built scene differs from its script (measured with xray.mjs)
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// the fields of a beat: [heading, what it has to say, words at least]
export const FIELDS = [
  ['Says', 'what is said here and why the picture shows exactly this', 8], ['First and last frame', 'a table Thing | x | y | Note with every thing that matters, in percent of the picture, and where the eye goes', 6],
  ['Depth', 'a table Layer | From the lens | y in the picture | What stands there: front, middle, back, horizon', 20], ['Ground', 'what grows or lies on it at the feet of the lens, how it goes over into the distance, what hides its edge', 10],
  ['Camera', 'height, lens, start, path, end, what is sharp', 6], ['Light and air', 'source, direction, colours as #hex, shadows, haze', 15], ['Seconds', 'a table s | What happens, the one event of the beat marked with "Event:"', 10],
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

const range = s => { const m = plain(s).match(/-?\d+(?:\.\d+)?/g); if (!m) return null; const a = m.map(Number); return /\d\s*(?:–|-|to)\s*-?\d/.test(plain(s)) && a.length > 1 ? [a[0], Math.abs(a[1]) < a[0] && a[1] < 0 ? -a[1] : a[1]] : [a[0], a[0]]; };

/** Checks one script. deck: the scene of the topic ({ beats }), flat: a scene that is a sheet of paper by nature, next: the script of the following scene. */
export function checkScript(id, source, { deck = null, flat = false, next = null, last = false } = {}) {
  const errors = [], warnings = [], at = 'script/' + id + '.md', s = readScript(source), bad = (where, what) => errors.push(at + ' ' + where + ': ' + what), odd = (where, what) => warnings.push(at + ' ' + where + ': ' + what);
  for (const [k, n] of HEAD) if (count(s.head[k]) < n) bad('**' + k[0].toUpperCase() + k.slice(1) + '**', count(s.head[k]) ? 'only ' + count(s.head[k]) + ' words.' : 'missing.');
  // the plan and the things
  if (!s.plan.length) bad('Plan', 'missing. A table Thing | Where | Size: the lens first, then everything that has a place, in ' + (flat ? 'percent of the sheet' : 'metres') + '.');
  else { if (!flat && !s.plan.some(r => /^lens\b/i.test(plain(r.cells[0])))) bad('Plan', 'where does the lens stand? The first row is "Lens" with x, z, height and the angle of the lens.'); for (const r of s.plan) if (r.cells.slice(1).every(c => !NUMBER.test(c))) bad('Plan', '"' + plain(r.cells[0]) + '" has no number. Where is it and how large?'); }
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
    for (const [name, what, n] of FIELDS) { const k = key(name).replace('hand over', 'hand-over'), t = own(k); if (!t) bad(w, '"### ' + name + '" is missing: ' + what + '.'); else if (/^as (?:in )?beat \d+/i.test(t) && !again(k)) bad(w, name + ': "' + t.slice(0, 40) + '" is only allowed for ' + [...AGAIN].join(', ') + ', and only for an earlier beat.'); else if (!again(k) && count(t) < n) bad(w, name + ': only ' + count(t) + ' words. It has to say ' + what + '.');
      const v = k !== 'not like this' && k !== 'says' && plain(t).replace(/"[^"]*"/g, '').match(VAGUE); if (v) odd(w, name + ': "' + v[0] + '" leaves the builder to guess. How many, how large, which?'); }
    // frames: numbers for the hero
    const rows = f['first and last frame']?.rows || []; if (own('first and last frame') && !rows.length) bad(w, 'First and last frame: needs a table Thing | x | y | Note in percent of the picture.'); for (const r of rows) for (const c of ['x', 'y']) { const v = range(r[c]); if (!v) bad(w, 'First and last frame, "' + plain(r.cells[0]) + '": ' + c + ' needs a number or a range in percent.'); else if (v.some(q => q < -60 || q > 160)) bad(w, 'First and last frame, "' + plain(r.cells[0]) + '": ' + c + ' ' + plain(r[c]) + ' is not percent of the picture.'); }
    const hero = all[0]; if (rows.length && hero && !rows.some(r => stem(r.cells[0]).includes(stem(hero).split(' ').at(-1)))) bad(w, 'First and last frame: the hero ("' + hero + '", the first row of the things) is not in it.');
    // depth, camera, light
    if (!flat && own('depth') && !again('depth')) { const d = f.depth.rows; if (d.length < 3) bad(w, 'Depth: ' + d.length + ' layers. A picture has a front, a middle and a back, and outdoors a horizon. Each one gets a row with its distance and what stands there.'); else if (d.filter(r => r.cells.some(c => LENGTH.test(c))).length < 2) bad(w, 'Depth: how far away are the layers? Write metres.'); }
    if (!flat && own('camera') && !again('camera')) { if (!/\d\s*(?:°|mm\b|degrees)/i.test(own('camera'))) bad(w, 'Camera: which lens (34° or 35 mm)?'); if (!LENGTH.test(own('camera'))) bad(w, 'Camera: how high does it stand, how far does it move? Write metres.'); }
    if (own('light and air') && !again('light and air')) { if ((own('light and air').match(/#[0-9a-f]{6}\b/gi) || []).length < 2) bad(w, 'Light and air: at least two colours as #hex, the lightest and the darkest place of the picture.'); if (!SIDE.test(own('light and air'))) bad(w, 'Light and air: from which side does the light come, where do the shadows fall?'); }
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
