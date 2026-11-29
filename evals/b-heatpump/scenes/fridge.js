// Scene "fridge": one white fridge pulled out from the wall in an evening kitchen.
// Beat 1: the fridge from the front, cold light at the door seam. Beat 2: the camera circles to the back,
// where the zigzag condenser coil lights up amber from the bottom: the heat taken out of the food.
// The same zigzag, in the same amber, returns on the radiator in the last scene (callback).
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const S = kit.stage({ palette: 'hall', fov: 38, fog: .016, sun: [-58, 20], key: [-58, 20] });   // low evening sun from the left, through the window
  kit.room(S, { pool: [-.2, 1.4], wall: -4.6, floor: 'wood', window: [3, 3, 1.25], wallTint: '#b9ab96' });
  kit.dust(S, { count: 650, area: [-4, 4, .2, 3.6, -4, 3] });
  kit.shadows(S, { center: [0, 1.2, -.6], radius: 6, soft: 2 });
  kit.dof(S, { aperture: 1 });
  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };

  // Kitchen around it: a counter run along the wall with a stone top, so the frame is a room, not a stage.
  const wood = kit.material(S, { tint: '#5b4433', kind: 'matte' }), stone = kit.material(S, { tint: '#8d877e', kind: 'stone' });
  add(kit.roundedBox(4.2, .9, .66, .03), wood, [-3.9, .45, -4.2]);
  add(kit.roundedBox(4.3, .06, .72, .02), stone, [-3.9, .93, -4.18]);
  add(kit.roundedBox(2.6, .9, .66, .03), wood, [3.4, .45, -4.2]);
  add(kit.roundedBox(2.7, .06, .72, .02), stone, [3.4, .93, -4.18]);

  // The fridge: enamel body, a freezer seam, a metal handle. Pulled out and turned, so we can walk round it.
  const fridge = new THREE.Group(); fridge.position.set(0, 0, -.6); fridge.rotation.y = 1.5; S.world.add(fridge);
  const enamel = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base;
    void main(){ vec3 n=normalize(wn); gloss=.55; vec3 v=normalize(camPos-wp); float fr=.04+.5*pow(1.-max(dot(n,v),0.),5.);
      vec3 c=shade(base*(.97+.03*noise(wp.xy*30.)),n,wp,0.); c=mix(c,envC(reflect(-v,n))*.55,fr*.35); o=vec4(c,1.); }`, { base: { value: new THREE.Color('#e9e5dc') } });
  const W = 1.25, H = 3.1, D = 1.15;
  add(kit.roundedBox(W, H, D, .09), enamel, [0, H / 2 + .06, 0], fridge);
  const seam = kit.material(S, { tint: '#9fcbff', glow: 1.4 });   // cold light leaking from the door gaps
  const seamH = add(new THREE.BoxGeometry(W + .004, .018, .02), seam, [0, 2.15, D / 2 - .005], fridge);
  const seamV = add(new THREE.BoxGeometry(.018, H - .2, .02), seam, [W / 2 - .002, H / 2 + .06, D / 2 - .02], fridge);
  const metal = kit.material(S, { tint: '#c9ccd0', kind: 'metal' });
  add(new THREE.CylinderGeometry(.028, .028, .9, 16), metal, [-W / 2 + .12, 1.45, D / 2 + .07], fridge);
  add(new THREE.CylinderGeometry(.028, .028, .5, 16), metal, [-W / 2 + .12, 2.55, D / 2 + .07], fridge);
  add(kit.roundedBox(W * .96, .08, D * .9, .03), kit.material(S, { tint: '#1c1d1f' }), [0, .04, 0], fridge);   // dark plinth under the door

  // The condenser coil on the back: a dark zigzag tube on vertical wires, and the same zigzag as a glowing line.
  const zig = [], runs = 12, y0 = .45, y1 = 2.85, half = W * .38, zb = -D / 2 - .07;
  for (let i = 0; i < runs; i++) { const y = y0 + (y1 - y0) * i / (runs - 1), a = i % 2 ? half : -half; zig.push([a, y, zb], [-a, y, zb]); }
  const toWorld = p => new THREE.Vector3(...p).applyEuler(fridge.rotation).add(fridge.position).toArray();
  const pts = zig.map(toWorld);
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .12);
  add(new THREE.TubeGeometry(curve, 480, .022, 8, false), kit.material(S, { tint: '#2a2826', kind: 'metal' }), [0, 0, 0]);
  for (let i = 0; i < 9; i++) {   // vertical wires
    const x = -half + 2 * half * i / 8; const w = add(new THREE.CylinderGeometry(.006, .006, y1 - y0 + .1, 6), kit.material(S, { tint: '#3a3632', kind: 'metal' }), [x, (y0 + y1) / 2, zb - .03], fridge);
    w.userData.wire = true;
  }
  const glowLine = kit.line(S, curve.getPoints(150).map(v => v.toArray()), { tint: '#ff9a4a', width: .026 });

  const rig = kit.shots(S, [
    { pos: [4.8, 1.5, 4.6], look: [-1.8, 1.75, -1.6], fov: 38, aperture: .2 },
    { pos: [-4.1, 1.2, 2.6], look: [-1.0, 1.65, -1.6], fov: 40, via: [[-1.0, 1.5, 5.6]], ease: 'glide', focus: 5.1, aperture: .45 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();
  const frame = kit.card(S, { at: [.25, .1], size: .32 });

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const open = kit.smooth(state.p[0] ?? 0), heat = kit.smooth(((state.p[1] ?? 0) - .35) / .55);
      kit.tick(S, state, .3 + .7 * heat);
      seam.uniforms.glow.value = .6 + .9 * open;
      glowLine.set(heat);
      cue.update(state, [[open > .2, 'thud', { gain: .2 }], [heat > .2, 'shimmer', { gain: .4 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .2 + .25 * open); ctx.audio.param('tension', .05 + .2 * heat); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
