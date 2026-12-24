// Opens the source of every fact and looks for its quote on the page. The build checks that a fact has a url and a quote; this checks that they belong together.
//   node sources.mjs text <url> [word …]   the text of a page or PDF as this check reads it, or only the passages around the words: copy your quote from here
//   node sources.mjs topic.json            one line per fact: quote found / number found / not found / could not open
// Exit code 1 when a page opens and holds neither the quote nor the value. Pages behind a login, a robot check or a script-only site cannot be
// judged from here: open them by hand and say so in the log.
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', thinsp: ' ', minus: '−', deg: '°', times: '×', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', middot: '·' };
/** The readable text of a page. */
export const pageText = html => html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<\/?(sup|sub|b|i|em|strong|span|a|mark)\b[^>]*>/gi, '').replace(/<[\/!?]?[a-z][^<>]*>/gi, ' ')   // only real tags: "(< 0.1%)" is text
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
/** Letters and digits only, so that quotes, dashes, line breaks and hyphenation do not matter. */
export const bare = s => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, '');
const spoken = v => { if (v === undefined || v === null || v === '') return []; const n = Number(v); return Number.isFinite(n) ? [String(v), n.toLocaleString('en-US'), n.toLocaleString('en-US', { maximumFractionDigits: 1 })] : [String(v)]; };

/** How a fact relates to the text of its page: 'quote', 'most of the quote', 'number' or 'missing'. */
export function judgeQuote(fact, text) {
  const hay = bare(text), parts = String(fact.quote || '').split(/\s*(?:…|\.{3}|\[[^\]]*\])\s*/).map(bare).filter(p => p.length > 3);
  if (parts.length && parts.every(p => hay.includes(p))) return 'quote';
  const w = String(fact.quote || '').split(/\s+/).map(bare).filter(Boolean), runs = []; for (let i = 0; i + 4 <= w.length; i++) runs.push(w.slice(i, i + 4).join(''));
  if (runs.length && runs.filter(r => hay.includes(r)).length / runs.length > .6) return 'most of the quote';
  const flat = ' ' + text.replace(/\s+/g, ' ') + ' ';
  // 7.5 is not the end of 27.5 and 200 is not a part of 1,200; a long or decimal number between commas is a cell of a table
  const has = v => { const cell = /\d{5}|\.\d/.test(v); return new RegExp((cell ? '(^|[^\\d.])' : '(^|[^\\d.,])') + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (cell ? '(?!\\d|\\.\\d)' : '(?!\\d|[.,]\\d)')).test(flat); };
  return spoken(fact.value).some(v => v.length && has(v)) ? 'number' : 'missing';
}

async function open(url) {
  // a chart page draws its numbers with a script; the table behind it is a file of its own
  const chart = url.match(/^(https:\/\/ourworldindata\.org\/grapher\/[\w-]+)(?:[?#].*)?$/);
  return chart ? (await get(url)) + '\n' + await get(chart[1] + '.csv').catch(() => '') : get(url);
}

async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; cinema-deck/1.0; source check)', Accept: 'text/html,application/pdf,text/csv,*/*' }, redirect: 'follow', signal: AbortSignal.timeout(40000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const body = Buffer.from(await r.arrayBuffer());
  if (body.subarray(0, 5).toString() !== '%PDF-') return pageText(body.toString('utf8'));
  const dir = await mkdtemp(join(tmpdir(), 'cinema-source-'));
  try { await writeFile(join(dir, 'a.pdf'), body); return execFileSync('pdftotext', ['-q', join(dir, 'a.pdf'), '-'], { maxBuffer: 1 << 28 }).toString(); }
  catch { throw new Error('a PDF, and pdftotext is not installed'); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

// Robot checks come and go: a page that refuses or arrives empty gets a second try.
async function twice(read, url) {
  const first = await read(url).catch(error => ({ error })); if (typeof first === 'string' && bare(first).length >= 400) return first;
  if (read === open) await new Promise(r => setTimeout(r, 4000)); return read(url);
}

export async function checkSources(facts, read = open) {
  const pages = new Map(), out = [];
  for (const f of facts.filter(f => f.url || f.derivedFrom)) {
    if (f.derivedFrom) { out.push({ id: f.id, url: '', result: 'calculated', why: 'from ' + [].concat(f.derivedFrom).join(', ') + (f.formula ? ': ' + f.formula : '') }); continue; }   // no page states it: its parts are checked instead
    if (!pages.has(f.url)) pages.set(f.url, await twice(read, f.url).then(text => ({ text }), e => ({ error: e.name === 'TimeoutError' ? 'no answer in 40 s' : e.message + (e.cause ? ': ' + (e.cause.code || e.cause.message) : '') })));
    const p = pages.get(f.url);
    if (p.error) out.push({ id: f.id, url: f.url, result: 'could not open', why: p.error });
    else if (bare(p.text).length < 400) out.push({ id: f.id, url: f.url, result: 'could not open', why: 'the page is empty without its scripts, or asks for a robot check' });
    else { const result = judgeQuote(f, p.text); out.push(result === 'missing' && f.access === 'figure' ? { id: f.id, url: f.url, result: 'in a picture', why: String(f.where || '') } : { id: f.id, url: f.url, result }); }
  }
  return out;
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  if (process.argv[2] === 'text') {
    const [url, ...words] = process.argv.slice(3); if (!url) { console.error('Usage: node sources.mjs text <url> [word …]'); process.exit(1); }
    const page = await twice(open, url).catch(e => { console.error('Could not open ' + url + ' (' + e.message + (e.cause ? ': ' + (e.cause.code || e.cause.message) : '') + '). Look for the same finding on a page that opens: the press release of the university, the agency\'s own report, an open copy (PMC, a repository, par.nsf.gov).'); process.exit(1); });
    const text = page.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n'); let last = -1e9, n = 0;
    if (!words.length) console.log(text); else { const low = text.toLowerCase(); for (let i = 0; i < low.length && n < 20; i++) if (i - last > 300 && words.some(w => low.startsWith(w.toLowerCase(), i))) { last = i; n++; console.log('… ' + text.slice(Math.max(0, i - 260), i + 340).replace(/\n/g, ' ') + ' …\n'); } if (!n) console.log('None of these words is on the page (' + text.length + ' characters read).'); }
    process.exit(0);
  }
  const topic = JSON.parse(await readFile(process.argv[2], 'utf8')), found = await checkSources(topic.facts || []);
  const say = { quote: 'quote found', 'most of the quote': 'quote found, not word for word: copy the passage exactly', number: 'only the number is on the page: copy the sentence that states it', missing: 'NOT ON THE PAGE: neither the quote nor the value', 'could not open': 'could not open', 'in a picture': 'only in a picture of the page: look at it yourself', calculated: 'calculated' };
  for (const f of found) console.log(f.id.padEnd(22) + ' ' + say[f.result] + (f.why ? ' (' + f.why + ')' : '') + '  ' + f.url);
  const bad = found.filter(f => f.result === 'missing').length;
  const sourced = found.filter(f => f.result !== 'calculated').length; console.log(sourced + ' sourced facts, ' + (found.length > sourced ? found.length - sourced + ' calculated ones, ' : '') + found.filter(f => f.result === 'quote').length + ' quotes found, ' + found.filter(f => f.result === 'could not open').length + ' pages could not be opened' + (bad ? ', ' + bad + ' NOT ON THE PAGE' : ''));
  if (bad) process.exitCode = 1;
}
