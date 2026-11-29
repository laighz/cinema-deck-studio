// A stone sundial in a paved courtyard in morning sun. beat 1: the sun moves and the gnomon's shadow sweeps over the hour marks;
// beat 2: an amber inlay lights up over `share` of the hour marks (illustration of a share), seen from above.
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const share = Number.isFinite(o.share) ? Math.max(0, Math.min(1, o.share)) : .43;
  const S = kit.stage({ palette: 'gold', fov: 38, near: .05, far: 1200, fog: .012, sun: [140, 22], key: [140, 22] });
  kit.sky(S, { cirrus: .4 });
  kit.room(S, { pool: [0, 0], wall: -4.2, floor: 'stone', window: [7, 7, 2.6], wallTint: '#9c8a72', floorTint: '#5e574c' });   // pergola beams overhead throw the bars
  kit.dust(S, { count: 300, area: [-3, 3, .2, 3, -3, 2.5], tint: '#fff2dc' });
  kit.shadows(S, { center: [0, .6, 0], radius: 3.2, soft: 1.3 });
  kit.dof(S, { aperture: 1, maxBlur: 10 });
  const add = (g, m, at) => { const x = new THREE.Mesh(g, m); x.position.set(...at); S.world.add(x); return x; };
  const stoneM = kit.material(S, { tint: '#b3a690', kind: 'stone' }), darkStone = kit.material(S, { tint: '#8c826f', kind: 'stone' });
  const bronze = kit.material(S, { tint: '#8f7046', kind: 'stone' });
  // pedestal: plinth, column, capital
  add(new THREE.CylinderGeometry(.62, .7, .14, 48), darkStone, [0, .07, 0]);
  add(new THREE.CylinderGeometry(.3, .36, .72, 40), stoneM, [0, .5, 0]);
  add(new THREE.CylinderGeometry(.5, .34, .1, 48), stoneM, [0, .91, 0]);
  // dial plate with engraved hour lines and the amber inlay
  const R = 1.08, top = 1.02, root = new THREE.Vector2(0, -.62), lat = Math.sin(THREE.MathUtils.degToRad(50));
  const dialM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base, inlay; uniform vec2 root; uniform float rad, lat, lit, upto;
    void main(){ vec3 n=normalize(wn); float f1=fbm(wp.xz*3.1), f2=fbm(wp.xz*13.); gloss=.08;
      vec3 b=base*(.72+.38*f1)*(.88+.2*f2);
      vec2 q=wp.xz-root; float r=length(wp.xz), d=length(q); float ang=atan(q.x,q.y);
      float hc=degrees(atan(tan(ang)/lat))/15.;
      float top=step(.5,n.y);
      float band=smoothstep(.78,.8,r/rad)*(1.-smoothstep(.97,.99,r/rad))*step(0.,q.y+.02);
      float near=abs(fract(hc+.5)-.5)*15.*d*.0175;   // distance to the nearest hour line, in world units
      float line=(1.-smoothstep(.006,.014,near))*band*step(abs(hc),6.02);
      float hm=(1.-smoothstep(.003,.008,abs(fract(hc)-.5)*15.*d*.0175))*smoothstep(.86,.88,r/rad)*(1.-smoothstep(.97,.99,r/rad))*step(0.,q.y)*step(abs(hc),6.);
      float ring=(1.-smoothstep(.004,.009,abs(r/rad-.79)*rad))+(1.-smoothstep(.004,.009,abs(r/rad-.98)*rad));
      b*=1.-.55*top*clamp(line+hm*.6+ring*.8*step(0.,q.y+.02),0.,1.);
      float inl=top*smoothstep(.83,.845,r/rad)*(1.-smoothstep(.925,.94,r/rad))*step(0.,q.y+.02)*step(-6.,hc)*(1.-smoothstep(upto-.04,upto,hc));
      vec3 c=shade(b,n,wp,0.);
      c=mix(c,shade(inlay*.7,n,wp,0.)+inlay*lit*1.6,inl*lit);
      o=vec4(c,1.); }`,
    { base: { value: new THREE.Color('#ddd2bd') }, inlay: { value: new THREE.Color('#ffb24a') }, root: { value: root }, rad: { value: R }, lat: { value: lat },
      lit: { value: 0 }, upto: { value: -6 } });
  add(new THREE.CylinderGeometry(R, R, .08, 96), dialM, [0, top - .04, 0]);
  // gnomon: a bronze triangle whose sloped edge rises from the root toward the north (+z)
  const tri = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.05, 0), new THREE.Vector2(1.05, 1.05 * Math.tan(THREE.MathUtils.degToRad(50)) * .62)]);
  const gnomon = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: .018, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2 }), bronze);
  gnomon.rotation.y = -Math.PI / 2; gnomon.position.set(.0125, top, root.y); S.world.add(gnomon);
  const rig = kit.shots(S, [
    { pos: [2.5, 2.0, 3.8], look: [-.6, .9, -.2], fov: 38, aperture: .3 },
    { pos: [2.05, 1.8, 3.15], look: [-.6, .92, -.15], fov: 38, aperture: .35 },                                                   // low three-quarter view
    { pos: [.55, 4.1, 1.55], look: [-.45, .95, .05], fov: 40, via: [[1.9, 3.0, 2.7]], ease: 'glide', hold: .25, aperture: .2 },  // from above: the pattern
  ].slice(0, spec.beats.length + 1));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();
  const dir = (az, el) => { const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el); return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose({ ...state, p: [1, ...state.p] });
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0;
      const day = state.beat > 0 ? 1 : kit.smooth(p0 / .9);
      const az = 118 + 70 * day, el = 18 + 16 * Math.sin(day * 1.4);    // morning to midday: the shadow sweeps the marks
      const k = dir(az, el); S.shared.keyDir.value.set(...k); S.shared.sunDir.value.set(...k);
      const arc = kit.smooth((p1 - .2) / .55);
      dialM.uniforms.lit.value = kit.smooth((p1 - .1) / .2); dialM.uniforms.upto.value = -6 + 12 * share * arc;
      kit.tick(S, state, arc);
      const ticks = [.2, .4, .6, .8].map(t => [p0 > t, 'tick', { gain: .22, pitch: .9 }]);
      cue.update(state, [...ticks, [p1 > .2, 'rise', { gain: .25 }], [arc > .95, 'shimmer', { gain: .4 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .12 + .06 * p0); ctx.audio.param('hum', .06 + .2 * arc); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
