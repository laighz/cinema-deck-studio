// The apron in low sun, seen from above: the grey suitcase, and the boarding passes whose profit it costs. 1 unit = 10 cm.
// options: counts [passengers per year] computed from the ledger · years [labels]
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {};
  const counts = o.counts.map(Math.round), N = counts[2];
  const S = kit.stage({ fov: 32, near: .3, far: 600, fog: .0005, sun: [112, 34], window: false,
    palette: { base: 'gold', key: '#ffe2bc', keyI: 3.1, fill: '#a9c4ea', fillI: 1, bounce: 1.1, ground: '#8a7b68', post: { exposure: 1.02, contrast: 1.12, vignette: .24 } } });
  kit.shadows(S, { center: [3, 0, 0], radius: 24, size: 4096, sun: .025 }); kit.ao(S, { radius: .6 }); kit.dof(S, { aperture: 1 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), kit.surface(S, 'concrete', { size: 16, tint: '#56616a', mix: .55, relief: 1.4 })); floor.rotation.x = -Math.PI / 2; S.world.add(floor);
  // a painted stand line under the bag, as on any apron
  const paint = (w, d, x, z, tint) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), kit.material(S, { kind: 'matte', tint })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); m.userData.noCast = true; S.world.add(m); };
  paint(90, .7, 8, 11.6, '#e3b226'); paint(.7, 60, -10.6, -20, '#e3b226');
  const TALL = 7.6, hero = kit.model(S, 'greycase', { height: TALL, at: [-5.4, 0, .6], rotY: .45, rough: .42, lift: 1.2, tint: '#6b93b8', mix: .45 });
  // 10 columns, so the room can count rows. One pass: 1.55 by .72
  const COLS = 10, places = Array.from({ length: N }, (_, i) => [0 + (i % COLS) * 2.5, .06 + (i % 3) * .004, -9.5 + Math.floor(i / COLS) * 1.8, 0, i < counts[0] ? 0 : i < counts[1] ? 1 : 2]);
  const passes = kit.prints(S, places, { size: [2.35, 1.5], kinds: 3, sway: 0, bend: .02 }, (g, w, h, font, k) => {
    g.fillStyle = ['#f7f1e3', '#ffc46a', '#f2705a'][k]; g.fillRect(0, 0, w, h); g.fillStyle = ['#14577a', '#b35a00', '#8e1608'][k]; g.fillRect(0, 0, w, h * .27); g.fillRect(w * .74, h * .27, w * .015, h);
    g.fillStyle = '#fff'; g.font = font('textMed', h * .17); g.fillText('BOARDING PASS', w * .05, h * .19);
    g.fillStyle = '#1d1c1a'; g.font = font('anton', h * .34); g.fillText('1 SEAT', w * .05, h * .68); for (let i = 0, x = w * .8; x < w * .95; i++) { const b = 2 + (i * 5) % 7; g.fillRect(x, h * .4, b, h * .48); x += b + 4; } });
  passes.mesh && (passes.mesh.userData.noCast = false);
  const box = new THREE.Box3(new THREE.Vector3(-9, 0, -7.5), new THREE.Vector3(24, TALL, 9)); kit.hero(S, () => box);
  const rig = kit.shots(S, [
    { pos: [6.5, 33, 17], look: [6, 0, -9], fov: 36, aperture: .15 },
    { pos: [5.5, 37, 19], look: [5, 0, -7.6], fov: 36, ease: 'glide', aperture: .14 },
    { pos: [4.5, 41, 21], look: [4.2, 0, -7], fov: 36, ease: 'glide', aperture: .1 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues(), tag = kit.label(S, '', { size: 34 });
  const laid = (i, s) => { const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0;
    if (i < counts[0]) return clamp((p0 - .08 - .5 * i / counts[0]) / .12);
    if (i < counts[1]) return clamp((p1 - .08 - .5 * (i - counts[0]) / (counts[1] - counts[0])) / .12);
    return clamp((p2 - .08 - .55 * (i - counts[1]) / (counts[2] - counts[1])) / .12); };
  return {
    enter() { cues.reset(); },
    update(s) {
      passes.apply(i => { const k = laid(i, s), [x, y, z] = places[i]; return { s: k > 0 ? 1 : 0, at: [x, y + (1 - k * k) * 6, z], rotY: (1 - k) * 1.3 + Math.sin(i * 7.1) * .05, lean: -Math.PI / 2 }; });
      rig.pose(s); captions.update(s);
      let n = 0; for (let i = 0; i < N; i++) if (laid(i, s) >= 1) n++;
      cues.update(s, [[(s.p[0] ?? 0) > .2, 'paper', { gain: .7 }], [(s.p[1] ?? 0) > .2, 'paper', { gain: .7, pitch: 1.1 }], [(s.p[2] ?? 0) > .2, 'paper', { gain: .8, pitch: 1.2 }], [n >= N, 'thud', { gain: .5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
