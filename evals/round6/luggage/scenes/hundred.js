// One hundred mishandled bags on a hangar floor, ten by ten. 1 unit = 10 cm.
// options: late (of 100) · lost (of 100)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, LATE = Math.round(o.late), LOST = Math.round(o.lost);
  const S = kit.stage({ fov: 34, near: .5, far: 900, fog: .0004, sun: [-54, 40], window: false,
    palette: { base: 'studio', key: '#fff0d8', keyI: 2.6, fill: '#bdd0ee', fillI: .9, bounce: .9, ground: '#8d8478', post: { exposure: .88, contrast: 1.22, vignette: .28, saturation: 1.3 } } });
  kit.shadows(S, { center: [4, 0, -4], radius: 62, size: 4096, sun: .035 }); kit.ao(S, { radius: 1 }); kit.dof(S, { aperture: 1 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), kit.surface(S, 'concrete', { size: 22, tint: '#33474f', mix: .75, rough: .5, mirror: true })); floor.rotation.x = -Math.PI / 2; S.world.add(floor);
  // the order in which they are picked: lost ones at the front right, where everyone sees them
  const all = Array.from({ length: 100 }, (_, i) => ({ c: i % 10, r: Math.floor(i / 10) }));
  const places = all.map(({ c, r }) => [(c - 4.5) * 7.6, 0, (r - 4.5) * 7.2, -.35 + Math.sin(c * 3.1 + r * 5.7) * .12, 1]);
  // indices: the front row is r = 9
  const lostSet = new Set(Array.from({ length: LOST }, (_, k) => 99 - k));
  const rest = all.map((_, i) => i).filter(i => !lostSet.has(i)), lateOrder = rest.slice(0, LATE), lateRank = new Map(lateOrder.map((i, k) => [i, k / LATE]));
  const bags = kit.models(S, 'greycase', places, { height: 7, vary: .03, far: 0, rough: .5, sat: 1.3 });
  const box = new THREE.Box3(new THREE.Vector3(-37, 0, -35), new THREE.Vector3(38, 9, 36)); let beat = 0;
  const front = new THREE.Box3(new THREE.Vector3(8, 0, 28), new THREE.Vector3(38, 13, 36));
  kit.hero(S, () => beat < 1 ? front : box);
  const rig = kit.shots(S, [
    { pos: [6, 30, 96], look: [4, 14, 24], fov: 34, aperture: .25 },
    { pos: [-20, 96, 110], look: [-11, 9, -12], fov: 36, ease: 'glide', aperture: .08 },
    { pos: [-8, 104, 104], look: [-14, 9, -14], fov: 36, ease: 'glide', aperture: .08 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues(), tag = kit.label(S, 'lost', { size: 34 }), tag2 = kit.label(S, 'damaged', { size: 34 });
  return {
    enter() { cues.reset(); },
    update(s) {
      const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; beat = s.beat;
      bags.apply(i => {
        const [x, , z, ry] = places[i];
        if (lostSet.has(i)) { const k = smooth(clamp((p0 - .2 - (99 - i) * .08) / .2)); return { tint: k > .02 ? '#8e0400' : '#555f67', at: [x, Math.sin(k * Math.PI) * 3, z + 0], rotY: ry, s: 1 }; }
        if (lateRank.has(i)) { const k = smooth(clamp((p1 - .15 - lateRank.get(i) * .5) / .14)), lift = smooth(clamp((p2 - .1) / .4));
          return { tint: k > .02 ? '#c46a00' : '#555f67', at: [x, Math.sin(k * Math.PI) * 2.4 + lift * 0, z], rotY: ry + Math.sin(clamp(p2 * 1.4) * Math.PI) * .0, h: 1 + lift * .5, s: 1 }; }
        return { tint: '#555f67', at: [x, 0, z], rotY: ry, s: 1 - .28 * smooth(clamp(p2 * 2)) };
      });
      rig.pose(s); captions.update(s);
      tag.place([25, 11, 33], 0);
      tag2.place([20, 10, 25], 0);
      cues.update(s, [[p0 > .35, 'thud', { gain: .7 }], [p1 > .2, 'count', { gain: .6 }], [p1 > .55, 'count', { gain: .6, pitch: 1.2 }], [p2 > .15, 'swell', { gain: .5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
