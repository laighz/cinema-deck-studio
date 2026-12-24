// Pay against prices: two ladders in the same water. The water is prices, the hard hat hangs at the height of the hourly pay.
// Beat 1: both rise from the April 2021 line, the water by the rise of prices, the hat by the rise of the apprentice minimum (to scale, 5 units per percent).
// Beat 2: a hat that stays on its rung while the water goes on rising. Beat 3: the rule, on a sheet of its own. options: rise, raterise (percent)
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), { clamp, smooth } = kit, o = spec.options || {};
  const PX = 5, BASE = 960, WATER = BASE - (o.rise ?? 29) * PX, HAT = BASE - (o.raterise ?? 86) * PX;
  const sea = F.shader(`
    void ladder(inout vec3 c,vec2 p,float x){ for(int i=0;i<2;i++){ float d=rect(p-vec2(x+(i==0?-80.:80.),700.),vec2(14.,560.),10.); put(c,ink(d-6.),INK); put(c,ink(d),vec3(.80,.50,.20)); }
      for(int k=0;k<14;k++){ float y=1180.-float(k)*78.; float d=rect(p-vec2(x,y),vec2(76.,10.),6.); put(c,ink(d-5.),INK); put(c,ink(d),vec3(.93,.66,.30)); } }
    void hat(inout vec3 c,vec2 p){ float dome=max(length(p/vec2(1.,.94))-92.,p.y); float brim=rect(p-vec2(0.,8.),vec2(122.,14.),12.); float ridge=max(rect(p-vec2(0.,-55.),vec2(16.,44.),12.),-1e3); float d=min(dome,brim);
      put(c,ink(d-9.),INK); put(c,ink(d),vec3(1.,.74,.03)); put(c,ink(max(ridge,d+4.)),vec3(1.,.90,.45)); put(c,ink(max(dome+16.,p.x-(-20.)))*.0,WHITE); put(c,ink(rect(p-vec2(-48.,-40.),vec2(9.,30.),9.))*.8,WHITE); }
    vec3 sheet(vec2 p){ vec3 c=vec3(.80,.90,.84);
      ladder(c,p,1330.); if(uTwo>.001) ladder(c,p,mix(2300.,1690.,uTwo));
      hat(c,p-vec2(1330.,uHat)); if(uTwo>.001) hat(c,p-vec2(mix(2300.,1690.,uTwo),uStill));
      /* the water, see-through, with a cut-paper crest */
      float y=uWater+9.*sin(p.x*.016+T*1.1)+5.*sin(p.x*.041-T*1.6); float w=smoothstep(U,-U,y-p.y); put(c,w*.80,vec3(.02,.17,.42)); put(c,ink(abs(p.y-y)-6.),INK); put(c,ink(abs(p.y-y-18.)-4.),PAPER);
      for(int i=1;i<5;i++){ float yy=uWater+float(i)*62.+6.*sin(p.x*.02+float(i)*2.+T*.6); put(c,ink(max(abs(p.y-yy)-3.,-(sin(p.x*.011+float(i)*1.7)-.2)*60.))*w,SKY); }
      /* where both started */
      put(c,ink(max(abs(p.y-${BASE.toFixed(1)})-4.,-(dash(p.x,56.,.6)>.5?1.:-1.)))*step(150.,p.x)*step(p.x,1900.),PAPER);
      return c; }`, { uniforms: { uWater: BASE, uHat: BASE, uStill: BASE, uTwo: 0 } });
  const L = (t, x, y, size, c = '#10151f', sheet = sea, font = 'textBold') => F.print(sheet, t, { x, y, size, c, font, align: 'center' });
  const from = L('April 2021', 700, 978, 44, '#f4efe2'), pay = L('pay +86 %', 1650, HAT - 40, 58), prices = L('prices +29 %', 800, WATER - 90, 58), still = L('no raise', 1890, 660, 46);
  const rule = F.shader(`void hat2(inout vec3 c,vec2 p){ float d=min(max(length(p/vec2(1.,.94))-92.,p.y),rect(p-vec2(0.,8.),vec2(122.,14.),12.)); put(c,ink(d-9.),INK); put(c,ink(d),vec3(1.,.74,.03)); put(c,ink(rect(p-vec2(-48.,-40.),vec2(9.,30.),9.))*.8,WHITE); }
    vec3 sheet(vec2 p){ vec3 c=vec3(.46,.055,.03); float a=rect(p-vec2(540.,800.),vec2(350.,135.),30.), b=rect(p-vec2(1430.,800.),vec2(330.,135.),30.);
      put(c,ink(a-10.),INK); put(c,ink(a),PAPER); put(c,ink(b-10.),INK); put(c,ink(b),vec3(.02,.17,.42));
      float g=min(seg(p,vec2(935.,735.),vec2(1035.,785.),14.),seg(p,vec2(1035.,785.),vec2(935.,835.),14.)); g=min(g,seg(p,vec2(935.,878.),vec2(1035.,878.),14.)); put(c,ink(g),PAPER); hat2(c,p-vec2(540.,643.));
      float y=985.+9.*sin(p.x*.016+T*1.1)+5.*sin(p.x*.041-T*1.6); float w=smoothstep(U,-U,y-p.y); put(c,w,vec3(.02,.17,.42)); put(c,ink(abs(p.y-y)-6.),INK); put(c,ink(abs(p.y-y-18.)-4.),PAPER); return c; }`);
  L('your pay rise', 540, 715, 56, '#10151f', rule); L('?  %', 540, 785, 100, '#10151f', rule, 'display'); L('inflation', 1430, 715, 56, '#f4efe2', rule); L('3.6 %', 1430, 785, 100, '#f4efe2', rule, 'display');
  const flight = F.flight(spec.beats, { sheets: [0, 0, 1], maxWidth: 900, views: [{ x: 960, y: 540, k: 1 }, { x: 1250, y: 640, k: .8 }, { x: 960, y: 540, k: 1 }] });
  const cue = kit.cues(); let beat = 0; kit.hero(S, () => beat > 1 ? { x: 190, y: 660, w: 1570, h: 280 } : { x: 1200, y: HAT - 90, w: 650, h: 960 - HAT });
  return { enter() { cue.reset(); },
    update(state) {
      flight.update(state); beat = state.beat; const u = sea.u, p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, k = smooth(clamp((p0 - .2) / .55)), two = smooth(clamp(p1 / .3)), go = smooth(clamp((p1 - .4) / .5));
      u.uWater.value = BASE + (WATER - BASE) * k - 60 * go; u.uHat.value = BASE - 46 + (HAT - BASE + 46) * k - 0 * go; u.uTwo.value = two; u.uStill.value = WATER + 14;
      from.show(1); pay.show(state.beat < 1 ? smooth(clamp((p0 - .7) / .2)) : 1 - two); prices.show(state.beat < 1 ? smooth(clamp((p0 - .75) / .2)) : 1 - two); still.show(smooth(clamp((p1 - .3) / .3)));
      cue.update(state, [[p0 > .25, 'gust', { gain: .4 }], [p0 > .7, 'thud', { gain: .4 }], [p1 > .1, 'whoosh', { gain: .5 }], [p1 > .75, 'splash', { gain: .7 }]]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); } };
}
