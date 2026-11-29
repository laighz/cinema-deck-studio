// Scene "valley-land": one mountain valley of fields at golden hour stands for all farmland on Earth.
// mode "farm":   beat 1 the valley from high above; beat 2 a share of the fields turns rust red (livestock);
//                beat 3 a smaller share lights up amber (the calories that come back).
// mode "rewild": the same valley and the same camera start, the red fields from before; beat 1 the red share turns
//                to young forest while trees grow back over the valley floor; beat 2 a low glide over the treetops.
// options: mode, share (0..1), rise (0..1, farm mode), labels [share label, rise label], seed
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const rewild = o.mode === 'rewild';
  const S = kit.stage({ palette: 'gold', fov: 40, near: .5, far: 2600, fog: .0005, fogFall: .012, sun: [98, 13], key: [98, 19] });   // sun right of the view: ridges throw long shadows across the valley
  kit.sky(S, { cirrus: .55 });
  const RED = '#b8582c', FOREST = '#2e4a24';
  const startShare = .8;   // the livestock share shown in the farm scene, the starting state of the rewild scene
  const land = kit.terrain(S, { valley: 150, height: 110, seed: o.seed ?? 2, fieldSize: 8, lake: [70, -60, 34],
    share: rewild ? startShare : (o.share ?? .8), rise: o.rise ?? .17, shareTint: RED, riseTint: '#ffd27a' });
  kit.ocean(S, { level: .2, amp: .06, speed: .4 });
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2);
  kit.scatter(S, land, { count: 2600, area: [-420, 420, -420, 300], tint: '#2c4224', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .8 && r < 2.1 && h > 1.5 && h < 55 && clump(x, z) > .15; } });
  kit.scatter(S, land, { count: 500, area: [-200, 200, -200, 200], tint: '#35502a', size: [5, 7, 5], shape: 'tree', seed: 9,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .55 && r < 1.05 && h > 1.2 && h < 20 && clump(x * 1.7, z * 1.7) > .35; } });
  // Rewild: young forest over the valley floor, each tree with its own start so the forest spreads instead of popping.
  const regrow = rewild ? kit.scatter(S, land, { count: 5200, area: [-190, 190, -170, 150], tint: '#3c5a2c', size: [3.6, 6.5, 3.6], shape: 'tree', seed: 21,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; const lake = Math.hypot(x - 70, z + 60) < 40; return r < .78 && h < 6 && !lake; } }) : null;
  const seedOf = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const keep = Number.isFinite(o.share) ? o.share : .75;
  kit.clouds(S, { height: 260, coverage: .42, scale: .0035, thickness: 30 });
  kit.rays(S, { strength: .5 });
  const shareLabel = kit.label(S, o.labels?.[0], { size: 34, tint: S.pal.ink, font: 'display' });
  const riseLabel = kit.label(S, o.labels?.[1], { size: 34, tint: S.pal.ink, font: 'display' });
  const red = new THREE.Color(RED), forest = new THREE.Color(FOREST);
  const high = { pos: [-40, 150, 290], look: [10, 0, -60], fov: 42 };
  const rig = kit.shots(S, (rewild ? [
    high,
    { pos: [-80, 88, 200], look: [40, 30, -120], fov: 42, ease: 'inOut' },
    { pos: [-25, 22, 100], look: [40, 10, -90], fov: 38, via: [[-60, 50, 150]], ease: 'glide' },
  ] : [
    high,
    { pos: [-95, 62, 150], look: [20, 0, -40], fov: 40 },
    { pos: [-30, 14, 95], look: [30, 8, -80], fov: 38, via: [[-70, 34, 125]], ease: 'glide' },
  ]).slice(0, Math.max(1, spec.beats.length + (rewild ? 1 : 0))));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      if (rewild) {
        // beat 1 plays the first move (high → mid) while the forest grows; beat 2 glides low.
        const g = state.p[0] ?? 0, b2 = state.p[1] ?? 0;
        rig.pose({ ...state, p: [0, g, b2] });
        const grow = kit.smooth((g - .12) / .7), glide = kit.smooth(b2);
        kit.tick(S, state, Math.max(grow * .6, glide));
        land.set('shareMix', 1);
        land.set('share', startShare + (keep - startShare) * grow);
        land.uniforms.shareC.value.copy(red).lerp(forest, grow);
        land.set('riseMix', 0);
        regrow.apply(i => { if (seedOf(i * 5 + 3) > keep) return { s: 0, h: .001 }; const k = kit.smooth((grow * 1.35 - seedOf(i) * .35 - .02) * 2.2); return { s: (.55 + .5 * seedOf(i * 3 + 1)) * k, h: (.6 + .6 * seedOf(i * 7 + 2)) * k + .001 }; });
        cue.update(state, [[grow > .25, 'shimmer', { gain: .4 }], [glide > .5, 'bell', { gain: .3 }]]);
        if (state.dt > 0) { ctx.audio.param('wind', .2 + .2 * glide); ctx.audio.param('hum', .08 + .3 * grow); }
      } else {
        rig.pose(state);
        const open = kit.smooth(state.p[0] ?? 0), split = kit.smooth(state.p[1] ?? 0), glow = kit.smooth(state.p[2] ?? 0);
        kit.tick(S, state, Math.max(split, glow));
        land.set('shareMix', split); land.set('riseMix', glow);
        shareLabel.place([-10, 6, -10], split * kit.clamp(1 - glow * 2.5, 0, 1));
        riseLabel.place([10, 6, -30], glow);
        cue.update(state, [[open > .3, 'whoosh', { gain: .3 }], [split > .5, 'shimmer', { gain: .45 }], [glow > .5, 'bell', { gain: .3 }]]);
        if (state.dt > 0) { ctx.audio.param('wind', .25 + .3 * open); ctx.audio.param('hum', .1 + .3 * glow); }
      }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
