// A classroom seen from a pupil's seat in the fourth row. 1 unit = 10 cm.
// part 'open': beat 1 the homework on the board is a blur; beat 2 the same board is sharp and we lean towards it.
// part 'home': the same room in the afternoon: the ball on the desk, the glasses, and at the end the board again.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, home = o.part === 'home';
  const S = kit.stage({ fov: 34, near: .3, far: 300, fog: .0004, sun: home ? [-70, 22] : [-58, 34], window: false,
    palette: { base: 'hall', key: home ? '#ffd49a' : '#fff0d6', keyI: home ? 3.6 : 3.2, fill: '#c3d4ea', fillI: 1.5, bounce: 1.3, ground: '#9a8062', ink: '#1d1a16', muted: '#4a4138', post: { exposure: home ? 1.02 : 1.08, contrast: 1.12, vignette: .2 } },
    pattern: { kind: 'window', at: [-42, 0, 0], facing: [1, 0, 0], aim: home ? [3, 6, -2] : [6, 8, -34], size: [18, 20], bars: [3, 3], bar: .5, repeat: [4, 22] } });
  kit.shadows(S, { center: [2, 5, -14], radius: 34, size: 2048, sun: .04 });
  kit.ao(S, { radius: .9 });
  const plane = (w, h, mat, at, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...at); m.rotation.set(rx, ry, 0); m.userData.noCast = true; S.world.add(m); return m; };
  plane(120, 90, kit.surface(S, 'floor', { size: 14, rough: .5 }), [0, 0, -5], -Math.PI / 2);
  plane(120, 50, kit.surface(S, 'wall', { size: 30, tint: '#e7dcc4', mix: .85 }), [0, 24, -40]);
  // wooden frame and ledge of the board
  const wood = kit.material(S, { kind: 'wood', tint: '#9a6b40' });
  const bar = (w, h, d, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(...at); S.world.add(m); };   // kit-made: the wooden frame and ledge of the board are part of the wall
  const BX = 5, BY = 15.5, BW = 30, BH = 12;
  bar(BW + 1.4, .7, .5, [BX, BY + BH / 2 + .35, -39.6]); bar(BW + 1.4, .9, 1.4, [BX, BY - BH / 2 - .45, -39.3]); bar(.7, BH, .5, [BX - BW / 2 - .35, BY, -39.6]); bar(.7, BH, .5, [BX + BW / 2 + .35, BY, -39.6]);
  // the board: chalk on green. What a short-sighted eye loses is drawn as a blur of the chalk itself
  let blur = home ? 0 : 1;
  const board = kit.print(S, { size: [BW, BH], px: 1600, at: [BX, BY, -39.7], grain: 2 }, (g, w, h, font) => {
    g.filter = 'none'; g.fillStyle = '#1f4436'; g.fillRect(0, 0, w, h);
    g.filter = blur > .01 ? 'blur(' + (blur * 26).toFixed(1) + 'px)' : 'none';
    g.fillStyle = '#f2f1e8'; g.textAlign = 'left';
    g.font = font('displayBold', 150); g.fillText('Homework', 100, 210);
    g.fillRect(100, 250, 620, 8);
    g.font = font('textMed', 104); g.fillText('Read chapter five.', 100, 420); g.fillText('Test on Friday!', 100, 570);
    g.filter = 'none';
  });
  board.mesh.userData.noCast = true;
  // rows of desks and chairs towards the board
  const desks = [], chairs = [];
  for (let r = 0; r < 3; r++) for (const x of [-14, -3, 8, 19]) { desks.push([x, 0, -28 + r * 9.5, Math.PI]); chairs.push([x, 0, -23.6 + r * 9.5, Math.PI]); }
  kit.models(S, 'schooldesk', desks, { height: 7.4 }); kit.models(S, 'schoolchair', chairs, { height: 8 });
  // our own desk, the glasses and the ball
  const mine = kit.model(S, 'schooldesk', { height: 7.4, at: [3, 0, 4], rotY: Math.PI });
  const ball = kit.model(S, 'football', { height: 2.2, at: home ? [4.6, 7.45, 3.6] : [9.2, 0, 1.5], rotY: .7, part: '_inflated' });
  const specs = kit.model(S, 'glasses', { height: .75, at: [1.6, 7.45, 4.4], rotY: home ? .15 : -.5, hide: /lambert3/ });
  const scale0 = specs.scale.x;
  const sheet = kit.print(S, { size: [2.6, 1.9], px: 700, at: [3.3, 7.47, 4.6], grain: 4 }, (g, w, h, font) => {
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9fb4c8'; g.lineWidth = 3; for (let y = 70; y < h; y += 52) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); } });
  sheet.mesh.rotation.set(-Math.PI / 2, 0, .12);
  const boardBox = new THREE.Box3(new THREE.Vector3(BX - BW / 2, BY - BH / 2, -40), new THREE.Vector3(BX + BW / 2, BY + BH / 2, -39));
  const tmp = new THREE.Box3(); let now = 0;
  kit.hero(S, () => !home ? boardBox : now < 2 ? tmp.setFromObject(specs) : boardBox);
  const rig = kit.shots(S, home ? [
    { pos: [.2, 15, 10.5], look: [.2, 7.9, 3.4], fov: 27 },
    { pos: [-2, 11.6, 17], look: [-3.2, 13.1, 0], fov: 34, ease: 'glide', aperture: .9 },
    { pos: [1, 14, -6], look: [1.6, 16.4, -39], fov: 46, ease: 'glide' },
  ] : [
    { pos: [1, 12.6, 16], look: [-2, 13.8, -20], fov: 46 },
    { pos: [2, 13, -2], look: [-1.6, 16, -39], fov: 46, ease: 'glide', start: .05, hold: .15 },
  ]);
  const captions = kit.captions(S, spec.beats, { ink: 'dark' }), cues = kit.cues();
  let last = -1;
  return {
    portal: kit.portal(S, board.mesh),
    enter() { cues.reset(); },
    update(s) {
      now = s.beat; const p1 = s.p[1] ?? 0;
      const b = home ? 0 : 1 - smooth(clamp((p1 - .25) / .45)), q = Math.round(b * 24) / 24;
      if (q !== last) { blur = q; board.redraw(); last = q; }
      if (home) {   // beat 2: the glasses are picked up and turned to face us
        const up = s.beat < 1 ? 0 : s.beat === 1 ? smooth(clamp((p1 - .2) / .55)) : 1;
        specs.position.set(lerp(1.6, -.9, up), lerp(7.45, 10.2, up), lerp(4.4, 9, up)); specs.rotation.set(0, lerp(.15, -.1, up), 0); specs.scale.setScalar(scale0 * lerp(1, 1.7, up)); }
      rig.pose(s); captions.update(s);
      cues.update(s, home ? [[s.beat === 1 && p1 > .3, 'clink', { gain: .5 }]] : [[p1 > .6, 'tick', { gain: .6 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
