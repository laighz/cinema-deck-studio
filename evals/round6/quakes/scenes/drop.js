// Flat print: the three words of what to do, one sheet each. The word does what it says: it drops, a slab comes over it, it shakes and stays bolted.
(ctx, spec) => {
  const { kit } = ctx, { clamp, smooth } = kit, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });
  const sheets = [
    F.shader(`vec3 sheet(vec2 p){ vec3 c=RED; put(c,ink(rect(p-vec2(960.,985.),vec2(1100.,95.),0.)),INK); float y=mix(120.,890.,ease(sat(uK))); for(int i=1;i<4;i++){ float fi=float(i); put(c,ink(rect(p-vec2(1300.+fi*150.-300.,y-330.-fi*60.),vec2(9.,90.-fi*12.),9.))*step(.02,uK)*step(uK,.98),WHITE); } return c; }`, { uniforms: { uK: 0 } }),
    F.shader(`vec3 sheet(vec2 p){ vec3 c=BLUE; float y=mix(-200.,500.,ease(sat(uK))); put(c,ink(rect(p-vec2(960.,y),vec2(900.,48.),6.)),YELLOW); float leg=mix(0.,1.,ease(sat(uK))); put(c,ink(rect(p-vec2(130.,y+290.),vec2(34.,250.),4.)),YELLOW); put(c,ink(rect(p-vec2(1790.,y+290.),vec2(34.,250.),4.)),YELLOW); put(c,ink(rect(p-vec2(960.,1045.),vec2(1100.,60.),0.)),INK); return c; }`, { uniforms: { uK: 0 } }),
    F.shader(`vec3 sheet(vec2 p){ vec3 c=YELLOW; for(int i=0;i<2;i++){ vec2 q=p-vec2(i==0?150.:1770.,760.); float k=ease(sat(uK*1.6-float(i)*.4)); q=turn(q,(1.-k)*3.2); float s=1.+(1.-k)*2.; put(c,ink(ngon(q/s,6.,88.)*s),INK); put(c,ink(circle(q,34.*s)),WHITE); } return c; }`, { uniforms: { uK: 0 } }),
  ];
  const sheetsH = sheets;
  const words = [kit.type(S, 'DROP', { size: 500, font: 'anton', color: 'white', x: 960, y: 770, on: sheetsH[0] }), kit.type(S, 'COVER', { size: 420, font: 'anton', color: 'white', x: 960, y: 800, on: sheetsH[1] }), kit.type(S, 'HOLD ON', { size: 380, font: 'anton', color: 'ink', x: 960, y: 740, on: sheetsH[2] })];
  let live = words[0]; kit.hero(S, () => live.box);
  const flight = F.flight(spec.beats, { sheets: [0, 1, 2], fly: .9 }), cue = kit.cues();
  return {
    enter() { cue.reset(); },
    update(state) {
      const t = i => state.beat >= i ? flight.clock(state, i) : 0;
      const t0 = t(0), t1 = t(1), t2 = t(2);
      const k0 = clamp((t0 - .25) / .45); sheets[0].u.uK.value = k0; sheets[1].u.uK.value = clamp((t1 - .2) / .7); sheets[2].u.uK.value = clamp((t2 - .3) / 1.0);
      words[0].each((g) => ({ dy: -(1 - k0 * k0) * 900 + Math.sin(clamp((t0 - .7) / .3) * Math.PI) * -38 }));
      words[1].each((g, i) => ({ alpha: 1 }));
      const sh = t2 > .1 && t2 < 2.2 ? 1 - smooth((t2 - 1.4) / .8) : 0; words[2].each((g, i) => ({ dx: Math.sin(t2 * 41 + i * 2) * 26 * sh, dy: Math.cos(t2 * 37 + i) * 18 * sh, rot: Math.sin(t2 * 33 + i) * .05 * sh }));
      live = words[Math.min(2, state.beat)]; flight.update(state); kit.tick(S, state, 0);
      cue.update(state, [[t0 > .68, 'thud', { gain: 1 }], [state.beat >= 1 && t1 > .8, 'slam', { gain: .8 }], [state.beat >= 2 && t2 > .2, 'rocks', { gain: .6 }], [state.beat >= 2 && t2 > 1.2, 'snap', { gain: .7 }]]);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
