// The light board: the same white, grey and coloured things in every palette, so the light can be judged before a scene is built.
// Built and measured by lightboard.mjs. Not a template for talks.
(ctx, spec) => {
  const { kit } = ctx, { THREE } = kit, V3 = THREE.Vector3, o = spec.options || {};
  const S = kit.stage({ palette: o.palette || 'hall', fov: 28, far: 400, fog: 0, sun: [-52, 34], pattern: o.pattern });
  const add = (g, m, x, y, z, ry = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry; S.world.add(q); return q; }, mat = (kind, tint, more) => kit.material(S, { kind, tint, ...more });
  const floor = add(new THREE.PlaneGeometry(80, 80), mat('matte', S.pal.ground), 0, 0, 0); floor.rotation.x = -Math.PI / 2; floor.userData.noCast = true;
  const wall = add(new THREE.PlaneGeometry(80, 24), mat('plaster', '#9a948a'), 0, 12, -7); wall.userData.noCast = true;
  const ball = new THREE.SphereGeometry(1, 48, 32), white = '#f2f2f0';   // kit-made: test shapes with known normals
  const w = add(ball, mat('matte', white), -3.4, 1, 0); add(ball, mat('matte', '#7a7a78'), -1.1, 1, .2); add(ball, mat('ceramic', '#b5301c'), 1.2, 1, 0);
  const box = add(kit.roundedBox(1.7, 1.7, 1.7, .08), mat('matte', white), 3.7, .85, -.2, .5); add(kit.roundedBox(1.4, 2.6, .5, .05), mat('wood', '#8a5a34'), 6.1, 1.3, -1.4, -.4);
  const sheet = kit.print(S, { size: [1.5, 2.1], at: [-5.9, 1.5, .2], rotY: 2.3, tint: '#f6f1e6', bend: .1 }, (g, W, H, font) => { g.font = font('monoMed', 150); g.fillText('thin', 90, 300); g.fillRect(90, 380, W - 180, 14); });
  kit.shadows(S, { center: [0, 1, 0], radius: 11, size: 2048 }); kit.ao(S, { radius: 1 }); kit.hero(S, w);
  const rig = kit.shots(S, [{ pos: [0, 3.1, 17], look: [0, 1.35, 0], fov: 28 }]);
  const spot = (x, y, z) => { const p = new V3(x, y, z).project(S.camera); return [p.x * .5 + .5, .5 - p.y * .5]; };
  return {
    update(s) { rig.pose(s); kit.tick(S, s, 1); S.camera.updateMatrixWorld(); const k = S.shared.keyDir.value, at = (c, n, r) => spot(c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r);
      globalThis.__lightboard = { palette: o.palette, cool: S.shared.coolMax.value, lit: at([-3.4, 1, 0], [k.x * .8 - .1, k.y, k.z * .6 + .5].map((v, i, a) => v / Math.hypot(...a)), 1), shade: at([-3.4, 1, 0], [.78, .05, .62], 1), under: at([-3.4, 1, 0], [.55, -.55, .62], 1), cast: spot(2.681, .6, -.271) }; },
    render(target, state) { kit.finish(S, target, state); } };
}
