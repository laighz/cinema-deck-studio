// World "iceberg": what everybody sees is a tenth of what is there. Technique: water computed per pixel, seen from above,
// through the waterline and from below. Beat 1 the tip at sunrise, beat 2 the lens sinks to the waterline, beat 3 the body.
// options: sun [azimuth, elevation], boat (true: a red rowing boat gives the scale)
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats), sea = kit.waves({ size: [17, 5.3], slope: [.05, .085], dir: .9, spread: 1, fine: .7 });
  const W = kit.world(S, { waves: sea, uniforms: { uBoat: o.boat === false ? 0 : 1 }, glsl: { map: `
    uniform float uBoat; float gWho;
    // ice breaks along planes: a body cut by random planes, then worn by water
    float cut(vec3 p,vec3 r,float seed){ float d=-1e3; for(int i=0;i<18;i++){ float a=float(i), y=1.-2.*(a+.5)/18., f=a*2.39996+seed; vec3 n=normalize(vec3(cos(f)*sqrt(1.-y*y),y,sin(f)*sqrt(1.-y*y))+.34*(vec3(h1(a*3.1+seed),h1(a*5.7+seed),h1(a*7.3+seed))-.5)); float s=length(n*r); d=max(d,dot(p,n)-s*(.70+.30*h1(a*9.1+seed))); } return d; }
    float step1(float x){ float f=fract(x); return floor(x)+smoothstep(.62,1.,f); }
    float berg(vec3 p,float px,bool fine){ vec3 q=p; q.xz=rot(.5)*q.xz; float t=cut(q-vec3(-1.6,-.8,0.),vec3(5.2,11.4,4.4),1.7), s=min(cut(q-vec3(6.4,-1.6,1.4),vec3(3.6,6.6,3.2),6.2),cut(q-vec3(-7.4,-1.8,1.2),vec3(3.1,4.6,3.),2.9)); float body=min(cut(q-vec3(2.,-18.,-1.),vec3(23.,19.,14.),3.4),cut(q-vec3(-10.,-27.,2.),vec3(12.,21.,10.),8.1)); body=smax(body,(p.y+1.4+.09*length(p.xz))*.9,1.2);
      float d=smin(min(t,s),body,1.2); if(d>3.4) return d-1.4;
      vec4 a=nz(q*vec3(.21,.13,.21)),c=nz(q*vec3(.62,.21,.62)); float big=smoothstep(2.,-5.,p.y); d+=(a.x-.5)*(1.5+big*3.4)+abs(a.w-.5)*(1.6+big*2.4)-.55-big*.6;                            // spurs and hollows
      d-=.42*(1.+big)*(step1(dot(q,vec3(.31,.44,.12))+a.y*1.5)-dot(q,vec3(.31,.44,.12))-a.y*1.5+.3); d-=.26*(step1(dot(q,vec3(-.62,.30,.55))+c.z*.8)-dot(q,vec3(-.62,.30,.55))-c.z*.8+.3);   // slabs that broke away
      d+=smoothstep(.75,0.,abs(p.y+.12))*.45*step(abs(d),2.);                                                                                                                                 // the notch the waves have eaten
      if(fine){ float k=1.-smoothstep(.02,.25,px); d+=(c.y-.5)*.34*k+(nz(q*2.9).z-.5)*.12*k-pow(1.-abs(nz(vec3(q.x*1.5+q.y*.3,q.y*.22,q.z*1.5)).w-.5)*2.,6.)*.16*k; } return d*.55; }
    float skiff(vec3 p){ p-=vec3(-9.6,.12+.05*sin(uT*1.1),9.6); p.xz=rot(.75)*p.xz; p.xy=rot(.05*sin(uT*.9))*p.xy; float e=sat(abs(p.x)/1.5); vec3 q=p; q.y-=.20*e*e; float w=.52*(1.-e*e*.85); float hull=max(abs(q.y-.12)-.24,length(vec2(max(abs(q.z)-w+.35*max(.12-q.y,0.),0.)))-.02); hull=max(hull,abs(p.x)-1.5); hull=max(hull,-max(max(abs(q.z)-w+.06,-(q.y-.0)),abs(p.x)-1.36)); float seat=box(q-vec3(.35,.22,0.),vec3(.10,.02,w),.01); return min(hull,seat)*.7; }
    float map(vec3 p,float px,bool fine){ float d=berg(p,px,fine); gWho=0.; if(uBoat>.5){ float b=length(p-vec3(-9.6,.1,9.6))-2.2; if(b<.5) b=skiff(p); if(b<d){ d=b; gWho=1.; } } return d; }
    float gOff=0.;
    float sea(vec2 p){ float h=-gOff; vec2 d=vec2(.8,.6); float w=.16,a=.17; for(int i=0;i<5;i++){ h+=a*sin(dot(p,d)*w+uT*sqrt(9.8*w)*.6+float(i)); d=rot(1.3)*d; w*=1.72; a*=.60; } return h+(swellH(p)-.25)*.6; }
    // slope of the long swell by formula, of the ripples from the wave field, filtered for this pixel; v: how rough the water is inside it
    vec3 seaN(vec2 p,vec3 rd,float fx,out float v){ vec2 s=vec2(0.); vec2 d=vec2(.8,.6); float w=.16,a=.17; for(int i=0;i<5;i++){ s+=a*cos(dot(p,d)*w+uT*sqrt(9.8*w)*.6+float(i))*w*d; d=rot(1.3)*d; w*=1.72; a*=.60; }
      vec2 e=normalize(rd.xz+1e-5); float gust=mix(.55,1.25,smoothstep(.35,.65,nz(vec3(p*.05+uT*.02,3.)).x)); s+=gust*ripple(p,vec2(-e.y,e.x)*fx,e*fx/max(abs(rd.y),.02),v); v*=gust*gust; return normalize(vec3(-s.x,1.,-s.y)); }`,
  world: `
    const vec3 SUN=vec3(1.,.52,.24)*9.;
    vec3 sky(vec3 d,float disc){ float s=max(dot(d,uSun),0.),y=max(d.y,0.); float az=pow(max(dot(normalize(d.xz),normalize(uSun.xz)),0.),3.); vec3 c=mix(mix(vec3(.30,.36,.47),vec3(1.15,.55,.27),az),vec3(.09,.17,.32),smoothstep(0.,.40,y));
      vec2 q=d.xz/(y+.09); float n=fbm(vec3(q*.55+uT*.004,1.)),m=fbm(vec3(q*vec2(1.6,.9)+7.,2.)); float k=smoothstep(.46,.70,n*.7+m*.3)*smoothstep(.01,.13,y); c=mix(c,mix(vec3(.12,.15,.22),vec3(1.35,.62,.34),az*az*(1.-smoothstep(0.,.45,y))+.10),k*.85);
      return c+vec3(1.,.55,.28)*(pow(s,24.)*.45+pow(s,300.)*1.6)+vec3(22.,13.,7.)*smoothstep(.99955,.99985,s)*(1.-k*.7)*disc; }
    vec3 sky(vec3 d){ return sky(d,1.); }
    const vec3 ABS=vec3(.165,.050,.040);
    vec3 deep(vec3 d,float y){ float u=d.y*.5+.5; vec3 c=mix(vec3(.0010,.0105,.0190),vec3(.045,.235,.255),smoothstep(.15,.95,u)); c+=vec3(.05,.16,.15)*pow(max(dot(d,normalize(vec3(uSun.x*.6,.72,uSun.z*.6))),0.),6.); return c*exp(min(y,0.)*vec3(.075,.040,.034)); }
    float net(vec3 p){ vec2 q=p.xz+p.y*.3; float a=nz(vec3(q*.55,uT*.16)).x,b=nz(vec3(q*.55+4.,uT*.13+3.)).y; return pow(max(1.-abs(a-b)*1.9,0.),9.); }
    vec3 iceCol(vec3 p,vec3 n,vec3 rd,float px,float t,float j){ float who=gWho; float ao=occlusion(p,n,2.2); bool wet=p.y<0.; vec3 alb=mix(vec3(.80,.88,.93),vec3(.42,.68,.80),sat(.75*smoothstep(.35,.72,nz(p*vec3(.12,.9,.12)).x)+.0)); if(who>.5) alb=p.y>.30?vec3(.62,.55,.42):vec3(.62,.045,.03);
      float snow=who>.5?0.:smoothstep(.55,.85,n.y+.25*(nz(p*1.4).x-.5)); alb=mix(alb,vec3(.93,.95,.98),snow); if(who<.5) alb*=mix(1.,.55,smoothstep(.66,.80,nz(p*vec3(.35,1.7,.35)+3.).y));
      vec3 l=wet?normalize(vec3(uSun.x*.6,.72,uSun.z*.6)):uSun; float nl=dot(n,l); float sh=nl>-.2?shadow(p+n*.05,l,.12,26.,9.,j):0.;
      if(!wet){ vec3 c=alb*(max(nl,0.)*sh*SUN+ao*(mix(vec3(.10,.17,.24),vec3(.24,.36,.58),n.y*.5+.5)+vec3(.55,.26,.16)*.18*max(dot(n,normalize(vec3(uSun.x,.1,uSun.z))),0.)));
        if(who<.5){ float th=0.; for(int i=1;i<4;i++) th+=sat(-map(p-n*float(i)*.7+uSun*float(i)*.6,.05,false)/float(i)); c+=vec3(.16,.50,.62)*(1.-th*.33)*.26*(.4+pow(max(dot(rd,uSun),0.),2.)*2.2)+SUN*.10*pow(max(dot(reflect(rd,n),uSun),0.),40.)*sh; } return c; }
      float dep=-p.y; vec3 k=exp(-ABS*dep*1.1); return alb*((max(nl,0.)*sh*(.35+1.9*net(p))*vec3(1.5,1.7,1.6)+.10)*k+ao*mix(vec3(.006,.055,.075),vec3(.05,.24,.29),n.y*.5+.5)*exp(-dep*vec3(.05,.028,.024)))+vec3(.02,.16,.19)*ao*exp(-dep*.09)*.7; }
    float seaHit(vec3 ro,vec3 rd,float far){ float t=ro.y>1.1?(1.1-ro.y)/min(rd.y,-1e-4):0.; if(rd.y>=0.&&ro.y>1.1) return -1.; float pt=t; for(int i=0;i<56;i++){ vec3 p=ro+rd*t; float h=p.y-sea(p.xz)/(1.+t*t*.0012); if(h<.001*t){ float a=pt,b=t; for(int k=0;k<5;k++){ float m=(a+b)*.5; vec3 q=ro+rd*m; if(q.y<sea(q.xz)/(1.+m*m*.0012)) b=m; else a=m; } return b; } pt=t; t+=max(h*.9/(max(-rd.y,0.)+.30),.03+.012*t); if(t>far||(rd.y>0.&&p.y>1.1)) break; } return rd.y<-1e-4&&t>far*.6?max(-ro.y/rd.y,pt):-1.; }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ gOff=0.; gOff=exp(-pow(ro.y/1.1,2.))*sea(ro.xz); float lens=.35/max(dot(rd,uZ),.2); vec3 lp=ro+rd*lens; float e=lp.y-sea(lp.xz)-(nz(vec3(lp.xz*3.,uT*.6)).x-.5)*.02; bool under=e<0.; vec3 c; float t;
      if(!under){ t=march(ro,rd,.1,150.,px,110,.85); float ts=seaHit(lp,rd,900.); if(ts>=0.) ts+=lens; bool hit=t<150.;
        if(hit&&(ts<0.||t<ts)){ vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.01)); map(p,px*t,true); c=iceCol(p,n,rd,px,t,j); c=mix(c,sky(normalize(vec3(rd.x,.03,rd.z))),1.-exp(-t*.0045)); }
        // the mirrored sky has no disc of the sun: its glitter is computed by itself further down
        else if(ts>=0.){ t=ts; vec3 p=ro+rd*t; float va; vec3 n=seaN(p.xz,rd,px*t,va); float nv=dot(-rd,n); if(nv<.03) n=normalize(n-rd*(.03-nv)); vec3 r=reflect(rd,n); r.y=abs(r.y)+.004; float sg=sqrt(va), f=.02+.98*pow(1.-max(nv,.03),5.*exp(-2.7*sg))/(1.+22.*pow(sg,1.5)); vec3 rf=va>.0004?.5*(sky(normalize(r+vec3(0.,sg*1.1,0.)),0.)+sky(normalize(r+vec3(0.,sg*.3,0.)),0.)):sky(r,0.); if(t<70.){ float tr=march(p+n*.08,r,.1,40.,.02,34,.9); if(tr<40.){ vec3 q=p+n*.08+r*tr; vec3 m=normal(q,.05); map(q,.05,true); rf=iceCol(q,m,r,.02,tr,j); } }
          vec3 g=refract(rd,n,.75); vec3 b=deep(g,-3.)*.55+vec3(.010,.055,.060); if(t<60.){ float tg=march(p-n*.08,g,.1,34.,.02,34,.9); if(tg<34.){ vec3 q=p-n*.08+g*tg; vec3 m=normal(q,.06); map(q,.05,true); b=mix(b,iceCol(q,m,g,.02,tg,j),exp(-tg*.10)); } } float crest=sat(p.y*1.6); b+=vec3(.03,.13,.12)*crest*pow(max(dot(rd,uSun),0.),2.)*1.6;
          c=mix(b,rf,f); float s=max(dot(r,uSun),0.); vec3 hh=normalize(uSun-rd); vec2 so=n.xz/n.y-hh.xz/hh.y; float sig=va+.0009; c+=SUN*min(exp(-dot(so,so)/(2.*sig))/(6.2832*sig)*.0035,2.6)*(.02+.98*pow(1.-max(dot(-rd,hh),0.),5.))/max(nv,.15)*3.*smoothstep(1.,6.,t); float d=map(p,.05,false); float foam=exp(-max(d,0.)*3.2)*smoothstep(.42,.62,nz(vec3(p.xz*2.1+uT*.12,uT*.2)).x+.22*exp(-max(d,0.)*7.)); c=mix(c,vec3(.62,.66,.72)+SUN*.05,foam*.8*step(gWho,.5)); c=mix(c,sky(normalize(vec3(rd.x,.012,rd.z))),1.-exp(-t*.0045)); }
        else { t=900.; c=sky(rd); }
      } else { float far=130.; t=march(lp,rd,.1,far,px,96,.9); bool hit=t<far; vec3 fog=deep(rd,lp.y); c=fog;
        float tu=1e5; if(rd.y>.01){ tu=(sea(lp.xz+rd.xz*(-lp.y/rd.y))-lp.y)/rd.y; }
        if(hit&&t<tu){ vec3 p=lp+rd*t; vec3 n=normal(p,max(px*t,.02)); map(p,px*t,true); c=iceCol(p,n,rd,px,t,j); }
        else if(tu<far*2.){ t=tu; vec3 p=lp+rd*t; float va; vec3 n=-seaN(p.xz,rd,px*t,va); vec3 g=refract(rd,n,1.333); vec3 r=reflect(rd,n); c=deep(r,0.)*1.5; if(dot(g,g)>.01&&g.y>0.){ float f=fresnel(abs(dot(g,n)),.02); c=mix(sky(g)*vec3(.55,.95,1.),c,f); } }
        else t=far; vec3 T=exp(-ABS*t*.40-t*.003); c=c*T+fog*(1.-T);
        // sunlight focused by the waves, drawn out into the water
        vec3 L=normalize(vec3(uSun.x*.6,.72,uSun.z*.6)); float sh=0.; for(int i=0;i<14;i++){ float s=min(t,40.)*(float(i)+j)/14.; vec3 p=lp+rd*s; vec2 q=p.xz-L.xz/L.y*p.y; sh+=pow(nz(vec3(q*.30,uT*.10)).x*nz(vec3(q*.75+3.,uT*.13)).y*2.6,3.)*exp(p.y*.07-s*.045); } c+=vec3(.10,.42,.40)*sh*min(t,40.)/14.*.030*(.5+pow(max(dot(rd,L),0.),2.)*2.);
        // specks drifting in the water
        for(int i=0;i<3;i++){ float z=1.2+float(i)*1.7; vec3 p=(lp+rd*z)*3.2+vec3(uT*.05,-uT*.07,0.); vec3 g=floor(p); vec3 f=fract(p)-.5; vec2 h=h2(g.xy+g.z*17.)-.5; float d=length(f.xy-h*.7); c+=vec3(.25,.55,.55)*smoothstep(.045,0.,d)*step(.80,h1(dot(g,vec3(1.,57.,113.))))*exp(lp.y*.05)*.35; } }
      // the waterline on the glass
      float w=abs(e)/.045; c=mix(c,c*.6+vec3(.01,.06,.07),exp(-pow((e/.045+.5)*1.6,2.))*.6); c+=sky(normalize(vec3(rd.x,.15,rd.z)),0.)*.35*exp(-pow((e/.045-.15)*4.5,2.)); return vec4(c,t); }` } });
  W.sun(o.sun?.[0] ?? -44, o.sun?.[1] ?? 9);
  const cue = kit.cues();
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { W.shots(state, [{ pos: [-5, 2.6, 30], look: [-6.6, 3.6, 0], fov: 42 }, { pos: [-7, .06, 25], look: [-5.6, .5, 0], fov: 60 }, { pos: [-15, -13, 41], look: [-10.5, -12, 0], fov: 64 }], { sway: .0025 });   // hardly any sway: at the waterline a hand's breadth decides what is above
      caps.update(state);
      cue.update(state, [[(state.p[1] ?? 0) > .6, 'splash', { gain: .5 }], [(state.p[2] ?? 0) > .3, 'sub', { gain: .6 }]]); if (state.dt > 0) { const u = state.p[2] ?? 0; ctx.audio.param('wind', .35 * (1 - u)); ctx.audio.param('hum', .1 + .4 * u); } },
    render(target, state) { const u = kit.ease(state.p[2] ?? 0); W.render(target, state, { shafts: .14 * (1 - kit.ease((state.p[1] ?? 0) * 1.3) * .75) * (1 - u), post: { exposure: .95 + .35 * u, contrast: 1.12, saturation: 1.1, vignette: .3 } }); } };
}
