// A house at dusk on its concrete foundation. The house is split: everything above the foundation moves, the foundation stays.
// Beat 1 it stands, window light on. Beat 2 the ground jerks sideways and the house lags: a gap of lit dark opens. Beat 3 the camera goes to the joint.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit;
  const S = kit.stage({ fov: 34, near: .2, far: 900, fog: .0022, haze: 'sky', sun: [78, 8], palette: { base: 'dusk', key: '#ff9a5e', keyI: 3.0, fill: '#5a78c4', fillI: 1.0, bounce: .5, sky: ['#070d24', '#243468', '#e0764a'], fog: '#35355a', post: { exposure: 1.05, contrast: 1.18, vignette: .34 } } });
  kit.sky(S, { real: false, cirrus: .5 }); kit.shadows(S, { center: [3, 0, 0], radius: 24, size: 4096, sun: .03 }); kit.ao(S, { radius: 1.0 }); kit.dof(S, { aperture: 1 });
  kit.outside(S, { room: 26, hills: 1, trees: 160, grass: 14000, blade: .22, sky: false, open: [1, 1] });
  kit.models(S, 'tree', Array.from({ length: 34 }, (_, i) => [-55 + i * 3.4 + ((i * 7) % 5), 0, -20 - ((i * 13) % 11), i, 1]), { height: 9, vary: .5, variants: true });
  const H = 7.6, home = kit.model(S, 'home', { height: H, at: [3.5, 0, 0], rotY: -.72, split: true });
  const found = home.part('Foundation'), upper = [home.part('Roof'), home.part('Siding'), home.part('Misc'), home.part('Glass'), home.part('Cube\\.?070')].filter(Boolean);
  kit.lamps(S, [{ at: [5.6, 2.7, 3.6], color: '#ffc478', power: .9, reach: 1.8, range: 9 }, { at: [1.2, 2.2, 4.2], color: '#ffc478', power: .5, reach: 1.5, range: 7 }]);
  const rest = upper.map(g => g.position.clone());
  const lit = home.part('Glass'); const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.45, .6) }); if (lit) lit.traverse(o => { if (o.isMesh) o.material = lamp; });
  
  const box = new THREE.Box3().setFromObject(home); kit.hero(S, () => box);
  const rig = kit.shots(S, [
    { pos: [13.5, 2.6, 21], look: [-1.0, 4.2, 0], fov: 32, aperture: .2 },
    { pos: [9.5, 1.8, 16], look: [-.2, 3.0, 1], fov: 34, ease: 'glide', start: 0, hold: .4, aperture: .25 },
    { pos: [11.5, 1.2, 11], look: [2.9, 1.3, 1.2], fov: 29, ease: 'glide', start: .05, hold: .25, aperture: .5 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues(), m = new THREE.Vector3();
  return {
    enter() { cues.reset(); },
    update(s) {
      const p1 = s.p[1] ?? 0, shake = smooth(clamp((p1 - .15) / .1)) * (1 - smooth(clamp((p1 - .55) / .2))), shift = smooth(clamp((p1 - .22) / .3)) * 1.7;
      const jerk = shake * Math.sin(p1 * 95) * .3;
      upper.forEach((g, i) => { g.position.copy(rest[i]); m.set(shift + jerk, -.22 * smooth(clamp((p1 - .42) / .12)), shift * .3); const k = home.scale.x || 1; m.applyAxisAngle(new THREE.Vector3(0, 1, 0), -home.rotation.y).divideScalar(k); g.position.add(m); });
      rig.pose(s); if (shake > 0) { S.camera.position.y += Math.sin(s.t * 41) * .04 * shake; S.camera.position.x += Math.sin(s.t * 33) * .05 * shake; }
      captions.update(s);
      cues.update(s, [[p1 > .16, 'rocks', { gain: .7 }], [p1 > .3, 'creak', { gain: .9 }], [p1 > .5, 'thud', { gain: .8 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
