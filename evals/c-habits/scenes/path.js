// Scene "path" / "snow": a meadow valley where a footpath wears in day by day, then the same valley under fresh snow.
// mode "grass" (4 beats): 1 a faint first track at your feet; 2 the path wears in along its length, fast at first, flat
//   after the Day 66 post (curve = illustration of the median); 3 aerial: the whole path to the Day 254 post, Day 18 near
//   the start; 4 one gap of untouched grass, the worn path unchanged beyond it.
// mode "snow" (2 beats): 1 snow covers the old path; 2 a new line of footprints leads toward the low sun.
// options: mode, median, min, max (days), labels [min, median, max]
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const snow = o.mode === 'snow';
  const MED = o.median ?? 66, MIN = o.min ?? 18, MAX = o.max ?? 254;
  const S = kit.stage(snow
    ? { palette: 'gold', fov: 40, near: .2, far: 2600, fog: .0005, fogFall: .012, sun: [150, 5], key: [138, 19] }
    : { palette: 'gold', fov: 40, near: .2, far: 2600, fog: .0006, fogFall: .012, sun: [118, 9], key: [118, 22] });   // low sun from the right: long shadows across the meadow
  kit.sky(S, { cirrus: snow ? .3 : .55 });
  const land = kit.terrain(S, snow
    ? { valley: 160, height: 110, seed: 3, fieldSize: 9, grass: '#aab4c2', fieldA: '#b0bac8', fieldB: '#a8b2c0', rock: '#6f727c', share: 1, shareTint: '#b3bdca', rise: 0 }
    : { valley: 160, height: 110, seed: 3, fieldSize: 9, grass: '#5d7038', fieldA: '#627a38', fieldB: '#71823c', rock: '#6f6455', share: 0, rise: 0 });
  if (snow) land.set('shareMix', 1);
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2);
  kit.scatter(S, land, { count: 2400, area: [-440, 440, -440, 320], tint: snow ? '#2b3a33' : '#2d4325', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 160; return r > .82 && r < 2.1 && h > 1.5 && h < 60 && clump(x, z) > .15; } });
  kit.scatter(S, land, { count: 380, area: [-200, 200, -200, 200], tint: snow ? '#4a4f55' : '#3b5a2b', size: [5, 7, 5], shape: 'tree', seed: 9,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 160; return r > .55 && r < 1.0 && h < 20 && clump(x * 1.7, z * 1.7) > .4 && Math.abs(x) > 40; } });
  kit.clouds(S, { height: 260, coverage: snow ? .5 : .4, scale: .0035, thickness: 30 });
  kit.rays(S, { strength: snow ? .3 : .35 });

  // The path: a ribbon draped on the terrain, its length mapped to days 0..MAX.
  const V = (x, z, lift = 0) => new THREE.Vector3(x, land.heightAt(x, z) + lift, z);
  const ribbon = (pts, width, n) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, z)));
    const pos = [], uv = [], nor = [], idx = [], up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = curve.getPointAt(u), t = curve.getTangentAt(u), side = new THREE.Vector3().crossVectors(up, t).normalize();
      for (const s of [-1, 1]) { const q = p.clone().addScaledVector(side, s * width / 2); q.y = land.heightAt(q.x, q.z) + .32; pos.push(q.x, q.y, q.z); uv.push(u, (s + 1) / 2); nor.push(0, 1, 0); }
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return { curve, geo: g, length: curve.getLength() };
  };
  const main = ribbon([[24, 112], [16, 80], [2, 52], [9, 22], [-4, -10], [-20, -44], [-12, -80], [-28, -112], [-20, -140]], 2.6, 900);
  const gapU = .47;
  const pathU = { T: { value: 0 }, maxD: { value: MAX }, medD: { value: MED }, gapU: { value: gapU }, gapK: { value: 0 }, oldK: { value: snow ? 1 : 0 }, snowy: { value: snow ? 1 : 0 }, len: { value: main.length } };
  const pathM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float T, maxD, medD, gapU, gapK, oldK, snowy, len;
    void main(){ float u=suv.x, v=suv.y*2.-1., day=u*maxD;
      float aut=1.-exp(-3.*day/medD);                                  // 95 % of the plateau at the median day (illustration)
      float shown=smoothstep(T,T-4.,day);
      float wobble=(fbm(wp.xz*.8)-.5)*.55+(noise(wp.xz*6.)-.5)*.2;
      float width=.25+.55*aut;
      float edge=1.-smoothstep(width-.15,width+.12,abs(v)+wobble*.6);
      float gap=1.-gapK*(1.-smoothstep(1.1,2.2,abs(u-gapU)*len));
      float k=clamp(aut*edge*gap*shown,0.,1.);
      vec3 soil=vec3(.40,.30,.20)*(.72+.45*fbm(wp.xz*2.5))*(.9+.2*noise(wp.xz*18.));
      float stones=smoothstep(.72,.8,noise(wp.xz*9.))*.25; soil=mix(soil,vec3(.62,.58,.52),stones);
      vec3 trod=vec3(.56,.55,.30)*(.85+.3*fbm(wp.xz*4.));
      vec3 col=mix(trod,soil,smoothstep(.3,.8,k)); float a=smoothstep(.04,.35,k);
      if(snowy>.5){ col=vec3(.80,.85,.93)*(.92+.08*fbm(wp.xz*3.)); a=k*.55*oldK; }
      vec3 c=shade(col,vec3(0,1,0),wp,0.); o=vec4(c,a); }`, pathU, { transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const pathMesh = new THREE.Mesh(main.geo, pathM); pathMesh.userData.noCast = true; S.world.add(pathMesh);

  // Snow mode: a new line of footprints from the viewer toward the light.
  let prints = null, printsU = null;
  if (snow) {
    const fresh = ribbon([[-6, 72], [-12, 48], [-2, 22], [-14, -6], [-4, -38], [-18, -72], [-8, -104]], 2.2, 1400);
    printsU = { R: { value: 0 }, len: { value: fresh.length } };
    prints = new THREE.Mesh(fresh.geo, kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float R, len;
      void main(){ float s=suv.x*len/1.3; float id=floor(s); float side=mod(id,2.)*2.-1.; float du=(fract(s)-.5)*1.3; float dv=(suv.y*2.-1.)*1.1-side*.36;
        float e=(du*du)/(.34*.34)+(dv*dv)/(.17*.17); float print=1.-smoothstep(.6,1.,e);
        float on=step(id*1.3/len,R); vec3 col=vec3(.30,.40,.62)*(.7+.3*smoothstep(0.,1.,e));
        vec3 c=shade(col,normalize(vec3(-du*1.5,1.,-dv*1.5)),wp,0.); o=vec4(c,print*on*.95); }`, printsU,
    { transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    prints.userData.noCast = true; S.world.add(prints);
    kit.dust(S, { count: 1400, area: [-60, 20, 2, 40, 20, 140], tint: '#ffffff' });
  }

  const G = main.curve.getPointAt(gapU);

  // Posts at day MIN, MED, MAX.
  const postM = kit.material(S, { tint: '#6b4b30', kind: 'matte' });
  const posts = [MIN, MED, MAX].map((d, k) => {
    const u = Math.min(.995, d / MAX), p = main.curve.getPointAt(u), t = main.curve.getTangentAt(u), side = new THREE.Vector3(-t.z, 0, t.x).normalize();
    const at = p.clone().addScaledVector(side, 2.4); at.y = land.heightAt(at.x, at.z);
    const m = new THREE.Mesh(kit.roundedBox(.34, 2.6, .34, .05).translate(0, 1.3, 0), postM); m.position.copy(at); m.visible = !snow; S.world.add(m);
    return { m, at, label: kit.label(S, o.labels?.[k], { size: 32, tint: S.pal.ink, font: 'display' }), u };
  });
  if (!snow) kit.shadows(S, { center: [main.curve.getPointAt(.15).x, 2, main.curve.getPointAt(.15).z], radius: 40, soft: 2 });
  kit.dof(S, { aperture: 1, maxBlur: 12 });

  const P0 = main.curve.getPointAt(0), P66 = main.curve.getPointAt(MED / MAX);
  const keys = snow ? [
    { pos: [70, 60, 180], look: [-14, 14, -40], fov: 40 },
    { pos: [-4.4, land.heightAt(-4.4, 77) + 2.1, 77], look: [-10.5, land.heightAt(-10.5, 52) + 1.2, 52], fov: 42, via: [[24, 30, 130]], ease: 'glide', aperture: .1 },
  ] : [
    { pos: [P0.x + 4, P0.y + 2.6, P0.z + 8], look: [P0.x - 3, P0.y + .4, P0.z - 16], fov: 42, aperture: .15 },
    { pos: [P66.x + 16, P66.y + 7, P66.z + 20], look: [P66.x - 8, P66.y + 1, P66.z - 12], fov: 40, via: [[P0.x + 14, P0.y + 6, P0.z - 10]], ease: 'glide' },
    { pos: [72, 195, 225], look: [-6, 0, -4], fov: 40, log: true, ease: 'inOut' },
    { pos: [G.x + 9, G.y + 4.5, G.z + 11], look: [G.x - 3, G.y + .3, G.z - 4], fov: 38, log: true, ease: 'inOut', aperture: .5 },
  ];
  const rig = kit.shots(S, keys.slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, p3 = state.p[3] ?? 0;
      let light = 0;
      if (snow) {
        pathU.oldK.value = 1 - kit.smooth((p0 - .1) / .7) * .92;
        printsU.R.value = state.beat >= 1 ? kit.smooth((p1 - .05) / .8) * .9 : 0;
        light = kit.smooth(p1);
      } else {
        // days walked: a first week, then to the median post, then to the end of the range
        const T = state.beat === 0 ? 10 * kit.smooth(p0 / .8) : state.beat === 1 ? kit.lerp(10, MED + 6, kit.smooth((p1 - .05) / .75))
          : state.beat === 2 ? kit.lerp(MED + 6, MAX + 6, kit.smooth((p2 - .02) / .6)) : MAX + 6;
        pathU.T.value = T;
        pathU.gapK.value = state.beat >= 3 ? kit.smooth((p3 - .15) / .5) : 0;
        posts.forEach((p, k) => {
          const vis = (k === 1 && state.beat >= 1 && T > MED - 4) || (k !== 1 && state.beat >= 2 && T > (k ? MAX - 6 : MIN));
          p.m.visible = true; p.m.scale.y = vis ? 1 : .001;
          p.label.place([p.at.x, p.at.y + 4.2, p.at.z], vis && state.beat <= 2 ? 1 : 0);
        });
        light = state.beat >= 1 ? Math.max(kit.smooth(p1), state.beat >= 2 ? 1 : 0) : 0;
      }
      kit.tick(S, state, light);
      cue.update(state, snow
        ? [[p0 > .2, 'whoosh', { gain: .12 }], [p1 > .3, 'bell', { gain: .28 }]]
        : [[p1 > .65, 'thud', { gain: .3 }], [p1 > .7, 'shimmer', { gain: .3 }], [p2 > .5, 'bell', { gain: .28 }], [p3 > .4, 'shimmer', { gain: .2 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .25 + .25 * (snow ? p0 : p2)); ctx.audio.param('hum', .08 + .2 * light); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, snow ? { exposure: .88, contrast: 1.16 } : { exposure: 1.1, contrast: 1.2 }); },
    portal: frame.portal,
  };
}
