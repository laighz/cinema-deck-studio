// Kitchen counter in morning window light. One ceramic cup and the faint ring it leaves on the wood.
// mode "open":  beat 1 the cup lands in its ring; beat 2 a row of `row` cups (one per morning) runs away along the counter.
// mode "close": beat 1 only the ring (the missed morning); beat 2 the cup lands back in it and a glass of water appears beside it;
//               beat 3 a held wide frame for the closing question.
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const close = o.mode === 'close';
  const S = kit.stage({ palette: 'hall', fov: 34, near: .02, far: 60, fog: .05, sun: [-42, 24] });   // low morning sun from a window front-left: side light on the cup
  const room = kit.room(S, { pool: [-.12, .14], wall: -10.5, floor: 'wood', window: [3, 2, .22], wallTint: '#6f604f' });
  room.floor.visible = false;   // the counter below replaces the room floor at this scale
  // An oiled oak counter: narrow boards, fine grain, a varnish sheen, sunlight through the window panes (same gobo as kit.room).
  const counter = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec2 pool; uniform vec3 win;
    float gobo(vec3 p){ vec3 r=normalize(cross(keyDir,vec3(0,1,0))), u=cross(r,keyDir); vec3 c=vec3(pool.x,0.,pool.y);
      vec2 q=vec2(dot(p-c,r),dot(p-c,u))/win.z+vec2(win.x,win.y)*.5; vec2 f=fract(q);
      float bars=smoothstep(.0,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(.0,.06,f.y)*smoothstep(1.,.94,f.y);
      return bars*step(0.,q.x)*step(q.x,win.x)*step(0.,q.y)*step(q.y,win.y); }
    void main(){ vec3 n=vec3(0.,1.,0.); float pw=.105; float pl=floor((wp.x+40.)/pw); float off=hash(vec2(pl,7.))*3.;
      float g1=fbm(vec2(wp.x*70.+pl*13.,wp.z*3.+off)), g2=noise(vec2(wp.x*420.,wp.z*14.+pl));
      float rings=.5+.5*sin(wp.z*9.+g1*7.+pl*2.3);
      vec3 base=vec3(.5,.32,.19)*(.78+.32*hash(vec2(pl,3.)))*(.8+.26*g1+.07*g2)*(.92+.1*rings);
      float e=min(fract((wp.x+40.)/pw),1.-fract((wp.x+40.)/pw))*pw; base*=1.-.55*(1.-smoothstep(0.,.0022,e));
      occl=.05+.95*gobo(wp); gloss=.45;
      vec3 c=shade(base,n,wp,0.);
      vec2 k=wp.xz-pool; c+=base*keyC*.035*exp(-dot(k,k)*2.5);
      o=vec4(c,1.); }`, { pool: { value: new THREE.Vector2(-.12, .14) }, win: { value: new THREE.Vector3(3, 2, .22) } });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(30, 24).rotateX(-Math.PI / 2), counter); top.position.set(0, 0, -6); top.userData.noCast = true; S.world.add(top);
  kit.dust(S, { count: 650, area: [-1.4, 1.2, .03, 1.1, -2.2, 1.2] });
  kit.shadows(S, { center: [-.2, .15, 0], radius: 1.6, soft: 1.4 });
  kit.dof(S, { aperture: 1, maxBlur: 12 });
  const pool = new THREE.Vector2(-.12, .14);

  // Glazed ceramic: soft key, a tight highlight, a fresnel sheen of the room; dimmed outside the window light.
  const ceramic = tint => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform vec2 pool;
    void main(){ vec3 n=normalize(wn); if(!gl_FrontFacing) n=-n; vec3 v=normalize(camPos-wp); vec2 d=wp.xz-pool;
      occl=.1+.9*exp(-dot(d,d)*2.2); gloss=.85;
      float speck=.97+.03*noise(wp.xz*240.+wp.y*90.);
      vec3 c=shade(base*speck,n,wp,0.); float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);
      c=mix(c,envC(reflect(-v,n))*(.3+.7*occl),fr*.7);
      c+=keyC*(pow(max(dot(reflect(-keyDir,n),v),0.),220.)*3.5+pow(max(dot(reflect(-keyDir,n),v),0.),30.)*.25)*shadowAt(wp,n)*occl;
      c+=keyC*smoothstep(.9,.975,dot(reflect(-v,n),keyDir))*.55*occl*shadowAt(wp,n);   // the window, reflected in the glaze
      o=vec4(c,1.); }`, { base: { value: new THREE.Color(tint) }, pool: { value: pool } }, { side: THREE.DoubleSide });
  const tea = kit.material(S, { tint: '#6a3414', kind: 'wet' });
  const glaze = ceramic('#f4efe6');

  // The cup: a lathe profile with a rolled rim and a foot, tea inside, a handle.
  const prof = [[0, .004], [.118, .004], [.128, .0], [.134, .012], [.146, .06], [.158, .16], [.166, .28], [.17, .352], [.168, .362], [.161, .364],
    [.156, .355], [.152, .28], [.144, .16], [.13, .07], [.1, .04], [0, .036]].map(([x, y]) => new THREE.Vector2(x, y));
  const cupGeo = new THREE.LatheGeometry(prof, 72);
  const handleGeo = new THREE.TorusGeometry(.078, .019, 18, 40, Math.PI * 1.25).rotateZ(-Math.PI * .62);
  const teaGeo = new THREE.CircleGeometry(.153, 48).rotateX(-Math.PI / 2);
  const makeCup = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(cupGeo, glaze));
    const h = new THREE.Mesh(handleGeo, glaze); h.position.set(.168, .205, 0); g.add(h);
    const t = new THREE.Mesh(teaGeo, tea); t.position.y = .3; g.add(t);
    S.world.add(g); return g;
  };

  // The ring stain: a thin darker line where the foot of a wet cup stood, multiplied onto the wood.
  const stainMat = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float amt; uniform vec2 ctr;
    void main(){ float r=length(wp.xz-ctr); float line=smoothstep(.118,.13,r)*(1.-smoothstep(.134,.147,r));
      float wash=smoothstep(.14,.06,r)*.18; float n=.55+.45*fbm(wp.xz*70.+ctr*9.); float gap=smoothstep(.1,.5,fbm(vec2(atan(wp.z-ctr.y,wp.x-ctr.x)*2.,ctr.x*3.)));
      float a=amt*(line*(.55+.45*gap)+wash)*n; o=vec4(mix(vec3(1.),vec3(.42,.27,.16),clamp(a,0.,1.)),1.); }`,
    { amt: { value: 0 }, ctr: { value: new THREE.Vector2() } },
    { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendEquation: THREE.AddEquation });
  const ringGeo = new THREE.RingGeometry(.03, .16, 64).rotateX(-Math.PI / 2);
  const makeRing = (x, z) => { const m = stainMat.clone(); m.uniforms = { ...stainMat.uniforms, amt: { value: 0 }, ctr: { value: new THREE.Vector2(x, z) } };
    const r = new THREE.Mesh(ringGeo, m); r.position.set(x, .0015, z); r.renderOrder = 2; r.userData.noCast = true; S.world.add(r); return r; };

  const hero = makeCup(), heroRing = makeRing(0, 0);
  hero.rotation.y = .75;

  // Open mode: a row of cups along the counter, one per morning.
  const N = close ? 0 : Math.max(2, Math.round(Number.isFinite(o.row) ? o.row : 21));
  const row = [], rings = [];
  for (let i = 1; i < N; i++) { const z = -i * .46, x = -.05 * i + .04 * Math.sin(i * 1.7); const c = makeCup(); c.position.set(x, 0, z); c.rotation.y = .75 + .3 * Math.sin(i * 2.3);
    row.push(c); rings.push(makeRing(x, z)); }
  const dayLabel = kit.label(S, close ? '' : o.rowLabel, { size: 30, tint: S.pal.ink });

  // Close mode: a glass of water next to the cup.
  let glass = null, water = null;
  if (close) {
    const gp = [[0, .006], [.1, .006], [.112, .02], [.122, .3], [.124, .32], [.118, .32], [.108, .03], [0, .03]].map(([x, y]) => new THREE.Vector2(x, y));
    glass = new THREE.Mesh(new THREE.LatheGeometry(gp, 64), kit.material(S, { tint: '#dfe9ee', kind: 'glass' }));
    water = new THREE.Mesh(new THREE.CylinderGeometry(.106, .1, .2, 48).translate(0, .13, 0), kit.material(S, { tint: '#a9c9d4', kind: 'glass' }));
    glass.position.set(.3, 0, -.3); water.position.copy(glass.position); glass.renderOrder = 4; water.renderOrder = 3;
    S.world.add(water); S.world.add(glass);
  }

  // Key 0 is where beat 1 starts; beat i ends on key i (state.p is shifted by one in update).
  const keys = close ? [
    { pos: [.7, 1.15, 1.05], look: [-.1, 0, -.05], fov: 32, aperture: .25 },
    { pos: [.78, .95, .78], look: [.12, .0, -.22], fov: 32, aperture: .3 },                           // the ring alone, from above
    { pos: [.86, .32, .98], look: [-.1, .14, -.2], fov: 32, via: [[.7, .5, .9]], ease: 'glide', aperture: .5 },   // cup and glass, two-shot
    { pos: [1.3, .52, 1.55], look: [-.35, .14, -.35], fov: 34, ease: 'glide', hold: .3, aperture: .3 },              // held wider frame
  ] : [
    { pos: [1.0, .36, 1.3], look: [-.3, .17, -.02], fov: 32, aperture: .5 },
    { pos: [.78, .3, .98], look: [-.3, .16, -.04], fov: 32, aperture: .65 },                                          // the cup in the window light
    { pos: [.72, .4, 1.15], look: [-.75, .05, -4.6], fov: 36, via: [[.95, .4, 1.15]], ease: 'glide', aperture: .3, focus: 1.6 },   // the row runs back toward the wall
  ];
  const rig = kit.shots(S, keys.slice(0, spec.beats.length + 1));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();
  const tmp = new THREE.Vector3();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose({ ...state, p: [1, ...state.p] });
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      let lit = 0;
      if (!close) {
        const land = kit.smooth((p0 - .12) / .38);                    // the cup comes down into its ring
        hero.position.y = .22 * (1 - land) * (1 - land); hero.position.x = .03 * (1 - land);
        heroRing.material.uniforms.amt.value = 1;
        const run = p1;                                                // one cup per morning, near to far
        row.forEach((c, i) => { const k = kit.smooth((run * 1.25 - i / row.length * .95) * 7);
          c.visible = k > .002; c.scale.setScalar(Math.max(.001, k)); c.position.y = .05 * (1 - k);
          rings[i].material.uniforms.amt.value = k; });
        lit = kit.smooth(p1 * 1.4 - .2);
        const last = row[row.length - 1];
        if (last) dayLabel.place([last.position.x, .55, last.position.z], kit.smooth((p1 - .7) / .2));
        cue.update(state, [[land > .97, 'click', { gain: .35, pitch: 1.3 }], [p1 > .1, 'tick', { gain: .25, pitch: 1.4 }], [p1 > .3, 'tick', { gain: .22, pitch: 1.3 }],
          [p1 > .5, 'tick', { gain: .2, pitch: 1.2 }], [p1 > .72, 'tick', { gain: .18, pitch: 1.1 }]]);
      } else {
        heroRing.material.uniforms.amt.value = 1;
        const back = kit.smooth((p1 - .08) / .4);                      // the cup lands back in its ring
        hero.visible = back > .001; hero.position.y = .24 * (1 - back) * (1 - back); hero.position.x = .02 * (1 - back);
        const g = kit.smooth((p1 - .45) / .35);
        glass.visible = water.visible = g > .002; glass.scale.setScalar(Math.max(.001, g)); water.scale.set(Math.max(.001, g), Math.max(.001, g * g), Math.max(.001, g));
        lit = Math.max(g * .6, kit.smooth(p2));
        cue.update(state, [[back > .97, 'click', { gain: .35, pitch: 1.3 }], [g > .6, 'shimmer', { gain: .3, pitch: 1.2 }], [p2 > .5, 'bell', { gain: .22 }]]);
      }
      kit.tick(S, state, lit);
      if (state.dt > 0) { ctx.audio.param('hum', .08 + .12 * lit); ctx.audio.param('wind', .04); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, { exposure: 1.12 }); },
  };
}
