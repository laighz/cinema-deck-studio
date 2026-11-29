// All deck text in one Markdown file, for the humanize pass and for human editing.
//
//   node script.mjs export topic.json script.md
//   node script.mjs import script.md topic.json        writes topic.json in place (a .bak copy is kept)
//   node script.mjs check script.md topic.json         dry run of import
//
// The script lists every scene and beat. Editable: the deck title, scene titles, caption, unit, secondary and the
// notes paragraph(s). Locked: figure, source and the facts (shown for context). Import fails when a number, a
// locked field or a beat id changed, and warns when a name (a capitalised word inside a sentence) disappeared.
import { realpathSync } from 'node:fs';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { numbersIn } from './facts.mjs';

const EDIT = ['caption', 'unit', 'secondary'];
const LOCK = ['figure', 'source'];
const enc = s => String(s).replace(/\n/g, ' \\n ');
const dec = s => String(s).replace(/\s*\\n\s*/g, '\n').trim();

export function exportScript(topic) {
  const lines = [
    '<!-- cinema-deck script v1',
    '     Edit the text after "caption:", "unit:", "secondary:", the titles and the notes paragraphs.',
    '     Keep every line that starts with "##", "###" or "- figure/source/facts" exactly as it is.',
    '     Keep every number, unit, name and source unchanged. " \\n " is a deliberate line break in a caption. -->',
    '',
    '# ' + topic.title,
    '',
  ];
  if (topic.story?.thesis) lines.push('> Thesis (context, not imported): ' + topic.story.thesis, '');
  for (const id of topic.sequence) {
    const scene = topic.scenes[id];
    lines.push('## ' + id + ' · ' + (scene.title || ''), '');
    (scene.beats || []).forEach((beat, i) => {
      lines.push('### ' + id + '.' + (i + 1));
      for (const key of LOCK) if (beat[key] !== undefined && beat[key] !== '') lines.push('- ' + key + ' (locked): ' + enc(beat[key]));
      const refs = [].concat(beat.fact ?? [], beat.facts ?? []);
      if (refs.length) lines.push('- facts (locked): ' + refs.join(', '));
      for (const key of EDIT) if (beat[key] !== undefined && beat[key] !== '') lines.push('- ' + key + ': ' + enc(beat[key]));
      lines.push('');
      if ((beat.notes || '').trim()) lines.push(beat.notes.trim(), '');
    });
  }
  return lines.join('\n') + '\n';
}

export function parseScript(text) {
  const body = text.replace(/<!--[\s\S]*?-->/g, '');
  const out = { title: null, scenes: new Map(), beats: new Map() };
  let beat = null;
  for (const raw of body.split('\n')) {
    const line = raw.replace(/\s+$/, '');
    let m;
    if ((m = line.match(/^# (.+)$/))) { out.title = m[1].trim(); beat = null; continue; }
    if ((m = line.match(/^## ([a-z0-9-]+) · (.*)$/))) { out.scenes.set(m[1], m[2].trim()); beat = null; continue; }
    if ((m = line.match(/^### ([a-z0-9-]+)\.(\d+)$/))) { beat = { id: m[1] + '.' + m[2], fields: {}, notes: [] }; out.beats.set(beat.id, beat); continue; }
    if (line.startsWith('>')) continue;
    if (!beat) continue;
    if ((m = line.match(/^- (caption|unit|secondary|figure|source|facts)(?: \(locked\))?: ?(.*)$/))) { beat.fields[m[1]] = m[2]; continue; }
    beat.notes.push(line);
  }
  for (const b of out.beats.values()) b.notes = b.notes.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return out;
}

const nums = (s, locale) => numbersIn(s || '', locale).map(n => n.value).sort((a, b) => a - b).join(',');
// capitalised words not at the start of a sentence: names, places, organisations
const STOP = new Set(['I', 'OK', 'TV', 'CO']);
const names = s => new Set([...String(s || '').matchAll(/(?<=[\p{Ll}\d,;]\s)([A-ZÄÖÜ][\p{L}-]+)(?![’'][a-z])/gu)].map(m => m[1]).filter(w => !STOP.has(w)));

/** Merge an edited script into a topic. Returns { topic, errors, warnings, changed }. */
export function importScript(topic, text) {
  const s = parseScript(text), locale = topic.locale || 'en';
  const errors = [], warnings = [];
  let changed = 0;
  const next = structuredClone(topic);
  if (s.title && s.title !== topic.title) { next.title = s.title; changed++; }
  const expected = [];
  for (const id of topic.sequence) (topic.scenes[id].beats || []).forEach((_, i) => expected.push(id + '.' + (i + 1)));
  for (const id of expected) if (!s.beats.has(id)) errors.push(id + ': beat missing from the script. Keep every ### heading.');
  for (const id of s.beats.keys()) if (!expected.includes(id)) errors.push(id + ': not a beat of this deck.');
  for (const [id, title] of s.scenes) {
    if (!next.scenes[id]) { errors.push(id + ': unknown scene.'); continue; }
    if (title && title !== topic.scenes[id].title) { next.scenes[id].title = title; changed++; }
  }
  for (const id of expected) {
    const b = s.beats.get(id); if (!b) continue;
    const [sid, n] = [id.slice(0, id.lastIndexOf('.')), Number(id.slice(id.lastIndexOf('.') + 1)) - 1];
    const old = topic.scenes[sid].beats[n], beat = next.scenes[sid].beats[n];
    for (const key of LOCK) {
      const was = old[key] === undefined || old[key] === '' ? undefined : enc(old[key]);
      if ((b.fields[key] ?? undefined) !== was) errors.push(id + '.' + key + ': locked field changed. Restore "' + (was ?? '') + '".');
    }
    const refs = [].concat(old.fact ?? [], old.facts ?? []).join(', ');
    if ((b.fields.facts ?? '') !== refs) errors.push(id + '.facts: locked field changed. Restore "' + refs + '".');
    for (const key of [...EDIT, 'notes']) {
      const before = key === 'notes' ? (old.notes || '').trim() : old[key] === undefined ? '' : String(old[key]);
      const after = key === 'notes' ? b.notes : b.fields[key] === undefined ? '' : dec(b.fields[key]);
      if (after === before) continue;
      if (nums(before, locale) !== nums(after, locale)) {
        errors.push(id + '.' + key + ': numbers changed (' + (nums(before, locale) || 'none') + ' → ' + (nums(after, locale) || 'none') + '). Keep every number as it was.');
        continue;
      }
      const lost = [...names(before)].filter(w => !names(after).has(w) && !after.includes(w));
      if (lost.length) warnings.push(id + '.' + key + ': name(s) no longer there: ' + lost.join(', ') + '. Check that no person, place or source was dropped.');
      if (!after && before) warnings.push(id + '.' + key + ': text removed.');
      if (after) beat[key] = after; else delete beat[key];
      changed++;
    }
  }
  return { topic: next, errors, warnings, changed };
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const [cmd, a, b] = process.argv.slice(2);
  try {
    if (cmd === 'export' && a && b) {
      const topic = JSON.parse(await readFile(resolve(a), 'utf8'));
      await writeFile(resolve(b), exportScript(topic));
      console.log('Wrote ' + resolve(b) + '. Run /humanize on it, then: node script.mjs import ' + b + ' ' + a);
    } else if ((cmd === 'import' || cmd === 'check') && a && b) {
      const topic = JSON.parse(await readFile(resolve(b), 'utf8'));
      const result = importScript(topic, await readFile(resolve(a), 'utf8'));
      for (const w of result.warnings) console.warn('Cinema Deck: script ' + w);
      if (result.errors.length) throw new Error('The script cannot be imported:\n  ' + result.errors.join('\n  '));
      if (cmd === 'import') {
        await copyFile(resolve(b), resolve(b) + '.bak');
        await writeFile(resolve(b), JSON.stringify(result.topic, null, 2) + '\n');
      }
      console.log((cmd === 'import' ? 'Imported ' : 'Would import ') + result.changed + ' changed text field(s) into ' + resolve(b) + (cmd === 'import' ? ' (previous version: ' + b + '.bak)' : '') + '.');
    } else {
      console.error('Usage: node script.mjs export topic.json script.md | import script.md topic.json | check script.md topic.json');
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('Cinema Deck: ' + error.message);
    process.exitCode = 1;
  }
}
