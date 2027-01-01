// Test scene for kit.godrays: beats 1 and 2 the sun stands free, 3 and 4 behind posts, 5 and 6 behind a cloud of the sky. Odd beats without the rays, even beats with them.
(ctx, spec) => {
  const { kit } = ctx, { THREE } = kit, S = kit.stage({ fov: 40, near: .2, far: 600, fog: .0004, sun: [180, 9], palette: 'gold' }), D = Math.PI / 180;
  kit.sky(S, { cirrus: 0, puffs: 0, banks: [[-20, 6, 13, 5]] });
  const box = (size, tint, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), kit.material(S, 'matte', { tint })); m.position.set(...at); S.world.add(m); return m; };
  box([900, 1, 900], '#5d6b58', [0, -.5, -200]); box([500, 30, 10], '#3f4d66', [0, 4, -420]);
  const posts = Array.from({ length: 9 }, (_, i) => box([1.4 + .5 * (i & 1), 26, 1.4], '#39333a', [(i - 4) * 3.1, 13, -70])), G = kit.godrays(S);
  return {
    update(s) { const k = Math.max(0, s.p.filter(p => p > 0).length - 1), on = k & 1, az = (k > 3 ? 200 : 180) * D, el = (k > 3 ? 8 : 9) * D; for (const m of posts) m.visible = k === 2 || k === 3;
      G.amount = on ? .7 : 0; G.shade = on ? .3 : 0; S.shared.sunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      S.camera.position.set(0, 3, 0); S.camera.lookAt(k > 3 ? -36 : 0, 9, -100); S.camera.updateMatrixWorld(); },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
