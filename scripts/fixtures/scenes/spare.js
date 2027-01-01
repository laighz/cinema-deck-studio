// Test scene for copies nobody can see: a ring of crowns and posts all round the lens, a floor that mirrors, shadows, boats that move in every frame, a set that grows. The lens walks, turns and zooms.
(ctx, spec) => {
  const { kit } = ctx, { THREE } = kit, L = kit.living, S = kit.stage({ fov: 40, near: .1, far: 900, fog: .001, sun: [35, 28], palette: 'gold' }); kit.sky(S, { real: true });
  const wild = k => { const v = Math.sin(k * 12.9898) * 43758.5453; return v - Math.floor(v); }, spot = (i, a, b) => { const t = wild(i) * 6.283, r = a + (b - a) * wild(i + .5); return [Math.sin(t) * r, 0, Math.cos(t) * r]; };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), kit.surface(S, 'floor', { size: 9, rough: .34, mirror: true })); floor.rotation.x = -Math.PI / 2; S.world.add(floor); kit.mirror(S, { level: 0 }); kit.shadows(S, { center: [0, 0, 0], radius: 18, size: 1024 });
  // heavy: the same crown with more triangles of no size. Its steps are the plain crown with fewer of them, so a wood that changes its bodies has to give the same picture to the last pixel: same places, same colours, no copy lost, none drawn twice
  const crown = L.lump(3, 5), heavy = more => { const g = crown.index ? crown.toNonIndexed() : crown, q = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) { const z = a.itemSize, d = new Float32Array(a.array.length + more * 3 * z); d.set(a.array); for (let i = 0; i < more * 3; i++) d.set(a.array.subarray(0, z), a.array.length + i * z); q.setAttribute(n, new THREE.BufferAttribute(d, z)); } return q; };
  const set = (n, a, b, h, body = crown) => L.copies(S, body, Array.from({ length: n }, (_, i) => [...spot(i + a, a, b), wild(i) * 6, h, h * (.8 + .4 * wild(i + 2)), h, '#4c6a34', '#5d4630']), { leafy: 1 });
  set(160, 14, 60, 5); L.steps(S, set(260, 60, 240, 11, heavy(2400)), [[170, heavy(1200)], [120, crown]]); L.bars(S, Array.from({ length: 120 }, (_, i) => { const [x, , z] = spot(i + 900, 8, 80); return [[x, 0, z], [x, 2 + 3 * wild(i), z], .25]; }), '#8d8f92', {});
  const boats = L.copies(S, new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), Array.from({ length: 300 }, (_, i) => [0, 0, 0, 0, 1, 1, 1, ['#b8402f', '#e2dccb', '#2f6b8d'][i % 3]]), {}), grow = set(200, 20, 50, 3), M = new THREE.Matrix4();
  const captions = kit.captions(S, spec.beats);
  return {
    update(s) { const t = s.t, a = t * .5; S.camera.position.set(Math.sin(t * .4) * 6, 1.7 + t * .5, Math.cos(t * .3) * 6); S.camera.fov = 40 + 14 * Math.sin(t * .9); S.camera.lookAt(S.camera.position.x + Math.sin(a) * 10, 1.5, S.camera.position.z + Math.cos(a) * 10); S.camera.updateProjectionMatrix();
      for (let i = 0; i < 300; i++) { const r = 12 + 190 * wild(i), w = i * .7 + t * .3; boats.setMatrixAt(i, M.makeRotationY(w).setPosition(Math.sin(w) * r, .5, Math.cos(w) * r)); } boats.instanceMatrix.needsUpdate = true; grow.count = Math.min(200, 20 + Math.floor(t * 40)); captions.update(s); },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
