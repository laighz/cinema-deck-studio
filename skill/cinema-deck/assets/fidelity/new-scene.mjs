// node new-scene.mjs <scene-id> [topic-folder] [template]
// Copies a kit template (still: a real object in window light, the default; place: a thing outdoors in its surroundings, a day passes; fall: things that come down and pile up; crowd: one, then thousands, then a share of them;
// iceberg: what you see is the small part, the lens sinks through the waterline; bay: a wide quiet place at the water, the light comes down a wall of rock and nobody does it; valley: fields in a mountain valley at golden hour; mechanism, poster, breakout, montage, sheet: flat print, sorted by claim in references/flat.md;
// traced: a world computed per pixel, for the peak scene of a deck, see references/traced-worlds.md;
// or one of the worlds, sorted by claim in references/worlds.md: coins, scales, snowball, stamps, lanterns, planet, valleys, word, recap, page, homes)
// to <topic-folder>/scenes/<scene-id>.js and prints the entry for the topic JSON.
import { copyFile, mkdir, access } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACES, SCHEMES } from './soundbook.mjs';

const [id, folder = '.', template = 'still'] = process.argv.slice(2);
const worlds = ['coins', 'scales', 'snowball', 'stamps', 'lanterns', 'planet', 'valleys', 'word', 'recap', 'page', 'homes'];   // references/worlds.md
const templates = ['still', 'place', 'fall', 'crowd', 'iceberg', 'bay', 'traced', 'valley', 'mechanism', 'poster', 'breakout', 'montage', 'sheet', ...worlds];
if (!templates.includes(template)) { console.error('Templates: ' + templates.join(', ') + '.'); process.exit(1); }
if (!id || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) || /-\d+$/.test(id)) {
  console.error('Use a lowercase scene ID like signal-room (no number after the last hyphen).');
  process.exit(1);
}
const target = join(resolve(folder), 'scenes', id + '.js');
try { await access(target); console.error('Cinema Deck: ' + target + ' exists already.'); process.exit(1); } catch {}
await mkdir(join(resolve(folder), 'scenes'), { recursive: true });
await copyFile(fileURLToPath(new URL('./scenes/' + (worlds.includes(template) ? 'worlds/' : '') + template + '.js', import.meta.url)), target);
console.log('Created ' + target + '\nAdd "' + id + '" to "sequence" and this entry to "scenes":\n' + JSON.stringify({ [id]: {
  title: '<scene title>', module: './scenes/' + id + '.js', transition: 'fade', sound: { scheme: '<what the claim does: ' + Object.keys(SCHEMES).join(', ') + '>', place: '<where we are: ' + Object.keys(PLACES).join(', ') + '>' },
  options: {
    still: { tag: ['<what the card says>', '<second line>'], many: 70 },
    fall: { count: 190 },
    crowd: { share: '@<fact id of a share, 0 to 1>', count: 5200, label: '<what one of them stands for>' },
    valley: { share: .6, rise: .2, labels: ['<share label>', '<rise label>'], palette: 'gold' },
    poster: { share: '@<fact id of a share, 0 to 1>', labels: ['<label sheet 1>', '<label sheet 2>', '<label sheet 3>', '<label sheet 4>'], palette: 'bauhaus' },
    mechanism: { teeth: [48, 12], turns: [1, 2], labels: [['<one cause>', '<many causes>'], ['<one result>', '<many results>']] },
    breakout: { points: [['<first label>', '@<fact id>'], ['<last label>', '@<fact id>']], inside: 3, title: '<title of the chart>', unit: '<unit>' },
    montage: { word: '<WORD>', words: ['<small word>', '<small word>'], looks: ['wall', 'steps', 'rings', 'rope', 'fill'] },
    sheet: { part: 'wall', labels: ['<left>', '<right>'], note: '<one remark>' },
    traced: { sun: [7, 10.5], mist: 1, quality: .5 },
    iceberg: { share: .105 },
    bay: { mist: 1, hour: 1, boat: 'rowboat', hut: 'cabin' },
    coins: { metal: 'gold', marks: [{ at: .8, text: '<what this height stands for>' }] },
    scales: { values: ['@<fact id left>', '@<fact id right>'], labels: ['<left>', '<right>'] },
    snowball: { radius: [.04, 1, 9] },
    stamps: { cells: [{ label: '<part A>', value: 3 }, { label: '<part B>', value: 9 }], cols: 2, highlight: [1], name: '<small print>' },
    lanterns: { count: 400, share: .3, other: 'out' },
    planet: { turn: 100 },
    valleys: { labels: ['<this world>', '<the other world>'], share: .72 },
    word: { text: '<WORD>', materials: ['plaster', 'metal', 'ice'] },
    recap: { labels: [] },
    page: { text: '<the question the room takes home>' },
    homes: { share: '@<fact id of a share, 0 to 1>', kind: 'colour', accent: '#3f8cff' },
  }[template],
  ...({ iceberg: { assets: { berg: 'library/berg.glb', trawler: 'library/trawler.glb' } }, bay: { assets: { rowboat: 'models/rowboat.glb', cabin: 'models/cabin.glb' } }, homes: { assets: { asphalt: 'library/asphalt.jpg', wall: 'library/wall.jpg' } } }[template]),
  beats: [
    { caption: '<what stands here, in one concrete sentence>', notes: '<what you say while this beat plays>', seconds: 5, hold: 4 },
    { figure: '<the number>', unit: '<unit and what it measures>', fact: '<ledger fact id>', say: .4, notes: '<what you point at>', seconds: 6, hold: 4 },
    { caption: '<what follows from it, in one concrete sentence>', say: .4, notes: '<where you pause>', seconds: 8, hold: 5 },
  ].filter((b, i) => template !== 'bay' || i !== 1),   // the bay has two beats: early, and an hour later
} }, null, 2) + '\nReplace every <placeholder>: the build refuses to finish while one is left. Every number needs a fact in the topic\'s "facts" ledger (references/research.md); option values can be "@fact-id". Captions: references/writing.md.' + (template === 'bay' ? '\nFetch the boat and the hut (the two commands stand in the first comment of the file), or take the line "assets" out: the scene runs without them.' : '') + (worlds.includes(template) ? '\nThis world is a technique with a motif of its own. Keep the technique, change the motif to your topic, unless its thing is your claim (references/worlds.md). Options: first comment of the file.' : ''));
