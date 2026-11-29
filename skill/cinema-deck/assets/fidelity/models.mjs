// 3D models from Objaverse 1.0 (Allen Institute for AI, https://huggingface.co/datasets/allenai/objaverse): 800k+ objects
// from Sketchfab, each with its own Creative Commons licence. Search by LVIS category, download a GLB into the topic folder,
// record the credit. The deck stays offline: the model is embedded at build time.
//
//   node models.mjs search <words> [--max 8] [--all-licences]    candidates with uid, name, licence, author, faces, size
//   node models.mjs get <uid> <topic-folder> [name]               downloads to <topic-folder>/models/<name>.glb, adds credits.json
//   node models.mjs categories [filter]                           the LVIS categories you can search
//
// Licences kept by default: CC0 and CC-BY / CC-BY-SA (attribution: the build puts the credit into the scene's notes).
// Non-commercial (NC) and no-derivatives (ND) objects are skipped. Models over 4 MB or with Draco compression are refused.
// Index files are cached in ~/.cache/cinema-deck/objaverse.
import { realpathSync } from 'node:fs';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const BASE = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/';
const CACHE = join(homedir(), '.cache', 'cinema-deck', 'objaverse');
const OK = { 'cc0': 'CC0', 'by': 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' };
const licence = m => String(m.license || '').toLowerCase().replace(/^cc[- ]?/, '').replace(/\s+/g, '-');

async function cached(file) {
  const path = join(CACHE, file.replace(/\//g, '_'));
  try { return await readFile(path); } catch {}
  const res = await fetch(BASE + file); if (!res.ok) throw new Error('Download failed: ' + file + ' (' + res.status + ')');
  const buf = Buffer.from(await res.arrayBuffer()); await mkdir(CACHE, { recursive: true }); await writeFile(path, buf); return buf;
}
const json = async file => JSON.parse(gunzipSync(await cached(file)).toString('utf8'));

export async function categories() { return Object.keys(await json('lvis-annotations.json.gz')); }

export async function search(words, { max = 8, all = false } = {}) {
  const lvis = await json('lvis-annotations.json.gz'), q = words.toLowerCase().replace(/\s+/g, '_');
  const cats = Object.keys(lvis).filter(c => c === q || c.includes(q) || q.includes(c));
  if (!cats.length) return { cats, hits: [] };
  const paths = await json('object-paths.json.gz');
  const uids = cats.flatMap(c => lvis[c].map(uid => ({ uid, cat: c })));
  const byShard = new Map();
  for (const u of uids) { const p = paths[u.uid]; if (!p) continue; const shard = p.split('/')[1]; (byShard.get(shard) || byShard.set(shard, []).get(shard)).push({ ...u, path: p }); }
  const hits = [];
  for (const [shard, list] of [...byShard].slice(0, 12)) {   // at most 12 metadata shards (about 40 MB) per search
    const meta = await json('metadata/' + shard + '.json.gz');
    for (const u of list) { const m = meta[u.uid]; if (!m) continue; const lic = licence(m);
      if (!all && !OK[lic]) continue;
      hits.push({ uid: u.uid, category: u.cat, name: m.name, licence: OK[lic] || m.license, author: m.user?.displayName || m.user?.username, faces: m.faceCount, url: m.viewerUrl, path: u.path }); }
  }
  const detail = h => Math.abs(Math.log10(Math.max(50, h.faces ?? 50)) - Math.log10(20000));   // hero detail: about 5k-80k faces first
  hits.sort((a, b) => detail(a) - detail(b) || (a.licence === 'CC0' ? -1 : 0) - (b.licence === 'CC0' ? -1 : 0));
  return { cats, hits: hits.filter(h => (h.faces ?? 0) < 400000).slice(0, max) };
}

export async function get(uid, folder, name) {
  const paths = await json('object-paths.json.gz'), p = paths[uid]; if (!p) throw new Error('Unknown uid ' + uid);
  const meta = (await json('metadata/' + p.split('/')[1] + '.json.gz'))[uid], lic = licence(meta);
  if (!OK[lic]) throw new Error('Licence ' + meta.license + ' is not usable in a deck (keep CC0, CC BY, CC BY-SA).');
  const res = await fetch(BASE + p); if (!res.ok) throw new Error('Download failed (' + res.status + ')');
  const glb = Buffer.from(await res.arrayBuffer());
  if (glb.length > 4e6) throw new Error('Model is ' + (glb.length / 1e6).toFixed(1) + ' MB; pick a lighter one (under 4 MB).');
  const jlen = glb.readUInt32LE(12), gltf = JSON.parse(glb.subarray(20, 20 + jlen).toString('utf8'));
  const req = gltf.extensionsRequired || [];
  if (req.some(e => /draco|meshopt/i.test(e))) throw new Error('Model uses ' + req.join(', ') + '; the kit reads uncompressed GLB only.');
  const slug = (name || meta.name || uid).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || uid;
  const dir = join(resolve(folder), 'models'); await mkdir(dir, { recursive: true });
  await writeFile(join(dir, slug + '.glb'), glb);
  const creditsFile = join(dir, 'credits.json'); let credits = {}; try { credits = JSON.parse(await readFile(creditsFile, 'utf8')); } catch {}
  credits[slug] = { uid, name: meta.name, author: meta.user?.displayName || meta.user?.username, licence: OK[lic], url: meta.viewerUrl, source: 'Objaverse 1.0 (Allen Institute for AI), from Sketchfab' };
  await writeFile(creditsFile, JSON.stringify(credits, null, 2) + '\n');
  return { file: join('models', slug + '.glb'), credit: credits[slug], bytes: glb.length };
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2), flag = k => { const i = rest.indexOf(k); return i >= 0 ? rest.splice(i, 2)[1] : undefined; };
  try {
    if (cmd === 'search' && rest.length) {
      const max = Number(flag('--max') || 8), all = rest.includes('--all-licences'); const words = rest.filter(w => !w.startsWith('--')).join(' ');
      const { cats, hits } = await search(words, { max, all });
      if (!cats.length) { console.log('No LVIS category matches "' + words + '". Try a simpler noun, or: node models.mjs categories ' + words.split(' ')[0]); process.exit(0); }
      console.log('categories: ' + cats.join(', '));
      for (const h of hits) console.log([h.uid, h.licence.padEnd(12), String(h.faces ?? '?').padStart(7) + ' faces', h.name + ' (' + h.author + ')', h.url].join('  '));
      if (!hits.length) console.log('No usable licence among the first matches; try another word.');
    } else if (cmd === 'get' && rest.length >= 2) {
      const r = await get(rest[0], rest[1], rest[2]);
      console.log('Saved ' + r.file + ' (' + (r.bytes / 1e6).toFixed(2) + ' MB). Credit: "' + r.credit.name + '" by ' + r.credit.author + ', ' + r.credit.licence + '.\nIn the topic: "assets": { "' + r.file.replace(/^models\/|\.glb$/g, '') + '": "' + r.file + '" } on the scene, then kit.model(S, "' + r.file.replace(/^models\/|\.glb$/g, '') + '", { height, at, kind, tint }). The build adds the credit to the scene notes.');
    } else if (cmd === 'categories') {
      const all = await categories(), f = rest[0]; console.log(all.filter(c => !f || c.includes(f)).join(', '));
    } else { console.error('Usage: node models.mjs search <words> | get <uid> <topic-folder> [name] | categories [filter]'); process.exitCode = 1; }
  } catch (e) { console.error('Cinema Deck: ' + e.message); process.exitCode = 1; }
}
