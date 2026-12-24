// The apprentice's workbench before the shift. 1 unit = 10 cm. One loaf under one lamp.
// part "open": the hourly minimum then and now, printed on two cards. part "close": what it takes to keep up, and the question on a slip of paper.
// options: part, then, now, next, keep
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, closing = o.part === 'close';
  const S = kit.stage({ fov: 32, near: .2, far: 220, fog: .0002, sun: [-70, 24], window: false, probe: { box: [[-26, 0, -18], [26, 24, 30]] },
    palette: { base: 'hall', key: '#9fb8e6', keyI: .75, fill: '#6f86ab', fillI: .42, bounce: .55, ground: '#4a3826', ink: '#f4ecdf', muted: '#cbbda8', post: { exposure: 1.05, contrast: 1.18, vignette: .34 } },
    pattern: { kind: 'window', at: [-24, 0, 0], facing: [1, 0, 0], aim: [1, 1, -2], size: [8, 12], bars: [2, 3], bar: .4 } });
  kit.shadows(S, { center: [1, 1, -1], radius: 12, size: 4096, sun: .06 });
  kit.ao(S, { radius: .55 });
  kit.beams(S, { density: .0005 });
  kit.dust(S, { count: 260, area: [-7, 9, .3, 8, -6, 6] });
  kit.dof(S, { aperture: 1 });
  const plane = (w, h, material, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };
  plane(120, 60, kit.surface(S, 'floor', { size: 8, rough: .42, coat: .2, lift: .72 }), [0, 0, 4], -Math.PI / 2);
  plane(150, 60, kit.surface(S, 'concrete', { size: 16, tint: '#6d7f86', mix: .7, lift: .8 }), [0, 28, -7.5]);
  const LOAF = [1.7, 0, -.6];
  const bread = kit.model(S, 'bread', { size: 4.8, at: LOAF, rotY: closing ? 2.6 : 2.2 });
  const lamp = kit.model(S, 'lamp', { height: 6.4, at: [6.3, 0, -3.2], rotY: 1.2 });
  const lamps = kit.lamps(S, [{ in: lamp, to: [1.6, .6, -.4], color: '#ffc37a', power: 2.1, reach: 6, range: 30, angle: 58 }], { air: .004 });
  kit.model(S, 'wrench', { size: 2.5, at: [-1.0, .02, 1.7], rotY: 2.0, turn: [Math.PI / 2, 0, 0] });
  kit.model(S, 'pipewrench', { size: 4.0, at: [4.9, .02, 1.2], rotY: -.7, turn: [Math.PI / 2, 0, 0] });

  const card = (lines, size = [2.3, 1.45]) => { const c = kit.print(S, { size, px: 900, bend: .02, grain: 5 }, (g, w, h, font) => {
    g.fillStyle = '#17130f'; g.textAlign = 'center'; g.font = font('display', 250); g.fillText(lines[0], w / 2, h * .56, w - 70); g.font = font('textBold', 96); g.fillText(lines[1], w / 2, h * .85, w - 70); }); c.mesh.visible = false; return c.mesh; };
  const drop = (mesh, p, x, z, ry) => { const fall = clamp(p / .2), land = smooth(clamp((p - .2) / .16)); mesh.visible = p > 0.001;
    mesh.position.set(x, .72 + (1 - fall * fall) * 5, z); mesh.rotation.set(lerp(.1, -.24, land), ry, (1 - fall) * .25); };
  let A, B, slip, q;
  if (!closing) { A = card([o.then || '£4.30', 'April 2021']); B = card([o.now || '£8.00', 'April 2026']); }
  else {
    A = card([o.keep || '£8.29', 'keeps up with 3.6%'], [2.5, 1.55]); B = card([o.next || '£8.31', 'April 2027'], [2.5, 1.55]);
    slip = kit.print(S, { size: [4.2, 3.0], px: 1300, bend: .015, grain: 6 }, (g, w, h, font) => {
      g.fillStyle = '#201c18'; g.textAlign = 'left'; g.font = font('textBold', 66); g.fillText('MY PAY CHECK', 90, 130);
      g.fillRect(90, 165, w - 180, 6); g.font = font('serifIt', 118); g.fillText('My last raise:', 90, 345); g.fillRect(90, 500, w - 180, 4); g.textAlign = 'right'; g.fillText('%', w - 100, 480);
      g.textAlign = 'left'; g.fillText('Prices:', 90, 690); g.textAlign = 'right'; g.fillText('3.6 %', w - 100, 690); g.fillRect(90, 725, w - 180, 4); g.textAlign = 'left'; g.font = font('textMed', 52); g.fillText('12 months to November 2026', 90, 815); });
    slip.mesh.rotation.set(-Math.PI / 2, 0, .06); slip.mesh.position.set(-1.0, .04, 3.9); slip.mesh.visible = false;
  }
  const loafBox = new THREE.Box3().setFromObject(bread); let beat = 0;
  const cardBox = new THREE.Box3(new THREE.Vector3(-3, 0, 1.6), new THREE.Vector3(3.2, 1.7, 2.4)), slipBox = new THREE.Box3(new THREE.Vector3(-3.1, 0, 2.4), new THREE.Vector3(1.1, .1, 5.4));
  kit.hero(S, () => closing && beat > 1 ? slipBox : loafBox);
  const keys = !closing ? [
    { pos: [-2.6, 4.2, 12.4], look: [-.9, 1.7, 0], fov: 33, aperture: .35 },
    { pos: [-1.0, 2.1, 9.6], look: [-.6, 1.35, .6], fov: 34, ease: 'glide', aperture: .4 },
    { pos: [-.4, 2.4, 6.4], look: [-.1, 1.45, -.5], fov: 30, ease: 'glide', aperture: .9 },
  ] : [
    { pos: [-1.4, 6.6, 10.4], look: [-.4, .7, .6], fov: 34, aperture: .25 },
    { pos: [-2.8, 1.8, 9.0], look: [-.3, 1.45, .2], fov: 34, ease: 'glide', aperture: .45 },
    { pos: [-1.6, 9.4, 8.2], look: [-1.5, 0, 2.7], fov: 33, ease: 'glide', aperture: .15 },
  ];
  const rig = kit.shots(S, keys.slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; beat = s.beat;
      if (!closing) { drop(A, clamp((p0 - .25) / .75), -1.5, 2.0, .22); drop(B, p1, 1.2, 2.2, -.12);
        const gone = smooth(clamp(p2 / .3)); A.position.x -= gone * 9; B.position.x -= gone * 9; A.visible = A.visible && gone < .98; B.visible = B.visible && gone < .98; bread.rotation.y = 2.2 + smooth(clamp((p2 - .1) / .6)) * .5; }
      else { drop(A, clamp((p0 - .2) / .8), -1.4, 2.0, .2); drop(B, p1, 1.4, 2.2, -.14);
        const go = smooth(clamp((p2 - .05) / .35)); slip.mesh.visible = p2 > .05; slip.mesh.position.set(lerp(-6, -1.5, go), .04, 3.9); slip.mesh.rotation.z = lerp(.5, .04, go);
        A.visible = A.visible && p2 < .1; B.visible = B.visible && p2 < .1; }
      lamps.set(0, { power: 2.1 * (.35 + .65 * (closing ? 1 : smooth(clamp((p0 - .05) / .2)))) });
      rig.pose(s); captions.update(s);
      cues.update(s, closing ? [[p0 > .5, 'paper', { gain: .7 }], [p1 > .3, 'paper', { gain: .7, pitch: 1.1 }], [p2 > .3, 'paper', { gain: .8, pitch: .85 }]]
        : [[p0 > .1, 'switch', { gain: .8 }], [p0 > .55, 'paper', { gain: .7 }], [p1 > .3, 'paper', { gain: .8, pitch: 1.1 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
