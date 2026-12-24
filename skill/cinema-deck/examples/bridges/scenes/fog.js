// Morning on the Golden Gate Bridge. 1 unit = 1 metre: towers 1,280 m apart and 227 m high, road 27.4 m wide and 75 m above the water.
// Beat 1: on the walkway, inside the fog. Beat 2: up through it, two towers stand in a sea of cloud. Beat 3: straight down on the middle
// of the road, which swings to the side by `swing` feet; a dashed line stays where its edge was. The swing is drawn to scale.
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'dawn' }), caps = kit.captions(S, spec.beats), FT = .3048, SWING = (o.swing || 27.7) * FT;
  const U = { uSwing: 0, uUp: 0, uTop: 0, uMark: 0, uFar: 0 };
  const W = kit.world(S, { quality: .6, skins: ['asphalt', 'flaked', 'concrete'], uniforms: U, glsl: { map: `
    uniform float uSwing,uUp,uTop,uMark,uFar; const float DECK=75.,HALF=13.7,TOWER=640.,PITCH=15.24; float gM;
    float sway(float z){ float k=z/TOWER; return uSwing*max(1.-k*k,0.); }
    float cableY(float z){ float a=abs(z); float k=a/TOWER; return a<TOWER?DECK+4.+(227.-DECK-4.)*k*k:mix(227.,DECK,(a-TOWER)/343.)-10.*sin(sat((a-TOWER)/343.)*3.14159); }
    float tower(vec3 p,float px,bool fine){ vec3 q=vec3(abs(p.x),p.y,abs(abs(p.z)-TOWER)); float bb=length(max(q-vec3(20.,230.,9.),0.)); if(bb>12.) return bb+1.;
      float st=floor(sat((q.y-DECK)/152.)*3.99); vec2 h=vec2(5.1-.62*st,8.-1.05*st); vec2 e=vec2(q.x-HALF,q.z); float leg=max(box2(e,h),q.y-227.);
      if(fine){ float f=1.-smoothstep(.15,.7,px); vec2 g=vec2(abs(mod(e.x+50.,3.1)-1.55),abs(mod(e.y+50.,3.1)-1.55)); leg=max(leg,-max(min(g.x-.55,g.y-.55),-(box2(e,h)+.45)*1.)*1.)+0.*f; float joint=abs(mod(q.y,12.)-6.); leg+=.0; }
      float d=leg; float lv=1e3; for(int i=0;i<4;i++){ float f=float(i); float y=DECK+34.+f*38.6-f*f*.6,hh=7.4-1.0*f; float a=(HALF-4.)-q.x; float arch=3.6*exp(-max(a,0.)*.42); float b=max(max(abs(q.y-y)-hh-arch*step(q.y,y),q.z-(4.6-.7*f)),q.x-HALF); if(fine) b=max(b,-max(max(abs(q.y-y)-hh+1.5,-(q.z-(4.1-.7*f))),abs(mod(q.x+30.,2.6)-1.3)-.8)); lv=min(lv,b); } d=min(d,lv);
      float cap=max(box2(e,h*.62),q.y-230.5); return min(d,cap)*.8; }
    float map(vec3 p,float px,bool fine){ gM=0.; float d=tower(p,px,fine); p.x-=sway(p.z); float ax=abs(p.x), az=abs(p.z);
      // cables and hangers
      if(ax<22.&&uFar<.5){ float cy=cableY(p.z); float sl=az<TOWER?2.*(227.-DECK-4.)*az/(TOWER*TOWER):.45; float c=length(vec2(ax-HALF,(p.y-cy)/sqrt(1.+sl*sl)))-.47; d=min(d,c); float hz=mod(p.z+PITCH*.5,PITCH)-PITCH*.5; float h=max(length(vec2(ax-HALF,abs(hz)-.22))-max(.04,px*.35),max(p.y-cy,DECK-p.y)); if(az<TOWER+320.) d=min(d,h*.95); float band=max(length(vec2(ax-HALF,(p.y-cy)))-.62,abs(hz)-.5); d=min(d,band*.8); }
      else if(uFar<.5) d=min(d,ax-HALF-1.);   // from outside, no step may jump over the plane of the hangers
      // the road and what carries it
      float y=p.y-DECK; vec2 s=vec2(ax,y); float road=max(max(ax-HALF+.5,y),-y-.9); if(road<d){ d=road; gM=1.; }
      float walk=max(abs(ax-11.9)-1.5,abs(y-.12)-.14); if(walk<d){ d=walk; gM=2.; }
      float side=ax-HALF; float top=max(abs(side)-.42,abs(y-.05)-.55), bot=max(abs(side)-.42,abs(y+7.)-.5); float m=mod(p.z+3.81,7.62)-3.81; float post=max(max(abs(m)-.26,abs(side)-.32),abs(y+3.4)-3.6); float dg=max(max(abs(abs(m)*.94-(y+7.)*.52)*.88-.24,abs(side)-.3),abs(y+3.4)-3.6); float tr=min(min(top,bot),min(post,dg)); float cross_=max(max(abs(m)-.35,ax-HALF),abs(y+2.)-1.2); tr=min(tr,cross_); if(tr<d){ d=tr; gM=0.; }
      // the rail in front of the walkway
      float r=ax-13.2; float rail=max(abs(r)-.10,abs(y-1.36)-.07); rail=min(rail,max(abs(r)-.06,abs(y-.36)-.05)); float pk=mod(p.z+.095,.19)-.095; if(px<.09) rail=min(rail,max(max(abs(r)-.022,abs(pk)-.022),abs(y-.85)-.5)); float rp=mod(p.z+1.905,3.81)-1.905; rail=min(rail,max(max(abs(r)-.09,abs(rp)-.09),abs(y-.75)-.75)); rail=min(rail,max(abs(ax-10.45)-.12,abs(y-.35)-.4)); if(rail<d){ d=rail; gM=0.; }
      // lamps
      float lz=mod(p.z+22.86,45.72)-22.86; float lx=ax-10.6; float pole=max(length(vec2(lx,lz))-.12+.004*y,abs(y-4.6)-4.7); float arm=max(length(vec2(lz,y-9.2-.35*sin(sat(-lx/2.4)*3.14)))-.08,abs(lx+1.15)-1.25); float hd=box(vec3(lx+2.3,y-8.95,lz),vec3(.24,.32,.2),.05); pole=min(min(pole,arm),hd); if(pole<d){ d=pole; gM=hd<=pole?3.:0.; }
      return d; }`,
  world: `
    // cables and hangers from far away: thinner than a pixel, so they are not marched but cut exactly. Each side of the bridge is a plane; where the ray
    // meets it, the distance to the curve and to the next hanger says how much of the pixel they cover, and the dice of the frame decide
    float wires(vec3 ro,vec3 rd,float px,float dice,out vec3 n){ float best=1e6; n=vec3(1.,0.,0.); for(int i=0;i<2;i++){ float x=(i==0?HALF:-HALF); float t=(x-ro.x)/(abs(rd.x)<1e-5?1e-5:rd.x); if(t<=0.||t>best||t>3200.) continue; vec3 h=ro+rd*t; float az=abs(h.z); if(az>TOWER+343.||h.y>232.||h.y<60.) continue; float w=px*t*.5;
        float sl=az<TOWER?2.*(227.-DECK-4.)*h.z/(TOWER*TOWER):-.44*sign(h.z); vec3 u=normalize(vec3(0.,sl,1.)),k=cross(u,rd); float cy=cableY(h.z); float d=abs((h.y-cy)*k.y)/max(length(k),1e-4); float cov=sat((.47+w-d)/(2.*w)); if(d<.47+w) cov=max(cov,sat(.94/(2.*w))*step(d,w+.47));
        float dz=mod(h.z+PITCH*.5,PITCH)-PITCH*.5; float e=abs(dz*rd.x)/max(length(rd.xz),1e-4); float hc=h.y<cy&&h.y>DECK?sat((.16+w-e)/(2.*w))*min(1.,.32/(2.*w)+.22):0.; cov=max(cov,hc); if(cov>dice){ best=t; n=normalize(vec3(sign(ro.x)*.55,.75,-.3)); } } return best; }
    vec3 sky(vec3 d){ float s=max(dot(d,uSun),0.),y=max(d.y,0.); vec3 c=mix(vec3(1.02,.70,.50),vec3(.44,.56,.70),smoothstep(0.,.24,y)); c=mix(c,vec3(.13,.27,.52),smoothstep(.16,.62,y)); c+=vec3(1.,.62,.32)*(pow(s,7.)*.42+pow(s,90.)*.7)+vec3(1.,.85,.6)*smoothstep(.99955,.9998,s)*18.; vec2 q=d.xz/(y+.16); float ci=smoothstep(.50,.80,nz(vec3(q*vec2(.7,2.4),3.)).x*.6+nz(vec3(q*vec2(2.1,6.),5.)).y*.4); c=mix(c,vec3(1.05,.86,.76),ci*.42*smoothstep(.02,.2,y)); return c; }
    const vec3 SUNC=vec3(1.,.74,.48)*5.2;
    // the top of the fog: a landscape of its own, slowly rolling
    float topY(vec2 p){ vec2 q=p+vec2(uT*1.6,uT*.5); return 128.+30.*(nz(vec3(q*.0042,1.)).x-.5)*2.+16.*(nz(vec3(q*.0125,uT*.01+4.)).y-.5)*2.; }
    float cloud(vec3 p,bool fine){ float k=topY(p.xz)-p.y; if(k<-26.) return 0.; vec3 q=p+vec3(uT*1.8,0.,uT*.6); float n=nz(q*.033).x*.6+nz(q*.085).y*.28; if(fine) n+=nz(q*.21).z*.14; else n+=.07; return sat((k+(n-.52)*58.)/16.); }
    // shadow of the towers and of the fog itself on the fog
    float behind(vec3 p){ float a=1.; for(int i=0;i<2;i++){ float z=(i==0?-TOWER:TOWER); float t=(z-p.z)/uSun.z; if(t<0.) continue; vec3 q=p+uSun*t; float w=1.5+t*.012; float e=abs(q.x)-HALF; float leg=smoothstep(w,-w,abs(e)-4.4); float bar=smoothstep(w,-w,abs(q.x)-HALF)*smoothstep(.55,.35,abs(fract((q.y-DECK-14.)/38.6)-.5+.0)); a*=1.-max(leg,bar*.8)*smoothstep(229.,225.,q.y)*.85; } return a; }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=uTop>.5?160.:3200.; float t=march(ro,rd,.2,far,px,uTop>.5?110:150,.9); vec3 p=ro+rd*t; bool hit=t<far&&t<(rd.y<-1e-3?-ro.y/rd.y:1e6); if(!hit) t=far; /* nothing is seen below the water */ vec3 c; bool wire=false; vec3 wn; if(uFar>.5){ float tw=wires(ro,rd,px,fract(j*7.31+.37),wn); if(tw<t){ t=tw; p=ro+rd*t; hit=true; wire=true; } } float sunK=mix(.0,1.,smoothstep(.1,.8,uUp));
      if(hit){ vec3 n=normal(p,max(px*t,.01)); map(p,px*t,true); float m=gM; float ao=occlusion(p,n,uTop>.5?1.2:2.5); if(wire){ n=wn; ao=1.; m=0.; } vec3 q=p; q.x-=sway(p.z); float y=q.y-DECK;
        float rough=.46; vec3 ng=n; vec3 red=vec3(.56,.060,.026)*(.82+.36*nz(q*vec3(.7,.25,.7)).x); red=mix(red,vec3(.25,.045,.02),.35*smoothstep(.55,.8,nz(q*vec3(.9,.12,.9)+7.).y)); vec3 al=red;
        // painted steel: the scan gives stains and small blisters, the paint its colour; at worn edges and under them rust comes through
        if(m==0.&&!wire){ Skin s=skin(1,q,n,rd,px*t,1.6,.5); float g=dot(s.col/sMean[1],vec3(.333)); float e=edge(p,n,.05); float ru=smoothstep(.30,.62,(s.col.r-s.col.b)*1.5+e*.30-.12+.5*(nz(q*vec3(.8,.3,.8)+3.).x-.5)); al=mix(red*mix(1.,g,.55),vec3(.17,.055,.022)*(.6+.8*g),ru*.75); rough=mix(.40,.85,ru); n=s.n; }
        if(m==1.){ Skin s=skin(0,q,n,rd,px*t,4.,1.3); n=s.n; al=vec3(.115,.117,.120)*clamp(s.col/sMean[0],.35,2.2)*(.72+.56*nz(q*.35).x); rough=.74-.25*s.h; float h=s.h; float la=abs(q.x); float track=smoothstep(.55,.1,abs(abs(mod(la,3.05)-1.525)-.75)); al*=1.-.22*track; float ln=mod(la+.0,3.05); ln=min(ln,3.05-ln); float dashy=step(fract(q.z/12.),.30); float fw=px*t; float gone=smoothstep(.30,.62,nz(q*vec3(2.1,1.,2.1)).x*.7+.3*nz(q*9.).y-h*.7+.08); al=mix(al,vec3(.62,.60,.55),smoothstep(.09+fw,.09,ln)*(la<1.?1.:dashy)*step(la,9.)*(1.-.45*gone)); if(la<.5) al=mix(al,vec3(.72,.44,.06),smoothstep(.12+fw,.12,abs(la-.16))*(1.-.30*gone)); al=mix(al,vec3(.06),smoothstep(.10+fw,.05,abs(mod(q.z+7.62,15.24)-7.62))*.7); }
        if(m==2.){ Skin s=skin(2,q,n,rd,px*t,2.6,1.2); n=s.n; al=vec3(.30,.285,.27)*clamp(s.col/sMean[2],.3,2.)*(.75+.5*nz(q*vec3(1.3,1.,1.3)).x); al*=1.-.55*smoothstep(.035+px*t,.02,abs(mod(q.z+1.5,3.)-1.5)); rough=.66-.3*s.h; } if(m==3.) al=vec3(.9,.75,.5);
        float nl=max(dot(n,uSun),0.); float sh=nl>0.?shadow(p+ng*.05,uSun,.15,uTop>.5?60.:160.,uTop>.5?26.:20.,j):0.; if(wire) sh=1.; 
        vec3 sk=mix(vec3(.62,.66,.70),vec3(.50,.62,.80),sunK); vec3 amb=sk*(.62+.38*n.y)*ao+vec3(.55,.42,.34)*.32*max(-n.y,0.)*ao; c=al*(amb*mix(mix(.40,1.25,smoothstep(.02,.30,uUp)),.85,sunK))+shine(al,rough,0.,n,-rd,uSun)*SUNC*sh*sunK*1.05; { vec3 rf=reflect(rd,n); vec3 wet=mix(vec3(.13,.15,.17),vec3(.86,.80,.74),smoothstep(.02,.42,uUp)); c+=gloss(al,rough,0.,n,-rd)*mix(wet*(.35+.65*sat(rf.y+.4)),sky(vec3(rf.x,abs(rf.y),rf.z)),sunK)*ao*(m==1.&&sunK<.5?1.6:1.); }
        // the lamps on the wet road and on the paint, as long as the camera is inside the fog
        if(uUp<.4&&uTop<.5) for(int i=0;i<3;i++) for(int k=0;k<2;k++){ vec3 l=vec3(k==0?8.3:-8.3,DECK+8.8,(floor(ro.z/45.72+.5)-float(i))*45.72)-p; float r2=dot(l,l); c+=shine(al,m==1.?rough*.62:rough,0.,n,-rd,l/sqrt(r2))*vec3(1.,.66,.34)*(110./(r2+30.))*ao*(1.-uUp*2.5); } if(m==3.) c+=vec3(1.,.70,.36)*(uUp<.3?9.:.0); }
      else { t=far; c=sky(rd);
        float tw=rd.y<-1e-3?-ro.y/rd.y:1e6; if(tw<(uTop>.5?1e5:2500.)){ vec3 w=ro+rd*tw; float fx=px*tw,v; vec2 e=normalize(rd.xz+vec2(1e-5)); vec2 s=ripple(w.xz*.55,vec2(-e.y,e.x)*fx*.55,e*fx*.55/max(-rd.y,.05),v); float g=.6+.9*nz(vec3(w.xz*.021,uT*.01)).x; vec3 n=normalize(vec3(-s.x*g*1.5,1.,-s.y*g*1.5)); float f=fresnel(max(dot(-rd,n),0.),.025); vec3 r=reflect(rd,n); vec3 deep=mix(vec3(.006,.040,.050),vec3(.016,.085,.090),nz(vec3(w.xz*.013,2.)).x); float roll=nz(vec3(dot(w.xz,vec2(.12,.05)),dot(w.xz,vec2(-.012,.030)),uT*.06)).x; deep*=.62+.85*roll; c=deep*(1.+1.4*max(dot(n.xz,-uSun.xz),0.)*2.)+sky(vec3(r.x,abs(r.y),r.z))*f*1.2+SUNC*pow(max(dot(r,uSun),0.),120.)*.5; vec2 fo=whitecaps(w.xz,fx,1.); c=mix(c,vec3(.055,.235,.235),fo.y*.62); c=mix(c,vec3(.80,.86,.86),fo.x*.85); t=tw; } }
      // the dashed line where the edge of the road was, on the height of the road
      if(uMark>.001){ float tm=(DECK+.4-ro.y)/rd.y; vec3 q=ro+rd*tm; if(tm>0.&&tm<t){ float gap=step(-HALF,q.x)*step(q.x,-HALF+uSwing), ht=smoothstep(.16,.10,abs(fract((q.x+q.z)*.42)-.5)); c=mix(c,vec3(.95,.97,1.),gap*uMark*(.10+.14*ht)); /* the strip the road has left */ float e=abs(q.x+HALF); float ds=smoothstep(.40,.36,abs(fract(q.z/3.4)-.5)); c=mix(c,vec3(1.35),smoothstep(.16+px*tm,.16-px*tm,e)*ds*uMark); } }
      // air. inside the fog everything ends after a hundred metres; above it the same fog is a sea
      if(uTop<.5){ float inK=1.-smoothstep(.30,.75,uUp); 
        float T=1.; vec3 L=vec3(0.); float s=max(dot(rd,uSun),0.);
        if(inK>.001){ float dawn=smoothstep(.02,.42,uUp); vec3 glow=normalize(vec3(-.02,.06,1.)); float g2=max(dot(rd,glow),0.); vec3 fc=mix(mix(vec3(.022,.036,.056),vec3(.125,.155,.185),pow(g2,7.))+vec3(.50,.32,.17)*pow(g2,40.),mix(vec3(.74,.755,.77),vec3(1.12,.90,.70),pow(s,2.)*.9),dawn)*(1.-.10*smoothstep(-.2,.5,-rd.y)); float n=nz(rd*2.3+vec3(uT*.02)).x; float k=1.-exp(-pow(t*mix(.0072,.0105,n),1.35)); c=mix(c,fc,k*inK); for(int i=0;i<5;i++){ float lz=(floor(ro.z/45.72+.5)-float(i))*45.72; for(int s2=0;s2<2;s2++){ vec3 lp=vec3((s2==0?8.3:-8.3),DECK+8.8,lz); c+=vec3(1.,.66,.34)*halo(ro,rd,lp,min(t,160.))*mix(.46,.22,dawn)*exp(-length(lp-ro)*.012)*inK; } } }
        if(uUp>.2){ float a=ro.y>172.&&rd.y<0.?(172.-ro.y)/rd.y:0.; if(ro.y<=172.||rd.y<0.){ float b=rd.y<0.?min(t,(ro.y-52.)/-rd.y):min(t,900.); b=min(b,3000.); a=max(a,0.); if(b>a){ const int N=44; float dt=(b-a)/float(N); dt=min(dt,26.); float X=a; for(int i=0;i<N;i++){ float st=dt*(1.+float(i)*.045), x=X+st*j; X+=st; if(x>b||T<.02) break; vec3 q=ro+rd*x;   /* the dice cover the whole step, or the steps show as bands */ float dn=cloud(q,x<700.); if(dn>.004){ float up=cloud(q+uSun*16.,false)+.7*cloud(q+uSun*44.,false); float lit=exp(-up*1.35)*behind(q); float ph=.55+1.1*pow(s,4.); vec3 e=SUNC*vec3(1.,.96,.98)*.46*lit*ph+mix(vec3(.16,.25,.42),vec3(.46,.55,.72),sat((q.y-92.)/62.))*.66; float ex=exp(-dn*dt*.050); L+=T*(1.-ex)*e; T*=ex; } } } } float ok=smoothstep(.22,.5,uUp); c=mix(c,c*T+L,ok); }
        float hz=1.-exp(-max(t-300.,0.)*.00042); c=mix(c,sky(normalize(vec3(rd.x,max(rd.y,.012),rd.z)))*.92,hz*sunK*T); }
      else { float w=0.; for(int i=0;i<6;i++){ float x=(float(i)+j)*4.2; vec3 q=ro+rd*x; w+=smoothstep(.56,.86,nz(q*vec3(.045,.06,.045)+vec3(uT*.05,0.,uT*.03)).x*.7+nz(q*.13).y*.3); } c=mix(c,vec3(.92,.88,.86),sat(w*.075)*.8); }
      return vec4(max(c,0.),t); }` }, waves: kit.waves({ size: [17, 3.3], slope: [.10, .13], dir: .9, spread: .8 }) });
  W.sun(118, 13);
  const gauge = kit.measure(S, { from: () => [-13.7, 75.4, -.2], to: () => [-13.7 + W.u.uSwing.value, 75.4, -.2], text: '', offset: 0, ends: 'arrow', color: '#ffffff', size: 36 });
  const cue = kit.cues(), e = (p, a, b) => kit.ease(kit.clamp((p - a) / (b - a))), V = (...a) => new THREE.Vector3(...a), pos = V(), look = V();
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) {
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, up = e(p1, 0, .92), top = p2 > 0, t = state.t;
      if (!top) { pos.set(11.6, 76.95, -775 - 6 * (1 - kit.ease(p0))); look.set(37, 86.5, -680);
        pos.lerp(V(176, 240, -930), up); pos.x += 60 * Math.sin(up * Math.PI); look.lerp(V(20, 176, -400), kit.smooth(kit.clamp((p1 - .1) / .75))); W.camera(pos, look, 58 - 16 * up); pos.x += Math.sin(t * .13) * .15; }
      else { const k = e(p2, 0, .34); pos.set(-14.6, 75 + 60 - 21 * k, 2); look.set(-14.6, 75, -1.4); W.camera(pos, look, 56); }
      W.u.uUp.value = top ? 1 : up; W.u.uTop.value = top ? 1 : 0; W.u.uSwing.value = SWING * e(p2, .34, .84); W.u.uMark.value = e(p2, .22, .34); W.u.uFar.value = !top && up > .2 ? 1 : 0; W.sun(top ? 118 : 146, top ? 24 : 8.5);
      caps.update(state); gauge.update(state, kit.clamp((p2 - .4) / .1));
      cue.update(state, [[p1 > .1, 'rise', { gain: .35 }], [p2 > .03, 'gust', { gain: .5 }], [p2 > .36, 'creak', { gain: .7, pitch: .5 }], [p2 > .82, 'thud', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .25 + .35 * up); } },
    render(target, state) { const up = W.u.uUp.value, top = W.u.uTop.value; W.render(target, state, { shafts: top ? 0 : .10 * up, post: { exposure: top ? 1.05 : .92, contrast: 1.08 + .10 * up * (1 - top), saturation: 1.12, bloom: .35, threshold: 1.2, vignette: .2, halation: .3 } }); } };
}
