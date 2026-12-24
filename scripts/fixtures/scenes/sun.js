// Test scene for a sun that moves under a real sky: beat 1 it stands on the right, beat 2 on the left, beat 3 three degrees below the horizon.
(ctx, spec) => {
  const { kit } = ctx, { THREE } = kit, S = kit.stage({ fov: 40, near: .1, far: 2000, fog: 0, sun: [90, 25], palette: 'gold' });
  kit.sky(S, { real: true }); kit.shadows(S, { center: [0, 0, 0], radius: 12 });
  const put = (g, tint, y, rx = 0) => { const m = new THREE.Mesh(g, kit.material(S, 'matte', { tint })); m.position.y = y; m.rotation.x = rx; S.world.add(m); return m; };
  put(new THREE.PlaneGeometry(200, 200), '#b8b8b8', 0, -Math.PI / 2); put(new THREE.BoxGeometry(1, 4, 6), '#b8b8b8', 2);
  const rig = kit.shots(S, [{ pos: [0, 16, 9], look: [0, 0, 0], fov: 40 }]), captions = kit.captions(S, spec.beats), sun = S.shared.sunDir.value;
  return {
    update(s) { const i = Math.min(2, s.p.filter(p => p > 0).length - 1), az = (i ? -90 : 90) / 57.29578, el = (i === 2 ? -3 : 25) / 57.29578; sun.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); rig.pose(s); captions.update(s); },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
