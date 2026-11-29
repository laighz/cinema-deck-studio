// Scene "night-count": a dark plain at night. One warm light stands for a fixed number of animals.
// Beat 1: one light near the camera, shallow focus. Beat 2: the camera pulls back and up on a log scale while the
// other lights switch on in bands until the whole plain glows (count = total / per). Beat 3: a pulse runs through
// the lights once a second.
// options: total (animals), per (animals per light)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const per = o.per > 0 ? o.per : 1e7, N = Math.max(50, Math.min(20000, Math.round((o.total || 8.6e10) / per)));
  const S = kit.stage({ palette: 'night', fov: 40, near: .2, far: 2600, fog: .0011, fogFall: .006, sun: [205, 24], key: [205, 30] });   // the "sun" is a low moon behind the plain
  S.shared.keyC.value.set('#4a5d82').multiplyScalar(.55);
  S.shared.sunC.value.set('#c9d4e6');
  kit.sky(S, { cirrus: .25 });
  const land = kit.terrain(S, { valley: 420, height: 95, seed: 5, fieldSize: 9, grass: '#2c3626', fieldA: '#3a4429', fieldB: '#4b4630', share: 0, rise: 0 });
  kit.clouds(S, { height: 420, coverage: .3, scale: .003, thickness: 30, steps: 8 });

  // stars on a far shell
  {
    const g = new THREE.BufferGeometry(), P = new Float32Array(1600 * 3), B = new Float32Array(1600); let r = 7;
    const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 1600; i++) { const a = rnd() * 6.283, y = .06 + .94 * Math.pow(rnd(), 1.4), s = Math.sqrt(1 - y * y); P.set([Math.cos(a) * s * 2300, y * 2300, Math.sin(a) * s * 2300], i * 3); B[i] = rnd(); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('b', new THREE.BufferAttribute(B, 1));
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { seconds: S.shared.seconds },
      vertexShader: `precision highp float; in vec3 position; in float b; uniform mat4 modelViewMatrix, projectionMatrix; uniform float seconds; out float k;
        void main(){ k=(.25+.75*b*b)*(.8+.2*sin(seconds*1.3+b*80.)); vec4 e=modelViewMatrix*vec4(position,1.); gl_PointSize=1.2+1.6*b; gl_Position=projectionMatrix*e; }`,
      fragmentShader: `precision highp float; in float k; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; o=vec4(vec3(.85,.9,1.)*k*.9*max(0.,1.-d),1.); }` });
    const stars = new THREE.Points(g, m); stars.frustumCulled = false; stars.userData.noCast = true; stars.renderOrder = -5; S.world.add(stars);
    S.follow = [...(S.follow || []), { mesh: stars }];
  }

  // The lights: one per `per` animals, spread over the plain, switched on by distance from the first one.
  const HERO = [10, 0, 120]; HERO[1] = land.heightAt(HERO[0], HERO[2]) + 1.4;
  const pos = new Float32Array(N * 3), rank = new Float32Array(N), dist = new Float32Array(N); let s = 11;
  const rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296);
  let placed = 0, tries = 0;
  while (placed < N && tries < N * 40) {
    tries++;
    const x = -620 + rnd() * 1240, z = -760 + rnd() * 860, h = land.heightAt(x, z);
    if (h > 34 || Math.hypot(x - HERO[0], z - HERO[2]) < 9) continue;
    const cluster = .5 + .5 * Math.sin(x * .021 + Math.sin(z * .013) * 3) * Math.sin(z * .019 + Math.cos(x * .011) * 2);   // farms cluster
    if (rnd() > .25 + .75 * cluster) continue;
    pos.set([x, h + 1.1, z], placed * 3);
    const d = Math.hypot(x - HERO[0], z - HERO[2]); dist[placed] = d; placed++;
  }
  const maxD = Math.max(...dist.subarray(0, placed));
  for (let i = 0; i < placed; i++) rank[i] = .02 + .96 * Math.pow(dist[i] / maxD, .8) + (rnd() - .5) * .04;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, placed * 3), 3));
  g.setAttribute('rank', new THREE.BufferAttribute(rank.subarray(0, placed), 1));
  g.setAttribute('dist', new THREE.BufferAttribute(dist.subarray(0, placed), 1));
  const U = { seconds: S.shared.seconds, camPos: S.shared.camPos, on: { value: 0 }, pulse: { value: 0 }, px: { value: 900 }, maxD: { value: maxD } };
  const lights = new THREE.Points(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `precision highp float; in vec3 position; in float rank, dist; uniform mat4 modelViewMatrix, projectionMatrix; uniform float seconds, on, pulse, px, maxD; out float k;
      void main(){ float lit=smoothstep(rank-.015,rank+.015,on); float ph=fract(seconds); float ring=exp(-pow((dist/maxD-ph)*9.,2.));
        float fl=.88+.12*sin(seconds*3.1+rank*400.);
        k=lit*fl*(1.+pulse*2.2*ring); vec4 e=modelViewMatrix*vec4(position,1.); float z=-e.z;
        gl_PointSize=clamp(px*2.4/max(z,1.),1.6,26.)*(.7+.3*lit); k*=clamp(2.2/(gl_PointSize*.45+.6),.5,3.)*exp(-z*.0004);
        gl_Position=projectionMatrix*e; }`,
    fragmentShader: `precision highp float; in float k; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float core=exp(-d*d*9.), halo=exp(-d*d*2.5)*.35;
      if(k<.003) discard; o=vec4(vec3(1.,.72,.4)*(core*3.2+halo)*k,1.); }` }));
  lights.frustumCulled = false; lights.userData.noCast = true; S.world.add(lights);

  // The first light: a lantern on a post, with a warm pool on the ground.
  const lamp = kit.material(S, { tint: '#ffd9a0', kind: 'glass', glow: 0 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 1.3, 12).translate(0, .65, 0), kit.material(S, { tint: '#2a2622', kind: 'metal' }));
  post.position.set(HERO[0], HERO[1] - 1.4, HERO[2]); S.world.add(post);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 16), kit.material(S, { tint: '#ffcf8a', glow: 1.5 })); bulb.position.set(HERO[0], HERO[1] - .02, HERO[2]); S.world.add(bulb);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .32, 24, 1, true), lamp); shade.position.copy(bulb.position); S.world.add(shade);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { k: { value: 1 } }, vertexShader: `precision highp float; in vec3 position; in vec2 uv; uniform mat4 modelViewMatrix, projectionMatrix; out vec2 q; void main(){ q=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; in vec2 q; uniform float k; out vec4 o; void main(){ float d=length(q)*2.; o=vec4(vec3(1.,.66,.33)*exp(-d*d*5.)*.55*k,1.); }` }));
  pool.position.set(HERO[0], HERO[1] - 1.32, HERO[2]); pool.userData.noCast = true; S.world.add(pool);
  kit.dof(S, { aperture: 1, maxBlur: 16 });

  const H = HERO;
  const rig = kit.shots(S, [
    { pos: [H[0] + 3.2, H[1] + .5, H[2] + 7.5], look: [H[0] - 1.4, H[1] + .2, H[2] - 1], fov: 38, aperture: .7, focus: 8 },
    { pos: [H[0] + 160, 330, H[2] + 380], look: [-40, 0, -260], fov: 42, log: true, ease: 'inOut', hold: .2, aperture: 0 },
    { pos: [H[0] + 120, 300, H[2] + 330], look: [-60, 0, -290], fov: 42, ease: 'inOut', aperture: 0 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const first = kit.smooth((state.p[0] ?? 0) * 2.5), spread = kit.smooth(((state.p[1] ?? 0) - .1) / .75), beat3 = kit.smooth(state.p[2] ?? 0);
      kit.tick(S, state, first);
      U.on.value = spread * 1.02; U.pulse.value = beat3; U.px.value = S.frame.height;
      bulb.material.uniforms.glow.value = 1.6 * first; pool.material.uniforms.k.value = first;
      cue.update(state, [[first > .3, 'pop', { gain: .35, pitch: .8 }], [spread > .05, 'riser', { gain: .4 }], [spread > .9, 'shimmer', { gain: .35 }], [beat3 > .2, 'tick', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .15 + .25 * spread); ctx.audio.param('tension', .05 + .35 * spread); ctx.audio.param('hum', .1 + .2 * beat3); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
