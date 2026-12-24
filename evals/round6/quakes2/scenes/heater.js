// A gas water heater in the corner of a garage, computed per pixel. 1 unit = 1 m. Beat 1: it stands, joined to gas and water.
// Beat 2: the ground shakes, it walks off its block and falls, the gas line tears and burns. Beat 3: the same shaking, strapped: it stays.
(ctx, spec) => {
  const { kit, THREE } = ctx, { clamp, smooth } = kit;
  const S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats);
  const W = kit.world(S, { quality: .55, warm: 10, skins: ['concrete'], uniforms: { uFall: 0, uSh: 0, uFire: 0, uStrap: 0, uBulb: 1 }, glsl: {
    map: `uniform float uFall,uSh,uFire,uStrap,uBulb; float gM;
      vec3 tank(vec3 p){ vec3 r=p-vec3(.55+uSh,.27,.5); float a=uFall*1.46, c=cos(a), s=sin(a); return vec3(c*r.x+s*r.y, -s*r.x+c*r.y, r.z)+vec3(-.3,0.,0.); }
      float map(vec3 p,float px,bool fine){ float d=p.y, m=1.; vec3 g=p-vec3(uSh,0.,0.);
        float w=p.z; if(w<d){d=w;m=2.;}
        float st=box(vec3(mod(g.x+.2,.8)-.4,g.y-1.5,g.z-.006),vec3(.045,1.5,.008),.002); if(st<d){d=st;m=8.;}
        float blk=box(g-vec3(.85,.135,.5),vec3(.34,.135,.34),.012); if(blk<d){d=blk;m=1.;}
        vec3 q=tank(p); float t=disc(q-vec3(0.,.74,0.),.29,.72)-.015; t=max(t,-(abs(q.y-.16)-.006)); t=max(t,-(abs(q.y-1.34)-.006)); if(t<d){d=t;m=3.;}
        float cap=disc(q-vec3(0.,1.5,0.),.2,.035)-.015; cap=min(cap,disc(q-vec3(0.,1.66,0.),.06,.13)); cap=min(cap,rod(q,vec3(-.16,1.5,0.),vec3(-.16,1.74,0.),.025)); cap=min(cap,rod(q,vec3(.16,1.5,0.),vec3(.16,1.74,0.),.025)); if(cap<d){d=cap;m=4.;}
        float ctl=box(q-vec3(-.04,.27,.3),vec3(.075,.085,.045),.015); if(ctl<d){d=ctl;m=5.;}
        float lab=box(q-vec3(.02,.98,.288),vec3(.11,.15,.014),.004); if(lab<d){d=lab;m=7.;}
        float br=smoothstep(.12,.3,uFall); vec3 A=vec3(-.12+uSh,.34,.05); float pip=rod(g,vec3(-.12,.34,0.),vec3(-.12,.34,.09),.032); pip=min(pip,rod(g,vec3(-.12,.34,0.),vec3(-.12,1.1,0.),.028));
        /* the flexible gas line from the wall to the valve */
        vec3 B=vec3(-.12,.34,.09)+vec3(uSh,0.,0.); vec3 v0=vec3(.76+uSh,.53,.84); vec3 E=br>0.?mix(v0,vec3(.06+uSh,.11,.9),br):v0;
        vec3 M=(B+E)*.5+vec3(0.,-.16,.12); float fl=min(rod(p,B,M,.017),rod(p,M,E,.017)); if(fine) fl+=.0025*sin((p.x+p.y)*260.); pip=min(pip,fl);
        if(uFall<.05){ pip=min(pip,rod(p,v0,vec3(.77+uSh,.53,.79),.022)); }
        if(pip<d){d=pip;m=6.;}
        float up=min(rod(g,vec3(.69,2.0,.5),vec3(.69,2.3,0.),.025),rod(g,vec3(1.01,2.0,.5),vec3(1.01,2.3,0.),.025)); up=min(up,rod(g,vec3(.85,2.14,.5),vec3(.85,3.4,.5),.06)); if(uFall>.08) up=min(rod(g,vec3(.69,2.3,0.),vec3(.69,2.2,.06),.025),rod(g,vec3(1.01,2.3,0.),vec3(1.01,2.2,.06),.025)); if(up<d){d=up;m=6.;}
        if(uStrap>.001){ for(int i=0;i<2;i++){ float y=i==0?.62:1.5; vec3 h=g-vec3(.85,y,.5+(1.-uStrap)*(1.-uStrap)*1.6); float ring=max(abs(length(h.xz)-.313)-.008,abs(h.y)-.04); float arm=box(vec3(abs(h.x)-.315,h.y,h.z+.25),vec3(.008,.04,.25),.002); float tab=box(vec3(abs(h.x)-.37,h.y,h.z+.49),vec3(.06,.04,.008),.002); float s=min(min(ring,arm),tab)+(1.-uStrap)*0.; if(s<d){d=s;m=9.;} } }
        float bu=length(p-vec3(1.75,2.2,.75))-.055; if(bu<d){d=bu;m=10.;}
        float cord=rod(p,vec3(1.75,2.26,.75),vec3(1.75,3.4,.75),.006); if(cord<d){d=cord;m=5.;}
        /* a shelf with cans beside it */
        float sh=box(g-vec3(-1.35,1.28,.2),vec3(.5,.02,.2),.004); sh=min(sh,box(g-vec3(-1.35,.66,.2),vec3(.5,.02,.2),.004)); sh=min(sh,box(vec3(abs(g.x+1.35)-.48,g.y-.8,g.z-.2),vec3(.018,.8,.018),.003)); if(sh<d){d=sh;m=9.;}
        float cans=disc(g-vec3(-1.62,1.4,.22),.09,.1)-.008; cans=min(cans,disc(g-vec3(-1.36,1.37,.2),.11,.07)-.008); cans=min(cans,disc(g-vec3(-1.1,.8,.22),.12,.12)-.008); cans=min(cans,box(g-vec3(-1.5,.79,.2),vec3(.16,.11,.13),.015)); if(cans<d){d=cans;m=11.;}
        gM=m; return d; }`,
    world: `
      vec4 flame(vec3 ro,vec3 rd,float far,float j){ vec3 F=vec3(.08+uSh,.1,.92); vec3 oc=ro-F-vec3(0.,.3,0.); float b=dot(oc,rd), h=b*b-dot(oc,oc)+.8; if(h<0.) return vec4(0.); h=sqrt(h); float a=max(-b-h,0.), e=min(-b+h,far); if(e<=a) return vec4(0.); float dt=(e-a)/22.; vec3 sum=vec3(0.); float al=0.;
        for(int i=0;i<22;i++){ vec3 x=ro+rd*(a+dt*(float(i)+j))-F; x.y-=.02; float y=x.y/(1.0*uFire+.02); float w=(.24*uFire)*sqrt(max(y+.12,0.))*(1.-sat(y))*1.9; x.x+=.09*(nz(vec3(x.y*5.-uT*7.,x.z*4.,1.)).x-.5)*(.4+y*2.);
          float n=nz(x*vec3(13.,7.,13.)-vec3(0.,uT*11.,0.)).x; float den=smoothstep(0.,.08,w-length(x.xz)+(n-.55)*.16)*step(-.04,x.y)*(1.-sat(y));
          vec3 fc=mix(vec3(9.,1.6,.12),vec3(12.,7.5,2.2),sat(1.-y*2.2-length(x.xz)*5.)); float k=sat(den*dt*13.); sum+=(1.-al)*fc*k*.22; al+=(1.-al)*k; } return vec4(sum,al); }
      vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=march(ro,rd,.05,30.,px,110,.85); vec3 c=vec3(.004,.006,.012);
        if(t<30.){ vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.0015)); map(p,px*t,true); float m=gM; vec3 g=p-vec3(uSh,0.,0.), q=tank(p);
          vec3 col=vec3(.4); float rough=.6, metal=0.; vec3 em=vec3(0.);
          if(m==1.){ Skin s=skin(0,g,n,rd,px*t,1.6,.8); col=s.col*.75; n=s.n; col*=.75+.4*nz(g*2.3).x; rough=.55+.3*nz(g*1.1).y; }
          else if(m==2.){ col=vec3(.19,.23,.22)*(.9+.18*nz(g*31.).x)*(.8+.3*nz(g*1.3).y); col*=mix(.55,1.,smoothstep(0.,.5,g.y)); }
          else if(m==3.){ col=vec3(.62,.6,.56); rough=.32; col*=.93+.1*nz(q*vec3(40.,3.,40.)).x; col=mix(col,vec3(.25,.14,.08),smoothstep(.2,0.,q.y)*nz(q*14.).x); }
          else if(m==4.){ col=vec3(.5); metal=1.; rough=.42; }
          else if(m==5.){ col=vec3(.03); rough=.4; if(length(q.xy-vec2(-.04,.28))<.03) col=vec3(.6,.05,.03); }
          else if(m==6.){ col=vec3(.75,.55,.26); metal=1.; rough=.35; }
          else if(m==7.){ col=vec3(.72,.70,.62); if(abs(fract(q.y*28.)-.5)<.17&&abs(q.x-.02)<.08) col=vec3(.05); }
          else if(m==8.){ col=vec3(.30,.19,.09)*(.7+.5*nz(g*vec3(30.,4.,30.)).x); }
          else if(m==9.){ col=vec3(.62,.64,.66); metal=1.; rough=.45; }
          else if(m==10.){ em=vec3(14.,9.,4.5)*uBulb; }
          else if(m==11.){ col=mix(vec3(.34,.07,.04),vec3(.08,.14,.24),step(.5,h1(floor(g.x*4.)+floor(g.y*2.)*7.))); rough=.35; }
          float ao=occlusion(p,n,.3); vec3 B=vec3(1.75,2.2,.75), F=vec3(.08+uSh,.45,1.02);
          vec3 v=B-p; float far=length(v); vec3 L=v/far; vec3 Lc=vec3(3.3,2.25,1.35)*uBulb*1.7/(.6+far*far*.5);
          vec3 v2=F-p; float f2=length(v2); vec3 L2=v2/f2; vec3 Fc=vec3(1.2,.36,.07)*uFire*(.85+.3*nz(vec3(uT*9.,1.,1.)).x)/(.35+f2*f2*.8);
          bool fire=uFire>.3; vec3 SL=fire?L2:L; float sf=fire?f2:far; float sh=m==10.?1.:shadow(p+n*.008,SL,.03,max(sf-.12,.05),10.,j);
          vec3 amb=vec3(.022,.03,.05)+vec3(.02,.016,.01)*uBulb;
          c=col*(1.-metal)*(amb*ao*2.+Lc*sat(dot(n,L))*(fire?ao*.6:sh)+Fc*sat(dot(n,L2))*(fire?sh:1.))+shine(col,rough,metal,n,-rd,L)*Lc*(fire?.6:sh)+shine(col,rough,metal,n,-rd,L2)*Fc*(fire?sh:1.)+gloss(col,rough,metal,n,-rd)*(amb*3.+Lc*.12+Fc*.1)*ao+em; }
        else t=30.;
        c+=vec3(1.,.7,.35)*.016*uBulb*halo(ro,rd,vec3(1.75,2.2,.75),t);
        if(uFire>.001){ vec4 f=flame(ro,rd,t,j); c=c*(1.-f.a)+f.rgb; c+=vec3(1.,.35,.06)*.025*uFire*halo(ro,rd,vec3(.08+uSh,.3,.95),t); }
        return vec4(c,t); }` } });
  const cues = kit.cues(); kit.hero(S, new THREE.Box3(new THREE.Vector3(-.4, 0, .2), new THREE.Vector3(1.2, 1.9, .8)));
  const keys = [{ pos: [-.35, 1.3, 4.1], look: [-.12, 1.14, .3], fov: 38 }, { pos: [-.75, 1.05, 3.6], look: [-.25, .82, .35], fov: 40, from: 0, to: .5 }, { pos: [1.9, 1.7, 3.7], look: [.2, 1.2, .25], fov: 40, to: .45 }];
  return {
    enter() { cues.reset(); }, resize() { W.reset(); },
    update(state) {
      const p = i => state.p[i] ?? 0, sec = i => p(i) * (spec.beats[i]?.seconds ?? 6);
      const quake = i => { const s = sec(i), T = spec.beats[i]?.seconds ?? 6, env = smooth(clamp((s - .7) / .7)) * smooth(clamp((T - .4 - s) / 1.5)); return env * (.06 * Math.sin(s * 13) + .02 * Math.sin(s * 29 + 1)); };
      const back = p(2) > 0, f = clamp((p(1) - .28) / .2), up = 1 - smooth(clamp(p(2) / .24)), fall = (f * f - .045 * Math.sin(Math.PI * clamp((p(1) - .48) / .12))) * up, fire = smooth(clamp((p(1) - .52) / .2)) * (1 - smooth(clamp(p(2) / .12)));
      W.u.uSh.value = quake(1) * (1 - .6 * fire) * up + quake(2) * smooth(clamp((p(2) - .42) / .1)); W.u.uFall.value = fall; W.u.uFire.value = fire; W.u.uStrap.value = back ? smooth(clamp((p(2) - .2) / .2)) : 0; W.u.uBulb.value = 1 - .9 * fire * (1 - 0);
      W.shots(state, keys, { sway: .006 }); caps.update(state);
      cues.update(state, [[sec(1) > .7, 'rocks', { gain: .5 }], [p(1) > .46, 'slam', { gain: .9 }], [p(1) > .53, 'crackle', { gain: .8 }], [p(2) > .12, 'rocks', { gain: .45 }], [p(2) > .8, 'click', { gain: .5 }]]);
    },
    render(target, state) { W.render(target, state, { post: { exposure: 1.1, contrast: 1.08, vignette: .28, bloom: .28 } }); },
  };
}
