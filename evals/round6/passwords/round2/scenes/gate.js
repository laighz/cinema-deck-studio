// The equipment shed at night: two doors, two hasps, two padlocks. 1 unit = 10 cm.
// Beat 1: the key turns and the first lock springs open. Beat 2: the doors are pulled and the second lock holds.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit;
  const S = kit.stage({ fov: 30, near: .2, far: 200, fog: .0006, sun: [48, 36], window: false,
    palette: { base: 'hall', key: '#cfe0ff', keyI: .7, fill: '#4a659c', fillI: .5, bounce: .5, ink: '#f4ead8', muted: '#cdbfa6', post: { exposure: .96, contrast: 1.14, vignette: .36 } } });
  const L = kit.lamps(S, [{ at: [9, 13, 7], to: [1, 3, 0], color: '#ffd29a', power: 1.3, reach: 11, angle: 30, size: .4 }, { at: [-12, 15, 12], to: [-2, 2, 0], color: '#cfe0ff', power: 0, reach: 17, angle: 42, size: .6 }], { air: .012 });
  kit.shadows(S, { center: [0, 4, 0], radius: 14, size: 4096, sun: .03 });
  kit.ao(S, { radius: .5 });
  kit.dust(S, { count: 260, area: [-8, 10, 0, 10, .4, 6] });
  kit.dof(S, { aperture: .35 });
  const paint = kit.surface(S, 'floor', { size: 6, rough: .42, tint: '#1f5a42', mix: .8, turn: Math.PI / 2, coat: .25 });
  const steel = kit.material(S, { kind: 'metal', tint: '#8f959c' }), dark = kit.material(S, { kind: 'metal', tint: '#2a2c2e' });
  const add = (parent, geo, mat, at, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); if (rot) m.rotation.set(...rot); parent.add(m); return m; };
  const doors = [-1, 1].map(side => { const g = new THREE.Group(); g.position.set(side * 14, 0, 0); S.world.add(g);
    add(g, new THREE.BoxGeometry(13.94, 22, .5), paint, [-side * 7, 7, -.3]);   // kit-made: a door leaf
    for (const y of [.3, 11.8]) add(g, new THREE.BoxGeometry(13.6, .5, .12), dark, [-side * 7, y, 0]);   // kit-made: the steel straps of the door
    return g; });
  const ground = add(S.world, new THREE.PlaneGeometry(90, 50), kit.surface(S, 'concrete', { size: 8, rough: .5, tint: '#4b4a48', mix: .5 }), [0, -3.2, 20], [-Math.PI / 2, 0, 0]);
  add(S.world, new THREE.BoxGeometry(30, 1.1, .9), dark, [0, 18.4, -.2]);   // kit-made: the lintel over the doors
  const ball = kit.model(S, 'ball', { height: 2.3, at: [-6.8, -3.2, 3.2], lift: 1.2 });
  const HASP = [{ y: 6.6 }, { y: 3.1 }], staples = HASP.map(({ y }) => {
    add(S.world, new THREE.BoxGeometry(3.2, .55, .12), steel, [-.55, y, .06]);   // kit-made: the hasp
    for (const x of [-1.8, -.9]) add(S.world, new THREE.SphereGeometry(.11, 10, 8), dark, [x, y, .14]);   // kit-made: screws
    return add(S.world, new THREE.TorusGeometry(.36, .09, 10, 24), steel, [.75, y, .4], [0, Math.PI / 2, 0]);   // kit-made: the staple the lock hangs in
  });
  const LH = 2.5, lock = y => kit.model(S, 'lock', { height: LH, at: [.75, y - LH * .93, .5], rotY: Math.PI + .12, split: true, lift: 1.1 });
  const locks = HASP.map(h => lock(h.y)), shackle = locks[0].part('^Object_6$'), rest = shackle.position.clone();
  const key = kit.model(S, 'key', { height: 1.7, at: [.75, 4.95, 2], lift: 1.5 });
  const tag = kit.print(S, { size: [3.6, 1.8], px: 700, at: [3.9, 2.0, .2], grain: 3, bend: .03 }, (g, w, h, font) => { g.fillStyle = '#1b1a17'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('displayBold', 78); g.fillText('CODE ON', w / 2, h * .32, w - 60); g.fillText('YOUR PHONE', w / 2, h * .68, w - 60); });
  const box = new THREE.Box3(), B = (a, b) => box.set(new THREE.Vector3(...a), new THREE.Vector3(...b));
  let at = 0; kit.hero(S, () => at ? B([-.4, .7, 0], [5, 7.2, .9]) : B([-.3, 4.2, 0], [1.8, 7.2, .9]));
  const rig = kit.shots(S, [
    { pos: [-2.4, 6.2, 10.5], look: [-1, 6.1, 0], aperture: .6 },
    { pos: [-10.5, 6.4, 23], look: [-2.8, 3.3, 0], fov: 33, ease: 'glide', start: 0, hold: .45, aperture: .2 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      const p1 = s.p[0] ?? 0, p2 = s.p[1] ?? 0; at = s.beat > 0 ? 1 : 0;
      const come = smooth(clamp((p1 - .08) / .22)), turn = smooth(clamp((p1 - .34) / .14)), open = clamp((p1 - .5) / .1), swing = Math.sin(clamp((p1 - .5) / .45) * Math.PI * 4) * (1 - clamp((p1 - .5) / .45));
      const pull = clamp((p2 - .25) / .5), jerk = Math.abs(Math.sin(pull * Math.PI * 3)) * (1 - pull * .6) * (pull > 0 && pull < 1 ? 1 : 0);
      shackle.position.set(rest.x, rest.y + .1 * smooth(open), rest.z);
      locks[0].rotation.z = .34 * smooth(open) + swing * .12; locks[0].position.y = 6.6 - LH * .93 - .35 * smooth(open);
      locks[0].position.x = .5 - .42 * smooth(open); locks[1].rotation.z = jerk * .2; locks[1].position.z = .5 + jerk * .25;
      doors[0].rotation.y = -jerk * .03; doors[1].rotation.y = jerk * .03;
      key.visible = s.beat === 0 && p1 > .05; key.position.set(.5 - .42 * smooth(open), 4.95 - .3 * smooth(open), lerp(3.4, .72, come)); key.rotation.set(Math.PI / 2, turn * Math.PI / 2, 0);
      const flood = smooth(clamp((p2 - .55) / .06)); L.set(0, { power: at ? lerp(.12, 2.6, flood) : 2.3 }); L.set(1, { power: at ? flood * 1.6 : 0 });
      rig.pose(s); captions.update(s);
      cues.update(s, [[p1 > .34, 'click', { gain: .9 }], [p1 > .52, 'snap', { gain: 1 }], [p2 > .3, 'thud', { gain: 1 }], [p2 > .46, 'thud', { gain: .7, pitch: 1.1 }], [p2 > .56, 'switch', { gain: 1 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
