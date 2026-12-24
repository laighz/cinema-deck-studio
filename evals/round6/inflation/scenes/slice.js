// One loaf stands for everything a fixed sum buys. 1920 x 1080 sheet units, y down.
// Beat 1: the price of the same shopping goes from 100 to 100 + rise. Beat 2: a knife cuts the loaf at what the old sum still buys.
// Beat 3: the frame goes to the piece that is gone. options: rise (percent), buys (of 100)
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), { clamp, smooth } = kit, o = spec.options || {};
  const RISE = o.rise ?? 29, BUYS = o.buys ?? 77, X0 = 170, W = 1380, CUT = X0 + W * BUYS / 100;
  const sheet = F.shader(`
    float loafD(vec2 p){ float base=rect(p-vec2(${(X0 + W / 2).toFixed(1)},805.),vec2(${(W / 2).toFixed(1)},125.),70.);
      float dome=base; for(int i=0;i<4;i++){ vec2 c=vec2(${X0.toFixed(1)}+(float(i)+.5)*${(W / 4).toFixed(1)},700.); float e=(length((p-c)/vec2(205.,120.))-1.)*120.; dome=min(dome,e); } return max(dome,max(${X0.toFixed(1)}-p.x,p.x-${(X0 + W).toFixed(1)})-18.*0.); }
    void bread(inout vec3 c,vec2 p,float keep,float side){
      float d=loafD(p); if(uCut>.001) d=max(d,side<.5? p.x-${CUT.toFixed(1)} : ${CUT.toFixed(1)}-p.x);
      put(c,ink(d-16.),INK);
      vec3 crust=vec3(.60,.27,.055); float top=smoothstep(760.,590.,p.y); vec3 q=mix(crust,vec3(.30,.11,.02),top*.75); q=mix(q,vec3(.92,.68,.28),smoothstep(800.,930.,p.y)*.55);
      q=mix(q,q*.8,step(.62,noise(p*.035))*.6); put(c,ink(d),q);
      for(int i=0;i<7;i++){ float x=${X0.toFixed(1)}+140.+float(i)*185.; float s=seg(p,vec2(x,610.),vec2(x+62.,708.),13.); put(c,ink(max(s,d+18.)),vec3(.96,.78,.42)); }
      if(uCut>.001){ float face=max(d+14.,abs(p.x-${CUT.toFixed(1)}+(side<.5?34.:-34.))-30.); vec3 cr=vec3(.96,.86,.60); cr=mix(cr,vec3(.78,.60,.30),step(.68,noise(p*.055))); put(c,ink(face-6.),crust*.7); put(c,ink(face),cr); } }
    vec3 sheet(vec2 p){ vec3 c=YELLOW; put(c,ink(rect(p-vec2(960.,1070.),vec2(1400.,128.),0.)),vec3(.62,.09,.05));
      /* the shadow on the table */ put(c,.30*ink(rect(p-vec2(${(X0 + W / 2 + 26).toFixed(1)},936.),vec2(${(W / 2).toFixed(1)},16.),16.)),INK);
      bread(c,p,1.,0.);
      if(uCut>.001){ vec2 m=vec2(uSlide*230.,uSlide*16.); vec2 piv=vec2(${CUT.toFixed(1)},930.); vec2 q=turn(p-m-piv,-uSlide*.10)+piv; bread(c,q,1.,1.); }
      /* a ruler with one mark for each of the hundred parts */
      if(p.y>965.&&p.y<1040.){ float u=(p.x-${X0.toFixed(1)})/${(W / 100).toFixed(3)}; if(u>-.3&&u<100.3){ float i=floor(u+.5); float big=step(abs(mod(i,10.)),.5); float t=max(abs(u-i)*${(W / 100).toFixed(3)}-2.2,p.y-(995.+28.*big)); put(c,ink(t),i<=${BUYS.toFixed(1)}+.5||uCut<.5?PAPER:vec3(.95,.55,.45)); } }
      /* the knife: a blade and a handle that comes down on the cut */
      if(uKnife>.001&&uKnife<.999){ float y=mix(150.,900.,uDrop); vec2 k=p-vec2(${CUT.toFixed(1)},y); float bl=rect(k-vec2(0.,-150.),vec2(16.,190.),8.); put(c,ink(bl-7.),INK); put(c,ink(bl),PAPER); float h=rect(k-vec2(0.,-420.),vec2(34.,90.),30.); put(c,ink(h-7.),INK); put(c,ink(h),vec3(.25,.10,.04)); }
      /* the price tag on a string */
      if(uTag>.5){ put(c,ink(seg(p,vec2(1560.,-40.),vec2(1530.,215.),3.)),INK); float tg=rect(turn(p-vec2(1530.,345.),.05),vec2(230.,140.),22.); put(c,.3*ink(rect(turn(p-vec2(1546.,362.),.05),vec2(230.,140.),22.)),INK); put(c,ink(tg-7.),INK); put(c,ink(tg),PAPER); put(c,ink(length(p-vec2(1530.,240.))-14.),INK); put(c,ink(length(p-vec2(1530.,240.))-7.),YELLOW); }
      return c; }`, { uniforms: { uTag: 1, uCut: 0, uSlide: 0, uKnife: 0, uDrop: 0 } });
  const price = F.print(sheet, '£100', { x: 1530, y: 270, size: 128, font: 'display', c: '#17130f', align: 'center' });
  const when = F.print(sheet, 'April 2021', { x: 1530, y: 410, size: 40, font: 'textBold', c: '#17130f', align: 'center' });
  const miss = F.print(sheet, '23', { x: 1600, y: 728, size: 130, font: 'display', c: '#fff6e0', align: 'center' });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 0], maxWidth: 1000, views: [{ x: 960, y: 540, k: 1 }, { x: 1010, y: 560, k: .92 }, { x: 1300, y: 640, k: .52 }] });
  const cue = kit.cues(); let beat = 0; kit.hero(S, () => beat > 1 ? { x: 1150, y: 430, w: 700, h: 500 } : { x: 700, y: 590, w: 1000, h: 380 });
  return { enter() { cue.reset(); },
    update(state) {
      flight.update(state); beat = state.beat; const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, u = sheet.u;
      const k = smooth(clamp((p0 - .3) / .4)); price.set('£' + Math.round(100 + RISE * k)); when.set(k > .5 ? 'April 2026' : 'April 2021'); const tag = state.beat > 1 && (state.p[2] ?? 0) > .15 ? 0 : 1; u.uTag.value = tag; price.show(tag); when.show(tag);
      const drop = clamp((p1 - .12) / .2); u.uKnife.value = p1 > .02 && p1 < .62 ? .5 : 0; u.uDrop.value = drop * drop; u.uCut.value = p1 > .32 ? 1 : 0; u.uSlide.value = smooth(clamp((p1 - .42) / .35));
      miss.show(state.beat > 1 ? smooth(clamp(((state.p[2] ?? 0) - .5) / .3)) : 0, { style: 'fade' });
      cue.update(state, [[p0 > .3, 'register', { gain: .7 }], [p1 > .3, 'chop', { gain: .9 }], [p1 > .55, 'thud', { gain: .5 }]]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); } };
}
