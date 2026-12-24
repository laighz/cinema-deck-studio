// Copy check: is a scene still the template it started from? The templates in scenes/ and scenes/worlds/ show a technique with
// a motif of their own. A deck keeps the technique and brings its own motif (references/worlds.md#use-it-as-it-is-or-change-the-motif).
// node copied.mjs scenes/x.js ...   prints the nearest template of each file and how much of it is left
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const here = new URL('./scenes/', import.meta.url), decks = new URL('../../examples/', import.meta.url), read = u => readFileSync(u, 'utf8');
// These take their motif from the topic by themselves: the deck's own word, its earlier pictures, its closing question
const OWN = ['word', 'recap', 'page', 'breakout'];
let shelf = null;
const templates = () => shelf ||= [...readdirSync(here).filter(f => f.endsWith('.js')).map(f => [f.slice(0, -3), new URL(f, here)]),
  ...readdirSync(new URL('worlds/', here)).filter(f => f.endsWith('.js')).map(f => [f.slice(0, -3), new URL('worlds/' + f, here)]),
  // the finished decks in examples/: their scenes are there to learn from, and they belong to their topic
  ...(existsSync(decks) ? readdirSync(decks).flatMap(d => { const at = new URL(d + '/scenes/', decks); return existsSync(at) ? readdirSync(at).filter(f => f.endsWith('.js')).map(f => ['examples/' + d + '/' + f.slice(0, -3), new URL(f, at)]) : []; }) : [])].map(([name, u]) => { const code = read(u); return { name, world: u.href.includes('/worlds/') || name === 'traced' || (name.includes('/') && /kit\.world\(/.test(code)), ...parts(code) }; });

// Code without comments, numbers and quoted text: moving a slider, a colour or a label is no new motif
const tokens = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1 ').replace(/'[^'\n]*'|"[^"\n]*"/g, ' S ').match(/[A-Za-z_]\w*|(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?|[^\s\w]/g)?.map(t => /^[.\d]/.test(t) && /\d/.test(t) ? '#' : t) || [];
const shingles = s => { const t = tokens(s), m = new Map(); for (let i = 0; i + 6 <= t.length; i++) { const k = t.slice(i, i + 6).join(' '); m.set(k, (m.get(k) || 0) + 1); } return m; };
// The shape of a traced world is everything its GLSL holds up to the function that lights it
const shape = s => s.match(/map\s*:\s*`([\s\S]*?)`/)?.[1] || '';
function parts(source) { return { all: shingles(source), map: shingles(shape(source)) }; }
const like = (a, b) => { let n = 0, A = 0, B = 0; for (const v of a.values()) A += v; for (const [k, v] of b) { B += v; n += Math.min(v, a.get(k) || 0); } return A && B ? n / Math.max(A, B) : 0; };

/** The template a scene file comes closest to: { name, world, all: 0..1, shape: 0..1 (0 when it is no traced world) } */
export function nearest(source) {
  const s = parts(source); let best = { name: '', world: false, all: 0, shape: 0 };
  for (const t of templates()) { const all = like(s.all, t.all); if (all > best.all) best = { name: t.name, world: t.world, all, shape: like(s.map, t.map) }; }
  return best;
}

/** Warnings for the build. board.render.unchanged is the author's reason why the template's own motif is the claim. A topic with "gallery": true shows the templates themselves. */
export function copied(id, source, board = {}, title = '') {
  const n = nearest(source); if (OWN.includes(n.name) ) return [];
  const deck = n.name.match(/^examples\/([^/]+)\//)?.[1]; if (deck && title && JSON.parse(read(new URL(deck + '/topic.json', decks))).title === title) return [];   // the example itself
  // Measured on earlier decks: scenes with a new motif keep 10-55 % of a template, the ones that only moved values 74-92 %
  const same = n.world ? n.all > .85 || n.shape > .8 : n.all > .7; if (!same) return [];
  const why = String(board?.render?.unchanged || '').trim(); if (why.split(/\s+/).length > 5) return [];
  return ['scene ' + id + ': still the template "' + n.name + '" (' + Math.round(n.all * 100) + ' % the same code' + (n.world ? ', shape ' + Math.round(n.shape * 100) + ' %' : '') + '). The same picture will stand in every deck that starts there. ' +
    (n.world ? 'Keep the technique and model your topic\'s own thing in "map" (references/worlds.md#use-it-as-it-is-or-change-the-motif)' : 'Give it your topic\'s own things, place and light') + ', or say in the board why its motif is the claim: "render": { "unchanged": "<reason>" }.'];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const f of process.argv.slice(2)) { const n = nearest(readFileSync(f, 'utf8')); console.log(f + ': ' + n.name + ', code ' + (n.all * 100).toFixed(0) + ' %, shape ' + (n.shape * 100).toFixed(0) + ' %'); }
