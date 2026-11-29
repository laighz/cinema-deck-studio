// Scene "rewild": a wide farmland basin in low golden light. Beat 1: forest grows back across three quarters of the fields in a sweeping
// front from the hills toward the lake, and those fields darken to forest floor. Beat 2: the camera pulls far up on a log scale
// until the regrown forest reaches the horizon under a thin cloud layer.
// options: share (0..1, fields that return to forest), palette
(ctx, spec) => {
  const { kit } = ctx;
  const o = spec.options || {};
  const share = Number.isFinite(o.share) ? o.share : .75;
  const S = kit.stage({ palette: o.palette || 'gold', fov: 40, near: .5, far: 2600, fog: .00035, fogFall: .012, sun: [104, 8], key: [104, 14] });
  kit.sky(S, { cirrus: .55 });
  const land = kit.terrain(S, { size: 2400, segments: 320, valley: 300, height: 150, seed: 7, fieldSize: 9, lake: [90, -40, 46], snowline: .9,
    share, shareTint: '#2d4426', rise: 0, fieldA: '#8a9a48', fieldB: '#d1b066' });
  kit.ocean(S, { level: .2, amp: .05, speed: .35 });
  // Old forest on the hills, as it was.
  const clump = (x, z) => Math.sin(x * .023 + Math.sin(z * .013) * 2) * Math.sin(z * .019 + Math.cos(x * .011) * 2);
  kit.scatter(S, land, { count: 2600, area: [-700, 700, -700, 500], tint: '#283d22', size: [6, 13, 6], shape: 'pine', seed: 4,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 300; return r > .85 && r < 2 && h > 2 && h < 70 && clump(x, z) > .05; } });
  // Regrowing forest on the valley floor: a front that moves from the western hills toward the lake. A quarter of the patches stay farmland.
  const spots = [];
  const forest = kit.scatter(S, land, { count: 5200, area: [-330, 330, -300, 300], tint: '#33502a', size: [7, 9, 7], shape: 'tree', seed: 11,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 300; const ok = r < .78 && h > 1.4 && h < 9 && Math.hypot(x - 90, z + 40) > 55;
      if (ok) spots.push([x, z]); return ok; } });
  const n = forest.count, front = spots.map(([x, z], i) => ((x + 330) / 660) * .8 + (Math.sin(i * 12.7) * .5 + .5) * .2);
  // Whole patches stay farmland, the rest becomes forest: clearings the eye can read, not a random thinning.
  const cellHash = (x, z) => { const v = Math.sin(Math.floor(x / 46) * 127.1 + Math.floor(z / 46) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const keep = spots.map(([x, z]) => cellHash(x + 13, z - 7) < share);
  const base = Array.from({ length: n }, (_, i) => { const v = Math.sin(i * 7.31) * .5 + .5; return { s: .7 + .6 * v, h: .7 + .7 * v }; });
  const tints = ['#2c4525', '#33502a', '#3a5a2e', '#2f4a28', '#3d5f33', '#28401f'];
  kit.clouds(S, { height: 420, coverage: .4, scale: .0026, thickness: 40 });
  kit.rays(S, { strength: .45 });
  const rig = kit.shots(S, [
    { pos: [-230, 85, 240], look: [60, 0, -60], fov: 40 },
    { pos: [-470, 370, 620], look: [80, 0, -140], fov: 44, log: true, ease: 'glide', hold: .25 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  let last = -1;

  return {
    enter() { cue.reset(); last = -1; },
    update(state) {
      rig.pose(state);
      const grow = kit.smooth(((state.p[0] ?? 0) - .1) / .75), up = kit.smooth(state.p[1] ?? 0), g = Math.max(grow, (state.p[1] ?? 0) > 0 ? 1 : 0);
      kit.tick(S, state, Math.max(grow * .6, up));
      land.set('shareMix', g * .92);
      if (Math.abs(g - last) > .002) {
        last = g;
        forest.apply(i => { if (!keep[i]) return { s: 0, h: 0 }; const k = kit.smooth((g * 1.25 - front[i]) / .25); return { s: base[i].s * k, h: base[i].h * k, tint: tints[(i * 7) % 6] }; });
      }
      cue.update(state, [[grow > .2, 'rise', { gain: .25 }], [grow > .8, 'shimmer', { gain: .35 }], [up > .6, 'bell', { gain: .28 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .25 + .4 * up); ctx.audio.param('hum', .1 + .25 * grow); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
