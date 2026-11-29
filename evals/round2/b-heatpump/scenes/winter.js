// Scene "winter": a snowed-in valley at night. Beat 1: one house close up, windows warm, its outdoor unit beside it
// with a breath of vapour. Beat 2: the camera pulls back and up while the houses of the valley light up in bands outward.
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const S = kit.stage({ palette: 'night', fov: 40, near: .3, far: 2600, fog: .0006, fogFall: .012, sun: [150, 9], key: [150, 24] });   // a low moon ahead-left
  S.shared.keyC.value.set('#a9bde0').multiplyScalar(.5);   // moonlight: cool and dim, so lit windows carry the frame
  kit.sky(S, { cirrus: .3 });
  const land = kit.terrain(S, { valley: 150, height: 95, seed: 7, farms: false, snow: 1, snowline: .25, grass: '#4b5a4a', rock: '#4c4a50' });
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2);
  kit.scatter(S, land, { count: 2600, area: [-420, 420, -420, 320], tint: '#1c2a24', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .3 && r < 2.1 && h > 1.2 && h < 60 && clump(x, z) > .05; } });
  kit.clouds(S, { height: 240, coverage: .35, scale: .003, thickness: 30 });

  // Villages: houses along the valley floor, the hero house near the camera.
  const hero = [6, 0, 70]; hero[1] = land.heightAt(hero[0], hero[2]);
  const spots = [hero.slice()]; let seed = 11;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const villages = [[-40, 10], [55, -30], [-10, -90], [90, 40], [-85, -40], [30, 120], [-60, 90], [120, -95]];
  for (let k = 0; spots.length < 360 && k < 20000; k++) {
    const v = villages[k % villages.length], r = Math.sqrt(rnd()) * 42, a = rnd() * 6.283;
    const x = v[0] + Math.cos(a) * r, z = v[1] + Math.sin(a) * r * .8, h = land.heightAt(x, z);
    if (h > 9 || spots.some(s => Math.hypot(s[0] - x, s[2] - z) < 9)) continue;
    spots.push([x, h - .1, z]);
  }
  const houses = kit.field(S, { layout: spots, shape: 'house', size: [6, 6, 5.4], tint: '#6a5848', trunk: '#c9d1dc', rotate: true });
  const dist = spots.map(s => Math.hypot(s[0] - hero[0], s[2] - hero[2])), far = Math.max(...dist);
  // Windows: two small warm panes on the side of each house that faces the camera (houses are rotated per instance).
  const winLayout = [];
  spots.forEach((s, i) => { const a = i * 2.399; for (const off of [-1.3, 1.3]) { const lx = off, lz = 2.47; winLayout.push([s[0] + lx * Math.cos(a) + lz * Math.sin(a), s[1] + 1.3, s[2] - lx * Math.sin(a) + lz * Math.cos(a)]); } });
  const wins = kit.field(S, { layout: winLayout, shape: 'box', size: [1.0, 1.1, .2], tint: '#ffb566' });

  // The hero house, built by hand: plaster walls, a steep roof under snow, a chimney, four warm windows.
  const heroG = new THREE.Group(); heroG.position.set(hero[0], hero[1], hero[2]); heroG.rotation.y = .35; S.world.add(heroG);
  const plaster = kit.material(S, { tint: '#a08a74', kind: 'plaster' }), snowRoof = kit.material(S, { tint: '#e9eef5', kind: 'plaster' }), timber = kit.material(S, { tint: '#3a2e27', kind: 'matte' });
  const mk = (geo, mat, at, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); if (rot) m.rotation.set(...rot); heroG.add(m); return m; };
  mk(kit.roundedBox(8, 4.6, 6.4, .08).translate(0, 2.3, 0), plaster, [0, 0, 0]);
  const roofL = kit.roundedBox(8.8, .35, 4.6, .08);
  mk(roofL, snowRoof, [0, 5.95, 1.65], [.72, 0, 0]); mk(roofL, snowRoof, [0, 5.95, -1.65], [-.72, 0, 0]);
  const tri = new THREE.Shape([new THREE.Vector2(-3.2, 0), new THREE.Vector2(3.2, 0), new THREE.Vector2(0, 2.75)]);
  mk(new THREE.ExtrudeGeometry(tri, { depth: 7.9, bevelEnabled: false }).translate(0, 0, -3.95).rotateY(Math.PI / 2), plaster, [0, 4.6, 0]);
  mk(kit.roundedBox(.8, 2.2, .8, .04), plaster, [2.2, 7.2, -1.2]);
  const heroWinM = kit.material(S, { tint: '#ffb566', glow: 0 });
  const heroWins = [[-2.4, 2.4], [2.4, 2.4], [-2.4, .9], [0, .9]].map(([x, y], i) => mk(kit.roundedBox(1.2, i < 2 ? 1.3 : 1.1, .12, .02), heroWinM, [x, y + .2, 3.22]));
  mk(kit.roundedBox(1.1, 2.3, .12, .02), timber, [2.4, 1.15, 3.22]);
  // The hero house's outdoor unit with a fan, and a breath of vapour in front of it.
  const unitAt = [hero[0] + 6.8, land.heightAt(hero[0] + 6.8, hero[2] + 4.5), hero[2] + 4.5];
  const unit = new THREE.Mesh(kit.roundedBox(2.2, 1.6, .9, .1).translate(0, .8, 0), kit.material(S, { tint: '#cfd4d8', kind: 'plaster' }));
  unit.position.set(...unitAt); unit.rotation.y = .1; S.world.add(unit);
  const grille = new THREE.Mesh(new THREE.CircleGeometry(.55, 40), kit.material(S, { tint: '#1d2126' })); grille.position.set(0, .8, .46); unit.add(grille);
  const vapour = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float puff;
    void main(){ vec2 q=suv-.5; float f=fbm(suv*4.+vec2(seconds*.25,-seconds*.4)); float a=smoothstep(.5,.1,length(q*vec2(1.,1.4)))*f*puff*.45; if(a<.004) discard;
      o=vec4(fogged(vec3(.75,.8,.9)*(.6+.6*f),wp),a); }`, { puff: { value: 0 } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const cloud = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.2), vapour); cloud.position.set(0, 1.9, 1.4); cloud.userData.noCast = true; unit.add(cloud);

  // Window glow seen from afar: one additive sprite per house, never smaller than a couple of pixels.
  const gp = new Float32Array(spots.length * 3), ga = new Float32Array(spots.length);
  spots.forEach((s, i) => { const a = i * 2.399, lz = 3.4; gp.set([s[0] + lz * Math.sin(a), s[1] + 1.9, s[2] + lz * Math.cos(a)], i * 3); });
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gg.setAttribute('lit', new THREE.BufferAttribute(ga, 1));
  const glowPts = new THREE.Points(gg, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { px: { value: 1080 } },
    vertexShader: `precision highp float; in vec3 position; in float lit; uniform mat4 modelViewMatrix, projectionMatrix; uniform float px; out float k;
      void main(){ vec4 e=modelViewMatrix*vec4(position,1.); k=lit; gl_PointSize=clamp(px*14./max(1.,-e.z),3.,18.)*step(.01,lit); gl_Position=projectionMatrix*e; }`,
    fragmentShader: `precision highp float; in float k; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*4.)*k; o=vec4(vec3(1.,.66,.32)*a*2.4,a); }` }));
  glowPts.frustumCulled = false; glowPts.userData.noCast = true; S.world.add(glowPts);
  kit.shadows(S, { center: [hero[0], hero[1] + 2, hero[2]], radius: 16, soft: 2 });
  kit.dof(S, { aperture: 1 });
  kit.dust(S, { count: 900, area: [hero[0] - 22, hero[0] + 14, hero[1], hero[1] + 14, hero[2] - 12, hero[2] + 22], tint: '#e8f0ff' });   // falling snow near the camera

  const H = hero;
  const rig = kit.shots(S, [
    { pos: [H[0] - 16, H[1] + 7.5, H[2] + 28], look: [H[0] - 3, H[1] + 5.5, H[2]], fov: 38, aperture: .5, focus: 30 },
    { pos: [H[0] - 40, H[1] + 105, H[2] + 62], look: [H[0] + 8, H[1], H[2] - 125], fov: 44, log: true, ease: 'glide', aperture: 0, hold: .25 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const one = kit.smooth(((state.p[0] ?? 0) - .1) / .5), all = state.p[1] ?? 0;
      kit.tick(S, state, 1);
      const lit = i => i === 0 ? one : kit.smooth((all * 1.25 - .15 - dist[i] / far) * 4);
      houses.apply(i => (i === 0 ? { s: 0, h: 0 } : {}));
      wins.apply(j => { const i = j >> 1, k = lit(i); if (i === 0) return { s: 0, h: 0 }; return { s: k > .01 ? 1 : 0, h: 1, glow: 1.6 * k, tint: k > .01 ? '#ffb566' : '#1a1a1e' }; });
      vapour.uniforms.puff.value = one;
      heroWinM.uniforms.glow.value = 1.5 * one;
      for (let i = 0; i < spots.length; i++) ga[i] = i === 0 ? 0 : lit(i) * kit.smooth((S.camera.position.distanceTo(new THREE.Vector3(spots[i][0], spots[i][1], spots[i][2])) - 40) / 60);
      gg.attributes.lit.needsUpdate = true; glowPts.material.uniforms.px.value = S.frame.height;
      cue.update(state, [[one > .5, 'shimmer', { gain: .3 }], [all > .2, 'rise', { gain: .25 }], [all > .75, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .35 + .25 * all); ctx.audio.param('hum', .1 + .25 * all); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, { exposure: .92, contrast: 1.16 }); },
  };
}
