// Scene "meter": two paper bars on a stone plinth in a sunlit hall, ruled every kWh.
// Beat 1: the electricity bar rises to 1 kWh. Beat 2: the heat bar climbs to the measured average.
// Beat 3: the heat bar splits: the bottom kWh takes the colour of the electricity, the rest glows amber, from the air.
// options: values [heat out per kWh in], labels [under the bars], valueLabels [over the bars], airLabel
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const out = Number.isFinite(o.values?.[0]) ? o.values[0] : 3;
  const S = kit.stage({ palette: 'hall', fov: 40, fog: .012, sun: [-40, 36] });
  kit.room(S, { pool: [.4, 2.6], floor: 'wood' });
  kit.dust(S, { count: 700 });
  kit.shadows(S, { center: [-.4, 1.4, .6], radius: 7, soft: 2.2 });
  kit.dof(S, { aperture: 1 });
  const add = (geo, mat, at) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); S.world.add(m); return m; };
  add(kit.roundedBox(4.6, .3, 3.4, .04), kit.material(S, { tint: '#8f877c', kind: 'stone' }), [-.4, .15, .6]);
  add(kit.roundedBox(4.5, .03, 3.3, .01), kit.material(S, { tint: '#ece4d6', kind: 'paper' }), [-.4, .31, .6]);

  // Paper bars ruled every kWh (unit u), so height reads as an amount. glow lights them in their own colour.
  const u = .78, base = .33, bw = .95;
  const bar = tint => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 tint; uniform float glow, tick, y0;
    void main(){ vec3 n=normalize(wn); float t=fract((wp.y-y0)/tick); float line=(1.-smoothstep(0.,.018,min(t,1.-t)*tick))*(1.-step(.9,abs(n.y)));
      float fib=fbm(wp.xy*vec2(22.,3.)+wp.z*6.)*.6+fbm(wp.zy*vec2(20.,3.))*.4; gloss=.06;
      vec3 c=shade(tint*(.94+.08*fib)*(1.-.4*line),n,wp,glow);
      float back=max(dot(-n,keyDir),0.); c+=keyC*tint*back*.18; o=vec4(c,1.); }`,
    { tint: { value: new THREE.Color(tint) }, glow: { value: 0 }, tick: { value: u }, y0: { value: base } });
  const geo = () => kit.roundedBox(bw, 1, bw, .03).translate(0, .5, 0);
  const elecC = new THREE.Color('#cfe2f4'), paperC = new THREE.Color('#efe8dc'), amberC = new THREE.Color('#f3a04c');
  const xE = -1.55, xH = .55, z = .6;
  const mE = bar('#cfe2f4'), mLow = bar('#efe8dc'), mUp = bar('#efe8dc');
  const elec = add(geo(), mE, [xE, base, z]), low = add(geo(), mLow, [xH, base, z]), up = add(geo(), mUp, [xH, base + u, z]);
  const under = [0, 1].map(i => kit.label(S, o.labels?.[i], { size: 28 }));
  const over = [0, 1].map(i => kit.label(S, o.valueLabels?.[i], { size: 36, tint: S.pal.ink, font: 'display' }));
  const air = kit.label(S, o.airLabel, { size: 30, tint: S.pal.accent, font: 'textMed' });

  const screen = kit.screen(S, { at: [3.9, 2.9, -2.3], turn: -.36 });
  const top = base + out * u;
  const rig = kit.shots(S, [
    { pos: [2.6, 3.0, 12.4], look: [-2.2, 2.2, .4], aperture: .2 },
    { pos: [1.4, 3.1, 9.6], look: [-1.8, 2.5, .4], via: [[2.4, 3.0, 11.2]], ease: 'glide', aperture: .3 },
    { pos: [1.7, 2.6, 7.4], look: [-1.0, 1.75, .5], focus: 7.2, aperture: .5, via: [[1.9, 3.0, 9.0]], ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();
  const c = new THREE.Color();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const gE = kit.smooth(((state.p[0] ?? 0) - .1) / .6);
      const gH = kit.smooth(((state.p[1] ?? 0) - .05) / .7), split = kit.smooth(((state.p[2] ?? 0) - .1) / .6);
      kit.tick(S, state, .2 + .5 * gH + .3 * split);
      elec.scale.y = Math.max(.002, u * gE);
      const h = Math.max(.002, out * u * gH);   // the heat bar: first kWh in the lower block, the rest in the upper one
      low.scale.y = Math.min(h, u); up.visible = h > u; up.scale.y = Math.max(.002, h - u);
      mLow.uniforms.tint.value.copy(c.copy(paperC).lerp(elecC, split));
      mUp.uniforms.tint.value.copy(c.copy(paperC).lerp(amberC, split));
      mE.uniforms.glow.value = .15 * gE + .25 * split; mUp.uniforms.glow.value = .2 * gH + 1.1 * split; mLow.uniforms.glow.value = .2 * gH + .25 * split;
      under[0].place([xE, .14, z + .75], gE); under[1].place([xH, .14, z + .75], gH);
      over[0].place([xE, base + u * gE + .3, z], kit.smooth(gE * 1.5 - .4));
      over[1].place([xH, base + h + .3, z], kit.smooth(gH * 1.5 - .4) * (1 - split * .0));
      air.place([(xE + xH) / 2, base + u + (out - 1) * u * .5, z], split);
      screen.update(state, gH);
      cue.update(state, [[gE > .5, 'thud', { gain: .45 }], [gH > .5, 'shimmer', { gain: .4 }], [split > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .15 + gH * .3); ctx.audio.param('tension', .08 + gH * .2); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: screen.portal,
    anchor: screen.anchor,
  };
}
