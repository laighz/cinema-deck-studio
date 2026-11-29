// Scene "north": a snowy valley at night. Beat 1: one house close up, its windows warm, a small outdoor unit humming
// beside it in the snow. Beat 2: the camera pulls back on a log scale to an aerial view while houses across the valley
// light up, until the lit share matches the option `share`.
// options: share (0..1, share of houses lit at the end)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const share = Number.isFinite(o.share) ? o.share : .6;
  const S = kit.stage({ palette: 'night', fov: 40, near: .3, far: 2600, fog: .0012, fogFall: .01, sun: [205, 14], key: [205, 24] });   // low moon behind the houses
  kit.sky(S, { cirrus: .3 });
  const land = kit.terrain(S, { valley: 150, height: 120, seed: 5, fieldSize: 9, share: 0, rise: 0,
    grass: '#cfd8e2', rock: '#727780', fieldA: '#dde4ec', fieldB: '#d2dae3' });
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2);
  kit.scatter(S, land, { count: 2400, area: [-420, 420, -420, 320], tint: '#1c2a24', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .7 && r < 2.1 && h > 1.5 && h < 60 && clump(x, z) > .1; } });
  kit.shadows(S, { center: [10, 2, 40], radius: 16, soft: 2 });
  kit.dof(S, { aperture: 1 });
  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };

  // Houses across the valley floor: walls (glow when the heat pump is on) and snowy roofs, as two instanced fields.
  kit.SHAPES.roof = () => new THREE.CylinderGeometry(.62, .62, 1.04, 3).rotateX(-Math.PI / 2).translate(0, .6 + .31, 0);
  let seed = 7; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const spots = [];
  for (let t = 0; t < 5000 && spots.length < 320; t++) {
    const x = (rnd() - .5) * 300, z = (rnd() - .5) * 260 - 10, h = land.heightAt(x, z);
    if (Math.hypot(x, z * 1.25) / 150 > .9 || h > 6) continue;
    if (Math.hypot(x - 10, z - 40) < 34) continue;   // room around the hero house
    if (spots.some(([a, , c]) => Math.hypot(a - x, c - z) < 9)) continue;
    spots.push([x, h - .2, z]);
  }
  const rank = spots.map((_, i) => ({ i, r: rnd() })).sort((a, b) => a.r - b.r).reduce((m, { i }, k) => (m[i] = k / spots.length, m), []);
  const near = spots.map(([x, , z]) => Math.hypot(x - 10, z - 40) / 200);   // light up from the hero house outward
  const walls = kit.field(S, { layout: spots, shape: 'box', size: [5, 4.2, 7], tint: '#3a342e' });
  kit.field(S, { layout: spots, shape: 'roof', size: [5, 4.2, 7], tint: '#e8edf2' });

  // The hero house: walls, a snowy roof, four warm windows, and the outdoor unit with its fan.
  const H0 = [10, land.heightAt(10, 40) - .1, 40];
  const hero = new THREE.Group(); hero.position.set(...H0); hero.rotation.y = .5; S.world.add(hero);
  add(kit.roundedBox(6, 3.6, 8, .08).translate(0, 1.8, 0), kit.material(S, { tint: '#5a4a3c', kind: 'matte' }), [0, 0, 0], hero);
  add(new THREE.CylinderGeometry(3.75, 3.75, 8.4, 3).rotateX(-Math.PI / 2).translate(0, 3.6 + 1.87, 0), kit.material(S, { tint: '#eef2f6', kind: 'plaster' }), [0, 0, 0], hero);
  const win = kit.material(S, { tint: '#ffb25e', glow: 0 });
  [-2.4, 0, 2.4].forEach(z => { const w = add(new THREE.PlaneGeometry(1.1, 1.3), win, [3.01, 1.9, z], hero); w.rotation.y = Math.PI / 2; });
  add(new THREE.PlaneGeometry(1.3, 1.3), win, [0, 2.2, 4.01], hero);
  const unit = add(kit.roundedBox(1.4, 1, .55, .05).translate(0, .5, 0), kit.material(S, { tint: '#aab2ba', kind: 'metal' }), [4.2, 0, 2], hero);
  const fan = add(new THREE.TorusGeometry(.32, .03, 8, 32), kit.material(S, { tint: '#22262b', kind: 'metal' }), [4.2 + .29, .5, 2], hero); fan.rotation.y = Math.PI / 2;
  const breath = kit.dust(S, { count: 300, area: [H0[0] - 8, H0[0] + 12, H0[1] + .2, H0[1] + 6, H0[2] - 8, H0[2] + 10], tint: '#e8f0ff' });

  const rig = kit.shots(S, [
    { pos: [H0[0] + 17, H0[1] + 2.4, H0[2] + 15], look: [H0[0] - 3, H0[1] + 3.6, H0[2] - 2], fov: 38, focus: 21, aperture: .45 },
    { pos: [H0[0] - 70, H0[1] + 135, H0[2] + 210], look: [H0[0] - 10, H0[1], H0[2] - 85], fov: 42, log: true, ease: 'glide', aperture: 0 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const warm = kit.smooth(((state.p[0] ?? 0) - .1) / .6), spread = kit.smooth(((state.p[1] ?? 0) - .1) / .75);
      kit.tick(S, state, .4 + .6 * Math.max(warm, spread));
      win.uniforms.glow.value = 1.8 * warm;
      walls.apply(i => {
        const lit = rank[i] < share && spread * 1.25 > near[i] + rank[i] * .4;
        return lit ? { tint: '#ffad5a', glow: 1.3 } : { tint: '#3a342e', glow: 0 };
      });
      unit.rotation.y = Math.sin(state.t * 30) * .002 * warm;   // the unit hums
      breath.material.uniforms.tint.value.set('#e8f0ff').multiplyScalar(.3 + .5 * warm);
      cue.update(state, [[warm > .3, 'shimmer', { gain: .3 }], [spread > .15, 'rise', { gain: .35 }], [spread > .8, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .35 + .3 * spread); ctx.audio.param('hum', .1 + .25 * warm); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
