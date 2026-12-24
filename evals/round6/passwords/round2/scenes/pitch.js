// The club's own ground, outdoors, computed per pixel. 1 unit = 1 m.
// part "gate" (day): the gate to the pitch with two padlocks. part "close" (night): four keys on the rail in front of the floodlit pitch.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, night = o.part === 'close';
  const S = kit.stage({ window: false, sun: night ? [20, 30] : [-48, 34], palette: night
      ? { base: 'night', key: '#cfdcff', keyI: .7, fill: '#5a6fa8', fillI: 1.3, bounce: .8, ink: '#fbf6ec', muted: '#d5d9e4' }
      : { base: 'gold', key: '#ffe2b4', keyI: 2.4, fill: '#8fb0e0', fillI: 1.5, bounce: 1.1, ink: '#ffffff', muted: '#eef4fb' } });
  const caps = kit.captions(S, spec.beats);
  const W = kit.world(S, { quality: .7, dof: true, uniforms: { uM: new THREE.Vector4(), uSwing: 0 }, glsl: {
    map: `uniform vec4 uM; uniform float uSwing; float gM;
      const float NIGHT=${night ? '1.' : '0.'};
      float cyl(vec3 p,vec3 a,vec3 b,float r){ return rod(p,a,b,r); }
      float map(vec3 p,float px,bool fine){
        float d=p.y; gM=0.;
        /* goal */
        vec3 g=p-vec3(-1.5,0.,-17.); float go=min(min(cyl(g,vec3(-3.66,0.,0.),vec3(-3.66,2.44,0.),.07),cyl(g,vec3(3.66,0.,0.),vec3(3.66,2.44,0.),.07)),cyl(g,vec3(-3.66,2.44,0.),vec3(3.66,2.44,0.),.07));
        go=min(go,min(cyl(g,vec3(-3.66,2.44,0.),vec3(-3.66,.05,-2.),.04),cyl(g,vec3(3.66,2.44,0.),vec3(3.66,.05,-2.),.04))); if(go<d){ d=go; gM=1.; }
        /* floodlight masts */
        for(int i=0;i<4;i++){ vec3 m=p-mastAt(i); float md=cyl(m,vec3(0.,-13.,0.),vec3(0.),.16); if(md<d){ d=md; gM=3.; } float hd=box(m-vec3(0.,.35,.05),vec3(1.1,.55,.12),.04); if(hd<d){ d=hd; gM=4.+float(i)*.1; } }
        /* the gate or the rail */
        float w=1e3;
        if(NIGHT<.5){
          vec3 q=p; w=box(q-vec3(.66,.76,-.065),vec3(.085,.76,.085),.012);
          for(int i=0;i<4;i++){ float y=1.38-.38*float(i); w=min(w,box(q-vec3(-1.02,y,-.0),vec3(1.53,.055,.026),.008)); }
          w=min(w,box(q-vec3(-2.6,.8,0.),vec3(.05,.66,.032),.008)); w=min(w,box(q-vec3(-1.45,.8,-.04),vec3(.04,.62,.02),.008));
          w=min(w,cyl(q,vec3(-2.55,.28,-.04),vec3(.45,1.34,-.04),.024));
          w=min(w,box(q-vec3(1.9,1.0,-.02),vec3(1.1,.045,.024),.008)); w=min(w,box(q-vec3(1.9,.6,-.02),vec3(1.1,.045,.024),.008)); w=min(w,box(q-vec3(2.9,.6,-.02),vec3(.06,.6,.06),.01));
        } else {
          w=box(p-vec3(0.,1.62,-.07),vec3(1.5,.065,.035),.012);
          w=min(w,box(p-vec3(-1.55,.85,-.08),vec3(.06,.85,.06),.012)); w=min(w,box(p-vec3(1.55,.85,-.08),vec3(.06,.85,.06),.012));
        }
        if(w<d){ d=w; gM=2.; }
        return d; }`.replace('uniform vec4 uM;', 'uniform vec4 uM; vec3 mastAt(int i){ return i==0?vec3(-1.5,13.,-48.):i==1?vec3(23.,13.,-52.):i==2?vec3(7.,13.,-34.):vec3(14.,13.,-43.); }'),
    world: `float on(int i){ return i==0?uM.x:i==1?uM.y:i==2?uM.z:uM.w; }
      vec3 skyc(vec3 d){ float y=max(d.y,0.), az=atan(d.x,-d.z);
        vec3 c; if(NIGHT<.5){ c=mix(vec3(.50,.64,.82),vec3(.035,.13,.38),smoothstep(0.,.3,y)); vec2 q=d.xz/(y+.12); float cl=smoothstep(.5,.8,fbm(vec3(q*.9,.6))+.25*fbm(vec3(q*3.7,2.))-.1); c=mix(c,vec3(.95,.88,.8)*(.72+.35*fbm(vec3(q*2.2,5.))),cl*smoothstep(.0,.07,y));
            c+=vec3(1.,.8,.5)*pow(max(dot(d,uSun),0.),12.)*.35; }
          else { c=mix(vec3(.075,.12,.23),vec3(.006,.012,.035),smoothstep(0.,.4,y)); c+=vec3(.9)*step(.9975,h1(floor(az*260.)*17.+floor(d.y*260.)*3.1))*smoothstep(.08,.2,y)*.6;
            float gl=(uM.x+uM.y+uM.z+uM.w)*.25; c+=vec3(.12,.15,.22)*gl*.1*exp(-y*9.); }
        float tl=.035+.028*fbm(vec3(az*9.,2.,.5))+.012*fbm(vec3(az*45.,1.,2.));
        if(d.y<tl){ vec3 tree=NIGHT<.5?vec3(.035,.085,.035):vec3(.006,.012,.016); tree*=.6+.9*fbm(vec3(az*70.,d.y*220.,1.)); c=mix(tree,c,NIGHT<.5?.18:.08); }
        return c; }
      vec4 world(vec3 ro,vec3 rd,float px,float j){
        float t=march(ro,rd,.05,120.,px,160,.9);
        vec3 glow=vec3(0.); if(NIGHT>.5) for(int i=0;i<4;i++){ glow+=vec3(.85,.92,1.)*halo(ro,rd,mastAt(i)+vec3(0.,.35,.3),min(t,120.))*on(i)*.14; }
        if(t>120.) return vec4(skyc(rd)+glow,120.);
        vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.0012)); map(p,px*t,true); float m=gM;
        float ao=occlusion(p,n,.3);
        vec3 alb=vec3(.3), em=vec3(0.);
        if(m<.5){ float stripe=step(.5,fract(p.x/3.2)); vec3 gr=mix(vec3(.05,.11,.028),vec3(.085,.16,.045),stripe); float fine=fbm(vec3(p.x*38.,p.z*38.,0.)), big=fbm(vec3(p.x*.9,p.z*.9,3.));
          gr*=mix(1.,.45+1.1*fine,1.-smoothstep(.004,.03,px*t)); gr*=.8+.4*big;
          float ln=min(min(abs(p.z+17.),abs(p.z+11.5)+step(5.,abs(p.x+1.5))*9.),abs(abs(p.x+1.5)-5.)+step(p.z,-17.)*9.+step(-11.5,p.z)*9.); ln=min(ln,abs(p.z+4.));
          alb=mix(gr,vec3(.55),1.-smoothstep(.05,.075+px*t,ln)); }
        else if(m<1.5) alb=vec3(.75);
        else if(m<2.5){ float gn=fbm(vec3(p.x*3.+nz(p*2.).x,p.y*46.,p.z*46.)); if(abs(n.x)<.9&&abs(p.x-.66)<.1) gn=fbm(vec3(p.x*46.,p.y*3.,p.z*46.)); alb=(NIGHT<.5?vec3(.42,.24,.11):vec3(.24,.12,.05))*(.55+.95*gn); }
        else if(m<3.5) alb=vec3(.12);
        else { int i=int(floor((m-4.)*10.+.5)); vec2 q=(p.xy-mastAt(i).xy-vec2(0.,.35)); float cell=step(length(fract(q/.42+.5)-.5),.34); alb=vec3(.1); em+=vec3(.9,.95,1.)*cell*on(i)*5.*step(.5,n.z); }
        vec3 li;
        if(NIGHT<.5){ float sh=shadow(p+n*.01,normalize(vec3(-.55,.55,.62)),.02,12.,14.,j); li=vec3(1.,.83,.58)*2.5*mix(.22,1.,m>1.5&&m<2.5?smoothstep(-.75,.15,p.x):1.)*max(dot(n,normalize(vec3(-.55,.55,.62))),0.)*sh+vec3(.28,.4,.65)*(.6+.4*n.y); }
        else { li=vec3(.05,.08,.17)*(.6+.4*n.y); for(int i=0;i<4;i++){ vec3 L=mastAt(i)-p; float r=length(L); li+=vec3(.8,.9,1.)*on(i)*max(dot(n,L/r),0.)*300./(r*r+90.); }
          vec3 L=vec3(.3,2.5,1.6)-p; li+=vec3(1.,.68,.36)*2.2*max(dot(n,normalize(L)),0.)/(1.+dot(L,L)*.35); }
        if(NIGHT<.5&&m>1.5&&m<2.5) li*=mix(.45,1.,smoothstep(-.75,.15,p.x));
        vec3 c=alb*li*(.35+.65*ao)+em;
        float f=1.-exp(-max(t-12.,0.)*.006); c=mix(c,skyc(normalize(vec3(rd.x,.06,rd.z))),f*.6);
        return vec4(c+glow,t); }` } });
  W.lens = { focus: 1.3, aperture: night ? .008 : .011, max: .012 };
  const steel = kit.material(S, { kind: 'metal', tint: '#a2a8b0' }), dark = kit.material(S, { kind: 'metal', tint: '#2a2c2e' }), brass = kit.material(S, { kind: 'metal', tint: '#c9a460' });
  const add = (geo, mat, at, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); if (rot) m.rotation.set(...rot); S.world.add(m); return m; };
  const box = new THREE.Box3(), B = (a, b) => box.set(new THREE.Vector3(...a), new THREE.Vector3(...b));
  const cues = kit.cues();
  let update, at = 0;

  if (!night) {
    kit.lamps(S, [{ at: [-1.4, 2.6, 1.8], to: [.55, 1.2, 0], color: '#ffd9a8', power: 3.2, reach: 3.5, angle: 26 }]);
    const X = .55, HASP = [1.38, 1.0], LH = .27;
    for (const y of HASP) {
      add(new THREE.BoxGeometry(.34, .056, .012), steel, [X - .135, y, .04]);   // kit-made: the hasp
      for (const x of [-.27, -.18]) add(new THREE.SphereGeometry(.011, 10, 8), dark, [X + x, y, .048]);   // kit-made: screws
      add(new THREE.TorusGeometry(.037, .0095, 10, 24), steel, [X, y, .068], [0, Math.PI / 2, 0]);   // kit-made: the staple the lock hangs in
    }
    const locks = HASP.map(y => kit.model(S, 'lock', { height: LH, at: [X - .028, y - LH * .93, .066], rotY: Math.PI + .12, split: true, lift: 1.35 }));
    const shackle = locks[0].part('^Object_6$'), rest = shackle.position.clone();
    const key = kit.model(S, 'key', { height: .19, at: [X - .03, 1.2, .1], lift: 1.6 });
    const tag = kit.print(S, { size: [.2, .13], px: 500, at: [X + .25, .9, .14], rotY: -.1, grain: .5, bend: .006 }, (g, w, h, font) => { g.fillStyle = '#ffcf3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1a17'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#1b1a17'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('anton', 110); g.fillText('CODE ON', w / 2, h * .33); g.fillText('YOUR PHONE', w / 2, h * .7, w - 70); });
    const cord = add(new THREE.CylinderGeometry(.0035, .0035, .2, 6), dark, [X + .085, .93, .12], [0, 0, 1.15]);   // kit-made: the cord of the tag
    kit.hero(S, () => at ? B([X - .2, .68, 0], [X + .36, 1.42, .1]) : B([X - .2, 1.08, 0], [X + .1, 1.43, .1]));
    update = (s, p1, p2) => {
      const come = smooth(clamp((p1 - .06) / .24)), turn = smooth(clamp((p1 - .34) / .14)), open = clamp((p1 - .5) / .1), swing = Math.sin(clamp((p1 - .5) / .45) * Math.PI * 4) * (1 - clamp((p1 - .5) / .45));
      const pull = clamp((p2 - .2) / .65), jerk = Math.sin(pull * Math.PI * 6) * (1 - pull);
      shackle.position.set(rest.x, rest.y + .1 * smooth(open), rest.z);
      locks[0].rotation.z = .34 * smooth(open) + swing * .12; locks[0].position.x = X - .028 - .044 * smooth(open); locks[0].position.y = 1.38 - LH * .93 - .036 * smooth(open);
      locks[1].rotation.z = jerk * .32;
      tag.mesh.visible = cord.visible = at > 0; tag.mesh.rotation.z = jerk * .25;
      key.visible = s.beat === 0 && p1 > .04; key.position.set(X - .03 - .044 * smooth(open), 1.2 - .032 * smooth(open), lerp(.45, .092, come)); key.rotation.set(Math.PI / 2, .5 + turn * Math.PI / 2, 0);
      W.shots(s, [
        { pos: [-.04, 1.3, 1.07], look: [.24, 1.355, 0], fov: 36 },
        { pos: [-.42, .96, 1.62], look: [.17, 1.2, 0], fov: 37, from: 0, to: .6 },
      ], { sway: .003 });
      W.lens.focus = at ? 1.72 : 1.12;
      cues.update(s, [[p1 > .34, 'click', { gain: .9 }], [p1 > .52, 'snap', { gain: 1 }], [p2 > .25, 'thud', { gain: 1 }], [p2 > .45, 'thud', { gain: .7, pitch: 1.1 }]]);
    };
  } else {
    kit.lamps(S, [{ at: [.6, 2.9, 2.2], to: [0, 1.15, 0], color: '#ffd29a', power: 1.1, reach: 4.5, angle: 40 }]);
    const HX = [-.78, -.26, .26, .78], H = .48, TOP = 1.56;
    const NAMES = [['EMAIL', 'Secretary'], ['BANK', 'Treasurer'], ['MEMBERS', 'Chair'], ['WEBSITE', 'Coach']];
    const DEC = [['1  EMAIL', 'own password', '+ 2-step'], ['2  LOGINS', 'one for', 'each person'], ['3  OFFICERS', 'use a password', 'manager'], ['4  LEAVERS', 'access ends', 'that day']];
    const card = (i, draw) => kit.print(S, { size: [.46, .34], px: 600, at: [HX[i], .9, .09], grain: .5, bend: .008 }, draw);
    const keys = [], front = [], back = [];
    HX.forEach((x, i) => {
      add(new THREE.CylinderGeometry(.012, .012, .09, 12), brass, [x, TOP, .0], [Math.PI / 2, 0, 0]);   // kit-made: the hook
      keys.push(kit.model(S, 'keyring', { height: H, at: [x + .004, TOP - H * .96, .03], rotY: (i % 2 ? .3 : -.3), lift: 1.5 }));
      front.push(card(i, (g, w, h, font) => { g.fillStyle = '#d9cfb8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1a17'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('anton', 120); g.fillText(NAMES[i][0], w / 2, h * .36, w - 40); g.fillStyle = '#8d1408'; g.font = font('serifIt', 100); g.fillText(NAMES[i][1], w / 2, h * .72, w - 40); }));
      back.push(card(i, (g, w, h, font) => { g.fillStyle = '#e8b52a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1a17'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('anton', 104); g.fillText(DEC[i][0], w / 2, h * .23, w - 40); g.fillRect(50, h * .39, w - 100, 8); g.font = font('textBold', 74); g.fillText(DEC[i][1], w / 2, h * .57, w - 36); g.fillText(DEC[i][2], w / 2, h * .79, w - 36); }));
      add(new THREE.CylinderGeometry(.003, .003, .11, 6), dark, [x, 1.1, .05]);   // kit-made: the cord of the tag
    });
    kit.hero(S, () => B([-1.01, .76, 0], [1.01, 1.6, .1]));
    update = (s, p1, p2) => {
      HX.forEach((x, i) => {
        const hang = smooth(clamp((p1 - .08 - i * .12) / .25));
        keys[i].position.y = TOP - H * .96 + (1 - hang) * .5; keys[i].visible = hang > .01; keys[i].rotation.z = .12 * Math.sin(hang * 9) * (1 - hang);
        const f = smooth(clamp((p2 - .06 - i * .17) / .16)), show = f < .5;
        front[i].mesh.visible = show; back[i].mesh.visible = !show;
        front[i].mesh.rotation.y = f * Math.PI; back[i].mesh.rotation.y = (f - 1) * Math.PI;
      });
      const lamp = i => smooth(clamp((p2 - .16 - i * .17) / .05));
      W.u.uM.value.set(.04 + .96 * lamp(1), .04 + .96 * lamp(0), .04 + .96 * lamp(2), .04 + .96 * lamp(3));
      W.shots(s, [
        { pos: [.1, 1.3, 2.3], look: [-.02, 1.4, 0], fov: 40 },
        { pos: [0, 1.2, 2.45], look: [0, 1.45, 0], fov: 41, from: 0, to: .8 },
      ], { sway: .003 });
      W.lens.focus = 2.35;
      cues.update(s, [...[0, 1, 2, 3].map(i => [p1 > .3 + i * .12, 'click', { gain: .6 }]), ...[0, 1, 2, 3].map(i => [p2 > .2 + i * .17, 'switch', { gain: .9 }]), [p2 > .9, 'bell', { gain: .6 }]]);
    };
  }
  return {
    enter() { cues.reset(); },
    resize() { W.reset(); },
    update(s) { at = Math.min(1, s.beat); update(s, s.p[0] ?? 0, s.p[1] ?? 0); caps.update(s); },
    render(target, s) { kit.tick(S, s); W.render(target, s, { shafts: 0, post: night ? { exposure: 1.15, contrast: 1.08, vignette: .32 } : { exposure: 1.0, contrast: 1.1, vignette: .26 } }); },
  };
}
