// The peak: a changing-room corridor of lockers without an end, computed per pixel. 1 unit = 1 m.
// Beat 1: one lamp after another lights the shut corridor, one key sits in one lock. Beat 2: that key turns and every door swings open,
// a wave that runs to the far end. Beat 3: the camera walks to one red locker, the email, where the other keys hang.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {};
  const S = kit.stage({ window: false, palette: { base: 'hall', key: '#ffd9a0', keyI: 0, fill: '#ffd49a', fillI: 2.6, bounce: 1.6, ink: '#f4ead8', muted: '#cdbfa6' } }), caps = kit.captions(S, spec.beats);
  const W0 = .46, MAIL = 11, zOf = k => -(k + .5) * W0;
  const W = kit.world(S, { quality: .6, uniforms: { uLit: 0, uWave: 0, uMail: 0 }, glsl: {
    map: `uniform float uLit,uWave,uMail;
      const float WD=.46; const int MAILK=${MAIL}; float gM, gOpen, gK, gS;
      float openness(float k,float s){ float w=clamp((uWave-k-(s>0.?0.:2.5)-h1(k*3.1+s)*3.)/7.,0.,1.); w=w*w*(3.-2.*w); if(k==float(MAILK)&&s>0.) w=max(w,uMail); return w; }
      float door(vec3 p,float k,float s){ float zc=p.z+(k+.5)*WD; float a=openness(k,s)*(k==float(MAILK)&&s>0.?1.75:1.45+.35*h1(k+s*7.));
        vec2 v=vec2(s*p.x-2.2,zc-.215), d=vec2(-sin(a),-cos(a)); float al=dot(v,d), ac=dot(v,vec2(-d.y,d.x));
        return box(vec3(al-.215,p.y-1.08,ac),vec3(.208,.9,.011),.006); }
      float map(vec3 p,float px,bool fine){
        float s=p.x<0.?-1.:1., qx=abs(p.x), k=floor(-p.z/WD), zc=p.z+(k+.5)*WD;
        float wall=max(2.2-qx,-box(vec3(qx-2.44,p.y-1.08,zc),vec3(.3,.91,.205),.0)); wall=max(wall,qx-2.9);
        if(p.y>2.02) wall=min(2.2-qx+.0,wall);
        float floor_=p.y, ceil_=3.1-p.y; float d=floor_; gM=0.; gK=k; gS=s; gOpen=openness(k,s);
        if(ceil_<d){ d=ceil_; gM=1.; }
        if(wall<d){ d=wall; gM=2.; }
        for(int i=-1;i<=1;i++){ float kk=k+float(i); if(kk<0.) continue; float dd=door(p,kk,s); if(dd<d){ d=dd; gM=3.; gK=kk; gOpen=openness(kk,s); } }
        float shelf=max(box(vec3(qx-2.48,p.y-1.62,zc),vec3(.25,.014,.2),0.),p.z); if(shelf<d){ d=shelf; gM=4.; }
        float bench=box(vec3(qx-1.35,p.y-.44,mod(p.z,3.68)-1.84),vec3(.17,.032,1.35),.01); float leg=box(vec3(qx-1.35,p.y-.21,abs(mod(p.z,3.68)-1.84)-1.1),vec3(.12,.21,.03),0.);
        if(p.z<-6.){ if(bench<d){ d=bench; gM=5.; } if(leg<d){ d=leg; gM=6.; } }
        return d; }`,
    world: `float lampOn(float j){ return clamp(uLit-j,0.,1.); }
      vec3 lit(vec3 p,vec3 n){ vec3 c=vec3(.012,.018,.03)*(.6+.4*n.y);
        float j0=floor((-p.z-1.2)/3.+.5);
        for(int i=-1;i<=1;i++){ float j=j0+float(i); if(j<0.) continue; vec3 L=vec3(0.,3.0,-1.2-3.*j)-p; L.z+=clamp(-L.z,-.0,.0); float r2=dot(L,L); c+=vec3(1.,.86,.66)*3.4*lampOn(j)*max(dot(n,L/sqrt(r2))*.85+.15,0.)/(r2+.9); }
        return c; }
      vec4 world(vec3 ro,vec3 rd,float px,float j){
        float t=march(ro,rd,.05,90.,px,150,.82); vec3 haze=vec3(.014,.018,.028)+vec3(.5,.28,.12)*clamp(uWave/90.,0.,1.)*.5;
        if(t>90.) return vec4(haze,90.);
        vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.0015)); map(p,px*t,true); float m=gM,k=gK,s=gS,op=gOpen;
        float ao=occlusion(p,n,.35); vec3 alb=vec3(.2); float rough=0.; vec3 em=vec3(0.);
        bool mail=(k==float(MAILK)&&s>0.);
        if(m<.5){ vec2 g=vec2(p.x,p.z)/.3; vec2 f=abs(fract(g)-.5); float gr=smoothstep(.47,.49,max(f.x,f.y)); alb=mix(vec3(.11,.13,.15)*(.85+.3*h1(floor(g.x)*7.+floor(g.y))),vec3(.03),gr*(1.-smoothstep(.004,.02,px*t))); rough=1.;
          float kk=floor(-p.z/WD), ss=p.x<0.?-1.:1.; float spill=(openness(kk,ss)+openness(kk-2.,ss)+openness(kk+2.,ss))/3.; em+=vec3(1.,.55,.2)*spill*.16*smoothstep(.3,2.2,abs(p.x))*alb*4.; }
        else if(m<1.5){ alb=vec3(.08); float jj=floor((-p.z-1.2)/3.+.5); float tube=step(abs(p.x),.12)*step(abs(-p.z-1.2-3.*jj),.8)*step(0.,jj); em+=vec3(1.,.9,.72)*tube*lampOn(jj)*3.; }
        else if(m<2.5){ if(abs(p.x)>2.215&&p.y<2.){ float g=openness(floor(-p.z/WD),s); bool mm=(floor(-p.z/WD)==float(MAILK)&&s>0.);
              alb=vec3(.22,.2,.17); vec3 wc=mm?vec3(1.,.62,.25)*1.25:vec3(1.,.6,.24)*.55; em+=wc*g*(.25+.75*smoothstep(.0,1.9,p.y))*(.35+.65*smoothstep(2.2,2.7,abs(p.x))); }
            else { alb=vec3(.035,.075,.11); if(p.y>2.02) alb=vec3(.16,.14,.11); } }
        else if(m<4.5&&m>3.5){ alb=vec3(.3,.22,.12); em+=vec3(1.,.6,.25)*openness(floor(-p.z/WD),s)*.14; }
        else if(m<3.5){ alb=mail?vec3(.42,.025,.015):vec3(.035,.14,.23)*(.85+.3*h1(k*5.+s));
          float zc=p.z+(k+.5)*WD; if(op<.02){ float sl=step(abs(zc),.11)*step(abs(p.y-1.72),.11)*step(.5,fract(p.y/.045)); alb*=1.-.75*sl*(1.-smoothstep(.003,.012,px*t));
              alb=mix(alb,vec3(.3,.22,.1),step(length(vec2(zc+.13,p.y-1.1)),.032)); }
          em+=vec3(1.,.55,.2)*op*.05*smoothstep(1.6,2.2,abs(p.x)); rough=1.; }
        else if(m<5.5){ alb=vec3(.28,.17,.08)*(.85+.3*nz(vec3(p.x*40.,p.y*40.,p.z*3.)).x); }
        else alb=vec3(.05);
        vec3 li=lit(p,n); vec3 c=alb*li*(.25+.75*ao)+em*(.5+.5*ao);
        if(rough>.5){ vec3 r=reflect(rd,n); float fr=pow(1.-max(dot(-rd,n),0.),4.); for(int i=0;i<5;i++){ float jj=max(floor((-p.z-1.2)/3.+.5),0.)+float(i); vec3 L=vec3(0.,3.05,-1.2-3.*jj); vec3 v=normalize(L-p); c+=vec3(1.,.9,.72)*pow(max(dot(r,v),0.),m<.5?90.:40.)*lampOn(jj)*(m<.5?.35:.22)*(.3+.7*ao); } c+=fr*.05*haze*6.; }
        float f=1.-exp(-max(t-5.,0.)*.035); c=mix(c,haze,f);
        return vec4(c,t); }` } });
  W.lens = { focus: 3, aperture: .008, max: .012 };

  // the key in the lock of one locker, and the keys that hang inside the email locker
  const KEY = o.key || 'key', zk = zOf(5);
  const key = kit.model(S, KEY, { height: .5, at: [2.2, 1.122, zk - .155], rotY: 0, lift: 2 });
  const hung = [0, 1, 2].map(i => kit.model(S, KEY, { height: .5, at: [2.34, 1.12, zOf(MAIL) + (i - 1) * .12], rotY: -Math.PI / 2 + (i - 1) * .35, lift: 2.2 }));
  const tag = kit.print(S, { size: [.44, .17], px: 500, at: [2.14, 2.16, zOf(MAIL)], rotY: -Math.PI / 2, grain: .3, glow: .55 }, (g, w, h, font) => { g.fillStyle = '#8d1408'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4e0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('anton', 140); g.fillText('EMAIL', w / 2, h * .53); });
  // no lamps here: in a kit.world the alpha of a lit mesh is its share of ambient light, so lamp light turns a thing see-through
  const box = new THREE.Box3(), B = (a, b) => box.set(new THREE.Vector3(...a), new THREE.Vector3(...b));
  let at = 0; kit.hero(S, () => at === 0 ? B([1.65, .9, zk - .3], [2.2, 1.3, zk]) : at === 1 ? B([-2.2, 0, -12], [2.2, 2, -6]) : B([2.1, .2, zOf(MAIL) - .23], [2.7, 2.2, zOf(MAIL) + .23]));
  const cues = kit.cues();
  return {
    enter() { cues.reset(); },
    resize() { W.reset(); },
    update(s) {
      const p1 = s.p[0] ?? 0, p2 = s.p[1] ?? 0, p3 = s.p[2] ?? 0; at = Math.min(2, s.beat);
      const turn = smooth(clamp((p2 - .06) / .12)), wave = clamp((p2 - .2) / .62);
      W.u.uLit.value = .6 + smooth(clamp(p1 / .7)) * 30;
      W.u.uWave.value = (wave * wave * .65 + wave * .35) * 100;
      W.u.uMail.value = smooth(clamp((p3 - .35) / .25));
      key.rotation.z = Math.PI / 2; key.rotation.x = turn * Math.PI / 2; key.visible = wave < .02 && p3 < .2;
      hung.forEach((k, i) => { k.visible = p2 > .5; k.rotation.z = .1 * Math.sin(s.t * 1.3 + i * 2); });
      tag.mesh.visible = p3 > .05;
      W.shots(s, [
        { pos: [1.05, 1.36, -1.8], look: [2.05, 1.14, zk - .38], fov: 40 },
        { pos: [-.55, 2.15, -.2], look: [-1.7, 1.05, -9], fov: 56, from: .05, to: .5 },
        { pos: [-.15, 1.5, zOf(MAIL) - .46], look: [2.3, 1.36, zOf(MAIL) - .5], fov: 46, from: 0, to: .65 },
      ], { sway: .004 });
      W.lens.focus = at === 0 ? 1.25 : at === 1 ? 6 : 2.5;
      caps.update(s);
      cues.update(s, [[p2 > .08, 'snap', { gain: 1 }], ...Array.from({ length: 7 }, (_, i) => [p2 > .24 + i * .08, 'slam', { gain: .55 - i * .05, pitch: 1 + i * .08 }]), [p3 > .45, 'bell', { gain: .6 }]]);
    },
    render(target, s) { kit.tick(S, s); W.render(target, s, { shafts: 0, post: { exposure: 1.15, contrast: 1.08, vignette: .3 } }); },
  };
}
