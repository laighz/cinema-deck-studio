// A builder's blueprint as a test. Beat 1: the ground of the drawing tips like a tray, the drawn house slides off its foundation and comes to rest beside it
// (a sideways push one can see, not a calculation). Beat 2: the plan of the same house, 60 by 30 feet, and one bolt every six feet along the edge: `bolts` of
// them, counted by the drawing itself. Beat 3: the same slope, much steeper, and the house stays on. White lines on blue; only the bolts have a colour.
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, N = o.bolts || 30, S = kit.stage({ palette: 'studio' }), { clamp, ease } = kit;
  const F = kit.flat(S, { palette: { paper: '#eef3f6', ink: '#0d2c4e', blue: '#17446f', white: '#eef4f8', yellow: '#ffc93c', sky: '#2c628f', grey: '#8fb0c9', red: '#ff7a59' } });
  const BASE = `
    vec3 blue(vec2 p){ vec3 c=BLUE*(.93+.12*noise(p*.004)+.05*noise(p*.09)); vec2 g=abs(fract(p/40.)-.5)*40.; c=mix(c,SKY,.34*ink(min(20.-max(g.x,g.y),1e3)-.6)); g=abs(fract(p/200.)-.5)*200.; return mix(c,SKY,.55*ink(100.-max(g.x,g.y)-.9)); }
    void ln(inout vec3 c,float d,float w){ put(c,line(d,max(w,U*1.1)),WHITE); }`;
  const HOUSE = BASE + `
    /* the house from the front; u from its left corner, v up from the bottom of the wooden beam; 616 wide */
    void house(inout vec3 c,vec2 q){ float hw=308.,x=q.x-hw,ax=abs(x),y=q.y; float wall=max(ax-hw,max(-y,(y-232.-(hw-ax)*.80)*.78)); vec3 fill=BLUE*1.16+.012; put(c,ink(wall),fill);
      put(c,ink(wall+4.)*(1.-step(.5,0.))*line(abs(fract(y/17.)-.5)*17.-8.5,1.5)*.55*step(18.,y),WHITE); 
      float rf=abs((y-232.-(hw-ax)*.80)*.78-6.)-7.; rf=max(rf,ax-hw-34.); put(c,ink(rf),fill*1.05); ln(c,rf,4.); ln(c,wall,5.);
      for(int i=0;i<3;i++){ vec2 m=i==2?vec2(0.,335.):vec2(i==0?-212.:212.,138.); float w=rect(vec2(x,y)-m,vec2(36.,i==2?36.:55.),0.); put(c,ink(w-8.),fill); ln(c,w-8.,2.5); put(c,ink(w),BLUE*.80); ln(c,w,4.); ln(c,max(min(abs(x-m.x),abs(y-m.y)),w),2.5); }
      float d=rect(vec2(x,y-91.),vec2(34.,73.),0.); put(c,ink(d-8.),fill); ln(c,d-8.,2.5); put(c,ink(d),BLUE*.80); ln(c,d,4.); ln(c,circle(vec2(x-22.,y-86.),4.),3.); float hd=max(max(abs(x)-80.,-(y-186.)),(y-186.-(80.-ax)*.52)*.88); put(c,ink(hd),fill); ln(c,hd,4.);
      float b=max(ax-hw,max(-y,y-16.)); put(c,ink(b),fill*1.1); ln(c,b,4.5); put(c,ink(b+3.)*line(abs(fract((x+y*.6)/26.)-.5)*26.-13.,1.8)*.8,WHITE); }
    /* ground and foundation; origin: the middle of the foundation on the ground line, y up */
    void ground(inout vec3 c,vec2 q){ float g=q.y; put(c,ink(max(g,-g-1400.))*.0,INK); float e=ink(g); put(c,e,BLUE*.84); put(c,e*line(abs(fract((q.x+q.y)/34.)-.5)*34.-17.,1.8)*.40*smoothstep(-120.,-6.,g),WHITE); ln(c,g,5.);
      float ft=min(rect(q-vec2(0.,-20.),vec2(300.,80.),0.),1e3), in_=rect(q-vec2(0.,-20.),vec2(268.,130.),0.); float w=max(ft,-in_); w=min(w,rect(vec2(abs(q.x)-284.,q.y+112.),vec2(44.,14.),0.)); put(c,ink(max(in_,-q.y))*.0,BLUE); put(c,ink(w),BLUE*1.35+.03); put(c,ink(w+2.)*step(.62,noise(q*.35))*.45,WHITE); ln(c,w,4.5); }`;
  const HO = 60;   // the foundation stands 60 above the ground
  const tray = HOUSE + `
    vec3 sheet(vec2 p){ vec3 c=blue(p); vec2 q=turn(p-uAt,uTilt)/uZoom; q.y=-q.y; ground(c,q);
      /* the house: it slides, and when its middle has passed the edge of the concrete it tips until its corner stands on the ground */
      vec2 h=q-vec2(308.,${HO}.); h=turn(h,-uTip); h.x+=616.-uSlide; 
      if(uBolt>.0){ house(c,h); for(int i=0;i<2;i++){ float s=i==0?-1.:1.; vec2 b=q-vec2(s*284.,${HO}.); float rod=rect(b-vec2(0.,-28.),vec2(4.5,62.),0.); rod=min(rod,rect(b-vec2(7.,-88.),vec2(11.,4.5),0.)); put(c,ink(rod-3.),BLUE); put(c,ink(rod),YELLOW); float nt=min(rect(b-vec2(0.,27.),vec2(12.,8.),1.),rect(b-vec2(0.,18.),vec2(19.,3.),0.)); put(c,ink(nt-3.),BLUE); put(c,ink(nt),YELLOW); } }
      else { house(c,h); }
      return c; }`;
  const plan = BASE + `
    const float F1=29.; const vec2 A=vec2(34.,38.), Z=vec2(1740.,870.);   /* one foot = 29 units */
    vec2 spot(float i){ float s=i*6.+3.; if(s<60.) return vec2(s,0.); s-=60.; if(s<30.) return vec2(60.,s); s-=30.; if(s<60.) return vec2(60.-s,30.); return vec2(0.,90.-s-0.-0.+0.-60.+0.); }
    vec3 sheet(vec2 p){ vec3 c=blue(p); vec2 q=p-A; float o=rect(q-Z*.5,Z*.5,0.), w=abs(o+9.)-9.; put(c,ink(o)*.10,WHITE); /* joists */ put(c,ink(max(o+20.,.0))*line(abs(fract(q.x/40.)-.5)*40.-20.,1.4)*.16,WHITE); put(c,ink(w),BLUE*1.32+.03); ln(c,o,5.); ln(c,o+18.,3.);
      /* the front steps at the lower long side */ for(int i=0;i<3;i++){ float s=rect(q-vec2(870.,870.+10.*float(i)+10.),vec2(70.,10.),0.); put(c,ink(s),BLUE*1.2); ln(c,s,2.5); }
      float side=min(min(q.x,Z.x-q.x),min(q.y,Z.y-q.y)); if(side<70.){ for(int k=0;k<30;k++){ float i=float(k); vec2 b=q-spotAt(i)*F1; if(dot(b,b)>5200.) continue; float t=(uGo*31.5-i)/1.5; if(t<=0.){ put(c,line(circle(b,7.),2.),WHITE); continue; } float e=ease(min(t*1.2,1.)), z=mix(2.1,1.,e); b/=z; float a=(1.-e)*2.6; put(c,ink(circle(b,27.)*z)*min(1.,t*3.),BLUE*.7); put(c,line(circle(b,24.)*z,3.),YELLOW); vec2 r=turn(b,a); float hx=ngon(r,6.,18.)*z; put(c,ink(hx),YELLOW); put(c,ink(circle(b,8.)*z),BLUE*.75); } }
      return c; }`.replace('vec2 spot(float i)', 'vec2 spotOld(float i)').replace('vec3 sheet(vec2 p)', 'vec2 spotAt(float i){ float s=i*6.+3.; if(s<60.) return vec2(s,30.-.3); if(s<90.) return vec2(60.-.3,30.-(s-60.)); if(s<150.) return vec2(60.-(s-90.),.3); return vec2(.3,s-150.); }\n    vec3 sheet(vec2 p)');
  const u0 = { uAt: { value: new ctx.THREE.Vector2(1290, 800) }, uTilt: 0, uTip: 0, uSlide: 0, uZoom: 1.12, uBolt: 0 };
  const a = F.shader(tray, { uniforms: u0, slot: { x: 110, y: 690, w: 480, h: 270, tilt: 0 } }), b = F.shader(plan, { uniforms: { uGo: 0 }, slot: { x: 1240, y: 400, w: 440, h: 247.5, tilt: 0 } });
  const c = F.shader(tray, { uniforms: { uAt: { value: new ctx.THREE.Vector2(1350, 940) }, uTilt: 0, uTip: 0, uSlide: 0, uZoom: 1.38, uBolt: 1 } });
  const flight = F.flight(spec.beats, { sheets: [0, 1, 2], maxWidth: 900 }), cue = kit.cues(), DEG = Math.PI / 180;
  kit.hero(S, () => ({ x: 900, y: 240, w: 900, h: 760 }));
  return { enter() { cue.reset(); }, update(state) { flight.update(state); kit.tick(S, state, 0); const t0 = flight.clock(state, 0), t1 = flight.clock(state, 1), t2 = flight.clock(state, 2);
      const tilt = 13 * ease(clamp((t0 - .8) / 3)), s = clamp((t0 - 3.1) / 1.7), slide = 372 * s * s, tip = slide > 290 ? Math.asin(Math.min(1, HO / slide)) * kit.smooth(clamp((slide - 290) / 82)) : 0;
      a.u.uTilt.value = tilt * DEG; a.u.uSlide.value = slide; a.u.uTip.value = tip; b.u.uGo.value = clamp((t1 - .3) / 5.2);
      const steep = 22 * ease(clamp((t2 - .5) / 3.4)) + 1.2 * Math.exp(-Math.max(0, t2 - 3.9) * 3) * Math.sin(Math.max(0, t2 - 3.9) * 22); c.u.uTilt.value = steep * DEG;
      cue.update(state, [[t0 > .8, 'creak', { gain: .4 }], [t0 > 3.1, 'rocks', { gain: .4 }], [t0 > 4.7, 'thud', { gain: .8 }], ...Array.from({ length: N }, (_, i) => [t1 > .3 + (i + 1.2) / 31.5 * 5.2, i === N - 1 ? 'snap' : 'tick', { gain: .35, pitch: 1 + (i % 2) * .12 }]), [t2 > .5, 'creak', { gain: .5 }], [t2 > 3.9, 'creak', { gain: .4, pitch: .7 }]]); },
    render(target, state) { kit.finish(S, target, state); } };
}
