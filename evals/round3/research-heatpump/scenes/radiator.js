// Scene "radiator": a plain room of an old house on a winter morning. Low sun through a window falls in panes on the
// floorboards and the plaster wall; under it an old cast-iron radiator with its copper flow pipe. On the flow pipe is
// the same glass thermometer that stood outside in the frost. Beat 1 (turn): the light warms, the radiator warms.
// Beat 2: the camera moves to the pipe, the red line rises to the mean flow temperature. Beat 3: close on the
// thermometer, the question for the installer.
// options: flow (temperature the red line rises to, °C)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'hall', fov: 38, fog: .012, sun: [-58, 24] });
  kit.room(S, { pool: [.9, -5.0], wall: -6, floor: 'wood', window: [3, 3, 1.15], wallTint: '#c4b8a4' });   // the window panes fall across the radiator and climb the wall
  kit.dust(S, { count: 800, area: [-4, 5, .1, 3.5, -5.8, 1] });
  kit.shadows(S, { center: [1.4, .6, -5.2], radius: 5, soft: 2.4 });
  kit.dof(S, { aperture: 1 });
  kit.ao(S, { radius: .35, strength: .8 });
  const key0 = S.shared.keyC.value.clone();
  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };

  // Old column radiator: 16 sections, a header top and bottom, two feet. Painted off-white.
  const R = [1.3, 0, -5.68], n = 16, step = .17, w = n * step;
  const sections = kit.field(S, { layout: Array.from({ length: n }, (_, i) => [R[0] - w / 2 + step * (i + .5), .2, R[2]]), shape: 'box', size: [.12, .74, .2], tint: '#dcd5c8' });
  const paint = kit.material(S, { tint: '#d7d0c3', kind: 'plaster' });
  add(kit.roundedBox(w + .04, .07, .14, .03), paint, [R[0], .93, R[2]]); add(kit.roundedBox(w + .04, .07, .14, .03), paint, [R[0], .2, R[2]]);
  for (const x of [R[0] - w / 2 + .15, R[0] + w / 2 - .15]) add(kit.roundedBox(.08, .2, .16, .02), paint, [x, .1, R[2]]);
  add(kit.roundedBox(w + .5, .05, .26, .02), kit.material(S, { tint: '#8a6a4e', kind: 'matte' }), [R[0], 1.32, R[2] + .02]);   // a wooden shelf above it
  add(kit.roundedBox(24, .14, .03, .01), kit.material(S, { tint: '#5a4232', kind: 'matte' }), [0, .07, -5.985]);   // skirting board
  // Copper flow pipe: up from the floor right of the radiator, into the top header. Return pipe on the left.
  const copper = kit.material(S, { tint: '#b8744c', kind: 'metal' });
  const pipe = (pts, r = .028) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 64, r, 12, false), copper, [0, 0, 0]);
  const PX = R[0] + w / 2 + .32, PZ = R[2] + .05;
  pipe([[PX, -.05, PZ], [PX, .6, PZ], [PX, .93, PZ], [PX - .05, .93, PZ], [R[0] + w / 2 - .02, .93, R[2]]]);
  pipe([[R[0] - w / 2 - .25, -.05, PZ], [R[0] - w / 2 - .25, .2, PZ], [R[0] - w / 2 + .02, .2, R[2]]]);
  add(new THREE.CylinderGeometry(.045, .045, .06, 20), kit.material(S, { tint: '#c9a45a', kind: 'metal' }), [PX, .02, PZ]);

  // The thermometer from the first scene, half size, strapped to the flow pipe.
  const sc = .5, TPos = [PX, .2, PZ + .055];
  const plate = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base, ink, mark; uniform float y0, sc;
    void main(){ vec3 n=normalize(wn); float ly=(wp.y-y0)/sc; float T=(ly-.2)/.0125-30.; float side=abs(suv.x-.5);
      float f2=abs(fract(T/2.+.5)-.5), f10=abs(fract(T/10.+.5)-.5); float inRange=step(-30.5,T)*step(T,50.5);
      float minor=(1.-smoothstep(.04,.09,f2))*step(.13,side)*step(side,.22), major=(1.-smoothstep(.012,.024,f10))*step(.13,side)*step(side,.33);
      float tick=max(minor,major)*inRange; float zero=(1.-smoothstep(.03,.06,abs(T)/10.))*step(.13,side)*step(side,.36);
      float fib=fbm(wp.xy*vec2(80.,12.))*.08; gloss=.08;
      vec3 c=mix(base*(.95+fib),ink,tick*.85); c=mix(c,mark,zero); o=vec4(shade(c,n,wp,0.),1.); }`,
    { base: { value: new THREE.Color('#ece6d9') }, ink: { value: new THREE.Color('#26221e') }, mark: { value: new THREE.Color('#b8321c') }, y0: { value: TPos[1] }, sc: { value: sc } });
  const meter = new THREE.Group(); meter.position.set(...TPos); meter.scale.setScalar(sc); meter.rotation.y = -.12; S.world.add(meter);
  add(kit.roundedBox(.34, 1.32, .035, .015), plate, [0, .66, 0], meter);
  for (const y of [.28, 1.05]) add(kit.roundedBox(.42, .06, .1, .02), kit.material(S, { tint: '#9a9ea3', kind: 'metal' }), [0, y, -.05], meter);   // straps round the pipe
  const glass = kit.material(S, { tint: '#cfe3ec', kind: 'glass' });
  const red = kit.material(S, { tint: '#c22a14', kind: 'matte', glow: .3 });
  add(new THREE.SphereGeometry(.05, 24, 16), red, [0, .085, .045], meter);
  const liquid = add(new THREE.CylinderGeometry(.015, .015, 1, 16).translate(0, .5, 0), red, [0, .12, .045], meter);
  add(kit.lathe([[.065, .03], [.07, .085], [.06, .14], [.03, .18], [.029, 1.22], [.018, 1.26], [0, 1.265]]), glass, [0, 0, .045], meter);
  const level = T => .2 + (T + 30) * .0125;
  const flow = Number.isFinite(o.flow) ? o.flow : 38.3;

  const rig = kit.shots(S, [
    { pos: [3.7, 1.3, -1.4], look: [-.4, .95, -5.8], fov: 38, aperture: .2 },
    { pos: [3.55, .98, -3.0], look: [1.75, .62, -5.7], fov: 36, via: [[3.8, 1.15, -2.2]], ease: 'glide', focus: 3.1, aperture: .55 },
    { pos: [3.12, .66, -4.75], look: [2.8, .6, -5.64], fov: 34, ease: 'inOut', focus: .84, aperture: 1.0, hold: .3 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      const sun = kit.smooth(p0 * 1.4), rise = kit.smooth(p1 * 1.5 - .2);
      kit.tick(S, state, Math.max(rise, kit.smooth(p2 * 2)));
      S.shared.keyC.value.copy(key0).multiplyScalar(.55 + .45 * sun);   // the turn: the morning sun comes through
      const T = kit.lerp(14, flow, rise);
      liquid.scale.y = Math.max(.001, level(T) - .12);
      const warm = .08 * sun + .22 * rise;
      sections.apply(() => ({ glow: warm }));
      cue.update(state, [[p0 > .3, 'shimmer', { gain: .25 }], [rise > .5, 'tick', { gain: .3 }], [p2 > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .08 + .2 * rise); ctx.audio.param('tension', .05 + .15 * kit.smooth(p2)); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
