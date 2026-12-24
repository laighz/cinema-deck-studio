// The ground under a wheat field, cut open. 1 unit is about a metre near the top; below the water table the cut is drawn by
// share of water, not by depth: the bright band is young/all of the saturated zone (the ledger's upper limit), the rest is old.
// Beat 1 the pump on the field and the pipe going down. Beat 2 the camera sinks to the thin young band. Beat 3 far back:
// the whole body of water, the band a thread on top of it. options: young (share 0..1)
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, young = o.young ?? .06;
  const S = kit.stage({ fov: 38, near: .1, far: 400, fog: 0, sun: [-45, 35], window: false,
    palette: { base: 'gold', key: '#ffe2b4', keyI: 3.6, fill: '#9db8e0', fillI: .9, bounce: .8, post: { exposure: 1.1 } } });
  const TABLE = -2, DEEP = 20, BAND = young * DEEP, PX = 3.2;
  const U = { uBand: { value: BAND }, uRain: { value: 1 }, uGlow: { value: 0 } };
  const W = kit.world(S, { uniforms: U, quality: .5, warm: 8, glsl: {
    map: `uniform float uBand,uRain,uGlow; float gM;
      float map(vec3 p,float px,bool fine){
        float wob=(nz(vec3(p.x*.35,p.y*.35,1.)).x-.5)*.55+(nz(vec3(p.x*1.6,p.y*1.6,4.)).y-.5)*.14*(1.-smoothstep(.05,.2,px));
        float edge=-8.6+(nz(vec3(p.y*.45,p.z*.3,7.)).x-.5)*1.6;
        float g=max(max(p.z-wob*.5,p.y),edge-p.x); float d=g; gM=1.;
        float floor_=p.y+23.6+(nz(vec3(p.xz*.12,2.)).x-.5)*1.6; if(floor_<d){ d=floor_; gM=2.; }
        vec3 q=p-vec3(${PX.toFixed(2)},-6.6,.28); float pipe=max(length(q.xz)-.16,abs(q.y)-6.7);
        pipe=min(pipe,max(length(q.xz)-.21,abs(mod(q.y+1.2,2.4)-1.2)-.07)); pipe=max(pipe,abs(q.y)-6.75); if(pipe<d){ d=pipe; gM=3.; }
        return d; }`,
    world: `
      const vec3 SUNC=vec3(1.,.82,.58)*3.1, SKYC=vec3(.34,.48,.72);
      vec3 sky(vec3 rd){ float h=max(rd.y,0.); vec3 c=mix(vec3(.95,.72,.48),vec3(.16,.34,.62),pow(sat(h*2.4),.62)); c+=vec3(1.,.7,.4)*pow(max(dot(rd,uSun),0.),8.)*.25;
        float cl=smoothstep(.5,.78,fbm(vec3(rd.x*5./(h+.16),rd.z*3./(h+.16),uT*.01))); c=mix(c,vec3(.98,.85,.72),cl*.5*smoothstep(0.,.12,h));
        float ridge=.018+.03*nz(vec3(rd.x*6.,0.,3.)).x; c=mix(c,vec3(.17,.15,.07),smoothstep(ridge+.004,ridge-.004,rd.y));
        if(rd.y<-.004) c=mix(vec3(.22,.17,.09),c,exp(rd.y*14.)); return c; }
      /* grains: the nearest pebble of a jittered grid, its rounded height and its own random number */
      vec4 grain(vec2 p){ vec2 i=floor(p),f=fract(p); float best=9.; vec2 bv=vec2(0.); float id=0.;
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 h=h2(i+g); vec2 v=g+.15+.7*h-f; float r=.36+.26*fract(h.x*13.7); float d=length(v*vec2(1.,1.18))/r; if(d<best){ best=d; bv=v/r; id=h.y; } }
        return vec4(best,bv,id); }
      vec4 world(vec3 ro,vec3 rd,float px,float j){
        float t=march(ro,rd,.1,200.,px,90,.85); if(t>190.) return vec4(sky(rd),200.);
        vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.004)); map(p,px*t,false); float m=gM; float fw=px*t;
        vec3 col; float nl=max(dot(n,uSun),0.); float sh=m==3.?1.:shadow(p+n*.04,uSun,.05,14.,10.,j); float ao=occlusion(p,n,.5);
        vec3 amb=SKYC*(.55+.45*n.y)*ao+vec3(.16,.11,.07)*ao;
        if(m==3.){ vec3 r=reflect(rd,n); float rib=.9+.1*sin(p.y*40.); vec3 alb=vec3(.17,.2,.23)*rib; col=alb*(nl*SUNC+amb)+sky(r)*.16+SUNC*pow(max(dot(r,uSun),0.),30.)*.25; return vec4(col,t); }
        if(m==2.){ vec3 alb=mix(vec3(.025,.02,.018),vec3(.07,.05,.035),nz(vec3(p.xz*.6,1.)).x); return vec4(alb*(nl*sh*SUNC+amb),t); }
        float cut=step(p.y,-.04);
        if(cut<.5){ vec3 alb=mix(vec3(.19,.12,.05),vec3(.42,.3,.12),nz(vec3(p.xz*1.3,1.)).x); alb*=.8+.2*sin(p.z*5.+nz(vec3(p.xz*.5,2.)).x*3.); return vec4(mix(alb*(nl*sh*SUNC+amb),sky(vec3(rd.x,.02,rd.z)),1.-exp(-t*.006)),t); }
        /* the cut face: u runs along it, d is the depth under the field */
        vec2 u=vec2(p.x+p.z,p.y); float d=-p.y, wav=(nz(vec3(u.x*.5,3.,0.)).x-.5)*.45+(nz(vec3(u.x*2.1,8.,0.)).y-.5)*.1;
        float tb=${(-TABLE).toFixed(1)}+wav*.5, yb=tb+uBand;
        vec3 alb; float wet=0.; vec2 bump=vec2(0.); float gloss=0.; vec3 glow=vec3(0.);
        if(d<tb){ float sc=5.5; vec4 g=grain(u*sc); float top=smoothstep(.5+wav,.38+wav,d);
          alb=mix(vec3(.27,.17,.09),vec3(.48,.34,.19),sat(.5+(g.w-.5)*.9+nz(vec3(u*.9,2.)).x-.5)); alb*=.72+.28*smoothstep(1.2,.5,g.x);
          alb=mix(alb,vec3(.07,.043,.026)*(.6+.8*nz(vec3(u*14.,1.)).x),top); bump=g.yz*.5*smoothstep(1.1,.6,g.x)*(1.-smoothstep(.5/sc,2./sc,fw));
          float root=smoothstep(.035,.0,abs(nz(vec3(u.x*5.,u.y*.7,2.)).x-.5)-.004)*smoothstep(1.3,.05,d); alb=mix(alb,vec3(.55,.43,.24),root*.6); }
        else { float young_=step(d,yb); float sc=young_>.5?4.2:2.5; vec4 g=grain(u*sc);
          float stone=smoothstep(1.02,.86,g.x); float deep=sat((d-yb)/17.);
          float dk=smoothstep(0.,.55,deep); vec3 water=young_>.5?vec3(.02,.55,.72):mix(vec3(.01,.09,.24),vec3(.004,.02,.08),dk);
          vec3 rock=mix(vec3(.30,.20,.12),vec3(.55,.46,.33),g.w); rock=mix(rock,vec3(.19,.17,.17),step(.72,fract(g.w*7.)));
          rock=mix(rock,rock*vec3(.35,.6,1.),young_>.5?.15:.62+.3*deep); rock*=young_>.5?1.:mix(.6,.22,dk);
          float lodg=1.-smoothstep(.5/sc,1.6/sc,fw); alb=mix(mix(water,rock,.55),mix(water,rock,stone),lodg); wet=1.-stone*lodg;
          bump=g.yz*.62*stone*lodg;
          if(young_>.5){ float fl=nz(vec3(u.x*3.5,u.y*3.5+uT*1.3,uT*.25)).x; glow=vec3(.03,.42,.55)*(wet*.85+.12)*(.6+.8*smoothstep(.45,.75,fl)); }
          else glow=water*wet*(.25+.5*smoothstep(.55,.8,nz(vec3(u.x*.7,u.y*1.2+uT*.08,5.)).x));
          gloss=wet; }
        /* the lines that separate: water table and the floor of the young water */
        float lw=max(fw*1.6,.03);
        vec3 nn=normalize(n+vec3(bump.x,bump.y,0.)*.9); float l=max(dot(nn,uSun),0.);
        col=alb*(l*sh*SUNC*mix(1.,.45,sat((d-4.)/14.))+amb*.9)+glow;
        col+=SUNC*pow(max(dot(reflect(rd,nn),uSun),0.),24.)*.18*gloss*sh;
        col=mix(col,vec3(.55,.95,1.)*1.4,smoothstep(lw,0.,abs(d-tb))*.9);
        col=mix(col,vec3(.75,.9,.95),smoothstep(lw*.8,0.,abs(d-yb))*.75*step(tb,d+lw));
        col*=1.-.45*smoothstep(.0,.25,p.z+.3)*0.;
        return vec4(col,t); }` } });
  W.sun(-135, 34);

  // the field on top of the cut, and the pump the whole talk is about
  const R = kit.rng ? kit.rng(11) : null; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const places = []; for (let i = 0; i < 620; i++) { const x = -8 + rnd() * 30, z = -.5 - Math.pow(rnd(), 1.6) * 26; if (Math.abs(x - PX) < 1.7 && z > -2.6) continue; places.push([x, 0, z, rnd() * 6.3, .75 + rnd() * .5]); }
  kit.models(S, 'wheat', places, { height: .85 });
  const pump = kit.model(S, 'pump', { height: 2.1, at: [PX, -.05, -.25], rotY: -.5, lift: .55 });
  const box = new THREE.Box3(), band = new THREE.Box3(new THREE.Vector3(-4, TABLE - BAND, 0), new THREE.Vector3(8, TABLE, .2));
  const all = new THREE.Box3(new THREE.Vector3(-8.6, -20, 0), new THREE.Vector3(12, TABLE, .2)); let now = 0; kit.hero(S, () => now === 0 ? box.setFromObject(pump) : now === 1 ? band : all);
  const table = kit.label(S, 'water table', { tint: '#241505', size: 40 }), recent = kit.label(S, 'younger than 50 years', { tint: '#021f29', size: 40, font: 'displayBold' }), old = kit.label(S, 'older than that', { tint: '#ffffff', size: 42 });
  const caps = kit.captions(S, spec.beats), cues = kit.cues();

  return {
    enter() { cues.reset(); }, resize() { W.reset(); },
    update(state) {
      now = state.beat;
      W.shots(state, [
        { pos: [.6, .9, 11.5], look: [1.2, .1, 0], fov: 40 },
        { pos: [-.4, -1.5, 9.2], look: [.3, -2.0, 0], fov: 40, ease: 'glide' },
        { pos: [-10.6, -8.4, 40], look: [-10, -8.8, 0], fov: 37, ease: 'glide' },
      ], { sway: .004 });
      caps.update(state);
      const p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      table.place([5.4, TABLE + .28, .4], state.beat === 0 ? (state.p[0] > .5 ? 1 : 0) : 0);
      recent.place([state.beat === 1 ? .6 : 5.6, TABLE - BAND * .5, .4], state.beat === 1 && p1 > .7 ? 1 : state.beat === 2 && p2 > .7 ? 1 : 0);
      old.place([state.beat === 1 ? .6 : 5.6, state.beat === 1 ? TABLE - BAND - .9 : -14, .4], state.beat === 1 && p1 > .85 ? 1 : state.beat === 2 && p2 > .8 ? 1 : 0);
      cues.update(state, [[state.p[0] > .1, 'drip', { gain: .5 }], [p1 > .6, 'drip', { gain: .7, pitch: 1.3 }], [p2 > .25, 'sub', { gain: .6 }]]);
    },
    render(target, state) { kit.tick(S, state, 0); W.render(target, state, { shafts: .05, post: { exposure: 1.05, contrast: 1.12, saturation: 1.1, vignette: .22 } }); },
  };
}
