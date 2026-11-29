// Scene "night": a dark meadow land under a low moon, one small house with a lit window.
// Beat 1: one warm light beside the house. Beat 2: lights switch on in widening rings until they fill the land to the horizon
// (an illustration of scale, not a count). Beat 3: back at the house, the ten lights around it glow brighter, the rest dim.
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const S = kit.stage({ palette: 'night', fov: 40, near: .2, far: 2600, fog: .0011, fogFall: .01, sun: [205, 9], key: [205, 22] });
  S.shared.keyC.value.set('#8ea6d4').multiplyScalar(.55);   // cold moonlight on the land; the warm colour belongs to the lights
  S.shared.fillC.value.set('#2c3f63');
  kit.sky(S, { cirrus: .25 });
  const land = kit.terrain(S, { size: 2400, segments: 320, valley: 420, height: 130, seed: 5, farms: false, grass: '#2c3b2f', rock: '#3d3d40' });
  kit.scatter(S, land, { count: 2400, area: [-900, 900, -900, 600], tint: '#16241b', size: [5, 11, 5], shape: 'pine', seed: 8,
    where: (x, z, h) => h > 4 && h < 60 && Math.sin(x * .02) * Math.cos(z * .017) > .2 });
  const H0 = land.heightAt(0, 0);
  // A small cottage: plastered walls, a pitched slate roof, one lit window and a door.
  const cottage = new THREE.Group(); cottage.position.set(0, H0 - .15, 0); cottage.rotation.y = -.35; S.world.add(cottage);
  const put = (geo, mat, at, rot = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); m.rotation.y = rot; cottage.add(m); return m; };
  put(kit.roundedBox(4.4, 2.5, 3.2, .06).translate(0, 1.25, 0), kit.material(S, { tint: '#b3a998', kind: 'plaster' }), [0, 0, 0]);
  const roofShape = new THREE.Shape([[-2.05, 0], [2.05, 0], [0, 1.55]].map(([x, y]) => new THREE.Vector2(x, y)));
  const roof = new THREE.ExtrudeGeometry(roofShape, { depth: 4.9, bevelEnabled: false }).translate(0, 0, -2.45);
  put(roof.rotateY(Math.PI / 2), kit.material(S, { tint: '#3b3f47', kind: 'stone' }), [0, 2.45, 0]);
  put(kit.roundedBox(.5, 1.1, .5, .04), kit.material(S, { tint: '#6d5d52', kind: 'stone' }), [1.2, 3.6, -.6]);
  const warm = kit.material(S, { tint: '#ffc77a', glow: 2.2 });
  put(new THREE.PlaneGeometry(.75, .65), warm, [-1.0, 1.35, 1.615]); put(new THREE.PlaneGeometry(.75, .65), warm, [1.1, 1.35, 1.615]);
  put(new THREE.PlaneGeometry(.7, 1.6), kit.material(S, { tint: '#3a2a20' }), [.05, .8, 1.612]);
  kit.shadows(S, { center: [0, H0, 0], radius: 14, soft: 2 });
  kit.dof(S, { aperture: 1, maxBlur: 14 });

  // The lights: ten in a ring around the house, then tens of thousands over the land, switched on by distance.
  const ring = Array.from({ length: 10 }, (_, i) => { const a = -.5 + i * .45, r = 5 + (i % 3) * 1.2; const x = Math.cos(a) * r, z = Math.sin(a) * r * .75 + 1.5;
    return [x, land.heightAt(x, z) + .35, z]; });
  const far = []; let k = 0;
  while (far.length < 26000 && k < 400000) { k++; const a = Math.sin(k * 12.9898) * 43758.5453, b = Math.sin(k * 78.233) * 12345.6789;
    const x = ((a - Math.floor(a)) - .5) * 2000, z = ((b - Math.floor(b)) - .75) * 1700, d = Math.hypot(x, z), h = land.heightAt(x, z);
    if (d > 9 && h < 38) far.push([x, h + .35, z]); }
  const layout = [...ring, ...far], dist = layout.map(([x, , z]) => Math.hypot(x, z));
  const lights = kit.field(S, { layout, shape: 'sphere', size: [.34, .34, .34], tint: '#ffd08f' });
  const rig = kit.shots(S, [
    { pos: [ring[0][0] + 3.6, ring[0][1] + 1.0, ring[0][2] + 8.8], look: [ring[0][0] - 4.2, ring[0][1] + 1.6, ring[0][2] - 4.5], fov: 36, aperture: .6, focus: 9.6 },
    { pos: [-260, 330, 520], look: [40, 0, -260], fov: 44, log: true, ease: 'glide', hold: .25, aperture: 0 },
    { pos: [13, H0 + 7, 17], look: [-1.5, H0 + 2.4, 0], fov: 38, via: [[-60, 90, 160], [25, 20, 40]], ease: 'glide', aperture: .4, focus: 20 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const one = kit.smooth(((state.p[0] ?? 0) - .15) / .4), spread = state.p[1] ?? 0, ours = kit.smooth(state.p[2] ?? 0);
      kit.tick(S, state, Math.max(one * .5, kit.smooth(spread)));
      const R = spread > 0 ? 6 * Math.pow(1500 / 6, kit.EASE.inOut(Math.min(1, spread / .8))) : 0;   // the ring of lit land grows on a log scale
      lights.apply(i => {
        const d = dist[i], on = i === 0 ? one : i < 10 ? kit.smooth((R - d) / 3 + .5) : kit.smooth((R - d) / Math.max(4, d * .25));
        const near = i < 10, s = 1 + d * .015;
        const g = near ? on * (1 + 1.6 * ours) : on * (1 - .7 * ours);
        return { s: on > .01 ? s : 0, glow: (near ? 2.6 : 6.5) * g, tint: near && ours > .01 ? '#ffc778' : '#ffd08f' };
      });
      cue.update(state, [[one > .5, 'shimmer', { gain: .25 }], [spread > .15, 'rise', { gain: .3 }], [spread > .7, 'shimmer', { gain: .3 }], [ours > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .1 + .25 * one); ctx.audio.param('tension', .08 + .35 * kit.smooth(spread) * (1 - ours)); ctx.audio.param('wind', .2); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
