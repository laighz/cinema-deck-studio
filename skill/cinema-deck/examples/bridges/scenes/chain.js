// Why one crack takes a whole bridge: a chain whose links are two bars on a pin. Beat 1: it holds the road. Beat 2: one bar breaks at its eye,
// the other slips off the pin, both halves fall and the road goes with them. Beat 3: the same night, one eye of one bar as large as the frame: the rule that came of it, a light held within arm's length.
// The drawing is ours; two bars per link and no spare are from the facts. x, y in sheet units (1920 x 1080).
(ctx, spec) => {
  const { kit, THREE } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), { clamp } = kit;
  // the pins hang on a curve that rises to the right; the road hangs below them
  const XS = [-190, 190, 590, 990, 1390, 1790, 2190], PIN = XS.map(x => [x, 742 - .000135 * (x + 100) ** 2 + .0 * x]), v = p => `vec2(${p[0].toFixed(1)},${p[1].toFixed(1)})`;
  const machine = F.shader(`
    #define OFF (vec2(58.,-50.)*uPair)
    float bar(vec2 p,vec2 a,vec2 b){ return min(seg(p,a,b,25.),min(length(p-a)-56.,length(p-b)-56.)); }
    void steel(inout vec3 c,vec2 p,float d,vec2 a,vec2 b,vec3 col,float k){ vec2 n=normalize(vec2(a.y-b.y,b.x-a.x)); float s=dot(p-a,n); vec3 q=mix(col,col*.62,smoothstep(2.,30.,s)*.55); q=mix(q,vec3(1.),.35*smoothstep(-8.,-20.,s)); put(c,ink(d-5.),INK); put(c,ink(d),q); }
    void pin(inout vec3 c,vec2 p,vec2 a){ put(c,ink(seg(p,a,a+OFF,25.)),INK); }
    void cap(inout vec3 c,vec2 p,vec2 a){ put(c,ink(length(p-a)-24.),INK); put(c,ink(length(p-a)-18.),RED); put(c,ink(length(p-a-vec2(-5.,-6.))-5.),PINK); }
    // one link: back bar, pins between, front bar
    void link(inout vec3 c,vec2 p,vec2 a,vec2 b,float back,float front){ if(back>.5) steel(c,p,bar(p,a+OFF,b+OFF),a+OFF,b+OFF,BACK,0.); if(front>.5) steel(c,p,bar(p,a,b),a,b,FRONT,1.); }
    void hanger(inout vec3 c,vec2 p,vec2 a,float gone){ put(c,ink(seg(p,a+OFF*.5+vec2(0.,20.),vec2(a.x+OFF.x*.5,905.),6.)),INK); }
    vec3 sheet(vec2 p){ vec3 c=FIELD; float t=uNow; vec2 P[7]=vec2[7](${PIN.map(v).join(',')});
      // printed evening: a moon in dots, hills whose shade is a raster, a river of cut waves, snow
      vec2 w0=p; p.y+=78.; vec2 rs=turn(w0,.42); vec2 dq=mod(rs,15.)-7.5; float dot_=length(dq);
      { float mo=length(w0-vec2(1470.,322.)); put(c,ink(mo-262.),mix(FIELD,SKY,.30)); float sh=sat((dot(w0-vec2(1470.,322.),vec2(.6,.8))+262.)/524.); put(c,ink(max(dot_-9.5*sh,mo-262.)),FIELD); }
      float h1_=w0.y-(842.-70.*sin(w0.x*.0017+.4)-26.*sin(w0.x*.0061)); put(c,ink(-h1_),FIELD*.74); put(c,ink(max(dot_-7.*exp(-max(h1_,0.)*.018),-h1_)),FIELD*1.02);
      float fall=max(t-uS,0.); float surf=984.+9.*sin(w0.x*.021+t*.9)+4.*sin(w0.x*.053-t*1.3);
      // the road: one piece per panel; each piece loses its hold when its pin does, drops and stays lying in the river
      for(int i=0;i<6;i++){ float f=abs(float(i)-2.4), r1=h1(float(i)+3.), g=max(fall-.10-f*.16,0.), D=mix(96.,138.,r1), k=min(g*sqrt(620./D),1.); vec2 m=vec2((P[i].x+P[i+1].x)*.5+29.,922.); vec2 q=turn(p-m-vec2(0.,D*k*k),(float(i)<2.5?1.:-1.)*k*k*(.07+.20*h1(float(i)*3.+1.))); float w=200.; put(c,ink(rect(q,vec2(w,20.),0.)),INK); put(c,ink(rect(q-vec2(0.,-15.),vec2(w,4.),0.)),FRONT); for(int n=0;n<5;n++){ float kx=(float(n)-2.)*80.; put(c,line(seg(q,vec2(kx-40.,20.),vec2(kx,58.),0.),6.),INK); put(c,line(seg(q,vec2(kx,58.),vec2(kx+40.,20.),0.),6.),INK); } put(c,line(seg(q,vec2(-w,58.),vec2(w,58.),0.),7.),INK);
        float hit=g-sqrt(D/620.)*.72; if(hit>0.&&hit<1.1){ for(int n=0;n<14;n++){ float e=float(n)-6.5, a=e*.15+.25*(h1(float(n+i*7))-.5), v=230.+330.*h1(float(n*3+i)); vec2 b=vec2(m.x+e*27.+sin(a)*v*hit,surf+78.-cos(a)*v*hit+470.*hit*hit); put(c,ink(length((p-b)*vec2(1.,.55))-(4.+9.*h1(float(n*5+i)))*(1.-hit*.8)),WHITE); } } }
      { float d=surf-w0.y; put(c,ink(d)*.90,FIELD*.50); put(c,ink(abs(d+3.)-2.2),mix(FIELD,SKY,.75)); for(int n=0;n<4;n++){ float y=1006.+float(n)*21.+5.*sin(w0.x*.028+float(n)*2.1+t*.7); float gap=sin(w0.x*.0105+float(n)*1.9)-.15; put(c,ink(max(abs(w0.y-y)-2.2,-gap*60.)),mix(FIELD,SKY,.42)); } }
      // each half of the chain turns about its far end once the middle link is gone
      float aL=uSwing.x, aR=uSwing.y; vec2 L=turn(p-P[0],-aL)+P[0], R=turn(p-P[6],-aR)+P[6];
      for(int i=0;i<2;i++){ hanger(c,L,P[i+1],0.); } for(int i=3;i<6;i++) hanger(c,R,P[i],0.);
      // right half
      for(int i=6;i>3;i--){ pin(c,R,P[i]); } pin(c,R,P[3]); for(int i=5;i>2;i--) if(i>2) link(c,R,P[i],P[i+1],1.,0.); 
      // the middle link: P[2] - P[3]. dogbones that stay on the left pin; the front one is torn through its right eye
      vec2 M=turn(L-P[2],-uSlip.y)+P[2], N=turn(L-P[2],-uSlip.x)+P[2]; for(int i=0;i<2;i++) link(c,L,P[i],P[i+1],1.,0.); pin(c,L,P[1]); pin(c,L,P[2]); { vec2 a=P[2]+OFF,b=P[3]+OFF; steel(c,M-vec2(uGap.y,0.),bar(M-vec2(uGap.y,0.),a,b),a,b,BACK,0.); float eye=length(M-vec2(uGap.y,0.)-b)-26.; put(c,ink(eye)*step(.5,uGap.y),INK); }
      if(t<uS+.02) pin(c,p,P[3]); for(int i=5;i>2;i--) link(c,R,P[i],P[i+1],0.,1.); for(int i=0;i<2;i++) link(c,L,P[i],P[i+1],0.,1.);
      { vec2 a=P[2],b=P[3]; vec2 q=N-vec2(uGap.x,0.); float cut=dot(q-b,normalize(b-a))-(6.+7.*sin(q.y*.19)+4.*sin(q.y*.43)); float d=bar(q,a,b); float whole=uGap.x<-.01||t>=uB?max(d,cut+3.):d; steel(c,q,whole,a,b,FRONT,1.);
        if(t>=uB){ vec2 r=R; float cr=dot(r-b,normalize(b-a))-(6.+7.*sin(r.y*.19)+4.*sin(r.y*.43)); steel(c,r,max(max(bar(r,a,b),-cr+3.),length(r-b)-60.),a,b,FRONT,1.); }
        else if(uCrack>0.){ vec2 r=q-b; float cr=abs(r.x-(6.+7.*sin(q.y*.19)+4.*sin(q.y*.43))); put(c,ink(cr-2.6*uCrack)*step(r.y,-20.)*step(-57.,r.y)*step(d,0.),RED); } }
      for(int i=0;i<3;i++) cap(c,L,P[i]); for(int i=3;i<7;i++) cap(c,R,P[i]);
      // the instant of the break: a short flash of lines around the eye
      if(t>uB&&t<uB+.30){ float s=(t-uB)/.30; vec2 e=p-P[3]; float r=length(e),a=atan(e.y,e.x); float ray=smoothstep(.93,.97,cos(a*13.+1.)); put(c,ray*ink(abs(r-90.-150.*s)-46.*(1.-s)),WHITE); }
      // snow in front of everything, cut from paper
      for(int n=0;n<2;n++){ float z=1.+float(n)*.7; vec2 q=w0*z+vec2(26.*sin(w0.y*.006+float(n)),-(uClock*46.+300.*float(n))*z); vec2 id=floor(q/210.); vec2 o2=vec2(h1(id.x*7.1+id.y*31.7),h1(id.x*13.3+id.y*5.9+3.))*.7+.15; float r=length(q-(id+o2)*210.); put(c,ink((r-(4.+3.*h1(id.x+id.y*17.))*z*smoothstep(-60.,60.,rect(w0-vec2(480.,220.),vec2(600.,230.),0.)))/z)*step(.35,h1(id.x*3.3+id.y*11.1))*step(-60.,rect(w0-vec2(480.,220.),vec2(600.,230.),0.)),WHITE); }   /* the headline keeps its field free */
      return c; }`.replace(/\bFIELD\b/g, 'vec3(.055,.215,.52)').replace(/\bFRONT\b/g, 'PAPER').replace(/\bBACK\b/g, 'SKY'),
    { uniforms: { uNow: 0, uClock: 0, uB: 1.5, uS: 2.15, uSwing: new THREE.Vector2(), uSlip: new THREE.Vector2(), uGap: new THREE.Vector2(), uCrack: 0, uPair: 1 } });
  // beat 3: the same night, the same bar, now as large as the frame: a torch in profile, its cone, and the eye with a crack from the hole to the rim. The way between them is the rule
  const near = F.shader(`
    float torch(vec2 p){ float body=rect(p-vec2(150.,0.),vec2(190.,47.),12.); float neck=max(abs(p.y)-mix(47.,92.,sat((p.x-330.)/90.)),max(330.-p.x,p.x-420.)); float head=rect(p-vec2(455.,0.),vec2(42.,96.),12.); return min(body,min(neck,head)); }
    vec3 sheet(vec2 p){ vec3 c=NIGHT; vec2 T=vec2(110.,772.), E=vec2(1452.,772.), q=p-T; vec2 dq=mod(turn(p,.42),15.)-7.5; float dot_=length(dq);
      { float mo=length(p-vec2(1610.,250.)); put(c,ink(mo-205.),mix(NIGHT,SKY,.22)); float sh=sat((dot(p-vec2(1610.,250.),vec2(.6,.8))+205.)/410.); put(c,ink(max(dot_-9.5*sh,mo-205.)),NIGHT); }
      float hill=p.y-(905.-60.*sin(p.x*.0021+1.)-20.*sin(p.x*.0083)); put(c,ink(-hill),NIGHT*.62); put(c,ink(max(dot_-7.*exp(-max(hill,0.)*.02),-hill)),NIGHT);
      float x0=497., wide=mix(88.,470.,sat((q.x-x0)/1330.)), cone=max(abs(q.y)-wide,x0-q.x), in_=ink(cone)*uOn; vec3 beam=mix(vec3(1.,.80,.17),vec3(.90,.58,.03),sat((q.x-x0)/1250.)); put(c,in_,beam);
      put(c,in_*ink(dot_-6.5*sat((q.x-x0-420.)/900.)),vec3(.80,.46,.02));   /* the light gets thinner in dots, too */
      // the eye of the bar: outline, face, a shade along the lower edge, the pin with its red cap
      vec2 u=p-E; float bar=seg(p,E,E+vec2(900.,-54.),112.), eye=length(u)-238., k=sat(.5+.5*(bar-eye)/110.), d=mix(bar,eye,k)-110.*k*(1.-k); vec3 on=mix(PAPER,PAPER*.66,smoothstep(20.,170.,dot(u,vec2(.25,.97)))), off_=mix(NIGHT*1.9,NIGHT*1.1,smoothstep(-120.,160.,u.y)); vec3 face=mix(off_,on,in_); put(c,ink(d-9.),INK); put(c,ink(d),face); put(c,ink(max(d+13.,-(d+19.)))*step(u.y,-20.),mix(NIGHT*2.6,WHITE,in_));
      { vec2 r=u-vec2(330.,-20.); for(int n=0;n<3;n++){ float w=length(r-vec2(float(n)*150.,-float(n)*9.)); put(c,ink(w-21.),INK); put(c,ink(w-15.),mix(NIGHT*1.6,PAPER*.80,in_)); } }
      put(c,ink(length(u)-116.),INK); put(c,ink(length(u)-104.),mix(RED*.28,RED,in_)); put(c,ink(length(u)-62.),mix(INK,RED*.70,in_)); put(c,ink(length(u-vec2(-34.,-38.))-13.),mix(NIGHT*2.,PINK,in_));
      // the crack: from the hole to the rim, on the side where the light comes from
      vec2 v=normalize(vec2(-.80,-.60)); float s=dot(u,v), w=dot(u,vec2(-v.y,v.x)), z=9.*sin(s*.085)+5.*sin(s*.21+1.); float g=(s-112.)/128.; float cr=abs(w-z)-(3.+8.*(1.-g)); put(c,ink(max(max(cr-7.,112.-s),s-112.-128.*uSee))*ink(d+1.)*step(.02,uSee),INK); put(c,ink(max(max(cr,112.-s),s-112.-128.*uSee))*ink(d+1.)*step(.02,uSee),RED);
      vec3 tc=vec3(1.,.78,.14); float t=torch(q); put(c,ink(t-8.),INK); put(c,ink(t),tc); put(c,ink(max(t,-(q.y-18.)))*.9,tc*.60); put(c,ink(rect(q-vec2(120.,-47.),vec2(34.,9.),6.)),INK); for(int i=0;i<6;i++) put(c,ink(rect(q-vec2(-10.+float(i)*26.,0.),vec2(4.,38.),4.)),vec3(.10,.08,.05)); put(c,ink(rect(q-vec2(492.,0.),vec2(9.,88.),4.)),mix(vec3(.25,.22,.16),vec3(1.,.96,.80),uOn));
      for(int n=0;n<2;n++){ float z2=1.+float(n)*.7; vec2 y=p*z2+vec2(26.*sin(p.y*.006+float(n)),-(uClock*46.+300.*float(n))*z2); vec2 id=floor(y/210.); vec2 o2=vec2(h1(id.x*7.1+id.y*31.7),h1(id.x*13.3+id.y*5.9+3.))*.7+.15; float r=length(y-(id+o2)*210.), free=smoothstep(-40.,60.,rect(p-vec2(480.,270.),vec2(520.,230.),0.))*smoothstep(-10.,50.,rect(p-vec2(900.,772.),vec2(270.,50.),0.)); put(c,ink((r-(4.+3.*h1(id.x+id.y*17.))*z2*free)/z2)*step(.35,h1(id.x*3.3+id.y*11.1))*step(.05,free),WHITE); }
      return c; }`.replace(/\bNIGHT\b/g, 'vec3(.016,.062,.165)'), { uniforms: { uOn: 0, uSee: 0, uClock: 0 } });
  const span = F.print(near, 'arm’s length', { x: 900, y: 741, size: 60, font: 'displayBold', c: '#141008', align: 'center' });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 1], maxWidth: 1000 }), cue = kit.cues(); let near_ = false; kit.hero(S, () => near_ ? { x: 110, y: 410, w: 1700, h: 660 } : { x: 700, y: 420, w: 1000, h: 480 });
  const fall = t => { const g = Math.max(0, t); return 1 - Math.exp(-g * 1.5) * (Math.cos(g * 3.1) + .30 * Math.sin(g * 3.1)); };
  return { enter() { cue.reset(); },
    update(state) {
      flight.update(state); const t = flight.time(state, 1) * (state.beat > 0 || (state.p[1] ?? 0) > 0 ? 1 : 0), u = machine.u, B = u.uB.value, SL = u.uS.value, f = t - SL; near_ = state.beat > 1;
      u.uNow.value = t; u.uClock.value = near.u.uClock.value = state.t ?? 0; u.uCrack.value = clamp(((state.p[0] ?? 0) - .74) / .2); u.uPair.value = kit.ease(clamp(((state.p[0] ?? 0) - .14) / .34));   // one bar becomes two: that is the claim
      const g = Math.max(0, f); u.uSwing.value.set(-.215 * fall(f * 1.15), .27 * fall(f * 1.02)); u.uSlip.value.set(-.34 * fall((t - B) * 1.6) - .42 * fall(f * 1.3), -.86 * fall(f * 1.4)); u.uGap.value.set(t > B ? -10 : 0, 0);
      const on = flight.clock(state, 2); near.u.uOn.value = on > .45 ? (on < .53 ? .5 : on < .60 ? .15 : 1) : 0; near.u.uSee.value = kit.smooth(clamp((on - 2.2) / .6)); span.show(kit.smooth(clamp((on - 1.) / .7)), { style: 'fade' });
      cue.update(state, [[(state.p[0] ?? 0) > .16, 'cluck', { gain: .5 }], [(state.p[0] ?? 0) > .74, 'tick', { gain: .4 }], [t > B, 'snap', { gain: .9 }], [t > SL, 'cluck', { gain: .7, pitch: .6 }], [f > .7, 'thud', { gain: .8, pitch: .6 }], [on > .45, 'switch', { gain: .8 }]]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); } };
}
