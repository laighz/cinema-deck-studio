// Scene "monoliths": every mammal on Earth on one scale, as three plaster monoliths on a misty morning meadow.
// Height = share of all mammal biomass (linear). Beat 1: the three blocks rise out of the ground.
// Beat 2: the camera tilts up the tallest (livestock). Beat 3: the camera drops to the small block (wild mammals),
// which takes the accent light while the giants go soft behind it.
// options: values [shares, same unit], labels [one per block], palette
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: o.palette || 'dawn', fov: 40, near: .3, far: 2600, fog: .0011, fogFall: .03, sun: [118, 9], key: [118, 15] });   // low morning sun from the right, long shadows toward the camera side
  S.shared.accent.value.set('#e2b04a');
  kit.sky(S, { cirrus: .6 });
  const land = kit.terrain(S, { valley: 260, height: 120, seed: 7, fieldSize: 10, grass: '#5f7343', share: 0, rise: 0, lake: [-120, -150, 50] });
  kit.ocean(S, { level: .2, amp: .05, speed: .3 });
  kit.scatter(S, land, { count: 1800, area: [-600, 600, -600, 200], tint: '#2f4628', size: [5, 12, 5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 260; return r > .7 && r < 2 && h > 2 && h < 70 && Math.sin(x * .02) * Math.sin(z * .025 + 1) > -.1; } });
  kit.clouds(S, { height: 320, coverage: .38, scale: .003, thickness: 30, steps: 10 });
  S.shared.cloudOn.value = 0;   // no cloud shadows: a moving dark band across the monoliths reads as a stripe, not as weather
  kit.rays(S, { strength: .45 });

  const values = Array.isArray(o.values) && o.values.every(Number.isFinite) ? o.values : [59, 36, 5];
  const top = Math.max(...values), k = 62 / top, W = 10;
  const spots = [[-34, -22], [4, -12], [24, 10]];   // tallest at the back left, the small one closest to the camera, right
  const place = values.map((_, i) => { const [x, z] = spots[i % spots.length]; return [x, land.heightAt(x, z) - .3, z]; });
  kit.shadows(S, { center: [4, 10, -4], radius: 60, soft: 2 });
  kit.dof(S, { aperture: 1, maxBlur: 14 });
  const blocks = values.map((v, i) => {
    const mat = kit.material(S, { tint: i === values.length - 1 ? '#efe6d2' : '#e3dccd', kind: 'plaster' });
    const m = new THREE.Mesh(kit.roundedBox(W, 1, W, .25).translate(0, .5, 0), mat); m.position.set(...place[i]); S.world.add(m); return m;
  });
  const labels = values.map((_, i) => kit.label(S, o.labels?.[i], { size: 34, tint: S.pal.ink, font: 'display' }));
  const small = place[values.length - 1], tall = place[0];
  const rig = kit.shots(S, [
    { pos: [16, 8, 104], look: [-2, 24, -6], fov: 44, aperture: 0 },
    { pos: [22, 5, 66], look: [-12, 46, -16], fov: 48, ease: 'inOut', aperture: 0 },
    { pos: [small[0] + 4, small[1] + 2.6, small[2] + 27], look: [small[0] - 9, small[1] + 7, small[2] - 4], fov: 38, via: [[30, 6, 52]], ease: 'glide', aperture: .9, focus: 30 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const grow = kit.smooth(((state.p[0] ?? 0) - .05) / .7), tilt = kit.smooth(state.p[1] ?? 0), wild = kit.smooth(state.p[2] ?? 0);
      kit.tick(S, state, wild);
      blocks.forEach((m, i) => {
        const g = kit.smooth((grow - i * .12) / (1 - i * .12 + 1e-6));
        m.scale.y = Math.max(.01, values[i] * k * g);
        const last = i === values.length - 1;
        m.material.uniforms.glow.value = last ? .45 * wild : 0;
        const show = last ? Math.max(kit.smooth(tilt * 2 - .6) * .6, wild) : kit.smooth(tilt * 2 - .4) * (1 - wild * .7);
        labels[i].place([place[i][0], place[i][1] + values[i] * k * g + (last ? 3 : 4), place[i][2]], show);
      });
      cue.update(state, [[grow > .3, 'thud', { gain: .55, pitch: .7 }], [tilt > .4, 'shimmer', { gain: .35 }], [wild > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .2 + .2 * tilt); ctx.audio.param('hum', .08 + .3 * wild); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
