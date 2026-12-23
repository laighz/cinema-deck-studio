// The school hall: stacked chairs as odds. One chair for a later start, about three for a start one year earlier,
// about eight for two years earlier (odds ratio 2.86 per year, applied twice). Count them. 1 unit = 10 cm.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit;
  const S = kit.stage({ fov: 36, near: .5, far: 400, fog: .0005, sun: [-52, 36], window: false,
    palette: { base: 'hall', key: '#ffe6bd', keyI: 3.3, fill: '#bdd0ea', fillI: 1.5, bounce: 1.3, ground: '#9a7c58', ink: '#1d1a16', muted: '#3f362c', post: { exposure: 1.06, contrast: 1.14, vignette: .22 } },
    pattern: { kind: 'window', at: [-46, 0, 0], facing: [1, 0, 0], aim: [6, 10, -4], size: [26, 30], bars: [3, 4], bar: .7, repeat: [3, 32] } });
  kit.shadows(S, { center: [6, 10, -2], radius: 30, size: 2048, sun: .04 });
  kit.ao(S, { radius: 1 });
  const plane = (w, h, mat, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };
  plane(200, 120, kit.surface(S, 'floor', { size: 16, rough: .36, coat: .25 }), [0, 0, 0], -Math.PI / 2);
  plane(200, 90, kit.surface(S, 'wall', { size: 34, tint: '#9fbfb6', mix: .85 }), [0, 44, -16]);
  const STEP = 2.6, X = [-1, 9, 19], N = [1, 3, 8];
  const stacks = N.map((n, k) => Array.from({ length: n }, (_, i) => { const c = kit.model(S, 'schoolchair', { height: 8, at: [X[k], i * STEP, 0], rotY: -.55 }); return c; }));
  const names = ['starts later', 'one year earlier', 'two years earlier'];
  const cards = names.map((t, k) => { const c = kit.print(S, { size: [8.6, 2], px: 900, at: [X[k], 1.1, 6.6], grain: 4 }, (g, w, h, font) => {
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1a16'; g.textAlign = 'center'; g.font = font('displayBold', 100); g.fillText(t, w / 2, h * .66, w - 50); }); c.mesh.rotation.x = -.35; return c; });
  const ball = kit.model(S, 'football', { height: 2.2, at: [-9, 0, 2], rotY: 2.1, part: '_inflated' });
  // the eye chart of the school hall: the letter from the scene before
  kit.print(S, { size: [7, 9], px: 700, at: [8, 15, -15.7], grain: 4 }, (g, w, h, font) => {
    g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#151412'; g.textAlign = 'center';
    g.font = font('displayBold', 330); g.fillText('E', w / 2, 350); g.font = font('displayBold', 150); g.fillText('F  P', w / 2, 540); g.font = font('displayBold', 90); g.fillText('T  O  Z', w / 2, 690); g.font = font('displayBold', 56); g.fillText('L  P  E  D', w / 2, 800);
  });
  const box = new THREE.Box3(); let now = 0;
  const all = [new THREE.Box3(new THREE.Vector3(X[0] - 3, 0, -2), new THREE.Vector3(X[0] + 3, 8, 3)), new THREE.Box3(new THREE.Vector3(X[0] - 3, 0, -2), new THREE.Vector3(X[1] + 3, 13.2, 3)), new THREE.Box3(new THREE.Vector3(X[0] - 3, 0, -2), new THREE.Vector3(X[2] + 3, 26, 3))];
  kit.hero(S, () => now === 0 ? all[0] : now === 1 ? all[1] : now === 2 ? all[2] : new THREE.Box3(new THREE.Vector3(X[2] - 3, 0, -2), new THREE.Vector3(X[2] + 3, 26, 3)));
  const rig = kit.shots(S, [
    { pos: [-6.6, 8.4, 30], look: [-6.4, 7, 0], fov: 34 },
    { pos: [-2, 11, 39], look: [-2.6, 9.5, 0], fov: 34, ease: 'glide' },
    { pos: [3, 15, 62], look: [-4, 13.5, 0], fov: 34, ease: 'glide' },
    { pos: [13, 2.4, 25], look: [11, 14, 0], fov: 50, ease: 'glide' },
  ]);
  const captions = kit.captions(S, spec.beats, { ink: 'dark' }), cues = kit.cues();
  const drop = (c, k, i, p) => { const fall = clamp(p), y = i * STEP + (1 - fall * fall) * 16; c.visible = p > 0; c.position.y = y; };
  return {
    enter() { cues.reset(); },
    update(s) {
      now = s.beat; const p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0;
      stacks[1].forEach((c, i) => drop(c, 1, i, s.beat >= 1 ? (p1 * (spec.beats[1].seconds ?? 5) - .4 - i * .55) / .5 : 0));
      stacks[2].forEach((c, i) => drop(c, 2, i, s.beat >= 2 ? (p2 * (spec.beats[2].seconds ?? 6) - .4 - i * .45) / .45 : 0));
      cards[1].mesh.visible = s.beat >= 1; cards[2].mesh.visible = s.beat >= 2;
      rig.pose(s); captions.update(s);
      cues.update(s, [...[0, 1, 2].map(i => [s.beat === 1 && p1 * (spec.beats[1].seconds ?? 5) > .9 + i * .55, 'thud', { gain: .5, pitch: 1.3 - i * .05 }]), ...[0, 2, 4, 6].map(i => [s.beat === 2 && p2 * (spec.beats[2].seconds ?? 6) > .85 + i * .45, 'thud', { gain: .6, pitch: 1.2 - i * .04 }])]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
