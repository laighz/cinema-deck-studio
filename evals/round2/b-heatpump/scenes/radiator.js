// Scene "radiator": a living room on a winter afternoon. A panel radiator under a window warms from the bottom up.
// Beat 2 arcs to its side: behind it runs the same serpentine coil as on the back of the fridge, glowing amber (the callback).
// Beat 3 pulls back to the room and holds on the action.
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const S = kit.stage({ palette: 'hall', fov: 38, fog: .014, sun: [-58, 24], key: [-58, 24] });
  S.shared.keyC.value.set('#dfe6f2').multiplyScalar(1.7); S.shared.fillC.value.set('#7d8fae');   // cool winter daylight, so the warm radiator is the only warm thing
  const wallZ = -3;
  kit.room(S, { pool: [-.6, -.4], floor: 'wood', wall: wallZ, window: [3, 3, .9] });
  kit.shadows(S, { center: [.4, .8, -2.2], radius: 4.5, soft: 2.4 });
  kit.dof(S, { aperture: 1 });
  kit.dust(S, { count: 700, area: [-3, 3, .1, 3, -2.9, 2] });
  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };
  const U = { warm: { value: 0 }, heat: { value: 0 } };

  // Window in the back wall: bright winter sky over a snowy garden, white frame, deep sill.
  const sky = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 top=vec3(.62,.72,.86), hor=vec3(1.,.9,.78); float y=suv.y; vec3 c=mix(hor,top,smoothstep(.35,1.,y));
      float ridge=.32+.05*sin(suv.x*7.)+.03*sin(suv.x*19.+1.); float trees=.28+.08*fbm(vec2(suv.x*30.,1.))*step(.5,fbm(vec2(suv.x*6.,3.)));
      c=mix(c,vec3(.62,.66,.74),step(y,ridge)); c=mix(c,vec3(.13,.17,.18),step(y,trees)*step(.24,y)); c=mix(c,vec3(.88,.9,.95),step(y,.24));
      vec2 f=abs(fract(suv*vec2(2.,2.))-.5); float bar=smoothstep(.475,.49,max(f.x,f.y)); c=mix(c*1.25,vec3(.82,.8,.76)*.6,bar); o=vec4(c,1.); }`);
  add(new THREE.PlaneGeometry(1.9, 1.5), sky, [.55, 1.95, wallZ + .005]).userData.noCast = true;
  const frameM = kit.material(S, { tint: '#e8e2d8', kind: 'plaster' });
  [[.55, 2.73, 2.05, .09], [.55, 1.17, 2.05, .09]].forEach(([x, y, w, h]) => add(kit.roundedBox(w, h, .12, .02), frameM, [x, y, wallZ + .05]));
  [[-.45, 1.95], [1.55, 1.95]].forEach(([x, y]) => add(kit.roundedBox(.09, 1.65, .12, .02), frameM, [x, y, wallZ + .05]));
  add(kit.roundedBox(2.3, .06, .3, .02), frameM, [.55, 1.12, wallZ + .14]);

  // Radiator: enamelled steel panel with vertical channels; warmth climbs from the bottom (beat 1) and glows amber in beat 2.
  const rad = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float warm, heat;
    void main(){ vec3 n=normalize(wn); float ch=sin(wp.x*62.8); if(abs(n.z)>.5) n=normalize(n+vec3(ch*.35,0.,0.)); gloss=.35;
      vec3 b=vec3(.8,.79,.77); occl=.35; vec3 c=shade(b,n,wp,0.); float y=(wp.y-.15)/.62;
      float up=smoothstep(warm*1.25-.25,warm*1.25,1.-y)*warm; c+=vec3(1.,.45,.15)*(.35*up+.28*heat*(.55+.45*abs(ch)))*(.85+.15*sin(seconds*1.6-wp.y*5.));
      o=vec4(c,1.); }`, U);
  const radW = 2.3, radH = .72, radY = .15 + radH / 2, radZ = wallZ + .36;
  add(kit.roundedBox(radW, radH, .1, .03), rad, [.55, radY, radZ]);
  add(kit.roundedBox(radW, radH, .08, .03), rad, [.55, radY, radZ - .09]);
  const steel = kit.material(S, { tint: '#c9ccd0', kind: 'metal' });
  [[-.45], [1.55]].forEach(([x]) => { add(new THREE.CylinderGeometry(.018, .018, .2, 12), steel, [x, .07, radZ - .04]); });
  // Behind it: the coil, same tube look as on the fridge, between radiator and wall.
  const coilM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float heat;
    void main(){ vec3 n=normalize(wn); gloss=.6; vec3 c=shade(vec3(.12,.11,.1),n,wp,0.);
      float pulse=.85+.15*sin(seconds*1.7-wp.y*6.); c+=vec3(1.,.42,.12)*heat*1.5*pulse; if(heat<.02) discard; o=vec4(c,1.); }`, U);
  const coilPts = []; const rows = 6;
  for (let i = 0; i < rows; i++) { const y = .24 + i * (.56 / (rows - 1)), a = i % 2 ? 1.0 : -1.0; coilPts.push([.55 + a, y, radZ + .062], [.55 - a, y, radZ + .062]); }   // the hot-water path, drawn on the front: the fridge coil's shape
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .15), 300, .012, 8, false), coilM, [0, 0, 0]).userData.noCast = true;
  // Warm light from the coil on the wall right behind it.
  const glowWall = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float heat; void main(){ vec2 q=(suv-.5)*vec2(1.,1.6);
    float a=exp(-dot(q,q)*6.)*heat*.8; if(a<.003) discard; o=vec4(vec3(1.,.45,.15)*a,1.); }`, U, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  add(new THREE.PlaneGeometry(3.2, 1.6), glowWall, [.55, .5, wallZ + .01]).userData.noCast = true;

  // A little furniture so the room reads as a home: an armchair block to the left, a low table, a rug.
  const fabric = kit.material(S, { tint: '#5d6b63', kind: 'matte' }), wood = kit.material(S, { tint: '#6b4a32', kind: 'matte' });
  add(kit.roundedBox(1.0, .45, .9, .12), fabric, [-2.6, .32, -2.1]); add(kit.roundedBox(1.0, .7, .25, .1), fabric, [-2.6, .75, -2.5]);
  add(kit.roundedBox(.22, .55, .9, .08), fabric, [-3.05, .5, -2.1]); add(kit.roundedBox(.22, .55, .9, .08), fabric, [-2.15, .5, -2.1]);
  add(kit.roundedBox(.9, .05, .55, .02), wood, [-.9, .45, -1.1]);
  [[-1.3, -1.32], [-.5, -1.32], [-1.3, -.88], [-.5, -.88]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.02, .02, .43, 8), wood, [x, .215, z]));
  add(kit.roundedBox(2.6, .012, 1.7, .005), kit.material(S, { tint: '#8a5a44', kind: 'paper' }), [-.6, .006, -.9]);

  const rig = kit.shots(S, [
    { pos: [-1.3, 1.25, 1.2], look: [-.4, .75, -2.6], fov: 38, aperture: .35, focus: 4.0 },
    { pos: [-.85, 1.05, -1.05], look: [.75, .5, -2.65], fov: 40, via: [[-1.5, 1.2, .3]], ease: 'glide', aperture: .4, focus: 2.3, hold: .2 },
    { pos: [-2.2, 1.55, 3.4], look: [-.35, .9, -2.6], fov: 38, via: [[-2.0, 1.2, .6]], ease: 'glide', aperture: .25, hold: .3 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const warm = kit.smooth(((state.p[0] ?? 0) - .15) / .7), heat = kit.smooth(((state.p[1] ?? 0) - .3) / .5);
      kit.tick(S, state, Math.max(warm, heat));
      U.warm.value = warm; U.heat.value = heat;
      cue.update(state, [[warm > .3, 'thud', { gain: .25 }], [heat > .4, 'shimmer', { gain: .35 }], [(state.p[2] ?? 0) > .5, 'bell', { gain: .28 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .12 + .25 * warm); ctx.audio.param('tension', .05 + .15 * heat); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
