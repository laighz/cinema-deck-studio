// Flat print: one house cut out of paper. A stamp says it is not covered; then your own share of it fills from the ground up, by area.
(ctx, spec) => {
  const { kit } = ctx, { clamp, smooth, lerp } = kit, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'swiss' });
  /* body 680 x 440, roof 780 x 330: 427,900 px2. 1 % of the house = 6.3 px of body height, so the fill is the share by area. */
  const house = F.shader(`vec3 sheet(vec2 p){ vec3 c=vec3(.11,.13,.19);
    vec2 q=p-vec2(sin(T*47.)*14.*uShake,cos(T*39.)*7.*uShake);
    put(c,ink(rect(q-vec2(960.,1045.),vec2(1100.,45.),0.)),vec3(.05,.06,.09));
    float body=rect(q-vec2(1490.,780.),vec2(340.,220.),0.);
    float roof=q.y<=560.?max(abs(q.x-1490.)-390.*sat((q.y-230.)/330.),230.-q.y):max(abs(q.x-1490.)-390.,q.y-560.);
    put(c,ink(min(body,roof)),vec3(.95,.91,.82));
    put(c,ink(rect(q-vec2(1490.,560.),vec2(390.,7.),0.)),vec3(.11,.13,.19));
    float hi=1000.-uHi*6.29, lo=1000.-uLo*6.29;
    float stripe=step(.5,fract((q.x+q.y)/34.));
    put(c,ink(body)*step(hi,q.y)*step(.01,uHi),mix(vec3(.95,.62,.45),vec3(.90,.40,.25),stripe));
    put(c,ink(body)*step(lo,q.y)*step(.01,uLo),vec3(.82,.17,.10));
    float k=uStamp; vec2 s=turn(q-vec2(1490.,700.),.10)/(1.+(1.-k)*1.4);
    put(c,ink(rect(s,vec2(415.,105.),10.))*step(.02,k)*uOn,vec3(.82,.17,.10));
    return c; }`, { uniforms: { uShake: 0, uHi: 0, uLo: 0, uStamp: 0, uOn: 0 } });
  /* second sheet: close, and the owner's share is cut off the house. Body 816 x 528, roof 936 x 396: 615,900 px2; 15 % = 113 px of body. */
  const cut = F.shader(`vec3 sheet(vec2 p){ vec3 c=vec3(.97,.77,.14);
    float k=ease(sat(uCut)); vec3 dark=vec3(.11,.13,.19);
    float body=rect(p-vec2(1500.,760.),vec2(408.,264.),0.);
    float roof=p.y<=496.?max(abs(p.x-1500.)-468.*sat((p.y-100.)/396.),100.-p.y):max(abs(p.x-1500.)-468.,p.y-496.);
    put(c,ink(min(body,roof))*step(p.y,911.),dark);
    put(c,ink(rect(p-vec2(1500.,496.),vec2(468.,8.),0.)),vec3(.97,.77,.14));
    vec2 q=p-vec2(-70.*k,34.*k);
    put(c,ink(rect(q-vec2(1500.,967.5),vec2(408.,56.5),0.)),mix(dark,vec3(.82,.17,.10),sat(uCut*3.)));
    return c; }`, { uniforms: { uCut: 0 } });
  const word = (text, size, x, y, color, on = house) => kit.type(S, text, { size, font: 'anton', color, x, y }); // no on: words on a sheet are counted by the overlap check even while hidden
  const stamp = word('NOT COVERED', 140, 1490, 700, 'white');
  const five = word('5%', 80, 1010, 965, 'white'), top = word('25%', 80, 1010, 815, 'white');
  const sum = word('$60,000', 108, 1430, 1003, 'white', cut), note = word('15% of a $400,000 house · illustration', 44, 560, 965, 'ink', cut);
  let wide = 0; kit.hero(S, () => wide === 2 ? { x: 1024, y: 100, w: 952, h: 960 } : { x: 1100, y: 230, w: 780, h: 770 });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 1], fly: .9 }), cue = kit.cues();
  return {
    enter() { cue.reset(); },
    update(state) {
      const t = i => state.beat >= i ? flight.clock(state, i) : 0;
      const t0 = t(0), t1 = t(1), t2 = t(2), b = state.beat;
      const k = clamp((t0 - .7) / .3), u = house.u;
      u.uStamp.value = k * k; u.uOn.value = b === 0 ? 1 : 0;
      u.uShake.value = b === 0 ? smooth(clamp((t0 - 1) / .1)) * (1 - smooth((t0 - 1.2) / .5)) : 0;
      const rise = smooth(clamp((t1 - .2) / .9)), up2 = smooth(clamp((t1 - 1.2) / .9)), settle = 0;
      u.uLo.value = b === 0 ? 0 : 5 * rise + settle;
      u.uHi.value = b === 0 ? 0 : lerp(5, 25, up2) * rise;
      const show = (w, a, rot = 0) => a > .02 ? w.each(() => ({ alpha: a, rot })) : w.hide();
      show(stamp, b === 0 ? k : 0, -.10);
      show(five, b === 1 ? rise : 0); show(top, b === 1 ? up2 : 0);
      show(sum, b === 2 ? smooth(clamp((t2 - 1.0) / .4)) : 0); show(note, b === 2 ? smooth(clamp((t2 - 1.2) / .4)) : 0);
      wide = b; cut.u.uCut.value = b === 2 ? clamp((t2 - .5) / .7) : 0;
      flight.update(state); kit.tick(S, state, 0);
      cue.update(state, [[b === 0 && t0 > .95, 'slam', { gain: .9 }], [b === 1 && t1 > .3, 'knock', { gain: .7 }], [b === 1 && t1 > 1.3, 'knock', { gain: .8, pitch: 1.2 }], [b === 2 && t2 > .7, 'snap', { gain: .8 }], [b === 2 && t2 > 1.1, 'thud', { gain: .8 }]]);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
