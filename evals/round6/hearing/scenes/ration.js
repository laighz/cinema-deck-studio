// A two-hour show as a dial: the WHO weekly allowance at 100 dB (20 minutes) is one sixth of it. Flat print, 1920 x 1080 sheet.
// Beat 1: the empty dial draws itself beside the ticket stub. Beat 2: one red slice of 20 minutes sweeps in. Beat 3: five more snap in and a wave leaves the dial.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });
  const sheet = F.shader(`
    vec3 sheet(vec2 p){
      vec3 c=YELLOW; vec2 C=vec2(1345.,600.); float R=395.;
      vec2 d=p-C; float l=length(d), ang=mod(atan(d.x,-d.y),TAU)/TAU;          /* 0 at twelve o'clock, clockwise */
      /* the wave that leaves the dial */
      for(int i=0;i<5;i++){ float r=R+40.+mod(uWave*260.+float(i)*150.,750.); float a=uWaveOn*(1.-(r-R)/800.); put(c,line(l-r,16.)*clamp(a,0.,1.)*step(R+30.,l),RED); }
      put(c,ink(l-R-22.),INK); put(c,ink(l-R),WHITE);
      /* slices of the show: each one is twenty minutes */
      for(int i=0;i<6;i++){ float a0=float(i)/6.; float g=clamp(uSlice-float(i),0.,1.)/6.; if(g>0.) { float in_=step(a0,ang)*step(ang,a0+g); put(c,in_*ink(l-R),RED); } }
      for(int i=0;i<6;i++){ float a=float(i)/6.*TAU; vec2 q=vec2(sin(a),-cos(a))*R; put(c,ink(seg(p,C,C+q,uDraw>float(i)/6.?5.:0.001)),INK); }
      for(int i=0;i<120;i++){ float f=float(i)/120.; if(f>uDraw) break; float a=f*TAU; vec2 u=vec2(sin(a),-cos(a)); put(c,ink(seg(p,C+u*(R-(i%10==0?46.:24.)),C+u*(R-6.),i%10==0?4.:2.)),INK); }
      put(c,line(l-R,12.)*step(ang,uDraw),INK); put(c,ink(l-26.),INK);
      /* the ticket stub */
      vec2 t=turn(p-vec2(440.,930.),.05); float tk=rect(t,vec2(300.,105.),18.); tk=max(tk,-(length(t-vec2(150.,-105.))-30.)); tk=max(tk,-(length(t-vec2(150.,105.))-30.));
      put(c,ink(tk-12.),INK); put(c,ink(tk),PINK); put(c,ink(rect(t-vec2(150.,0.),vec2(3.,80.),0.))*dash(t.y,26.,.5),INK);
      return c; }`, { uniforms: { uDraw: 0, uSlice: 0, uWave: 0, uWaveOn: 0 } });
  const a = F.print(sheet, 'THE SHOW', { x: 215, y: 868, size: 66, font: 'displayBold' }), b = F.print(sheet, 'two hours', { x: 217, y: 950, size: 48, font: 'textMed' });
  const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0), maxWidth: 900 }), cues = kit.cues();
  kit.hero(S, () => ({ x: 950, y: 205, w: 790, h: 790 }));
  return {
    enter() { cues.reset(); },
    update(state) {
      const t0 = flight.time(state, 0), t1 = flight.time(state, 1), t2 = flight.time(state, 2);
      sheet.u.uDraw.value = kit.ease((t0 - .3) / 2.6);
      const one = kit.ease((t1 - .8) / 1.8); let more = 0; for (let i = 0; i < 5; i++) more += kit.ease((t2 - .5 - i * .42) / .35);
      sheet.u.uSlice.value = one + more; sheet.u.uWave.value = Math.max(0, t2 - 3); sheet.u.uWaveOn.value = kit.ease((t2 - 3) / 1);
      b.show(kit.ease((t2 - .5) / .6) * (state.beat >= 2 ? 1 : 0), { style: 'fade' }); flight.update(state); kit.tick(S, state, 0);
      cues.update(state, [[one > .9, 'tick', { gain: .8 }], ...[0, 1, 2, 3, 4].map(i => [t2 > .7 + i * .42, 'snap', { gain: .55, pitch: 1 + i * .08 }]), [t2 > 3.2, 'swell', { gain: .6 }]]);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
