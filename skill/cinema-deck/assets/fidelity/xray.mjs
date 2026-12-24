// The build plan of a running scene, measured instead of guessed: which parts the picture is made of, where each one stands in the frame, how far away, how many copies, what moves when.
//
// node xray.mjs deck.html xray/ [scene ...] [--at 0,.5,1] [--size 640x360] [--parts 60]
//
// Writes per scene xray/<scene>.md (camera, light and parts of every beat as tables), xray/<scene>.json and xray/<scene>-<beat>.png: the end frame taken apart, one tile per part.
// x and y are percent of the picture from the left and from the top. "seen" is the share of the picture in which the part is really visible, not covered by others.
// For: writing the script of a scene that exists (references/script.md), and measuring a built scene against its script (script.mjs compare).
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

/* runs in the page: hooks the renderer, then measures one moment of one scene */
function probe() {
  const d = window.__deck, g = d.gfx, r = g.r, gl = r.getContext(), draw = r.render.bind(r), X = window.__xray = { on: false, draws: [] }, W = 320, H = 180, HALF = 1016, SOLO = 30;
  r.render = (scene, camera) => { if (X.on) X.draws.push({ scene, camera, target: r.getRenderTarget() }); return draw(scene, camera); };
  const solo = g.target({ w: W, h: H, type: HALF, depthTexture: true }), all = g.target({ w: W, h: H, type: HALF, depthTexture: true }), flat = g.target({ w: W, h: H, type: 1015 });
  const read = g.pass('uniform sampler2D tC, tD; void main(){ vec4 c=texture(tC,vUv); o=vec4(c.a,texture(tD,vUv).r,dot(abs(c.rgb),vec3(1.)),1.); }', { tC: null, tD: null });
  const buf = new Float32Array(W * H * 4), EMPTY = [-77, -77, -77, -77];
  const wipe = t => { r.setRenderTarget(t); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.clearBufferfv(gl.COLOR, 0, EMPTY); gl.clearBufferfv(gl.DEPTH, 0, [1]); };
  const pull = t => { read.u.tC.value = t.texture; read.u.tD.value = t.depthTexture; read.render(flat); r.readRenderTargetPixels(flat, 0, 0, W, H, buf); return buf; };
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }, solid = o => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material;
  const num = v => +Number(v).toPrecision(4), vec = (v, n = 3) => { const a = v?.toArray ? v.toArray() : v; return a && [...a].slice(0, n).map(num); };
  const copies = o => o.isInstancedMesh ? o.count : o.geometry.isInstancedBufferGeometry ? (Number.isFinite(o.geometry.instanceCount) ? o.geometry.instanceCount : Math.min(...Object.values(o.geometry.attributes).filter(a => a.isInstancedBufferAttribute).map(a => a.count))) : 1;
  const tris = o => { const q = o.geometry, n = q.index ? q.index.count : q.attributes.position?.count || 0, k = q.drawRange.count; return Math.round(Math.min(n, Number.isFinite(k) ? k : n) / (o.isPoints ? 1 : 3)); };
  const name = o => { for (let p = o; p; p = p.parent) { const n = p.userData?.thing || p.name; if (n) return n; } return ''; };
  // the moment: every draw that builds the picture (perspective camera, large target), newest state
  X.look = async (id, beat, t, { parts = 60, tiles = false } = {}) => {
    X.draws = []; X.on = true; await d.test.seek(id, beat, t); X.on = false;
    // the pictures in depth (perspective camera, the largest wide target) and the flat layers over or instead of them (a camera without perspective, more than one mesh or a large one)
    const main = [], seenScene = new Set(), wide = t => t && t.width > t.height * 1.5; let size = 0; for (const x of X.draws) if (wide(x.target) && (x.camera.isPerspectiveCamera || x.camera.isOrthographicCamera)) size = Math.max(size, x.target.width);
    for (const x of X.draws) if ((x.camera.isPerspectiveCamera || x.camera.isOrthographicCamera) && wide(x.target) && x.target.width >= size * .9 && !seenScene.has(x.scene)) { seenScene.add(x.scene); main.push(x); }
    const out = { t, draws: X.draws.length, steps: steps(X.draws), views: [] }, old = { target: r.getRenderTarget(), auto: r.autoClear }; r.autoClear = false;
    for (const { scene, camera } of main) { const list = []; scene.traverse(o => { if (solid(o) && shown(o)) list.push(o); }); if (!list.length) continue;
      const c = camera, e = c.matrixWorld.elements, near = c.near, far = c.far, deep = !!c.isPerspectiveCamera, dist = z => near * far / (far - z * (far - near)), view = { flat: !deep, camera: { at: vec([e[12], e[13], e[14]]), ahead: vec([-e[8], -e[9], -e[10]]), lens: num(c.fov) }, parts: [] };
      wipe(all); draw(scene, camera); const A = Float32Array.from(pull(all)), full = new Float32Array(W * H); for (let i = 0; i < W * H; i++) full[i] = A[i * 4 + 1];
      const mask = camera.layers.mask; for (const o of list.slice(0, parts)) { const m = o.layers.mask; o.layers.enable(SOLO); camera.layers.set(SOLO); wipe(solo); draw(scene, camera); camera.layers.mask = mask; o.layers.mask = m;
        const B = Float32Array.from(pull(solo)); let C = null; if (!deep) { const was = o.layers.mask; o.layers.mask = 0; wipe(solo); draw(scene, camera); o.layers.mask = was; C = pull(solo); }   // flat layers have no depth: what is missing when the part is left out has been seen
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0, v = 0; const zs = [], see = tiles ? new Uint8Array(W * H) : null, vx = [1e9, 1e9, -1, -1];
        for (let i = 0; i < W * H; i++) { const hit = B[i * 4 + 1] < 1 || Math.abs(B[i * 4] + 77) > 1e-3 || Math.abs(B[i * 4 + 2] - 231) > 1e-2; if (!hit) continue; const x = i % W, y = H - 1 - (i / W | 0); n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
          const z = B[i * 4 + 1], front = C ? Math.abs(C[i * 4 + 2] - A[i * 4 + 2]) > .02 : z >= 1 ? true : z <= full[i] + 2e-5 * (1 + 40 * (1 - z)); if (front) { v++; if (see) see[y * W + x] = 1; vx[0] = Math.min(vx[0], x); vx[1] = Math.min(vx[1], y); vx[2] = Math.max(vx[2], x); vx[3] = Math.max(vx[3], y); if (deep && z < 1) zs.push(z); } }
        zs.sort((a, b) => a - b); const q = k => zs.length ? num(dist(zs[Math.min(zs.length - 1, Math.floor(k * zs.length))])) : null, pc = (a, s) => +(a / s * 100).toFixed(1);
        view.parts.push({ id: o.id, name: name(o), kind: o.geometry.type.replace('BufferGeometry', '').replace('Geometry', '') || 'Mesh', copies: copies(o), tris: tris(o), cover: pc(n, W * H), seen: pc(v, W * H), box: v ? [pc(vx[0], W), pc(vx[1], H), pc(vx[2] + 1, W), pc(vx[3] + 1, H)] : null, far: zs.length ? [q(.02), q(.5), q(.98)] : null,
          uses: Object.keys(o.geometry.attributes).filter(k => !/^(position|normal|uv)$/.test(k)).join(' '), blend: o.material.transparent ? (o.material.blending === 2 ? 'adds light' : 'see-through') : '', see: see ? btoa(String.fromCharCode(...pack(see))) : undefined }); }
      if (list.length > parts) view.left = list.length - parts;
      view.light = lights(list); out.views.push(view); }
    r.autoClear = old.auto; r.setRenderTarget(old.target); return out; };
  // how the picture is made, step by step: what is drawn into which target. Repeated steps are counted
  function steps(list) { const out = []; for (const { scene, camera, target } of list) { let n = 0, one = null; scene.traverse(o => { if (solid(o) && shown(o)) { n++; one = o; } }); if (!n) continue; const kind = camera.isPerspectiveCamera ? 'depth' : camera.isOrthographicCamera ? 'flat' : 'pixels', key = kind + ' ' + (target ? target.width + '×' + target.height : 'screen'), m = one.material, own = n === 1 ? (m.fragmentShader || '').length : 0;
      const last = out.at(-1); if (last && last.key === key && last.meshes === n && last.code === own) last.times++; else out.push({ key, kind, meshes: n, times: 1, code: own, feeds: n === 1 ? Object.entries(m.uniforms || {}).filter(([, u]) => u?.value !== null && typeof u?.value !== 'object').map(([k]) => k).slice(0, 14).join(' ') : '' }); } return out; }
  function pack(m) { const o = new Uint8Array(m.length / 8); for (let i = 0; i < m.length; i++) if (m[i]) o[i >> 3] |= 1 << (i & 7); return o; }
  // colours and directions the shaders are fed with: vec3 uniforms whose names speak of light, sky, fog or sun
  function lights(list) { const L = {}; for (const o of list) for (const [k, u] of Object.entries(o.material.uniforms || {})) { const v = u?.value; if (/sun|key|sky|fog|fill|light|haze|amb/i.test(k) && v && (v.isVector3 || v.isColor) && !(k in L)) L[k] = vec(v); } return L; }
  // what has changed since the last look: transforms, uniforms, the number of copies
  X.state = () => { const out = {}; for (const { scene, camera } of X.draws) { if (!camera.isPerspectiveCamera) continue; scene.traverse(o => { if (!solid(o) || out[o.id]) return; const u = {}; for (const [k, x] of Object.entries(o.material.uniforms || {})) { const v = x?.value; if (typeof v === 'number') u[k] = num(v); else if (v && (v.isVector2 || v.isVector3 || v.isVector4 || v.isColor)) u[k] = vec(v, 4).join(); } const e = o.matrixWorld.elements; out[o.id] = { on: shown(o), at: [e[12], e[13], e[14]].map(num).join(), pose: [...e].map(num).join(), n: copies(o), u }; }); } return out; };
}

export async function xray({ deck, out = null, only = [], at = [0, .5, 1], size = [640, 360], parts = 60, chromium, log = () => {} }) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, chromiumSandbox: process.env.CHROMIUM_SANDBOX ? process.env.CHROMIUM_SANDBOX !== '0' : process.getuid?.() !== 0, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(process.env.CINEMA_TEST_WEBGL === 'gpu' ? ['--use-gl=angle'] : [])] });
  const page = await (await browser.newContext({ offline: true, viewport: { width: size[0], height: size[1] } })).newPage(); page.setDefaultTimeout(9e5); const result = {};
  try {
    await page.goto(pathToFileURL(resolve(deck)).href + '?headless'); await page.waitForFunction(() => window.ready === true);
    const scenes = await page.evaluate(() => window.__deck.scenes.map(s => ({ id: s.id, beats: s.beats.map(b => ({ dur: b.dur, delay: b.delay || 0 })) }))), wrong = only.filter(id => !scenes.some(s => s.id === id));
    if (wrong.length) throw new Error('No scene ' + wrong.join(', ') + '. The deck has: ' + scenes.map(s => s.id).join(', '));
    await page.evaluate(probe); if (out) await mkdir(resolve(out), { recursive: true });
    for (const s of scenes) { if (only.length && !only.includes(s.id)) continue; const one = result[s.id] = { beats: [] };
      for (const [i, b] of s.beats.entries()) { const from = i ? 0 : b.delay, beat = { n: i + 1, seconds: b.dur, looks: [], changes: [] }; let before = null;
        for (const [k, share] of at.entries()) { const t = from + share * b.dur + (share ? 0 : .02), last = k === at.length - 1, look = await page.evaluate(([id, i, t, o]) => window.__xray.look(id, i, t, o), [s.id, i, t, { parts, tiles: last && !!out }]); look.share = share;
          const state = await page.evaluate(() => window.__xray.state()); if (before) beat.changes.push(...compare(before, state)); before = state;
          if (last && out) { const jpg = await page.screenshot({ type: 'jpeg', quality: 88 }); await tiles(browser, jpg, look, join(resolve(out), s.id + '-' + (i + 1) + '.png'), s.id + ' · beat ' + (i + 1)); for (const v of look.views) for (const p of v.parts) delete p.see; }
          beat.looks.push(look); }
        beat.changes = [...new Set(beat.changes)]; one.beats.push(beat); log(s.id + ' ' + (i + 1)); }
      if (out) { await writeFile(join(resolve(out), s.id + '.json'), JSON.stringify(one)); await writeFile(join(resolve(out), s.id + '.md'), text(s.id, one)); } }
  } finally { await browser.close(); }
  return result;
}

const compare = (a, b) => { const out = []; for (const [id, y] of Object.entries(b)) { const x = a[id]; if (!x) { if (y.on) out.push(id + ' appears'); continue; } if (x.on !== y.on) out.push(id + (y.on ? ' appears' : ' goes')); if (!y.on) continue; if (x.pose !== y.pose) out.push(id + ' moves'); if (x.n !== y.n) out.push(id + ' copies'); for (const k of Object.keys(y.u)) if (x.u[k] !== undefined && x.u[k] !== y.u[k] && !/time|seconds|res|jig|^uT$/i.test(k)) out.push(id + ' ' + k); } return out; };

async function tiles(browser, jpg, look, file, title) {
  const page = await browser.newPage({ viewport: { width: 1660, height: 900 } });
  try { const list = look.views.flatMap((v, k) => v.parts.filter(p => p.seen > 0).map(p => ({ ...p, view: k }))).sort((a, b) => b.seen - a.seen).slice(0, 40);
    await page.setContent('<style>body{margin:0;padding:14px;background:#111;color:#ddd;font:13px system-ui}h2{font-size:17px;margin:0 0 10px}figure{display:inline-block;margin:0 8px 10px 0;width:320px;vertical-align:top}canvas,img{width:320px;height:180px;display:block}</style><h2></h2><main></main>');
    await page.evaluate(async ([b64, list, title]) => { document.querySelector('h2').textContent = title + ' · ' + list.length + ' parts, largest first'; const im = new Image(); im.src = 'data:image/jpeg;base64,' + b64; await im.decode(); const main = document.querySelector('main');
      const base = new OffscreenCanvas(320, 180).getContext('2d'); base.drawImage(im, 0, 0, 320, 180); const src = base.getImageData(0, 0, 320, 180).data;
      for (const p of list) { const f = document.createElement('figure'), c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'), d = x.createImageData(320, 180), m = Uint8Array.from(atob(p.see), q => q.charCodeAt(0));
        for (let i = 0; i < 320 * 180; i++) { const on = m[i >> 3] >> (i & 7) & 1; for (let k = 0; k < 3; k++) d.data[i * 4 + k] = on ? src[i * 4 + k] : src[i * 4 + k] * .16 + 10; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0);
        f.append(c, Object.assign(document.createElement('figcaption'), { textContent: '#' + p.id + (p.name ? ' ' + p.name : '') + ' · ' + p.copies.toLocaleString('en') + ' × ' + p.tris.toLocaleString('en') + ' tris · seen ' + p.seen + ' %' + (p.far ? ' · ' + p.far[0] + ' to ' + p.far[2] : '') + (p.blend ? ' · ' + p.blend : '') })); main.append(f); } }, [jpg.toString('base64'), list, title]);
    await page.screenshot({ path: file, fullPage: true }); } finally { await page.close(); }
}

function text(id, one) {
  const md = ['# X-ray of ' + id, '', 'x and y in percent of the picture from the left and from the top. Distances and positions in units of the scene.', ''], f = v => v === null || v === undefined ? '' : String(v);
  for (const b of one.beats) { md.push('## Beat ' + b.n + ', ' + b.seconds + ' s', '');
    md.push('| Share | Camera at | Looks | Lens |', '|---|---|---|---|', ...b.looks.flatMap(l => l.views.map((v, k) => v.flat ? '| ' + l.share + ' (layer ' + (k + 1) + ') | flat | | |' : '| ' + [l.share + (l.views.length > 1 ? ' (layer ' + (k + 1) + ')' : ''), v.camera.at.join(', '), v.camera.ahead.join(', '), v.camera.lens + '°'].join(' | ') + ' |')), '');
    const last = b.looks.at(-1), first = b.looks[0], was = new Map(first.views.flatMap(v => v.parts.map(p => [p.id, p])));
    last.views.forEach((v, k) => { md.push((last.views.length > 1 ? '**Layer ' + (k + 1) + (v.flat ? ' (flat)' : '') + ', ' : '**') + 'end of the beat**' + (v.left ? ' (' + v.left + ' more parts not measured)' : ''), '', '| Part | Copies × triangles | x | y | Seen % | From the lens | At the start | Data |', '|---|---|---|---|---|---|---|---|',
      ...v.parts.filter(p => p.seen > 0).sort((a, z) => z.seen - a.seen).map(p => { const o = was.get(p.id), box = o?.box; return '| ' + ['#' + p.id + ' ' + (p.name || p.kind), p.copies + ' × ' + p.tris, p.box ? p.box[0] + '–' + p.box[2] : '', p.box ? p.box[1] + '–' + p.box[3] : '', p.seen, p.far ? p.far.join(' / ') : '', !o || !box ? 'not in the picture' : box.every((n, i) => Math.abs(n - p.box[i]) < 1.2) ? 'same' : 'x ' + box[0] + '–' + box[2] + ', y ' + box[1] + '–' + box[3], (p.uses + ' ' + p.blend).trim()].map(f).join(' | ') + ' |'; }), '');
      const L = Object.entries(v.light); if (L.length) md.push('Light: ' + L.map(([n, x]) => n + ' ' + x.join(', ')).join(' · '), ''); });
    md.push('Drawn in ' + last.draws + ' steps: ' + last.steps.map(x => (x.times > 1 ? x.times + ' × ' : '') + x.key + (x.meshes > 1 ? ' (' + x.meshes + ' meshes)' : x.code ? ' (' + x.code + ' characters of shader)' : '')).join(' → '), '');
    if (b.changes.length) md.push('Changes during the beat: ' + b.changes.slice(0, 60).join(', ') + (b.changes.length > 60 ? ' and ' + (b.changes.length - 60) + ' more' : ''), ''); }
  return md.join('\n') + '\n';
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2), take = (name, or) => { const i = args.indexOf(name); return i < 0 ? or : args.splice(i, 2)[1]; }, at = take('--at', '0,.5,1').split(',').map(Number), size = take('--size', '640x360').split('x').map(Number), parts = Number(take('--parts', '60')), [deck, out = 'xray', ...only] = args;
  if (!deck || !existsSync(deck) || at.some(v => !(v >= 0 && v <= 1.5))) { console.error('Usage: node xray.mjs deck.html xray/ [scene ...] [--at 0,.5,1] [--size 640x360] [--parts 60]'); process.exit(1); }
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
  await xray({ deck, out, only, at, size, parts, chromium, log: x => console.log(x) }).catch(e => { console.error('Cinema Deck: ' + e.message); process.exitCode = 1; });
}
