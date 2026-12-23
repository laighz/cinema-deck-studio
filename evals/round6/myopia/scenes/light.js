// The same child's desk and the yard behind its door. 1 unit = 10 cm.
// Beat 1: the room as the eye sees it. Beat 2: the camera's exposure is set for the yard, and the room keeps only its real
// share of light (179 lux against 9,300): it goes dark. Beat 3: out through the door to the ball.
// options: ratio (share of the yard's light that the room has)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, share = o.ratio || .019;
  const S = kit.stage({ fov: 40, near: .3, far: 1200, fog: .00025, sun: [38, 46], window: false,
    palette: { base: 'studio', key: '#fff2da', keyI: 3.4, fill: '#bcd6f4', fillI: 1.5, bounce: 1.2, sky: ['#2668c4', '#6aa6e4', '#c4def2'], ground: '#7c8a4c', ink: '#ffffff', muted: '#f3efe6', post: { tone: 'aces', exposure: .9, contrast: 1.16, vignette: .2, bloom: .25, threshold: 1.2 } } });
  kit.sky(S, { cirrus: .4 });
  kit.shadows(S, { center: [6, 4, -14], radius: 40, size: 2048, sun: .03 });
  kit.ao(S, { radius: .9 });
  const uIn = { value: 1 };
  const mesh = (geo, mat, at, rx = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); m.rotation.set(rx, ry, 0); S.world.add(m); return m; };
  // interior surfaces: their own material, so that their light can be set to its true share
  const inside = (tint, grain) => kit.shader(S, `uniform float uIn; uniform vec3 uTint; uniform float uGrain;
    void main(){ float n=fbm(wp.xz*uGrain+wp.y*uGrain*.7); vec3 base=uTint*(.88+.24*n)*uIn; occl=1.; o=vec4(fogged(surf(base,.8,0.,normalize(wn),wp,0.),wp),1.); }`,
    { uIn, uTint: { value: new THREE.Color(tint).convertSRGBToLinear() }, uGrain: { value: grain } });
  const wallM = inside('#d9c3a0', .25), floorM = inside('#9c6a42', .5), trimM = inside('#efe7d8', 1);
  // the wall with the open door (opening x 2..14, height 21) stands at z = -8
  const block = (w, h, d, at, m) => mesh(new THREE.BoxGeometry(w, h, d), m, at);   // kit-made: walls and door frame are the room itself
  block(36, 36, .8, [-16.4, 18, -8], wallM); block(30, 36, .8, [29.4, 18, -8], wallM); block(12.8, 15, .8, [8, 28.5, -8], wallM);
  block(.5, 21, 1.2, [1.9, 10.5, -8], trimM); block(.5, 21, 1.2, [14.1, 10.5, -8], trimM); block(12.7, .5, 1.2, [8, 21.2, -8], trimM);
  const floor = mesh(new THREE.PlaneGeometry(90, 40), floorM, [6, .02, 12], -Math.PI / 2); floor.userData.noCast = true;
  // the yard
  const lawn = mesh(new THREE.PlaneGeometry(500, 400), kit.surface(S, 'meadow', { size: 18, tint: '#4f7a2a', mix: .5, lift: .8 }), [0, -.02, -208], -Math.PI / 2); lawn.userData.noCast = true;
  kit.models(S, 'tree', [[-6, 0, -175, .4, 1.1], [14, 0, -130, 2.2, 1.4], [36, 0, -90, 1.1, 1], [64, 0, -140, 4, 1.3], [-70, 0, -200, 3, 1.2], [28, 0, -170, 5, 1.2]], { height: 40, vary: .1 });
  const tufts = []; for (let i = 0; i < 90; i++) tufts.push([((i * 7.31) % 34) - 9, 0, -11 - ((i * 3.77) % 30), i, .8 + ((i * .37) % .6)]);
  kit.models(S, 'grass', tufts, { height: 1.1, vary: .2 });
  const ball = kit.model(S, 'football', { height: 2.4, at: [9.4, 0, -20], rotY: .4, part: '_inflated' });
  // the desk with its tablet
  const desk = kit.model(S, 'schooldesk', { height: 7.4, at: [-3.2, 0, -1.5], rotY: .5 });
  const chair = kit.model(S, 'schoolchair', { height: 8, at: [-6, 0, 3.2], rotY: 2.7 });
  const tab = kit.model(S, 'tablet', { height: .14, at: [-3, 7.45, -1], rotY: .7 });
  const lit = kit.print(S, { size: [2.5, 1.55], px: 500, at: [-3, 7.62, -1], grain: 0 }, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#bfe3ff'); gr.addColorStop(1, '#5a8fe0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) g.fillRect(50, 60 + i * 100, 260 - i * 30, 30); });
  lit.mesh.rotation.set(-Math.PI / 2, 0, .7);
  let now = 0;
  const roomBox = new THREE.Box3(new THREE.Vector3(-7, 0, -5), new THREE.Vector3(1, 9, 4)), doorBox = new THREE.Box3(new THREE.Vector3(2, 0, -9), new THREE.Vector3(14, 21, -8)), b = new THREE.Box3();
  kit.hero(S, () => now === 0 ? roomBox : now === 1 ? doorBox : b.setFromObject(ball));
  const rig = kit.shots(S, [
    { pos: [-4, 14, 20], look: [-3, 9.5, -4], fov: 42 },
    { pos: [-1, 12, 34], look: [-1, 12, -8], fov: 40, ease: 'glide', start: .1, hold: .3 },
    { pos: [6.6, 3.4, -11.5], look: [7, 5, -40], fov: 52, ease: 'glide', start: .05, hold: .15, via: [[8, 11, -2]] },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      now = s.beat; const p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0;
      const k = s.beat < 1 ? 0 : s.beat === 1 ? smooth(clamp((p1 - .15) / .45)) : 1, back = s.beat >= 2 ? 0 : 1;
      const f = lerp(1, share, k * back);
      uIn.value = f; desk.set?.({ lift: f }); chair.set?.({ lift: f }); tab.set?.({ lift: f });
      rig.pose(s); captions.update(s);
      cues.update(s, [[s.beat === 1 && p1 > .2, 'whoosh', { gain: .5, pitch: .7 }], [s.beat === 2 && p2 > .7, 'thud', { gain: .5, pitch: 1.5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
