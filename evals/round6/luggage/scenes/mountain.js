// One year of mishandled bags on one apron. 1 unit = 1 m. One suitcase in the picture stands for 100,000 bags.
// options: count (suitcases in all, from the ledger) · first (how many fall in beat 1)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, N = clamp(Math.round(o.count), 10, 250), FIRST = o.first || 5;
  const S = kit.stage({ fov: 34, near: .4, far: 2600, fog: .0012, fogFall: .02, haze: 'sky', sun: [58, 19], window: false,
    palette: { base: 'gold', key: '#ffcb8c', keyI: 3.6, fill: '#6e8fc8', fillI: .7, bounce: .8, ground: '#6f6152', sky: ['#2f5c96', '#8fb0d2', '#f6cf9e'], fog: '#c3c2c4', post: { exposure: 1.08, contrast: 1.16, vignette: .26, saturation: 1.08 } } });
  kit.sky(S, { real: true, cirrus: .55 });
  kit.shadows(S, { center: [2, 0, 0], radius: 40, size: 4096, sun: .025 }); kit.ao(S, { radius: 1.2 }); kit.dof(S, { aperture: 1 }); kit.rays(S, { strength: .3 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), kit.surface(S, 'concrete', { size: 11, tint: '#5b5d60', mix: .55, relief: 1.2 })); floor.rotation.x = -Math.PI / 2; S.world.add(floor);
  const paint = (w, d, x, z, rot = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), kit.material(S, { kind: 'matte', tint: '#e0ae22' })); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, .03, z); m.userData.noCast = true; S.world.add(m); };
  paint(120, .45, 0, 13); paint(.45, 80, -3, -14); paint(40, .3, 16, 4, .5);
  // the aircraft the bags belong to, behind the drop
  const jet = kit.model(S, 'plane', { height: 11.5, at: [-3, 0, -17], rotY: -.55, rough: .3 });
  // the drop: the first few one by one, then all of them; two clocks, one for each beat
  const LATER = 4, heap = kit.tumble(S, ['greycase', 'beigecase'], { count: N, height: 3.3, vary: .14, seconds: 15, friction: .78, bounce: .1, seed: 9,
    start: (i, rnd) => i < FIRST ? { at: [3, 7, 6], turn: [rnd(-.2, .2), rnd(-.8, .8), rnd(-.2, .2)], when: i * .35 }
      : { at: [3 + rnd(-8, 8), 20 + rnd(0, 4), -1 + rnd(-4.5, 4.5)], v: [rnd(-1, 1), -8, rnd(-1, 1)], spin: [rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)], turn: [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], when: LATER + (i - FIRST) * (6 / (N - FIRST)) } });
  let wide = false; const small = new THREE.Box3(new THREE.Vector3(1, 0, 4), new THREE.Vector3(5, 3.6, 8)), all = new THREE.Box3(new THREE.Vector3(-7, 0, -8), new THREE.Vector3(13, 12, 7));
  kit.hero(S, () => wide ? all : small);
  const rig = kit.shots(S, [
    { pos: [6, 3.4, 27], look: [-1.5, 5, 0], fov: 34, aperture: .25 },
    { pos: [8, 7, 44], look: [-4, 8, -3], fov: 36, ease: 'glide', start: .02, hold: .3, aperture: .12 },
    { pos: [21, 8, 36], look: [-4, 7.6, -3], fov: 36, ease: 'glide', aperture: .12 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues(), sec = i => spec.beats[i]?.seconds ?? 6;
  return {
    enter() { cues.reset(); },
    update(s) {
      const t = s.beat < 1 ? Math.min(LATER, (s.p[0] ?? 0) * sec(0)) : LATER + clamp((s.p[1] ?? 0)) * (heap.seconds - LATER); wide = s.beat > 0; heap.at(t);
      rig.pose(s); captions.update(s);
      const n = heap.landed(t), quake = s.beat === 1 ? clamp((n - 20) / 80) * (1 - smooth((t - 11) / 2)) : 0; if (quake > 0) { S.camera.position.y += Math.sin(t * 41) * .03 * quake; S.camera.position.x += Math.sin(t * 33 + 1) * .025 * quake; }
      cues.update(s, [[n >= 1, 'thud', { gain: .6 }], [n >= 3, 'thud', { gain: .6, pitch: 1.15 }], ...[10, 24, 45, 75, 110, 150, 200].map((k, i) => [n >= k, 'thud', { gain: .85 - i * .04, pitch: .75 + (i % 3) * .13 }]), [s.beat === 2 && (s.p[2] ?? 0) > .2, 'register', { gain: .7 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
