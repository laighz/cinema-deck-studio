// Template "valley": a valley of fields at golden hour, ringed by hills, forests and mountains, with a lake.
// Use it for shares of land, area and resources: beat 2 colours a share of all fields, beat 3 lights up a smaller share.
// The camera glides from a high aerial view down over the fields toward the low sun.
// options: share (0..1, fields coloured in beat 2), rise (0..1, fields lit in beat 3, ranked so they lie inside the share when rise <= share),
//          shareTint, riseTint, labels [share label, rise label], palette "gold"|"sunset"|"dusk", seed, tilt, farms (false: meadow), snow (0..1)
(ctx, spec) => {
  const { kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: o.palette || { base: 'gold', keyI: 3.4, post: { exposure: 1.22, contrast: 1.16 } }, fov: 40, near: .5, far: 2600, fog: .0005, fogFall: .012, haze: 'sky', sun: [104, 24], key: [104, 27] });   // sun right of the view: mountains throw shadows across the valley
  kit.sky(S, { real: !o.palette || o.palette === 'gold', cirrus: .5 });
  const land = kit.terrain(S, { valley: 150, height: 110, seed: o.seed ?? 2, fieldSize: 8, lake: [70, -60, 34],
    farms: o.farms ?? true, snow: o.snow ?? 0, share: o.share ?? .6, rise: o.rise ?? .2, shareTint: o.shareTint || '#c9783a', riseTint: o.riseTint || '#ffd27a' });
  const lake = kit.ocean(S, { level: .2, amp: .06, speed: .4, shore: { land, at: [70, -60], r: 34 } });
  // Forests in clumps on the lower slopes, not an even sprinkle.
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2);
  kit.scatter(S, land, { count: 2600, area: [-420, 420, -420, 300], tint: '#2c4224', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .8 && r < 2.1 && h > 1.5 && h < 55 && clump(x, z) > .15; } });
  kit.scatter(S, land, { count: 500, area: [-200, 200, -200, 200], tint: '#35502a', size: [5, 7, 5], shape: 'tree', seed: 9,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .55 && r < 1.05 && h > 1.2 && h < 20 && clump(x * 1.7, z * 1.7) > .35; } });
  kit.clouds(S, { height: 260, coverage: .3, scale: .0035, thickness: 30 });
  kit.rays(S, { strength: .5 });
  const fields = new kit.THREE.Box3(new kit.THREE.Vector3(-110, 0, -120), new kit.THREE.Vector3(110, 8, 60));
  kit.hero(S, () => fields);   // the farmland in the valley floor
  const shareLabel = kit.label(S, o.labels?.[0], { size: 34, tint: S.pal.ink, font: 'display' });
  const riseLabel = kit.label(S, o.labels?.[1], { size: 34, tint: S.pal.ink, font: 'display' });
  const above = ([x, y, z], clear) => [x, Math.max(y, land.heightAt(x, z) + clear), z];   // never inside a mountain
  const rig = kit.shots(S, [
    { pos: above([-40, 150, 250], 40), look: [10, 30, -160], fov: 44 },
    { pos: above([-95, 62, 150], 25), look: [20, 0, -40], fov: 40, via: [above([-80, 110, 210], 30)], ease: 'glide' },
    { pos: above([-30, 14, 95], 8), look: [30, 8, -80], fov: 38 },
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
