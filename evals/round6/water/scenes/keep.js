// Sheridan County: round irrigated fields from above, one field with the share that stayed dry, two water levels falling.
// The rates are drawn to one scale: in the same ten strokes of time the left level falls 1.4 ft a year, the right 0.6.
// options: cut (share 0..1), before, after (ft per year)
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, cut = o.cut ?? .25, before = o.before ?? 1.4, after = o.after ?? .6;
  const S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'editorial' });
  const common = `
    float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    const vec3 INKC=vec3(.12,.11,.09), GREEN1=vec3(.30,.52,.24), GREEN2=vec3(.55,.66,.26), DRY=vec3(.80,.66,.45), WATER=vec3(.10,.50,.72), PAPERC=vec3(.95,.90,.79), STEEL=vec3(.2,.27,.3);
    /* one pivot field: radius r, share dry, arm angle */
    void field(inout vec3 c,vec2 q,float r,float dry,float arm,float seed){ float l=length(q), a=fract((atan(q.x,-q.y))/TAU+1.);
      put(c,ink(l-r-10.),vec3(.9,.82,.62));
      vec3 crop=mix(GREEN1,GREEN2,step(.5,h21(vec2(seed,3.)))); crop=mix(crop,crop*.82,step(.5,fract(l/26.)));
      vec3 bare=mix(DRY,DRY*.86,step(.5,fract(l/26.)));
      put(c,ink(l-r),a<dry?bare:crop); put(c,line(l-r,5.),INKC);
      vec2 d=vec2(sin(arm*TAU),-cos(arm*TAU)); put(c,ink(seg(q,vec2(0.),d*r*.98,6.)),STEEL); for(float k=1.;k<5.;k++) put(c,ink(circle(q-d*r*(k/5.),11.)),STEEL);
      put(c,ink(circle(q,26.)),PAPERC); put(c,line(circle(q,26.),6.),INKC); put(c,ink(circle(q,9.)),WATER); }`;
  const county = F.shader(common + `
    vec3 sheet(vec2 p){ vec3 c=vec3(.86,.76,.55); c=mix(c,c*.94,step(.5,h21(floor(p/240.))));
      put(c,line(mod(p.x,480.)-240.,7.)+0.,PAPERC); put(c,line(mod(p.y,480.)-60.,7.),PAPERC);
      vec2 cells[7]=vec2[7](vec2(1440.,300.),vec2(1920.,300.),vec2(1440.,780.),vec2(960.,780.),vec2(480.,780.),vec2(1920.,780.),vec2(0.,780.));
      for(int i=0;i<7;i++){ float fi=float(i); field(c,p-cells[i],205.,0.,fract(T*.09+h21(vec2(fi,1.))),fi); }
      return c; }`, { slot: { x: 1250, y: 650, w: 440, tilt: -.03 } });
  const one = F.shader(common + `
    vec3 sheet(vec2 p){ vec3 c=vec3(.86,.76,.55); vec2 q=p-vec2(1270.,590.); float go=ease(.5,2.6,T);
      put(c,line(mod(p.x,480.)-120.,7.),PAPERC);
      field(c,p-vec2(700.,850.),160.,0.,fract(T*.09),2.);
      /* one year of pumping as a disc of water: the share that stayed in the ground slides out of it */
      float aa=uCut*TAU, ang=fract(atan(q.x,-q.y)/TAU+1.), mid=aa*.5; vec2 off=vec2(sin(mid),-cos(mid))*72.*go;
      vec2 q2=q-off; float a2=fract(atan(q2.x,-q2.y)/TAU+1.);
      float stay=ink(length(q)-390.)*step(uCut,ang), gone=ink(length(q2)-390.)*step(a2,uCut);
      put(c,stay,WATER); put(c,line(length(q)-390.,8.)*step(uCut,ang),INKC);
      put(c,gone,vec3(.55,.80,.90)); put(c,line(length(q2)-390.,8.)*step(a2,uCut),INKC);
      for(float k=0.;k<4.;k++){ vec2 d=vec2(sin(k*PI*.5),-cos(k*PI*.5)); put(c,ink(seg(q,d*408.,d*446.,7.)),INKC); }
      return c; }`, { uniforms: { uCut: cut }, slot: { x: 80, y: 690, w: 500, tilt: .03 } });
  const gauges = F.shader(common + `
    vec3 sheet(vec2 p){ vec3 c=PAPERC; float yr=ease(.4,4.4,T)*10., step_=floor(yr)+ease(.0,.7,fract(yr));
      for(int i=0;i<2;i++){ float x=i==0?960.:1540., rate=i==0?uBefore:uAfter; vec2 q=p-vec2(x,0.);
        float tube=rect(q-vec2(0.,665.),vec2(170.,315.),26.); put(c,ink(tube),vec3(.80,.68,.48));
        for(float k=0.;k<40.;k++){ vec2 g=vec2(h21(vec2(k,float(i)))*300.-150.,h21(vec2(k,7.))*580.+380.); put(c,ink(circle(q-g,9.+14.*h21(vec2(k,3.))))*ink(tube),vec3(.66,.54,.38)); }
        float level=420.+rate*step_*28.; put(c,ink(max(tube,level-p.y)),WATER); put(c,ink(max(tube,abs(p.y-level)-5.)),vec3(.8,.94,1.));
        put(c,ink(max(tube,abs(p.y-420.)-4.))*step(.5,fract(q.x/40.)),INKC);
        put(c,line(tube,9.),INKC);
        /* one foot per rule on the side */
        for(float f=0.;f<=14.;f++){ put(c,ink(seg(q,vec2(178.,420.+f*28.),vec2(f==0.||mod(f,5.)==0.?226.:206.,420.+f*28.),3.5)),INKC); } }
      return c; }`, { uniforms: { uBefore: before, uAfter: after } });
  F.print(gauges, 'before, 2002–2012', { x: 960, y: 1010, size: 40, align: 'center' });
  F.print(gauges, 'with the limit, 2013–2022', { x: 1540, y: 1010, size: 40, align: 'center' });
  F.print(gauges, 'dashed line: the starting level · one mark: 1 ft', { x: 1250, y: 270, size: 30, align: 'center' });
  F.print(one, 'left in the ground', { x: 1500, y: 440, size: 36, align: 'center' });
  const flight = F.flight(spec.beats, { sheets: spec.beats.map((b, i) => i), maxWidth: 800 });
  const cue = kit.cues(), frame = kit.card(S); let now = 0;
  const heroes = [{ x: 250, y: 560, w: 1600, h: 460 }, { x: 840, y: 160, w: 860, h: 860 }, { x: 790, y: 350, w: 920, h: 630 }];
  kit.hero(S, () => heroes[Math.min(2, now)]);
  return {
    enter() { cue.reset(); },
    update(state) { now = state.beat; flight.update(state); kit.tick(S, state, 0);
      cue.update(state, [[state.beat === 0 && state.p[0] > .2, 'gear', { gain: .35 }], [state.beat === 1 && flight.time(state, 1) > 1.6, 'switch', { gain: .6 }], [state.beat === 2 && flight.time(state, 2) > 2.4, 'pour', { gain: .5 }]]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
