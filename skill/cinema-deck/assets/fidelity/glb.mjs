// Turns any downloaded glTF into a small GLB the kit can read: decompressed, posed, thinned out, textures resized to WebP.
//   reduceModel({ glb } | { gltf, resources }, { faces, tex, node, thin, tool }) -> { glb, info }
// faces: target face count (default 60000). node: keep only the part whose name matches. thin: keep this share of loose leaves or
// blades and grow them to fill the gaps (foliage cannot be simplified the normal way: each leaf is its own scrap of mesh).
// pose: a moment of the file's own animation, as a share of its length (.3) or with the name of the clip ('walk@.3'). Without it things keep the pose they are stored in.
export async function reduceModel(input, { faces = 60000, tex = 1024, node, thin, pose: moment, tool }) {
  const { NodeIO } = tool('@gltf-transform/core'), { ALL_EXTENSIONS } = tool('@gltf-transform/extensions'), F = tool('@gltf-transform/functions');
  const { MeshoptDecoder, MeshoptSimplifier } = tool('meshoptimizer'), draco = tool('draco3dgltf'), sharp = tool('sharp');
  await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco.createDecoderModule(), 'meshopt.decoder': MeshoptDecoder });
  const doc = input.glb ? await io.readBinary(new Uint8Array(input.glb)) : await io.readJSON({ json: input.gltf, resources: Object.fromEntries(Object.entries(input.resources).map(([k, v]) => [k, new Uint8Array(v)])) });
  doc.setLogger({ debug() {}, info() {}, warn() {}, error(m) { throw new Error(m); } });
  const root = doc.getRoot(), scene = root.getDefaultScene() || root.listScenes()[0];
  await doc.transform(F.metalRough());
  const clips = root.listAnimations().map(a => ({ name: a.getName() || '?', seconds: +Math.max(0, ...a.listSamplers().map(q => { const t = q.getInput()?.getArray(); return t?.length ? t[t.length - 1] : 0; })).toFixed(2) })).filter(c => c.seconds > 0);
  if (moment !== undefined) hold(root, String(moment));
  pose(root);
  if (node) { const re = new RegExp(node, 'i'), keep = new Set(); scene.traverse(n => { if (n.getMesh() && (re.test(n.getName()) || re.test(called(n)))) keep.add(n); }); if (!keep.size) throw new Error('No part matches "' + node + '". Parts: ' + names(scene).join(', '));
    scene.traverse(n => { if (n.getMesh() && !keep.has(n)) n.setMesh(null); }); }
  root.listAnimations().forEach(a => { [...a.listChannels(), ...a.listSamplers()].forEach(x => x.dispose()); a.dispose(); });   // the keys of an animation stay in the file as long as its samplers do: 2.4 MB in one figure
  root.listSkins().forEach(s => s.dispose()); root.listCameras?.().forEach(c => c.dispose());
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) { p.listTargets().forEach(t => p.removeTarget(t)); if (p.getMode() !== 4) { p.dispose(); continue; }
    for (const s of p.listSemantics()) if (!['POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0'].includes(s) && !(s === 'TEXCOORD_1' && usesUV1(p.getMaterial()))) p.setAttribute(s, null); }
  await doc.transform(F.prune(), F.dedup(), F.weld());
  const before = count(scene);
  if (thin) for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) thinOut(doc, p, thin);
  const now = count(scene);
  if (now > faces) for (const error of [.002, .01, .05, .2]) { const left = count(scene); if (left <= faces * 1.15) break; await doc.transform(F.simplify({ simplifier: MeshoptSimplifier, ratio: Math.max(.002, faces / left), error, lockBorder: false })); }
  for (const mat of root.listMaterials()) { mat.setEmissiveTexture(bright(mat) ? mat.getEmissiveTexture() : null); if (mat.getAlphaMode() === 'BLEND' && !/glass|water|window|liquid|ice/i.test(mat.getName()) && mat.getBaseColorTexture()) mat.setAlphaMode('MASK').setAlphaCutoff(.4); }
  await doc.transform(F.prune());
  await cutouts(root, sharp);
  for (const t of root.listTextures()) { const img = sharp(Buffer.from(t.getImage()), { limitInputPixels: false }), m = await img.metadata(), data = isData(root, t), size = data === 'arm' ? tex / 2 : tex, k = Math.min(1, size / Math.max(m.width, m.height));
    let out = img.resize(Math.max(1, Math.round(m.width * k)), Math.max(1, Math.round(m.height * k))); if (data !== 'colour' || !m.hasAlpha) out = out.removeAlpha();
    t.setImage(new Uint8Array(await out.webp({ quality: data === 'normal' ? 88 : 82, alphaQuality: 90, smartSubsample: true }).toBuffer())).setMimeType('image/webp').setURI(''); }
  const { min, max } = F.getBounds(scene), kept = names(scene);
  await doc.transform(F.dedup(), F.quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 14, quantizeColor: 8 }), F.prune({ keepLeaves: false }));
  root.getAsset().generator = 'cinema-deck'; for (const n of root.listNodes()) n.setExtras({});
  return { glb: Buffer.from(await io.writeBinary(doc)), info: { faces: count(scene), facesBefore: before, size: max.map((v, i) => v - min[i]), parts: kept, clips } };
}
// Leaves and blades are pictures with holes. Files often forget to say so (black cards) or hide white or black behind the holes, which
// shows as a pale rim from a distance: mark such materials as cut out and let the leaf colour run on under the holes.
async function cutouts(root, sharp) {
  for (const mat of root.listMaterials()) { const t = mat.getBaseColorTexture(); if (!t) continue; const src = sharp(Buffer.from(t.getImage()), { limitInputPixels: false }), m = await src.metadata(); let keyed = null; if (!m.hasAlpha) { keyed = await offBlack(mat, src); if (!keyed) { if (mat.getAlphaMode() === 'MASK') mat.setAlphaMode('OPAQUE'); continue; } }
    if (mat.getAlphaMode() === 'BLEND') continue;
    const { data, info } = keyed || await src.ensureAlpha().raw().toBuffer({ resolveWithObject: true }), n = info.width * info.height; let holes = 0; for (let i = 3; i < data.length; i += 4) if (data[i] < 40) holes++;
    if (holes < n * .04) { mat.setAlphaMode('OPAQUE'); continue; }
    mat.setAlphaMode('MASK').setAlphaCutoff(Math.min(.55, Math.max(.2, mat.getAlphaMode() === 'MASK' && mat.getAlphaCutoff() < .9 ? mat.getAlphaCutoff() : .4))).setDoubleSided(true);
    if (PLANT.test(mat.getName() + ' ' + t.getName())) mat.setBaseColorFactor(leafTone(data, mat.getBaseColorFactor()));
    const pre = Buffer.from(data); for (let i = 0; i < pre.length; i += 4) { const a = pre[i + 3] / 255; pre[i] *= a; pre[i + 1] *= a; pre[i + 2] *= a; }
    const levels = []; for (const s of [256, 64, 16]) { const small = await sharp(await sharp(pre, { raw: info }).resize(s, s, { fit: 'fill', kernel: 'cubic' }).extractChannel(3).raw().toBuffer(), { raw: { width: s, height: s, channels: 1 } }).resize(info.width, info.height, { fit: 'fill' }).raw().toBuffer();
      const rgb = await sharp(await sharp(pre, { raw: info }).removeAlpha().resize(s, s, { fit: 'fill' }).raw().toBuffer(), { raw: { width: s, height: s, channels: 3 } }).resize(info.width, info.height, { fit: 'fill' }).raw().toBuffer(); levels.push([small, rgb]); }
    for (let i = 0; i < n; i++) { const a = data[i * 4 + 3]; if (a < 200) for (const [w, rgb] of levels) if (w[i] > 12) { const k = 255 / w[i], f = 1 - a / 200; for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.min(255, data[i * 4 + c] * (1 - f) + rgb[i * 3 + c] * k * f); break; } data[i * 4 + 3] = Math.max(3, a); }   // never fully clear: WebP would drop the colour
    t.setImage(new Uint8Array(await sharp(data, { raw: info }).png({ compressionLevel: 1 }).toBuffer())).setMimeType('image/png'); }
}
// Real leaves send back about a tenth of the light. Leaf pictures are often three times as bright; in the sun such a tree turns pale like paper.
const LEAF = 0.13, PLANT = /lea[fv]|needle|foliage|grass|shrub|bush|fern|frond|hedge|plant|weed|clover|ivy|moss|reed/i;
export function leafTone(data, factor = [1, 1, 1, 1]) { const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; let sum = 0, n = 0;
  for (let i = 0; i < data.length; i += 4 * 7) if (data[i + 3] > 150) { sum += .2126 * lin(data[i]) * factor[0] + .7152 * lin(data[i + 1]) * factor[1] + .0722 * lin(data[i + 2]) * factor[2]; n++; }
  const k = n && sum / n > LEAF * 1.3 ? LEAF / (sum / n) : 1; return k < 1 ? [factor[0] * k * .84, factor[1] * k * 1.05, factor[2] * k * 1.1, factor[3]] : [...factor]; }   // and a little less yellow: pictures of leaves are taken in warm light
// Scanned grass and shrubs are often photographed on black, with the outline in a separate file that the model does not mention. Near the lens
// the mesh hides it; a few metres away the black between the blades runs into the leaf colour and the plant turns black. Take the outline from the black.
async function offBlack(mat, src) {
  if (!/lea[fv]|needle|foliage|grass|shrub|bush|fern|frond|hedge|plant|weed|flower|clover|ivy|moss|reed/i.test(mat.getName() + ' ' + mat.getBaseColorTexture().getName() + ' ' + mat.getBaseColorTexture().getURI())) return null;
  const { data, info } = await src.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true }), n = info.width * info.height; let black = 0;
  for (let i = 0; i < n; i++) { const v = Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]); if (v < 12) black++; data[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (v - 10) / 35))); }
  return black > n * .2 ? { data, info } : null;
}
// A part goes by its own name. Many files call every part alike ("defaultMaterial"); then the name of its material tells what it is, such as the reel inside a film can
export const partLabels = list => list.map(([name, material], i) => material && list.some(([other], k) => k !== i && other === name) ? material : name);
const called = n => n.getMesh().listPrimitives().map(p => p.getMaterial()?.getName() || '').join(' ').trim();
const names = scene => { const out = []; scene.traverse(n => { if (n.getMesh()) out.push([n.getName() || n.getMesh().getName() || '?', called(n)]); }); return partLabels(out); };
const count = scene => { let n = 0; scene.traverse(k => { for (const p of k.getMesh()?.listPrimitives() || []) n += (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3; }); return Math.round(n); };
const bright = m => m.getEmissiveFactor().some(v => v > .05);
const usesUV1 = m => !!m && [m.getBaseColorTextureInfo(), m.getNormalTextureInfo(), m.getMetallicRoughnessTextureInfo()].some(i => i?.getTexCoord() === 1);
const isData = (root, t) => root.listMaterials().some(m => m.getNormalTexture() === t) ? 'normal' : root.listMaterials().some(m => m.getBaseColorTexture() === t || m.getEmissiveTexture() === t) ? 'colour' : 'arm';

// Puts the skeleton (and every moving part) where the file's animation has it at one moment.
function hold(root, moment) {
  const [, clip, share] = moment.match(/^(?:(.*)@)?([\d.]+)$/) || [, moment, .5], all = root.listAnimations(), a = clip ? all.find(x => x.getName().toLowerCase().includes(clip.toLowerCase())) : all.toSorted((x, y) => y.listChannels().length - x.listChannels().length)[0];
  if (!a) throw new Error(all.length ? 'No clip "' + clip + '". Clips: ' + all.map(x => x.getName()).join(', ') : 'This file has no animation, so it has only one pose.');
  const end = Math.max(...a.listSamplers().map(q => { const t = q.getInput()?.getArray(); return t?.length ? t[t.length - 1] : 0; })), at = end * Math.min(1, Math.max(0, Number(share)));
  for (const c of a.listChannels()) { const n = c.getTargetNode(), q = c.getSampler(), path = c.getTargetPath(), T = q?.getInput()?.getArray(), out = q?.getOutput(); if (!n || !T?.length || !out || path === 'weights') continue;
    let i = 0; while (i < T.length - 1 && T[i + 1] <= at) i++; const j = Math.min(i + 1, T.length - 1), cubic = q.getInterpolation() === 'CUBICSPLINE', get = k => out.getElement(cubic ? k * 3 + 1 : k, []), u = q.getInterpolation() === 'STEP' || i === j ? 0 : Math.min(1, Math.max(0, (at - T[i]) / (T[j] - T[i] || 1)));
    const A = get(i), B = get(j); if (path === 'rotation' && A.reduce((s, v, k) => s + v * B[k], 0) < 0) B.forEach((v, k) => { B[k] = -v; }); let v = A.map((x, k) => x + (B[k] - x) * u); if (path === 'rotation') { const l = Math.hypot(...v) || 1; v = v.map(x => x / l); }
    if (path === 'translation') n.setTranslation(v); else if (path === 'rotation') n.setRotation(v); else if (path === 'scale') n.setScale(v); }
}

// Skinned objects come posed: the vertices are moved to where their bones hold them, then the skeleton goes.
function pose(root) {
  const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  for (const n of root.listNodes()) { const skin = n.getSkin(), mesh = n.getMesh(); if (!skin || !mesh) continue;
    const joints = skin.listJoints(), inv = skin.getInverseBindMatrices(), M = joints.map((j, i) => mul(j.getWorldMatrix(), inv ? inv.getElement(i, []) : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
    for (const p of mesh.listPrimitives()) { const J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), P = p.getAttribute('POSITION')?.clone(), N = p.getAttribute('NORMAL')?.clone(); if (!J || !W || !P) continue;
      for (let i = 0; i < P.getCount(); i++) { const j = J.getElement(i, []), w = W.getElement(i, []), v = P.getElement(i, []), nn = N?.getElement(i, []), a = [0, 0, 0], b = [0, 0, 0];
        for (let k = 0; k < 4; k++) if (w[k] > 0 && M[j[k]]) { const m = M[j[k]]; for (let r = 0; r < 3; r++) { a[r] += w[k] * (m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r]); if (nn) b[r] += w[k] * (m[r] * nn[0] + m[4 + r] * nn[1] + m[8 + r] * nn[2]); } }
        P.setElement(i, a); if (nn) { const l = Math.hypot(...b) || 1; N.setElement(i, b.map(x => x / l)); } }
      p.setAttribute('POSITION', P); if (N) p.setAttribute('NORMAL', N); }
    n.setSkin(null); const s = root.getDefaultScene() || root.listScenes()[0]; n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); n.getParentNode()?.removeChild(n); s.addChild(n); }
}

// Keep a share of the loose scraps (leaves, needles, blades) of a primitive and grow each about its root so the mass stays the same.
function thinOut(doc, p, keep) {
  const idx = p.getIndices()?.getArray(), P = p.getAttribute('POSITION'); if (!idx) return; const n = P.getCount(), up = new Int32Array(n).map((_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  const seen = new Map(), v = [];   // scraps are joined by position, so split normals and seams stay in one piece
  for (let i = 0; i < n; i++) { P.getElement(i, v); const k = v[0].toFixed(5) + v[1].toFixed(5) + v[2].toFixed(5), o = seen.get(k); if (o === undefined) seen.set(k, i); else up[find(i)] = find(o); }
  for (let i = 0; i < idx.length; i += 3) { const a = find(idx[i]); up[find(idx[i + 1])] = a; up[find(idx[i + 2])] = a; }
  const size = new Map(); for (let i = 0; i < idx.length; i += 3) { const r = find(idx[i]); size.set(r, (size.get(r) || 0) + 1); }
  if (size.size < 60) return;
  const h = i => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); }, limit = idx.length / 3 / 20, on = r => size.get(r) > limit || h(r) < keep;
  const c = new Map(); for (let i = 0; i < n; i++) { const r = find(i); if (!size.has(r) || !on(r) || size.get(r) > limit) continue; P.getElement(i, v); const b = c.get(r) || c.set(r, [0, 0, 0, 0]).get(r); b[0] += v[0]; b[1] += v[1]; b[2] += v[2]; b[3]++; }
  const grow = Math.min(2.2, Math.sqrt(1 / keep)), Q = P.clone();
  for (let i = 0; i < n; i++) { const b = c.get(find(i)); if (!b) continue; P.getElement(i, v); for (let k = 0; k < 3; k++) { const m = b[k] / b[3]; v[k] = m + (v[k] - m) * grow; } Q.setElement(i, v); }
  const out = []; for (let i = 0; i < idx.length; i += 3) if (on(find(idx[i]))) out.push(idx[i], idx[i + 1], idx[i + 2]);
  p.setAttribute('POSITION', Q); p.getIndices().clone && p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(out)).setBuffer(doc.getRoot().listBuffers()[0]));
}
