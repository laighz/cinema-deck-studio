// The crawlspace of one house, traced per pixel. 1 unit = 1 m. Front wall at z=0 (outer side +z), the camera stands inside at -z.
// The house is drawn at rest and then bent: studs lean (uLean = how far the top moved), the sill slides (uSlide), so every failure is one formula.
// part 'under': torch finds the short wall -> it racks and drops -> seen from outside it slides off. 'braced': plywood and bolts, same shake. 'look': one nut.
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, part = o.part || 'under', S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats);
  const V3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) });
  const U = { uLean: { value: 0 }, uSlide: { value: 0 }, uBrace: { value: 0 }, uBolt: { value: 0 }, uTorch: { value: 0 }, uDust: { value: 0 }, uOut: { value: 0 }, uOpen: { value: 0 }, uLamp: V3(0, 1, -2), uAim: V3(0, 0, 1) };
  const W = kit.world(S, { dof: true, quality: .5, warm: 10, skins: ['timber', 'concrete', 'ply', 'siding'], uniforms: U, glsl: { map: `
    uniform float uLean,uSlide,uBrace,uBolt,uTorch,uDust,uOut,uOpen; uniform vec3 uLamp,uAim; float gM; vec3 gQ;
    const float H=.9, B=.44;
    void put(inout float d,float e,float m,vec3 q){ if(e<d){ d=e; gM=m; gQ=q; } }
    float rep(float x,float s){ return mod(x+s*.5,s)-s*.5; }
    /* rest coordinates of a point of the house */
    vec3 rest(vec3 p){ float h=sqrt(max(H*H-uLean*uLean,.09)), u=sat((p.y-B)/h); vec3 q=p; q.x-=uSlide; q.z-=uSlide*.35; q.y+=sat(uSlide*3.)*(.04-(q.x-2.9)*.045)*step(.40,p.y);
      q.x-=uLean*u; if(q.y>B+h) q.y+=H-h; else if(q.y>B) q.y=B+(q.y-B)*H/h; return q; }
    float map(vec3 p,float px,bool fine){ float d=p.y+(fine?.012*(nz(p*14.).x-.5)+.03*(nz(p*3.).y-.5):0.); gM=0.; gQ=p;
      /* foundation: four stem walls that never move */
      { float f=max(box2(vec2(p.x,p.z+2.),vec2(3.04,2.12)),-box2(vec2(p.x,p.z+2.),vec2(2.82,1.90))); f=max(f,p.y-.40); put(d,f-.004,1.,p); }
      vec3 q=rest(p); float s=1.;
      float fx=abs(q.x)-2.98, fz=abs(q.z+2.)-2.06; float in2=max(fx,fz);
      /* sill */
      put(d,max(box(vec3(q.x,q.y-.42,q.z+.025),vec3(2.98,.021,.076),.004),-1.),2.,q);
      put(d,box(vec3(q.x,q.y-.42,q.z+3.975),vec3(2.98,.021,.076),.004),2.,q);
      /* studs of the short wall, front and back */
      if(q.y<1.5){ float x=rep(q.x,.4); float st=box(vec3(x,q.y-.89,q.z),vec3(.022,.45,.046),.004); st=max(st,abs(q.x)-2.96); put(d,st,3.,q);
        float sb=box(vec3(x,q.y-.89,q.z+4.),vec3(.022,.45,.046),.004); put(d,max(sb,abs(q.x)-2.96),3.,q); }
      /* top plate, joists, floor */
      put(d,box(vec3(q.x,q.y-1.375,q.z),vec3(2.98,.038,.05),.004),2.,q);
      { float x=rep(q.x+.11,.4); float j=box(vec3(x,q.y-1.52,q.z+2.),vec3(.022,.108,2.04),.004); put(d,max(j,abs(q.x)-2.96),4.,q); }
      put(d,box(vec3(q.x,q.y-1.645,q.z+2.),vec3(2.96,.018,2.03),.002),5.,q);
      /* sheathing outside: boards from inside, painted siding from outside */
      { float lap=fine?.012*fract(q.y/.16):0.; float w=abs(q.z-.062+lap*step(0.,q.z-.06))-.012; w=max(w,max(abs(q.x)-3.,max((uOpen>.5?1.43:.405)-q.y,q.y-(uOut>.5?4.3+(3.3-abs(q.x))*.34:4.2))));
        if(uOut>.5){ w=max(w,-box2(vec2(q.x-1.55,q.y-2.55),vec2(.52,.45))); put(d,box(vec3(q.x-1.55,q.y-2.55,q.z-.04),vec3(.52,.45,.008),.002),9.,q);
          float fr=max(box2(vec2(q.x-1.55,q.y-2.55),vec2(.60,.53)),-box2(vec2(q.x-1.55,q.y-2.55),vec2(.52,.45))); fr=min(fr,max(min(abs(q.x-1.55),abs(q.y-2.55))-.018,box2(vec2(q.x-1.55,q.y-2.55),vec2(.52,.45)))); put(d,max(fr,abs(q.z-.08)-.02),10.,q);
          put(d,box(vec3(abs(q.x)-3.,q.y-2.3,q.z-.07),vec3(.06,1.9,.025),.004),10.,q);
          put(d,max(box(vec3(q.x,q.y-4.3-(3.3-abs(q.x))*.34,q.z+2.),vec3(3.35,.07,2.45),.01),abs(q.x)-3.35)*.9,11.,q); }
        put(d,w,6.,q);
        float side=max(abs(abs(q.x)-3.)-.014,max(abs(q.z+2.)-2.07,max((uOpen>.5?1.43:.405)-q.y,q.y-4.2))); put(d,side,6.,q); }
      /* plywood on the studs */
      if(uBrace>0.){ float id=floor((q.x+3.)/1.2); float k=sat(uBrace*1.8-id*.16); k=1.-(1.-k)*(1.-k); float x=rep(q.x+3.-.6,1.2); float pw=box(vec3(x,q.y-.895-(1.-k)*.05,q.z+.062+(1.-k)*.9),vec3(.592,.455,.011),.002); if(k>0.) put(d,max(pw,abs(q.x)-2.97),7.,q); }
      /* bolts: rod, square washer, hex nut */
      if(uBolt>0.&&q.y<.75&&abs(q.x)<2.9&&q.y>.3){ float id=floor((q.x+3.)/.8); float k=sat(uBolt*2.2-id*.14); k=k*k; vec3 b=vec3(rep(q.x+3.-.2,.8),q.y-.441-(1.-k)*.22,q.z+.092); b.x-=.0;
        if(k>0.){ float wa=box(b-vec3(0.,.008,.004),vec3(.045,.008,.032),.002); vec3 n=b-vec3(0.,.032,0.); float hx=max(max(abs(n.x)*.866+abs(n.z)*.5,abs(n.z))-.027,abs(n.y)-.017); float rd=disc(b-vec3(0.,.056,0.),.012,.034)+(fine?.0016*sin(b.y*1400.):0.); put(d,min(wa,min(hx,rd)),8.,q); } }
      return d*.62; }`,
  world: `
    const vec3 WARM=vec3(1.,.82,.58);
    vec3 sky(vec3 d){ vec3 c=mix(vec3(.028,.050,.095),vec3(.004,.008,.022),sat(d.y*2.2)); vec3 g=floor(d*260.); float st=h1(dot(g,vec3(1.,57.,113.))); c+=vec3(.5)*step(.9985,st)*sat(d.y*5.); return c; }
    float cone(vec3 p){ vec3 l=p-uLamp; float r=length(l); float c=dot(l/r,uAim); return (smoothstep(.80,.93,c)*.85+.15*smoothstep(.55,.85,c))/(1.+r*r*.22); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=march(ro,rd,.02,30.,px,130,.95); vec3 c;
      if(t>30.){ c=sky(rd); t=60.; }
      else { vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.0015)); map(p,px*t,true); float m=gM; vec3 q=gQ; vec3 qn=n;
        vec3 col=vec3(.1); float rough=.8, metal=0.;
        if(m<.5){ float a=nz(p*2.3).x, b=nz(p*19.).y, s=nz(p*55.).z; col=mix(vec3(.055,.038,.026),vec3(.20,.145,.095),sat(a*1.3-.2)); col*=.55+.9*b; col=mix(col,vec3(.26,.22,.17),smoothstep(.72,.8,s)); n=normalize(n+vec3(nz(p*40.).x-.5,0.,nz(p*40.).y-.5)*.9); rough=.95; }
        else if(m<1.5){ Skin s=skin(1,p,n,rd,px*t,1.6,.9); col=s.col*(.8+.35*nz(p*4.).x); n=s.n; rough=.85; }
        else if(m<4.5){ float id=floor((q.x+.2)/.4); vec3 sq=m==3.?q.yxz:(m==4.?q.zyx:q); vec3 sn=m==3.?n.yxz:(m==4.?n.zyx:n); vec3 sr=m==3.?rd.yxz:(m==4.?rd.zyx:rd); Skin s=skin(0,sq+vec3(id*1.7,id*.23,0.),sn,sr,px*t,.55,.7); col=s.col*(m==4.?.55:.9)*(.85+.3*h1(id)); n=m==3.?s.n.yxz:(m==4.?s.n.zyx:s.n); rough=.7; col=mix(col,col*1.5,edge(p,qn,.008)); }
        else if(m<5.5){ Skin s=skin(2,q.xzy,n.xzy,rd.xzy,px*t,1.1,.3); col=s.col*.35; rough=.85; }
        else if(m<6.5){ if(rd.z<0.&&q.z>.0&&uOut>.5){ Skin s=skin(3,q,n,rd,px*t,1.57,.6); col=clamp(s.col/sMean[3],.5,1.5)*vec3(.17,.25,.34); n=s.n; col*=.6+.4*smoothstep(0.,.25,fract(q.y/.16)); rough=.6; }
          else { float id=floor(q.y/.19); Skin s=skin(0,q+vec3(id*3.1,id*.4,0.),n,rd,px*t,.9,.6); col=s.col*.34*(.75+.5*h1(id)); n=s.n; col*=.25+.75*smoothstep(.0,.035,abs(fract(q.y/.19)-.5)*2.*.19); rough=.85; } }
        else if(m<7.5){ Skin s=skin(2,q,n,rd,px*t,.9,.5); col=s.col*1.15; n=s.n; rough=.65; vec2 g=vec2(mod(q.x+.2,.4)-.2,mod(q.y-.5,.11)-.055); col*=1.-.75*smoothstep(.008,.004,length(g)); col*=smoothstep(.0,.012,abs(abs(mod(q.x+3.,1.2)-.6)-.6)); }
        else if(m<8.5){ col=vec3(.62,.63,.65); rough=.28; metal=1.; }
        else if(m<9.5){ col=vec3(0.); }
        else if(m<10.5){ col=vec3(.55,.53,.48); rough=.5; }
        else { col=vec3(.035,.03,.032)*(.6+.8*step(.5,fract(q.x*5.+floor(q.z*3.3)*.5))); rough=.75; }
        float ao=occlusion(p,qn,.16);
        /* torch */
        vec3 L=uLamp-p; float r=length(L); L/=r; float cn=cone(p); float sh=cn*uTorch>.002?shadow(p+qn*.006,L,.012,r,14.,j):0.;
        vec3 v=-rd;
        c=shine(col,rough,metal,n,v,L)*WARM*cn*sh*uTorch*9.;
        c+=col*(metal>.5?.3:1.)*ao*vec3(.020,.032,.062)*(.6+.4*n.y)*(1.+2.2*uOut);
        c+=col*ao*WARM*uTorch*.035;
        if(metal>.5) c+=gloss(col,rough,metal,n,v)*(vec3(.02,.03,.05)+WARM*uTorch*.25*ao*pow(sat(dot(reflect(rd,n),L)*.5+.5),4.));
        if(uOut>.5){ float moon=shadow(p+qn*.01,uSun,.03,8.,10.,j); c+=shine(col,rough,0.,n,v,uSun)*vec3(.42,.55,.85)*moon*1.6;
          vec3 wl=vec3(1.55,2.4,.35)+vec3(uSlide,0.,uSlide*.35)-p; float wr=length(wl); c+=col*WARM*sat(dot(n,wl/wr))*.55/(1.+wr*wr*1.6)*ao;
          if(m>8.5&&m<9.5){ vec2 w=vec2(q.x-1.55,q.y-2.55); c=vec3(2.2,1.35,.55)*(.55+.45*smoothstep(.5,0.,length(w-vec2(.1,.15))))*(.85+.15*step(.25,abs(w.x))); } }
      }
      /* dust in the torch beam and after the fall */
      float tm=min(t,7.), dt=tm/14.; vec3 air=vec3(0.); float tr=1.;
      for(int i=0;i<14;i++){ vec3 p=ro+rd*(float(i)+j)*dt; float low=exp(-max(p.y,0.)*3.)*smoothstep(.35,.85,nz(p*2.2+vec3(0.,-uT*.15,uT*.05)).x); float den=.012+uDust*low*1.6; if(uOut<.5||p.z>.1){ air+=tr*den*dt*(WARM*cone(p)*uTorch*(1.-.6*uOut)*2.6+vec3(.012,.018,.035)); tr*=exp(-den*dt*.8*step(.02,uDust)); } }
      c=c*tr+air; return vec4(c,t); }` } });
  W.sun(-135, 38);
  const hero = new THREE.Box3(new THREE.Vector3(-1.6, 0, -.1), new THREE.Vector3(.6, 1.35, .1)); kit.hero(S, () => hero);
  const cue = kit.cues(), sm = (a, b, x) => kit.smooth(kit.clamp((x - a) / (b - a))), E = kit.ease, lerp = kit.lerp;
  const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const view = (pos, look, fov, lampOff = [.45, -.05, .1], aim = look) => { W.camera(pos, look, fov); U.uLamp.value.set(pos[0] + lampOff[0], pos[1] + lampOff[1], pos[2] + lampOff[2]); U.uAim.value.set(...aim).sub(U.uLamp.value).normalize(); W.lens.focus = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]); W.lens.aperture = .012; W.lens.max = .012; };
  return {
    enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) {
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, b = state.beat, t = state.t;
      let lean = 0, slide = 0, brace = 0, bolt = 0, torch = 1, dust = 0, out = 0; U.uOpen.value = 0; const cues = [];
      if (part === 'under') {
        if (b < 1) { const k = E(sm(.12, .8, p0)); torch = p0 < .08 ? 0 : p0 < .12 ? .5 : p0 < .15 ? .1 : .7; view(mix3([-.35, .72, -.85], [.95, .80, -2.55], k), mix3([-.6, .50, 0], [-.35, 1.06, 0], k), 50, [.3, -.1, .15], mix3([-.62, .44, 0], [-.62, .9, 0], k)); cues.push([p0 > .09, 'switch', { gain: .8 }]); }
        else if (b < 2) { const shake = sm(.04, .2, p1) * (1 - sm(.55, .75, p1)), fall = kit.clamp((p1 - .3) / .26), land = sm(.56, .62, p1); lean = -(.72 * fall * fall * fall) + .045 * shake * Math.sin(p1 * 120) * (1 - fall) + .03 * Math.sin(p1 * 90) * land * (1 - sm(.62, .8, p1)); dust = .5 * sm(.45, .6, p1) * (1 - .65 * sm(.72, 1, p1)) + .05 * shake;
          /* outside, the short wall bare: the whole house comes down on it */
          out = 1; U.uOpen.value = 1; const k = E(sm(0, .5, p1)), j = shake * .02 + land * (1 - sm(.6, .75, p1)) * .05; view([lerp(-6.4, -5.6, k) + j * Math.sin(t * 47), lerp(1.25, 1.0, k) + j * Math.sin(t * 61), lerp(7.4, 6.6, k)], [-1.0, 1.5, 0], 50, [2.6, .5, -.6], [-.8, .8, 0]); torch = .9; hero.set(new THREE.Vector3(-3.0, 0, -.1), new THREE.Vector3(2.0, 1.6, .2));
          cues.push([p1 > .06, 'rocks', { gain: .5 }], [p1 > .3, 'creak', { gain: .9 }], [p1 > .54, 'boom', { gain: .8 }]); }
        else { out = 1; const s1 = sm(.12, .55, p2); slide = .62 * s1 * s1 + .02 * Math.sin(p2 * 130) * sm(.05, .2, p2) * (1 - sm(.55, .7, p2)); dust = .5 * sm(.3, .55, p2) * (1 - sm(.7, 1, p2)); torch = .6;
          const k = E(sm(0, .8, p2)); view(mix3([5.0, 1.1, 4.6], [4.3, .75, 3.3], k), mix3([2.2, 1.3, 0], [2.6, .8, 0], k), 46, [-1.2, .1, .3], [3.1, .4, 0]); torch = .6; hero.set(new THREE.Vector3(2.2, 0, -.1), new THREE.Vector3(3.4, 1.4, .2));
          cues.push([p2 > .14, 'creak', { gain: .9 }], [p2 > .52, 'thud', { gain: 1 }]); }
      } else if (part === 'braced') {
        brace = b < 1 ? E(sm(.08, .62, p0)) : 1; bolt = b < 1 ? sm(.55, .92, p0) : 1;
        const shake = sm(.05, .2, p1) * (1 - sm(.6, .8, p1)); if (b === 1) { lean = .006 * shake * Math.sin(p1 * 130); dust = .4 * sm(.2, .4, p1) * (1 - .6 * sm(.6, .95, p1)); }
        torch = .55; const k = E(sm(0, .7, p0)), c = E(sm(0, .75, p2)), d = E(sm(0, .35, p1)), j = shake * .016 * (b === 1 ? 1 : 0);
        if (b >= 2) { out = 1; torch = .55; const m = E(sm(0, .8, p2)); view(mix3([-6.8, 1.4, 7.0], [-6.2, 1.1, 5.8], m), mix3([-3.3, 2.0, 0], [-3.1, 1.9, 0], m), 48, [1.2, .1, .3], [-2.0, .5, 0]); hero.set(new THREE.Vector3(-3.0, 0, -.1), new THREE.Vector3(-1.0, 2.0, .2)); } else view(mix3(mix3(mix3([.95, .80, -2.55], [.65, .78, -2.35], k), [1.5, .62, -1.45], d), [-.05, .62, -.92], c).map((v, i) => v + j * Math.sin(t * (47 + i * 9))), mix3(mix3(mix3([-.35, 1.08, 0], [-.45, 1.04, 0], k), [-.3, 1.12, 0], d), [-.62, .52, -.05], c), 50, [.35, -.05, .1]);
        cues.push([p0 > .12, 'knock', { gain: .8 }], [p0 > .3, 'knock', { gain: .7, pitch: 1.1 }], [p0 > .7, 'snap', { gain: .7 }], [p1 > .08, 'rocks', { gain: .6 }]); if (b < 2) hero.set(new THREE.Vector3(-1.6, .1, -.1), new THREE.Vector3(.4, 1.25, 0));
      } else {
        brace = 1; bolt = 1; torch = b < 1 ? (p0 < .14 ? 0 : p0 < .18 ? .8 : p0 < .22 ? .1 : 1) : 1;
        const k = E(sm(0, .8, p1)); torch = torch * .7;
        view(mix3([-.28, .57, -.50], [.25, .66, -1.35], k), mix3([-.40, .49, -.088], [-.3, .62, -.05], k), lerp(36, 52, k), mix3([.22, .06, -.1], [.35, -.05, .1], k));
        if (b < 1) { const e = E(sm(.2, 1, p0)); view(mix3([-.22, .60, -.62], [-.30, .56, -.46], e), [-.40, .48, -.088], 36, [.22, .08, -.1]); }
        cues.push([p0 > .15, 'switch', { gain: .8 }]); if (b < 1) hero.set(new THREE.Vector3(-.46, .42, -.12), new THREE.Vector3(-.34, .52, -.06)); else hero.set(new THREE.Vector3(-1.3, .42, -.12), new THREE.Vector3(.5, .9, 0));
      }
      U.uLean.value = lean; U.uSlide.value = slide; U.uBrace.value = brace; U.uBolt.value = bolt; U.uTorch.value = torch; U.uDust.value = dust; U.uOut.value = out;
      caps.update(state); cue.update(state, cues);
    },
    render(target, state) { W.render(target, state, { post: { exposure: 1.15, contrast: 1.12, saturation: 1.05, bloom: .45, threshold: 1.1, vignette: .32 } }); } };
}
