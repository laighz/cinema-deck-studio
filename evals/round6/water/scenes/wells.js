// Household wells on farm land, one hand pump each. 1 unit = 1 m. Beat 1 one pump close with its drip, beat 2 the camera
// climbs and there are a hundred, beat 3 the share over the limit turns orange. options: share (0..1)
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, share = o.share ?? .22;
  const S = kit.stage({ fov: 36, near: .1, far: 2600, fog: .0012, fogFall: .02, haze: 'sky', sun: [-60, 36],
    palette: { base: 'gold', key: '#ffedd2', keyI: 3.6, fill: '#9fbbe4', fillI: 1, bounce: .8, fog: '#c8d2dd', post: { exposure: 1.15, contrast: 1.16, vignette: .2, saturation: 1.05 } } });
  kit.sky(S, { cirrus: .6 }); kit.clouds(S, { height: 260, coverage: .42 });
  // a windbreak of trees far behind the field
  kit.models(S, 'tree', Array.from({ length: 40 }, (_, i) => [-190 + i * 9.7 + (i * 37 % 11), 0, -150 - (i * 53 % 29)]), { height: 11, vary: .35 });
  const soil = kit.surface(S, 'soil', { size: 4.5, rough: .9, tint: '#4a3222', mix: .55 }); const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), soil);
  ground.rotation.x = -Math.PI / 2; ground.userData.noCast = true; S.world.add(ground);
  const N = 100, COLS = 10, DX = 3.4, DZ = 3.6, HERO = 6;
  const at = i => [(i % COLS - 4.5) * DX, 0, -Math.floor(i / COLS) * DZ];
  const others = Array.from({ length: N }, (_, i) => i).filter(i => i !== HERO);
  // the flagged ones: a fixed shuffle of the other pumps, spread over the whole field
  let seed = 31; const order = others.slice(); for (let i = order.length - 1; i > 0; i--) { seed = (seed * 16807) % 2147483647; const j = seed % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  const flagged = new Set(order.slice(0, Math.round(share * N)));
  const hero = kit.model(S, 'pump', { height: 1.5, at: at(HERO), rotY: .45 });
  const field = kit.models(S, 'pump', others.map(i => [...at(i), .45, 1]), { height: 1.5, vary: .06, far: 1000 });
  // a dark patch of wet earth under every pump; under a flagged one it turns into an orange ring
  const disc = (color, r, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .5, r, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.y = y; S.world.add(m); m.userData.noCast = true; return m; };
  const rings = [...flagged].map(i => { const m = disc(new THREE.Color('#ff7a18').multiplyScalar(1.6), 1.45, .03); const p = at(i); m.position.set(p[0], .03, p[2]); return m; });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(.028, 16, 12), kit.material(S, { kind: 'glass', tint: '#cfeaff' }));   // kit-made: a drop of water
  S.world.add(drop); drop.userData.noCast = true;
  kit.shadows(S, { center: [0, 0, -14], radius: 30, size: 4096, sun: .02 });
  kit.dof(S, { aperture: 1 });
  const h = at(HERO);
  const rig = kit.shots(S, [
    { pos: [h[0] - 1.5, 1.45, h[2] + 4.2], look: [h[0] - .9, .95, h[2]], fov: 34, aperture: .55 },
    { pos: [0, 21, 24], look: [-4.5, 0, -11], fov: 40, ease: 'glide', aperture: .04 },
    { pos: [-10, 60, -14.5], look: [-10, 0, -16.6], fov: 40, ease: 'glide', aperture: .02 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  let now = 0; const one = new THREE.Box3(), all = new THREE.Box3(new THREE.Vector3(-16, 0, -33), new THREE.Vector3(16, 1.5, 1));
  kit.hero(S, () => now === 0 ? one.setFromObject(hero) : all);
  return {
    enter() { cues.reset(); },
    update(s) {
      now = s.beat; const p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; rig.pose(s);
      const k = s.beat >= 2 ? kit.smooth(kit.clamp((p2 - .15) / .5)) : 0;
      field.apply(j => { const i = others[j], on = flagged.has(i) && k > (order.indexOf(i) / 30); return on ? { tint: '#ff6a10', glow: .25 } : { tint: null, glow: 0 }; });
      rings.forEach((m, j) => { m.material.opacity = kit.smooth(kit.clamp(k * 30 - j)) * .95; m.visible = k > 0; });
      const f = (S.shared.seconds.value * .7) % 1; drop.visible = s.beat === 0; drop.position.set(h[0] + .2, 1.0 - f * f * .95, h[2] + .28);
      if (soil.uniforms.liftK) soil.uniforms.liftK.value = (1 - .35 * kit.smooth(kit.clamp(p1 * 2))) * (1 - .55 * k);
      captions.update(s);
      cues.update(s, [[(s.p[0] ?? 0) > .2, 'drip', { gain: .8 }], [p1 > .2, 'gust', { gain: .4 }], [s.beat >= 2 && p2 > .25, 'ping', { gain: .5, pitch: .8 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
