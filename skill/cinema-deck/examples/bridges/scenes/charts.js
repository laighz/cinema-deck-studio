// A nurse's chart by torchlight, and sixty-three more. Beat 1: one line on one page. Beat 2: all pages of the study, every one with a warning
// written down lights up (options.charted of options.all). Beat 3: back to the page; the light stops on the empty lines under the entry, and the
// question of the talk is written there by hand, where the nurse would write.
// 1 unit = 10 cm. The entries on the pages are made up; the two numbers are from the facts.
(ctx, spec) => {
  const { kit, THREE } = ctx, { clamp, smooth } = kit, o = spec.options || {}, ALL = o.all ?? 64, HIT = o.charted ?? 54, COLS = 16, W = 2.1, H = 2.97;
  const S = kit.stage({ fov: 30, near: .1, far: 200, fog: .0006, window: false, sun: [-120, 38],
    palette: { base: 'night', key: '#9db4d8', keyI: .16, fill: '#8ea6cc', fillI: .13, bounce: .5, ground: '#1b1a1c', ink: '#f6f0e2', muted: '#b7b0a2', post: { exposure: 1.05, contrast: 1.10, saturation: 1.06, vignette: .30, bloom: .45 } } });
  kit.shadows(S, { center: [0, 0, 0], radius: 16, size: 2048, sun: .08 }); kit.dof(S, { aperture: 1 });
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), kit.surface(S, 'floor', { size: 11, tint: '#4a3a30', mix: .75, rough: .5 })); desk.rotation.x = -Math.PI / 2; desk.userData.noCast = true; S.world.add(desk);
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  // one page of a chart: printed table, entries by hand. row 3 is the line this talk is about
  const ROWS = [['22:00', '84', '16', 'Asleep.'], ['23:30', '86', '16', 'Asleep. Skin warm.'], ['01:00', '92', '18', 'Awake. No pain.'], ['02:10', '104', '24', 'Restless. Says she feels strange.']], T0 = .235, DY = .082;
  const page = (g, w, h, font, { rows = ROWS, mark = 0, small = false } = {}) => {
    g.fillStyle = '#1d2a3a'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = font('textBold', w * .042); g.fillText('Observations', w * .07, h * .075); g.font = font('text', w * .022); g.fillStyle = '#4b5866'; g.fillText('Night shift. Page made up for this talk.', w * .07, h * .100);
    const X = [.07, .20, .31, .43, .93].map(x => x * w); g.strokeStyle = '#8593a3'; g.lineWidth = w * .0016; g.font = font('textMed', w * .020); g.fillStyle = '#4b5866'; ['Time', 'Pulse', 'Breaths', 'Notes'].forEach((t, i) => g.fillText(t, X[i] + w * .008, h * (T0 - DY * .5) - h * .012));
    for (let i = 0; i <= 9; i++) { const y = h * (T0 - DY * .5 + i * DY); g.beginPath(); g.moveTo(X[0], y); g.lineTo(X[4], y); g.stroke(); } X.forEach(x => { g.beginPath(); g.moveTo(x, h * (T0 - DY * .5)); g.lineTo(x, h * (T0 + 8.5 * DY)); g.stroke(); });
    if (mark) { const y = h * (T0 + mark * DY); g.fillStyle = 'rgba(255,196,20,.92)'; g.fillRect(X[0] + w * .004, y - h * DY * .42, X[4] - X[0] - w * .008, h * DY * .84); }
    rows.forEach((r, i) => { const y = h * (T0 + i * DY) + h * .012; g.fillStyle = '#0c1f52'; r.forEach((t, k) => { if (!t) return; g.save(); g.translate(X[k] + w * .010, y); g.rotate(-.012 + .01 * rnd(i * 7 + k)); let px = w * (k === 3 ? .036 : .038); g.font = font('serifIt', px); if (k === 3) { const m = g.measureText(t).width, room = X[4] - X[3] - w * .02; if (m > room) { px *= room / m; g.font = font('serifIt', px); } } g.fillText(t, 0, 0); g.restore(); }); }); };
  // the grid; the page of beat 1 is one of them
  const HEROI = 3 * COLS + 7, place = i => { const c = i % COLS, r = Math.floor(i / COLS); return [(c - 7.5) * 2.46 + (rnd(i) - .5) * .16, .012 + rnd(i + 90) * .004, (r - 3) * 3.32 + (rnd(i + 30) - .5) * .2, (rnd(i + 60) - .5) * .09]; };
  const order = Array.from({ length: ALL }, (_, i) => i).sort((a, b) => rnd(a + 200) - rnd(b + 200)), others = order.filter(i => i !== HEROI), hits = new Set([HEROI, ...others.slice(0, HIT - 1)]);
  const NOTES = ['Asleep.', 'No change.', 'Drank some water.', 'Asks for the window.', 'Quiet.'], WARN = ['Short of breath.', 'New chest pain.', 'Confused since 3.', 'Breathing fast.', 'Not herself.'];
  const HP = place(HEROI), sheets = kit.prints(S, Array.from({ length: ALL }, (_, i) => { const p = place(i); return [p[0], p[1], p[2] - H / 2, p[3], 0]; }), { size: [W, H], kinds: 6, px: 512, sway: 0, bend: 0, segments: 1, thin: 0 }, (g, w, h, font, k) => { const v = Math.floor(k / 2), rows = [0, 1, 2, 3, 4].map(i => [['21:40', '23:00', '00:30', '02:15', '03:50'][i], String(78 + ((i * 7 + v * 5) % 23)), String(14 + ((i + v) % 5)), i === 3 - (v % 2) && k % 2 ? WARN[v + (v % 2)] : NOTES[(i + v * 2) % 5]]); page(g, w, h, font, { rows, mark: k % 2 ? 3 - (v % 2) : 0 }); });
  const hero = kit.print(S, { size: [W, H], px: 2816, at: [HP[0], .016, HP[2]], grain: 5 }, (g, w, h, font) => page(g, w, h, font)); hero.mesh.rotation.set(-Math.PI / 2, 0, HP[3]);
  // the question, on two empty lines of the notes column: a strip of the same paper that appears from left to right as the pen would go
  const ASK = (spec.beats[2]?.caption || '').split(' '), cut = Math.ceil(ASK.length / 2), RW = .5 * W - .02, RH = DY * H * .9, asks = [ASK.slice(0, cut).join(' '), ASK.slice(cut).join(' ')].map((t, i) => {
    const s = kit.print(S, { size: [RW, RH], px: 2048, at: [0, 0, 0], grain: 5 }, (g, w, h, font) => { let px = h * .80; g.font = font('serifIt', px); px *= Math.min(1, w * .95 / g.measureText(t).width); g.font = font('serifIt', px); g.fillStyle = '#0c1f52'; g.textBaseline = 'alphabetic'; g.translate(w * .02, h * .5 + px * .30); g.rotate(-.006 + .010 * i); g.fillText(t, 0, 0); });
    s.mesh.geometry.dispose(); s.mesh.geometry = new THREE.PlaneGeometry(RW, RH, 200, 1); s.mesh.rotation.set(-Math.PI / 2, 0, HP[3]); s.mesh.userData.noCast = true; return s; });
  // the torch: a scan, 19 cm long, its lens points along +z of the model
  const hold = new THREE.Group(), body = kit.model(S, 'torch', { size: 1.9, at: [0, 0, 0] }); S.world.add(hold); hold.add(body); const bb = new THREE.Box3().setFromObject(body), len = bb.max.z - bb.min.z, R = (bb.max.y - bb.min.y) / 2; body.position.set(-(bb.max.x + bb.min.x) / 2, -(bb.max.y + bb.min.y) / 2, -bb.max.z);
  const lineAt = (row, x) => { const u = (x - .5) * W, v = (T0 + row * DY - .5) * H, a = HP[3], c = Math.cos(a), s = Math.sin(a); return [HP[0] + u * c + v * s, .02, HP[2] - u * s + v * c]; };
  const L3 = lineAt(3, .5), L4 = lineAt(4.25, .645), L = kit.lamps(S, [{ at: [L3[0] + 2.3, .5, L3[2]], to: L3, color: '#ffd9a0', power: 1.9, reach: 2.4, angle: 17, size: .16, range: 26 }, { at: [L3[0] + 2.6, 2.4, L3[2] - .6], to: [L3[0] + 2, .4, L3[2] + 1], color: '#ffe2b0', power: .5, reach: 2, angle: 26, size: .8, range: 8, air: 0 }, { at: [7, 26, -13], to: [1.5, 0, -10], color: '#ffcf94', power: 0, reach: 25, angle: 62, size: 2.4, range: 90, air: 0 }], { air: .015 });
  const box = new THREE.Box3(), all = new THREE.Box3(new THREE.Vector3(-19.8, 0, -12), new THREE.Vector3(19.8, .1, .2)); let beat = 0; kit.hero(S, () => beat === 1 ? all : box.setFromObject(hero.mesh));
  const rig = kit.shots(S, [
    { pos: [L3[0] - .7, 2.15, L3[2] + 4.5], look: [L3[0] + .5, .42, L3[2] - .1], fov: 30, aperture: .5 }, { pos: [L3[0] - .3, 1.95, L3[2] + 4.1], look: [L3[0] + .62, .44, L3[2] - .05], fov: 30, aperture: .5 },
    { pos: [0, 34.6, -2.7], look: [0, 0, -10.35], fov: 40, log: true, ease: 'glide', hold: .3, aperture: 0 },
    { pos: [L4[0] + .07, 1.56, L4[2] + .36], look: [L4[0] + .07, 0, L4[2] + .035], fov: 32, log: true, ease: 'glide', hold: .2, aperture: .25 }]);
  asks.forEach((s, i) => { const p = lineAt(4 + i, .68); s.mesh.position.set(p[0], .0175, p[2]); });
  const caps = kit.captions(S, spec.beats.map((b, i) => i === 2 ? { ...b, caption: '' } : b)),   /* the last line stands on the page */ cue = kit.cues(), rank = new Map(order.filter(i => hits.has(i)).map((i, k) => [i, k])), A = new THREE.Vector3(), B = new THREE.Vector3();
  return { enter() { cue.reset(); },
    update(state) {
      beat = state.beat; const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0; rig.pose(state); caps.update(state);
      const back = smooth(clamp((p2 - .02) / .4)), lit = clamp((p1 - .34) / .46) * (HIT + 2), far = p1 > .34 && back < .5; hero.mesh.visible = !far;
      const dull = clamp((lit - 40) / 24) * (1 - back), g = Math.round(255 - 150 * dull).toString(16).padStart(2, '0'), shade = '#' + g + g + Math.round(255 - 128 * dull).toString(16).padStart(2, '0');   // the ten without a warning sink back into the night
      sheets.apply(i => { if (i === HEROI && !far) return { s: 0, lean: -Math.PI / 2 }; const on = hits.has(i) ? smooth(clamp((lit - rank.get(i)) / 2)) * (1 - back) : 0; return { lean: -Math.PI / 2, kind: (i % 3) * 2 + (on > .5 ? 1 : 0), glow: on * .95, tint: hits.has(i) ? undefined : shade }; });
      // the light: along the line in beat 1, wide over all pages in beat 2, a small circle that stops under the line in beat 3
      const sweep = kit.ease(clamp((p0 - .08) / .7)), e = lineAt(3, .20 + .36 * sweep), t3 = kit.ease(clamp((p2 - .40) / .5)), f = lineAt(2.4 + 2.15 * t3, .52 + .19 * t3), pen = clamp((p2 - .58) / .36) * 2;
      if (p2 > .3) { A.set(L4[0] + .70, .34, L4[2] + .40); B.set(...f); } else { A.set(L3[0] + 1.42, .50, L3[2] + .80); B.set(...e); }
      L.set(1, { at: [A.x + 1.2, 2.6, A.z - .8], to: [A.x + .7, .4, A.z + .35], power: .55 * (1 - smooth(clamp(p1 / .3)) * (1 - back)) }); hold.position.copy(A); hold.lookAt(B); hold.visible = !(p1 > .3 && back < .4); const dir = B.clone().sub(A).normalize(); L.set(0, { at: A.clone().addScaledVector(dir, .03).toArray(), to: B.toArray(), power: (p2 > .3 ? .20 : .85) * (1 - .8 * smooth(clamp(p1 / .3)) * (1 - back)) });
      L.set(2, { power: .85 * smooth(clamp((p1 - .12) / .3)) * (1 - back) });
      asks.forEach((s, i) => { const k = p2 > 0 ? clamp(pen - i) : 0; s.mesh.visible = k > 0; s.mesh.geometry.setDrawRange(0, 6 * Math.round(200 * k)); });
      cue.update(state, [[p0 > .02, 'switch', { gain: .6 }], [p1 > .06, 'whoosh', { gain: .25, pitch: .8 }], ...[.36, .46, .56, .66, .76].map((k, i) => [p1 > k, 'tick', { gain: .3, pitch: 1 + i * .06 }]), [p2 > .58, 'write', { gain: .5 }], [p2 > .77, 'write', { gain: .5, pitch: .95 }], [p2 > .95, 'tap', { gain: .4 }]]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); } };
}
