#!/usr/bin/env node
// Somebody listens. sounds.mjs --check measures loudness and tuning; it cannot say whether "register" sounds like a till. This asks a model that
// knows real recordings: every sound is played to it without its name, and it has to find the right sentence among all others.
//   node listen.mjs [name …]                                   effects and places of the sound book (without names: all of them)
//   node listen.mjs --topic topic.json                         the effects this talk plays and its own sounds
//   node listen.mjs --pick "ice cracking on a lake" a.wav …    which of these files is it? best one first
//   node listen.mjs --make "ice cracking on a lake" sounds/icebreak.wav [--takes 6] [--ask "a frozen lake cracks" …]
//                                                              calculates takes, keeps the best one, prints the lines for the topic. The first sentence is what a
//                                                              stranger should hear; every --ask is another wording for the tool that calculates, all takes compete
// It hears what a thing is. It has no taste: which of two good ones is nicer, a person decides (the sound board, or listen.mjs --page).
//   node listen.mjs --page out.html old/ new/                  two folders with the same file names as a blind comparison for people
// The listener is earshot (MIT, about 3 GB with its two models, runs on the processor, nothing leaves the machine). Without it everything else works as before.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packSound, packedWav, readWav } from './ownsound.mjs';
import * as BOOK from './soundbook.mjs';

const HOME = join(homedir(), '.cinema-deck', 'earshot'), PYTHON = process.env.EARSHOT_PYTHON || [join(HOME, 'bin/python'), join(HOME, 'Scripts/python.exe')].find(existsSync) || 'python3';
const HOW = `No listener is installed. Once, about 3 GB:
  python3 -m venv ${HOME}
  ${HOME}/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
  ${HOME}/bin/pip install "earshot[listen] @ git+https://github.com/Leonxlnx/earshot@613c86743cc912c1dbbbf7a8c54ac472184b5b05"
  ${HOME}/bin/earshot doctor --fetch
Or name a Python that has it: EARSHOT_PYTHON=/path/to/python.`;

/** clear: right on the first try. close: among the first three. unclear: a stranger hears something else. */
export const heardAs = ({ rank, z }) => rank === 1 && z >= 2.5 ? 'clear' : rank <= 3 && z >= 1.5 ? 'close' : 'unclear';
/** The best take: first the rank among all sentences, then how well the sentence fits. */
export const best = rows => [...rows].sort((a, b) => a.rank - b.rank || b.z - a.z)[0];

function ear(job) {
  const r = spawnSync(PYTHON, [fileURLToPath(new URL('./ear.py', import.meta.url))], { input: JSON.stringify(job), encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, PYTHONSAFEPATH: '1' } });
  if (r.error || /No module named '?(earshot|torch|transformers|librosa)/.test(r.stderr || '')) throw new Error(HOW); if (r.status) throw new Error('The listener failed: ' + String(r.stderr).trim().split('\n').slice(-3).join(' ')); return JSON.parse(r.stdout);
}
const CROWD = Object.values(BOOK.HEARD.effects), line = r => `${{ clear: '·', close: '~', unclear: '✗' }[heardAs(r)]} ${r.name.padEnd(12)} ${heardAs(r).padEnd(8)} place ${String(r.rank).padStart(2)} of ${r.of}   fit ${r.z.toFixed(1).padStart(4)}   ${heardAs(r) === 'clear' ? r.say : `"${r.say}"? rather: ${r.rather.slice(0, 2).join(', ')} | ${r.like.slice(0, 2).join(', ')}`}`;
const crowdFor = name => Object.entries(BOOK.HEARD.effects).filter(([n]) => n !== name).map(([, s]) => s), report = rows => { rows.sort((a, b) => a.rank - b.rank || b.z - a.z).forEach(r => console.log(line(r))); const n = k => rows.filter(r => heardAs(r) === k).length; console.log(`${rows.length} heard: ${n('clear')} clear, ${n('close')} close, ${n('unclear')} unclear. Deep and abstract sounds are hard for it; an unclear one is a reason to listen yourself, not a fault.`); };

async function book(names, folder) {   // renders parts of the sound book and lets them be heard
  const { jobsFor, levels, render, wav } = await import('./sounds.mjs'), kinds = { ...BOOK.HEARD.effects, ...BOOK.HEARD.places }, lost = names.filter(n => !kinds[n]); if (lost.length) console.log('Nothing real to compare with: ' + lost.join(', ') + '.');
  const want = names.length ? names.filter(n => kinds[n]) : Object.keys(kinds), files = []; if (!want.length) return [];
  await render(jobsFor(want).filter(j => j.kind === 'effect' || j.kind === 'place'), { trims: (await levels()).trims, visit: async (j, L, R, error) => { if (error) throw new Error(j.name + ': ' + error); const file = join(folder, j.name + '.wav'); await writeFile(file, wav(L, R)); files.push({ name: j.name, file, start: j.effect ? .15 : null, say: kinds[j.name] }); } }); return files;
}
const hear = (files, own = []) => { const places = new Set(Object.keys(BOOK.HEARD.places)), a = files.filter(f => !places.has(f.name)), b = files.filter(f => places.has(f.name)); return [...(a.length ? ear({ sounds: a, crowd: Object.entries(BOOK.HEARD.effects).filter(([n]) => !own.includes(n)).map(([, s]) => s) }) : []), ...(b.length ? ear({ sounds: b, crowd: Object.values(BOOK.HEARD.places) }) : [])]; };

/** Two folders of WAVs as a page for people: which one sounds more like the sentence? Sides are shuffled, both are brought to the same loudness (the louder one would win), the result can be copied. */
export async function page(a, b, say = n => n) {
  const names = (await readdir(a)).filter(f => /\.wav$/.test(f) && existsSync(join(b, f))).sort(); if (!names.length) throw new Error('The two folders share no WAV files with the same name.');
  const pair = files => { const p = files.map(f => packSound(readWav(readFileSync(f)))), g = p.map(q => 10 ** (-q.loud / 20)), c = Math.min(1 / Math.max(...g), .1); return p.map((q, i) => { const d = Buffer.from(q.data, 'base64'); for (let k = 0; k < d.length; k += 2) d.writeInt16LE(Math.round(d.readInt16LE(k) * Math.min(1, g[i] * c)), k); return 'data:audio/wav;base64,' + packedWav({ data: d.toString('base64') }).toString('base64'); }); };
  let s = 7; const flip = names.map(() => (s = s * 16807 % 2147483647) % 2), rows = names.map((f, i) => ({ n: f.replace(/\.\w+$/, ''), say: say(f.replace(/\.\w+$/, '')), s: pair(flip[i] ? [join(b, f), join(a, f)] : [join(a, f), join(b, f)]) })), key = flip.map(v => v ? 'BA' : 'AB');
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Which one sounds right?</title><style>:root{color-scheme:light dark}body{font:17px/1.5 system-ui,sans-serif;max-width:44rem;margin:2rem auto;padding:0 1rem}h1{font-size:1.5rem}section{display:grid;grid-template-columns:1fr auto auto auto;gap:.6rem;align-items:center;padding:.7rem 0;border-bottom:1px solid #8884}button{font:inherit;padding:.45rem .8rem;border:1px solid #888;border-radius:.5rem;background:none;color:inherit;cursor:pointer}button[aria-pressed=true]{background:#2a6;color:#fff;border-color:#2a6}textarea{width:100%;height:6rem;font:14px monospace}@media(max-width:34rem){section{grid-template-columns:1fr 1fr 1fr}section b{grid-column:1/-1}}</style>
<h1>Which one sounds right?</h1><p>Play both, then choose the one that sounds more like the words. You do not see which one is old and which is new.</p><main></main><h2>Result</h2><p id="sum"></p><textarea readonly aria-label="Result to copy"></textarea>
<script>const R=${JSON.stringify(rows)},K=${JSON.stringify(key)},P={};let on;const play=s=>{on&&on.pause();on=new Audio(s);on.play()},m=document.querySelector('main');R.forEach((r,i)=>{const e=document.createElement('section'),t=document.createElement('b');t.textContent=r.say;e.append(t);const pick=[];r.s.forEach((s,k)=>{const g=document.createElement('span'),p=document.createElement('button'),c=document.createElement('button');p.textContent='▶ '+(k+1);p.onclick=()=>play(s);c.textContent='this one';c.setAttribute('aria-pressed',false);c.onclick=()=>{P[r.n]=k;pick.forEach((q,j)=>q.setAttribute('aria-pressed',j===k));sum()};pick.push(c);g.append(p,' ',c);e.append(g)});const n=document.createElement('button');n.textContent='same';n.setAttribute('aria-pressed',false);n.onclick=()=>{P[r.n]=2;pick.forEach((q,j)=>q.setAttribute('aria-pressed',j===2));sum()};pick.push(n);e.append(n);m.append(e)});
function sum(){const o={old:[],new:[],same:[]};R.forEach((r,i)=>{const k=P[r.n];if(k===undefined)return;o[k===2?'same':K[i][k]==='A'?'old':'new'].push(r.n)});const d=o.old.length+o.new.length+o.same.length;document.getElementById('sum').textContent=d+' of '+R.length+' decided.'+(d===R.length?' New '+o.new.length+', old '+o.old.length+', same '+o.same.length+'.':'');document.querySelector('textarea').value=d===R.length?'new: '+o.new.join(' ')+'\\nold: '+o.old.join(' ')+'\\nsame: '+o.same.join(' '):''}sum()</script>`;
}

async function main() {
  const args = process.argv.slice(2), take = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; }, takes = +(take('--takes') || 6), asks = [], folder = mkdtempSync(join(tmpdir(), 'listen-'));
  for (let a; (a = take('--ask'));) asks.push(a);
  try {
    if (args[0] === '--page') { const [, out, a, b] = args; if (!b) throw new Error('Usage: listen.mjs --page out.html old/ new/'); await mkdir(dirname(resolve(out)), { recursive: true }); await writeFile(resolve(out), await page(resolve(a), resolve(b), n => BOOK.HEARD.effects[n] || BOOK.HEARD.places[n] || n)); console.log('Page: ' + resolve(out)); return; }
    if (args[0] === '--pick') { const [, say, ...files] = args; if (!files.length) throw new Error('Usage: listen.mjs --pick "what it should be" a.wav b.wav …'); report(ear({ sounds: files.map(f => ({ name: basename(f, '.wav'), file: resolve(f), say })), crowd: CROWD })); return; }
    if (args[0] === '--make') { const [, say, out] = args; if (!out || !/\.wav$/.test(out)) throw new Error('Usage: listen.mjs --make "ice cracking on a lake" sounds/icebreak.wav [--takes 6]');
      const name = basename(out, '.wav'), made = ear({ make: { asks: asks.length ? asks : [say], folder, takes } }), sounds = made.flatMap((m, k) => m.files.map((f, i) => ({ name: (made.length > 1 ? 'ask ' + (k + 1) + ' ' : '') + 'take ' + (i + 1), file: resolve(f), say, design: m.design }))), rows = ear({ sounds, crowd: crowdFor(name) }), top = best(rows), design = sounds.find(s => s.name === top.name).design; report(rows);
      made.forEach(m => console.log(`"${m.words}": design ${m.design}${m.missing.length ? ', not understood: ' + m.missing.join(', ') : ''}${m.also.length ? '; near it: ' + m.also.slice(0, 3).join(', ') : ''}`)); await mkdir(dirname(resolve(out)), { recursive: true }); await writeFile(resolve(out), packedWav(packSound(readWav(await readFile(top.file)))));
      console.log(`\n${top.name} is in ${out} (design ${design}).${heardAs(top) === 'unclear' ? ' It does not sound like that yet: say it in other words (--ask), or look for a CC0 recording.' : ''}\n"sound": { "own": { "${name}": { "file": "${relative(process.cwd(), resolve(out)).replaceAll('\\', '/')}", "hear": ${JSON.stringify(say)}, "from": "made with earshot, ${design}" } } }   (the path counts from the topic file)`); return; }
    let files, mine = []; if (args[0] === '--topic') { const { cuesIn } = await import('./sounddeck.mjs'), topic = JSON.parse(await readFile(resolve(args[1]), 'utf8')), base = dirname(resolve(args[1])), own = topic.sound?.own || {}, names = new Set(); mine = Object.keys(own);
      for (const id of topic.sequence) { const s = topic.scenes[id]; (s.sound?.tools || []).forEach(t => names.add(t)); if (s.sound?.place) names.add(s.sound.place); if (s.module) cuesIn(await readFile(resolve(base, s.module), 'utf8')).forEach(n => names.add(n)); }
      files = [...await book([...names].filter(n => !own[n]), folder), ...Object.entries(own).flatMap(([name, o]) => [].concat(o.file).map((f, i, l) => ({ name: name + (l.length > 1 ? ' ' + (i + 1) : ''), file: resolve(base, f), say: o.hear })))];
    } else files = await book(args, folder);
    if (files.length) report(hear(files, mine));
  } finally { rmSync(folder, { recursive: true, force: true }); }
}
const self = fileURLToPath(import.meta.url); if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(self)) main().catch(e => { console.error(e.message || e); process.exitCode = 1; });
