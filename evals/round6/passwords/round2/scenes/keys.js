// The clubhouse key boards. 1 unit = 10 cm. part "open": board of clubhouse keys, then the board of logins with empty hooks.
// part "close": keys and names arrive on the login hooks, then the four decisions are written on a sheet.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, close = o.part === 'close';
  const S = kit.stage({ fov: 30, near: .3, far: 200, fog: .0004, sun: [-35, 40], window: false,
    palette: { base: 'hall', key: '#9fb4d8', keyI: .35, fill: '#6f86ad', fillI: .34, bounce: .5, ink: '#f4ead8', muted: '#cdbfa6', post: { exposure: 1.1, contrast: 1.12, vignette: .34 } } });
  const L = kit.lamps(S, [
    { at: [.6, 10.6, 6], to: [-.6, 3.2, 0], color: '#ffd29a', power: 2.0, reach: 10, angle: 48, size: .5 },
    { at: [14.5, 10.6, 4.2], to: [14, 3.0, 0], color: '#ffd29a', power: 2.6, reach: 8, angle: 40, size: .5 },
    { at: [31, 10.4, 6], to: [32, 4, 0], color: '#ffe0b8', power: 0, reach: 9, angle: 42, size: .6 },
  ], { air: .002 });
  kit.shadows(S, { center: [close ? 17 : 7, 4, 0], radius: 18, size: 4096, sun: .06 });
  kit.ao(S, { radius: .5 });
  kit.dust(S, { count: 240, area: [-8, 24, 1, 10, .4, 6] });
  kit.dof(S, { aperture: .25 });

  const add = (geo, mat, at, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); if (rot) m.rotation.set(...rot); S.world.add(m); return m; };
  const wall = kit.surface(S, 'floor', { size: 9, rough: .55, tint: '#6b4a33', mix: .45, turn: Math.PI / 2 });
  add(new THREE.PlaneGeometry(90, 40), wall, [7, 8, -.45]);
  const felt = kit.material(S, { kind: 'fabric', tint: '#17372c' }), rail = kit.material(S, { kind: 'wood', tint: '#8c5a33' }), brass = kit.material(S, { kind: 'metal', tint: '#c9a460' });
  const BOARDS = [{ x: 0, title: 'CLUBHOUSE', tags: ['Front door', 'Bar store', 'Kit room', 'Floodlights'] }, { x: 14, title: 'LOGINS', tags: ['Email', 'Bank', 'Members', 'Website'] }];
  const WHO = ['Secretary', 'Treasurer', 'Chair', 'Coach'], HX = [-3.9, -1.3, 1.3, 3.9];
  const card = (w, h, at, draw, tint) => { const p = kit.print(S, { size: [w, h], px: 600, at, grain: 4, bend: .015, tint: tint || '#d6c6a0' }, draw); p.mesh.rotation.z = Math.sin(at[0] * 7.3 + at[1]) * .035; if (w < 4) add(new THREE.SphereGeometry(.09, 14, 10), brass, [at[0], at[1] + h * .4, at[2] + .08]); return p; };   // kit-made: the pin of a card
  const write = (lines, sizes, ink = '#1d1a16') => (g, w, h, font) => { g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, y, px, f], i) => { g.font = font(f || 'displayBold', px); g.fillText(t, w / 2, h * y, w - 30); }); };
  const pegs = [], tags = [], keys = [];
  BOARDS.forEach((B, b) => {
    add(new THREE.BoxGeometry(11.4, 5.9, .2), felt, [B.x, 4.4, -.3]);   // kit-made: the felt board
    for (const y of [1.35, 7.45]) add(new THREE.BoxGeometry(11.8, .22, .5), rail, [B.x, y, -.15]);   // kit-made: frame rails
    for (const x of [-5.8, 5.8]) add(new THREE.BoxGeometry(.22, 6.32, .5), rail, [B.x + x, 4.4, -.15]);   // kit-made: frame rails
    card(5.2, .9, [B.x, 6.65, -.1], write([[B.title, .53, 86]]), '#6f6857');
    B.tags.forEach((t, i) => {
      add(new THREE.CylinderGeometry(.07, .07, .7, 12), brass, [B.x + HX[i], 5.55, .05], [Math.PI / 2, 0, 0]);   // kit-made: the hook
      const k = kit.model(S, 'keyring', { height: 2.55, at: [B.x + HX[i] + .02, 3.08, .25], rotY: (i % 2 ? .25 : -.2) + (b ? .1 : 0), lift: 1.35 });
      keys.push(k);
      const open = !close && b === 1;
      card(2.3, 1.15, [B.x + HX[i], 2.2, -.08], write([[t, open ? .34 : (b === 1 && close ? .32 : .53), 104]].concat(open ? [['?', .74, 150, 'displayBold']] : []), []));
      if (b === 1 && close) { const n = card(2.2, .7, [B.x + HX[i], 1.9, -.03], write([[WHO[i], .55, 110, 'serifIt']], [], '#8a2f1d')); tags.push(n); }
    });
  });
  if (close) { add(new THREE.CylinderGeometry(.08, .08, .9, 12), brass, [26.95, 4.9, .1], [Math.PI / 2, 0, 0]); kit.model(S, 'keyring', { height: 3.1, at: [26.97, 1.9, .45], rotY: .62, lift: 1.35 }); }   // kit-made: the hook for the last key
  // a shelf with the match ball, in front of the board: something near, so the wall has depth
  add(new THREE.BoxGeometry(6, .3, 2.2), rail, [-7.6, 1.85, .9]);   // kit-made: the shelf
  kit.model(S, 'ball', { height: 2.1, at: [-6.5, 2.0, 1.2], rotY: .6, lift: 1.1 });
  // part close: the sheet with the four decisions, pinned right of the login board
  let sheet = null; const LINES = ['1  Email: own password + 2-step', '2  One login per person', '3  A password manager', '4  Leavers lose access that day'];
  let shown = -1;
  let written = 0; const paint = (g, w, h, font) => { const n = written; g.fillStyle = '#171511'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = font('display', 92); g.fillText('TONIGHT', 80, 140);
    g.fillStyle = '#b03a22'; g.fillRect(80, 196, w - 160, 8); g.fillStyle = '#171511';
    LINES.forEach((t, i) => { const k = clamp(n - i); if (k <= 0) return; g.save(); g.beginPath(); g.rect(0, 250 + i * 170, 80 + (w - 100) * k, 170); g.clip(); g.font = font('serifIt', 82); g.fillText(t, 80, 335 + i * 170, w - 140); g.restore(); }); };
  if (close) sheet = kit.print(S, { size: [8.4, 6], px: 1300, at: [32, 4.35, .05], grain: 8, bend: .012, tint: '#d9d3c6' }, paint);

  const box = new THREE.Box3(), B0 = new THREE.Box3(new THREE.Vector3(-5.8, 1.4, -.3), new THREE.Vector3(5.8, 7.4, .4)), B1 = B0.clone().translate(new THREE.Vector3(14, 0, 0)), B2 = new THREE.Box3(new THREE.Vector3(27.8, 1.35, 0), new THREE.Vector3(36.2, 7.35, .1));
  let at = 0; kit.hero(S, () => close ? (at ? B2 : B1) : (at ? B1 : B0));
  const rig = close ? kit.shots(S, [
    { pos: [10.5, 6.6, 19], look: [11.2, 5.7, 0], aperture: .2 },
    { pos: [28.8, 5.8, 17], look: [28.6, 5.4, 0], ease: 'glide', start: 0, hold: .45, aperture: .15 },
  ]) : kit.shots(S, [
    { pos: [-10.8, 6.4, 15.2], look: [-3.4, 5.2, 0], aperture: .35 },
    { pos: [20.8, 4.2, 15.6], look: [12.7, 4.9, 0], ease: 'glide', start: .08, hold: .4, aperture: .25 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();

  return {
    enter() { cues.reset(); },
    update(s) {
      const p1 = s.p[0] ?? 0, p2 = s.p[1] ?? 0; at = s.beat > 0 ? 1 : 0;
      if (!close) {
        const on = smooth(clamp((p1 - .06) / .2)), two = smooth(clamp((p2 - .2) / .25));
        L.set(2, { power: 0 }); L.set(0, { power: (.15 + on * 2.45) * (1 - .8 * two) }); L.set(1, { power: .06 + two * 2.9 });
        keys.forEach((k, i) => { k.visible = i < 4; k.rotation.z = .05 * Math.sin(s.t * 1.1 + i * 2) * (1 - clamp(p1 - .5)); });
        cues.update(s, [[p1 > .08, 'switch', { gain: .8 }], [p2 > .22, 'switch', { gain: .9, pitch: .8 }], [p2 > .6, 'creak', { gain: .4 }]]);
      } else {
        const g = smooth(clamp(p2 / .3)); L.set(0, { power: .5 }); L.set(1, { power: 2.6 - 1.4 * g }); L.set(2, { power: .1 + 1.15 * g });
        keys.forEach((k, i) => { if (i < 4) return; const j = i - 4, f = clamp((p1 - .12 - j * .14) / .12), bounce = Math.sin(clamp((p1 - .24 - j * .14) / .2) * Math.PI * 3) * .12 * (1 - clamp((p1 - .24 - j * .14) / .2)); k.visible = f > 0; k.position.y = 3.08 + (1 - f * f) * 6; k.rotation.z = bounce; });
        tags.forEach((t, j) => { t.mesh.visible = p1 > .25 + j * .14; });
        const n = clamp((p2 - .3) / .6) * 4, q = Math.round(n * 12); if (q !== shown) { shown = q; written = q / 12; sheet.redraw(); }
        cues.update(s, [0, 1, 2, 3].map(j => [p1 > .24 + j * .14, 'clink', { gain: .8, pitch: 1 + j * .08 }]).concat([0, 1, 2, 3].map(j => [p2 > .32 + j * .15, 'write', { gain: .6 }])));
      }
      rig.pose(s); captions.update(s);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
