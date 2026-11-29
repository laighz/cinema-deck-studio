// Scene "popcorn": a dark cinema, a projector beam over rows of red seats, two striped popcorn boxes on the ledge in front.
// Beat 1: the cinema and the two boxes (one fresh, one a week old).
// Beat 2: both boxes empty at the same rate (habitual eaters ate as much stale as fresh).
// Beat 3: house lights up, screen goes flat: the same test in a plain room; the boxes refill and the stale one is left fuller.
// options: labels [fresh label, stale label]
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'night', fov: 38, near: .03, far: 120, fog: .035, sun: [180, 12], key: [176, 14] });   // the screen is the key: light from the front of the hall
  const sh = S.shared;
  const SCREEN = new THREE.Color('#bcd0ff'), HOUSE = new THREE.Color('#fff1dc');
  const keyDark = sh.keyC.value.clone().copy(SCREEN).multiplyScalar(.9), fillDark = new THREE.Color('#3a2c46'), fogDark = new THREE.Color('#0d0b14');
  const keyLit = HOUSE.clone().multiplyScalar(.75), fillLit = new THREE.Color('#a89d90'), fogLit = new THREE.Color('#3c312b');
  const keyDirDark = sh.keyDir.value.clone(), keyDirLit = new THREE.Vector3(.25, 1, .35).normalize();

  const rowZ = r => -7 + r * 1.15, rowY = r => r * .22, ROWS = 10;
  const add = (geo, mat, at, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); if (rot) m.rotation.set(...rot); S.world.add(m); return m; };

  // Hall: raked carpet steps, dark fabric walls, ceiling.
  const carpet = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 n=normalize(wn); float pat=step(.5,fract(wp.x*2.2+floor(wp.z*2.2)*.5))*.06; vec3 b=vec3(.13,.05,.06)*(.85+.3*noise(wp.xz*60.)+pat);
      o=vec4(shade(b,n,wp,0.),1.); }`);
  for (let r = -1; r < ROWS + 2; r++) add(new THREE.BoxGeometry(16, .5, 1.15), carpet, [0, rowY(Math.max(0, r)) - .25, rowZ(r) + .1]);
  add(new THREE.BoxGeometry(16, .5, 6), carpet, [0, -.25, -11]);
  const wallM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 n=normalize(wn); float fold=.5+.5*sin(wp.x*7.+wp.z*7.+fbm(wp.xy*.5)*2.); vec3 b=vec3(.16,.07,.08)*(.75+.35*fold);
      o=vec4(shade(b,n,wp,0.),1.); }`);
  add(new THREE.PlaneGeometry(30, 12), wallM, [-7.5, 5, -2], [0, Math.PI / 2, 0]);
  add(new THREE.PlaneGeometry(30, 12), wallM, [7.5, 5, -2], [0, -Math.PI / 2, 0]);
  add(new THREE.PlaneGeometry(16, 12), wallM, [0, 5, 8.5], [0, Math.PI, 0]);
  add(new THREE.PlaneGeometry(16, 30), kit.material(S, { tint: '#1a1216', kind: 'plaster' }), [0, 9, -2], [Math.PI / 2, 0, 0]);
  add(new THREE.PlaneGeometry(16, 12), wallM, [0, 5, -11.6]);

  // The screen: a soft moving film image; it dims to flat grey when the house lights come up.
  const scr = { on: { value: 1 } };
  add(new THREE.PlaneGeometry(11.5, 4.8), kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float on;
    void main(){ vec2 u=suv; float t=seconds*.05; float a=fbm(u*vec2(2.,1.2)+vec2(t,0.)), b=fbm(u*3.+vec2(-t*1.3,t));
      vec3 film=mix(vec3(.25,.35,.55),vec3(.95,.72,.45),smoothstep(.35,.75,a))*(.6+.6*b); film+=vec3(1.)*smoothstep(.62,.9,b)*.5;
      float edge=smoothstep(0.,.015,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));
      vec3 c=mix(vec3(.16,.16,.17),film*1.25,on)*edge; o=vec4(c,1.); }`, scr), [0, 3.3, -11.5]);

  // Seats: cushion, backrest and armrests merged into one instanced shape.
  kit.SHAPES.seat = () => kit.merge([
    [kit.roundedBox(.5, .14, .48, .05).translate(0, .45, .02), 0],
    [kit.roundedBox(.5, .62, .1, .05).rotateX(-.12).translate(0, .82, -.22), 0],
    [kit.roundedBox(.07, .08, .5, .03).translate(.29, .66, 0), 1],
  ]);
  const layout = [];
  for (let r = 0; r < ROWS; r++) for (let i = 0; i < 17; i++) layout.push([-4.8 + i * .6 + (r % 2) * .3, rowY(r), rowZ(r) + .35]);
  const seats = kit.field(S, { layout, shape: 'seat', size: [1, 1, 1], tint: '#7a1a24', trunk: '#1c1414', rotate: false });
  seats.apply(i => ({ tint: ['#7a1a24', '#741822', '#80202a'][i % 3] }));
  // A ledge on the back of the row in front of the viewer.
  const R = 8, ledgeY = rowY(R) + 1.12, ledgeZ = rowZ(R) + .12;
  add(kit.roundedBox(10.4, .05, .16, .02), kit.material(S, { tint: '#2a1d18', kind: 'wet' }), [0, ledgeY - .025, ledgeZ]);

  // Popcorn boxes: tapered, red and white stripes of printed card.
  const boxM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 n=normalize(wn); bool inner=!gl_FrontFacing; if(inner) n=-n;
      float st=step(.5,fract(suv.x*12.)); vec3 b=mix(vec3(.93,.9,.84),vec3(.72,.08,.08),st); if(inner) b=vec3(.75,.7,.6)*.5;
      float fib=fbm(wp.xy*vec2(80.,8.)); gloss=.12; vec3 c=shade(b*(.94+.08*fib),n,wp,0.); o=vec4(c,1.); }`, {}, { side: THREE.DoubleSide });
  const boxes = [-.21, .21].map((dx, k) => {
    const g = new THREE.Group(); g.position.set(-3.2 + dx, ledgeY, ledgeZ); g.rotation.y = .3 + k * .25; S.world.add(g);
    const box = new THREE.Mesh(new THREE.CylinderGeometry(.115, .08, .24, 4, 1, true).rotateY(Math.PI / 4).translate(0, .12, 0), boxM); g.add(box);
    const bottom = new THREE.Mesh(new THREE.PlaneGeometry(.112, .112).rotateX(-Math.PI / 2).translate(0, .002, 0), boxM); g.add(bottom);
    return g;
  });
  // Popcorn: lumpy kernels piled in each box, removed from the top as people eat.
  const K = 150, kern = [];
  const rand = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  boxes.forEach((g, b) => {
    for (let i = 0; i < K; i++) {
      const h = i / K, y = .01 + h * .27, half = (.055 + .025 * Math.min(1, y / .24)) * (y > .24 ? 1 - (y - .24) / .07 * .8 : 1) * .82;
      const lx = (rand(i, b + 1) - .5) * 2 * half, lz = (rand(i, b + 7) - .5) * 2 * half;
      const v = new THREE.Vector3(lx, y, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position);
      kern.push({ at: [v.x, v.y, v.z], b, h });
    }
  });
  const pop = kit.field(S, { layout: kern.map(k => k.at), shape: 'rock', size: [.042, .05, .042], tint: '#f2dfae', ao: .25 });
  const fresh = kit.label(S, o.labels?.[0], { size: 30, tint: S.pal.ink });
  const stale = kit.label(S, o.labels?.[1], { size: 30, tint: S.pal.accent });

  // Projector beam from the booth at the back: a soft cone with drifting smoke.
  const proj = new THREE.Vector3(-1.6, rowY(ROWS) + 3.4, 8.3), aim = new THREE.Vector3(0, 3.3, -11.5);
  const len = proj.distanceTo(aim);
  const beamU = { on: { value: 1 }, len: { value: len } };
  const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, len, 48, 1, true).translate(0, -len / 2, 0),
    kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float on, len;
      void main(){ vec3 v=normalize(camPos-wp), n=normalize(wn); float side=pow(abs(dot(n,v)),1.6);
        float smoke=.55+.9*fbm(wp.xz*.6+vec2(seconds*.05,0.)+wp.y*.3);
        float a=side*smoke*.3*on; o=vec4(vec3(.75,.82,1.)*a*1.4,a); }`, beamU,
    { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beam.position.copy(proj); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim.clone().sub(proj).normalize()); beam.userData.noCast = true; S.world.add(beam);
  kit.dust(S, { count: 900, area: [-4, 3, 2, 7.5, -9, 6], tint: '#cfdcff' });
  kit.shadows(S, { center: [-3.2, ledgeY, ledgeZ], radius: 2.2, soft: 2 });
  kit.dof(S, { aperture: 1, maxBlur: 16 });

  const B = [-3.2, ledgeY + .1, ledgeZ];
  const rig = kit.shots(S, [
    { pos: [-3.8, ledgeY + .57, 3.9], look: [-4.4, ledgeY + .17, -6], fov: 40, aperture: .12 },
    { pos: [B[0] - .32, B[1] + .42, B[2] + .98], look: [B[0] - .1, B[1] + .02, B[2] - .02], fov: 34, via: [[B[0] - .55, B[1] + .5, B[2] + 1.2]], ease: 'glide', aperture: .8 },
    { pos: [B[0] - .9, B[1] + .8, B[2] + 1.9], look: [B[0] - .95, B[1] - .1, B[2] - 4], fov: 40, ease: 'inOut', aperture: .15 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      const lights = kit.smooth(p2 / .35);
      sh.keyC.value.copy(keyDark).lerp(keyLit, lights); sh.fillC.value.copy(fillDark).lerp(fillLit, lights);
      sh.fogC.value.copy(fogDark).lerp(fogLit, lights); sh.keyDir.value.copy(keyDirDark).lerp(keyDirLit, lights).normalize();
      sh.fogDensity.value = .035 * (1 - .6 * lights);
      scr.on.value = 1 - lights; beamU.on.value = 1 - lights;
      kit.tick(S, state, kit.smooth(p1));
      // Levels: both go down together in the cinema; in the plain room they refill, then the stale box is left fuller.
      const eat = kit.smooth((p1 - .1) / .75);
      const refill = kit.smooth((p2 - .25) / .2), eat2 = kit.smooth((p2 - .5) / .4);
      let lv = [1 - .45 * eat, 1 - .45 * eat];
      if (state.beat >= 2) lv = [kit.lerp(.55, 1, refill) - .5 * eat2, kit.lerp(.55, 1, refill) - .1 * eat2];
      pop.apply(i => ({ s: kern[i].h < lv[kern[i].b] ? 1 : 0, tint: kern[i].b ? (i % 3 ? '#e2cf9c' : '#d7c088') : (i % 3 ? '#f6e6b8' : '#fff0c8') }));
      const show = state.beat >= 1 ? kit.smooth(Math.max(p1 * 3, state.beat >= 2 ? 1 : 0)) : 0;
      fresh.place([boxes[0].position.x, ledgeY + .31, ledgeZ], show);
      stale.place([boxes[1].position.x, ledgeY + .31, ledgeZ], show);
      cue.update(state, [[p0 > .15, 'rise', { gain: .15 }], [eat > .3, 'tick', { gain: .2 }], [eat > .7, 'tick', { gain: .2 }], [lights > .5, 'click', { gain: .5 }], [eat2 > .5, 'tick', { gain: .2 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .25 * (1 - lights) + .05); ctx.audio.param('tension', .1 + .15 * eat); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, { exposure: 1.05 + .1 * kit.smooth((state.p[2] ?? 0) / .35) }); },
    portal: frame.portal,
  };
}
