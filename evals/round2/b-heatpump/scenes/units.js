// Scene "units": one cube of electricity, three cubes of heat, in a sunlit hall on a stone plinth.
// Beat 1: the blue cube lands. Beat 2: three amber cubes rise beside it. Beat 3: the camera closes in while two light
// paths arrive from the window side (heat from the outside air) and one from the blue cube (the electricity).
// options: labels [under the blue cube, under the amber cubes]
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'hall', fov: 38, fog: .012, sun: [-48, 30] });
  kit.room(S, { pool: [.4, 2.6], floor: 'wood', wall: -4.5 });
  kit.dust(S, { count: 800, area: [-5, 4, .2, 4.5, -3, 4] });
  kit.shadows(S, { center: [0, 1, .4], radius: 6, soft: 2.4 });
  kit.dof(S, { aperture: 1 });
  const add = (geo, mat, at) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); S.world.add(m); return m; };
  add(kit.roundedBox(5.2, .5, 2.6, .05), kit.material(S, { tint: '#8f877c', kind: 'stone' }), [0, .25, .4]);
  add(kit.roundedBox(5.0, .03, 2.4, .01), kit.material(S, { tint: '#d9d0c2', kind: 'paper' }), [0, .515, .4]);

  // An energy cube: thick glass with light in it, brightest along the edges, like a lit ice block.
  const cube = (tint) => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 tint; uniform float glow, cool;
    void main(){ vec3 n=normalize(wn); vec3 v=normalize(camPos-wp); vec2 e=min(suv,1.-suv); float edge=1.-smoothstep(0.,.22,min(e.x,e.y));
      float fr=.04+.96*pow(1.-abs(dot(n,v)),4.); gloss=.9;
      vec3 c=shade(tint*.22,n,wp,0.)*.8;
      float inner=.55+.45*fbm(suv*5.+wp.y*2.+seconds*.15);
      vec3 col=mix(tint,vec3(.75,.88,1.),cool*smoothstep(.1,.9,suv.y));
      c+=col*glow*(.35*inner+1.4*pow(edge,2.2))*1.15+envC(reflect(-v,n))*fr*.35;
      o=vec4(c,1.); }`, { tint: { value: new THREE.Color(tint) }, glow: { value: 0 }, cool: { value: 0 } });
  const blueM = cube('#6fb0ff'), heatM = [0, 1, 2].map(() => cube('#ff9a48'));
  const size = .78;
  const blue = add(kit.roundedBox(size, size, size, .06), blueM, [-1.75, .53 + size / 2, .5]);
  const heat = heatM.map((m, i) => add(kit.roundedBox(size, size, size, .06), m, [-.35 + i * 1.02, .53 + size / 2, .5]));

  // Paths: one from the blue cube (electricity), two from high on the right where the window light comes in (outside air).
  const top = .53 + size;
  const fromPlug = kit.line(S, [[-1.75, top + .05, .5], [-1.1, top + .7, .5], [-.35, top + .05, .5]], { tint: '#8cc4ff', width: .018 });
  const airA = kit.line(S, [[3.6, 3.6, -3.2], [2.4, 2.6, -1.2], [.67, top + .05, .5]], { tint: '#cfe6ff', width: .018 });
  const airB = kit.line(S, [[4.0, 3.3, -2.4], [2.9, 2.3, -.6], [1.69, top + .05, .5]], { tint: '#cfe6ff', width: .018 });

  const under = [kit.label(S, o.labels?.[0], { size: 28, tint: S.pal.ink }), kit.label(S, o.labels?.[1], { size: 28, tint: S.pal.ink })];
  const rig = kit.shots(S, [
    { pos: [3.2, 2.7, 8.6], look: [-1.5, 1.35, .3], fov: 36, aperture: .2 },
    { pos: [2.6, 2.35, 7.0], look: [-1.1, 1.25, .4], via: [[3.0, 2.5, 7.8]], ease: 'glide', aperture: .3 },
    { pos: [2.3, 1.75, 4.6], look: [-.6, 1.25, .45], via: [[2.6, 2.0, 5.8]], ease: 'glide', aperture: .8, focus: 4.3 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      const drop = kit.smooth((p0 - .08) / .45), lit = kit.smooth((p0 - .35) / .3);
      kit.tick(S, state, Math.max(lit, kit.smooth(p1)));
      blue.position.y = .53 + size / 2 + (1 - drop) * 2.2 * (1 - drop);
      blue.scale.setScalar(.4 + .6 * kit.smooth(p0 * 3));
      blueM.uniforms.glow.value = .2 + .8 * lit;
      const rise = heat.map((_, i) => kit.smooth((p1 - .08 - i * .17) / .3));
      heat.forEach((m, i) => { const k = rise[i]; m.scale.set(1, Math.max(.001, k), 1); m.position.y = .53 + size / 2 * k; heatM[i].uniforms.glow.value = k * (.6 + .4 * k); });
      fromPlug.set(kit.smooth((p2 - .1) / .4)); airA.set(kit.smooth((p2 - .3) / .45)); airB.set(kit.smooth((p2 - .4) / .45));
      heatM[1].uniforms.cool.value = kit.smooth((p2 - .55) / .3) * .5; heatM[2].uniforms.cool.value = kit.smooth((p2 - .65) / .3) * .5;
      under[0].place([-1.75, .2, 1.85], lit * (1 - kit.smooth(p2 * 3)));
      under[1].place([.67, .2, 1.85], rise[2] * (1 - kit.smooth(p2 * 3)));
      cue.update(state, [[drop > .97, 'thud', { gain: .5 }], [rise[0] > .9, 'thud', { gain: .35 }], [rise[1] > .9, 'thud', { gain: .35 }], [rise[2] > .9, 'thud', { gain: .4 }],
        [rise[2] > .98, 'shimmer', { gain: .35 }], [p2 > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .15 + .3 * kit.smooth(p1)); ctx.audio.param('tension', .08 + .2 * drop); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
