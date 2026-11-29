// Scene "fridge": a steel fridge in a dark kitchen at night. Beat 1: the door opens and cold light spills out.
// Beat 2: the camera arcs round to the back, where the condenser coil warms from grey to amber (the callback detail).
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const S = kit.stage({ palette: 'night', fov: 38, near: .05, far: 60, fog: .05, sun: [-75, 22], key: [-75, 22] });   // streetlight from a window on the left
  kit.shadows(S, { center: [0, .9, 0], radius: 3.2, soft: 2.4 });
  kit.dof(S, { aperture: 1 });
  kit.dust(S, { count: 500, area: [-1.6, 1.6, .1, 2.2, -1.2, 2.2], tint: '#dfeeff' });

  // Light that is not the key: the open fridge (cold) and the warm coil at its back. Every surface in the room adds it.
  const U = { open: { value: 0 }, heat: { value: 0 }, lampP: { value: new THREE.Vector3(0, 1.0, .42) }, coilP: { value: new THREE.Vector3(0, .95, -.42) } };
  const SPILL = `uniform float open, heat; uniform vec3 lampP, coilP;
    vec3 spill(vec3 p, vec3 n){
      vec3 d=p-lampP; float r2=dot(d,d); vec3 l=-d/sqrt(r2+1e-4);
      float cone=smoothstep(-.05,.55,dot(normalize(d),vec3(0.,0.,1.)))*smoothstep(-.6,.1,-(d.x-.35));
      vec3 cold=vec3(.62,.82,1.)*2.6*open*max(dot(n,l),0.)*cone/(1.+r2*1.9);
      vec3 q=(p-coilP)*vec3(1.5,.75,1.4); float w=exp(-dot(q,q));
      vec3 warm=vec3(1.,.48,.16)*2.4*heat*w*(.35+.65*max(dot(n,normalize(coilP-p)),0.));
      return cold+warm; }`;
  const surf = (body, extra = {}) => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; ${SPILL}
    void main(){ vec3 n=normalize(wn); if(!gl_FrontFacing) n=-n; ${body} o=vec4(c,1.); }`, { ...U, base: { value: new THREE.Color(extra.tint || '#888') } }, extra.params || {});

  // Floor: large stone tiles with a little gloss. Wall: plaster above a band of glazed tiles.
  const floorM = surf(`vec2 t=wp.xz/.5; vec2 f=abs(fract(t)-.5); float seam=smoothstep(.465,.49,max(f.x,f.y)); float id=hash(floor(t));
    vec3 b=base*(.8+.3*id)*(.88+.24*fbm(wp.xz*2.6)); b*=1.-.55*seam; gloss=.45*(1.-seam);
    vec3 c=shade(b,n,wp,0.); c+=b*spill(wp,n)*1.1;
    vec3 v=normalize(camPos-wp); vec3 r=reflect(-v,n); vec3 dl=normalize(lampP-wp);
    c+=vec3(.6,.8,1.)*open*pow(max(dot(r,dl),0.),18.)*.35*(1.-seam);   // the fridge light mirrored in the tiles
    c+=vec3(1.,.5,.2)*heat*pow(max(dot(r,normalize(coilP-wp)),0.),14.)*.25*(1.-seam);`, { tint: '#6c6a66' });
  const wallM = surf(`float tiles=step(wp.y,1.25); vec2 t=vec2(wp.x/.2,wp.y/.1); t.x+=step(1.,mod(floor(t.y),2.))*.5; vec2 f=abs(fract(t)-.5);
    float seam=tiles*smoothstep(.43,.48,max(f.x,f.y)); float mot=fbm(wp.xy*.8)*.6+fbm(wp.xy*3.)*.4;
    vec3 b=mix(base*(.85+.22*mot),vec3(.56,.6,.6)*(.9+.12*hash(floor(t))),tiles); b*=1.-.5*seam; gloss=tiles*.5;
    vec3 c=shade(b,n,wp,0.); c+=b*spill(wp,n);`, { tint: '#8f877b' });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), floorM); floor.rotation.x = -Math.PI / 2; floor.userData.noCast = true; S.world.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), wallM); back.position.set(0, 3, -2.6); back.userData.noCast = true; S.world.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), wallM); side.rotation.y = -Math.PI / 2; side.position.set(3.2, 3, 0); side.userData.noCast = true; S.world.add(side);

  // A window on the back wall: night sky with a streetlight glow, mullions, a sill.
  const winM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec2 f=abs(fract(suv*vec2(2.,2.))-.5); float bar=smoothstep(.47,.49,max(f.x,f.y)); vec3 sky=mix(vec3(.02,.035,.07),vec3(.09,.12,.2),suv.y);
      sky+=vec3(1.,.72,.4)*.5*exp(-length((suv-vec2(.15,.35))*vec2(2.,3.))*2.5); vec3 c=mix(sky,vec3(.015),bar); o=vec4(fogged(c,wp),1.); }`);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), winM); win.position.set(-2.1, 1.85, -2.59); win.userData.noCast = true; S.world.add(win);

  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };
  // Brushed steel with the room reflected, plus the spill light.
  const steel = surf(`vec3 v=normalize(camPos-wp), r=reflect(-v,n); float fr=.5+.5*pow(1.-max(dot(n,v),0.),5.);
    float br=.9+.1*noise(vec2(wp.x*90.,wp.y*3.)); vec3 env=envC(r)*.5; float sh=shadowAt(wp,n);
    vec3 c=base*(env*fr*br+fillC*.05+(.1+.26*smoothstep(-.2,.9,r.y))*(.6+.4*br))+keyC*pow(max(dot(r,keyDir),0.),60.)*1.2*sh;
    c+=base*spill(wp,n)*.55+vec3(.7,.85,1.)*open*pow(max(dot(r,normalize(lampP-wp)),0.),30.)*.4; c=fogged(c,wp);`, { tint: '#d8dcdf' });
  const counterM = surf(`float g=fbm(vec2(wp.x*4.,wp.z*30.)); vec3 c=shade(base*(.8+.3*g),n,wp,0.)+base*spill(wp,n);`, { tint: '#3a2c22' });
  const topM = surf(`float g=fbm(wp.xz*6.); gloss=.5; vec3 c=shade(base*(.85+.2*g),n,wp,0.)+base*spill(wp,n);`, { tint: '#8c8780' });

  // The fridge: body, door on a hinge at the right front edge, lit interior with shelves and a few bottles.
  add(kit.roundedBox(.76, 1.86, .7, .045).translate(0, .93, 0), steel, [0, 0, 0]);
  const hinge = new THREE.Group(); hinge.position.set(.38, 0, .35); S.world.add(hinge);
  add(kit.roundedBox(.76, 1.86, .07, .03).translate(-.38, .93, .035), steel, [0, 0, 0], hinge);
  add(kit.roundedBox(.03, .5, .04, .012).translate(-.7, 1.15, .1), steel, [0, 0, 0], hinge);   // handle
  const inside = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float open;
    void main(){ float shelf=0.; for(int i=1;i<5;i++){ shelf=max(shelf,1.-smoothstep(.0,.008,abs(suv.y-float(i)*.2))); }
      float vign=smoothstep(0.,.12,suv.x)*smoothstep(1.,.88,suv.x)*smoothstep(0.,.05,suv.y)*smoothstep(1.,.95,suv.y);
      vec3 c=vec3(.66,.82,1.)*(.45+.75*suv.y)*(.25+.75*vign)*open*1.05; c+=vec3(.9,.95,1.)*shelf*open*.9; o=vec4(c,1.); }`, { open: U.open });
  add(new THREE.PlaneGeometry(.66, 1.72), inside, [0, .95, .352]);
  const bottleM = kit.material(S, { tint: '#9fc6b0', kind: 'glass' });
  [[-.2, .36], [-.05, .36], [.18, 1.12], [-.18, 1.12]].forEach(([x, y]) => add(new THREE.CylinderGeometry(.04, .045, .26, 20).translate(0, .13, 0), bottleM, [x, y, .3]));

  // The coil on the back: a serpentine tube in dark metal that heats to amber (same look returns in the radiator scene).
  const coilPts = []; const rows = 9;
  for (let i = 0; i < rows; i++) { const y = .22 + i * (1.5 / (rows - 1)), a = i % 2 ? .3 : -.3; coilPts.push([a, y, -.41], [-a, y, -.41]); }
  const coilM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float heat;
    void main(){ vec3 n=normalize(wn); gloss=.6; vec3 c=shade(vec3(.12,.11,.1),n,wp,0.);
      float pulse=.85+.15*sin(seconds*1.7-wp.y*6.); c+=vec3(1.,.42,.12)*heat*1.15*pulse; o=vec4(c,1.); }`, { heat: U.heat });
  const coilCurve = new THREE.CatmullRomCurve3(coilPts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .15);
  add(new THREE.TubeGeometry(coilCurve, 400, .012, 8, false), coilM, [0, 0, 0]);
  // wire fins across the coil
  for (let k = 0; k < 14; k++) add(new THREE.CylinderGeometry(.004, .004, 1.55, 6).translate(0, .97, 0), coilM, [-.3 + k * (.6 / 13), 0, -.425]);

  // Kitchen counter to the right along the side wall, so the frame is a room, not a fridge in a void.
  add(kit.roundedBox(.62, .88, 2.4, .02).translate(0, .44, 0), counterM, [2.85, 0, .6]);
  add(kit.roundedBox(.66, .04, 2.44, .01).translate(0, .9, 0), topM, [2.85, 0, .6]);
  add(kit.roundedBox(1.8, .88, .62, .02).translate(0, .44, 0), counterM, [-1.9, 0, -2.26]);
  add(kit.roundedBox(1.84, .04, .66, .01).translate(0, .9, 0), topM, [-1.9, 0, -2.26]);

  const rig = kit.shots(S, [
    { pos: [-1.9, 1.32, 3.3], look: [-.62, .98, .2], fov: 38, aperture: .25 },
    { pos: [-1.55, 1.3, -2.15], look: [.1, .9, -.4], fov: 40, via: [[-2.3, 1.3, 1.2], [-2.2, 1.3, -1.1]], ease: 'glide', aperture: .55, focus: 2.2, hold: .2 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const open = kit.smooth(((state.p[0] ?? 0) - .12) / .55), heat = kit.smooth(((state.p[1] ?? 0) - .35) / .5);
      kit.tick(S, state, heat);
      U.open.value = open; U.heat.value = heat;
      hinge.rotation.y = open * 1.72;
      cue.update(state, [[open > .05, 'click', { gain: .35 }], [open > .3, 'whoosh', { gain: .2 }], [heat > .4, 'shimmer', { gain: .35 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .25 + open * .2); ctx.audio.param('tension', .05 + heat * .2); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
