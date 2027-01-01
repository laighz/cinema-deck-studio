// Unit checks for the authoring tools: facts ledger, storyline, script export/import, frame metrics rules.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { readFileSync, readdirSync } from 'node:fs';
import { numbersIn, matches, checkFacts, applyFacts, states } from '../skill/cinema-deck/assets/fidelity/facts.mjs';
import { checkStory } from '../skill/cinema-deck/assets/fidelity/story.mjs';
import { checkBoard, cutNeeds, handMade } from '../skill/cinema-deck/assets/fidelity/board.mjs';
import { brief, count, mix, shots } from '../skill/cinema-deck/assets/fidelity/ideas.mjs';
import { copied, nearest } from '../skill/cinema-deck/assets/fidelity/copied.mjs';
import { exportWords, importWords } from '../skill/cinema-deck/assets/fidelity/words.mjs';
import { events, lensOnly, frameLabel, ground, isFrame, judge, planes, row, soundOnPicture } from '../skill/cinema-deck/assets/fidelity/metrics.mjs';
import { factsFromResearch } from '../skill/cinema-deck/assets/fidelity/research.mjs';
import { checkLedger } from '../skill/cinema-deck/assets/fidelity/facts.mjs';
import { makeReferenceDeck } from '../skill/cinema-deck/assets/fidelity/build.mjs';
import { lintCaptions } from '../skill/cinema-deck/assets/fidelity/lint.mjs';
import { judgeQuote, pageText } from '../skill/cinema-deck/assets/fidelity/sources.mjs';
import { cinemaTumble } from '../skill/cinema-deck/assets/fidelity/bodies.mjs';
import { cinemaFlat } from '../skill/cinema-deck/assets/fidelity/flat.mjs';
import { cinemaMeadow } from '../skill/cinema-deck/assets/fidelity/meadow.mjs';
import { cinemaLiving } from '../skill/cinema-deck/assets/fidelity/living.mjs';
import { lensAlone, bodyOf, boxOf, fillFrames, checkScript, checkScripts, compareScript, faultsOf, faultsPrompt, newScript, openGaps, project, readScript, readStates, scriptData, codeScript, emptyAt, standsOut, captionFit, metresOf, places, way, wordWidth } from '../skill/cinema-deck/assets/fidelity/script.mjs';
import { differ, hourOf } from '../skill/cinema-deck/assets/fidelity/beside.mjs';
import { countPages } from '../skill/cinema-deck/assets/fidelity/localize.mjs';
import { findBrowser } from '../skill/cinema-deck/assets/fidelity/browser.mjs';
import { timeline } from '../skill/cinema-deck/assets/fidelity/xray.mjs';
import { closeUp, restPose } from '../skill/cinema-deck/assets/fidelity/closeup.mjs';
import { builtIns, unlisted } from '../skill/cinema-deck/assets/fidelity/custom.mjs';
import { leafTone, partLabels } from '../skill/cinema-deck/assets/fidelity/glb.mjs';
import * as BOOK from '../skill/cinema-deck/assets/fidelity/soundbook.mjs';
import { BEDS, catalogue, measure, schema } from '../skill/cinema-deck/assets/fidelity/sounds.mjs';
import { checkSound, cuesIn, soundConf } from '../skill/cinema-deck/assets/fidelity/sounddeck.mjs';
import { checkOwn, packSound, readWav, unpack } from '../skill/cinema-deck/assets/fidelity/ownsound.mjs';
import { best, heardAs } from '../skill/cinema-deck/assets/fidelity/listen.mjs';
import { BUDGET, over, sums } from '../skill/cinema-deck/assets/fidelity/load.mjs';

const dir = 'skill/cinema-deck/assets/fidelity/';
let passed = 0;
const test = (name, fn) => { fn(); passed++; };

test('numbers as shown', () => {
  assert.deepEqual(numbersIn('30,000 at once, 1.3 km, 17 %').map(n => n.value), [30000, 1.3, 17]);
  assert.deepEqual(numbersIn('1.234,5 kg', 'de').map(n => n.value), [1234.5]);
  assert.deepEqual(numbersIn('CO₂e for 1 kg').map(n => n.value), [1]);
  assert.equal(numbersIn('99.5 kg')[0].decimals, 1);
});

test('matching rounds, hedges and reads shares', () => {
  const beef = { value: 99.48, unit: 'kg', claim: 'per 1 kg of beef' };
  assert.ok(matches(numbersIn('99.5')[0], beef));
  assert.ok(matches(numbersIn('99')[0], beef));
  assert.ok(!matches(numbersIn('98')[0], beef));
  assert.ok(matches(numbersIn('about 100')[0], beef, 'about 100 kg'));
  assert.ok(!matches(numbersIn('100')[0], beef, '100 kg'));
  assert.ok(matches(numbersIn('1 kg')[0], beef));
  assert.ok(matches(numbersIn('80 %')[0], { value: 0.8, unit: 'share of land', claim: 'share' }));
});

const deck = () => ({
  title: 'T', locale: 'en', sequence: ['a', 'b'],
  facts: [{ id: 'x', claim: 'c', value: 12.3, unit: 'u', source: 'S', year: 2020, url: 'https://example.org/p', checked: '2026-01-01', quote: 'q' }],
  story: { thesis: 'One thing.', audience: 'People.', minutes: 0.5, action: 'Do it.', callback: { detail: 'd', plant: 'a.1', return: 'b.1', first: 'f', last: 'l' },
    arc: { hook: 'a.1', shock: 'a.1', turn: 'b.1', act: 'b.1' } },
  scenes: { a: { title: 'A', beats: [{ caption: 'It is 12.3 now.', fact: 'x', notes: 'n', dur: 4, hold: 3 }] }, b: { title: 'B', beats: [{ caption: 'Done.', notes: 'n', dur: 4, hold: 3 }] } },
});

test('facts: clean deck passes, unsourced number fails, illustration must say so', () => {
  assert.deepEqual(checkFacts(applyFacts(deck())).errors, []);
  const d = deck(); d.scenes.b.beats[0].caption = 'Then 40 more.';
  assert.match(checkFacts(applyFacts(d)).errors.join('\n'), /"40"/);
  d.scenes.b.beats[0].illustration = true;
  assert.deepEqual(checkFacts(applyFacts(d)).errors, []);
  assert.equal(applyFacts(d).scenes.b.beats[0].source, 'Illustration');
  d.scenes.b.beats[0].source = 'Our estimate';
  assert.match(checkFacts(applyFacts(d)).errors.join('\n'), /illustration must say so/);
  const e = deck(); delete e.facts[0].url;
  assert.match(checkFacts(e).errors.join('\n'), /missing "url"/);
  assert.equal(applyFacts(deck()).scenes.a.beats[0].source, 'S, 2020');
});

test('facts: @references resolve in options', () => {
  const d = deck(); d.scenes.a.options = { values: ['@x', '@x/100'] };
  assert.deepEqual(applyFacts(d).scenes.a.options.values, [12.3, 0.123]);
  d.scenes.a.options.values.push('@nope');
  assert.match(checkFacts(applyFacts(d)).errors.join('\n'), /unknown fact "nope"/);
});

test('storyboard: own picture, real link, library models', () => {
  const beat = (frame, change) => ({ frame, change });
  const d = () => ({ sequence: ['a', 'b'], facts: [{ id: 'ratio' }], scenes: { a: { module: 'a.js', beats: [{}] }, b: { module: 'b.js', beats: [{}] } }, board: {
    a: { claim: 'Lunch looks cheap.', shot: 'A dented tray lies on the steel rail of a canteen in cold light. It slides to the till, the price lights up, and the rest of the rail behind it stays dark and empty.', over: 'It won against a plate from above: a plate shows food, the tray goes to the till.', asks: 'What is missing?', hero: { what: 'a canteen tray', model: 'tray', why: 'everybody carries one and nobody looks at the cost on it' }, world: 'a canteen before opening', medium: 'room', light: 'cold strip light', scale: 'hand', render: { how: 'scanned', why: 'only a real tray shows the dents everybody knows' }, beats: [beat('A dented tray lies on the steel rail in cold light', 'the tray slides to the till')], onlyHere: 'The tray is the one from the canteen where the talk is held', fact: 'ratio' },
    b: { claim: 'The receipt is long.', shot: 'The till beside the tray prints one line and does not stop. The receipt runs over the edge, falls to the tiles and coils there in loose heaps until the floor is gone.', over: 'It won against two receipts side by side: a comparison is read, a falling strip is watched.', hero: { what: 'a till receipt in kilograms', made: 'paper', why: 'a receipt is where a cost should be written and it runs off the counter' }, world: 'the tiled floor below the till', medium: 'paper close-up', light: 'window light', scale: 'room', render: { how: 'simulated', why: 'the paper has to fall and pile up to show length' }, link: { word: 'but', carries: 'the tray', line: 'The tray looks harmless, but someone kept the receipt.', why: 'The tray stays and the till grows around it, because the cost was beside it all the time.' }, beats: [beat('The receipt coils on the tiles beside the tray', 'the paper keeps falling to the floor')], onlyHere: 'The receipt is 113 times the length of its neighbour', fact: 'ratio' } } });
  const models = new Map([['a', ['tray']], ['b', []]]);
  assert.deepEqual(checkBoard(d(), { models }), { errors: [], warnings: [] });
  const bad = (change, pattern, where = 'errors') => { const x = d(); change(x.board); const r = checkBoard(x, { models }); assert.ok(r[where].some(e => pattern.test(e)), where + ' should mention ' + pattern + ': ' + JSON.stringify(r)); };
  bad(b => delete b.a.shot, /\.shot: missing/); bad(b => { b.a.shot = 'a tray'; }, /only 2 words/); bad(b => delete b.a.over, /\.over/); bad(b => { b.b.shot = 'An iceberg drifts through black water at night and turns over slowly until the blue half stands up in the moonlight, then it is quiet again for a very long while.'; }, /hardly mention/, 'warnings');
  bad(b => delete b.b, /board\.b: missing/); bad(b => { b.b.link.word = 'next'; }, /and then/); bad(b => { b.b.link.carries = 'a red balloon'; }, /does not appear/);
  bad(b => delete b.b.link.why, /link\.why: missing/); bad(b => { b.b.link.why = 'An elegant transition that flows into the next picture.'; }, /is a look and no reason/);
  bad(b => { b.b.link.why = 'Somebody pays at last, so the room hears the printer start.'; }, /does not mention/, 'warnings'); bad(b => { b.b.link.why = b.b.link.line; }, /repeats link\.line/, 'warnings');
  bad(b => { b.b.hero.made = 'cow'; }, /3D library/); bad(b => { b.a.hero.model = 'cup'; }, /does not load/); bad(b => { b.b.fact = 'nope'; }, /ledger/);
  bad(b => { b.b.beats[0].change = 'the camera orbits around the receipt'; }, /only moves the camera/, 'warnings'); bad(b => { b.b.beats[0].frame = 'Three glowing columns beside the tray on a plinth'; }, /world of presentations/, 'warnings');
  bad(b => { b.b.medium = 'room'; b.b.light = 'cold strip light'; }, /look alike/, 'warnings');
  bad(b => delete b.a.render, /render\.how/); bad(b => { b.a.render.how = 'nice'; }, /render\.how/); bad(b => { b.a.render.how = 'traced'; }, /is a thing/, 'warnings');
  bad(b => { b.b.peak = true; }, /unfilmable/); bad(b => { b.b.peak = true; b.b.unfilmable = 'one receipt falls for a whole minute without tearing'; }, /render\.effect/);
  { const x = d(); for (const k of ['c', 'e']) { x.sequence.push(k); x.scenes[k] = x.scenes.b; x.board[k] = structuredClone(x.board.b); } const r = checkBoard(x, { models }); assert.ok(r.errors.some(e => /no peak/.test(e))); assert.ok(r.warnings.some(e => /only 2 kinds of light in 4 scenes/.test(e)), 'variety comes from light, place and scale'); assert.ok(!r.warnings.some(e => /ways of rendering/.test(e))); }
  assert.ok(checkBoard({ sequence: ['a'], scenes: { a: { module: 'a.js', beats: [] } } }).errors.length);
  assert.equal(handMade('a', 'const g = new THREE.BoxGeometry(1,1,1);\nkit.lathe([1]);').length, 1); assert.equal(handMade('a', 'new THREE.PlaneGeometry(1,1);\nnew THREE.BoxGeometry(1,1,1); // kit-made: a slab of floor').length, 0);
});

test('ideas: a page for a stranger, two sheets with swapped sides, a count', () => {
  const t = { story: { audience: 'Farmers', thesis: 'Measure your well.' }, facts: [{ id: 'f', claim: 'Average decline', value: 44, unit: 'ft' }], sequence: ['a', 'b', 'c'], board: { a: { claim: 'The level falls.', fact: 'f', shot: 'my first shot' }, b: { claim: 'You can know it.', shot: 'my second shot' }, c: {} } };
  const page = brief(t); assert.match(page, /1\. The level falls\.\n {3}Checked fact: Average decline: 44 ft/); assert.match(page, /2\. You can know it\./); assert.doesNotMatch(page, /my first shot|cinema-deck|template/i);
  const md = '1. A farm\n   house sinks.\n\n2) **A hand** writes 3. 4 times.\n'; assert.deepEqual([...shots(md)], [[1, 'A farm house sinks.'], [2, 'A hand writes 3. 4 times.']]);
  const m = mix(t, md); assert.equal(Object.keys(m.key).length, 2); assert.deepEqual(m.key[1].a, [...m.key[1].b].reverse()); assert.doesNotMatch(m.a + m.b, /stranger|own\b/);
  const vote = (side, who) => ({ 1: { better: 'XY'[m.key[1][side].indexOf(who)] }, 2: { better: 'X' } }), r = count(m.key, vote('a', 'stranger'), vote('b', 'stranger'));
  assert.equal(r[0].take, 'stranger'); assert.equal(r[1].take, 'open');   // X in both sheets is a habit, not a choice
  assert.throws(() => brief({ sequence: ['a'], board: {} }), /claims first/);
});

test('story: required fields and callback order', () => {
  assert.deepEqual(checkStory(deck()).errors, []);
  const d = deck(); d.story.callback.plant = 'b.1'; d.story.callback.return = 'a.1';
  assert.match(checkStory(d).errors.join('\n'), /plant it before/);
  const e = deck(); delete e.story;
  assert.equal(checkStory(e).errors.length, 1);
});

test('script: round trip, number and source guards', () => {
  const d = deck(); d.scenes.a.beats[0].source = 'S, 2020';
  const md = exportWords(d);
  assert.equal(importWords(d, md).changed, 0);
  const ok = importWords(d, md.replace('It is 12.3 now.', 'Now it is 12.3.'));
  assert.deepEqual(ok.errors, []); assert.equal(ok.topic.scenes.a.beats[0].caption, 'Now it is 12.3.');
  assert.match(importWords(d, md.replace('It is 12.3 now.', 'It is 13 now.')).errors.join(), /numbers changed/);
  assert.match(importWords(d, md.replace('S, 2020', 'S, 2021')).errors.join(), /locked field/);
  assert.match(importWords(d, md.replace('### b.1', '### b.9')).errors.join(), /missing/);
});

test('research file: table import and verbatim quotes', () => {
  const md = '# R\n\n| id | claim | value | unit | source | year | url | quote |\n|---|---|---|---|---|---|---|---|\n| a | Share of x | 1,234.5 | t | Office | 2020 | https://ex.org/a | x was 1,234.5 t |\n| | Share of y | 12 | % | Office | 2021 | | |\n\nFree text: y rose to 12 % in 2021.\n';
  const f = factsFromResearch(md, 'r.md');
  assert.equal(f.length, 2); assert.equal(f[0].value, 1234.5); assert.equal(f[0].from, 'r.md#L5'); assert.equal(f[1].id, 'share-of-y');
  assert.deepEqual(checkLedger(f, md).errors, []);
  assert.match(checkLedger([{ ...f[0], quote: 'x was 1,300 t' }], md).errors.join(), /word for word/);
  assert.deepEqual(checkLedger([{ id: 'y', claim: 'c', value: 12, unit: '%', source: 'Office', from: 'r.md', quote: 'y  rose to 12 %\nin 2021' }], md).errors, []);
  assert.match(checkLedger([{ id: 'z', claim: 'c', value: 1, unit: 'u', source: 's', year: 2020, url: 'https://e.org/x', checked: '2026-01-01' }], md).warnings.join(), /not from the research file/);
});

test('storyboard: the deck as a row of pictures', () => {
  const scene = (how, what, extra = {}) => ({ claim: 'x', hero: { what, made: 'print', why: 'a b c d e f' }, world: 'a hall', medium: 'x', light: 'x', scale: 'room', render: { how, why: 'a b c d e f', ...extra }, beats: [{ frame: what, change: 'it falls' }] });
  const deck = list => ({ sequence: list.map((_, i) => 's' + i), facts: [], scenes: Object.fromEntries(list.map((_, i) => ['s' + i, { module: 's.js', beats: [{}] }])), board: Object.fromEntries(list.map((b, i) => ['s' + i, b])) }), told = list => checkBoard(deck(list)).warnings.join('\n');
  const deep = scene('scanned', 'a red kettle hangs in the air'), flat = scene('print', 'a ticket with four stamps'), table = scene('scanned', 'a cup on a wooden table'), far = scene('landscape', 'the coast from above');
  assert.doesNotMatch(told([deep, deep, deep, deep, far]), /in a row/, 'depth is never too much'); assert.match(told([flat, flat, flat, far]), /3 flat scenes in a row/);
  assert.match(told([table, flat, table, flat, table]), /3 of 5 scenes are things on a table/); assert.match(told([deep, flat, deep, flat, deep]), /between a hand and a house/); assert.doesNotMatch(told([deep, flat, far, flat, table]), /table|hand and a house/);
  const wrong = list => checkBoard(deck(list)).errors.join('\n');
  assert.match(wrong([scene('print', 'a suspension bridge with labels')]), /a bridge has a body/); assert.match(wrong([scene('type', 'two hammers')]), /has a body/); assert.doesNotMatch(wrong([flat]), /has a body/); assert.doesNotMatch(wrong([scene('print', 'the map of a bridge')]), /has a body/); assert.doesNotMatch(wrong([scene('scanned', 'two hammers')]), /has a body/);
  const t = scene('traced', 'a wall of rock'); assert.match(wrong([t, t, t, t]), /4 traced worlds/); assert.doesNotMatch(wrong([t, t, t]), /traced worlds/);
});

const boat = readFileSync('docs/original/boat.md', 'utf8');   // a complete script of three beats
test('pairs: end frames and moments are frames, sheets and cuts are not', () => {
  assert.deepEqual(['gate-1.png', 'gate-1-2.5.png', 'old-gate-2-10.png', 'gate-at.png', 'cut-3.png', 'strip-1.png', 'gate-1.jpg', 'key.txt'].filter(isFrame), ['gate-1.png', 'gate-1-2.5.png', 'old-gate-2-10.png']);
  assert.equal(frameLabel('gate-1.png'), 'gate · beat 1'); assert.equal(frameLabel('gate-1-2.5.png'), 'gate · beat 1, second 2.5'); assert.equal(frameLabel('old-gate-2-10.png'), 'old-gate · beat 2, second 10');
});
test('script: light in the air is a curve, one width is not enough', () => {
  const row = size => boat.replace(/(\n## Things\n\|[^\n]*\n\|[^\n]*\n)/, '$1| glow of the lamp | light | `kit.glare` | ' + size + ' | It is the only warm place, without it the lamp is cut out of paper; it works with the haze | stays |\n');
  const odd = size => checkScript('boat', row(size), { last: true }).warnings.filter(w => /"glow of the lamp".*curve/.test(w)).length;
  assert.equal(odd('a soft ball, to be seen for 60 cm'), 1); assert.equal(odd('#69370a at 20 cm, #291101 at 60 cm, black at 2 m'), 0); assert.equal(odd('a tenth after 4 m, half after 14 m, two thirds after 18 m'), 0);
  assert.equal(odd('a third is gone after 1 arch height, half after 1.6, nine tenths after 5.5'), 0, 'a scene may have a measure of its own'); assert.equal(odd('a soft ball, comes up at 2 s and is gone at 5 s'), 1, 'seconds are no distance');
});
test('script: a complete one passes, every kind of gap is found', () => {
  const ok = checkScript('boat', boat, { last: true }); assert.deepEqual(ok.errors, []); assert.equal(ok.script.beats.length, 3); assert.equal(ok.script.things[0].thing, 'boat');
  const bad = (from, to, pattern, where = 'errors') => { assert.ok(boat.includes(from), 'the fixture still says ' + from); const r = checkScript('boat', boat.replace(from, to), { last: true }); assert.ok(r[where].some(e => pattern.test(e)), where + ' should mention ' + pattern + ': ' + r[where].slice(0, 3).join(' / ')); };
  // a field is missing, too short or put off
  bad('### Ground\nWater up to the lens', '### Soil\nWater up to the lens', /beat 1.*"### Ground" is missing/); bad('**Style:** Close to a photograph', '**Look:** Close to a photograph', /\*\*Style\*\*: missing/); bad('### Not like this\nA diagram of a boat with an arrow.', '### Not like this\nTODO: later.', /beat 2.*Not like this" is missing/);
  // things: no verb, no cause, forgotten, unknown, never in the picture before
  bad('- sun, clouds: stay\n- bubbles: enter by action', '- bubbles: enter by action', /beat 2: Things: "sun" stood in beat 1 and is not mentioned any more/); bad('far rocks, weed, fish: leave by camera, which rises out of the water', 'far rocks, weed, fish: leave', /"anchor" leaves without a reason/);
  bad('- sun: stays\n- clouds: change, they open', '- sun: shines\n- clouds: change, they open', /Start with stays, enters/); bad('- sun: stays\n- clouds: change, they open', '- sun, moon: stay\n- clouds: change, they open', /"moon" is not in the table/); bad('- bubbles: enter by action at the bow', '- bubbles, selection frame: stay', /"selection frame" stays, but it was not in the picture before/);
  // solid things are not drawn
  bad('| anchor | solid |', '| anchor | flat |', /"anchor".*has a body and is planned flat/); assert.ok(checkScript('boat', boat, { flat: true, last: true }).errors.some(e => /renders this scene flat/.test(e)));
  // numbers that do not fit together: the plan against the picture, the lens against the beat before, the seconds against the beat
  bad('| rock group left | -3.9, 0, -1.7 |', '| rock group left | 3.9, 0, -1.7 |', /beat 2.*"rock group left" stands at x 31–42.*By the plan and the camera/); bad('| 0 | 0.71, 5.2, 10.2 | 0.16, 5.56, 0.2 | 32° |\n| 1 |', '| 0 | 4.71, 5.2, 10.2 | 0.16, 5.56, 0.2 | 32° |\n| 1 |', /The lens does not jump/); bad('| 3–6 | Bubbles rise', '| 3–16 | Bubbles rise', /behind the end of the beat/);
  bad('Event: the chain is taut', 'The chain is taut', /no row starts with "Event:"/); bad('| 3–6 | Bubbles rise', '| 3–6 | Event: bubbles rise', /2 rows start with "Event:"/); bad('Lightest #fce9ca beside the sun, darkest #101c1e in the water.', 'Bright beside the sun, dark in the water.', /at least two colours as #hex/);
  bad('A strip of foam behind the boat.', 'Some foam behind the boat.', /"Some" leaves the builder to guess/, 'warnings');
  // what the cut carries stands in the first beat of the next scene
  const next = boat.replace('# boat', '# harbour'); assert.ok(!checkScript('boat', boat, { next }).errors.length); assert.ok(checkScript('boat', boat.replace('The boat gets smaller and becomes the first of forty small boats in the next scene (portal).', 'The mood of the evening.'), { next }).errors.some(e => /Hand-over.*None of it stands in the first beat of harbour/.test(e)));
});
test('script: every beat says who is here and what moves in front, middle and back, or why the place is empty', () => {
  const bare = boat.replace(/\n## Life\n[\s\S]*?(?=\n## Beat 1)/, '\n'), HERE = '**Here:** a ferryman lives behind the rocks; he has gone out before sunrise, his boat has just left the land.\n\n';
  const row = (layer, name, text, beats) => '| ' + [layer, name, text, beats].join(' | ') + ' |\n', put = (rows, here = HERE, after = '') => bare.replace('\n## Beat 1', '\n## Life\n' + here + '| Layer | Who or what | What it does, how fast | Beats |\n|---|---|---|---|\n' + rows + after + '\n## Beat 1');
  const say = (source, more = {}, where = 'errors') => checkScript('boat', source, { last: true, ...more })[where].filter(e => /Life/.test(e)).join('\n');
  const all = row('front', 'weed', 'sways, once in 4 s', 'all') + row('hero', 'boat', 'rolls by 2 degrees', '1-3') + row('horizon', 'clouds', 'drift to the right, 1 % of the width in 10 s', '');
  assert.match(say(bare), /Life: missing\. Who is here/); assert.equal(say(put(all)), ''); assert.equal(say(put(all), {}, 'warnings'), '');
  assert.match(say(put(all, '**Here:** nobody.\n\n')), /"\*\*Here:\*\*" says who is here/);
  const two = row('front', 'weed', 'sways, once in 4 s', 'all') + row('middle', 'boat', 'rolls by 2 degrees', '1, 2'), told = say(put(two)); assert.match(told, /beat 1: something moves only in front and middle/); assert.match(told, /beat 3: something moves only in front\./);
  assert.match(say(put('', HERE, '\nEmpty, beats 1 to 3: storm.\n')), /beat 1, 2, 3 is empty on purpose, and the reason has 1 words/);
  assert.equal(say(put(row('front', 'weed', 'sways, once in 4 s', '3') + row('middle', 'boat', 'rolls by 2 degrees', '3') + row('sky', 'clouds', 'drift, 1 % in 10 s', '3'), HERE, '\nEmpty, beats 1 and 2: the harbour has been closed since the storm of last night, the ropes hang in the water.\n')), '', 'a reason is enough');
  assert.equal(say(put(two, HERE, '\nEmpty, beats 1 and 2, back: the lens looks down, there is nothing behind the boat but water.\nEmpty, beat 3, middle and back: the lens touches the weed, nothing else fits into the picture.\n')), '', 'or one for a single layer'); assert.match(say(put(two, HERE, '\nEmpty, beat 1, back: the lens looks down, there is nothing behind the boat but water.\n')), /beat 2: something moves only/);
  assert.match(say(put(all + row('left', 'boat', 'rolls by 2 degrees', '1'))), /"left" is no layer/); assert.match(say(put(all + row('back', 'gull', 'circles, once in 9 s', '1')), {}, 'warnings'), /"gull" is not in the table of things/); assert.match(say(put(all + row('back', 'sun', 'glitters on the open water', '1')), {}, 'warnings'), /how fast, how far, how many/);
  assert.equal(say(put(row('front', 'weed', 'sways, once in 4 s', 'all')), { flat: true }), '', 'a sheet of paper needs one'); assert.match(newScript('gate', { beats: [{ caption: 'A gate' }] }), /## Life\n\n\*\*Here:\*\* TODO/);
});
test('script: every scene says in three to five points what counts as a fault in the finished picture', () => {
  const bare = boat.replace(/\n## Counts as a fault\n[\s\S]*?(?=\n## )/, '\n'), put = (...points) => bare.replace('\n## Beat 1', '\n## Counts as a fault\n' + points.map(t => '- ' + t + '\n').join('') + '\n## Beat 1');
  const say = (source, where = 'errors') => checkScript('boat', source, { last: true })[where].filter(e => /Counts as a fault/.test(e)).join('\n');
  const one = 'Beat 1, boat: its hull lies on the water like a sticker, without a dark line and a wake.', two = 'Beat 2, chain: a gap shows between the chain and the ring of the anchor.', three = 'All beats, clouds: the same cloud stands twice in one picture.';
  assert.equal(say(boat), '', 'the fixture has the section'); assert.match(say(bare), /Counts as a fault: missing/); assert.equal(say(put(one, two, three)), '');
  assert.match(say(put(one, two)), /2 points.*three to five/); assert.match(say(put(one, two, three, one, two, three)), /6 points.*three to five/);
  assert.match(say(put(one, two, 'The boat looks unrealistic and cheap in this picture.')), /"unrealistic" is a verdict/); assert.match(say(put(one, two, 'Boat floats.')), /"Boat floats\." says too little/);
  assert.match(say(put(one, two, 'Beat 3: two edges meet and a bright seam runs between them.')), /names no thing of the table/); assert.match(say(put(one, two, 'Beat 7, boat: its hull lies on the water like a sticker.')), /beat 7/);
  assert.deepEqual(faultsOf(readScript(put('Beat 3, 46 boats: they stand in a grid.', 'Beats 1 and 2, boat: it has no wake.', 'Beats 1 to 3, sea: one colour.', 'All beats, sun: cut off.'))).map(q => q.beats), [[3], [1, 2], [1, 2, 3], [1, 2, 3]], 'a number in the name of a thing is no beat');
  assert.match(newScript('gate', { beats: [{ caption: 'A gate' }] }), /## Counts as a fault\n\n- TODO/);
  const ask = faultsPrompt('boat', put(one, two, three)); for (const t of [one, two, three]) assert.ok(ask.includes(t.replace(/^(Beat \d|All beats), /, '')) || ask.includes(t), t); assert.match(ask, /yes \/ no \/ cannot tell/); assert.ok(!/## Plan|Camera/.test(ask), 'who looks gets the points and not the script');
});
test('script: no part of the picture without a name, and the hero stands out', () => {
  const rows = (...r) => r.map(([full, x, y]) => ({ full, name: full.replace(/,.*$/, ''), first: /, first$/.test(full), x, y, colours: [] }));
  assert.equal(emptyAt(rows(['sky', [0, 100], [0, 50]], ['sea', [0, 100], [50, 100]])).share, 0); assert.equal(emptyAt(rows(['sky', [-20, 130], [0, 100]])).share, 0);
  const hole = emptyAt(rows(['sky', [0, 100], [0, 50]], ['sea', [0, 60], [50, 100]], ['sea, first', [0, 100], [50, 100]])); assert.deepEqual([hole.x, hole.y, hole.share], [[60, 100], [50, 100], 20], 'the first frame does not fill the last one');
  assert.equal(emptyAt(rows(['caption', [0, 100], [0, 100]], ['source line', [0, 100], [0, 100]])).share, 100, 'words are no place');
  assert.equal(standsOut(['#838d99', '#2a3540'], ['#3a4550', '#27303a']), true); assert.equal(standsOut(['#838d99', '#2a3540'], ['#7f8993', '#2c3742']), false); assert.equal(standsOut(['#c03030', '#802020'], ['#308048', '#205a30']), true, 'as light, but red on green');
  const told = (from, to, where) => { assert.ok(boat.includes(from), from); return checkScript('boat', boat.replace(from, to), { last: true })[where].join('\n'); };
  assert.match(told('| clouds | 0–100 | 0–32 | #826c69', '| clouds | 0–40 | 0–32 | #826c69', 'errors'), /beat 3: First and last frame: nothing in the table stands at x 40–100, y 0–26 \(16 %/);
  assert.match(told('| water | 0–100 | 55–100 | #a98c74 #373936 |', '| water | 0–100 | 55–100 | #ecccb4 #a08670 |', 'warnings').replace(/glitter/g, ''), /beat 3.*"boat" hardly stands out/);
  const blind = checkScript('boat', boat.replace(/\b[Ee]yes?\b/g, 'lens'), { last: true }).warnings.filter(w => /where does the eye go/.test(w)); assert.equal(blind.length, 3, 'every beat says where the eye goes');
});
test('script: the reason why the lens alone moves', () => {
  assert.deepEqual(lensAlone('x\nCamera alone, beat 2: we climb as high as the water stood\n**Camera alone, beats 4 and 5:** the way down is the sentence\n'), { 2: 'we climb as high as the water stood', 4: 'the way down is the sentence', 5: 'the way down is the sentence' });
  assert.deepEqual(lensAlone('The camera alone moves in beat 2.'), {});
});
test('a beat in which only the lens moves', () => {
  const ripples = [[.258, .49], [.007, .03], [.006, .04]];
  assert.equal(lensOnly(ripples, true), .04); assert.equal(lensOnly(ripples), null, 'in a later beat the first second counts'); assert.equal(lensOnly([[.01, .05], [.02, .31]]), null); assert.equal(lensOnly([]), null);
});
test('our picture beside the target', () => {
  const day = { lines: .24, top: .09, middle: .36, bottom: .26, quiet: .13, focus: .26, mean: .54, dark: .12, light: .92, strong: .29, warm: .16, green: .18 }, night = { ...day, mean: .12, dark: .01, light: .3 };
  assert.equal(hourOf(day), 'day'); assert.equal(hourOf(night), 'night');
  const even = differ({ ...day, focus: .1, mean: .5 }, day, true); assert.equal(even[0].key, 'focus'); assert.match(even[0].say, /No place stands out/);
  assert.ok(differ(night, day, true).some(d => d.key === 'mean')); assert.ok(!differ(night, day, false).some(d => ['mean', 'dark', 'light', 'strong', 'warm', 'green'].includes(d.key)), 'at another hour only the outlines count');
});
test('script: a thing that carries type names the face and its weight', () => {
  const with_ = row => checkScript('boat', boat.replace(/(## Things[\s\S]*?\n\|[ :-]+\|[^\n]*\n)/, '$1' + row + '\n'), { last: true }).warnings.join('\n');
  const row = (made, size) => '| milestone | solid | ' + made + ' | ' + size + ' | It tells the walker how far the town is, without it the road has no measure | stays |';
  assert.match(with_(row('one rounded box, digits printed on it', '1; 80 cm high')), /milestone.*typeface/); assert.match(with_(row('one rounded box', '1; 80 cm high, number printed on the front')), /milestone.*typeface/);
  assert.doesNotMatch(with_(row('one rounded box, digits in the display face, light', '1; 80 cm high')), /typeface/); assert.doesNotMatch(with_(row('one rounded box of stone', '1; 80 cm high')), /typeface/);
});
test('script: captions fit into their boxes, sizes follow the unit of the plan', () => {
  assert.ok(Math.abs(wordWidth('Each link was two bars.', 66) - 47) < 1, 'as measured in the browser'); assert.equal(captionFit('Each link was two bars. / There was no third.', 66, 48, 2), ''); assert.match(captionFit('Each link was two bars. / There was no third.', 80, 48, 2), /"Each link was two bars\." is 57 % .* Take 67 px/);
  assert.match(captionFit('Same beds, same rain, half the water.', 90, 40, 2), /needs \d+ % of the width for 2 lines/); assert.equal(captionFit('Same beds, same rain, half the water.', 60, 45, 2), '');
  assert.deepEqual(['1 unit is 1 m. x to the right', '1 unit is 1 cm', '1 unit is 10 cm, because', '1 unit is about 3 cm', '1 unit is 1 inch (2.54 cm)', 'Percent of the sheet'].map(metresOf), [1, .01, .1, .03, .0254, 1]);
  const s = readScript('# a\n**Units:** 1 unit is 1 cm. x to the right\n\n## Plan\n\n| Thing | x, y, z | Size | Note |\n|---|---|---|---|\n| reel | 0, 0, 0 | 38 cm | |\n| table | 0, 0, 0 | 120 × 70 × 60 | |\n'); assert.deepEqual([...places(s).values()].map(p => p.size.map(Math.round)), [[38, 38, 38], [120, 70, 60]]);
});
test('script: a caption box one line high holds one line', () => {
  const swarm = readFileSync('docs/original/swarm.md', 'utf8'), wide = swarm.replace(/Caption x 6–93, y 9–18, one line, \d+ px/, 'Caption x 6–93, y 9–18, 108 px');
  assert.match(checkScript('swarm', wide, { last: true }).errors.join(), /beat 2: Words and sound: .*Take (?:8\d|9\d) px/); assert.deepEqual(checkScript('swarm', swarm, { last: true }).errors, []);
});
test('script: the numbers of a script run as they are', () => {
  const D = scriptData(boat), s = readScript(boat); assert.equal(D.beats.length, 3); assert.equal(D.unit, metresOf(s.head.units));
  for (const [i, b] of D.beats.entries()) { assert.ok(b.camera.length >= 1, 'beat ' + (i + 1)); b.camera.forEach((r, k) => { assert.equal(r.length, 4); assert.ok(r[0] <= b.seconds + 1e-6 && (!k || r[0] > b.camera[k - 1][0])); assert.ok(r[1].length === 3 && r[2].length === 3 && r[3] > 0); }); }
  const first = way(s.beats[0])[0]; assert.deepEqual(D.beats[0].camera[0].slice(1), [first.at, first.look, first.angle]);
  const [n, p] = [...places(s)][0]; assert.deepEqual(D.places[n].size, p.size); assert.equal(D.places[n].body, 'solid');
  const w = D.beats[2].words; assert.equal(w.size, 71); assert.equal(w.x, Math.round(6 * 19.2)); assert.ok(w.maxWidth > 1500); assert.equal(D.beats[2].ink, '#e0d7d1'); assert.equal(scriptData(readFileSync('docs/original/calendar.md', 'utf8')).beats[0].words.size, 70);
  // a camera table that runs on past the beat ends at the beat, on its own way
  const long = scriptData('# a\n**Units:** 1 unit is 1 m\n\n## Plan\n\n| Thing | x, y, z | Size | Note |\n|---|---|---|---|\n| box | 0, 0, 0 | 1 × 1 × 1 | |\n\n## Beat 1 · 4 s · "A"\n\n### Camera\n| s | Lens at | Looks at | Angle |\n|---|---|---|---|\n| 0 | 0, 1, 10 | 0, 0, 0 | 40° |\n| 8 | 0, 1, 2 | 0, 0, 0 | 40° |\n\n## Beat 2 · 3 s · "B"\n\n### Camera\nAs beat 1.\n');
  assert.deepEqual(long.beats[0].camera, [[0, [0, 1, 10], [0, 0, 0], 40], [4, [0, 1, 6], [0, 0, 0], 40]]); assert.deepEqual(long.beats[1].camera, [[0, [0, 1, 6], [0, 0, 0], 40]]);
  const code = codeScript('boat', boat); assert.match(code, /spec\.script/); assert.match(code, /kit\.track\(S, spec\.beats/); assert.match(code, /'boat'/); assert.doesNotThrow(() => new Function('return ' + code));
  const flat = codeScript('loop', readFileSync('docs/original/loop.md', 'utf8')); assert.match(flat, /kit\.flat\(S/); assert.match(flat, /red block/); assert.doesNotMatch(flat, /kit\.track/); assert.doesNotThrow(() => new Function('return ' + flat));
});
test('script: every script of the reference holds the rules', () => {
  const sheets = new Set(['office', 'loop', 'questions']), all = readdirSync('docs/original').filter(f => /\.md$/.test(f) && f !== 'scheme.md').map(f => f.slice(0, -3)); assert.ok(all.length >= 12, all.join());
  for (const id of all) assert.deepEqual(checkScript(id, readFileSync('docs/original/' + id + '.md', 'utf8'), { flat: sheets.has(id), last: true }).errors, [], id);
});
test('script: the first table of a field counts, a further one with its own head is free', () => {
  const more = boat.replace(/\n## Beat 1/, '\nThe letters on the hull:\n\n| Drawing | Row 1 |\n|---|---|\n| bow | three marks |\n\n## Beat 1'); assert.notEqual(more, boat);
  assert.deepEqual(checkScript('boat', more, { last: true }).errors, []); assert.ok(readScript(boat).things.length > 5); assert.equal(readScript(more).things.length, readScript(boat).things.length);
  const torn = boat.replace(/(## Things\n(?:\|.*\n){4})/, '$1\n'); assert.notEqual(torn, boat); assert.equal(readScript(torn).things.length, readScript(boat).things.length, 'an empty line inside a table does not lose the rows below it');
});
test('script: names, bodies, the lens as arithmetic', () => {
  assert.equal(bodyOf('a chain of steel bars, two to a link'), 'chain'); assert.equal(bodyOf('the map of a bridge'), null); assert.equal(bodyOf('a photo of two men'), null); assert.equal(bodyOf('one word'), null); assert.equal(bodyOf('a drawing of a bridge'), 'bridge', 'a drawing is no excuse'); assert.equal(bodyOf('a suspension bridge with labels'), 'bridge'); assert.equal(bodyOf('shadow of the tree'), null);
  const [l] = readStates('- the cup, spoons: leave by the camera', [{ thing: 'cup' }, { thing: 'spoon' }]); assert.deepEqual([l.names, l.verb, l.how], [['cup', 'spoon'], 'leaves', 'camera']);
  // the leaves of a tree are no way out of the picture; and the head of a sheet is paper
  const say = t => readStates('- tree: ' + t, [{ thing: 'tree' }])[0]; for (const t of ['changes from bare to leaf, small leaves come out of the twigs', 'stays, its leaves turn', 'changes: leaves fall from the crown']) assert.equal(say(t).gone, false, t);
  for (const [t, how] of [['moves to the right and leaves by the camera', 'camera'], ['changes colour, then leaves', null], ['stays until 4 s, leaves with the cut', 'cut'], ['moves; leaves by action at 3 s', 'action']]) assert.deepEqual([say(t).gone, say(t).goneHow], [true, how], t);
  assert.equal(bodyOf('head of the sheet'), null); assert.equal(bodyOf('foot of the page'), null); assert.equal(bodyOf('head of a hammer'), 'head');
  const cam = { at: [0, 0, 10], look: [0, 0, 0], angle: 90 }; assert.deepEqual(project([0, 0, 0], cam).map(Math.round), [50, 50, 10]); assert.ok(Math.abs(project([0, 10, 0], cam)[1]) < 1e-6); assert.ok(Math.abs(project([16 / 9 * 10, 0, 0], cam)[0] - 100) < 1e-6);
  const b = boxOf({ from: [0, 0, 0], to: [0, 0, 0], size: [2, 2, 0] }, cam); assert.deepEqual(b.y.map(Math.round), [40, 50]); assert.equal(boxOf({ from: [0, 0, 20], to: [0, 0, 20], size: [1, 1, 1] }, cam).out, true);
});
test('script: a deck needs one per scene, the gap test counts, the built scene is measured against it', () => {
  const content = { sequence: ['boat', 'end'], scenes: { boat: { module: 'a.js', beats: [{ seconds: 4 }, { seconds: 6 }, { seconds: 6 }] }, end: { module: 'b.js', beats: [{}] } } }, files = { boat, 'boat.gaps': null, end: null, 'end.gaps': null }, read = id => files[id] ?? null;
  const r = checkScripts(content, read); assert.deepEqual(r.errors.length, 1); assert.match(r.errors[0], /script\/end\.md: missing/); assert.match(r.warnings.join(), /nobody has read boat with fresh eyes/);
  const gaps = '| Beat | What is missing | What I would guess | Effect on the picture | Closed by |\n|---|---|---|---|---|\n| 1 | how high is the boat | 1 m | large | plan |\n| 2 | colour of the fish | grey | medium |  |\n| 2 | sound | soft | small |  |'; assert.deepEqual(openGaps(gaps), ['colour of the fish']);
  files['boat.gaps'] = gaps; const g = checkScripts(content, read); assert.match(g.errors.join(), /boat\.gaps\.md: 1 gap is open.*colour of the fish/); assert.doesNotMatch(g.warnings.join(), /fresh eyes/);
  // the storyboard check stops the build on them, a gallery of techniques is left alone
  const topic = { ...content, board: { boat: {}, end: {} } }; assert.ok(checkBoard(topic, { read }).errors.some(e => /script\/end\.md: missing/.test(e))); assert.ok(!checkBoard({ ...topic, gallery: true }, { read }).errors.some(e => /^script/.test(e)));
  assert.match(newScript('kettle', { beats: [{ caption: 'It boils.', seconds: 5 }] }, { claim: 'Water needs time.', hero: { what: 'a red kettle' }, world: 'a kitchen' }), /\*\*Claim:\*\* Water needs time\.[\s\S]*\| a red kettle \| solid[\s\S]*## Beat 1 · 5 s · "It boils\."/);
  const s = readScript(boat), part = (name, box, colour) => ({ name, seen: 5, box, colour }), look = parts => ({ views: [{ flat: false, camera: { at: [-.93, 5.72, 7.9], lens: 55 }, parts }] }), one = parts => ({ beats: [{ looks: [] }, { looks: [look(parts)] }, { looks: [] }] });
  const right = [part('boat', [59, 11, 83, 42], ['#cac2b6', '#3a625e']), part('chain', [58, 35, 62, 77], ['#449489', '#095d53'])], said = parts => compareScript('boat', boat, one(parts)).join('\n'); assert.equal(s.beats[1].n, 2);
  assert.doesNotMatch(said(right), /boat|chain/); assert.match(said([part('boat', [20, 11, 44, 42], ['#cac2b6', '#3a625e']), right[1]]), /beat 2, boat: planned x 59–83.*stands at x 20–44/); assert.match(said([part('boat', [59, 11, 83, 42], ['#6b4a2a', '#2a1a10']), right[1]]), /boat: planned #cac2b6 on the light side, is #6b4a2a, darker/); assert.match(said([right[1]]), /boat: planned at.*no part of the scene/);
  // a grey that turned brown is a small step in numbers and a large one for the eye; the sheet of colours says so for things that are no part of their own
  const painted = c => ({ beats: [{ looks: [{ ...look(right), fine: Array(32 * 18).fill(c) }] }, { looks: [] }, { looks: [] }] }); assert.match(compareScript('boat', boat, painted('#5a4a38')).join('\n'), /beat 1, clouds: planned #4a5560 on the light side, is #5a4a38, yellower/); assert.doesNotMatch(compareScript('boat', boat, painted('#485460')).join('\n'), /clouds: planned #4a5560/);
  // the ground reaches further than the row says: that is no mistake. A small thing in the wrong size is one
  assert.doesNotMatch(said([...right, part('sea bed', [0, 40, 100, 100], ['#5fc4ae', '#25766a'])]), /sea bed: planned x/); assert.match(said([...right, part('anchor', [10, 74, 22, 100], ['#1d7f6f', '#03564e'])]), /anchor: planned x/);
  assert.equal(readScript(boat.replace('## Beat 1 · 4 s', '## Beat 1 · .5 s')).beats[0].seconds, .5);
});
test('script: a beat with a source says where the source line stands', () => {
  const facts = [{ id: 'depth', value: 4, source: 'Harbour office', year: 2020 }], beats = readScript(boat).beats.map((b, i) => ({ caption: b.caption, seconds: b.seconds, ...(i === 1 ? { fact: 'depth' } : {}) }));
  const topic = { facts, sequence: ['boat'], scenes: { boat: { module: './boat.js', beats } } }, read = t => id => id === 'boat' ? t : null, about = r => r.errors.filter(e => /source line/.test(e));
  assert.equal(about(checkScripts(topic, read(boat))).length, 1, 'the source comes from the fact, the script does not mention it'); assert.match(about(checkScripts(topic, read(boat)))[0], /beat 2.*Harbour office, 2020/);
  let n = 0; const told = boat.replace(/(### Words and sound\n)/g, m => ++n === 2 ? m + 'Below the caption the source line, 24 px. ' : m); assert.equal(about(checkScripts(topic, read(told))).length, 0);
});
test('script: the frame table is filled from plan and lens, and the checker agrees with what was filled', () => {
  const film = readFileSync('skill/cinema-deck/examples/bridges/script/film.md', 'utf8'), wrong = t => checkScript('film', t).errors.filter(e => /By the plan and the camera|needs a number/.test(e));
  const bare = film.replace(/^(\| ladder \|) \d+–\d+ \| \d+–\d+ \|/gm, '$1  |  |'); assert.notEqual(bare, film); assert.ok(wrong(bare).length);
  const full = fillFrames(bare); assert.deepEqual(wrong(full.text), []); assert.ok(full.filled >= 1); assert.match(full.text, /^\| ladder \| [\d.]+–[\d.]+ \| [\d.]+–[\d.]+ \| #6f6358/m);
  const same = (a, b) => a.split('\n').filter((l, i) => l !== b.split('\n')[i]).every(l => /^\| ladder/.test(l)); assert.ok(same(film, full.text), 'only the empty cells change');
  assert.equal(fillFrames(film).text, film, 'numbers that stand there are not touched');
  const moved = film.replace(/^(\| ladder \|) \d+–\d+ \| \d+–\d+ \|/gm, '$1 90–99 | 1–5 |'); assert.ok(wrong(moved).length); assert.deepEqual(wrong(fillFrames(moved, { all: true }).text).filter(e => /ladder/.test(e)), []);
});

test('script: the example in the guide holds its own rules', async () => {
  const dir = new URL('../skill/cinema-deck/', import.meta.url), text = f => readFile(new URL(f, dir), 'utf8'), guide = await text('references/script.md'), chain = await text('examples/bridges/script/chain.md');
  assert.match(guide, /\]\(\.\.\/examples\/bridges\/script\/chain\.md\)/); assert.deepEqual(checkScript('chain', chain, { last: true }).errors, []); assert.deepEqual(openGaps(await text('examples/bridges/script/chain.gaps.md')), []);
  // a thing that comes with the cut and stands still is measured against plan and lens as well; what is partly hidden may show less, but not elsewhere
  const said = (from, to) => { assert.ok(chain.includes(from), from); return checkScript('chain', chain.replace(from, to), { last: true }).errors.join('\n'); };
  assert.match(said('| back chain | 65–100 | 2–31 |', '| back chain | 5–40 | 2–31 |'), /beat 1: First and last frame, "back chain" stands at/); assert.match(said('| joint | 59–78 | 63–87 |', '| joint | 59–78 | 23–47 |'), /"joint" stands at/);
  // a bridge that runs past the lens begins at the edge of the picture, it is not behind us
  assert.match(said('| second bridge | 46–100 | 0–58 |', '| second bridge | 5–40 | 0–58 |'), /beat 3: First and last frame, "second bridge" stands at/);
});
test('x-ray: what runs from when to when', () => {
  const line = Array.from({ length: 11 }, (_, i) => ({ t: 2 + i * .5, camera: null, state: { 4: { on: true, at: i < 4 ? '0,0,0' : i < 7 ? (i - 3) + ',0,0' : '3,0,0', name: 'boat', n: 1, u: {} } } })), t = timeline(line, 2).find(x => /place/.test(x.what)); assert.match(t.what, /#4 boat place/); assert.deepEqual(t.runs, [[1.5, 3]]); assert.deepEqual([t.first, t.last], ['0, 0, 0', '3, 0, 0']);
});

test('storyboard and review: daylight, cuts, endings, lamps', () => {
  const scene = (world, i) => ({ claim: 'x', hero: { what: 'a red kettle ' + i, made: 'print', why: 'a b c d e f' }, world, render: { how: ['scanned', 'print', 'landscape'][i % 3], why: 'x', proves: 'ratio' }, link: { word: 'so', carries: 'kettle' }, beats: [{ frame: 'x', change: 'it falls' }] });
  const told = (worlds, cut) => checkBoard({ sequence: worlds.map((_, i) => 's' + i), facts: [], scenes: Object.fromEntries(worlds.map((_, i) => ['s' + i, { module: 's.js', beats: [{}], ...(cut && i === 2 ? { transition: cut } : {}) }])), board: Object.fromEntries(worlds.map((w, i) => ['s' + i, scene(w, i)])) }).warnings.join('\n');
  const night = 'a street at night', day = 'a beach at noon';
  assert.match(told([night, day, 'a dark hall', night]), /3 of 4 scenes are set in the dark/); assert.doesNotMatch(told([night, night, day, night]), /set in the dark/, 'a printed sheet with a lamp on it is no dark room'); assert.doesNotMatch(told([night, day, night, day]), /set in the dark/);
  assert.match(told([day, day, day, day]), /all 3 cuts only dissolve/); assert.doesNotMatch(told([day, day, day, day], 'slam'), /cuts:/);
  const window = scene('a street at noon', 0); window.beats = [{ frame: 'a lit window with a head at a desk', change: 'x' }]; assert.doesNotMatch(checkBoard({ sequence: ['a', 'b', 'c', 'd'], facts: [], scenes: Object.fromEntries(['a', 'b', 'c', 'd'].map(k => [k, { module: 's.js', beats: [{}] }])), board: { a: window, b: window, c: window, d: window } }).warnings.join('\n'), /things on a table/, 'a desk behind a window is no tabletop scene');
  const frame = (s, mean, area) => ({ scene: s, mean, hero: { area } });
  assert.match(row(['a', 'b', 'c', 'd'].map(s => frame(s, .2, .3))).join(), /dark deck: none of 4/); assert.deepEqual(row(['a', 'b', 'c', 'd'].map((s, i) => frame(s, i < 2 ? .5 : .2, .3))), []);
  assert.match(row([frame('a', .5, .3), frame('b', .5, .3), frame('c', .5, .3), frame('d', .5, .2), frame('d', .5, .04)]).join(), /ending/);
  assert.match(handMade('x', "const m = kit.model(S, 'desk-lamp', {}); kit.lamps(S, [{ at: [0, 1, 0] }]);").join(), /placed by hand/); assert.deepEqual(handMade('x', "const m = kit.model(S, 'desk-lamp', {}); kit.lamps(S, [{ in: m }]);"), []);
  assert.deepEqual(handMade('x', "const m = kit.model(S, 'torch', {}), L = kit.lamps(S, [{ at: [0, 1, 0] }]); L.set(0, { at: m.position.toArray() });"), [], 'the light goes where the lamp goes');
  assert.match(handMade('x', 'u.uGap.value = gap; u.uLit.value = 1;   // the light comes on u.uCold.value = sm(.4, .8, p); u.uSnow.value = sm(1, 2, d);').join(), /code stands behind/, 'also with two dots');
  assert.doesNotMatch(handMade('x', "m.fragmentShader = f.replace('//PAINT', 'c+=glow*uHome; k=mix(k,d,uDay);');").join(), /code stands behind/, 'a mark in a text is no remark');
});

test('a quote states its number', () => {
  for (const [q, v] of [['still costs the industry $6.3 billion annually', 6300000000], ['24 million bags', 24000000], ['one in four adults', 25], ['reduced a three-minute task', 3], ['no earlier than 8:30 am', 8.5], ['Cheese,2010,23.88', 23.88], ['a third of pupils', 1 / 3], ['30,000 steps', 30000], ['0.24 of all cases', 24]]) assert.ok(states(q, v), q);
  for (const [q, v] of [['Failed to load', 16], ['Tagging error', 4], ['in 2025 it fell again', 18]]) assert.ok(!states(q, v), q);
});

test('metrics rules', () => {
  assert.deepEqual(judge({ mean: .45, p5: .15, p95: .85, contrast: .78, haze: .2, clip: .01, saturation: .3 }), []);
  assert.deepEqual(judge({ mean: .6, p5: .5, p95: .7, contrast: .3, haze: .8, clip: 0, saturation: .1 }).map(m => m.key), ['flat', 'veil', 'no-darks']);
  const sharp = { mean: .45, p5: .15, p95: .85, contrast: .78, haze: .2, clip: .01, saturation: .3 };
  assert.deepEqual(judge({ ...sharp, crisp: .6 }).map(m => m.key), ['soft']);
  assert.deepEqual(judge({ ...sharp, crisp: .9 }), []); assert.deepEqual(judge({ ...sharp, tags: [{ text: 'x', contrast: 9, size: 40, print: true, cross: .2 }, { text: 'y', contrast: 2.4, size: 40, print: true, cross: 0 }, { text: 'z', out: true, size: 20, print: true }] }).map(m => m.key), ['label-cross'], 'printed words'); assert.deepEqual(judge({ ...sharp, crisp: .6 }, 'flat'), [], 'posters are flat on purpose');
  assert.deepEqual(judge({ ...sharp, changed: .03 }).map(m => m.key), ['same']); assert.deepEqual(judge({ ...sharp, changed: .03 }, 'still'), []); assert.deepEqual(judge({ ...sharp, changed: .2, tags: [{ text: 'x', contrast: 5, size: 20 }, { text: 'y', contrast: 2, size: 34 }] }).map(m => m.key), ['label', 'label-small']);
});

const sceneDocs = await readFile('skill/cinema-deck/references/custom-scenes.md', 'utf8');
const flatDocs = await readFile('skill/cinema-deck/references/flat.md', 'utf8'), offered = await readFile(dir + 'new-scene.mjs', 'utf8'), flatGallery = await readFile(dir + 'example-flat.json', 'utf8');
const soundDocs = await readFile('skill/cinema-deck/references/sound.md', 'utf8'), levels = JSON.parse(await readFile(dir + 'sound.levels.json', 'utf8')), soundSchema = JSON.parse(await readFile(dir + 'sound.schema.json', 'utf8'));
test('sound book: every part is described, balanced, documented and in the schema', () => {
  const c = catalogue({ title: 'T' }), own = Object.keys(c.FX).filter(n => !n.startsWith('_')), book = Object.entries(BOOK.EFFECTS).filter(([g]) => g !== 'from the reference').flatMap(([, l]) => l);
  assert.deepEqual([...book].sort(), own.sort());
  for (const [kind, made] of [['PLACES', c.PLACES], ['SONGS', c.SONGS], ['SCHEMES', c.SCHEMES]]) { assert.deepEqual(Object.keys(BOOK[kind]).sort(), Object.keys(made).sort()); for (const n of Object.keys(made)) assert.ok(soundDocs.includes('`' + n + '`'), 'sound.md does not mention ' + n); }
  assert.deepEqual(Object.keys(BOOK.MOODS), c.MOODS);
  assert.deepEqual(soundSchema, JSON.parse(JSON.stringify(schema())), 'run sounds.mjs --schema');
  for (const bed of Object.keys(BEDS)) assert.ok(levels.reference[bed]?.lufs < -15, bed);
  for (const [n, k] of Object.entries(levels.trims)) assert.ok(k >= .35 && k <= 2.2 && (BOOK.SONGS[n] || BOOK.SCHEMES[n]), n);
});

test('sound: the theme belongs to the title', () => {
  const tune = t => catalogue({ title: t }).theme.join(' ');
  assert.equal(tune('Eat Vegan'), tune('Eat Vegan')); assert.notEqual(tune('Eat Vegan'), tune('Night Trains'));
  for (const t of ['A', 'Night Trains', 'Zukunft', '…']) { const n = catalogue({ title: t }).theme; assert.equal(n.length, 16); assert.ok(n.filter(Boolean).length >= 5); assert.ok(n.every(Number.isFinite)); }
});

test('sound: cues, unknown names, homemade sound', () => {
  assert.deepEqual(cuesIn("ctx.sfx('cluck'); cues.update(s, [[p > 0, 'plate', { gain: 1 }], ...ten.map((_, i) => [p > i, 'tap', { pan: 'x' === y ? 1 : 0 }]), [q, 'page']]); const list = ['bar', 'chart'];"), ['cluck', 'plate', 'tap', 'page']);
  const c = { title: 'T', sequence: ['a', 'b'], scenes: { a: { module: 'a.js', sound: { scheme: 'climb', place: 'field' }, beats: [{ music: 'hint' }, { room: .2 }] }, b: { module: 'b.js', sound: { song: 'stroll' }, beats: [{}] } } }, code = x => new Map([['a', { expression: x }]]);
  assert.deepEqual(checkSound(c, code("ctx.sfx('plate')")), { errors: [], warnings: [] });
  assert.match(checkSound(c, code("ctx.sfx('plat')")).errors.join(), /Did you mean "plate"/);
  assert.match(checkSound(c, code('new AudioContext()')).errors.join(), /makes its own sound/);
  c.scenes.b.sound.scheme = 'dawn'; assert.match(checkSound(c).errors.join(), /not both/); delete c.scenes.b.sound.scheme;
  c.scenes.b.sound.song = 'strol'; assert.match(checkSound(c).errors.join(), /Did you mean "stroll"/); c.scenes.b.sound.song = 'stroll';
  const conf = soundConf(c, code("ctx.sfx('plate')")); assert.ok(conf.use.includes('plate') && conf.use.includes('chirp') && conf.use.includes('bass')); assert.deepEqual(conf.scenes.a.rooms, [1, .2]);
  assert.equal(soundConf({ title: 'T', sequence: ['office'], scenes: { office: { beats: [{}] } } }), null);
});

test('sound: loudness is measured like a meter does', () => {
  const n = 48000 * 8, tone = Float32Array.from({ length: n }, (_, i) => .1 * Math.sin(2 * Math.PI * 997 * i / 48000)), m = measure(tone, tone);
  assert.ok(Math.abs(m.lufs + 20) < .3, 'a 997 Hz sine at 0.1 on both channels is -20 LUFS, got ' + m.lufs); assert.equal(m.width, 0); assert.equal(m.bad, 0);
});

test('own sounds: a WAV is read, cut, brought to the loudness of the book', async () => {
  // half a second of nothing, a decaying 440 Hz tone of one second on the left, nothing after it; 24 bit, 44.1 kHz, two channels
  const rate = 44100, n = rate * 3, b = Buffer.alloc(44 + n * 6); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 6, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * 6, 40);
  for (let i = 0; i < n; i++) { const s = i / rate - .5, v = s > 0 && s < 1 ? .2 * Math.sin(2 * Math.PI * 440 * s) * Math.exp(-3 * s) : 0; b.writeIntLE(Math.round(v * 8388607), 44 + i * 6, 3); }
  const top = x => x.reduce((m, v) => Math.max(m, v), -1), w = readWav(b); assert.equal(w.rate, rate); assert.equal(w.channels.length, 2); assert.ok(Math.abs(top(w.channels[0]) - .2) < .01); assert.equal(top(w.channels[1]), 0);
  const s = packSound(w), back = unpack(s.data); assert.ok(s.seconds > .9 && s.seconds < 1.1, 'silence before and after is cut, got ' + s.seconds); assert.ok(top(back) > .98 && top(back) <= 1); assert.ok(s.gain > .02 && s.gain < .6);
  let up = 0; for (let i = 241; i < 12241; i++) if (back[i - 1] < 0 && back[i] >= 0) up++; assert.ok(Math.abs(up - 220) < 4, 'half a second still holds 220 waves, got ' + up);
  const short = packSound(w, .3); assert.ok(Math.abs(short.seconds - .3) < .01 && Math.abs(unpack(short.data).at(-1)) < .02, 'seconds cuts it and lets it end softly, got ' + short.seconds); assert.match(checkOwn({ pen: { file: 'a.wav', hear: 'a pen on paper', from: 'made with earshot', seconds: 20 } }).join(' '), /seconds/);
  assert.throws(() => readWav(Buffer.from('ID3 this is an mp3 with a wrong name, long enough to be looked at')), /not a WAV/); assert.throws(() => packSound({ rate, channels: [new Float32Array(rate)] }), /silent/);
});

test('own sounds: every one says what it is and where it comes from', () => {
  const deck = own => ({ title: 'T', sound: { own }, sequence: ['a'], scenes: { a: { module: 'a.js', sound: { scheme: 'climb', place: 'field' }, beats: [{}] } } }), code = new Map([['a', { expression: "ctx.sfx('icebreak')" }]]), all = own => checkSound(deck(own), code), good = { file: 'sounds/ice.wav', hear: 'ice cracking on a lake', from: 'made with earshot, ice/crack' };
  assert.match(checkSound(deck(undefined), code).errors.join(), /no effect "icebreak"/); assert.deepEqual(all({ icebreak: good }), { errors: [], warnings: [] });
  assert.match(all({ icebreak: { ...good, hear: undefined } }).errors.join(), /own\.icebreak\.hear/); assert.match(all({ icebreak: { ...good, from: undefined } }).errors.join(), /own\.icebreak\.from/); assert.match(all({ icebreak: { ...good, file: 'sounds/ice.mp3' } }).errors.join(), /WAV/); assert.match(all({ 'Ice Break': good }).errors.join(), /small letters/);
  assert.match(all({ icebreak: { ...good, from: { name: 'Ice', author: 'A', licence: 'CC BY-NC 4.0', url: 'https://example.org/ice' } } }).errors.join(), /NC/); assert.match(all({ icebreak: { ...good, from: { name: 'Ice', licence: 'CC BY 4.0' } } }).errors.join(), /author/); assert.deepEqual(all({ icebreak: { ...good, from: { name: 'Ice', author: 'A', licence: 'CC0', url: 'https://example.org/ice' } } }).errors, []);
  assert.match(all({ icebreak: good, bell2: good }).warnings.join(), /bell2.*no scene plays it/); assert.match(checkOwn({ bang: { ...good, file: Array(7).fill('a.wav') } }).join(), /six/);
  const c = catalogue({ title: 'T' }), conf = soundConf(deck({ icebreak: good }), code, {}, { icebreak: { gain: .2, data: ['AAAA'] } }); assert.deepEqual(conf.own, { icebreak: { gain: .2, data: ['AAAA'] } }); assert.ok(!conf.use.includes('icebreak')); assert.ok(!c.FX.icebreak);
});

test('listening: every effect that copies something real has a sentence', () => {
  const all = Object.values(BOOK.EFFECTS).flat(); for (const n of Object.keys(BOOK.HEARD.effects)) assert.ok(all.includes(n), n); assert.deepEqual(Object.keys(BOOK.HEARD.places).sort(), Object.keys(BOOK.PLACES).sort());
  const said = Object.values(BOOK.HEARD.effects); assert.equal(new Set(said).size, said.length, 'two effects with the same sentence'); assert.equal(heardAs({ rank: 1, z: 3.4 }), 'clear'); assert.equal(heardAs({ rank: 3, z: 2.1 }), 'close'); assert.equal(heardAs({ rank: 1, z: .4 }), 'unclear'); assert.equal(heardAs({ rank: 20, z: 1 }), 'unclear');
  const rows = [{ name: 'a', file: '1', z: 1, rank: 9 }, { name: 'b', file: '2', z: 3, rank: 1 }, { name: 'c', file: '3', z: 3.2, rank: 2 }]; assert.equal(best(rows).file, '2', 'the rank counts before the score');
});

test('sound and picture: an event without a sound, a sound without an event', () => {
  const quiet = Array(24).fill(.02), curve = [...quiet]; curve[8] = .5; curve[9] = .6; const row = cues => ({ step: .25, curve, peak: .5, rest: .02, cues });
  assert.deepEqual(soundOnPicture(row([[2.25, 'slam', {}]])), []); assert.match(soundOnPicture(row([[4.75, 'slam', { gain: .8 }]])).join(), /largest movement.*2\.\d s.*no effect/); assert.match(soundOnPicture(row([[2.25, 'slam', {}], [5, 'boom', { gain: .9 }]])).join(), /boom at 5\.0 s.*stands still/);
  assert.deepEqual(soundOnPicture({ step: .25, curve: curve.map((v, k) => k > 18 && k < 24 ? .05 : v), peak: .5, rest: .02, cues: [[2.25, "slam", {}], [5, "splash", { gain: .8 }]] }), [], "a splash that is small in the picture is still something");
  assert.deepEqual(soundOnPicture(row([[2.25, 'slam', {}], [5, 'tick', { gain: .3 }]])), [], 'a quiet sound may stand alone'); assert.deepEqual(soundOnPicture({ step: .25, curve: quiet, peak: .02, rest: .02, cues: [] }), [], 'a still beat needs none'); assert.deepEqual(soundOnPicture({ step: .25, curve, peak: .5, rest: .02 }), [], 'an old deck reports no cues');
});

const worldNames = (await readdir(dir + 'scenes/worlds')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
const fogFile = await readFile('skill/cinema-deck/examples/bridges/scenes/fog.js', 'utf8');
const worldCode = new Map(); for (const w of worldNames) worldCode.set(w, await readFile(dir + 'scenes/worlds/' + w + '.js', 'utf8'));
const guide = await readFile(dir + '../../references/worlds.md', 'utf8'), maker = await readFile(dir + 'new-scene.mjs', 'utf8');
test('flat: every template is documented, offered and in the gallery', () => {
  for (const name of ['mechanism', 'poster', 'breakout', 'montage', 'sheet']) { assert.ok(flatDocs.includes('scenes/' + name + '.js'), name + ' in flat.md'); assert.ok(offered.includes("'" + name + "'"), name + ' in new-scene.mjs'); assert.ok(flatGallery.includes('/' + name + '.js'), name + ' in example-flat.json'); }
  for (const call of ['kit.measure', 'kit.note', 'kit.frame', 'kit.fly', 'kit.pages', 'kit.drawing', 'kit.type', 'T.fill', 'T.rings', 'T.stepped', 'T.wall', 'T.each', 'F.shader', 'F.poster', 'F.print', 'F.flight', 'F.mesh']) assert.ok(flatDocs.includes(call), call + ' in flat.md');
});
test('worlds: every one is documented, offered and plays known sounds', () => {
  assert.ok(worldNames.length >= 11);
  for (const w of worldNames) {
    assert.match(worldCode.get(w), /^\/\/ World "[a-z]+"[\s\S]*?\/\/ options: /, w + '.js needs a first comment with its options');
    assert.ok(guide.split('| `' + w + '`').length > 2, w + ' is missing in a table of references/worlds.md'); assert.ok(maker.includes("'" + w + "'"), 'new-scene.mjs does not offer ' + w);
    const c = { title: 'T', sequence: [w], scenes: { [w]: { module: w + '.js', beats: [{}, {}, {}] } } }; assert.deepEqual(checkSound(c, new Map([[w, { expression: worldCode.get(w) }]])).errors, [], w);
    const b = checkBoard({ sequence: [w], scenes: c.scenes, facts: [], board: { [w]: { render: { how: 'traced', world: w } } } }, { models: {} }); assert.ok(!b.errors.some(e => /render\.world/.test(e)), 'board.mjs does not know ' + w);
  }
});

// Two woods that shared one crown read each other's colours: the colours of the copies live in the attributes of the body.
test('kit.living.dome: one band of cloud is four numbers, [] is none, and a list of bands is refused instead of a grey sky', () => {
  const any = class { compose() { return this; } set() { return this; } }, THREE = new Proxy({}, { get: (o, k) => o[k] || any }), living = cinemaLiving({}, { THREE }), sky = streaks => living.dome({ world: { add() {} } }, { streaks });
  assert.throws(() => sky([[0, 20, 60, 14], [40, 30, 20, 5]]), /one band of four numbers/); assert.throws(() => sky([0, 20, 60]), /one band of four numbers/);
  for (const good of [[], [0, 20, 60, 14]]) try { sky(good); } catch (e) { assert.doesNotMatch(e.message, /one band/); }
});

test('kit.living: two sets of copies of one body keep their own colours', () => {
  class Body { constructor() { this.attributes = {}; } setAttribute(k, v) { this.attributes[k] = v; return this; } clone() { const b = new Body(); b.attributes = { ...this.attributes }; return b; } }
  const any = class { compose() { return this; } set() { return this; } setFromAxisAngle() { return this; } };
  const THREE = new Proxy({ InstancedMesh: class { constructor(geometry, material, count) { Object.assign(this, { geometry, material, count }); } setMatrixAt() {} }, InstancedBufferAttribute: class { constructor(array) { this.array = array; } } }, { get: (o, k) => o[k] || any });
  const living = cinemaLiving({}, { THREE }), S = { world: { add() {} } }, crown = new Body(), look = { isMaterial: true };
  const red = living.copies(S, crown, [[0, 0, 0, 0, 1, 1, 1, '#ff0000']], look), blue = living.copies(S, crown, [[0, 0, 0, 0, 1, 1, 1, '#0000ff']], look);
  assert.deepEqual([...red.geometry.attributes.aLook.array].slice(0, 3), [1, 0, 0]); assert.deepEqual([...blue.geometry.attributes.aLook.array].slice(0, 3), [0, 0, 1]);
  assert.equal(crown.attributes.aLook, undefined, 'the body itself stays as it was');
});

test('copies: a template with other values is found, a new motif is not', () => {
  const coins = worldCode.get('coins'), moved = coins.replace(/\d+\.\d+/g, n => (+n * 1.1).toFixed(3)).replace(/'#\w+'/g, "'#123456'");
  assert.equal(nearest(moved).name, 'coins'); assert.match(copied('pile', moved)[0], /still the template "coins"/);
  assert.deepEqual(copied('pile', moved, { render: { unchanged: 'the claim is a sum of money and coins are that money' } }), []);
  assert.equal(copied('pile', moved, { render: { unchanged: 'looks nice' } }).length, 1);
  const map = coins.match(/map\s*:\s*`([\s\S]*?)`/)[1], other = coins.replace(map, worldCode.get('scales').match(/map\s*:\s*`([\s\S]*?)`/)[1]);
  assert.match(copied('mist', fogFile)[0], /examples\/bridges\/fog/); assert.deepEqual(copied('fog', fogFile, {}, 'The smallest thing you saw'), [], 'the example deck itself');
  assert.deepEqual(copied('pile', other), [], 'same light, other thing'); assert.deepEqual(copied('end', worldCode.get('page')), [], 'the page prints the topic\'s own question');
});

test('a quote is looked up on its page', () => {
  const page = pageText('<p>Teens need <b>8&ndash;10</b> hours of sleep, says the panel. Only 27&#46;5&nbsp;% get it.</p><script>const n = 4711;</script>');
  assert.equal(judgeQuote({ value: 10, quote: 'Teens need 8-10 hours of sleep' }, page), 'quote');
  assert.equal(judgeQuote({ value: 27.5, quote: 'Teens need 8–10 hours … 27.5 % get it' }, page), 'quote');
  assert.equal(judgeQuote({ value: 27.5, quote: 'about a quarter of all teenagers in the survey reach the goal' }, page), 'number');
  assert.equal(judgeQuote({ value: 7.5, quote: 'about a quarter of all teenagers in the survey reach the goal' }, page), 'missing', '7.5 is not 27.5');
  assert.equal(judgeQuote({ value: 4711, quote: 'made up from start to end' }, page), 'missing', 'scripts are no text');
  const table = 'Entity,Year,Cow,Chicken,Duck World,2023,298177696,76951160000,4173312000 and 1,200 people were asked in a survey';
  assert.equal(judgeQuote({ value: 76951160000, quote: 'World 2023 the chicken column of it' }, table), 'number');
  assert.equal(judgeQuote({ value: 200, quote: 'two hundred people were asked there' }, table), 'missing', '200 is not 1,200');
});

// kit.flat without a browser: everything that draws is a dummy, the geometry is real
const dummy = () => { const f = function () {}; return new Proxy(f, { get: (o, k) => k === Symbol.toPrimitive ? () => 0 : k === 'children' ? [] : k in o ? o[k] : dummy(), set: (o, k, v) => { o[k] = v; return true; }, construct: () => dummy(), apply: () => dummy() }); };
const flatKit = () => { globalThis.document = { createElement: () => ({ getContext: () => dummy() }) }; const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), S = { pal: {} };
  return cinemaFlat({ headless: true }, { THREE: dummy(), gfx: dummy(), view: { x0: 0, y0: 0, w: 1920, h: 1080 }, clamp, smooth: x => x, FONTS: {} }).flat(S); };
test('the flight through the sheets has no jolt at a sheet', () => {
  const F = flatKit(); for (const slot of [{ x: 1150, y: 480, w: 640, tilt: -.035 }, { x: 1270, y: 330, w: 520, tilt: .14 }, { x: 60, y: 560, w: 460, tilt: -.2 }, { x: 700, y: 520, w: 520, tilt: .035 }]) F.shader('', { slot }); F.cycle = true;
  const cmul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], cdiv = (p, q) => { const n = q[0] ** 2 + q[1] ** 2; return [(p[0] * q[0] + p[1] * q[1]) / n, (p[1] * q[0] - p[0] * q[1]) / n]; };
  // speed of the picture on the screen at a corner, in units per sheet, measured inside one sheet's frame
  const speed = (z, base) => { const e = 1e-3, A = F.look(z, base), B = F.look(z + e, base), q = [960, 540], x = cmul(A.a, q), p = [x[0] + A.b[0] - B.b[0], x[1] + A.b[1] - B.b[1]], r = cdiv(p, B.a); return [(r[0] - q[0]) / e, (r[1] - q[1]) / e]; };
  for (let i = 4; i < 9; i++) { const before = speed(i - 2e-3, i - 1), after = speed(i + 1e-3, i), size = Math.hypot(...after); assert.ok(size > 200, 'the picture moves'); assert.ok(Math.hypot(before[0] - after[0], before[1] - after[1]) < size * .03, 'jolt at sheet ' + i + ': ' + before + ' then ' + after); }
  for (let i = 4; i < 8; i++) { const end = F.look(i + 1 - 1e-7, i), s = F.levels[i % 4].slot; assert.ok(Math.abs(end.b[0] - (s.x + s.w / 2 - 960)) < .1 && Math.abs(end.b[1] - (s.y + s.h / 2 - 540)) < .1 && Math.abs(Math.hypot(...end.a) - s.w / 1920) < 1e-4, 'the flight ends exactly on the card'); }
});
test('wheels placed by F.mesh turn without touching', () => {
  const F = flatKit(), path = one => { const m = 2 * one.r / one.teeth, at = r => (Math.PI * m / 4 * .91 - (r - one.r) * .364) / r, out = []; for (let i = 0; i < one.teeth; i++) for (const [s, r] of [[-1, one.r - 1.05 * m], [-1, one.r + .8 * m], [1, one.r + .8 * m], [1, one.r - 1.05 * m]]) { const a = one.rot + i / one.teeth * 2 * Math.PI + s * at(r); out.push([one.x + Math.cos(a) * r, one.y + Math.sin(a) * r]); } return out; };
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  for (const [teeth, second, dir] of [[24, 12, .6], [17, 31, -1.2], [20, 20, 3]]) for (let k = 0; k < 9; k++) { const one = { x: 0, y: 0, r: 200, teeth, rot: k * .031 }, two = F.mesh(one, second, dir), A = path(one), B = path(two), cx = Math.cos(dir) * 200, cy = Math.sin(dir) * 200; let both = 0;
    assert.ok(Math.abs(two.r / one.r - second / teeth) < 1e-9);
    for (let x = -45; x <= 45; x += 1) for (let y = -45; y <= 45; y += 1) if (inside(A, cx + x, cy + y) && inside(B, cx + x, cy + y)) both++;
    assert.ok(both < 4, teeth + ' and ' + second + ' teeth cut into each other: ' + both + ' of 8281 points'); }
});

const reference = await readFile(dir + 'source.html', 'utf8');
const demo = JSON.parse(await readFile(dir + 'example-qualitative.json', 'utf8'));
test('things that fall come to rest, do not sink into each other and fall the same way every time', () => {
  let seed = 5; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, turn = () => { const q = [rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5], l = Math.hypot(...q); return q.map(v => v / l); };
  const cases = Array.from({ length: 40 }, (_, i) => ({ size: [.7, .5, .25], at: [rnd() - .5, 2 + rnd() * 2, rnd() - .5], quat: turn(), when: i * .1 })), a = cinemaTumble(cases, [], { seconds: 8 }), b = cinemaTumble(cases, [], { seconds: 8 });
  assert.equal(a.resting, 40, 'everything rests'); assert.deepEqual(a.data.slice(-280), b.data.slice(-280)); assert.equal(a.hits.length, 40);
  for (let i = 0; i < 40; i++) { const [, y] = a.at(99, i); assert.ok(y > .115 && y < 2, 'body ' + i + ' lies at ' + y); }
  const balls = Array.from({ length: 60 }, (_, i) => ({ size: [.2, .2, .2], round: true, at: [(rnd() - .5) * .3, 1 + rnd(), (rnd() - .5) * .3], when: i * .05 })), r = cinemaTumble(balls, [], { seconds: 7 });
  for (let i = 0; i < 60; i++) for (let j = 0; j < i; j++) { const p = r.at(99, i), q = r.at(99, j); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > .19, 'balls ' + i + ' and ' + j + ' overlap'); }
  // things that start inside each other part gently, things that are poured wait for room
  const inside = Array.from({ length: 20 }, (_, i) => ({ size: [.7, .5, .25], at: [rnd() * .2, 2 + rnd() * .2, rnd() * .2], quat: turn() })), burst = cinemaTumble(inside, [], { seconds: 3 }), falls = Math.sqrt(2 * 9.81 * 3);
  for (let t = .1; t < 3; t += 1 / 30) for (let i = 0; i < 20; i++) { const p = burst.at(t - 1 / 30, i), q = burst.at(t, i); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 30 < falls, 'body ' + i + ' shoots away at ' + t.toFixed(2)); }
  const poured = cinemaTumble(Array.from({ length: 12 }, () => ({ size: [.7, .5, .25], at: [0, 1, 0], when: .01 })), [], { seconds: 6 }); assert.ok(poured.entered[11] > poured.entered[1] + .3, 'they come in one after the other');
  const stack = cinemaTumble(Array.from({ length: 6 }, (_, i) => ({ size: [.7, .5, .3], at: [0, .25 + i * .5, 0] })), [], { seconds: 3 }); assert.ok(stack.at(3, 5)[1] > 2.7, 'a stack stands');
});
test('every template can be fetched and is described', () => {
  for (const name of ['still', 'place', 'fall', 'crowd', 'valley']) { assert.ok(offered.includes("'" + name + "'"), name + ' in new-scene.mjs'); assert.ok(sceneDocs.includes('scenes/' + name + '.js'), name + ' in custom-scenes.md'); }
});
test('scenes of the reference talk stay out of finished decks', () => {
  assert.throws(() => makeReferenceDeck(reference, { ...demo, rendererDemo: undefined }, new Map(), { draft: true }), /scene of the reference talk/);
});

test('a closing question needs no number, the scenes before it do', () => {
  const beats = [{ caption: 'Where do you look first?', notes: 'n' }, { caption: 'Your turn.', notes: 'n' }];
  const w = lintCaptions({ sequence: ['walk', 'close'], scenes: { walk: { beats }, close: { beats } } }, new Set(['walk', 'close']));
  assert.deepEqual(w.filter(x => /no beat has a number/.test(x)).map(x => x.split(':')[0]), ['walk']);
});

test('a frame that holds only a source line is reported', () => {
  const at = beat => lintCaptions({ sequence: ['a'], scenes: { a: { beats: [{ caption: 'It cost £4 in 2021.', source: 'ONS', notes: 'n' }, { caption: '', source: 'ONS', notes: 'n', ...beat }] } } }, new Set(['a'])).filter(w => /no sentence/.test(w));
  assert.equal(at({}).length, 1); assert.match(at({})[0], /last frame of the talk/); assert.equal(at({ written: 'Say it out loud.' }).length, 0); assert.equal(at({ source: '' }).length, 0);
});

const oak = await readFile('skill/cinema-deck/assets/library/oak.glb'), boulder = await readFile('skill/cinema-deck/assets/library/boulder.glb');
test('shipped models hold nothing that no mesh uses', () => {
  for (const dir of ['skill/cinema-deck/assets/library', 'skill/cinema-deck/examples/bridges/models']) for (const f of readdirSync(dir).filter(n => n.endsWith('.glb'))) {
    const b = readFileSync(dir + '/' + f), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), used = new Set(j.meshes.flatMap(m => m.primitives.flatMap(q => [q.indices, ...Object.values(q.attributes)])));
    assert.ok((j.accessors || []).every((_, i) => used.has(i)), f + ' carries data left over from an animation: fetch it again with models.mjs get');
  }
});
test('a thing that stands large needs a scan or enough geometry', () => {
  assert.equal(closeUp(oak).ok, true); const b = closeUp(boulder); assert.equal(b.ok, false); assert.match(b.why, /512 × 512/);
});
test('a library object made nearly black is reported', () => {
  assert.ok(handMade('x', "kit.model(S, 'oak', { size: 2, lift: .2 });").some(w => /nearly black/.test(w)));
  assert.equal(handMade('x', "kit.model(S, 'oak', { size: 2, lift: 1.2 });").length, 0);
});
test('"12 of every 100" states a percentage, a loose 100 does not', () => {
  const facts = [{ id: 'a', value: 12, unit: 'percent', claim: 'Share of bags that come late', url: 'https://example.org/report', publisher: 'Example', year: 2024, quote: '12 percent of bags come late' }];
  const errors = caption => checkFacts({ facts, sequence: ['x'], scenes: { x: { beats: [{ caption, notes: 'n', source: 'Example 2024', facts: ['a'] }] } } }).errors.filter(e => /\b100\b/.test(e)).length;
  assert.equal(errors('12 of every 100 bags come late'), 0); assert.ok(errors('We asked 100 people, 12 said yes') > 0);
});
test('a remark in the middle of a shader line is reported', () => {
  assert.ok(handMade('x', "c=mix(b,rf,f);   // no sun in here if(t<70.){ rf=ice(p); } c+=spec;").some(w => /does not run/.test(w)));
  assert.equal(handMade('x', "c=mix(b,rf,f);   // the mirror; no sun in here\nconst u = 'https://example.org/a;b=c';").length, 0);
});
test('a number read in a picture says in which one', () => {
  const f = { id: 'a', value: 12, unit: 'percent', claim: 'Share of bags that come late', url: 'https://example.org/report', publisher: 'Example', year: 2024, quote: 'Bags that come late', access: 'figure' }, says = x => checkLedger([x]).errors.filter(e => /read the number in a picture/.test(e)).length;
  assert.equal(says(f), 1); assert.equal(says({ ...f, where: 'figure 3, page 7' }), 0);
});

test('a model the scene asks for but does not list is found', () => {
  const code = "(ctx) => { const S = 1; kit.model(S, 'clock', {}); kit.models(S, \"doll\", []); /* kit.model(S, 'old', {}) */ }  // kit.model(S, 'gone')";
  assert.deepEqual(unlisted(code, { clock: 'x' }), ['doll']); assert.deepEqual(unlisted(code, { clock: 'x', doll: 'y' }), []);
});
test('a figure with its arms stretched out is recognised, a standing one is not', () => {
  const glb = arms => { const P = []; for (let i = 0; i < 400; i++) { const k = i / 400; P.push([.15 * Math.sin(i), k * 1.5, .1 * Math.cos(i)]); }   // legs and body
    for (let i = 0; i < 200; i++) { const k = (i / 199 - .5) * 2; P.push(arms ? [k * .85, 1.42 + .03 * Math.sin(i), 0] : [Math.sign(k) * (.2 + .1 * Math.abs(k)), 1.42 - .6 * Math.abs(k), .03]); } for (let i = 0; i < 60; i++) P.push([.09 * Math.sin(i), 1.55 + .2 * i / 60, .09 * Math.cos(i)]);
    const bin = Buffer.from(new Float32Array(P.flat()).buffer); let js = JSON.stringify({ asset: { version: '2.0' }, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], accessors: [{ bufferView: 0, componentType: 5126, count: P.length, type: 'VEC3' }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: bin.length }], buffers: [{ byteLength: bin.length }] }); while (js.length % 4) js += ' ';
    const head = Buffer.alloc(20), mid = Buffer.alloc(8); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + bin.length, 8); head.writeUInt32LE(js.length, 12); head.write('JSON', 16); mid.writeUInt32LE(bin.length, 0); mid.write('BIN', 4); return Buffer.concat([head, Buffer.from(js), mid, bin]); };
  assert.equal(restPose(glb(true)), true); assert.equal(restPose(glb(false)), false);
});
test('hours and minutes in a quote state the value in hours', () => {
  assert.ok(states('the weekly limit is 12h 30 mins at 85 dB', 12.5)); assert.ok(states('12 hours and 30 minutes', 750)); assert.ok(!states('12h 30 mins', 13.5));
});
test('a figure that breaks into two lines is reported', () => {
  const keys = rows => judge({ mean: .5, contrast: .7, p5: .1, p95: .9, haze: .1, clip: 0, saturation: .3, tags: [{ text: '2 weeks', size: 210, line: true, contrast: 9, busy: 0, rows }] }).map(x => x.key);
  assert.deepEqual(keys(2), ['headline-long']); assert.deepEqual(keys(1), []);
});
test('a beat that the back row does not notice, and a deck full of them', () => {
  const calm = { mean: .5, contrast: .7, p5: .1, p95: .9, haze: .1, clip: 0, saturation: .3 }, keys = m => judge({ ...calm, ...m }).map(x => x.key);
  assert.ok(keys({ moved: .06, changed: .15 }).includes('small-step')); assert.ok(!keys({ moved: .2, changed: .2 }).includes('small-step')); assert.ok(!judge({ ...calm, moved: .06, changed: .15 }, 'still').length);
  const deck = moved => row(['a', 'b', 'c', 'd'].flatMap(scene => [{ scene, mean: .5 }, { scene, mean: .5, moved }, { scene, mean: .5, moved }]));
  assert.ok(deck(.09).some(w => /standing deck/.test(w))); assert.ok(!deck(.25).some(w => /standing deck/.test(w)));
});
test('a headline line needs free paper and a calm background', () => {
  const calm = { mean: .5, contrast: .7, p5: .1, p95: .9, haze: .1, clip: 0, saturation: .3 }, keys = tag => judge({ ...calm, tags: [{ text: 'Source 2020', size: 28, line: true, contrast: 9, busy: 0, ...tag }] }).map(x => x.key);
  assert.deepEqual(keys({}), []); assert.deepEqual(keys({ cross: .1 }), ['headline-cross']); assert.deepEqual(keys({ busy: .3 }), ['headline-busy']); assert.deepEqual(keys({ contrast: 1.8 }), ['headline-busy']);
});

test('storyboard: counted icons, a peak a camera could film, clear messages', () => {
  const beat = frame => ({ frame, change: 'the ball rolls away' }), d = (frame, how = 'print') => ({ sequence: ['a'], scenes: { a: { module: 'a.js', beats: [{}] } }, board: { a: { claim: 'c', hero: { what: 'a school yard', made: 'print', why: 'x' }, world: 'w', render: { how, proves: 'ratio' }, beats: [beat(frame)] } } });
  const grid = (f, how) => checkBoard(d(f, how)).warnings.some(w => /bar chart/.test(w));
  assert.ok(grid('A hundred blue heads on paper beside the board')); assert.ok(grid('Two grids of a hundred heads side by side')); assert.ok(grid('one square among one hundred seventy nine empty outlines of suitcases')); assert.ok(!grid('The upper line holds sixteen word cards and stops')); assert.ok(!grid('One slice of twenty minutes fills the dial')); assert.ok(!grid('five hundred people in the stands of a stadium', 'crowd'));
  const peak = u => { const x = d('the yard'); Object.assign(x.board.a, { peak: true, unfilmable: u }); return checkBoard(x).warnings.some(w => /a camera can do/.test(w)); };
  assert.ok(peak('the same room and yard photographed with one exposure set for the playground')); assert.ok(!peak('standing between hair cells while the bass rolls through and some rows never stand up again'));
  assert.ok(checkBoard(d('two small red')).errors.some(e => /Counted so far: red/.test(e)));
  assert.ok(!checkBoard(d('five shoes, a red ring, a closed box')).errors.some(e => /too short/.test(e)));
  const link = d('the ball lies under the oak'); link.sequence.push('b'); link.scenes.b = link.scenes.a; link.board.b = { ...structuredClone(link.board.a), link: { word: 'so', line: 'l', carries: 'the red leather ball' } }; assert.ok(checkBoard(link).errors.some(e => /Missing there: red, leather\./.test(e)));
});
test('a bar chart under another name, a wave without a sea', () => {
  const d = (frame, how = 'landscape') => ({ sequence: ['a'], scenes: { a: { module: 'a.js', beats: [{}] } }, board: { a: { claim: 'c', hero: { what: 'a farm house', made: 'terrain', why: 'x' }, world: 'w', render: { how }, beats: [{ frame, change: 'the ball rolls away' }] } } });
  const post = (f, how) => checkBoard(d(f, how)).warnings.some(w => /bar chart that stands/.test(w));
  assert.ok(post('A post of water five metres tall beside the house')); assert.ok(post('Ten posts across the meadow, three of them orange')); assert.ok(!post('A tower of eight chairs, far higher than the others')); assert.ok(!post('A block of one hundred windows at night')); assert.ok(!post('The lamp post beside the house in the rain')); assert.ok(!post('A post of water beside the house', 'print'));
  const solid = code => handMade('x', code).some(w => /stretched in height/.test(w));
  assert.ok(solid('const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1), w);   // kit-made: a body of water\nm.scale.y = h;')); assert.ok(!solid('const m = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 1), w);   // kit-made: a wall')); assert.ok(!solid('sheet.scale.y = .5;')); assert.ok(!solid('const m = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 1), w);   // kit-made: a rail\nm.scale.y = -1;'), 'a mirror image in the floor is no bar');
  const cut = frame => { const x = d(frame); x.sequence.push('b'); x.scenes.b = { ...x.scenes.a, transition: 'wash' }; x.board.b = { ...structuredClone(x.board.a), link: { word: 'so', line: 'l', carries: 'house' } }; return checkBoard(x).warnings.some(w => /white foam/.test(w)); };
  assert.ok(cut('A hangar floor with a hundred bags')); assert.ok(!cut('The beach in the evening with a hundred bags'));
});
test('a cut is made of something that is in the two scenes', () => {
  const deck = (transition, last, first, how = 'landscape', carries = 'house') => ({ sequence: ['a', 'b'], scenes: { a: { module: 'a.js', beats: [{}] }, b: { module: 'b.js', transition, beats: [{}] } }, board: { a: { claim: 'c', hero: { what: 'a farm house', made: 'terrain', why: 'x' }, world: 'w', render: { how }, beats: [{ frame: last, change: 'the light goes' }] }, b: { claim: 'c', hero: { what: 'the farm house', made: 'terrain', why: 'x' }, world: 'w', render: { how: 'landscape' }, link: { word: 'so', line: 'l', carries }, beats: [{ frame: first, change: 'the light comes' }] } } });
  const odd = (...x) => checkBoard(deck(...x)).warnings.filter(w => /made of something/.test(w)).length;
  assert.equal(odd('flaps', 'the house in rain', 'the house in snow'), 1); assert.equal(odd('flaps', 'the house in rain', 'the timetable beside the house'), 0);
  assert.equal(odd('slam', 'the house in rain', 'the house in snow'), 1); assert.equal(odd('slam', 'the house in rain', 'the house, its roof collapsed'), 0);
  assert.equal(odd('line', 'the house in rain', 'the house in snow'), 1); assert.equal(odd('line', 'the house in rain', 'the house small on the horizon'), 0);
  assert.equal(odd('tear', 'the house in rain', 'the house in snow'), 1); assert.equal(odd('tear', 'the house on a poster', 'the house in snow'), 0); assert.equal(odd('tear', 'the house in ink', 'the house in snow', 'print'), 0); assert.equal(odd('fade', 'the house in rain', 'the house in snow'), 0);
  const lost = (...x) => checkBoard(deck(...x)).warnings.filter(w => /^hand-over/.test(w)).join(); assert.match(lost('fade', 'the house in rain', 'an empty field', 'landscape', 'the house'), /missing in the first frame of b\./); assert.equal(lost('fade', 'the house in rain', 'the house in snow', 'landscape', 'the house'), '');
});
test('a cut needs what it is made of in the scene files', () => {
  const need = (transition, a, b) => cutNeeds({ sequence: ['a', 'b'], scenes: { a: {}, b: { transition } } }, id => ({ a, b })[id]).join(), plain = 'return { render() {} };';
  assert.match(need('portal-in', plain, plain), /hang in the air/); assert.equal(need('portal-in', plain, 'return { render() {}, portal: kit.portal(S, screen) };'), ''); assert.equal(need('portal-in', plain, 'return { ...frame, portal };'), '');
  assert.match(need('portal-out', plain, 'return { portal: x };'), /out of a surface of a/); assert.equal(need('portal-out', 'return { portal: x };', plain), ''); assert.match(need('portal-out', '// portal: later\n' + plain, plain), /names none/);
  assert.match(need('carry', plain, plain), /a and b does not say/); assert.match(need('carry', 'return { carry: kit.carry(S, stone) };', plain), /and b does not say/); assert.equal(need('carry', 'return { carry: kit.carry(S, stone) };', 'return { carry: kit.carry(S, stone) };'), ''); assert.equal(need('fade', plain, plain), ''); assert.equal(need('portal-in', undefined, undefined), '');
});
test('the cut that folded a paper boat is refused with a way out', () => {
  assert.throws(() => makeReferenceDeck(readFileSync(dir + 'source.html', 'utf8'), { title: 'T', sequence: ['a', 'b'], scenes: { a: { title: 'A', module: './a.js', beats: [{ caption: 'c', notes: 'n' }] }, b: { title: 'B', module: './b.js', transition: 'fold', beats: [{ caption: 'c', notes: 'n' }] } } }), /paper boat.*"carry"/);
});
test('a table with seconds: every row at its second, never past one, one number or many', () => {
  const src = readFileSync(new URL('../skill/cinema-deck/assets/fidelity/kit.mjs', import.meta.url), 'utf8'), from = src.indexOf('  const through = '), to = src.indexOf('  // The camera table of a script, row for row'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const table = new Function('clamp', src.slice(from, to) + 'return table;')(clamp), beats = [{ seconds: 4 }, { seconds: 8 }], at = (b, s) => ({ beat: b, p: [b ? 1 : s / 4, b ? s / 8 : 0] });
  const sun = table(beats, [[[0, 74]], [[0, 74], [2, 43], [5, .6], [6, 0], [8, 0]]]); assert.equal(sun(at(0, 3)), 74); for (const [s, v] of [[0, 74], [2, 43], [5, .6], [8, 0]]) assert.ok(Math.abs(sun(at(1, s)) - v) < 1e-9);
  for (let s = 0, was = 75; s <= 8; s += .1) { const v = sun(at(1, s)); assert.ok(v <= was + 1e-9 && v >= -1e-9, 'falls and never runs past a row'); was = v; }
  assert.deepEqual([...table(beats, [[[0, [1, 2]]], [[0, [1, 2]], [8, [3, 2]]]])(at(1, 8))], [3, 2]);
  assert.throws(() => table(beats, [[[0, 1]]]), /1 tables for 2 beats/); assert.throws(() => table(beats, [[[0, 1]], [[0, 1], [9, 2]]]), /lasts 8 s/); assert.throws(() => table(beats, [[[0, 1]], [[0, 1], [0, 2]]]), /does not come after/); assert.throws(() => table(beats, [[[0, [1, 2]]], [[0, 1]]]), /2 numbers/);
});
test('a crown says in plain words what is wrong with its values', () => {
  const { crown } = cinemaMeadow({}, { gfx: {} }), tree = { isObject3D: true };
  assert.throws(() => crown({}, null), /the second argument is the tree/);
  assert.throws(() => crown({}, tree, { size: 14 }), /size is 14, but it has to lie between .*share of the height/); assert.throws(() => crown({}, tree, { leaves: 5 }), /leaves is 5/); assert.throws(() => crown({}, tree, { airy: 3 }), /airy is 3/);
});
test('the lawn begins at the lower edge of the picture, in the corners too', () => {   // the middle was measured alone, in steps of 16 %: a rising hill kept a bare strip in front of the lens
  const { nearest } = cinemaMeadow({}, { gfx: {} }), tan = Math.tan(17 * Math.PI / 180), flat = pitch => { const c = Math.cos(pitch), s = Math.sin(pitch); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 7.35, 33.6, 1]; };   // the lens looks along -z and down by pitch
  const hit = (land, pitch = .0355) => nearest(flat(pitch), tan, 16 / 9, land), true_ = Math.tan(.0355 + Math.atan(tan));
  assert.ok(Math.abs(hit(() => 4.8) - 2.55 / true_) < .35, 'level ground: ' + hit(() => 4.8)); assert.ok(hit(() => 4.8) <= 2.55 / true_, 'never too far');
  assert.ok(hit(x => 4.8 - .03 * x) < hit(() => 4.8) - .15, 'a hill that rises to the left is nearer in the left corner'); assert.ok(Math.abs(hit(x => 4.8 - .03 * x) - hit(x => 4.8 + .03 * x)) < .01, 'left and right count the same');
  assert.ok(hit(() => 4.8, Math.PI / 2) < -.5, 'from straight above the lower edge lies behind the lens'); assert.equal(hit(() => -1e6), 1e4, 'no ground in sight');
});
test('grass by number, blades by count: what the old kit took for something else', () => {
  const old = code => handMade('x', code).filter(w => /Grass is not counted/.test(w)).join();
  assert.match(old("const o = kit.outside(S, { room: 20, grass: 14000, trees: 300 });"), /grass: 14000/); assert.match(old("kit.grass(S, land, { center: [0, 0], count: 9000, blade: .22 });"), /count: 9000, blade: \.22/);
  assert.equal(old("kit.outside(S, { grass: { flowers: .05 } }); kit.grass(S, land, { height: .2 });"), ''); assert.equal(old("kit.outside(S, { grass: false, trees: 300 });"), ''); assert.equal(old("kit.models(S, 'grass', tufts, { height: .5 });"), '');
});
test('a lawn that is only a colour is reported, blades, water and the far view are not', () => {
  // the depth a camera at 1.6 m sees over a plane, straight ahead; bump: something stands on it at every second point
  const w = 160, h = 90, tan = Math.tan(25 * Math.PI / 180), map = (eye, bump = 0) => Array.from({ length: w * h }, (_, k) => { const y = ((Math.floor(k / w) + .5) / h * 2 - 1) * tan, z = y < -.004 ? eye / -y : 5000; return Math.log2(Math.min(z, 5000) * (bump && (k + Math.floor(k / w)) % 3 === 0 ? 1 - bump : 1)); });
  const view = (eye, more) => ({ tan, aspect: 16 / 9, ray: false, water: null, m: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, eye, 0, 1], ...more }), bare = (eye, bump, more) => judge({ mean: .5, contrast: .7, p5: .1, p95: .9, haze: .1, clip: 0, saturation: .3, ground: ground(map(eye, bump), view(eye, more)) }).map(x => x.key).includes('bare-ground');
  assert.equal(ground(map(1.6), view(1.6)).bare, 1); assert.ok(Math.abs(ground(map(1.6), view(1.6)).eye - 1.6) < .05); assert.ok(bare(1.6)); assert.ok(!bare(1.6, .08)); assert.ok(!bare(9), 'from a tower a lawn may be a colour'); assert.ok(!bare(1.6, 0, { water: 0 }), 'water is no lawn');
  assert.ok(!judge({ mean: .5, contrast: .7, p5: .1, p95: .9, haze: .1, clip: 0, saturation: .3, ground: ground(map(1.6), view(1.6)) }, 'bare').some(x => x.key === 'bare-ground'));
});
test('number words in a quote', () => { assert.ok(states('Test your well at least once every year', 1)); assert.ok(states('about a fifth of the wells', .2)); });
test('a bare plane under a sky is reported', () => {
  const bare = code => handMade('yard', code).some(w => /paper model/.test(w));
  assert.ok(bare('kit.sky(S, { real: true }); kit.ground(S, "meadow", { size: 4 });')); for (const land of ['outside(S)', 'terrain(S, {})', 'ocean(S)', 'clouds(S)']) assert.ok(!bare('kit.sky(S); kit.' + land + ';')); assert.ok(!bare('kit.room(S);'));
});
test('a smaller-than sign in a page is text, not a tag', () => {
  assert.equal(pageText('<p class="x">rose (&lt; 0.1%) and (< 0.1%) by <b>12</b></p>').trim(), 'rose (< 0.1%) and (< 0.1%) by 12');
});
test('review: a hero darker than its surroundings, words that touch, words cut by the edge', () => {
  const calm = { mean: .5, contrast: .7, p5: .1, p95: .9, haze: .1, clip: 0, saturation: .3 }, keys = (m, look) => judge({ ...calm, ...m }, look).map(x => x.key), tag = (text, box) => ({ text, size: 40, contrast: 9, box });
  assert.ok(keys({ heroLight: { p50: .12, p90: .3, around: .6 } }).includes('hero-dark')); assert.ok(!keys({ heroLight: { p50: .4, p90: .8, around: .6 } }).includes('hero-dark')); assert.ok(!keys({ heroLight: { p50: .1, p90: .3, around: .15 } }).includes('hero-dark'));
  assert.ok(keys({ tags: [tag('retina', [100, 900, 300, 950]), tag('lens', [280, 905, 420, 955])] }).includes('label-overlap')); assert.ok(!keys({ tags: [tag('retina', [100, 900, 300, 950]), tag('lens', [380, 905, 520, 955])] }).includes('label-overlap'));
  assert.ok(!keys({ tags: [tag('knot load span', [100, 900, 300, 950]), tag('load span knot', [100, 940, 300, 990])] }).includes('label-overlap'));   // a texture of the same words
  assert.ok(keys({ tags: [tag('percent', [1500, 1010, 1850, 1050])] }).includes('label-overlap')); assert.ok(keys({ tags: [tag('percent', [-30, 500, 200, 550])] }).includes('label-cut')); assert.ok(keys({ tags: [{ ...tag('27.7 ft', [500, 500, 640, 550]), twice: true }] }).includes('label-twice')); assert.ok(!keys({ tags: [tag('27.7 ft', [500, 500, 640, 550])] }).includes('label-twice'));
});
test('a hero as bright as its surroundings is reported for the deck', () => {
  const deck = (p50, flat) => row(['a', 'b', 'c', 'd'].flatMap(scene => [0, 1].map(() => ({ scene, mean: .5, hero: { flat, area: .2 }, heroLight: { p50, p90: .8, around: .5 } })))).some(w => /lost heroes/.test(w));
  assert.ok(deck(.53)); assert.ok(deck(.46)); assert.ok(!deck(.75)); assert.ok(!deck(.2)); assert.ok(!deck(.53, true));
});
test('storyboard: only rooms, a list as a picture', () => {
  const deck = (worlds, how = 'scanned', frame = 'a key turns') => { const ids = worlds.map((_, i) => 's' + i); return checkBoard({ sequence: ids, facts: [], scenes: Object.fromEntries(ids.map(id => [id, { module: 's.js', beats: [{}] }])), board: Object.fromEntries(ids.map((id, i) => [id, { claim: 'c', hero: { what: 'a brass key', model: 'key', why: 'x' }, world: worlds[i], render: { how: i % 2 ? 'print' : how }, beats: [{ frame, change: 'the lock springs open' }] }])) }).warnings.join('\n'); };
  const rooms = ['a dark clubhouse wall', 'a sheet', 'a tiled changing room corridor that never ends', 'a bright sky over a pitch', 'the door of the shed at night'];
  assert.match(deck(rooms), /every scene with depth is a room \(s0, s2, s4\)/); assert.doesNotMatch(deck([...rooms.slice(0, 4), 'the pitch under a night sky']), /is a room/); assert.doesNotMatch(deck([...rooms.slice(0, 4), 'inside the lock']), /is a room/); assert.match(deck([...rooms.slice(0, 4), 'inside the hall']), /is a room/);
  assert.match(deck(rooms, 'scanned', 'A sheet beside the board lists of four decisions'), /A list is the slide/); assert.doesNotMatch(deck(rooms, 'scanned', 'a guest listens to the enlisted men'), /A list is/);
});
test('land by plan: metres in, metres out, and a wrong plan is refused', async () => {
  const src = readFileSync(new URL('../skill/cinema-deck/assets/fidelity/kit.mjs', import.meta.url), 'utf8'), from = src.indexOf('function shaped('), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
  const shaped = new Function('clamp', 'smooth', 'lerp', src.slice(from, src.indexOf('// Land: a valley floor', from)) + '; return shaped;')(clamp, smooth, lerp), at = (plan, x, z) => shaped(plan, 1).at(x, z, () => .45, () => .42), near = (a, b, d = .02) => assert.ok(Math.abs(a - b) < d, a + ' should be ' + b);
  near(at({ hills: [[0, 0, 10, 20]], rough: 0 }, 0, 0), 10); near(at({ hills: [[0, 0, 10, 20]], rough: 0 }, 10, 0), 5); near(at({ hills: [[0, 0, 10, 20]], rough: 0 }, 25, 0), 0);
  const ridge = { base: -3, ridges: [{ line: [[0, 0, 6], [40, 0, 12]], foot: 15, top: 4 }], rough: 0 }; near(at(ridge, 0, 3), 6); near(at(ridge, 20, 0), 9); near(at(ridge, 40, 0), 12); near(at(ridge, 20, 40), -3); near(at(ridge, 20, 9.5), 3);
  near(at({ hills: [[0, 0, 5, 10], [500, 0, 5, 10]], ridges: [{ line: [[0, 90, 3], [9, 90, 3]] }], rough: 0 }, 200, 0), 0);   // where nothing is planned the base stays the base
  near(at({ hills: [[0, 0, 8, 20], [4, 0, -2, 6]], rough: 0 }, 4, 0), -2); near(at({ hills: [[0, 0, 8, 20]], rough: 0, at: (x, z, h) => (x > 0 ? 1 : h) }, 1, 0), 1);
  assert.equal(shaped({ hills: [[0, 0, 8, 20]], ridges: [{ line: [[0, 0, 31], [9, 9, 2]] }] }, 1).tall, 31);
  for (const wrong of [{ hills: [[0, 0, 5]] }, { hills: [[0, 0, 5, 0]] }, { ridges: [{ line: [[0, 0, 5]] }] }, { ridges: [{ line: [[0, 0, 5], [1, 1, 5]], foot: 3, top: 5 }] }, { rough: 4 }, { mountains: [] }, { base: 'low' }]) assert.throws(() => shaped(wrong, 1), /kit\.terrain: plan\./);
  assert.throws(() => shaped({ at: () => undefined }, 1).at(0, 0, () => .45, () => .42), /returned undefined/);
});

test('no remark in the middle of a line switches off shader code of the kit', async () => {
  const { handMade } = await import('../skill/cinema-deck/assets/fidelity/board.mjs'), kit = new URL('../skill/cinema-deck/assets/fidelity/', import.meta.url);
  const cut = src => handMade('x', src).filter(l => /stands behind a \/\//.test(l)); assert.equal(cut('  n9+=1.; }   // seen from the side best*=.35; }').length, 1);
  for (const f of ['world', 'library', 'light', 'kit', 'flat', 'marks', 'type', 'bodies', 'meadow', 'living', 'cuts']) assert.deepEqual(cut(readFileSync(new URL(f + '.mjs', kit), 'utf8')), [], f + '.mjs');
});
test('a computed world of boards and doors wants a scanned skin, and names it when it is missing', async () => {
  const { bareSkin } = await import('../skill/cinema-deck/assets/fidelity/board.mjs'), { unlisted } = await import('../skill/cinema-deck/assets/fidelity/custom.mjs');
  const src = extra => "(ctx, spec) => { /* wooden gate, a post and a door */ const W = kit.world(S, { " + extra + "glsl: { map: `float d=min(box(p,a,.1),min(box(p,b,.1),min(box(p,c,.1),box(p,e,.1))));` } }); }";
  assert.match(bareSkin('gate', src(''))[0], /scanned surface/); assert.deepEqual(bareSkin('gate', src("skins: ['timber'], ")), []); assert.deepEqual(bareSkin('sea', "kit.world(S, { glsl: { map: `length(p)` } }) // a wall of water"), []);
  assert.deepEqual(unlisted("kit.world(S, { skins: ['timber', 'asphalt'], quality: .6 })", { timber: 1 }), ['asphalt']);
});
test('the storyboard is checked before any scene is written', async () => {
  const { mkdtemp, rm, writeFile: put, access } = await import('node:fs/promises'), { tmpdir } = await import('node:os'), { execFileSync } = await import('node:child_process'), { join } = await import('node:path');
  const at = await mkdtemp(join(tmpdir(), 'cinema-')), file = join(at, 'topic.json');
  try {
    await put(file, JSON.stringify({ title: 'Keys', sequence: ['one'], scenes: { one: { title: 'One', module: './scenes/one.js', beats: [{ caption: 'A key turns.', notes: 'n' }] } }, board: { one: { claim: 'c', world: 'a street at night', hero: { what: 'a key', model: 'key', why: 'x' }, render: { how: 'scanned', why: 'y' }, beats: [{ frame: 'a key in a lock' }] } } }));
    const run = execFileSync('sh', ['-c', 'node "$1" "$2" "$3" --draft --board 2>&1', 'sh', new URL('../skill/cinema-deck/assets/fidelity/build.mjs', import.meta.url).pathname, file, join(at, 'x.html')], { encoding: 'utf8' });
    assert.match(run, /Storyboard checked, \d+ remarks\. No deck yet: one has no scene file/); assert.match(run, /board\.one\.beats[^:]*change/); await access(join(at, 'storyboard.md'));
  } finally { await rm(at, { recursive: true, force: true }); }
});
test('depth: how many distances things stand in, and a deck in which nothing stands behind anything', () => {
  // 16 x 9: a floor running into the distance (no edge side by side), then a post at 2 m, a wall at 8 m, hills at 200 m
  const w = 16, floor = Array.from({ length: w * 9 }, (_, i) => 5 - Math.floor(i / w) * .4), scene = floor.map((_, i) => { const x = i % w; return x < 3 ? 1.2 : x < 8 ? 3.1 : 7.6; });
  assert.equal(planes(floor, w), 0); assert.equal(planes(scene, w), 2); assert.equal(planes(scene, w, 10), 0);
  const deck = (...n) => row(n.map((planes, i) => ({ scene: 's' + i, mean: .5, planes }))).find(x => /shallow deck/.test(x));
  assert.match(deck(1, 2, 3), /in none of the 3 scenes/); assert.match(deck(4, 2, 2, 1, 0), /in only one of the 5/); assert.equal(deck(9, 7, 6, 3, 1), undefined); assert.equal(deck(1, 2), undefined);
});

test('events: quiet scenes, a quiet deck and a peak in which little happens are named', () => {
  const deck = (...v) => v.flatMap(([scene, ...p]) => p.map((peak, i) => ({ scene, beat: i + 1, peak }))), say = (rows, summit) => events(rows, summit).say.map(x => x.split(':')[0]);
  const inflation = deck(['bench', .17, .3], ['slice', .06, .68], ['basket', .2, .48], ['tide', .08, .17], ['race', .15, .55], ['close', .12, .31]);   // measured, evals/round6
  assert.deepEqual(say(inflation, 'tide'), ['no event', 'quiet deck', 'tame peak']); assert.deepEqual(say(inflation, 'slice'), ['no event', 'quiet deck']); assert.deepEqual(say(inflation), ['no event', 'quiet deck']);
  assert.deepEqual(say(deck(['a', .1, .6], ['b', .1, 1.1], ['c', .2, .7], ['d', .3]), 'b'), []);
  assert.deepEqual(say(deck(['a', .1], ['b', .2], ['c', .3], ['d', .3])), ['no event', 'quiet deck']);
});
test('a model named in the options of a scene is embedded, text in the options is not', async () => {
  const place = await readFile(new URL('../skill/cinema-deck/assets/fidelity/scenes/place.js', import.meta.url), 'utf8');
  for (const kind of ['tree', 'pine', 'shrub']) assert.ok(builtIns(place, new Map(), { kind, snow: 1 }).has(kind), kind);
  assert.ok(builtIns(place).has('tree')); assert.ok(!builtIns(place).has('pine')); assert.ok(!builtIns(place, new Map(), { title: 'constructor', note: 'a pine' }).has('pine'));
});
test('a part of a library file is called by its material when all parts carry the same name', () => {
  assert.deepEqual(partLabels([['defaultMaterial', 'LowerCover'], ['defaultMaterial', 'ReelFrame']]), ['LowerCover', 'ReelFrame']);
  assert.deepEqual(partLabels([['wheel', 'steel'], ['frame', 'steel']]), ['wheel', 'frame']); assert.deepEqual(partLabels([['part', ''], ['part', '']]), ['part', 'part']);
});
test('leaves get the brightness of leaves, plants photographed on black get their outline', () => {
  const px = (r, g, b, a = 255) => Uint8Array.from({ length: 4 * 7 * 40 }, (_, i) => [r, g, b, a][i % 4]);
  const f = leafTone(px(170, 190, 60)); assert.ok(f[1] < .6 && f[0] < f[1]); assert.deepEqual(leafTone(px(70, 90, 40)), [1, 1, 1, 1]);
});

test('worlds keep pace: a rough start does not leave a scene soft, a slow card gets fewer rays, nothing swings', async () => {
  const src = await readFile(new URL('../skill/cinema-deck/assets/fidelity/world.mjs', import.meta.url), 'utf8'), from = src.indexOf('    const LEAN = '), to = src.indexOf('    const pos = V(), look = V(), a = V(), b = V();', from); assert.ok(from > 0 && to > from);
  const machine = new Function('cost', 'hitch', 'let clock=0; const performance={now:()=>clock}, ctx={}, gfx={W:1920,H:1080}, document={}, asked=0, quality=.5, low={_scale:.5,setSize(){}};' + src.slice(from, to)
    + ' const log=[.5]; while(clock<40000){ let dt=Math.max(16.7,cost*(low._scale/.5)**2); if(hitch.length&&clock>=hitch[0][0]) dt=hitch.shift()[1]; clock+=dt; keepPace(); if(low._scale!==log.at(-1)) log.push(low._scale); } return log;');
  assert.deepEqual(machine(9, []), [.5]); assert.deepEqual(machine(12, [[8000, 500]]), [.5]);
  assert.equal(machine(9, [[0, 190], [200, 180], [400, 190], [600, 170], [800, 190]]).at(-1), .5);   // measured on an M4: such a start left the traced rock at a quarter for the whole scene
  assert.deepEqual(machine(22, []).map(x => +x.toFixed(2)), [.5, .43, .5, .43]); assert.equal(+machine(30, []).at(-1).toFixed(2), .37); assert.equal(machine(180, []).at(-1), .25);
});
test('waterline: the level that leaves the asked share of the volume above it', async () => {
  const src = await readFile(new URL('../skill/cinema-deck/assets/fidelity/library.mjs', import.meta.url), 'utf8'), from = src.indexOf('  function waterline('), to = src.indexOf('\n  }\n', from) + 4; assert.ok(from > 0);
  const V = () => ({ x: 0, y: 0, z: 0, fromBufferAttribute(p, i) { [this.x, this.y, this.z] = p.list[i]; return this; }, applyMatrix4() { return this; } }), waterline = new Function('V', src.slice(from, to) + ' return waterline;')(V);
  const body = (list, tris) => ({ updateMatrixWorld() {}, traverse(f) { f({ isMesh: true, matrixWorld: 0, geometry: { attributes: { position: { list } }, index: { count: tris.length * 3, getX: i => tris.flat()[i] } } }); } });
  const box = body([[0, 0, 0], [2, 0, 0], [2, 0, 3], [0, 0, 3], [0, 4, 0], [2, 4, 0], [2, 4, 3], [0, 4, 3]], [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 5, 1], [0, 4, 5], [1, 6, 2], [1, 5, 6], [2, 7, 3], [2, 6, 7], [3, 4, 0], [3, 7, 4]]);
  assert.ok(Math.abs(waterline(box, .25) - 3) < .01); assert.ok(Math.abs(waterline(box, .1) - 3.6) < .01);
});
test('seen: the light that a grade turns into the colour a script asks for', async () => {
  const src = await readFile(new URL('../skill/cinema-deck/assets/fidelity/kit.mjs', import.meta.url), 'utf8'), from = src.indexOf('  function seenLight('), to = src.indexOf('\n  }\n', from) + 4; assert.ok(from > 0, 'no seenLight in the kit');
  const seenLight = new Function(src.slice(from, to) + ' return seenLight;')();
  // the way of the renderer from light to screen, written down a second time
  const luma = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2], screen = (c, { tone, exposure = 1, contrast = 1, saturation = 1, gain = [1, 1, 1], lift = [0, 0, 0] }) => {
    c = c.map(v => v * exposure); if (tone === 'aces') c = c.map(x => Math.min(1, (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14))); c = c.map(v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055).map(v => (v - .5) * contrast + .5);
    const l = luma(c); return c.map(v => l + (v - l) * saturation).map((v, i) => v * gain[i] + lift[i] * (1 - v)).map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)); };
  const posts = [{ tone: 'aces', exposure: 1.1, contrast: 1.08 }, { tone: 'aces', exposure: .88, contrast: 1.05, saturation: 1.1 }, { tone: 'none' }, { tone: 'aces', exposure: 1.02, contrast: 1.04, saturation: .95, gain: [1.02, 1, .97], lift: [.01, .01, .02] }];
  for (const post of posts) for (const hex of ['#e9dfd0', '#73430e', '#5d3f59', '#8ea0ab', '#3c2e4d', '#f1d17d']) { const want = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), got = screen(seenLight(hex, post), post);
    assert.ok(want.every((v, i) => Math.abs(v - got[i]) <= 2), hex + ' comes out as ' + got + ' with ' + JSON.stringify(post)); }
  assert.ok(seenLight('#ffffff', posts[0]).every(v => Number.isFinite(v) && v < 20)); assert.ok(seenLight('#000000', posts[0]).every(v => v >= 0 && v < .02));
  assert.throws(() => seenLight('#ffffff', { tone: 'agx' }), /aces/); assert.throws(() => seenLight('white', posts[0]), /#rrggbb/);
});

test('techniques: every line of the guide leads to the technique it names, none is left out, nothing of the talk stands on the pages', () => {
  const at = new URL('../skill/cinema-deck/references/', import.meta.url), guide = readFileSync(new URL('techniques.md', at), 'utf8'), rows = [...guide.matchAll(/^\| .+? \| (.+?) \| \[(\w+) (\d+)\]\(built\/(\w+)\.md\) \| (.) \|$/gm)], head = s => s.toLowerCase().replace(/\.$/, '').split(',')[0];
  const pages = readdirSync(new URL('built/', at)).filter(f => f.endsWith('.md')), named = new Set(rows.map(r => r[4] + ' ' + r[3])); let all = 0; assert.equal(pages.length, 14);
  for (const p of pages) { const page = readFileSync(new URL('built/' + p, at), 'utf8'), own = page.slice(page.indexOf('## Techniques')), id = p.slice(0, -3); assert.ok(page.includes('## Techniques'), p); assert.doesNotMatch(page, /out\/|scheme\.md|reference-anatomy/, p + ' names files that are not in the skill');
    for (const [, n, title] of own.matchAll(/\*\*(\d+)\. (.+?)\*\*/g)) { all++; assert.ok(named.has(id + ' ' + n), 'not in the guide: ' + id + ' ' + n + ' ' + title); const r = rows.find(q => q[4] === id && q[3] === n); assert.ok(head(title).startsWith(head(r[1]).slice(0, 18)), id + ' ' + n + ' is "' + title + '", the guide says "' + r[1] + '"'); assert.match(r[5], /[●◐○]/); } }
  assert.equal(all, rows.length);
});

test('pages: counted through the deck by default, none for blind pairs, anything else is refused', () => {
  const scenes = { a: { beats: [{}, { page: '7' }] }, b: { beats: [{}] } }, run = pages => { const c = countPages({ pages, sequence: ['a', 'b'], scenes }, { scenes }); return [...c.scenes.a.beats, ...c.scenes.b.beats].map(b => b.page); };
  assert.deepEqual(run(undefined), ['1', '7', '3']); assert.deepEqual(run('none'), ['', '', '']); assert.throws(() => run('no'), /pages/);
});

test('browser: another build than the one Playwright wants is found, the newest full browser first', async () => {
  const { mkdtemp, mkdir, writeFile, rm } = await import('node:fs/promises'), { tmpdir } = await import('node:os'), { join } = await import('node:path');
  const root = await mkdtemp(join(tmpdir(), 'browsers-')), put = async (n, i) => { await mkdir(join(root, n, i, '..'), { recursive: true }); await writeFile(join(root, n, i), ''); return join(root, n, i); };
  try {
    assert.equal(findBrowser([root, join(root, 'none'), undefined]), null);
    const shell = await put('chromium_headless_shell-1300', 'chrome-headless-shell-linux64/chrome-headless-shell'); assert.equal(findBrowser([root]), shell);
    await put('chromium-999', 'chrome-linux/chrome'); const full = await put('chromium-1243', 'chrome-linux64/chrome'); await mkdir(join(root, 'chromium-1400'));
    assert.equal(findBrowser([undefined, root]), full);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('load: the picture is the largest pass with bodies in it, shadows and mirror count too, the blur passes do not hide it', () => {
  const s = sums([['320x180', 1000, 1000], ['320x180', 500, 1], ['2048x2048', 700, 100], ['160x90', 100, 2000], ['640x360', 1, 1]]);
  assert.equal(s.picture, 1000500); assert.equal(s.calls, 2); assert.equal(s.every, 5); assert.equal(s.all, 1000500 + 70000 + 200000 + 1); assert.deepEqual(over(s), []);
  const shade = sums([['1920x1080', 2000, 700], ['4096x4096', 2000, 300]]); assert.equal(shade.picture, 1.4e6); assert.equal(shade.passes[0].target, '1920x1080'); assert.equal(shade.all, 2e6); assert.match(over(shade).join(), /all passes 2,000,000 of 1,600,000/); assert.deepEqual(over({ picture: BUDGET.picture, all: BUDGET.all, calls: BUDGET.calls + 1 }), ['draw calls in the picture 91 of 90']);
});

for (const f of ['example.json', 'example-traced.json', 'example-qualitative.json']) {
  const t = JSON.parse(await readFile(dir + f, 'utf8'));
  assert.ok(Array.isArray(t.facts) && t.story, f + ' needs facts and story');
}
console.log('tools: ' + passed + ' checks passed');
