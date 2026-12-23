// Unit checks for the authoring tools: facts ledger, storyline, script export/import, frame metrics rules.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { numbersIn, matches, checkFacts, applyFacts } from '../skill/cinema-deck/assets/fidelity/facts.mjs';
import { checkStory } from '../skill/cinema-deck/assets/fidelity/story.mjs';
import { checkBoard, handMade } from '../skill/cinema-deck/assets/fidelity/board.mjs';
import { exportScript, importScript } from '../skill/cinema-deck/assets/fidelity/script.mjs';
import { judge } from '../skill/cinema-deck/assets/fidelity/metrics.mjs';
import { factsFromResearch } from '../skill/cinema-deck/assets/fidelity/research.mjs';
import { checkLedger } from '../skill/cinema-deck/assets/fidelity/facts.mjs';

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
    a: { claim: 'Lunch looks cheap.', asks: 'What is missing?', hero: { what: 'a canteen tray', model: 'tray', why: 'everybody carries one and nobody looks at the cost on it' }, world: 'a canteen before opening', medium: 'room', light: 'cold strip light', scale: 'hand', beats: [beat('A dented tray lies on the steel rail in cold light', 'the tray slides to the till')], onlyHere: 'The tray is the one from the canteen where the talk is held', fact: 'ratio' },
    b: { claim: 'The receipt is long.', hero: { what: 'a till receipt in kilograms', made: 'paper', why: 'a receipt is where a cost should be written and it runs off the counter' }, world: 'the tiled floor below the till', medium: 'paper close-up', light: 'window light', scale: 'room', link: { word: 'but', carries: 'the tray', line: 'The tray looks harmless, but someone kept the receipt.' }, beats: [beat('The receipt coils on the tiles beside the tray', 'the paper keeps falling to the floor')], onlyHere: 'The receipt is 113 times the length of its neighbour', fact: 'ratio' } } });
  const models = new Map([['a', ['tray']], ['b', []]]);
  assert.deepEqual(checkBoard(d(), { models }), { errors: [], warnings: [] });
  const bad = (change, pattern, where = 'errors') => { const x = d(); change(x.board); const r = checkBoard(x, { models }); assert.ok(r[where].some(e => pattern.test(e)), where + ' should mention ' + pattern + ': ' + JSON.stringify(r)); };
  bad(b => delete b.b, /board\.b: missing/); bad(b => { b.b.link.word = 'next'; }, /and then/); bad(b => { b.b.link.carries = 'a red balloon'; }, /does not appear/);
  bad(b => { b.b.hero.made = 'cow'; }, /3D library/); bad(b => { b.a.hero.model = 'cup'; }, /does not load/); bad(b => { b.b.fact = 'nope'; }, /ledger/);
  bad(b => { b.b.beats[0].change = 'the camera orbits around the receipt'; }, /only moves the camera/, 'warnings'); bad(b => { b.b.beats[0].frame = 'Three glowing columns beside the tray on a plinth'; }, /world of presentations/, 'warnings');
  bad(b => { b.b.medium = 'room'; b.b.light = 'cold strip light'; }, /look alike/, 'warnings');
  assert.ok(checkBoard({ sequence: ['a'], scenes: { a: { module: 'a.js', beats: [] } } }).errors.length);
  assert.equal(handMade('a', 'const g = new THREE.BoxGeometry(1,1,1);\nkit.lathe([1]);').length, 1); assert.equal(handMade('a', 'new THREE.PlaneGeometry(1,1);\nnew THREE.BoxGeometry(1,1,1); // kit-made: a slab of floor').length, 0);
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
  const md = exportScript(d);
  assert.equal(importScript(d, md).changed, 0);
  const ok = importScript(d, md.replace('It is 12.3 now.', 'Now it is 12.3.'));
  assert.deepEqual(ok.errors, []); assert.equal(ok.topic.scenes.a.beats[0].caption, 'Now it is 12.3.');
  assert.match(importScript(d, md.replace('It is 12.3 now.', 'It is 13 now.')).errors.join(), /numbers changed/);
  assert.match(importScript(d, md.replace('S, 2020', 'S, 2021')).errors.join(), /locked field/);
  assert.match(importScript(d, md.replace('### b.1', '### b.9')).errors.join(), /missing/);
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

test('metrics rules', () => {
  assert.deepEqual(judge({ mean: .45, p5: .15, p95: .85, contrast: .78, haze: .2, clip: .01, saturation: .3 }), []);
  assert.deepEqual(judge({ mean: .6, p5: .5, p95: .7, contrast: .3, haze: .8, clip: 0, saturation: .1 }).map(m => m.key), ['flat', 'veil', 'no-darks']);
});

for (const f of ['example.json', 'example-new.json', 'example-hybrid.json', 'example-qualitative.json']) {
  const t = JSON.parse(await readFile(dir + f, 'utf8'));
  assert.ok(Array.isArray(t.facts) && t.story, f + ' needs facts and story');
}
console.log('tools: ' + passed + ' checks passed');
