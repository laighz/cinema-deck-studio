// Scene "tray": a canteen hall in the afternoon. One grey tray on a long wooden table, lit through tall windows.
// mode "empty": the tray slides into the light (beat 1), the camera rises to show the rows of empty trays (beat 2).
// mode "lunch": the same tray, same shot, now gets its bowls (beat 1); the bowls appear tray after tray along the table
// (beat 2, thirty lunches); the camera returns to the first tray (beat 3).
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const lunch = o.mode === 'lunch';
  const S = kit.stage({ palette: 'hall', fov: 36, fog: .022, sun: [-58, 31] });   // low afternoon sun from the left, through the windows
  const HX = 1.2, HZ = .26, TOP = .76;                                              // hero tray position, table top height
  const POOLS = [[HX, TOP, HZ], [HX - 3.4, TOP, HZ], [HX - 6.8, TOP, HZ], [HX - 10.2, TOP, HZ], [HX - 13.6, TOP, HZ], [HX - 17, TOP, HZ]];
  // where the window light lands on the floor (the table's light continued down along the key direction)
  const kd = S.shared.keyDir.value, drop = TOP / kd.y;
  kit.room(S, { pool: [HX - kd.x * drop, HZ - kd.z * drop], wall: -3.6, floor: 'concrete', window: [3, 2, .3], wallTint: '#6f6456' });
  kit.dust(S, { count: 900, area: [-3, 4, .5, 2.6, -1.2, 2.2] });
  kit.shadows(S, { center: [HX - 1.5, TOP, 0], radius: 6, soft: 2.4 });
  kit.dof(S, { aperture: 1, maxBlur: 12 });

  // Window light: four tall windows along the wall throw pane patterns onto the table and the trays.
  const GOBO = `uniform vec3 pool0, pool1, pool2, pool3, pool4, pool5; uniform vec3 win;
    float pane(vec3 p, vec3 c){ vec3 r=normalize(cross(keyDir,vec3(0,1,0))), u=cross(r,keyDir);
      vec2 q=vec2(dot(p-c,r),dot(p-c,u))/win.z+vec2(win.x,win.y)*.5; vec2 f=fract(q);
      float bars=smoothstep(.0,.06,f.x)*smoothstep(1.,.94,f.x)*smoothstep(.0,.07,f.y)*smoothstep(1.,.93,f.y);
      float inside=smoothstep(-.08,.08,q.x)*smoothstep(win.x+.08,win.x-.08,q.x)*smoothstep(-.08,.08,q.y)*smoothstep(win.y+.08,win.y-.08,q.y);
      return bars*inside; }
    float gobo(vec3 p){ return max(max(max(pane(p,pool0),pane(p,pool1)*.95),max(pane(p,pool2)*.9,pane(p,pool3)*.85)),max(pane(p,pool4)*.8,pane(p,pool5)*.75)); }`;   // one window every 3.4 m
  const goboU = () => ({ pool0: { value: new THREE.Vector3(...POOLS[0]) }, pool1: { value: new THREE.Vector3(...POOLS[1]) },
    pool2: { value: new THREE.Vector3(...POOLS[2]) }, pool3: { value: new THREE.Vector3(...POOLS[3]) }, pool4: { value: new THREE.Vector3(...POOLS[4]) }, pool5: { value: new THREE.Vector3(...POOLS[5]) }, win: { value: new THREE.Vector3(3, 2, .26) } });
  // A lit surface with the window pattern: kind 0 = oiled oak, 1 = tray plastic, 2 = glazed ceramic, 3 = food (soft, lumpy).
  const lit = (tint, kind, extra = {}) => kit.shader(S, `${GOBO} in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float kind, glow;
    void main(){ vec3 n=normalize(wn); if(!gl_FrontFacing) n=-n; vec3 b=base;
      if(kind<.5){ float g=fbm(vec2(wp.x*1.6,wp.z*22.)+fbm(wp.xz*3.)*2.); float ring=.5+.5*sin(wp.z*60.+g*9.); b*=(.72+.38*g)*(.92+.1*ring); gloss=.22; }
      else if(kind<1.5){ b*=.94+.08*noise(wp.xz*40.); gloss=.32; }
      else if(kind<2.5){ b*=.97+.03*noise(wp.xz*30.); gloss=.7; }
      else { float l=fbm(wp.xz*55.+wp.y*30.); b*=.7+.55*l; gloss=.18; }
      occl=.07+.93*gobo(wp);
      vec3 c=shade(b,n,wp,glow);
      c+=b*fillC*.05;   // bounce from the sunlit table
      o=vec4(c,1.); }`, { base: { value: new THREE.Color(tint) }, kind: { value: kind }, glow: { value: 0 }, ...goboU(), ...extra });

  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };
  const oak = lit('#8a5f3c', 0), steel = kit.material(S, { tint: '#9aa0a6', kind: 'metal' });
  // The far end of the hall, so the long shots end in a wall instead of the void.
  const endWall = add(new THREE.PlaneGeometry(40, 14), kit.material(S, { tint: '#4d443a', kind: 'plaster' }), [HX - 21, 7, 4]); endWall.rotation.y = Math.PI / 2;
  // Two long tables: the hero table and one behind it, with steel legs.
  for (const [z, len] of [[0, 21], [-2.3, 21]]) {
    add(kit.roundedBox(len, .045, 1.05, .015), oak, [HX - 8.6, TOP - .022, z]);
    for (let x = HX - 18; x <= HX + 1.5; x += 3.2) for (const dz of [-.4, .4]) add(new THREE.CylinderGeometry(.022, .022, TOP - .05, 10), steel, [x, (TOP - .05) / 2, z + dz]);
  }
  // The tray: a shallow grey-blue plastic tray with a raised rim, one geometry shared by every tray in the hall.
  const W = .46, D = .34;
  const trayGeo = kit.merge([[kit.roundedBox(W, .012, D, .005, 2).translate(0, .006, 0), 0],
    [kit.roundedBox(W, .022, .018, .008, 2).translate(0, .016, D / 2 - .009), 0], [kit.roundedBox(W, .022, .018, .008, 2).translate(0, .016, -D / 2 + .009), 0],
    [kit.roundedBox(.018, .022, D, .008, 2).translate(W / 2 - .009, .016, 0), 0], [kit.roundedBox(.018, .022, D, .008, 2).translate(-W / 2 + .009, .016, 0), 0]]);
  const plastic = lit('#56636b', 1), heroPlastic = lit('#5d6b74', 1);
  const N = 30, rows = [];
  const hero = add(trayGeo, heroPlastic, [HX, TOP, HZ]);
  for (let i = 1; i < N; i++) rows.push(add(trayGeo, plastic, [HX - i * .66, TOP, HZ]));
  const backRow = [];
  for (let i = 0; i < 28; i++) backRow.push(add(trayGeo, plastic, [HX - .3 - i * .7, TOP, -HZ]));
  for (let i = 0; i < 26; i++) backRow.push(add(trayGeo, plastic, [HX - .1 - i * .74, TOP, -2.3 + (i % 2 ? HZ : -HZ)]));
  backRow.forEach((m, i) => { m.rotation.y = Math.sin(i * 3.7) * .06; });
  rows.forEach((m, i) => { m.rotation.y = Math.sin(i * 2.3) * .04; });

  // Lunch: a ceramic bowl of curry with rice, a small bowl of greens, a glass of water, a spoon.
  const bowlGeo = new THREE.LatheGeometry([[0, 0], [.045, 0], [.05, .004], [.075, .03], [.088, .058], [.09, .062], [.086, .062], [.072, .034], [.045, .012], [0, .012]].map(([x, y]) => new THREE.Vector2(x, y)), 48);
  const smallGeo = bowlGeo.clone().scale(.68, .8, .68);
  const ceramic = lit('#ece6dc', 2), curry = lit('#d8962e', 3, {}), rice = lit('#efe9dc', 3), greens = lit('#4f7a34', 3);
  const fillGeo = new THREE.CircleGeometry(.074, 40).rotateX(-Math.PI / 2), greenGeo = kit.lumpy(.05, 3, .35);
  const glassM = kit.material(S, { tint: '#dfe8ea', kind: 'glass' });
  const glassGeo = new THREE.CylinderGeometry(.036, .031, .11, 32, 1, true).translate(0, .055, 0);
  const lunchOn = (tray, full) => {
    const g = new THREE.Group(); tray.parent.add(g); g.position.copy(tray.position); g.rotation.y = tray.rotation.y;
    add(bowlGeo, ceramic, [-.08, .013, .01], g); add(fillGeo, curry, [-.08 + .02, .058, .01 + .01], g);
    add(new THREE.CircleGeometry(.034, 24).rotateX(-Math.PI / 2), rice, [-.08 - .025, .0595, .01 - .02], g);
    add(smallGeo, ceramic, [.12, .013, -.07], g); add(greenGeo, greens, [.12, .04, -.07], g);
    if (full) { add(glassGeo, glassM, [.15, .013, .09], g); add(kit.roundedBox(.16, .004, .014, .002, 1), steel, [.07, .016, .1], g).rotation.y = .3; }
    g.scale.setScalar(.001); return g;
  };
  const meals = lunch ? [lunchOn(hero, true), ...rows.map(t => lunchOn(t, false))] : [];

  // Camera: low three-quarter shots keep the tray lower right, the caption owns the top left.
  const close = { pos: [HX + .86, TOP + .44, HZ + 1.0], look: [HX - .3, TOP + .2, HZ - .12], fov: 34, aperture: .6, focus: 1.25 };
  const keys = lunch ? [
    close,
    { pos: [HX + 1.25, TOP + .6, HZ + 1.55], look: [HX - 3.6, TOP + .02, HZ - .35], fov: 36, via: [[HX + 1.2, TOP + .55, HZ + 1.35]], ease: 'glide', aperture: .45, focus: 2.6 },   // down the row of lunches, the far ones in bokeh
    { pos: [HX + .78, TOP + .42, HZ + .95], look: [HX - .28, TOP + .2, HZ - .1], fov: 32, via: [[HX + 1.2, TOP + .7, HZ + 1.8]], ease: 'glide', aperture: .9, focus: 1.2 },
  ] : [
    close,
    { pos: [HX + 2.6, TOP + 2.2, HZ + 4.4], look: [HX - 4.5, TOP - .1, HZ - 1.2], fov: 40, via: [[HX + 1.9, TOP + 1.1, HZ + 2.6]], ease: 'glide', aperture: .2, focus: 5 },
  ];
  const rig = kit.shots(S, keys.slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      const land = lunch ? 1 : kit.smooth((p0 - .05) / .55);
      kit.tick(S, state, lunch ? kit.smooth(p0) : land);
      hero.position.x = HX + (1 - land) * 1.1; hero.position.y = TOP + (1 - land) * .02;
      if (lunch) {
        meals[0].scale.setScalar(Math.max(.001, kit.smooth((p0 - .1) / .4)));
        meals[0].position.y = TOP + (1 - kit.smooth((p0 - .1) / .4)) * .06;
        for (let i = 1; i < meals.length; i++) { const k = kit.smooth(p1 * 1.25 * (meals.length) - i * 1.0); meals[i].scale.setScalar(Math.max(.001, k)); meals[i].position.y = TOP + (1 - k) * .05; }
        const warm = kit.smooth(p2); heroPlastic.uniforms.glow.value = 0; curry.uniforms.glow.value = .12 + .75 * kit.smooth(p1 * 3) * (1 - .45 * warm) + .25 * warm;   // thirty warm bowls down the table
      }
      cue.update(state, lunch
        ? [[p0 > .3, 'thud', { gain: .35 }], [p1 > .2, 'tick', { gain: .25 }], [p1 > .5, 'tick', { gain: .25 }], [p1 > .75, 'shimmer', { gain: .3 }], [p2 > .55, 'bell', { gain: .3 }]]
        : [[land > .97, 'thud', { gain: .45 }], [p1 > .4, 'shimmer', { gain: .25 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .12 + .2 * (lunch ? p2 : p1)); ctx.audio.param('tension', .06); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, { exposure: 1.18, contrast: 1.16 }); },
    portal: frame.portal,
  };
}
