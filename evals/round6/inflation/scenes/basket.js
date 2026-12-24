// The shopping basket behind the inflation figure. 1 unit = 10 cm. A dark hall floor.
// Beat 1: three goods under one lamp. Beat 2: lamps come on row by row and uncover the other goods, one item of the basket each.
// Beat 3: the rows go dark; a loaf and a house stand side by side, two parts of the same average that rose at different speeds.
// options: items (how many goods stand on the floor)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, N = clamp(o.items ?? 700, 50, 900), COLS = 35;
  const S = kit.stage({ fov: 34, near: .3, far: 400, fog: .004, window: false, sun: [-50, 40],
    palette: { base: 'night', key: '#8fa6d8', keyI: .3, fill: '#5d74a8', fillI: .3, bounce: .4, sky: ['#05070d', '#080b14', '#0c111d'], fog: '#090c15', ink: '#f2ede3', muted: '#aeb8cc', post: { exposure: 1.15, contrast: 1.14, vignette: .3 } } });
  kit.shadows(S, { center: [0, 0, 0], radius: 18, size: 4096, sun: .08 });
  kit.ao(S, { radius: .6 }); kit.dof(S, { aperture: 1 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), kit.surface(S, 'concrete', { size: 12, tint: '#39404f', mix: .6, rough: .7 }));
  floor.rotation.x = -Math.PI / 2; floor.userData.noCast = true; S.world.add(floor);
  const lamps = kit.lamps(S, [
    { at: [-1, 9, 9], to: [.5, 0, 6], color: '#ffc67e', power: 3.2, reach: 9, angle: 30, range: 34 },
    { at: [-36, 12, -6], color: '#ffd49a', power: 2.6, reach: 12, angle: 62, range: 36, repeat: { x: [5, 18], z: [5, -16] }, front: 0 },
    { at: [8, 11, 10], to: [7.4, 2, 4], color: '#ffd9a8', power: 0, reach: 10, angle: 24, range: 34 },
  ], { air: .0015 });
  const NAMES = ['tinloaf', 'can', 'milk'], TALL = [1.0, 1.25, 1.9], lists = [[], [], []];
  for (let i = 0; i < N; i++) { const c = i % COLS, r = Math.floor(i / COLS), k = (i * 7 + r) % 3, h = Math.sin(i * 91.7) * 43758.5; lists[k].push([(c - (COLS - 1) / 2) * 2.3, 0, -3 - r * 3.4, (h - Math.floor(h) - .5) * .9]); }
  const rows = NAMES.map((n, k) => kit.models(S, n, lists[k], { height: TALL[k], vary: .05 }));
  // the three that are met first, larger
  const loaf = kit.model(S, 'tinloaf', { height: 1.7, at: [.2, 0, 6], rotY: .55 });
  const can = kit.model(S, 'can', { height: 1.9, at: [2.6, 0, 5.4], rotY: .4 });
  const milk = kit.model(S, 'milk', { height: 2.8, at: [3.9, 0, 6.2] });
  const house = kit.model(S, 'house', { height: 4.6, at: [7.4, 0, 4], rotY: -.5 });
  const near = new THREE.Box3(new THREE.Vector3(-1.4, 0, 4.6), new THREE.Vector3(5.6, 2.8, 7)), all = new THREE.Box3(new THREE.Vector3(-30, 0, -60), new THREE.Vector3(30, 2, 0)), two = new THREE.Box3(new THREE.Vector3(-3, 0, 3), new THREE.Vector3(10.4, 4.6, 7.4));
  let beat = 0, late = false; kit.hero(S, () => beat < 1 ? near : late ? two : all);
  const rig = kit.shots(S, [
    { pos: [-.4, 3.4, 17], look: [-.8, 2.2, 5], fov: 32, aperture: .5 },
    { pos: [0, 34, 34], look: [-2, 7, -24], fov: 44, ease: 'glide', start: .04, hold: .2, aperture: 0 },
    { pos: [1, 4.2, 25], look: [.6, 3.6, 4], fov: 32, ease: 'glide', start: .04, hold: .2, aperture: .3 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  const food = kit.label(S, 'food +1.5 %', { size: 44, tint: '#ffe2b4' }), home = kit.label(S, 'housing +4.3 %', { size: 44, tint: '#ffe2b4' });
  return {
    enter() { cues.reset(); },
    update(s) {
      const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; beat = s.beat; late = p2 > .4;
      const out = smooth(clamp((p2 - .05) / .4)), on = clamp((p1 - .1) / .55);
      lamps.set(0, { power: 3.2 * smooth(clamp((p0 - .05) / .3)) }); lamps.set(2, { power: 3.4 * smooth(clamp((p2 - .3) / .4)) }); lamps.set(1, { front: on * 8, power: 1.25 * (1 - out) });
      rows.forEach((g, k) => g.apply(i => ({ s: 1 - out })));
      can.position.y = -out * 4; milk.position.y = -out * 5; can.visible = milk.visible = out < .9;
      loaf.position.x = lerp(.2, 1.2, out);
      house.visible = out > .15; house.position.y = (smooth(clamp((p2 - .2) / .4)) - 1) * 5;
      rig.pose(s); captions.update(s);
      const show = smooth(clamp((p2 - .65) / .25)); food.place([1.2, 2.5, 6], show); home.place([7.4, 5.5, 4], show);
      cues.update(s, [[p0 > .1, 'switch', { gain: .7 }], ...[0, 1, 2, 3, 4].map(i => [on > i * .2 + .02, 'switch', { gain: .4 - i * .05, pitch: 1 - i * .06 }]), [p2 > .3, 'thud', { gain: .5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
