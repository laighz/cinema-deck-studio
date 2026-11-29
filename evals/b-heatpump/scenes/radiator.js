// Scene "radiator": a living-room wall with a tall window and a column radiator under it.
// Beat 1 (turn): the light changes from cold dawn to warm morning. Beat 2: the radiator grows sideways, fin by fin.
// Beat 3 (callback): the same amber zigzag as on the back of the fridge lights up across the radiator.
// Beat 4 (act): close on the radiator valve, holding.
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const S = kit.stage({ palette: 'hall', fov: 40, fog: .012, sun: [-30, 26], key: [-30, 26] });
  kit.room(S, { pool: [.2, -1.2], wall: -4, floor: 'wood', window: [2, 3, .75], wallTint: '#c8b9a2' });
  kit.dust(S, { count: 650, area: [-4, 4, .2, 3.4, -4, 2] });
  kit.shadows(S, { center: [0, .8, -3], radius: 5, soft: 2 });
  kit.dof(S, { aperture: 1 });
  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };

  // The window: bright sky behind old sash bars, a deep sill.
  const sky = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float day;
    void main(){ vec3 dawn=mix(vec3(.25,.33,.5),vec3(.55,.62,.78),suv.y), morn=mix(vec3(1.,.86,.62),vec3(.72,.84,.98),suv.y); o=vec4(mix(dawn,morn,day)*(1.3+day*1.4),1.); }`, { day: { value: 0 } });
  add(new THREE.PlaneGeometry(1.6, 1.8), sky, [0, 2.15, -3.99]);
  const frameM = kit.material(S, { tint: '#efe9df', kind: 'plaster' });
  [[0, 3.08, 1.8, .1], [0, 1.22, 1.8, .1], [0, 2.15, 1.7, .05]].forEach(([x, y, w, h]) => add(kit.roundedBox(w, h, .1, .015), frameM, [x, y, -3.95]));
  [[-.85, 2.15, .1, 1.95], [.85, 2.15, .1, 1.95], [0, 2.15, .05, 1.8]].forEach(([x, y, w, h]) => add(kit.roundedBox(w, h, .1, .015), frameM, [x, y, -3.95]));
  add(kit.roundedBox(2.0, .06, .32, .02), kit.material(S, { tint: '#8d877e', kind: 'stone' }), [0, 1.16, -3.86]);

  // Furniture so the frame is a room: an armchair, a rug.
  const fabric = kit.material(S, { tint: '#6d4f40', kind: 'matte' });
  const chair = new THREE.Group(); chair.position.set(2.6, 0, -2.2); chair.rotation.y = -.7; S.world.add(chair);
  add(kit.roundedBox(1.0, .42, .9, .12), fabric, [0, .3, 0], chair); add(kit.roundedBox(1.0, .8, .22, .1), fabric, [0, .75, -.38], chair);
  add(kit.roundedBox(.2, .58, .9, .08), fabric, [-.5, .45, 0], chair); add(kit.roundedBox(.2, .58, .9, .08), fabric, [.5, .45, 0], chair);
  add(kit.roundedBox(3.4, .015, 2.2, .01), kit.material(S, { tint: '#7a5a48', kind: 'matte' }), [.6, .008, -1.6]);

  // The radiator: enamel fins on two pipes, a thermostatic valve on the right.
  const MAXF = 20, pitch = .105, z = -3.74;
  const fins = Array.from({ length: MAXF }, (_, i) => [(i - (MAXF - 1) / 2) * pitch, .14, z]);
  const rad = kit.field(S, { layout: fins, shape: 'box', size: [.085, .74, .2], tint: '#eeeae3' });
  const chrome = kit.material(S, { tint: '#d0d3d6', kind: 'metal' });
  const pipeTop = add(new THREE.CylinderGeometry(.025, .025, 1, 16).rotateZ(Math.PI / 2), chrome, [0, .8, z]);
  const pipeLow = add(new THREE.CylinderGeometry(.025, .025, 1, 16).rotateZ(Math.PI / 2), chrome, [0, .2, z]);
  const valve = new THREE.Group(); S.world.add(valve);
  add(new THREE.CylinderGeometry(.045, .045, .14, 24), chrome, [0, .2, 0], valve);
  const headM = kit.material(S, { tint: '#f2efe9', kind: 'plaster', glow: 0 });
  add(new THREE.CylinderGeometry(.075, .075, .17, 32).rotateZ(Math.PI / 2), headM, [.12, .26, 0], valve);
  add(new THREE.CylinderGeometry(.02, .02, .2, 12), chrome, [0, .07, 0], valve);

  // Callback: the fridge's zigzag, same rhythm and amber, across the radiator front.
  const zig = []; for (let i = 0; i < 10; i++) { const y = .22 + .62 * i / 9, a = i % 2 ? .95 : -.95; zig.push([a, y, z + .125], [-a, y, z + .125]); }
  const zc = new THREE.CatmullRomCurve3(zig.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .12);
  const glow = kit.line(S, zc.getPoints(150).map(v => v.toArray()), { tint: '#ff9a4a', width: .013 });

  const rig = kit.shots(S, [
    { pos: [2.9, 1.55, 3.6], look: [-1.25, 1.35, -3.8], fov: 40, aperture: .2 },
    { pos: [2.5, 1.35, 4.6], look: [-1.1, 1.0, -3.8], fov: 42, ease: 'glide', aperture: .2 },
    { pos: [-1.7, .72, -1.55], look: [.75, .62, -3.75], fov: 40, via: [[0, 1.0, .9]], ease: 'glide', focus: 2.9, aperture: .55 },
    { pos: [2.3, .48, -2.5], look: [.75, .62, -3.75], fov: 38, via: [[.6, .8, -1.2]], ease: 'glide', focus: 1.65, aperture: .85, hold: .3 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  const dayKey = S.shared.keyC.value.clone(), dawnKey = new THREE.Color('#7f98c4').multiplyScalar(1.5);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const day = kit.smooth(((state.p[0] ?? 0) - .05) / .8), grow = kit.smooth(((state.p[1] ?? 0) - .1) / .7);
      const back = kit.smooth(((state.p[2] ?? 0) - .25) / .6), act = kit.smooth(((state.p[3] ?? 0) - .1) / .6);
      S.shared.keyC.value.copy(dawnKey).lerp(dayKey, day);
      sky.uniforms.day.value = day;
      kit.tick(S, state, .3 + .7 * Math.max(back, act));
      const count = 8 + (MAXF - 8) * grow, half = count / 2;
      rad.apply(i => { const d = Math.abs(i - (MAXF - 1) / 2) + .5, k = kit.clamp(half - d + 1);
        return { s: k > .02 ? 1 : 0, h: Math.max(.001, k), tint: '#c4beb4', glow: .12 * back + .06 * act }; });
      const w = count * pitch; pipeTop.scale.x = w + .1; pipeLow.scale.x = w + .1;
      valve.position.set(w / 2 + .12, 0, z);
      glow.set(back);
      headM.uniforms.glow.value = .35 * act;
      cue.update(state, [[day > .5, 'shimmer', { gain: .25 }], [grow > .2, 'thud', { gain: .35 }], [back > .3, 'shimmer', { gain: .45 }], [act > .4, 'bell', { gain: .35 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .1 + .3 * back); ctx.audio.param('tension', .05 + .15 * act); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
