// Scene "north": a snowy valley under a cold night sky with houses scattered over its floor. Beat 1: a village of
// `village` houses lights up one by one (the German field test). Beat 2: the camera pulls back and up over the whole
// valley while lights switch on in bands until `share` of all houses glow (the Norwegian share).
// options: village (count of houses in the near village), share (0..1 of all houses lit in beat 2)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'night', fov: 40, near: .5, far: 2600, fog: .0007, fogFall: .008, sun: [158, 16], key: [158, 22] });
  S.shared.keyC.value.set('#8ea6d4').multiplyScalar(.55);   // moonlight: cool and soft
  S.shared.sunC.value.set('#c9d6ff');
  S.shared.fillC.value.set('#22324f');
  S.pal.post = { ...S.pal.post, exposure: .92, contrast: 1.16, bloom: .7, threshold: .85 };
  kit.sky(S, { cirrus: .3 });
  const land = kit.terrain(S, { valley: 175, height: 150, seed: 3, farms: false, snow: 1, snowline: .2, grass: '#4f5b49', rock: '#4a4c58' });
  const clump = (x, z) => Math.sin(x * .03 + Math.sin(z * .019) * 2) * Math.sin(z * .025 + Math.cos(x * .015) * 2);
  kit.scatter(S, land, { count: 3200, area: [-480, 480, -520, 360], shape: 'pine', tint: '#16211c', size: [5, 12, 5], seed: 8,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 175; return r > .5 && r < 2.3 && h > 2 && h < 85 && clump(x, z) > .1; } });
  kit.clouds(S, { height: 320, coverage: .3, scale: .0028, thickness: 30 });

  // Houses: the village near the camera and hamlets spread over the valley floor.
  const N = Math.max(1, Math.round(o.village || 49)), share = Number.isFinite(o.share) ? o.share : .6;
  const Vc = [38, -40];
  let seed = 7; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const spots = [], free = (x, z, d) => spots.every(([a, , c]) => Math.hypot(a - x, c - z) > d);
  for (let k = 0; spots.length < N && k < 5000; k++) { const a = rnd() * 6.283, r = 6 + 50 * Math.sqrt(rnd()), x = Vc[0] + Math.cos(a) * r, z = Vc[1] + Math.sin(a) * r * .8;
    if (free(x, z, 13)) spots.push([x, land.heightAt(x, z) - .2, z]); }
  const hamlets = Array.from({ length: 70 }, () => { const a = rnd() * 6.283, r = 40 + 150 * Math.sqrt(rnd()); return [Math.cos(a) * r * 1.1 - 10, Math.sin(a) * r * .85 - 30]; })
    .filter(([x, z]) => Math.hypot(x, z * 1.25) / 175 < .9 && Math.hypot(x - Vc[0], z - Vc[1]) > 75 && Math.hypot(x - Vc[0] - 74, z - Vc[1] - 92) > 70);
  for (const [hx, hz] of hamlets) { const n = 4 + Math.floor(rnd() * 12);
    for (let j = 0, k = 0; j < n && k < 60; k++) { const x = hx + (rnd() - .5) * 46, z = hz + (rnd() - .5) * 40, h = land.heightAt(x, z);
      if (h < 9 && free(x, z, 12)) { spots.push([x, h - .2, z]); j++; } } }
  const total = spots.length;
  // Trees between the houses of the village and along the hamlets, so the houses stand in a landscape, not on a floor.
  kit.scatter(S, land, { count: 420, area: [Vc[0] - 80, Vc[0] + 80, Vc[1] - 70, Vc[1] + 70], shape: 'pine', tint: '#18241e', size: [3.6, 9, 3.6], seed: 12,
    where: (x, z, h) => h < 12 && spots.every(([a, , c]) => Math.hypot(a - x, c - z) > 7.5) && Math.hypot(x - Vc[0] - 74, z - Vc[1] - 92) > 40 });
  const rank = spots.map((_, i) => i < N ? -1 : rnd());   // the village is always lit; the others light up by rank
  const dist = spots.map(([x, , z]) => Math.hypot(x - Vc[0], z - Vc[1]));
  const maxD = Math.max(...dist), order = spots.map((_, i) => i).filter(i => i >= N).sort((a, b) => rank[a] - rank[b]);
  const litOthers = new Set(order.slice(0, Math.max(0, Math.round(share * total) - N)));
  // Houses with snow on their roofs; the light comes from window strips set into the walls (same index, same turn as the house).
  kit.field(S, { layout: spots, shape: 'house', size: [7.5, 6.2, 6.5], tint: '#5a5048', trunk: '#d5dbe6', rotate: true, ao: .35 });
  const across = kit.field(S, { layout: spots.map(([x, y, z]) => [x, y + 1.0, z]), shape: 'box', size: [7.62, 1.3, 1.1], tint: '#17130f', rotate: true });
  const along = kit.field(S, { layout: spots.map(([x, y, z]) => [x, y + 1.0, z]), shape: 'box', size: [1.3, 1.3, 5.95], tint: '#17130f', rotate: true });
  const houses = { apply: fn => { across.apply(fn); along.apply(fn); } };

  const rig = kit.shots(S, [
    { pos: [Vc[0] + 74, 40, Vc[1] + 92], look: [Vc[0] - 36, 4, Vc[1] - 18], fov: 38 },
    { pos: [Vc[0] + 300, 330, Vc[1] + 470], look: [-70, 0, -110], fov: 42, log: true, ease: 'glide', hold: .25 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, wide = kit.smooth(p1 * 1.3);
      kit.tick(S, state, Math.max(kit.smooth(p0 * 2), wide));
      houses.apply(i => {
        if (i < N) { const k = kit.smooth(p0 * 2.4 - .25 - (i / N) * 1.1); return { glow: 8 * k, tint: k > .01 ? '#ffb35c' : '#17130f' }; }
        const k = litOthers.has(i) ? kit.smooth(p1 * 2.2 - .35 - (dist[i] / maxD) * 1.2) : 0;
        return { glow: 8 * k, tint: k > .01 ? '#ffb35c' : '#17130f' };
      });
      cue.update(state, [[p0 > .3, 'shimmer', { gain: .3 }], [p1 > .1, 'rise', { gain: .3 }], [p1 > .7, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .35 + .25 * wide); ctx.audio.param('hum', .1 + .25 * wide); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
