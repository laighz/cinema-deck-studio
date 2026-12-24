// One house on its own ground at dusk; its windows are lit because somebody lives there. options.end: the last look at it, the
// same house at night. 1 unit = 1 m.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth } = kit, o = spec.options || {}, end = !!o.end;
  const S = kit.stage({ fov: 36, near: .1, far: 2600, fog: .0008, fogFall: .02, haze: 'sky', sun: [-128, end ? 2 : 7], palette: { base: 'sunset', key: '#ffb67c', keyI: 4.2, fill: '#6f8fd0', fillI: .9, bounce: .7, post: { exposure: end ? 1.3 : 1.22, contrast: 1.18, vignette: .26 } } });
  kit.outside(S, { kind: 'pine', grass: 6, room: 46, seed: 11 });
  const wild = k => { const v = Math.sin(k * 12.9898) * 43758.5453; return v - Math.floor(v); };
  kit.models(S, 'pine', Array.from({ length: 26 }, (_, i) => [-34 + i * 2.8 + 3 * (wild(i) - .5), 0, -22 - 8 * wild(i + 5), wild(i + 9) * 6.28, .8 + .7 * wild(i + 20)]), { height: 10, vary: 0, variants: true, lift: .45, sway: .02 });
  const one = kit.model(S, 'house', { height: 7, at: [0, 0, 0], rotY: -.5, lift: 1.7 });
  const home = kit.panes(S, one, [
    { at: [.57, .248, .226], size: [.124, .13], face: 'x', bars: [2, 2], who: true }, { at: [.406, .249, .409], size: [.126, .13], face: 'z', bars: [2, 2] },
    { at: [.399, .543, .408], size: [.062, .118], face: 'z' }, { at: [.57, .543, -.138], size: [.062, .118], face: 'x' }, { at: [.57, .253, -.138], size: [.062, .118], face: 'x' }]);
  const spill = kit.lamps(S, [{ at: [4.6, 1.6, 3.4], to: [6, 0, 7], color: '#ffb163', power: 0, reach: 3, angle: 80, size: .6 }, { at: [1.5, 1.4, 5.2], to: [1.2, 0, 7], color: '#ffc27a', power: 0, reach: 3, angle: 75, size: .5 }, { at: [2.5, 2.2, 10], to: [0.3, 3.4, 0], color: '#ffc58a', power: 0, reach: 9, angle: 50, size: 1.5, air: 0 }]);
  kit.shadows(S, { center: [0, 0, 0], radius: 24, size: 4096, sun: .03 }); kit.dof(S, { aperture: 1 }); kit.hero(S, one);
  const rig = kit.shots(S, end
    ? [{ pos: [3.5, 1.2, 14.5], look: [-1.6, 3.6, 0], fov: 38, aperture: .25 }, { pos: [-9, 2.2, 34], look: [-6, 6.4, 0], fov: 32, ease: 'glide', aperture: .2 }]
    : [{ pos: [-11, 1.6, 31], look: [-6.2, 5.4, 0], fov: 32, aperture: .25, focus: 33 }, { pos: [3.2, .42, 10.4], look: [-1.0, 2.5, 1.0], fov: 40, ease: 'glide', aperture: .45 }]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      const on = end ? 1 : smooth(clamp(((s.p[0] ?? 0) - .25) / .12)); home.set(on); spill.set(0, { power: 1.5 * on }); spill.set(1, { power: 1.2 * on }); if (end) spill.set(2, { power: .26 }); rig.pose(s); captions.update(s);
      cues.update(s, [[!end && (s.p[0] ?? 0) > .25, 'switch', { gain: .5 }], [!end && (s.p[1] ?? 0) > .1, 'gust', { gain: .35 }], [end && (s.p[1] ?? 0) > .2, 'chime', { gain: .3 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
