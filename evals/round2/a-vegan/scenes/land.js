// Scene "land": one valley of fields at golden hour stands for all the farmland on Earth.
// Beat 2 colours the livestock share of the fields rust red, beat 3 lights up the calorie share in gold inside it.
// The camera drops out of the clouds and glides low over the fields toward the sun.
// options: share (0..1, fields coloured in beat 2), rise (0..1, fields lit in beat 3, ranked so they lie inside the share when rise <= share),
//          shareTint, riseTint, labels [share label, rise label], palette "gold"|"sunset"|"dusk", seed, tilt, farms (false: meadow), snow (0..1)
(ctx, spec) => {
  const { kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: o.palette || 'gold', fov: 40, near: .5, far: 2600, fog: .0005, fogFall: .012, sun: [95, 15], key: [95, 20] });   // sun right of the view: mountains throw shadows across the valley
  kit.sky(S, { cirrus: .5 });
  const land = kit.terrain(S, { valley: 150, height: 110, seed: o.seed ?? 2, fieldSize: 8, lake: [70, -60, 34],
    farms: o.farms ?? true, snow: o.snow ?? 0, share: o.share ?? .6, rise: o.rise ?? .2, shareTint: o.shareTint || '#c9783a', riseTint: o.riseTint || '#ffc24a' });
  const lake = kit.ocean(S, { level: .2, amp: .06, speed: .4 });
  // Forests in clumps on the lower slopes, not an even sprinkle.
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2);
  kit.scatter(S, land, { count: 2600, area: [-420, 420, -420, 300], tint: '#2c4224', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .8 && r < 2.1 && h > 1.5 && h < 55 && clump(x, z) > .15; } });
  kit.scatter(S, land, { count: 500, area: [-200, 200, -200, 200], tint: '#35502a', size: [5, 7, 5], shape: 'tree', seed: 9,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .55 && r < 1.05 && h > 1.2 && h < 20 && clump(x * 1.7, z * 1.7) > .35; } });
  kit.clouds(S, { height: 260, coverage: .42, scale: .0035, thickness: 30 });
  kit.rays(S, { strength: .5 });
  const shareLabel = kit.label(S, o.labels?.[0], { size: 34, tint: S.pal.ink, font: 'display' });
  const riseLabel = kit.label(S, o.labels?.[1], { size: 34, tint: S.pal.ink, font: 'display' });
  const rig = kit.shots(S, [
    { pos: [-60, 175, 300], look: [30, 0, -50], fov: 42 },
    { pos: [-110, 70, 160], look: [35, 0, -45], fov: 40, ease: 'glide' },
    { pos: [-50, 26, 100], look: [40, 4, -70], fov: 36, via: [[-85, 42, 132]], ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const open = kit.smooth(state.p[0] ?? 0), split = kit.smooth(state.p[1] ?? 0), glow = kit.smooth(state.p[2] ?? 0);
      kit.tick(S, state, Math.max(split, glow));
      land.set('shareMix', split); land.set('riseMix', glow);
      shareLabel.place([-10, 6, -10], split * kit.clamp(1 - glow * 2.5, 0, 1));
      riseLabel.place([10, 6, -30], glow);
      cue.update(state, [[open > .3, 'thud', { gain: .35 }], [split > .5, 'shimmer', { gain: .45 }], [glow > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .25 + .3 * open); ctx.audio.param('hum', .1 + .3 * glow); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
