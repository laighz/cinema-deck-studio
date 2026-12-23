// Template "still": a real object on a table beside a window, built with ctx.kit. 1 unit = 10 cm.
// Beat 1 shows the object. Beat 2 puts a printed tag in front of it. Beat 3 pulls back: the same object stands there many times over.
// Make it yours: another object (models.mjs search), another place, another light, another action. Keep the order of the steps.
// options: tag (the lines on the card), many (how many copies)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {};

  // 1. light: a bright morning. A sun from the left, through tall windows with bars, and a pale wall that throws it back. `aim` puts the window where its light meets the object
  const S = kit.stage({ fov: 30, near: .2, far: 260, fog: .0008, sun: [-64, 33], window: false, probe: { box: [[-30, 0, -34], [46, 30, 40]] },
    palette: { base: 'hall', key: '#ffe9cb', keyI: 3.4, fill: '#b9cde6', fillI: 1.15, bounce: 1.1, ground: '#8a765f', ink: '#1d1a16', muted: '#5b5146', post: { exposure: .98, contrast: 1.16, vignette: .2 } },
    pattern: { kind: 'window', at: [-30, 0, 0], facing: [1, 0, 0], aim: [.5, 1.5, -.4], size: [9.6, 16], bars: [2, 4], bar: .42, repeat: [4, 11] } });
  kit.shadows(S, { center: [0, 1, -4], radius: 17, size: 4096, sun: .05 });
  kit.ao(S, { radius: .7 });
  kit.beams(S, { density: .0012 });
  kit.dust(S, { count: 320, area: [-9, 9, .3, 8, -12, 7] });
  kit.dof(S, { aperture: 1 });

  // 2. surfaces: scanned wood with a worn varnish for the table, a painted wall behind it. Backdrops do not cast
  const plane = (w, h, material, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };
  plane(160, 90, kit.surface(S, 'floor', { size: 9, rough: .34, coat: .3, mirror: true }), [0, 0, 4], -Math.PI / 2);
  plane(200, 70, kit.surface(S, 'wall', { size: 26, tint: '#a9c6c4', mix: .85 }), [0, 30, -34]);

  // 3. the object, from the library, and what happens to it
  const TALL = 2.6, hero = kit.model(S, 'house', { height: TALL, at: [.6, 0, 0], rotY: -.62 });
  const lines = [].concat(o.tag || []), tag = kit.print(S, { size: [1.9, 1.15], px: 900, bend: .02, grain: 5 }, (g, w, h, font) => {
    g.fillStyle = '#1c1b19'; g.textAlign = 'center'; lines.forEach((t, i) => { const px = i ? 84 : 210; g.font = font(i ? 'textMed' : 'display', px); g.fillText(t, w / 2, h * .53 + i * 130, w - 90); }); });
  tag.mesh.visible = false;
  const N = clamp(o.many ?? 70, 0, 400), COLS = 14, places = Array.from({ length: N }, (_, i) => { const c = i % COLS, r = Math.floor(i / COLS); return [(c - (COLS - 1) / 2) * 4.1 + (r % 2) * 2, 0, -5.4 - r * 4.4, -.5]; });
  const rest = N ? kit.models(S, 'house', places, { height: TALL, vary: .04 }) : null;

  // 4. one shot per beat: an eased move, then a frame that stands. The caption owns the top left, so the object sits low and right
  let wide = false; const box = new THREE.Box3(), crowd = new THREE.Box3(new THREE.Vector3(-14, 0, -22), new THREE.Vector3(18, TALL, 1));
  kit.hero(S, () => wide ? crowd : box.setFromObject(hero));
  const rig = kit.shots(S, [
    { pos: [-3.2, 2.7, 10.6], look: [-1, 1.95, 0], aperture: .5 },
    { pos: [-1.6, 2.3, 9.4], look: [-1, 1.65, .4], ease: 'glide', aperture: .6 },
    { pos: [-7, 10.4, 21], look: [.4, 1.6, -9], fov: 36, ease: 'glide', start: .04, hold: .25, aperture: .15 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues();

  return {
    portal: kit.portal(S, tag.mesh),   // "transition": "portal-out" on the next scene lets it grow out of the card
    enter() { cues.reset(); },
    update(s) {
      const p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; wide = s.beat > 1;
      // the tag falls, lands on its lower edge and leans back
      const fall = clamp((p1 - .12) / .22), land = smooth(clamp((p1 - .34) / .16)); tag.mesh.visible = p1 > .12 && lines.length > 0;
      tag.mesh.position.set(-1.7, .575 + (1 - fall * fall) * 5 - land * .05, 1.5); tag.mesh.rotation.set(lerp(.12, -.3, land), .2, (1 - fall) * .3);
      if (rest) rest.apply(i => ({ s: smooth(clamp((p2 - .08 - (Math.floor(i / COLS) * .11 + ((i * 37) % 17) * .008)) / .14)) }));   // row by row, not all at once
      rig.pose(s); captions.update(s);
      cues.update(s, [[p1 > .34, 'paper', { gain: .7 }], ...[0, 1, 2, 3, 4].map(r => [p2 > .14 + r * .11, 'thud', { gain: .55 - r * .06, pitch: 1.2 + r * .07 }])]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
