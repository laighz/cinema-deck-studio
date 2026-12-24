// Facts ledger: every number on screen comes from a researched, checked source or is marked as an illustration.
//
// Topic JSON:
//   "facts": [
//     { "id": "beef-ghg", "claim": "Greenhouse gas emissions per 1 kg of beef from a beef herd, global mean, farm to retail",
//       "value": 99.48, "unit": "kg CO2e per kg", "source": "Poore & Nemecek 2018, Science; Our World in Data", "year": 2018,
//       "url": "https://ourworldindata.org/...", "checked": "2026-11-29", "quote": "Beef (beef herd): 99.48 kg" },
//     { "id": "beef-vs-tofu", "claim": "Beef emits this many times as much as tofu per kg", "value": 31, "unit": "times",
//       "derivedFrom": ["beef-ghg", "tofu-ghg"], "formula": "99.48 / 3.16" }
//   ]
// A beat points at its facts with "fact": "id" or "facts": ["id", ...]; a scene can list "facts" for its labels.
// A beat that shows invented quantities sets "illustration": true and says "illustration" on screen.
// Option values "@id" are replaced by the fact's value at build time, "@id/100" by the value divided by 100.

import { aloud } from './story.mjs';

const SOURCED = ['id', 'claim', 'value', 'unit', 'source', 'year', 'url', 'checked'];
const HEDGE = /\b(about|around|roughly|nearly|almost|over|more than|under|less than|up to|some|approximately|circa|ca\.|etwa|rund|fast|knapp|über|mehr als|unter|weniger als|bis zu)\b|[~≈<>≥≤]/i;
const ILLUSTRATION = /\b(illustration|illustrative|illustrated|example|hypothetical|assumed|modelled|modeled|illustriert|beispiel|annahme|angenommen)\b/i;

/** Numbers as shown on screen, with their shown precision. "30,000" → 30000; "1.3" → 1.3 (1 decimal); German "1,3" → 1.3. */
export function numbersIn(text, locale = 'en') {
  if (!text) return [];
  const comma = /^(de|fr|es|it|nl|pt|pl|cs|da|sv|nb|fi|tr|ru)\b/i.test(locale);
  const found = [];
  // ignore chemical subscripts and superscripts (CO₂, m³), they are not ASCII digits anyway
  const re = /(?<![\w.,])[-−]?\d{1,3}(?:([,.   ])\d{3})+(?:[.,]\d+)?(?![\d])|(?<![\w.,])[-−]?\d+(?:[.,]\d+)?(?![\d])/g;
  for (const m of String(text).matchAll(re)) {
    let s = m[0].replace('−', '-');
    const group = comma ? /[.   ](?=\d{3}(\D|$))/g : /[,   ](?=\d{3}(\D|$))/g;
    s = s.replace(group, '');
    if (comma) s = s.replace(',', '.');
    else if (/^\-?\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
    const value = Number(s);
    if (!Number.isFinite(value)) continue;
    const decimals = (s.split('.')[1] || '').length;
    found.push({ text: m[0], value, decimals, index: m.index });
  }
  return found;
}

// A clock time (12:30) is not a quantity, so it needs no source.
const counted = (text, locale) => numbersIn(String(text ?? '').replace(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b/g, m => ' '.repeat(m.length)), locale);

// "39 of 100" and "Of 100 bags, 4 are lost" say a sourced percentage in things that can be counted: the 100 needs no source of its own.
const base = (n, text, pool) => n.value === 100 && /\b(of|in|out of|per|every|von|je|pro)\s+(every\s+)?100\b/i.test(text) && pool.some(f => /percent|%|share|proportion|anteil|prozent/i.test(f.unit + ' ' + f.claim));

const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

/** Does the shown number n match fact f? Rounded to the shown precision, as a share in percent, a literal in the claim, or within 5 % when hedged. */
export function matches(n, fact, context = '') {
  const v = typeof fact.value === 'number' ? fact.value : Number(fact.value);
  const candidates = [];
  if (Number.isFinite(v)) {
    candidates.push(v);
    if (/share|fraction|ratio of|proportion|anteil/i.test(fact.unit + ' ' + fact.claim) && Math.abs(v) <= 1) candidates.push(v * 100);
    if (/percent|%/i.test(fact.unit) ) candidates.push(v / 100);
  }
  for (const c of candidates) {
    if (round(c, n.decimals) === n.value) return true;
    if (HEDGE.test(context) && c !== 0 && Math.abs(n.value - c) / Math.abs(c) <= 0.05) return true;
  }
  if (Number.isFinite(fact.year) && n.value === fact.year) return true;
  const literal = [fact.claim, fact.unit, ...(fact.display || [])].join(' ');
  return numbersIn(literal).some(x => x.value === n.value);
}

const squash = t => String(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();

const WORDS = { zero: 0, one: 1, once: 1, single: 1, two: 2, twice: 2, double: 2, doubled: 2, three: 3, triple: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1e3, half: .5, third: 1 / 3, fifth: .2, quarter: .25, quarters: .25, tenth: .1 };
const SCALE = [[/^\s*-?\s*(thousand|k\b|tsd)/i, 1e3], [/^\s*-?\s*(million|mio|mn\b|m\b)/i, 1e6], [/^\s*-?\s*(billion|bn\b|mrd)/i, 1e9], [/^\s*-?\s*(trillion|tn\b)/i, 1e12], [/^\s*(×|x|\*|·)\s*10/, 0]];
/** Does the quote state the value of its fact? "$6.3 billion" states 6300000000, "one in four" 0.25 and 25, "three-minute" 3. */
export function states(quote, value) {
  const v = Math.abs(Number(value)); if (!Number.isFinite(v)) return true;
  const found = numbersIn(quote).flatMap(n => { const rest = String(quote).slice(n.index + n.text.length), k = SCALE.find(([re]) => re.test(rest))?.[1]; if (k === 0) return [v]; return [Math.abs(n.value), ...(k ? [Math.abs(n.value) * k] : [])]; });
  const words = (String(quote).toLowerCase().match(/[a-z]+/g) || []).map(w => WORDS[w] ?? WORDS[w.replace(/fold$/, '')]).filter(x => x !== undefined); found.push(...words); words.forEach((w, i) => { const next = words[i + 1]; if (next !== undefined) found.push(w * next, w + next, w / next); });
  for (const [x] of String(quote).matchAll(/\d+(?:\.\d+)?/g)) found.push(Number(x));   // rows of a table: 2010,99.48
  for (const [, h, m] of String(quote).matchAll(/\b(\d{1,2}):([0-5]\d)\b/g)) found.push(Number(h) + m / 60);   // 8:30 is 8.5
  for (const [, h, m] of String(quote).matchAll(/\b(\d+)\s*(?:h|hrs?|hours?|std\.?|stunden?)\b\.?\s*(?:and\s+|und\s+)?(\d{1,2})\s*(?:m|min|mins|minutes?|minuten)\b/gi)) found.push(Number(h) + m / 60, h * 60 + Number(m));   // 12h 30 mins is 12.5 hours or 750 minutes
  const near = (a, b) => Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * 1e-3), pairs = found.flatMap((x, i) => found.slice(i + 1).filter(y => y).flatMap(y => [x / y, y / (x || 1)]));
  return [...found, ...pairs].some(x => near(x, v) || near(x, v * 100) || near(x, v / 100) || near(x, v * 1e3) || near(x, v / 1e3) || near(x, v * 1e6));
}

/** Validate the ledger itself. research: text of the user's research file, when the topic names one. */
export function checkLedger(facts, research = null) {
  const errors = [], warnings = [];
  if (facts === undefined) return { errors, warnings, byId: new Map() };
  if (!Array.isArray(facts)) return { errors: ['facts: use an array of fact objects.'], warnings, byId: new Map() };
  const byId = new Map();
  facts.forEach((f, i) => {
    const where = 'facts[' + i + ']' + (f?.id ? ' (' + f.id + ')' : '');
    if (!f || typeof f !== 'object') { errors.push(where + ': use an object.'); return; }
    if (typeof f.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(f.id)) { errors.push(where + ': give it a lowercase id like "beef-ghg".'); return; }
    if (byId.has(f.id)) errors.push(where + ': duplicate id.');
    byId.set(f.id, f);
  });
  for (const [id, f] of byId) {
    const where = 'facts ' + id;
    if (f.illustration) {
      if (!f.claim) errors.push(where + ': describe the illustration in "claim".');
      continue;
    }
    if (f.derivedFrom) {
      if (!Array.isArray(f.derivedFrom) || !f.derivedFrom.length) errors.push(where + ': list the facts it is computed from in "derivedFrom".');
      else for (const ref of f.derivedFrom) if (!byId.has(ref)) errors.push(where + ': derivedFrom names unknown fact "' + ref + '".');
      for (const key of ['claim', 'value', 'unit', 'formula']) if (f[key] === undefined || f[key] === '') errors.push(where + ': a derived fact needs "' + key + '".');
      continue;
    }
    if (f.from !== undefined) {   // a fact taken from the research file the user attached
      for (const key of ['claim', 'value', 'unit', 'source', 'quote']) if (f[key] === undefined || f[key] === '') errors.push(where + ': missing "' + key + '" (copy it from the research file).');
      if (research === null) errors.push(where + ': "from" points at a research file, but the topic has no "research" entry.');
      else if (f.quote && !squash(research).includes(squash(f.quote))) errors.push(where + ': the quote is not in the research file word for word. Copy the passage exactly.');
      if (!f.url) warnings.push(where + ': the research file gives no URL for this fact; the source line shows only "' + f.source + '".');
      if (f.url !== undefined && !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(String(f.url))) errors.push(where + ': "url" must be an http(s) address.');
      continue;
    }
    if (research !== null) warnings.push(where + ': not from the research file. You sourced it yourself; make sure the user wants numbers beyond their research.');
    for (const key of SOURCED) if ((f[key] === undefined || f[key] === '') && !(f.qualitative && ['value', 'unit'].includes(key))) errors.push(where + ': missing "' + key + '".');
    if (f.url !== undefined && !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(String(f.url))) errors.push(where + ': "url" must be the http(s) address you opened.');
    if (f.year !== undefined && !(Number.isInteger(f.year) && f.year > 1500 && f.year < 2200)) errors.push(where + ': "year" must be the publication year as a number.');
    if (f.checked !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(f.checked))) errors.push(where + ': "checked" must be the date you opened the source (YYYY-MM-DD).');
    if (f.value !== undefined && typeof f.value !== 'number' && !Number.isFinite(Number(f.value)) && !f.qualitative) errors.push(where + ': "value" must be a number (or set "qualitative": true for a non-numeric finding).');
    if (f.access !== undefined && !['full', 'abstract', 'secondary', 'figure'].includes(f.access)) errors.push(where + ': "access" is "full", "abstract", "secondary" or "figure".');
    if (f.access === 'figure' && !/\d/.test(String(f.where || ''))) errors.push(where + ': you read the number in a picture; say in "where" which one ("figure 3, page 7").');
    if ((f.access === 'secondary' || f.access === 'abstract') && !f.primary) errors.push(where + ': you read a ' + f.access + ' copy; name the original study in "primary" (authors, year, journal).');
    if (!f.quote) warnings.push(where + ': add "quote", the short passage of the source that states the value, so a reviewer can check it.');
    else if (!f.qualitative && !states(f.quote, f.value)) warnings.push(where + ': the quote does not contain ' + f.value + '. Copy the passage that states the number, with a few words around it ("' + String(f.quote).slice(0, 60) + '").');
  }
  return { errors, warnings, byId };
}

const refsOf = obj => [].concat(obj?.fact ?? [], obj?.facts ?? []).filter(x => typeof x === 'string');

function strings(value, path, out) {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, path + '[' + i + ']', out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) strings(v, path + '.' + k, out);
  return out;
}

/**
 * Check every number on screen against the ledger. Returns { errors, warnings }.
 * customIds: scenes built with the kit. Original scenes are checked the same way.
 */
export function checkFacts(content, research = null) {
  const locale = content.locale || 'en';
  const { errors, warnings, byId } = checkLedger(content.facts, research);
  if (content.research !== undefined && research === null) errors.push('research: the research file "' + content.research + '" could not be read. Put it next to the topic JSON.');
  const hasLedger = Array.isArray(content.facts);
  const used = new Set();
  const unknown = (ref, where) => { if (!byId.has(ref)) { errors.push(where + ': unknown fact "' + ref + '". Add it to "facts".'); return true; } used.add(ref); return false; };
  const allFacts = [...byId.values()];
  const explain = (where, n, text, pool) => where + ': "' + n.text + '" in "' + text.replace(/\n/g, ' ') + '" matches none of ' +
    (pool.length ? 'its facts (' + pool.map(f => f.id).join(', ') + ')' : 'the ledger') + '. Link the fact, add it to "facts", or mark the beat "illustration": true.';

  for (const id of content.sequence) {
    const scene = content.scenes[id];
    if (!scene) continue;
    const sceneRefs = refsOf(scene);
    sceneRefs.forEach(r => unknown(r, id + '.facts'));
    const beatRefs = [];
    (scene.beats || []).forEach((beat, i) => {
      const where = id + '.beats[' + i + ']';
      const refs = refsOf(beat);
      refs.forEach(r => unknown(r, where));
      beatRefs.push(...refs);
      const pool = [...new Set([...refs, ...sceneRefs])].filter(r => byId.has(r)).map(r => byId.get(r));
      const shown = ['figure', 'unit', 'caption', 'secondary'].map(k => [k, beat[k]]).filter(([, v]) => typeof v === 'string' || typeof v === 'number').map(([k, v]) => [k, String(v)]);
      const illustration = beat.illustration === true || pool.some(f => f.illustration);
      const showsNumber = shown.some(([, text]) => counted(text, locale).length);
      if (illustration && showsNumber && !ILLUSTRATION.test([beat.caption, beat.source, beat.unit].join(' '))) {
        errors.push(where + ': an illustration must say so on screen. Put "illustration" in the source line.');
      }
      for (const [key, text] of shown) {
        for (const n of counted(text, locale)) {
          if (illustration) continue;
          if (!hasLedger) { errors.push(where + '.' + key + ': "' + n.text + '" has no facts ledger behind it. Add "facts" to the topic (references/research.md) or mark the beat "illustration": true.'); continue; }
          if (!pool.some(f => matches(n, f, text)) && !base(n, text, pool)) errors.push(explain(where + '.' + key, n, text, pool));
        }
      }
      if (refs.length && !(beat.source || '').trim()) {
        // filled in by applyFacts; nothing to report
      }
      if (hasLedger && beat.notes && !illustration) {
        for (const n of counted(aloud(beat.notes), locale)) {
          if (n.value === 0 || n.value === 1 || (/^(19|20)\d\d$/.test(n.text))) continue;   // a year is a date, not a quantity
          if (!allFacts.some(f => matches(n, f, beat.notes)) && !ILLUSTRATION.test(beat.notes)) {
            warnings.push(where + '.notes: "' + n.text + '" is not in the ledger. Say only numbers you can source, or say it is an estimate.');
            break;
          }
        }
      }
    });
    // labels and other text the scene puts on screen
    const pool = [...new Set([...sceneRefs, ...beatRefs])].filter(r => byId.has(r)).map(r => byId.get(r));
    for (const [path, text] of strings(scene.options, id + '.options', [])) {
      if (/^@[a-z0-9-]+(\/100)?$/.test(text)) { unknown(text.slice(1).replace('/100', ''), path); continue; }
      if (!/label|title|text|caption|word|name|unit|counter|header|secondary/i.test(path)) continue;
      const illustration = (scene.beats || []).some(b => b.illustration === true);
      for (const n of counted(text, locale)) {
        if (illustration) continue;
        if (!hasLedger) { errors.push(path + ': "' + n.text + '" has no facts ledger behind it.'); continue; }
        if (!pool.some(f => matches(n, f, text)) && !base(n, text, pool)) errors.push(explain(path, n, text, pool));
      }
    }
  }
  // deck-level text of the original bookends
  const deckRefs = [...refsOf(content.opening || {}), ...refsOf(content.closing || {})];
  deckRefs.forEach(r => unknown(r, 'opening/closing'));
  const deckIllustration = deckRefs.some(r => byId.get(r)?.illustration);
  const strip = o => o && Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'fact' && k !== 'facts'));
  for (const [path, text] of strings({ opening: strip(content.opening), closing: strip(content.closing) }, 'deck', [])) {
    if (deckIllustration) continue;
    for (const n of counted(text, locale)) {
      if (!hasLedger) { errors.push(path + ': "' + n.text + '" has no facts ledger behind it.'); continue; }
      if (!allFacts.some(f => matches(n, f, text))) errors.push(explain(path, n, text, []));
    }
  }
  if (content.chart?.points?.length && !(refsOf(content.chart).length || content.chart.illustration)) {
    errors.push('chart: link the chart data to "facts" or set "illustration": true.');
  }
  refsOf(content.chart || {}).forEach(r => unknown(r, 'chart'));
  for (const f of allFacts) for (const ref of f.derivedFrom || []) used.add(ref);
  for (const f of allFacts) if (!used.has(f.id) && !f.spoken) warnings.push('facts ' + f.id + ': not used on screen. Show it, remove it, or set "spoken": true when only the notes say it.');
  return { errors, warnings };
}

/** Fill source lines from linked facts and replace "@id" option values. Returns a new content object. */
export function applyFacts(content) {
  if (!Array.isArray(content.facts)) return content;
  const byId = new Map(content.facts.filter(f => f?.id).map(f => [f.id, f]));
  const sourceOf = f => f.illustration ? 'Illustration'
    : f.derivedFrom ? f.derivedFrom.map(r => byId.get(r)).filter(Boolean).map(sourceOf).join(' · ')
    : String(f.source) + (f.year && !String(f.source).includes(String(f.year)) ? ', ' + f.year : '');
  const resolve = value => {
    if (typeof value === 'string') {
      const m = value.match(/^@([a-z0-9-]+)(\/100)?$/);
      if (m && byId.has(m[1])) { const v = Number(byId.get(m[1]).value); return m[2] ? +(v / 100).toPrecision(12) : v; }
      return value;
    }
    if (Array.isArray(value)) return value.map(resolve);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v)]));
    return value;
  };
  const scenes = Object.fromEntries(Object.entries(content.scenes).map(([id, scene]) => [id, {
    ...scene,
    options: resolve(scene.options),
    beats: (scene.beats || []).map(beat => {
      const shows = ['figure', 'unit', 'caption', 'secondary'].some(k => /\d/.test(String(beat[k] ?? '')));
      const refs = refsOf(beat).length ? refsOf(beat) : shows ? refsOf(scene) : [];
      if ((beat.source || '').trim() || !refs.length) {
        return beat.illustration && !(beat.source || '').trim() ? { ...beat, source: 'Illustration' } : beat;
      }
      const lines = [...new Set(refs.map(r => byId.get(r)).filter(Boolean).flatMap(f => sourceOf(f).split(' · ')))];   // a derived fact and its inputs name each source once
      if (beat.illustration === true && !ILLUSTRATION.test([beat.caption, beat.unit, ...lines].join(' '))) lines.push('illustration');   // an invented quantity says so, also when the line fills itself
      return { ...beat, source: lines.join(' · ') };
    }),
  }]));
  return { ...content, scenes };
}
