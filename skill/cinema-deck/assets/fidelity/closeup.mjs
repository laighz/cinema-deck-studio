// Does a library object survive a close-up? The hero of a scene fills the frame, so a scan that looks fine on the small picture of the
// search sheet turns out as a soft lump. This reads the file and names what is missing.
//   node closeup.mjs models/a.glb [models/b.glb …] [--out look.png]
// prints the verdict per file and, with --out, renders every object large, from the front and from behind, in the light of the kit.
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Width and height of a PNG, JPEG or WebP. */
export function pictureSize(b) {
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 8, 12) === 'WEBP') { const k = b.toString('latin1', 12, 16); if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (k === 'VP8 ') return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]; const v = b.readUInt32LE(21); return [1 + (v & 16383), 1 + (v >> 14 & 16383)]; }
  if (b.readUInt16BE(0) === 0xffd8) for (let i = 2; i + 9 < b.length;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); }
  return [0, 0];
}

/** { ok, faces, materials, picture, normal, why }: ok when the thing can stand large in the frame. */
export function closeUp(glb) {
  const n = glb.readUInt32LE(12), j = JSON.parse(glb.toString('utf8', 20, 20 + n)), bin = 28 + n;
  const faces = Math.round((j.meshes || []).flatMap(m => m.primitives).reduce((s, p) => s + (j.accessors[p.indices ?? p.attributes.POSITION]?.count || 0) / 3, 0));
  const M = j.materials || [], of = t => { const im = j.images?.[j.textures?.[t?.index]?.source ?? j.textures?.[t?.index]?.extensions?.EXT_texture_webp?.source], v = im && j.bufferViews[im.bufferView]; return v ? pictureSize(glb.subarray(bin + (v.byteOffset || 0), bin + (v.byteOffset || 0) + v.byteLength)) : null; };
  const base = M.map(m => of(m.pbrMetallicRoughness?.baseColorTexture)).filter(Boolean).sort((a, b) => b[0] * b[1] - a[0] * a[1])[0] || null, normal = M.some(m => m.normalTexture), rough = M.some(m => m.pbrMetallicRoughness?.metallicRoughnessTexture);
  const area = base ? base[0] * base[1] : 0, scanned = area >= 900000 && (normal || rough) && faces >= 2500, built = faces >= 9000 && M.length >= 3, why = [];
  // glass and film: the file's own see-through skin has little to show, seen near it is a grey smear
  const clear = new Map(); for (const p of (j.meshes || []).flatMap(m => m.primitives)) { const m = M[p.material], f = (j.accessors[p.indices ?? p.attributes.POSITION]?.count || 0) / 3; if (m) clear.set(m.alphaMode === 'BLEND', (clear.get(m.alphaMode === 'BLEND') || 0) + f); }
  const see = (clear.get(true) || 0) > .6 * faces; if (see) why.push('most of it is see-through');
  if (!base) why.push('no picture on it, only flat colours'); else if (area < 900000) why.push('its picture has only ' + base.join(' × ') + ' pixels');
  if (!normal) why.push('no relief (normal map)'); if (!rough) why.push('one gloss everywhere (no roughness map)'); if (faces < 2500) why.push('only ' + faces + ' faces, so its outline turns into a polygon (no harm in a thing that is flat or square by nature)'); else if (faces < 9000) why.push(faces + ' faces'); if (M.length < 3) why.push(M.length === 1 ? 'one material for everything' : M.length + ' materials');
  return { ok: (scanned || built) && !see, faces, materials: M.length, picture: base, normal, rough, why: (scanned || built) && !see ? '' : why.join(', ') };
}

/** Points of all meshes in place, at most about 6000 of them. */
function points(glb) {
  const n = glb.readUInt32LE(12), j = JSON.parse(glb.toString('utf8', 20, 20 + n)), bin = 28 + n, out = [], mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const local = q => { if (q.matrix) return q.matrix; const [x, y, z, w] = q.rotation || [0, 0, 0, 1], [a, b, c] = q.scale || [1, 1, 1], t = q.translation || [0, 0, 0];
    return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1]; };
  const list = [], walk = (i, up) => { const q = j.nodes[i], m = mul(up, local(q)); if (q.mesh !== undefined) for (const p of j.meshes[q.mesh].primitives) list.push([j.accessors[p.attributes.POSITION], m]); for (const k of q.children || []) walk(k, m); };
  for (const i of j.scenes?.[j.scene || 0]?.nodes || (j.nodes || []).map((_, i) => i)) walk(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const total = list.reduce((s, [a]) => s + (a?.count || 0), 0), step = Math.max(1, Math.floor(total / 6000));
  for (const [a, m] of list) { const v = j.bufferViews?.[a?.bufferView]; const [bytes, get, full] = { 5126: [4, 'readFloatLE', 1], 5123: [2, 'readUInt16LE', 65535], 5122: [2, 'readInt16LE', 32767], 5121: [1, 'readUInt8', 255], 5120: [1, 'readInt8', 127] }[a?.componentType] || []; if (!v || !get) continue; const at = bin + (v.byteOffset || 0) + (a.byteOffset || 0), s = v.byteStride || bytes * 3, k = a.normalized ? 1 / full : 1;
    for (let i = 0; i < a.count; i += step) { const o = at + i * s; if (o + bytes * 3 > glb.length) break; const [x, y, z] = [0, 1, 2].map(c => glb[get](o + c * bytes) * k); out.push([0, 1, 2].map(r => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r])); } }
  return out;
}

/** A figure in the rest pose of 3D software: arms straight out to the sides, shoulder high. In a scene it reads as an unfinished placeholder. */
export function restPose(glb) {
  let p; try { p = points(glb); } catch { return false; } if (p.length < 200) return false;
  const ext = c => { let a = Infinity, b = -Infinity; for (const q of p) { a = Math.min(a, q[c]); b = Math.max(b, q[c]); } return [a, b - a]; };
  const [y0, h] = ext(1), [x0, xw] = ext(0), [z0, zw] = ext(2), [c, w0, w] = xw > zw ? [0, x0, xw] : [2, z0, zw], deep = Math.min(xw, zw);
  if (!(h > 0) || w < .7 * h || w > 1.4 * h || deep > .45 * w) return false;
  const side = q => (q[c] - w0) / w, high = q => (q[1] - y0) / h, hands = p.filter(q => side(q) < .2 || side(q) > .8), legs = p.filter(q => high(q) < .4), hy = hands.map(high).sort((a, b) => a - b), lx = legs.map(side);
  if (hands.length < 10 || legs.length < 10) return false;
  return hy[Math.floor(hy.length * .05)] > .62 && hy[Math.floor(hy.length * .95)] < .94 && Math.max(...lx) - Math.min(...lx) < .55;
}

const SCENE = `(ctx, spec) => { const { kit } = ctx, { THREE } = kit, names = spec.options.names, S = kit.stage({ fov: 24, near: .1, far: 200, fog: 0, sun: [-52, 36], window: false, palette: { base: 'hall', key: '#fff1dc', keyI: 3.4, fill: '#b9cde6', fillI: 1.1, bounce: 1, ink: '#fbf7ef', post: { contrast: 1.12 } } });
  kit.shadows(S, { center: [0, 1, 0], radius: 5, size: 2048, sun: .03 }); kit.ao(S, { radius: .3 });
  const plane = (w, h, m, at, rx) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(...at); q.rotation.x = rx; q.userData.noCast = true; S.world.add(q); };
  plane(80, 80, kit.surface(S, 'concrete', { size: 6, lift: .7 }), [0, 0, 0], -Math.PI / 2); plane(90, 40, kit.surface(S, 'wall', { size: 14, tint: '#4d6266', mix: .9 }), [0, 12, -9], 0);
  const pairs = names.map(n => [[-1.75, -.55], [1.75, 2.6]].map(([x, r]) => kit.model(S, n, { size: 2.6, at: [x, 0, 0], rotY: r }))), rig = kit.shots(S, names.map(() => ({ pos: [0, 2.6, 9.6], look: [0, 1.15, 0] }))), captions = kit.captions(S, spec.beats, { size: 44 });
  return { enter() {}, update(s) { pairs.forEach((p, i) => p.forEach(m => { m.visible = i === s.beat; })); rig.pose(s); captions.update(s); }, render(target, s) { kit.tick(S, s); kit.finish(S, target, s); } }; }`;

/** Every object large, front and back, in one picture. */
export async function look(files, out) {
  const dir = await mkdtemp(join(tmpdir(), 'cinema-look-')), here = dirname(fileURLToPath(import.meta.url)), names = files.map(f => basename(f, '.glb'));
  try {
    await mkdir(join(dir, 'models')); const credits = {};
    for (const f of files) { const n = basename(f, '.glb'); await copyFile(f, join(dir, 'models', n + '.glb')); credits[n] = { licence: 'CC0', name: n, author: '-', url: '-' }; }
    await writeFile(join(dir, 'models/credits.json'), JSON.stringify(credits)); await writeFile(join(dir, 'look.js'), SCENE);
    const beats = await Promise.all(files.map(async (f, i) => ({ caption: names[i] + (closeUp(await readFile(f)).ok ? '' : ': only from afar'), notes: '-', seconds: 1 })));
    await writeFile(join(dir, 'look.json'), JSON.stringify({ title: 'Look', gallery: true, sequence: ['look'], scenes: { look: { title: 'Look', module: './look.js', options: { names }, assets: Object.fromEntries(names.map(n => [n, 'models/' + n + '.glb'])), beats } } }));
    const run = (...a) => execFileSync(process.execPath, a, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
    run(join(here, 'build.mjs'), join(dir, 'look.json'), join(dir, 'look.html'), '--draft'); run(join(here, 'review.mjs'), join(dir, 'look.html'), join(dir, 'review'), '--size', '1280x720', '--plain');
    await copyFile(join(dir, 'review/contact.png'), out); return out;
  } finally { await rm(dir, { recursive: true, force: true }); }
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2), i = args.indexOf('--out'), out = i >= 0 ? args.splice(i, 2)[1] : null;
  if (!args.length) { console.error('Usage: node closeup.mjs models/a.glb [models/b.glb …] [--out look.png]'); process.exit(1); }
  for (const f of args) { const data = await readFile(f), c = closeUp(data); console.log(basename(f, '.glb').padEnd(20) + (restPose(data) ? 'STANDS WITH ITS ARMS STRETCHED OUT (rest pose of 3D software, looks like a placeholder); ' : '') + (c.ok ? 'good for a close-up' : 'only from afar: ' + c.why) + ' (' + c.faces + ' faces, ' + c.materials + ' materials' + (c.picture ? ', ' + c.picture.join(' × ') : '') + ')'); }
  if (out) console.log('Look at ' + await look(args.map(f => resolve(f)), resolve(out)) + ' before you give one of them the leading part.');
}
