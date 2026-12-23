// Two washing lines of word cards on a wall in morning sun. 1 unit = 10 cm.
// Upper line: the words that came back after a day awake. Lower line: after a night of sleep. One card is one recalled word
// (options.awake and options.slept, rounded from the ledger), so the two lines differ in length by exactly what was measured.
// Beat 1 the first words are pegged up. Beat 2 the upper line fills. Beat 3 the lower line fills and runs further. Beat 4 the sun
// swings onto the longer line. The alarm clock stands on the shelf.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth } = kit, o = spec.options || {};
  const S = kit.stage({ fov: 30, near: .2, far: 200, fog: .0005, sun: [-48, 30], window: false, probe: { box: [[-30, -4, -3], [30, 22, 40]] },
    palette: { base: 'hall', key: '#ffdcae', keyI: 2.6, fill: '#aebfdc', fillI: .85, bounce: 1, post: { exposure: 1.02 } },
    pattern: { kind: 'window', at: [-24, 0, 0], facing: [1, 0, 0], aim: [1, 3.2, -1], size: [10, 13], bars: [2, 3], bar: .4, repeat: [1, 30] } });
  kit.shadows(S, { center: [0, 4, 0], radius: 14, size: 4096, sun: .025 });
  kit.ao(S, { radius: .35 });
  kit.dust(S, { count: 220, area: [-10, 10, 0, 10, -1, 6] });
  kit.dof(S, { aperture: 1 });
  const plane = (w, h, material, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };   // kit-made: window frame, cord, peg and shelf board are architecture, not objects
  plane(100, 60, kit.surface(S, 'wall', { size: 20, tint: '#39586a', mix: .8 }), [0, 6, -1]);

  const awake = Math.round(o.awake ?? 15.7), slept = Math.round(o.slept ?? 21.9), W = .56, STEP = .64, X0 = -6.9, rows = [4.1, 1.55];
  const WORDS = 'river apple chair cloud stone bread window garden pencil mirror ladder candle button forest pillow ticket bridge violin blanket orange island rabbit basket planet'.split(' ');
  const wood = kit.material(S, { kind: 'wood', tint: '#b98a55' }), cord = kit.material(S, { kind: 'fabric', tint: '#e8e0cc' });
  const cards = rows.map((y, r) => {
    const line = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 15.2, 8), cord); line.rotation.z = Math.PI / 2; line.position.set(.2, y + .82, -.55); S.world.add(line);   // kit-made: window frame, cord, peg and shelf board are architecture, not objects
    return Array.from({ length: r ? slept : awake }, (_, i) => {
      const word = WORDS[(i * 5 + r * 11) % WORDS.length];
      const c = kit.print(S, { size: [W, 1.6], px: 560, bend: .025, grain: 5 }, (g, w, h, font) => { g.fillStyle = '#1b1a17'; g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('textMed', w * .5); g.fillText(word, 0, 0, h * .86); g.restore(); });
      const g = new THREE.Group(); g.add(c.mesh); const peg = new THREE.Mesh(new THREE.BoxGeometry(.11, .34, .14), wood); peg.position.set(0, .82, .06); g.add(peg);   // kit-made: window frame, cord, peg and shelf board are architecture, not objects
      g.position.set(X0 + i * STEP, y, -.5); S.world.add(g); return g;
    });
  });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.7, .2, 1.3), kit.material(S, { kind: 'wood', tint: '#8a6238' })); shelf.position.set(7.7, 1.24, -.3); S.world.add(shelf);   // kit-made: window frame, cord, peg and shelf board are architecture, not objects
  const H = 1.7, clock = kit.model(S, 'clock', { height: H, at: [7.7, 1.35, -.15], rotY: -.3, split: true, hide: /glass/i });
  [['^houd', 158.6, 195], ['^minute', 299.3, 180], ['^second', 23.6, 0]].forEach(([re, rest, want]) => { const mesh = clock.part(re), g = new THREE.Group(); g.position.set(0, .378, .0911); mesh.position.set(0, -.378, -.0911); g.add(mesh); clock.add(g); g.rotation.z = -(want - rest) * Math.PI / 180; });
  const box = new THREE.Box3(new THREE.Vector3(X0 - .3, .9, -.6), new THREE.Vector3(X0 + (slept - 1) * STEP + .3, 4.6, -.4));
  kit.hero(S, () => box);
  const rig = kit.shots(S, [
    { pos: [-2.9, 4.4, 13.4], look: [-2.5, 4.2, -.5], aperture: .25 },
    { pos: [-.4, 3.8, 18.6], look: [-.3, 4.3, -.5], ease: 'glide', aperture: .15 },
    { pos: [-.1, 3.5, 18.4], look: [0, 4.2, -.5], ease: 'glide', aperture: .15 },
    { pos: [2.4, 2.9, 15.6], look: [.9, 3.6, -.5], ease: 'glide', aperture: .25 }]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      const p = i => s.p[i] ?? 0;
      cards.forEach((list, r) => list.forEach((g, i) => {
        // beat 1 hangs the first six of the upper line, beat 2 the rest of it, beat 3 the lower line
        const t = r ? p(2) * 1.25 - .1 - i / list.length * .85 : i < 6 ? p(0) * 1.6 - .25 - i * .09 : p(1) * 1.3 - .1 - (i - 6) / 12;
        const k = smooth(clamp(t / .12)); g.visible = t > 0; g.scale.setScalar(.6 + .4 * k); g.position.y = rows[r] + (1 - k) * .5;
        const more = r && i >= awake ? smooth(clamp((p(3) - .15 - (i - awake) * .07) / .3)) : 0; g.position.y -= more * .55; g.position.z = -.5 + more * .7;
        g.rotation.z = Math.sin(s.t * 1.1 + i * 1.7 + r) * .018 + (1 - k) * .3 * (i % 2 ? 1 : -1);
      }));
      rig.pose(s); captions.update(s);
      cues.update(s, [[p(0) > .2, 'paper', { gain: .5 }], [p(1) > .2, 'paper', { gain: .6, pitch: 1.1 }], [p(2) > .2, 'paper', { gain: .6, pitch: 1.2 }], [p(2) > .9, 'chime', { gain: .45 }], [p(3) > .3, 'shimmer', { gain: .3 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
