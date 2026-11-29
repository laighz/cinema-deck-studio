// Turn the facts table of a research file into ledger entries for the topic JSON.
// node research.mjs facts research.md [prefix]      prints a JSON array to paste into "facts" (or merge by hand)
//
// The table is any Markdown table whose header names at least claim, value, unit and source (case-insensitive);
// id, year, url, quote, primary are used when present. Rows without a quote take the whole row text as the quote, so the
// build can still check that every fact really comes from the file. Free-form research files are transcribed by hand:
// copy each passage verbatim into "quote" and set "from" to the file name.
import { realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'fact';

export function factsFromResearch(text, file = 'research.md', prefix = '') {
  const lines = text.split('\n'), out = [], ids = new Set();
  for (let i = 0; i < lines.length - 1; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) continue;
    const head = cells(lines[i]).map(h => h.toLowerCase());
    const col = name => head.findIndex(h => h === name || h.startsWith(name));
    if (['claim', 'value', 'unit', 'source'].some(k => col(k) < 0)) continue;
    for (let j = i + 2; j < lines.length && /^\s*\|/.test(lines[j]); j++) {
      const c = cells(lines[j]), get = k => (col(k) >= 0 ? c[col(k)] ?? '' : '').trim();
      const claim = get('claim'); if (!claim) continue;
      let id = (prefix ? prefix + '-' : '') + (get('id') ? slug(get('id')) : slug(claim)); while (ids.has(id)) id += '-2'; ids.add(id);
      const raw = get('value').replace(/[\s  ]/g, '').replace(/,(?=\d{3}\b)/g, ''), value = Number(raw.replace(',', '.'));
      const year = parseInt(get('year'), 10);
      const fact = { id, claim, value: Number.isFinite(value) ? value : get('value'), unit: get('unit'), source: get('source') };
      if (Number.isFinite(year)) fact.year = year;
      if (/^https?:\/\//.test(get('url'))) fact.url = get('url');
      if (get('primary')) fact.primary = get('primary');
      fact.quote = get('quote') || lines[j].trim();
      fact.from = basename(file) + '#L' + (j + 1);
      if (!Number.isFinite(value)) fact.qualitative = true;
      out.push(fact);
    }
  }
  return out;
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const [cmd, file, prefix = ''] = process.argv.slice(2);
  if (cmd !== 'facts' || !file) { console.error('Usage: node research.mjs facts research.md [prefix]'); process.exit(1); }
  const facts = factsFromResearch(await readFile(resolve(file), 'utf8'), file, prefix);
  if (!facts.length) { console.error('Cinema Deck: no facts table found (a Markdown table with claim, value, unit and source columns). Transcribe the facts by hand, see references/research.md.'); process.exitCode = 1; }
  else console.log(JSON.stringify(facts, null, 2));
}
