// node new-scene.mjs <scene-id> [topic-folder] [template]
// Copies a kit template (still: a real object on a table beside a window, the default; exhibit: bars or a sphere in a dark room;
// summit: columns from a sunset sea through the clouds;
// valley: fields in a mountain valley at golden hour; poster: flat print graphics, zooming from sheet to sheet;
// traced: a world computed per pixel, for the peak scene of a deck, see references/traced-worlds.md)
// to <topic-folder>/scenes/<scene-id>.js and prints the entry for the topic JSON.
import { copyFile, mkdir, access } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACES, SCHEMES } from './soundbook.mjs';

const [id, folder = '.', template = 'still'] = process.argv.slice(2);
const templates = ['still', 'traced', 'valley', 'summit', 'poster', 'exhibit'];
if (!templates.includes(template)) { console.error('Templates: ' + templates.join(', ') + '.'); process.exit(1); }
if (!id || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) || /-\d+$/.test(id)) {
  console.error('Use a lowercase scene ID like signal-room (no number after the last hyphen).');
  process.exit(1);
}
const target = join(resolve(folder), 'scenes', id + '.js');
try { await access(target); console.error('Cinema Deck: ' + target + ' exists already.'); process.exit(1); } catch {}
await mkdir(join(resolve(folder), 'scenes'), { recursive: true });
await copyFile(fileURLToPath(new URL('./scenes/' + template + '.js', import.meta.url)), target);
console.log('Created ' + target + '\nAdd "' + id + '" to "sequence" and this entry to "scenes":\n' + JSON.stringify({ [id]: {
  title: '<scene title>', module: './scenes/' + id + '.js', transition: template === 'exhibit' ? 'portal-in' : 'fade', sound: { scheme: '<what the claim does: ' + Object.keys(SCHEMES).join(', ') + '>', place: '<where we are: ' + Object.keys(PLACES).join(', ') + '>' },
  options: {
    still: { tag: ['<what the card says>', '<second line>'], many: 70 },
    exhibit: { object: 'bars', values: [3, 5, 8], labels: ['<name A>', '<name B>', '<name C>'], valueLabels: ['3', '5', '8'], highlight: 2, palette: 'night' },
    summit: { values: [100, 24, 10, 3], labels: ['<name A>', '<name B>', '<name C>', '<name D>'], valueLabels: ['100', '24', '10', '3'], cloud: 45, palette: 'sunset' },
    valley: { share: .6, rise: .2, labels: ['<share label>', '<rise label>'], palette: 'gold' },
    poster: { share: .26, blades: 26, ratio: 2, labels: ['<label sheet 1>', '<label sheet 2>', '<label sheet 3>', '<label sheet 4>'], palette: 'bauhaus' },
    traced: { sun: [7, 10.5], mist: 1, quality: .5 },
  }[template],
  beats: [
    { caption: '<what stands here, in one concrete sentence>', notes: '<what you say while this beat plays>', seconds: 5, hold: 4 },
    { figure: '<the number>', unit: '<unit and what it measures>', fact: '<ledger fact id>', say: .4, notes: '<what you point at>', seconds: 6, hold: 4 },
    { caption: '<what follows from it, in one concrete sentence>', say: .4, notes: '<where you pause>', seconds: 8, hold: 5 },
  ],
} }, null, 2) + '\nReplace every <placeholder>: the build refuses to finish while one is left. Every number needs a fact in the topic\'s "facts" ledger (references/research.md); option values can be "@fact-id". Captions: references/writing.md.');
