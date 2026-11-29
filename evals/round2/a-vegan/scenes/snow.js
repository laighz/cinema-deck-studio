// Scene "snow": a snowfield at sunrise. Beat 1: a deep, worn trail of footprints runs straight back to a distant house:
// the habit, walked a thousand times. Beat 2: the camera turns to the untouched snow on the right, where a new line of
// warm footprints sets off one step at a time.
(ctx, spec) => {
  const { kit } = ctx;
  const S = kit.stage({ palette: 'sunset', fov: 40, near: .2, far: 2600, fog: .0006, fogFall: .012, sun: [170, 6], key: [160, 9] });
  kit.sky(S, { cirrus: .6 });
  const land = kit.terrain(S, { size: 2400, segments: 320, valley: 240, height: 140, seed: 3, farms: false, snow: 1, snowline: .2 });
  const h = (x, z) => land.heightAt(x, z);
  kit.scatter(S, land, { count: 1800, area: [-700, 700, -800, 300], tint: '#22331f', size: [5, 12, 5], shape: 'pine', seed: 6,
    where: (x, z, y) => { const r = Math.hypot(x, z * 1.2) / 240; return r > .7 && r < 1.9 && y > 3 && y < 80 && Math.sin(x * .03 + z * .011) > -.2; } });
  // A stand of dark pines close by on the left, so the bright snow has a dark anchor.
  kit.scatter(S, land, { count: 160, area: [-60, -14, -90, 6], tint: '#1b2a1c', size: [3.2, 9, 3.2], shape: 'pine', seed: 12, where: (x, z) => Math.sin(x * .2) + Math.cos(z * .15) > -.4 });
  kit.scatter(S, land, { count: 14, area: [-13, -4.5, -28, -3], tint: '#15211a', size: [3, 10, 3], shape: 'pine', seed: 21 });
  // Home: a house at the end of the old trail.
  const HOME = [-26, 0, -230]; HOME[1] = h(HOME[0], HOME[2]) - .1;
  kit.field(S, { layout: [HOME], shape: 'house', size: [7, 6, 6], tint: '#a59a8c', trunk: '#4b3b32' });
  // Footprints: left-right pairs every 0.75 m; the old trail is three worn passes on top of each other.
  const step = (path, i, side, jit) => { const [x, z] = path(i); return [x + side * .17 + jit, h(x, z) + .005, z]; };
  const oldPath = i => [Math.sin(i * .015) * 2 + HOME[0] * i / 300, -i * .75 * (HOME[2] / -225)];
  const newPath = i => { const t = i * .75; return [t * .32 + Math.pow(t / 60, 2) * 9 + 1.2, -t + 3]; };
  const oldPrints = [];
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 300; i++) oldPrints.push(step(oldPath, i + pass * .33, i % 2 ? 1 : -1, Math.sin(i * 3.1 + pass * 7) * .06));
  const worn = kit.field(S, { layout: oldPrints, shape: 'sphere', size: [.24, .03, .4], tint: '#4f5f80' });
  worn.apply(i => ({ tint: i % 3 ? '#4f5f80' : '#43526f' }));
  const NEW = 140, newPrints = Array.from({ length: NEW }, (_, i) => step(newPath, i, i % 2 ? 1 : -1, 0));
  const fresh = kit.field(S, { layout: newPrints, shape: 'sphere', size: [.22, .03, .36], tint: '#ffc27a' });
  kit.shadows(S, { center: [0, h(0, 0), -10], radius: 30, soft: 2 });
  kit.dof(S, { aperture: 1, maxBlur: 10 });
  kit.rays(S, { strength: .4 });
  const y0 = h(0, 0);
  const rig = kit.shots(S, [
    { pos: [2.6, y0 + 1.25, 6], look: [-5, y0 + .5, -40], fov: 38, aperture: .25, focus: 16 },
    { pos: [-1.6, y0 + 1.4, 6.5], look: [16, y0 + .2, -45], fov: 40, via: [[.8, y0 + 1.35, 7]], ease: 'glide', aperture: .2, focus: 14 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const walk = kit.clamp(((state.p[1] ?? 0) - .1) / .75);
      kit.tick(S, state, kit.smooth(walk));
      fresh.apply(i => { const k = kit.smooth(walk * NEW * .55 - i * .5); return { s: k > .01 ? 1 : 0, y: 0, glow: .9 * k * (.6 + .4 * kit.smooth(walk * 2)) }; });
      cue.update(state, [[walk > .05, 'tick', { gain: .2 }], [walk > .3, 'tick', { gain: .2 }], [walk > .6, 'shimmer', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .3 + .2 * walk); ctx.audio.param('hum', .08 + .2 * walk); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, { exposure: .9, contrast: 1.24 }); },
    portal: frame.portal,
  };
}
