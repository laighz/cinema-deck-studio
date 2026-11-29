// Night plain: one light per person in a review of habit studies, placed by how many days the habit took (near = few days,
// far = many). Positions are an illustration (log-normal spread around the median); count, medians and range come from options.
// beat 1: close on one light, the others switch on in bands as the camera pulls back; beat 2: the median band turns amber, labels mark the range.
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const num = (v, d) => Number.isFinite(v) ? v : d;
  const COUNT = Math.round(num(o.count, 2601)), MIN = num(o.min, 4), MAX = num(o.max, 335), LO = num(o.medLow, 59), HI = num(o.medHigh, 66);
  const S = kit.stage({ palette: 'night', fov: 40, near: .1, far: 2600, fog: .0016, fogFall: .012, sun: [190, -2], key: [-110, 32] });   // the last glow of dusk behind the far end of the plain, moonlight from the left
  kit.sky(S, { cirrus: .25 });
  const land = kit.terrain(S, { valley: 300, height: 130, seed: 7, farms: false, grass: '#26301f', rock: '#3a362f' });
  kit.scatter(S, land, { count: 1600, area: [-600, 600, -600, 300], tint: '#141c14', size: [5, 12, 5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 300; return r > .8 && r < 1.9 && h > 3; } });
  kit.dof(S, { aperture: 1, maxBlur: 16 });

  const Z0 = 42, KZ = .56;                                     // day d sits at z = Z0 - d * KZ
  let seed = 9; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
  const mu = Math.log((LO + HI) / 2), sigma = .72;
  const days = [], layout = [];
  for (let i = 0; i < COUNT; i++) {
    let d = Math.exp(mu + sigma * gauss()); d = Math.min(MAX, Math.max(MIN, d));
    if (i === 0) d = MIN; if (i === 1) d = MAX;                // the two ends of the range
    const z = Z0 - d * KZ, x = gauss() * (6 + d * .035) + Math.sin(z * .05) * 3;
    days.push(d); layout.push([x, land.heightAt(x, z) + .25, z]);
  }
  // the hero light: the one nearest the median, close to the centre line
  let hero = 2, best = 1e9; for (let i = 2; i < COUNT; i++) { const s = Math.abs(days[i] - 40) + Math.abs(layout[i][0]) * .5; if (s < best) { best = s; hero = i; } }
  const lights = kit.field(S, { layout, shape: 'sphere', size: [.42, .42, .42], tint: '#ffd49a' });
  // a soft pool of light on the ground under every lamp (additive), so dense parts of the spread glow like a river
  const poolGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolCol = new Float32Array(COUNT * 3);
  poolGeo.setAttribute('aCol', new THREE.InstancedBufferAttribute(poolCol, 3));
  const poolMat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `precision highp float; in vec3 position; in vec2 uv; in mat4 instanceMatrix; in vec3 aCol; uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
      out vec2 vUv; out vec3 vCol; void main(){ vUv=uv; vCol=aCol; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; in vec2 vUv; in vec3 vCol; out vec4 o; void main(){ vec2 d=vUv-.5; float r=dot(d,d)*4.; o=vec4(vCol*exp(-r*5.)*(1.-smoothstep(.7,1.,r)),1.); }` });
  const pools = new THREE.InstancedMesh(poolGeo, poolMat, COUNT); pools.frustumCulled = false; pools.renderOrder = 6; pools.userData.noCast = true;
  { const M = new THREE.Matrix4(); layout.forEach(([x, y, z], i) => { M.makeScale(3.2, 1, 3.2); M.setPosition(x, y - .2, z); pools.setMatrixAt(i, M); }); }
  S.world.add(pools);
  const cWarm = new THREE.Color('#ffb870'), cAmber = new THREE.Color('#ff9a2e'), cCool = new THREE.Color('#5d7fb0');
  S.shared.keyC.value.set('#7d93bd').multiplyScalar(.9); S.shared.fillC.value.set('#2a3a58');   // moonlight
  const order = days.map((d, i) => i === hero ? -1 : d).map(d => Math.max(0, (d - MIN) / (MAX - MIN)));
  const axis = kit.line(S, [[0, land.heightAt(0, Z0 - MIN * KZ) + .05, Z0 - MIN * KZ], [0, land.heightAt(0, Z0 - 170 * KZ) + .05, Z0 - 170 * KZ], [0, land.heightAt(0, Z0 - MAX * KZ) + .05, Z0 - MAX * KZ]],
    { tint: '#8fa6c4', width: .06 });
  const L = o.labels || [];
  const labMin = kit.label(S, L[0], { size: 28, tint: S.pal.muted });
  const labMid = kit.label(S, L[1], { size: 36, tint: S.pal.ink, font: 'display' });
  const labMax = kit.label(S, L[2], { size: 28, tint: S.pal.muted });

  const H = layout[hero];
  const rig = kit.shots(S, [
    { pos: [H[0] + 1.6, H[1] + .7, H[2] + 3.4], look: [H[0] - .9, H[1] + .45, H[2] - .2], fov: 38, aperture: 1.2, focus: 3.8 },      // one light, sharp
    { pos: [44, 34, 66], look: [-6, 0, -62], fov: 42, log: true, ease: 'inOut', hold: .2, aperture: .1 },                                      // pull back: everyone
    { pos: [40, 24, 75], look: [-24, 0, -6], fov: 42, via: [[48, 32, 76]], ease: 'glide', hold: .25, aperture: 0 },               // along the plain
  ].slice(0, spec.beats.length + 1));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();
  const warm = '#ffd49a', amber = '#ffb04a', cool = '#8ea9cf';

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose({ ...state, p: [1, ...state.p] });
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0;
      const on = state.beat > 0 ? 1.2 : kit.smooth((p0 - .12) / .75) * 1.2, band = kit.smooth((p1 - .15) / .45);
      lights.apply(i => {
        const k = i === hero ? 1 : kit.smooth((on - order[i] * 1.0) * 6);
        const inBand = days[i] >= LO && days[i] <= HI;
        const tint = band > .01 ? (inBand ? amber : cool) : warm;
        const g = k * (i === hero ? 1.15 : 1) * (band > .01 ? (inBand ? 1 + .8 * band : 1 - .55 * band) : 1);
        const c = band > .01 ? (inBand ? cAmber : cCool) : cWarm, pk = g * .11;
        poolCol[i * 3] = c.r * pk; poolCol[i * 3 + 1] = c.g * pk; poolCol[i * 3 + 2] = c.b * pk;
        return { s: k > .002 ? .5 + .5 * k : 0, tint, glow: g };
      });
      poolGeo.attributes.aCol.needsUpdate = true;
      axis.set(kit.smooth((p1 - .1) / .6) * .9);
      kit.tick(S, state, Math.max(.6, band));
      labMid.place([8, layout[hero][1] + 5, Z0 - (LO + HI) / 2 * KZ], band);
      labMin.place([0, 3, Z0 - MIN * KZ], kit.smooth((p1 - .4) / .3));
      labMax.place([0, 5, Z0 - MAX * KZ], kit.smooth((p1 - .5) / .3));
      cue.update(state, [[p0 > .15, 'rise', { gain: .3 }], [on > .5, 'shimmer', { gain: .35, pitch: .9 }], [band > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .12 + .25 * kit.smooth(on)); ctx.audio.param('wind', .12); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
