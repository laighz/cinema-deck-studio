// Template "exhibit": one object on a plinth in a dark room, built with ctx.kit.
// Use it for one comparison the audience should read at a glance (bars on a linear scale),
// an accumulation (stack) or a single symbolic object (sphere). Then make it yours: change
// the object, the palette and the camera so the picture says your claim without the caption.
// options: object "bars"|"stack"|"sphere", values [numbers, linear scale; stack: one slab each],
//          labels [under each bar], valueLabels [over each bar], highlight index, palette, tilt (degrees)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: o.palette || 'hall', fov: 40, fog: .012, sun: [-40, 38] });   // afternoon sun from the left through a window
  kit.room(S, { pool: [1.2, 3.2], floor: o.floor || 'wood' });   // the window light falls in front of the plinth and climbs the wall
  kit.dust(S, { count: 700 });
  kit.shadows(S, { center: [-.4, 1.2, .6], radius: 7, soft: 2.2 });
  kit.dof(S, { aperture: 1 });
  kit.ao(S, { radius: .5, strength: .75 });   // contact darkening where the objects stand on the plinth
  const add = (geo, mat, at) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); S.world.add(m); return m; };
  add(kit.roundedBox(4.6, .3, 3.4, .04), kit.material(S, { tint: '#8f877c', kind: 'stone' }), [-.4, .15, .6]);   // a stone plinth
  add(kit.roundedBox(4.5, .03, 3.3, .01), kit.material(S, { tint: '#ece4d6', kind: 'paper' }), [-.4, .31, .6]);   // a paper sheet on it

  const kind = ['bars', 'stack', 'sphere'].includes(o.object) ? o.object : 'bars';
  const values = Array.isArray(o.values) && o.values.length && o.values.every(Number.isFinite) ? o.values : [2, 3, 5, 8];
  const top = Math.max(...values.map(Math.abs), 1e-9), hi = Number.isInteger(o.highlight) ? o.highlight : values.length - 1;
  const n = values.length, gap = 3.4 / n;
  let object, sphere;
  if (kind === 'sphere') sphere = add(new THREE.SphereGeometry(1.05, 96, 64), kit.material(S, { tint: o.tint || '#d8d2c8', kind: o.material || 'metal' }), [-.4, 1.4, .6]);
  else object = kit.field(S, kind === 'stack'
    ? { layout: values.map((_, i) => [-.4, .33 + i * .27, .6]), size: [2.2, .25, 1.5], tint: '#7c776f' }
    : { layout: values.map((_, i) => [-.4 - 1.7 + gap * (i + .5), .33, .6]), size: [gap * .62, 2.8, gap * .62], tint: '#7c776f' });
  const heights = values.map(v => Math.abs(v) / top);   // linear: equal values, equal heights
  const under = values.map((_, i) => kit.label(S, o.labels?.[i], { size: 26 }));
  const over = values.map((_, i) => kit.label(S, o.valueLabels?.[i], { size: 32, tint: i === hi ? S.pal.ink : S.pal.muted }));

  // The hero: the sphere, the whole stack, or the highlighted bar at its current height.
  const heroBox = new THREE.Box3();
  kit.hero(S, sphere || (kind === 'stack' ? object.mesh : () => { const x = -.4 - 1.7 + gap * (hi + .5), w = gap * .31;
    return heroBox.set(new THREE.Vector3(x - w, .33, .6 - w), new THREE.Vector3(x + w, .33 + Math.max(.05, 2.8 * heights[hi] * (object.grown ?? 1)), .6 + w)); }));
  const screen = kit.screen(S, { at: [3.7, 2.9, -2.2], turn: -.32, tilt: Number.isFinite(o.tilt) ? o.tilt : 0 });
  const focusX = kind === 'bars' ? -.4 - 1.7 + gap * (hi + .5) : -.4, focusY = kind === 'bars' ? .33 + 2.8 * heights[hi] * .6 : 1.5;
  const rig = kit.shots(S, [
    // Captions sit top left, so every shot keeps the object in the right and lower part of the frame.
    { pos: [2.4, 3.1, 12.2], look: [-2.3, 2.3, .4], aperture: .25 },
    { pos: [.9, 2.7, 9.8], look: [-2.0, 2.1, .4], via: [[2.2, 2.6, 11]], ease: 'glide', aperture: .35 },
    { pos: [.9 + focusX * .3, 2.0, 6.6], look: [focusX - 1.4, focusY + .4, .6], focus: Math.hypot(.9 + focusX * .3 - focusX, 2 - focusY, 6) , aperture: .9 },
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
      if (object) object.grown = kit.smooth(grow * 1.3 - hi * .3 / n);
      if (object) object.apply(i => {
        const k = kind === 'stack' ? kit.smooth(grow * n - i) : kit.smooth(grow * 1.3 - i * .3 / n);
        return kind === 'stack' ? { s: k > .01 ? 1 : 0, y: (1 - k) * 1.2, tint: i === n - 1 ? '#f1ece2' : '#7c776f', glow: i === n - 1 ? lit : 0 }
          : { h: Math.max(.001, heights[i] * k), tint: i === hi ? '#f1ece2' : '#7c776f', glow: i === hi ? lit : 0 };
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
