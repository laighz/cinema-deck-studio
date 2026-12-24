// Template "fall": something that comes down and does not stop, with real weight (render.how "simulated"). 1 unit = 1 m.
// Beat 1: a house at the foot of a slope, one stone comes down and stops short. Beat 2: the rest of them does not stop. Beat 3: quiet.
// Use it for "too much of it", "the limit gives way", "time covers it up". Make it yours: what falls, onto what, from where, and what
// it does there. Suitcases onto a belt, letters into a hallway, apples off a cart. Nothing here is a keyframe: kit.tumble computes the
// fall once and update() only reads it out, so every beat can be opened directly and stepped backward.
// options: count (how many come down in beat 2)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, N = clamp(o.count ?? 190, 1, 260) + 1;
  const S = kit.stage({ fov: 32, near: .3, far: 900, fog: .0016, haze: 'sky', sun: [112, 30], palette: { base: 'gold', key: '#ffe6c2', keyI: 4, fill: '#8fb0dc', fillI: .85, bounce: .9, ground: '#5e5144', sky: ['#2f6db4', '#8fb7de', '#e9e2d2'], fog: '#b9c8d8', post: { exposure: 1.12, contrast: 1.18, vignette: .22 } } });
  kit.sky(S, { real: true, cirrus: .5 }); kit.shadows(S, { center: [2, 0, 0], radius: 30, size: 4096, sun: .03 }); kit.ao(S, { radius: 1.4 }); kit.dof(S, { aperture: 1 });

  // the ground and the slope: two planes for the eye, and the same two for the stones
  const TILT = .56, FOOT = -9, slab = (w, h, material, at, rx, rz) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), material); m.rotation.set(rx, 0, 0); const g = new THREE.Group(); g.add(m); g.rotation.z = rz; g.position.set(...at); S.world.add(g); return m; };
  kit.ground(S, 'soil', { size: 7, tint: '#8a7a68', mix: .25, relief: 1.3, wet: .4, pool: 9, seed: 4 });   // puddles after the rain: an open ground needs something that happens on it
  slab(260, 700, kit.surface(S, 'rock', { size: 16, relief: 1.4 }), [FOOT - Math.cos(TILT) * 129, Math.sin(TILT) * 129, 0], -Math.PI / 2, -TILT);
  const HOUSE = 6.4, home = kit.model(S, 'house', { height: HOUSE, at: [6, 0, 0], rotY: -.35 }), wall = home.box;
  kit.scatter(S, { heightAt: x => x < FOOT ? (FOOT - x) * Math.tan(TILT) : 0 }, { count: 70, area: [-120, 60, -190, -34], shape: 'pine', size: [5, 11, 5], seed: 4 });

  // the first stone is number 0; the others follow four seconds later. Two clocks, one for each beat
  const LATER = 4.4, heap = kit.tumble(S, 'boulder', { count: N, height: 1.75, vary: .34, seconds: 14, friction: .52, bounce: .16, seed: 5,
    solids: [{ plane: [Math.sin(TILT), Math.cos(TILT), 0, Math.sin(TILT) * FOOT] }, { box: [[6, wall.y * .36, 0], [wall.x * .46, wall.y * .36, wall.z * .46]], rotY: -.35 }],
    start: (i, rnd) => { const k = i - 1, d = i ? 23 + Math.floor(k / 10) * 2.3 + rnd(-.4, .4) : 13, z = i ? (k % 5) * 2.3 - 6.6 + rnd(-.4, .4) : 3.2, up = i && k % 10 > 4 ? 3.6 : 1.3;   // two layers, five abreast, all set loose at once
      return { at: [FOOT - Math.cos(TILT) * d, Math.sin(TILT) * d + up, z], v: [i ? 8 : 1.5, i ? -5 : -1, 0], when: i ? LATER : 0, s: 1 }; } });

  const box = new THREE.Box3().setFromObject(home), all = box.clone().union(heap.box()); all.min.x = Math.max(all.min.x, -8); all.max.x = Math.min(all.max.x, 14); let wide = false;
  kit.hero(S, () => wide ? all : box);
  const rig = kit.shots(S, [
    { pos: [15, 2.1, 28], look: [1, 4.4, 0], aperture: .35 },
    { pos: [18, 7.4, 29], look: [.9, 3, 0], ease: 'glide', aperture: .3 },
    { pos: [21, 15, 24], look: [.6, 1.6, -1], fov: 32, ease: 'glide', start: .1, hold: .2, aperture: .25 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues(), sec = i => spec.beats[i]?.seconds ?? 6;

  return {
    enter() { cues.reset(); },
    update(s) {
      // seconds of the fall: beat 1 shows the first stone, beat 2 everything else, slower at the very end so that the last ones settle
      const t = s.beat < 1 ? Math.min(LATER, (s.p[0] ?? 0) * sec(0)) : LATER + (s.p[1] ?? 0) * (heap.seconds - LATER); wide = s.beat > 0; heap.at(t);
      rig.pose(s); captions.update(s);
      const n = heap.landed(t), quake = clamp((n - 4) / 30) * (1 - smooth((t - 9) / 2)); if (quake > 0) { S.camera.position.y += Math.sin(t * 41) * .025 * quake; S.camera.position.x += Math.sin(t * 33 + 1) * .02 * quake; }
      cues.update(s, [[n >= 1, 'thud', { gain: .6, pitch: 1.1 }], ...[3, 8, 16, 28, 45, 70, 100].map((k, i) => [n >= k, 'thud', { gain: .8 - i * .05, pitch: .8 + (i % 3) * .12 }])]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
