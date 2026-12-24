// The peak: a block of one hundred windows at night, one window for one student. Computed per pixel, without marching:
// facade, window rooms, roof clock, wet street and the blocks behind are solved exactly.
// Beat 1 one lit window, close. Beat 2 the camera falls back and the other ninety-nine come on. Beat 3 as many windows go dark as
// options.share says (students who got at least eight hours). Beat 4 the camera rises to the roof clock, which reads eleven.
// 1 unit = 1 m. options: share (0..1 of windows that go dark, from the ledger)
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats);
  const N = Math.round((o.share ?? .24) * 100), HERO = 56, order = Array.from({ length: 100 }, (_, i) => i).filter(i => i !== HERO);
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const rank = new Array(100).fill(99); order.forEach((id, k) => rank[id] = k); rank[HERO] = 99;
  const W = kit.world(S, { quality: .85, uniforms: { uRank: rank, uAll: 0, uOut: 0, uN: N }, glsl: { map: `
    uniform float uRank[100]; uniform float uAll,uOut,uN;
    float map(vec3 p,float px,bool fine){ return 1e3; }`,
  world: `
    const vec2 ORG=vec2(-6.5,1.0), CELL=vec2(1.3,1.2);
    float inside(vec2 p,vec2 h,float e){ vec2 d=abs(p)-h; return 1.-smoothstep(-e,e,max(d.x,d.y)); }
    float onOf(float id){ float r=uRank[int(id)]; float come=id==56.?1.:smoothstep(0.,.08,uAll*1.3-h1(id*3.7+1.)-.02); float out_=r<uN?smoothstep(0.,.05,uOut*1.1-r/max(uN,1.)):0.; return come*(1.-out_); }
    vec3 warm(float id){ float h=h1(id*7.1+2.); return mix(vec3(1.25,.66,.25),vec3(1.1,.86,.55),h*h)*(.75+.4*h1(id*2.3)); }
    /* one window room, seen through the opening */
    vec3 room(vec2 q,vec3 rd,float id,float px){ float on=onOf(id); vec2 half_=vec2(.43,.42); float dz=max(-rd.z,.2); vec2 b=q+rd.xy/dz*.55, s=q+rd.xy/dz*.14;
      float side=1.-inside(s,half_,px); vec3 li=warm(id);
      vec3 wall=vec3(.55,.42,.3)*(.45+.55*exp(-6.*dot(b-vec2(h1(id)-.5,-.1),b-vec2(h1(id)-.5,-.1)))); wall+=li*.9*exp(-70.*dot(b-vec2((h1(id+9.)-.5)*.6,-.14),b-vec2((h1(id+9.)-.5)*.6,-.14)));
      vec2 m=b-vec2((h1(id*5.)-.5)*.35,-.2); float who=step(.42,h1(id*11.+3.)); float body=max(1.-smoothstep(.085-px,.085+px,length(m-vec2(0.,.02))), inside(m+vec2(0.,.2),vec2(.13,.13),px*2.)); wall*=1.-.86*body*who;
      float shelf=inside(b-vec2(-.22,.14),vec2(.14,.015),px); wall*=1.-.6*shelf;
      vec3 lit=wall*li*1.25; float cur=step(.62,h1(id*13.+1.))*inside(s-vec2(h1(id*17.)>.5?.3:-.3,0.),vec2(.15,.5),px); lit=mix(lit,li*.45*(.8+.2*sin(s.x*90.)),cur);
      vec3 dark=vec3(.010,.017,.034)*(1.+1.6*smoothstep(-.4,.5,q.y+q.x*.6)); vec3 c=mix(dark,lit,on); c=mix(c,mix(vec3(.02,.025,.04),li*.35,on),side);
      float bar=max(inside(q,vec2(.014,.5),px),inside(q-vec2(0.,.1),vec2(.5,.014),px)); c=mix(c,vec3(.02,.022,.03)+li*.05*on,bar); return c; }
    vec3 facade(vec2 p,vec3 rd,float px){ vec2 g=(p-ORG)/CELL; vec2 i=floor(g); vec2 q=(g-i-.5)*CELL;
      float n=fbm(vec3(p*2.2,3.)); vec3 c=vec3(.030,.036,.055)*(.75+.5*n); { vec2 bk=p*vec2(4.2,11.); bk.x+=.5*mod(floor(bk.y),2.); vec2 bf=fract(bk); float e_=px*11.; float mortar=max(1.-smoothstep(.08-e_,.08+e_,bf.y),1.-smoothstep(.04-e_,.04+e_,bf.x)); float fade=1.-smoothstep(.25,.8,e_); c*=1.+fade*((h1(dot(floor(bk),vec2(13.,71.)))-.5)*.8+mortar*.9-.1); } c*=1.-.35*smoothstep(.45,.6,abs(q.y)); c+=vec3(.012,.014,.022)*inside(q-vec2(0.,-.55),vec2(.65,.05),px);
      if(i.x>=0.&&i.x<10.&&i.y>=0.&&i.y<10.){ float id=i.x+10.*i.y; float on=onOf(id); float w=inside(q,vec2(.43,.42),px);
        float spill=exp(-9.*max(0.,length(max(abs(q)-vec2(.43,.42),0.)))); c+=warm(id)*on*.055*spill;
        c=mix(c,vec3(.075,.085,.12),inside(q,vec2(.49,.48),px)); c=mix(c,room(q,rd,id,px),w); c=mix(c,vec3(.13,.14,.18)+warm(id)*on*.18,inside(q-vec2(0.,-.48),vec2(.54,.035),px)); }
      /* the door */
      c=mix(c,vec3(.55,.36,.18)*(.3+.7*smoothstep(.95,0.,p.y)),inside(p-vec2(0.,.42),vec2(.55,.42),px)*.6);
      return c; }
    vec3 clockFace(vec2 p,float px){ vec2 d=p-vec2(3.2,14.55); float r=length(d); vec3 c=vec3(1.05,.95,.72)*(1.-.18*r*r);
      for(int k=0;k<12;k++){ float a=float(k)/12.*6.2831853; vec2 u=vec2(sin(a),cos(a)); float along=dot(d,u), off=abs(dot(d,vec2(u.y,-u.x))); float m=(1.-smoothstep(.022,.022+px,off))*step(.68,along)*step(along,.84); c*=1.-.9*m; }
      vec2 h=vec2(sin(-.5235988),cos(-.5235988)); float hh=length(d-h*clamp(dot(d,h),0.,.48)); float mm=length(d-vec2(0.,1.)*clamp(d.y,0.,.72)); c*=smoothstep(.04,.04+px,hh)*smoothstep(.022,.022+px,mm); c*=smoothstep(.07,.07+px,r);
      return mix(c,vec3(.05,.055,.075),smoothstep(.88,.88+px,r)); }
    vec3 skyc(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.028,.042,.085),vec3(.004,.008,.022),smoothstep(0.,.5,y)); c+=vec3(.06,.030,.022)*exp(-y*11.);
      vec3 g=d*190.; float h=h1(dot(floor(g),vec3(1.,57.,113.))); c+=vec3(.6,.7,.9)*step(.987,h)*smoothstep(.32,0.,length(fract(g)-.5))*smoothstep(.06,.25,y); return c; }
    /* what a ray sees: rgb and distance */
    vec4 see(vec3 ro,vec3 rd,float px){ float far=300.; vec4 r=vec4(skyc(rd),far);
      if(rd.z<-1e-4){
        float t=(-13.-ro.z)/rd.z; vec3 p=ro+rd*t; float cellx=floor((p.x+4.)/9.); float top=6.+9.*h1(cellx+40.); float lx=fract((p.x+4.)/9.)*9.;
        if(p.y<top&&lx<8.2){ vec2 g=vec2(lx/.9,p.y/1.1); vec2 i=floor(g), f=fract(g)-.5; vec3 c=vec3(.011,.015,.028); float h=h1(dot(i,vec2(7.,31.))+cellx*91.); float e=px*t; c+=vec3(.55,.34,.16)*step(.78,h)*inside(f,vec2(.24,.26),e)*.4; r=vec4(c,t); }
        t=-ro.z/rd.z; p=ro+rd*t; float e=max(px*t*.7,.003);
        if(t>0.){
          vec2 d=p.xy-vec2(3.2,14.55);
          if(length(d)<1.0) r=vec4(clockFace(p.xy,e),t);
          else if(abs(d.x)<1.15&&p.y>13.4&&p.y<15.75+.5*(1.-abs(d.x))) r=vec4(vec3(.028,.033,.052),t);
          else if(abs(p.x)<7.0&&p.y<13.4&&p.y>0.) r=vec4(facade(p.xy,rd,e),t);
          else if(abs(p.x)<7.15&&p.y>=13.4&&p.y<13.62) r=vec4(vec3(.07,.08,.115),t); } }
      return r; }
    vec4 world(vec3 ro,vec3 rd,float px,float j){
      vec4 r=see(ro,rd,px);
      if(rd.y<-1e-4){ float t=-ro.y/rd.y; if(t<r.w){ vec3 p=ro+rd*t; float lod=min(px*t*3.,1.); vec4 a=nz(vec3(p.xz*.7,1.)), b=nz(vec3(p.xz*vec2(5.,9.),uT*.15));
          float puddle=smoothstep(.42,.62,a.x); vec3 n=normalize(vec3((b.x-.5)*.05*(1.-lod),1.,(b.y-.5)*.16*(1.-lod)+(j-.5)*(.02+.06*(1.-puddle))));
          vec3 m=reflect(rd,n); m.y=max(m.y,.002); vec4 g=see(p,m,px*(3.+10.*(1.-puddle))); float f=.04+.96*pow(1.-max(dot(-rd,n),0.),4.);
          vec3 c=vec3(.006,.008,.014)*(.6+.8*b.z)+g.rgb*mix(f*.5,min(f*2.2,.8),puddle); c=mix(c,vec3(.014,.02,.038),smoothstep(30.,90.,t)); r=vec4(c,t); } }
      return r; }` } });
  W.sun(200, 35);
  const cue = kit.cues();
  kit.hero(S, () => new kit.THREE.Box3(new kit.THREE.Vector3(-7, 1, -.1), new kit.THREE.Vector3(7, 13, .1)));
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { const p = i => state.p[i] ?? 0;
      W.u.uAll.value = kit.clamp((p(1) - .15) / .65); W.u.uOut.value = kit.ease(kit.clamp((p(2) - .15) / .7));
      W.shots(state, [
        { pos: [1.0, 7.9, 4.6], look: [.75, 7.65, 0], fov: 40 },
        { pos: [-6.2, 5.2, 27], look: [-6.0, 7.6, 0], fov: 40, to: .7 },
        { pos: [-6.9, 6.2, 27.5], look: [-6.7, 9.1, 0], fov: 40 },
        { pos: [-6.0, 7.5, 24], look: [-4.8, 10.4, 0], fov: 40 }], { sway: .02 });
      caps.update(state);
      cue.update(state, [[p(1) > .25, 'switch', { gain: .5 }], [p(1) > .45, 'switch', { gain: .35, pitch: 1.3 }], [p(2) > .25, 'click', { gain: .6 }], [p(2) > .45, 'click', { gain: .5, pitch: .8 }], [p(2) > .65, 'sub', { gain: .5 }], [p(3) > .5, 'gong', { gain: .3 }]]);
    },
    render(target, state) { W.render(target, state, { post: { exposure: 1.3, contrast: 1.06, bloom: .55, threshold: .85, vignette: .28 } }); } };
}
