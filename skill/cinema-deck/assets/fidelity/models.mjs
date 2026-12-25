// The 3D library. Every object in a deck comes from here; nothing is modelled by hand.
//   Poly Haven (https://polyhaven.com): scanned and hand-made models and ground surfaces with full textures, all CC0.
//   Objaverse 1.0 (Allen Institute for AI, https://huggingface.co/datasets/allenai/objaverse): 800k objects from Sketchfab,
//   each with its own Creative Commons licence.
//
//   node models.mjs search <words> [--max 12] [--from ph|objaverse] [--sheet sheet.png]   candidates; --sheet draws their pictures
//   node models.mjs surfaces <words> [--max 12] [--sheet sheet.png]                       ground and wall surfaces (Poly Haven)
//   node models.mjs get <id> <topic-folder> [name] [--faces 60000] [--tex 1024] [--node part] [--thin .3] [--pose .4 | --pose walk@.4]
//   node models.mjs get-surface <id> <topic-folder> [name] [--tex 1024]
//   node models.mjs index            one-time download (about 580 MB, 60 MB kept): search all of Objaverse by name and tag
//   node models.mjs categories [filter]       the LVIS nouns that work without the index
//
// `get` writes <topic-folder>/models/<name>.glb (reduced, textures as WebP) and the credit to models/credits.json; `get-surface`
// writes models/<name>.jpg and <name>-n.jpg. The build embeds both, so the deck stays offline, and puts credits into the notes.
// Licences kept: CC0, CC BY, CC BY-SA. Non-commercial and no-derivatives objects are skipped.
// Needs @gltf-transform/core, /extensions, /functions, meshoptimizer, draco3dgltf and sharp (npm install in the studio repo).
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';

process.stdout.on('error', e => { if (e.code !== 'EPIPE') throw e; });   // "models.mjs search … | head" closes the pipe early and must not stop the sheet

const HF = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/', PH = 'https://api.polyhaven.com/';
const CACHE = join(homedir(), '.cache', 'cinema-deck'), UA = { 'User-Agent': 'cinema-deck/1.0 (presentation scene builder)' };
const OK = { 'cc0': 'CC0', 'by': 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' };
const licence = m => String(m.license || '').toLowerCase().replace(/^cc[- ]?/, '').replace(/\s+/g, '-');
const slugOf = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

async function grab(url, tries = 4) {
  for (let i = 1; ; i++) {
    try { const res = await fetch(url, { headers: url.includes('polyhaven') ? UA : {} }); if (!res.ok) throw new Error('Download failed (' + res.status + '): ' + url); return Buffer.from(await res.arrayBuffer()); }
    catch (e) { if (i >= tries || /\((401|403|404)\)/.test(e.message)) throw e; await new Promise(r => setTimeout(r, 800 * i)); }
  }
}
async function cached(url, name) {
  const path = join(CACHE, name.replace(/\//g, '_'));
  try { return await readFile(path); } catch {}
  const buf = await grab(url); await mkdir(CACHE, { recursive: true }); await writeFile(path, buf); return buf;
}
const hf = async file => JSON.parse(gunzipSync(await cached(HF + file, 'objaverse_' + file)).toString('utf8'));
const ph = async type => JSON.parse((await cached(PH + 'assets?type=' + type, 'polyhaven_' + type + '.json')).toString('utf8'));

export async function categories() { return Object.keys(await hf('lvis-annotations.json.gz')); }

// One line per usable object: id, name, tags, licence, faces, likes, author, picture, shard. Liked, staff-picked or LVIS objects only.
export async function buildIndex(log = () => {}) {
  const paths = await hf('object-paths.json.gz'), lvis = await hf('lvis-annotations.json.gz'), noun = new Map();
  for (const [cat, list] of Object.entries(lvis)) for (const uid of list) noun.set(uid, cat.replace(/_/g, ' '));
  const shards = [...new Set(Object.values(paths).map(p => p.split('/')[1]))].sort(), rows = []; let next = 0, done = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (next < shards.length) {
    const shard = shards[next++], meta = JSON.parse(gunzipSync(await grab(HF + 'metadata/' + shard + '.json.gz')).toString('utf8'));
    for (const [uid, m] of Object.entries(meta)) {
      const lic = licence(m), faces = m.faceCount || 0; if (!OK[lic] || faces < 60 || faces > 2e6 || !paths[uid]) continue;
      if (!(m.likeCount > 0 || m.staffpickedAt || noun.has(uid))) continue;
      const pic = (m.thumbnails?.images || []).filter(i => i.width >= 256).sort((a, b) => a.width - b.width)[0];
      rows.push([uid, m.name, [...(m.tags || []).map(t => t.name), ...(m.categories || []).map(c => c.name), noun.get(uid) || ''].filter(Boolean).join(' ').slice(0, 160), lic, faces, (m.likeCount || 0) + (m.staffpickedAt ? 500 : 0),
        m.user?.displayName || m.user?.username || '', pic?.url?.replace('https://media.sketchfab.com/', '') || '', shard].join('\t').replace(/\n/g, ' '));
    }
    if (++done % 10 === 0) log(done + ' / ' + shards.length + ' shards, ' + rows.length + ' objects');
  } }));
  await mkdir(CACHE, { recursive: true }); await writeFile(join(CACHE, 'objaverse_index.tsv.gz'), gzipSync(rows.join('\n'))); return rows.length;
}
async function index() {
  try { return gunzipSync(await readFile(join(CACHE, 'objaverse_index.tsv.gz'))).toString('utf8').split('\n').map(l => { const [id, name, tags, lic, faces, likes, author, pic, shard] = l.split('\t');
    return { id, name, tags, licence: OK[lic], faces: +faces, likes: +likes, author, pic: pic && 'https://media.sketchfab.com/' + pic, shard, from: 'Objaverse', url: 'https://sketchfab.com/3d-models/' + id }; }); } catch { return null; }
}

// Every word has to appear in the name or the tags (plural forms count); the name weighs most, then likes and a sane size.
function rank(list, words) {
  const q = words.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(w => new RegExp('(^|[^a-z])' + w.replace(/(es|s)$/, '') + '(es|s)?([^a-z]|$)'));
  return list.map(h => { const n = (h.name + ' ').toLowerCase().replace(/_/g, ' '), t = String(h.tags).toLowerCase(); let s = 0;
    for (const re of q) { const a = re.test(n), b = re.test(t); if (!a && !b) return null; s += a ? 3 : 1; }
    s += q.length / Math.max(q.length, n.trim().split(/\s+/).length) * 2;   // "Oak tree" before "Farm with oak tree and barn"
    return { ...h, score: s + Math.min(3, Math.log10(1 + (h.likes || 0)) * 1.3) + (h.from === 'Poly Haven' ? 3.5 : 0) - Math.max(0, Math.log10(h.faces / 3e5)) }; }).filter(Boolean).sort((a, b) => b.score - a.score);
}

export async function search(words, { max = 12, from } = {}) {
  const hits = []; let note = '';
  if (from !== 'objaverse') { const all = await ph('models');
    hits.push(...rank(Object.entries(all).map(([id, a]) => ({ id, name: a.name, tags: [...a.tags, ...a.categories].join(' '), licence: 'CC0', faces: a.polycount || 0, likes: 200, author: Object.keys(a.authors).join(', '), pic: 'https://cdn.polyhaven.com/asset_img/thumbs/' + id + '.png?width=256&height=256', from: 'Poly Haven', url: 'https://polyhaven.com/a/' + id })), words)); }
  if (from !== 'ph') {
    const idx = await index();
    if (idx) hits.push(...rank(idx, words));
    else { note = 'Objaverse searched by LVIS noun only. Run "node models.mjs index" once to search all of it by name and tag.';
      const lvis = await hf('lvis-annotations.json.gz'), q = words.toLowerCase().replace(/\s+/g, '_'), cats = Object.keys(lvis).filter(c => c === q || c.split('_').includes(q)), paths = await hf('object-paths.json.gz'), by = new Map();
      for (const uid of cats.flatMap(c => lvis[c])) { const s = paths[uid]?.split('/')[1]; if (s) (by.get(s) || by.set(s, []).get(s)).push(uid); }
      for (const [shard, uids] of [...by].slice(0, 10)) { const meta = await hf('metadata/' + shard + '.json.gz');
        for (const uid of uids) { const m = meta[uid]; if (!m || !OK[licence(m)]) continue; hits.push({ id: uid, name: m.name, tags: '', licence: OK[licence(m)], faces: m.faceCount || 0, likes: m.likeCount || 0, author: m.user?.displayName || m.user?.username, pic: m.thumbnails?.images?.slice(-1)[0]?.url, shard, from: 'Objaverse', url: m.viewerUrl, score: 3 + Math.log10(1 + (m.likeCount || 0)) }); } } }
  }
  return { hits: hits.sort((a, b) => b.score - a.score).slice(0, max), note };
}
export async function surfaces(words, { max = 12 } = {}) {
  const all = await ph('textures');
  return rank(Object.entries(all).map(([id, a]) => ({ id, name: a.name, tags: [...a.tags, ...a.categories].join(' '), licence: 'CC0', faces: 1, likes: 200, author: Object.keys(a.authors).join(', '), size: (a.dimensions?.[0] || 2000) / 1000,
    pic: 'https://cdn.polyhaven.com/asset_img/thumbs/' + id + '.png?width=256&height=256', from: 'Poly Haven', url: 'https://polyhaven.com/a/' + id })), words).slice(0, max);
}

// Pictures of the candidates on one sheet: choose by looking, not by name.
export async function sheet(hits, file) {
  const sharp = tool('sharp'), W = 280, H = 236, cols = Math.min(6, Math.max(1, hits.length)), rows = Math.ceil(hits.length / cols), esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const tiles = await Promise.all(hits.map(async (h, i) => { const left = i % cols * W, top = Math.floor(i / cols) * H, out = [];
    try { out.push({ input: await sharp(await grab(h.pic, 2)).resize(W - 8, H - 44, { fit: 'contain', background: '#f2f0ec' }).toBuffer(), left: left + 4, top: top + 4 }); } catch {}
    out.push({ input: Buffer.from(`<svg width="${W}" height="38"><style>text{font:13px sans-serif;fill:#111}</style><text x="6" y="15">${i + 1}. ${esc(h.name).slice(0, 34)}</text><text x="6" y="32" fill="#555">${esc(h.id).slice(0, 34)}</text></svg>`), left, top: top + H - 38 }); return out; }));
  await sharp({ create: { width: cols * W, height: rows * H, channels: 3, background: '#f2f0ec' } }).composite(tiles.flat()).png().toFile(file); return file;
}

const require = createRequire(import.meta.url);
function tool(name) {   // the reducing tools live in the studio repo or in the folder the command runs in
  for (const at of [require, createRequire(join(process.cwd(), 'x.js'))]) try { return at(name); } catch {}
  throw new Error('Install the model tools first: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer draco3dgltf sharp');
}

async function writeCredit(folder, name, credit) {
  const file = join(resolve(folder), 'models', 'credits.json'), lock = file + '.lock';
  for (let i = 0; i < 100; i++) try { await mkdir(lock); break; } catch { await new Promise(r => setTimeout(r, 50)); }   // several downloads may run at once
  try { await addCredit(file, name, credit); } finally { await rm(lock, { recursive: true, force: true }); }
}
async function addCredit(file, name, credit) {
  let all = {}; try { all = JSON.parse(await readFile(file, 'utf8')); } catch {}
  all[name] = credit; await writeFile(file, JSON.stringify(all, null, 2) + '\n');
}

import { closeUp, restPose } from './closeup.mjs';
export async function get(id, folder, name, opts = {}) {
  const { reduceModel } = await import('./glb.mjs'), dir = join(resolve(folder), 'models'); let input, credit, name0;
  if (/^[0-9a-f]{32}$/.test(id)) {
    const p = (await hf('object-paths.json.gz'))[id]; if (!p) throw new Error('Unknown uid ' + id);
    const meta = (await hf('metadata/' + p.split('/')[1] + '.json.gz'))[id], lic = licence(meta);
    if (!OK[lic]) throw new Error('Licence ' + meta.license + ' is not usable in a deck (keep CC0, CC BY, CC BY-SA).');
    input = { glb: await grab(HF + p) }; name0 = meta.name;
    credit = { id, name: meta.name, author: meta.user?.displayName || meta.user?.username, licence: OK[lic], url: meta.viewerUrl, source: 'Objaverse 1.0 (Allen Institute for AI), from Sketchfab' };
  } else {
    const a = (await ph('models'))[id]; if (!a) throw new Error('Unknown model ' + id + '. Search first: node models.mjs search <words>');
    const files = JSON.parse(await grab(PH + 'files/' + id)), res = files.gltf[(opts.tex || 1024) > 1024 && files.gltf['2k'] ? '2k' : '1k'].gltf, inc = Object.entries(res.include);
    const parts = await Promise.all(inc.map(async ([path, f]) => [path, await grab(f.url)]));
    input = { gltf: JSON.parse(await grab(res.url)), resources: Object.fromEntries(parts) }; name0 = a.name;
    credit = { id, name: a.name, author: Object.keys(a.authors).join(', '), licence: 'CC0', url: 'https://polyhaven.com/a/' + id, source: 'Poly Haven' };
  }
  const slug = slugOf(name || name0) || id, first = await reduceModel(input, { ...opts, tool }); let out = first, posed = opts.pose, stiff = restPose(first.glb);
  // a figure stored with its arms stretched out, but with an animation in the file: take a moment of it
  if (stiff && opts.pose === undefined && first.info.clips.length) for (const at of ['.3', '.55', '.8', '.1']) { const next = await reduceModel(input, { ...opts, pose: at, tool }).catch(() => null); if (next && !restPose(next.glb)) { out = next; posed = at; stiff = false; break; } }
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, slug + '.glb'), out.glb); await writeCredit(folder, slug, credit);
  return { file: 'models/' + slug + '.glb', name: slug, credit, bytes: out.glb.length, closeUp: closeUp(Buffer.from(out.glb)), posed, stiff, ...out.info };
}

// A surface as two pictures: colour, and slope x / slope y / height with its roughness folded into the colour's alpha-free file.
export async function getSurface(id, folder, name, { tex = 1024 } = {}) {
  const a = (await ph('textures'))[id]; if (!a) throw new Error('Unknown surface ' + id + '. Search first: node models.mjs surfaces <words>');
  const files = JSON.parse(await grab(PH + 'files/' + id)), sharp = tool('sharp'), res = tex > 1024 ? '2k' : '1k', key = k => Object.keys(files).find(f => f.toLowerCase() === k);
  const pick = k => { const f = files[key(k)]?.[res]; return f && (f.jpg || f.png)?.url; };
  const [col, nor, dis] = await Promise.all(['diffuse', 'nor_gl', 'displacement'].map(async k => { const u = pick(k); return u ? grab(u) : null; }));
  if (!col || !nor) throw new Error(id + ' has no colour or normal map at ' + res);
  const slug = slugOf(name || id), dir = join(resolve(folder), 'models'); await mkdir(dir, { recursive: true });
  const n = await sharp(nor).resize(tex, tex).removeAlpha().raw().toBuffer(), h = dis ? await sharp(dis).resize(tex, tex).greyscale().normalise().raw().toBuffer() : null;
  for (let i = 0; i < tex * tex; i++) n[i * 3 + 2] = h ? h[i] : 128;
  await sharp(await sharp(col).resize(tex, tex).toBuffer()).jpeg({ quality: 84, chromaSubsampling: '4:4:4' }).toFile(join(dir, slug + '.jpg'));
  await sharp(n, { raw: { width: tex, height: tex, channels: 3 } }).jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toFile(join(dir, slug + '-n.jpg'));
  await writeCredit(folder, slug, { id, name: a.name, author: Object.keys(a.authors).join(', '), licence: 'CC0', url: 'https://polyhaven.com/a/' + id, source: 'Poly Haven', size: (a.dimensions?.[0] || 2000) / 1000 });
  return { name: slug, size: (a.dimensions?.[0] || 2000) / 1000 };
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2), flag = k => { const i = rest.indexOf(k); return i >= 0 ? rest.splice(i, 2)[1] : undefined; };
  const num = k => { const v = flag(k); return v === undefined ? undefined : Number(v); };
  const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  try {
    if ((cmd === 'search' || cmd === 'surfaces') && rest.length) {
      const o = clean({ max: num('--max'), from: flag('--from') }), pic = flag('--sheet'), words = rest.join(' ');
      const r = cmd === 'search' ? await search(words, o) : { hits: await surfaces(words, o), note: '' };
      r.hits.forEach((h, i) => console.log([String(i + 1).padStart(2), h.id, h.licence.padEnd(12), cmd === 'search' ? String(h.faces).padStart(8) + ' faces' : h.size + ' m wide', h.name + ' (' + h.author + ', ' + h.from + ')', h.url].join('  ')));
      if (!r.hits.length) console.log('Nothing usable for "' + words + '". Try a simpler noun or a synonym.');
      if (r.note) console.log(r.note);
      if (pic && r.hits.length) console.log('Pictures: ' + await sheet(r.hits, resolve(pic)));
    } else if (cmd === 'get' && rest.length >= 2) {
      const o = clean({ faces: num('--faces'), tex: num('--tex'), node: flag('--node'), thin: num('--thin'), pose: flag('--pose') }), r = await get(rest[0], rest[1], rest[2], o);
      console.log('Saved ' + r.file + ' (' + (r.bytes / 1e6).toFixed(2) + ' MB, ' + r.faces + ' of ' + r.facesBefore + ' faces, ' + r.size.map(v => v.toFixed(2)).join(' x ') + ' units, parts: ' + r.parts.slice(0, 12).join(', ') + ').\nCredit: "' + r.credit.name + '" by ' + r.credit.author + ', ' + r.credit.licence
        + '.\n' + (r.closeUp.ok ? 'Good for a close-up.' : 'ONLY FROM AFAR: ' + r.closeUp.why + '. For the hero of a scene take another file: a Poly Haven scan, or a search with another noun.') + ' See it large before you use it: closeup.mjs ' + r.file + ' --out look.png'
        + (r.clips.length ? '\nIts animation: ' + r.clips.slice(0, 8).map(c => c.name + ' (' + c.seconds + ' s)').join(', ') + '. ' + (r.posed !== undefined ? 'Posed at ' + r.posed + '. ' : '') + 'Another moment: --pose .6 or --pose ' + r.clips[0].name.split(/\s/)[0] + '@.6; fetch a figure two or three times under different names, so that a group does not stand like one person copied.' : '')
        + (r.stiff ? '\nSTANDS WITH ITS ARMS STRETCHED OUT, the rest pose of 3D software: it looks like an unfinished placeholder. Take another file, or show people by what they leave behind (shoes, coats, tickets, empty chairs).' : '')
        + (r.parts.length > 1 ? '\nTHE FILE HOLDS ' + r.parts.length + ' PARTS. If they are variants or stand beside each other (look.png shows it), take one: fetch again with --node "' + r.parts[0] + '", or part: "' + r.parts[0] + '" in kit.model if the names differ in the file, or variants: true in kit.models. A part inside another one (a reel in its can) comes out the same way.' : '')
        + '\nIn the topic: "assets": { "' + r.name + '": "' + r.file + '" } on the scene, then kit.model(S, "' + r.name + '", { height, at, rotY }) or kit.models(S, "' + r.name + '", places).');
    } else if (cmd === 'get-surface' && rest.length >= 2) {
      const o = clean({ tex: num('--tex') }), r = await getSurface(rest[0], rest[1], rest[2], o);
      console.log('Saved models/' + r.name + '.jpg and models/' + r.name + '-n.jpg (' + r.size + ' m wide, CC0).\nIn the topic: "assets": { "' + r.name + '": "models/' + r.name + '.jpg" } on the scene, then kit.surface(S, "' + r.name + '", { size: ' + r.size + ' }) or terrain(S, { surfaces: { meadow: "' + r.name + '" } }).');
    } else if (cmd === 'index') { console.log('Indexed ' + await buildIndex(t => console.log(t)) + ' objects.');
    } else if (cmd === 'categories') { console.log((await categories()).filter(c => !rest[0] || c.includes(rest[0])).join(', '));
    } else { console.error('Usage: node models.mjs search|surfaces <words> [--sheet file.png] | get|get-surface <id> <topic-folder> [name] | index | categories [filter]'); process.exitCode = 1; }
  } catch (e) { console.error('Cinema Deck: ' + e.message); process.exitCode = 1; }
}
