// An eye cut open from the side. Light from the blackboard comes in from the left.
// Beat 1: it meets exactly on the retina. Beat 2: the eye grows longer, the light still meets at the old place and arrives
// as a smear. Beat 3: a lens in front moves the meeting point back; the eye stays long.
// Drawn to show the principle, not to scale. options: none
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });
  const sheet = F.shader(`
    float ell(vec2 p,vec2 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-5); }
    vec3 sheet(vec2 p){ vec3 c=SKY; vec2 P=p;
      /* beat 3: the eye steps down and back, and what the child sees becomes large */
      p=(P-uMove*vec2(-10.,230.))/(1.-.3*uMove);
      const float FRONT=560., Y=760., FOCUS=1140.;
      float R=FOCUS+260.*uGrow;                       /* where the back of the eye is */
      vec2 mid=vec2((FRONT+R)*.5,Y), rad=vec2((R-FRONT)*.5,285.);
      float e=ell(p-mid,rad);
      /* the normal eye stays as a dashed ghost */
      float g0=ell(p-vec2((FRONT+FOCUS)*.5,Y),vec2((FOCUS-FRONT)*.5,285.));
      put(c,ink(e-24.),INK); put(c,ink(e),WHITE);
      put(c,ink(max(abs(e+17.)-14.,(mid.x+rad.x*.35)-p.x)),RED);
      put(c,line(g0,6.)*dash(atan(p.y-Y,p.x-(FRONT+FOCUS)*.5)*300.,44.,.55)*step(.02,uGrow),INK);
      /* cornea bulge and lens */
      put(c,line(max(length(p-vec2(FRONT+150.,Y))-176.,p.x-FRONT-40.),12.),BLUE);
      float lens=max(length(p-vec2(FRONT+10.,Y))-150.,length(p-vec2(FRONT+240.,Y))-150.); put(c,ink(lens),mix(SKY,WHITE,.35)); put(c,line(lens,6.),BLUE);
      /* light: three rays. with glasses the meeting point moves from FOCUS to R */
      float fx=mix(FOCUS,R,uGlass), L=FRONT+125.;
      for(int i=-1;i<=1;i++){ float y0=Y+float(i)*125.;
        float yl=Y+float(i)*125.*(1.+.16*uGlass);
        float d=seg(p,vec2(-20.,y0),vec2(360.,y0),7.);
        d=min(d,seg(p,vec2(360.,y0),vec2(L,yl),7.));
        float yr=yl+(Y-yl)*(R-L)/(fx-L);
        float x1=min(fx,R);
        d=min(d,seg(p,vec2(L,yl),vec2(x1,yl+(Y-yl)*(x1-L)/(fx-L)),7.));
        if(R>fx+1.) d=min(d,seg(p,vec2(fx,Y),vec2(R-14.,yr),7.));
        float run=step(p.x,-40.+uLight*(R+80.));
        put(c,ink(d-4.)*run,INK); put(c,ink(d)*run,YELLOW); }
      /* what arrives on the retina */
      float spread=125.*max(R-fx,0.)/max(fx-L,1.);
      put(c,ink(rect(p-vec2(R-18.,Y),vec2(13.,spread+13.),13.))*step(R+10.,-20.+uLight*(R+80.)),YELLOW);
      put(c,line(rect(p-vec2(R-18.,Y),vec2(13.,spread+13.),13.),6.)*step(R+10.,-20.+uLight*(R+80.)),INK);
      /* glasses */
      float gl=max(rect(p-vec2(360.,Y),vec2(34.,230.),20.),max(26.-length((p-vec2(360.-290.,Y))*vec2(1.,.16))+264.,26.-length((p-vec2(360.+290.,Y))*vec2(1.,.16))+264.));
      gl=rect(p-vec2(360.,Y),vec2(30.,225.),24.);
      put(c,ink(gl)*uGlass*.55,WHITE); put(c,line(gl,10.)*uGlass,INK);
      /* a letter, as the eye gets it */
      vec2 q=(P-mix(vec2(1690.,Y),vec2(1500.,640.),uMove))/(1.+1.05*uMove); put(c,ink(circle(q,165.)),WHITE); put(c,line(circle(q,165.),9.),INK);
      float soft=1.+spread*.9, ee=min(rect(q-vec2(-48.,0.),vec2(19.,95.),0.),min(rect(q-vec2(5.,-76.),vec2(72.,19.),0.),min(rect(q-vec2(-5.,0.),vec2(62.,19.),0.),rect(q-vec2(5.,76.),vec2(72.,19.),0.))));
      put(c,1.-smoothstep(-soft,soft,ee),INK);
      return c; }`, { uniforms: { uGrow: 0, uGlass: 0, uLight: 0, uMove: 0 } });
  const retina = F.print(sheet, 'retina', { x: 1000, y: 395, size: 46, font: 'textMed' });
  const sees = F.print(sheet, 'what the child sees', { x: 1690, y: 975, size: 40, font: 'textMed', align: 'center' });
  const long = F.print(sheet, 'longer eye', { x: 1330, y: 1006, size: 46, font: 'textMed' });
  const glass = F.print(sheet, 'lens', { x: 360, y: 1030, size: 46, font: 'textMed', align: 'center' });
  const big = F.print(sheet, 'sharp again', { x: 1500, y: 1000, size: 54, font: 'textMed', align: 'center' }), still = F.print(sheet, 'still long', { x: 880, y: 965, size: 54, font: 'textMed' });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 0], maxWidth: 1500 }), cues = kit.cues(), card = kit.card(S);
  kit.hero(S, () => ({ x: 540, y: 460, w: 900, h: 600 }));
  return {
    portal: card.portal, enter() { cues.reset(); },
    update(s) {
      const c0 = flight.clock(s, 0), c1 = flight.clock(s, 1), c2 = flight.clock(s, 2);
      sheet.u.uLight.value = s.beat > 0 ? 1 : kit.clamp((c0 - .6) / 2.2);
      const grow = s.beat > 1 ? 1 : s.beat === 1 ? kit.ease((c1 - .5) / 3) : 0, gl = s.beat === 2 ? kit.ease((c2 - .5) / 2) : 0;
      const move = s.beat === 2 ? kit.ease((c2 - 2.4) / 1.6) : 0;
      sheet.u.uGrow.value = grow; sheet.u.uGlass.value = gl; sheet.u.uMove.value = move; sees.show(move > 0 ? 0 : 1); big.show(move > .95 ? 1 : 0);
      retina.show(s.beat === 0 && c0 > 2 ? 1 : 0); long.show(grow > .8 ? 1 : 0); glass.show(0); long.show(grow > .8 && move <= 0 ? 1 : 0); still.show(move > .95 ? 1 : 0);
      flight.update(s); kit.tick(S, s, 0);
      cues.update(s, [[s.beat === 1 && c1 > .8, 'whoosh', { gain: .35, pitch: .7 }], [s.beat === 2 && c2 > 1.6, 'clink', { gain: .6 }]]);
    },
    render(target, s) { kit.finish(S, target, s); },
  };
}
