import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { beatCounts, patchRuntime, transitions } from './runtime.mjs';
import { patchBookends } from './bookends.mjs';
import { patchLoop } from './loop.mjs';
import { patchScenes } from './scenes.mjs';
import { patchSwarm } from './swarm.mjs';
import { patchTower } from './tower.mjs';
import { loadCustomFiles, unlisted } from './custom.mjs';
import { patchBench } from './bench.mjs';
import { patchSharp } from './sharp.mjs';
import { lintCaptions, placeholders } from './lint.mjs';
import { applyFacts, checkFacts } from './facts.mjs';
import { checkStory, deckSeconds } from './story.mjs';
import { bareSkin, checkBoard, cutNeeds, handMade, boardText } from './board.mjs';
import { copied } from './copied.mjs';
import { scriptData } from './script.mjs';
import { closeUp, restPose } from './closeup.mjs';
import { checkSound, cuesIn, patchSound, soundConf } from './sounddeck.mjs';
import { checkOwn, creditOf, ownSounds } from './ownsound.mjs';
import { countPages, pageMode, patchCaptionShadow, patchLocale, patchPages, reportTraces, scrubReference } from './localize.mjs';

const fingerprint = 'c0219937cce2590e6fbbb54894c54e8bcb89b4a9c564c3b61b9ae1328d53fb96';
const reference = new URL('./source.html', import.meta.url);
const example = fileURLToPath(new URL('./example.json', import.meta.url));

export const topicalKinds = Object.keys(beatCounts);

function quiet(task, sequence) {
  const warn = console.warn;
  console.warn = (...args) => { const text = String(args[0]); if (sequence.some(id => text.startsWith('Cinema Deck: ' + id + ' '))) warn(...args); };
  try { return task(); } finally { console.warn = warn; }
}

function normalized(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Provide a JSON deck object.');
  if (typeof value.title !== 'string' || !value.title.trim()) throw new Error('Give the deck a title.');
  if (value.locale !== undefined) {
    try { new Intl.DateTimeFormat(value.locale); } catch { throw new Error('Use a valid language tag in locale.'); }
    if (typeof value.locale !== 'string') throw new Error('Use a valid language tag in locale.');
  }
  const sequence = value.sequence;
  if (!Array.isArray(sequence) || !sequence.length || new Set(sequence).size !== sequence.length) {
    throw new Error('List at least one scene, without duplicate IDs, in sequence.');
  }
  const scenes = Object.create(null);
  for (const id of sequence) {
    if (typeof id !== 'string' || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) || /-\d+$/.test(id)) {
      throw new Error('Choose a lowercase scene ID without a numeric suffix after a hyphen: ' + id);
    }
    const original = Object.hasOwn(beatCounts, id);
    const src = value.scenes?.[id];
    if (!src || typeof src !== 'object' || Array.isArray(src)) {
      throw new Error('Add a scene object for ' + id + ' to scenes.');
    }
    if (typeof src.title !== 'string' || !src.title.trim()) throw new Error('Add a title in scenes.' + id + '.');
    if (original && src.module !== undefined) throw new Error('Choose a new ID for your custom scene: ' + id);
    if (original && value.rendererDemo !== true) {
      throw new Error('"' + id + '" is a scene of the reference talk and stays out of finished decks. Build your own: node new-scene.mjs <id> <folder> <template>; '
        + 'to close a talk, start from the template "page". (Only the renderer\'s own test decks set "rendererDemo": true.)');
    }
    if (!original && (typeof src.module !== 'string' || !src.module.trim())) {
      throw new Error('Specify a local scene module for ' + id + '.');
    }
    if (src.transition === 'fold' && !Object.hasOwn(beatCounts, id)) throw new Error('scene ' + id + ': the cut "fold" is gone. It folded the last picture into a paper boat, whatever the talk was about. Use "carry" (a thing stays and the next world grows around it), "portal-in" (the last picture hangs or lies in the next place) or "tear" (a printed sheet rips). references/choreography.md#which-cut-for-which-hand-over');
    if (src.transition !== undefined && !transitions.includes(src.transition)) throw new Error('scene ' + id + ': there is no transition "' + src.transition + '". Choose one of: ' + transitions.join(', ') + '.');
    if (!Array.isArray(src.beats) || (original ? src.beats.length !== beatCounts[id] : src.beats.length === 0)) {
      throw new Error(original ? 'Add ' + beatCounts[id] + ' beats to scenes.' + id + '.'
        : 'Give scenes.' + id + ' at least one beat.');
    }
    if (!original) {
      for (const field of ['options', 'hud', 'assets']) {
        if (src[field] !== undefined && (!src[field] || typeof src[field] !== 'object' || Array.isArray(src[field]))) {
          throw new Error('Use an object in scenes.' + id + '.' + field + '.');
        }
      }
      for (const [name, file] of Object.entries(src.assets || {})) {
        if (!name.trim() || typeof file !== 'string' || !file.trim()) {
          throw new Error('Use a named image path in scenes.' + id + '.assets.');
        }
      }
      if (src.soundBed !== undefined && (typeof src.soundBed !== 'string' || !Object.hasOwn(beatCounts, src.soundBed))) {
        throw new Error('Choose a reference scene ID for the sound bed in ' + id + '.');
      }
    }
    const beats = src.beats.map((beat, i) => {
      if (!beat || typeof beat !== 'object' || Array.isArray(beat)) {
        throw new Error('Add a beat object at scenes.' + id + '.beats[' + i + '].');
      }
      const result = { caption: '', source: '', notes: '', ...beat };
      for (const key of ['figure', 'unit']) if (result[key] !== undefined && typeof result[key] !== 'string' && !Number.isFinite(result[key])) throw new Error('Use text in scenes.' + id + '.beats[' + i + '].' + key + '.');
      for (const key of ['caption', 'source', 'notes']) {
        if (typeof result[key] !== 'string') throw new Error('Use text in scenes.' + id + '.beats[' + i + '].' + key + '.');
      }
      if (!original) {
        const timing = (key, fallback, minimum) => {
          if (beat[key] === undefined) return fallback;
          if (!Number.isFinite(beat[key]) || beat[key] < minimum) {
            throw new Error('Use ' + (minimum ? 'positive' : 'nonnegative') + ' seconds for ' + key + ' in ' + id + '.');
          }
          return beat[key];
        };
        result.dur = timing('seconds', 4, 0.001);
        result.delay = timing('delay', 0, 0);
        result.hold = timing('hold', 3, 0);
        if (beat.page !== undefined && typeof beat.page !== 'string' && !Number.isFinite(beat.page)) {
          throw new Error('Use text or a number for the page label in ' + id + '.');
        }
        result.page = String(beat.page ?? i + 1);
      }
      return result;
    });
    scenes[id] = { ...src, beats };
  }
  if (sequence[0] === 'pile') throw new Error('Put a recap after at least one other scene.');
  return { ...value, sequence, scenes };
}

/** Facts ledger, storyline and storyboard checks. Errors stop the build unless draft is set (then they print as warnings). */
export function checkContent(content, { draft = false, research = null, customFiles = null, read = null } = {}) {
  const models = customFiles?.size ? new Map([...customFiles].map(([id, c]) => [id, (c.files || []).map(([, f]) => f).filter(f => /\.glb$/i.test(f)).map(f => f.replace(/^.*\/|\.glb$/gi, ''))])) : null;
  const facts = checkFacts(applyFacts(content), research), story = checkStory(content), board = checkBoard(content, { models, read }), sound = checkSound(content, customFiles || new Map());
  const missing = [...(customFiles || [])].flatMap(([id, c]) => unlisted(c.expression, c.assets || {}).map(name => 'scenes.' + id + '.assets: the scene asks for "' + name + '", but it is not listed. Add "' + name + '": "' + (Object.values(content.scenes || {}).map(s => s.assets?.[name]).find(f => typeof f === 'string') || 'models/' + name + '.glb') + '" (or the file it is); without it the deck stops in this scene. A module shared by several scenes needs its files in every one of them, also where the options skip that line.'));
  const cuts = customFiles?.size ? cutNeeds(content, id => customFiles.get(id)?.expression) : [];
  const errors = [...missing, ...cuts, ...facts.errors.map(e => 'fact ' + e), ...story.errors, ...board.errors, ...sound.errors];
  const warnings = [...facts.warnings.map(e => 'fact ' + e), ...story.warnings, ...board.warnings, ...sound.warnings, ...[...(customFiles || [])].flatMap(([id, c]) => [...handMade(id, c.expression), ...(content.gallery ? [] : [...bareSkin(id, c.expression), ...copied(id, c.expression, content.board?.[id], content.title)])])];
  for (const [id, c] of customFiles || []) for (const [name, data] of Object.entries(c.assets || {})) if (/^data:model/.test(data) && restPose(Buffer.from(data.split(',')[1], 'base64'))) warnings.push('scene ' + id + ': the figure "' + name + '" stands with its arms stretched out, the rest pose of 3D software. A row of them looks like an unfinished placeholder. Fetch it again (models.mjs get takes a pose from the animation of the file, --pose .6 another one), or show people by what they leave behind: shoes, coats, tickets, empty chairs.');
  // the thing that carries a scene is seen large, unless the storyboard says that there are many small ones ("many": 51)
  for (const [id, c] of customFiles || []) { if (Number(content.board?.[id]?.hero?.many) >= 12) continue; const name = content.board?.[id]?.hero?.model, data = name && c.assets?.[name]; if (!data || c.files.some(([k, f]) => k === name && f.startsWith('library/'))) continue;
    const v = closeUp(Buffer.from(data.split(',')[1], 'base64')); if (!v.ok) warnings.push('board.' + id + '.hero.model: "' + name + '" is good only from afar: ' + v.why + '. The hero fills the frame, so take a better file (models.mjs search with another noun, Poly Haven first) and look at it large: closeup.mjs models/' + name + '.glb --out look.png. If the scene shows a dozen or more of them small, write the number into hero.many.'); }
  if (draft) return { errors: [], warnings: [...errors.map(e => 'draft, would fail: ' + e), ...warnings] };
  return { errors, warnings };
}

export function makeReferenceDeck(source, input, customFiles = new Map(), { draft = false, research = null, read = null, own = {} } = {}) {
  const actual = createHash('sha256').update(source).digest('hex');
  if (actual !== fingerprint) throw new Error('The bundled reference HTML did not match the source these scene bindings support.');
  const base = normalized(input);
  pageMode(base);
  const counted = countPages(base, input);
  const left = placeholders(counted);
  if (left.length) throw new Error('Replace the placeholders before building:\n  ' + left.join('\n  '));
  const checked = checkContent(counted, { draft, research, customFiles, read });
  for (const warning of checked.warnings) console.warn('Cinema Deck: ' + warning);
  if (checked.errors.length) throw new Error('Fix the facts, storyline, storyboard and scripts first (or build with --draft while you work):\n  ' + checked.errors.join('\n  '));
  const content = applyFacts(counted);
  // a scene that reads spec.script gets the numbers of its script as they stand there
  for (const [id, file] of customFiles) if (/\bspec\.script\b/.test(file.expression)) { const text = read?.(id); if (!text) throw new Error('Scene ' + id + ' reads spec.script, and script/' + id + '.md is missing.'); file.script = scriptData(text); }
  const custom = new Set(content.sequence.filter(id => !Object.hasOwn(beatCounts, id)));
  for (const warning of lintCaptions(content, custom)) console.warn('Cinema Deck: caption ' + warning);
  // Every reference scene is rebound, also the ones the deck does not use: their code stays in the
  // file, but none of the reference talk's captions, notes or labels do.
  const filler = id => ({ title: 'Scene', beats: Array.from({ length: beatCounts[id] }, () => ({ caption: '-', source: '', notes: '' })) });
  const full = { ...content, scenes: { ...Object.fromEntries(Object.keys(beatCounts).map(id => [id, filler(id)])), ...content.scenes } };
  let html = source;
  html = patchBookends(html, full);
  html = patchTower(html, full);
  html = patchLoop(html, full);
  html = patchSwarm(html, full);
  const captionBindings = Object.fromEntries(Object.entries(full.scenes)
    .filter(([id]) => Object.hasOwn(beatCounts, id) && id !== 'swarm' && id !== 'tower'));
  html = quiet(() => patchScenes(html, { ...full, scenes: captionBindings }), content.sequence);
  html = patchPages(html, content, new Set(Object.keys(beatCounts)));
  html = patchLocale(html, content);
  html = patchCaptionShadow(html, content);
  html = patchRuntime(html, content, customFiles);
  html = patchSound(html, soundConf(content, customFiles, undefined, own));
  html = patchSharp(html);
  html = scrubReference(html);
  html = patchBench(html, process.argv.includes('--bench'), process.argv.includes('--cost'));
  reportTraces(html, input);

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  if (scripts.length !== 2) throw new Error('The reference HTML has an unexpected script layout.');
  scripts.forEach((match, i) => new Script(match[1], { filename: 'reference-script-' + (i + 1) + '.js' }));
  return html;
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const draft = process.argv.includes('--draft');
  const input = resolve(args[0] || example);
  const output = resolve(args[1] || 'cinema-deck.html');
  try {
    const conf = JSON.parse(await readFile(input, 'utf8'));
    const content = normalized(conf);
    // --draft --board before the scenes are written: check facts, storyline and storyboard, write storyboard.md, build no deck
    const read = id => { const f = resolve(dirname(input), 'script', id + '.md'); return existsSync(f) ? readFileSync(f, 'utf8') : null; };   // the scripts of the scenes
    const unwritten = content.sequence.filter(id => typeof content.scenes?.[id]?.module === 'string' && !existsSync(resolve(dirname(input), content.scenes[id].module)));
    if (draft && process.argv.includes('--board') && unwritten.length) {
      const checked = checkContent(content, { draft, read }); for (const w of checked.warnings) console.warn('Cinema Deck: ' + w);
      if (content.board) await writeFile(resolve(dirname(input), 'storyboard.md'), boardText(applyFacts(content)));
      console.log('Storyboard checked, ' + checked.warnings.length + ' remarks. No deck yet: ' + unwritten.join(', ') + (unwritten.length > 1 ? ' have' : ' has') + ' no scene file.'); process.exit(0);
    }
    const customFiles = await loadCustomFiles(content, dirname(input));
    // Library objects need their credit: every .glb must be listed in models/credits.json; CC BY credits go into the scene's last notes
    const creditsOf = async file => { try { return JSON.parse(await readFile(file, 'utf8')); } catch { return {}; } };
    const own = await creditsOf(resolve(dirname(input), 'models/credits.json')), builtIn = await creditsOf(new URL('../library/credits.json', import.meta.url));
    const credited = [];
    for (const [id, { files }] of customFiles) { const lines = [];
      for (const [, f] of files) { if (!/\.glb$/i.test(f)) continue; const c = (f.startsWith('library/') ? builtIn : own)[f.replace(/^.*\/|\.glb$/gi, '')];
        if (!c) throw new Error('Model ' + f + ' has no entry in models/credits.json. Download models with models.mjs get, which records the credit.');
        if (c.licence !== 'CC0') lines.push('3D model: "' + c.name + '" by ' + c.author + ', ' + c.licence + ', ' + c.url); }
      const last = conf.scenes[id].beats.at(-1); if (lines.length && !String(last.notes || '').includes(lines[0])) last.notes = (last.notes ? last.notes + '\n\n' : '') + lines.join('\n');  if (lines.length) credited.push(...lines.map(l => id + ': ' + l.replace(/^3D model: /, '').replace(/, https.*/, ''))); }
    if (credited.length) console.log('Credits in the notes of the last beat (they have to stay when the file is passed on): ' + [...new Set(credited)].join('; ') + (credited.some(l => /BY-SA/.test(l)) ? '. BY-SA asks that a changed model is passed on under the same licence: prefer a CC0 or CC BY object where there is one' : ''));
    // Sounds of one's own: only those a scene plays are read; a recording under CC BY gets its line in the last notes of the first scene that plays it.
    const cuesOf = id => new Set([...(customFiles.has(id) ? cuesIn(customFiles.get(id).expression) : []), ...(conf.scenes[id].sound?.tools || [])]), sounds = checkOwn(conf.sound?.own).length ? {} : await ownSounds(conf, dirname(input), new Set([...conf.sequence.flatMap(id => [...cuesOf(id)]), ...(soundConf(conf, customFiles)?.use || [])]));
    for (const n of Object.keys(sounds)) { const line = creditOf(conf.sound.own[n]), id = conf.sequence.find(id => cuesOf(id).has(n)); if (!line || !id) continue; const last = conf.scenes[id].beats.at(-1); if (!String(last.notes || '').includes(line)) last.notes = (last.notes ? last.notes + '\n\n' : '') + line; console.log('Credit in the notes of ' + id + ' (it has to stay when the file is passed on): ' + line); }
    let research = null;
    if (typeof conf.research === 'string') { try { research = await readFile(resolve(dirname(input), conf.research), 'utf8'); } catch {} }
    const result = makeReferenceDeck(await readFile(reference, 'utf8'), conf, customFiles, { draft, research, read, own: sounds });
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, result);
    // The step authors skip: other shots than their own first one, written before the tools are opened (measured with blind judges, see references/storyboard.md).
    if (!content.gallery && content.sequence.filter(id => content.board?.[id]?.shot).length > 3 && !/[\\/]examples[\\/]/.test(resolve(input)) && !['own.md', 'strangers.md'].some(f => existsSync(resolve(dirname(input), 'ideas', f)))) console.warn('Cinema Deck: ideas: no ideas/own.md and no ideas/strangers.md beside the topic. Close the guides and write three shots per claim first: node ideas.mjs form ' + input + ' (references/storyboard.md#ideas-before-tools).');
    if (content.board && process.argv.includes('--board')) await writeFile(resolve(dirname(input), 'storyboard.md'), boardText(applyFacts(content)));
    console.log(output + ' (' + conf.sequence.length + ' scenes, ' + Object.values(content.scenes).reduce((n, s) => n + s.beats.length, 0) + ' beats, about ' + (deckSeconds(content) / 60).toFixed(1) + ' min, ' + Buffer.byteLength(result) + ' bytes' + (draft ? ', DRAFT: facts, storyline, storyboard and scripts not enforced' : '') + ')');
  } catch (error) {
    console.error('Cinema Deck: ' + error.message);
    process.exitCode = 1;
  }
}
