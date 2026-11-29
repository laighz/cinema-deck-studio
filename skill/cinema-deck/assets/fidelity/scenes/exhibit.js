// Template "exhibit": one object on a plinth in a dark room, built with ctx.kit.
// Use it for one comparison the audience should read at a glance (bars on a linear scale),
// an accumulation (stack) or a single symbolic object (sphere). Then make it yours: change
// the object, the palette and the camera so the picture says your claim without the caption.
// options: object "bars"|"stack"|"sphere", values [numbers, linear scale; stack: one slab each],
//          labels [under each bar], valueLabels [over each bar], highlight index, palette, tilt (degrees)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: o.palette || 'night', fov: 40, fog: .018, sun: [-40, 52] });
  kit.room(S);
  kit.dust(S);
  const add = (geo, mat, at) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); S.world.add(m); return m; };
  add(new THREE.BoxGeometry(4.6, .3, 3.4), kit.material(S, { tint: '#1b2730' }), [-.4, .15, .6]);
  add(new THREE.BoxGeometry(4.5, .03, 3.3), kit.material(S, { tint: '#2b3a44' }), [-.4, .31, .6]);

  const kind = ['bars', 'stack', 'sphere'].includes(o.object) ? o.object : 'bars';
  const values = Array.isArray(o.values) && o.values.length && o.values.every(Number.isFinite) ? o.values : [2, 3, 5, 8];
  const top = Math.max(...values.map(Math.abs), 1e-9), hi = Number.isInteger(o.highlight) ? o.highlight : values.length - 1;
  const n = values.length, gap = 3.4 / n;
  let object, sphere;
  if (kind === 'sphere') sphere = add(new THREE.SphereGeometry(1.05, 96, 64), kit.material(S, { tint: '#c9d3d8', glow: .25 }), [-.4, 1.4, .6]);
  else object = kit.field(S, kind === 'stack'
    ? { layout: values.map((_, i) => [-.4, .33 + i * .27, .6]), size: [2.2, .25, 1.5], tint: '#59646b' }
    : { layout: values.map((_, i) => [-.4 - 1.7 + gap * (i + .5), .33, .6]), size: [gap * .62, 2.8, gap * .62], tint: '#59646b' });
  const heights = values.map(v => Math.abs(v) / top);   // linear: equal values, equal heights
  const under = values.map((_, i) => kit.label(S, o.labels?.[i], { size: 26 }));
  const over = values.map((_, i) => kit.label(S, o.valueLabels?.[i], { size: 32, tint: i === hi ? S.pal.ink : S.pal.muted }));

  const screen = kit.screen(S, { at: [3.7, 2.9, -2.2], turn: -.32, tilt: Number.isFinite(o.tilt) ? o.tilt : 0 });
  const focusX = kind === 'bars' ? -.4 - 1.7 + gap * (hi + .5) : -.4, focusY = kind === 'bars' ? .33 + 2.8 * heights[hi] * .6 : 1.5;
  const rig = kit.shots(S, [
    // Captions sit top left, so every shot keeps the object in the right and lower part of the frame.
    { pos: [2.4, 3.1, 12.2], look: [-2.3, 2.3, .4] },
    { pos: [.9, 2.7, 9.8], look: [-2.0, 2.1, .4] },
    { pos: [.9 + focusX * .3, 2.2, 7.2], look: [focusX - 1.5, focusY + .5, .6] },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const last = spec.beats.length - 1, grow = kit.smooth(((state.p[0] ?? 0) - .1) / .7);
      const lit = kit.smooth(last ? state.p[1] : state.p[0]), final = last > 1 ? kit.smooth(state.p[last]) : 0;
      kit.tick(S, state, lit);
      if (sphere) { sphere.rotation.y = state.t * .2; sphere.scale.setScalar(.2 + .8 * grow); }
      if (object) object.apply(i => {
        const k = kind === 'stack' ? kit.smooth(grow * n - i) : kit.smooth(grow * 1.3 - i * .3 / n);
        return kind === 'stack' ? { s: k > .01 ? 1 : 0, y: (1 - k) * 1.2, tint: i === n - 1 ? '#e4e0d8' : '#59646b', glow: i === n - 1 ? lit : 0 }
          : { h: Math.max(.001, heights[i] * k), tint: i === hi ? '#e4e0d8' : '#59646b', glow: i === hi ? lit : 0 };
      });
      values.forEach((_, i) => {
        if (kind !== 'bars') return;
        const x = -.4 - 1.7 + gap * (i + .5), k = kit.smooth(grow * 1.3 - i * .3 / n);
        under[i].place([x, .12, 1.2], Math.max(lit, final)); over[i].place([x, .33 + 2.8 * heights[i] * k + .28, .6], kit.smooth(grow * 1.4 - .3));
      });
      screen.update(state, lit);
      cue.update(state, [[grow > .5, 'thud', { gain: .5 }], [state.beat >= 1 && lit > .4, 'shimmer', { gain: .4 }], [final > .55, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .15 + lit * .35); ctx.audio.param('tension', .08 + grow * .25); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: screen.portal,
    anchor: screen.anchor,
  };
}
