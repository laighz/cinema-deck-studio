// How far the water fell, stood up beside a farm house. 1 unit = 1 m. Columns of water are exactly as tall as the average
// drop: beat 1 the whole High Plains, beat 2 the Texas part, beat 3 ten posts across the meadow, the share in orange
// sinks. options: avg (ft), tx (ft), share (0..1)
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, FT = .3048, avg = (o.avg ?? 16.5) * FT, tx = (o.tx ?? 44.1) * FT, share = o.share ?? .3;
  const S = kit.stage({ fov: 36, near: .2, far: 2600, fog: .0005, fogFall: .012, haze: 'sky', sun: [-52, 30],
    palette: { base: 'gold', key: '#ffe6c4', keyI: 4, fill: '#8fb0dc', fillI: .85, bounce: .8, fog: '#c4d0dc', post: { exposure: 1.25, contrast: 1.18, vignette: .2, saturation: 1.08 } } });
  kit.outside(S, { kind: 'tree', grass: 8, room: 34, seed: 9 });
  kit.model(S, 'house', { height: 7, at: [3.5, 0, -3], rotY: -.55 });
  const pump = kit.model(S, 'pump', { height: 1.6, at: [-1.2, 0, 6], rotY: .5 });
  kit.shadows(S, { center: [2, 0, 0], radius: 28, size: 4096, sun: .025 });

  // water you can see through at the rim: ripples travel down it, a brighter skin at the edge, a mark every foot
  const column = (h, r, color) => {
    const m = kit.shader(S, `uniform float uH,uT; uniform vec3 uC;
      void main(){ vec3 n=normalize(wn); vec3 v=normalize(camPos-wp); float rim=pow(1.-abs(dot(n,v)),2.);
        float ft=fract(wp.y/.3048); float mark=smoothstep(.09,.0,min(ft,1.-ft)); float ten=smoothstep(.022,.0,abs(fract(wp.y/1.524+.5)-.5));
        float w=fbm(vec2(atan(n.z,n.x)*3.,wp.y*1.3+uTime*.5));
        vec3 base=uC*(.75+.6*w); base=mix(base,vec3(.82,.93,.98),max(rim*.8,max(mark*.25,ten*.8)));
        o=vec4(fogged(surf(base,.18,0.,n,wp,.12),wp),1.); }`.replace(/uTime/g, 'uT'), { uH: { value: h }, uC: { value: new THREE.Color(color) }, uT: { value: 0 } });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 64, 1), m); S.world.add(mesh);   // kit-made: a body of water
    mesh.userData.set = (x, z, height) => { mesh.visible = height > .01; mesh.scale.y = Math.max(.001, height); mesh.position.set(x, height / 2, z); m.uniforms.uT.value = S.shared.seconds.value; };
    return mesh;
  };
  const a = column(avg, .75, '#1678b0'), b = column(tx, .95, '#0e5f98');
  const posts = Array.from({ length: 10 }, (_, i) => ({ x: -17 + i * 3.6, z: 17 - (i % 2) * 1.2, red: i % 3 === 1 && i < 9 }));
  const redCount = Math.round(share * 10);   // three of ten
  posts.forEach((q, i) => { q.red = i === 1 || i === 4 || i === 7 ? redCount >= 1 : false; q.mesh = column(3.4, .45, q.red ? '#e2641a' : '#2a86b8'); });

  const la = kit.label(S, 'High Plains average', { tint: '#10222e', size: 36 }), lb = kit.label(S, 'Texas average', { tint: '#10222e', size: 36 });
  const rig = kit.shots(S, [
    { pos: [-5, 2.2, 24], look: [-4.6, 6.6, 0], fov: 36 },
    { pos: [-13, .9, 19], look: [-7.5, 9.2, 0], fov: 55, ease: 'glide' },
    { pos: [-2, 30, 45], look: [-3.5, 3.5, 8], fov: 34, ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats, { ink: 'dark' }), cues = kit.cues();
  let now = 0; const boxA = new THREE.Box3(), boxP = new THREE.Box3(new THREE.Vector3(-17.5, 0, 15), new THREE.Vector3(16, 3.4, 17.5));
  kit.hero(S, () => now === 0 ? boxA.set(new THREE.Vector3(-2.2, 0, -1), new THREE.Vector3(-.7, avg, 1)) : now === 1 ? boxA.set(new THREE.Vector3(-6.2, 0, -1), new THREE.Vector3(-4.2, tx, 1)) : boxP);
  return {
    enter() { cues.reset(); },
    update(s) {
      now = s.beat; const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; rig.pose(s);
      const gone = s.beat >= 2 ? 1 - kit.smooth(kit.clamp(p2 / .3)) : 1; a.userData.set(-1.5, 0, avg * kit.smooth(kit.clamp((p0 - .1) / .6)) * gone);
      b.userData.set(-5.2, 0, s.beat >= 1 ? tx * kit.smooth(kit.clamp((p1 - .15) / .6)) * gone : 0);
      posts.forEach((q, i) => { const up = s.beat >= 2 ? kit.smooth(kit.clamp((p2 - .05 - i * .02) / .25)) : 0, sink = q.red ? kit.smooth(kit.clamp((p2 - .5) / .4)) : 0;
        q.mesh.userData.set(q.x, q.z, up * (3.4 - 2.2 * sink)); });
      la.place([s.beat === 1 ? .9 : -1.5, avg + .7, 0], s.beat === 0 && p0 > .7 ? 1 : s.beat === 1 && p1 > .6 ? 1 : 0);
      lb.place([-5.2, tx + .8, 0], s.beat === 1 && p1 > .75 ? 1 : 0);
      captions.update(s);
      cues.update(s, [[p0 > .15, 'pour', { gain: .6 }], [s.beat >= 1 && p1 > .2, 'pour', { gain: .8, pitch: .7 }], [s.beat >= 2 && p2 > .55, 'drawer', { gain: .5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
