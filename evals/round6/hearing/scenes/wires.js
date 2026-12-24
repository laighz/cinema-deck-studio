// One inner hair cell, twenty connections to the nerve, and a hearing test below. Flat print.
// Beat 1: two hours of noise, the test line drops. Beat 2: two weeks later it is back. Beat 3: ten connections are still gone.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });
  const sheet = F.shader(`
    float wire(vec2 p,vec2 a,vec2 b,vec2 c,float w){ float d=1e4; vec2 prev=a; for(int i=1;i<=14;i++){ float t=float(i)/14.; vec2 q=mix(mix(a,b,t),mix(b,c,t),t); d=min(d,seg(p,prev,q,w)); prev=q; } return d; }
    vec3 sheet(vec2 p){
      vec3 c=PINK;
      /* the cell: a flask with a tuft on top */
      vec2 C=vec2(1400.,420.); float body=min(circle(p-C-vec2(0.,45.),175.),seg(p,C+vec2(0.,-160.),C+vec2(0.,30.),108.));
      for(int i=0;i<11;i++){ float f=float(i)-5.; float h=150.-abs(f)*13.; float s=seg(p,C+vec2(f*19.,-230.),C+vec2(f*25.+sin(uSway+f*.5)*uShake*24.,-230.-h),7.5); put(c,ink(s-5.),INK); put(c,ink(s),WHITE); }
      /* the nerve and its twenty wires */
      vec2 root=vec2(1400.,1010.);
      for(int i=0;i<20;i++){ float f=float(i)/19.; float a=mix(-1.25,1.25,f); vec2 top=C+vec2(0.,45.)+vec2(sin(a),cos(a))*178.;
        bool gone=(i%2==1); float g=gone?uCut:0.; float side=f<.5?-1.:1.;
        vec2 top2=top+vec2(side*70.*g,70.*g+uDrop*g*30.); vec2 mid=vec2(mix(top.x,root.x,.35)+side*120.*g,850.+40.*g);
        float d=wire(p,root+vec2((f-.5)*90.,0.),mid,top2,6.5); vec3 col=mix(BLUE,RED,g); put(c,ink(d-4.),INK); put(c,ink(d),col);
        float knob=circle(p-top2,19.); put(c,ink(knob-4.),INK); put(c,ink(knob),mix(YELLOW,RED,g)); }
      put(c,ink(body-12.),INK); put(c,ink(body),WHITE); put(c,ink(circle(p-C-vec2(0.,80.),62.)),SKY);
      put(c,ink(seg(p,root,root+vec2(0.,160.),58.)),INK);
      /* the hearing test: a line on a card */
      float card=rect(p-vec2(520.,905.),vec2(390.,135.),22.); put(c,ink(card-12.),INK); put(c,ink(card),WHITE);
      for(int i=0;i<4;i++) put(c,ink(rect(p-vec2(520.,825.+float(i)*55.),vec2(350.,1.5),0.))*.35*dash(p.x,22.,.55),INK);
      float x=clamp((p.x-180.)/680.,0.,1.); float dip=uDrop*100.*smoothstep(.35,.78,x); float base=845.+10.*sin(x*9.); float y=base+dip;
      float x2=clamp((p.x+6.-180.)/680.,0.,1.); float y2=845.+10.*sin(x2*9.)+uDrop*100.*smoothstep(.35,.78,x2); float sl=(y2-y)/6.;
      if(p.x>178.&&p.x<862.) put(c,ink(abs(p.y-y)/sqrt(1.+sl*sl)-9.),mix(BLUE,RED,uDrop));
      /* the clean bill: a check stamped on the card */
      if(uOk>0.){ vec2 q=(p-vec2(900.,900.))/max(uOk,.05); float s=circle(q,105.); put(c,ink((s-10.)*uOk),INK); put(c,ink(s*uOk),GREEN); float k=min(seg(q,vec2(-52.,2.),vec2(-14.,40.),15.),seg(q,vec2(-14.,40.),vec2(56.,-36.),15.)); put(c,ink(k*uOk),WHITE); }
      return c; }`, { uniforms: { uOk: 0, uDrop: 0, uCut: 0, uSway: 0, uShake: 0 } });
  const lab = F.print(sheet, 'HEARING TEST', { x: 186, y: 985, size: 40, font: 'displayBold' });
  const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0), maxWidth: 1000 }), cues = kit.cues();
  kit.hero(S, () => ({ x: 1080, y: 40, w: 640, h: 1000 }));
  return {
    enter() { cues.reset(); },
    update(state) {
      const t0 = flight.time(state, 0), t1 = flight.time(state, 1), t2 = flight.time(state, 2);
      const down = kit.ease((t0 - 1) / 1.2), back = kit.ease((t1 - .8) / 2.6), cut = kit.ease((t2 - .8) / 1.8);
      sheet.u.uDrop.value = down * (1 - back); sheet.u.uCut.value = cut; sheet.u.uOk.value = kit.ease((t1 - 3.2) / .5) * (state.beat >= 1 ? 1 : 0); sheet.u.uSway.value = state.t * 14; sheet.u.uShake.value = state.beat === 0 ? kit.ease(t0 / .5) * (1 - kit.ease((t0 - 2.4) / 1.5)) : 0;
      flight.update(state); kit.tick(S, state, 0);
      cues.update(state, [[t0 > 1, 'wrong', { gain: .5 }], [t1 > 3.2, 'chime', { gain: .5 }], [cut > .15, 'snap', { gain: .8 }], [cut > .6, 'snap', { gain: .6, pitch: .8 }]]);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
