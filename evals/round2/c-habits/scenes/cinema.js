// A dark cinema: stepped rows of red seats, a projector beam through dust, the screen's flicker as the key light.
// The hero is a striped paper bucket of popcorn on a seat in the foreground.
// beat 1: the popcorn level sinks (eaten anyway, stale or not); beat 2: house lights come up, screen and beam go dark,
// the bucket stands full and untouched (the same popcorn, another room).
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const S = kit.stage({ palette: 'night', fov: 40, near: .05, far: 220, fog: .035, sun: [180, 12], key: [180, 14] });   // key = light from the screen
  const WALL = -8.5;
  kit.room(S, { pool: [0, 0], wall: WALL, floor: 'concrete', window: [1, 1, 60], floorTint: '#3a2422', wallTint: '#4a3a36' });
  kit.dust(S, { count: 900, area: [-4, 4, 1.5, 6.5, -8, 10], tint: '#dfe7ff' });
  kit.shadows(S, { center: [0, 1.2, 3], radius: 6, soft: 1.6 });
  kit.dof(S, { aperture: 1, maxBlur: 14 });
  const add = (g, m, at) => { const x = new THREE.Mesh(g, m); x.position.set(...at); S.world.add(x); return x; };

  // screen: a soft moving film image, no text
  const screen = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float on;
    void main(){ vec2 u=suv; float t=seconds*.12; float a=fbm(u*vec2(2.,1.2)+vec2(t,0.)), b=fbm(u*3.+vec2(-t*.7,t*.4));
      vec3 c=mix(vec3(.25,.42,.62),vec3(1.,.78,.52),smoothstep(.35,.75,a))*(.75+.5*b); c*=mix(.55,1.,smoothstep(0.,.6,u.y));
      float edge=smoothstep(0.,.02,u.x)*smoothstep(1.,.98,u.x)*smoothstep(0.,.03,u.y)*smoothstep(1.,.97,u.y);
      o=vec4(mix(vec3(.035,.035,.04),c*2.4,on*edge),1.); }`, { on: { value: 1 } });
  add(new THREE.PlaneGeometry(10.5, 10.5 * 9 / 16), screen, [0, 4.6, WALL + .05]);
  // projector beam from the booth in the back wall to the screen
  const booth = new THREE.Vector3(.4, 6.4, 13.5), target = new THREE.Vector3(0, 4.6, WALL);
  const len = booth.distanceTo(target);
  const beamM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float on; uniform vec3 a, b;
    void main(){ vec3 ax=normalize(b-a); vec3 q=wp-a; float t=dot(q,ax); float r=length(q-ax*t); float R=mix(.12,3.4,t/length(b-a));
      float core=exp(-pow(r/R,2.)*2.2); float dustN=.6+.4*fbm(vec2(t*.6-seconds*.15,r*3.+seconds*.05));
      vec3 v=normalize(camPos-wp); float side=pow(1.-abs(dot(normalize(wn),v)),.5);
      o=vec4(vec3(.55,.62,.8)*core*dustN*on*.11*(1.-.6*side),1.); }`,
    { on: { value: 1 }, a: { value: booth }, b: { value: target } },
    { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.6, .12, len, 48, 1, true), beamM);
  beam.position.copy(booth).lerp(target, .5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), target.clone().sub(booth).normalize());
  beam.userData.noCast = true; beam.renderOrder = 9; S.world.add(beam);
  add(new THREE.SphereGeometry(.09, 16, 12), kit.material(S, { tint: '#fff6e0', glow: 3 }), [booth.x, booth.y, booth.z - .05]).userData.noCast = true;

  // side walls with small amber sconces
  const plaster = kit.material(S, { tint: '#3b2c29', kind: 'plaster' });
  for (const x of [-9.2, 9.2]) { const w = add(new THREE.PlaneGeometry(26, 9), plaster, [x, 4.5, 2.5]); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; w.userData.noCast = true; }
  const sconce = kit.material(S, { tint: '#ffb866', glow: 2.2 });
  for (const x of [-9.1, 9.1]) for (const z of [-4, 0, 4, 8]) add(new THREE.SphereGeometry(.09, 16, 10).scale(1, 1.6, .6), sconce, [x, 3.4, z]).userData.noCast = true;
  // warm step lights at the aisle end of every row
  const stepLights = []; for (let r = 0; r < 9; r++) stepLights.push([5.9, r * .3 + .03, .4 + r * 1.15 - .5]);
  const stepLamp = kit.field(S, { layout: stepLights, shape: 'box', size: [.16, .05, .05], tint: '#ffc27a' });
  stepLamp.apply(() => ({ glow: 4 }));
  // stepped rows of seats
  const rows = 9, cols = 16, layoutB = [], layoutC = [], layoutA = [], steps = [];
  for (let r = 0; r < rows; r++) {
    const yf = r * .3, z = .4 + r * 1.15;
    steps.push([0, 0, z]);
    for (let c = 0; c < cols; c++) {
      const x = -5.2 + c * .64 + (c >= 8 ? .9 : 0);
      layoutB.push([x, yf + .42, z + .27]); layoutC.push([x, yf + .4, z]); layoutA.push([x + .32, yf + .4, z + .02]);
    }
  }
  const stepF = kit.field(S, { layout: steps, shape: 'box', size: [18, 1, 1.15], tint: '#2e1d1c' });
  stepF.apply(i => ({ h: Math.max(.001, i * .3) }));
  kit.field(S, { layout: layoutB, shape: 'box', size: [.56, .88, .12], tint: '#6e1f22' });
  kit.field(S, { layout: layoutC, shape: 'box', size: [.52, .14, .5], tint: '#5f1a1d' });
  kit.field(S, { layout: layoutA, shape: 'box', size: [.07, .27, .5], tint: '#1c1414' });

  // the popcorn bucket on a seat in the third row
  const B = new THREE.Vector3(-5.2 + 15 * .64 + .9 + .34, .9 + .67, .4 + 3 * 1.15 + .02);   // on the armrest at the aisle end of the fourth row
  const prof = [[0, 0], [.105, 0], [.112, .01], [.16, .34], [.166, .35], [.158, .35], [.15, .33], [.104, .02], [0, .02]].map(([x, y]) => new THREE.Vector2(x, y));
  const paper = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 ctr;
    void main(){ vec3 n=normalize(wn); if(!gl_FrontFacing) n=-n; float ang=atan(wp.z-ctr.z,wp.x-ctr.x); float st=step(.5,fract(ang*14./6.2832));
      vec3 base=mix(vec3(.93,.9,.84),vec3(.62,.1,.12),st); float fib=fbm(wp.xy*vec2(40.,6.)+wp.z*9.)*.5+.5; gloss=.12;
      vec3 c=shade(base*(.92+.12*fib),n,wp,0.); c+=keyC*base*max(dot(-n,keyDir),0.)*.18; o=vec4(c,1.); }`,
    { ctr: { value: B } }, { side: THREE.DoubleSide });
  add(new THREE.LatheGeometry(prof, 64), paper, [B.x, B.y, B.z]);
  let sd = 5; const rnd = () => ((sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296);
  const pieces = [];
  for (let i = 0; i < 170; i++) { const a = rnd() * 6.2832, rr = Math.sqrt(rnd()) * .15, dome = .1 * (1 - (rr / .16) ** 2);
    pieces.push([B.x + Math.cos(a) * rr, B.y + .2 + rnd() * .1 + dome * (.6 + .4 * rnd()), B.z + Math.sin(a) * rr]); }
  pieces.sort((a, b) => b[1] - a[1]);
  const corn = kit.field(S, { layout: pieces, shape: 'rock', size: [.05, .075, .05], tint: '#f3e1ad', ao: .2 });

  // Key 0 is where beat 1 starts; beat i ends on key i (state.p is shifted by one in update).
  // Key 0 is where beat 1 starts; beat i ends on key i (state.p is shifted by one in update).
  const rig = kit.shots(S, [
    { pos: [8.0, 2.9, 6.4], look: [3.0, 1.5, 3.6], fov: 40, aperture: .3 },
    { pos: [7.0, 2.25, 4.55], look: [3.7, 1.45, 3.5], fov: 38, via: [[7.5, 2.6, 5.6]], ease: 'glide', aperture: .85, focus: 1.6 },   // close on the bucket at the end of the row
    { pos: [7.6, 2.8, 6.1], look: [2.6, 1.35, 2.6], fov: 42, ease: 'glide', hold: .3, aperture: .35, focus: 2.9 },                  // house lights: pull back over the rows
  ].slice(0, spec.beats.length + 1));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();
  const keyFilm = new THREE.Color('#ffcf8a').multiplyScalar(.75), keyHouse = new THREE.Color('#f4f1e8').multiplyScalar(1.7);
  const fillFilm = new THREE.Color('#4f6f96').multiplyScalar(.6), fillHouse = new THREE.Color('#c7ccd2').multiplyScalar(1.3);
  const dirFilm = new THREE.Vector3(0, .24, -1).normalize(), dirHouse = new THREE.Vector3(.25, 1, .35).normalize();
  const fogFilm = new THREE.Color('#14243a'), fogHouse = new THREE.Color('#6c6a66');

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose({ ...state, p: [1, ...state.p] });
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0;
      const house = kit.smooth((p1 - .08) / .25);
      const eaten = state.beat > 0 ? (house > .5 ? 0 : 1) : kit.smooth((p0 - .2) / .65);
      const left = Math.round(pieces.length * (1 - .88 * eaten));
      corn.apply(i => ({ s: i >= pieces.length - left ? 1 : 0 }));
      const flick = .9 + .1 * Math.sin(state.t * 7.3) * Math.sin(state.t * 2.1);
      S.shared.keyC.value.copy(keyFilm).multiplyScalar(flick).lerp(keyHouse, house);
      S.shared.fillC.value.copy(fillFilm).lerp(fillHouse, house);
      S.shared.keyDir.value.copy(dirFilm).lerp(dirHouse, house).normalize();
      S.shared.fogC.value.copy(fogFilm).lerp(fogHouse, house);
      screen.uniforms.on.value = 1 - house; beamM.uniforms.on.value = 1 - house; sconce.uniforms.glow.value = 2.2 + 5 * house;
      S.shared.fogDensity.value = .035 - .02 * house;
      kit.tick(S, state, house);
      cue.update(state, [[p0 > .25, 'paper', { gain: .25 }], [p0 > .55, 'paper', { gain: .2, pitch: 1.2 }], [house > .3, 'snap', { gain: .6 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .25 * (1 - house) + .05); ctx.audio.param('tension', .1 * (1 - house)); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
