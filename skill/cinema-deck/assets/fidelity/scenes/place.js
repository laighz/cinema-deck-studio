// Template "place": a thing where it stands, outdoors (render.how "landscape" or "scanned"). 1 unit = 1 m.
// Beat 1: near the ground, the thing large, its place out of focus behind it. Beat 2: the camera steps back and the place gets room.
// Beat 3: the camera stands, the day goes on: the sun sinks, the shadow runs out over the lawn. Time has passed and nobody had to say it.
// Use it for "out there", "every day", "for years", "nobody comes". Make it yours: what stands there (a bench, a bicycle, a goal, a school
// bus), which trees, which season (snow: 1), and what the day does to it. The light always changes something the caption speaks about.
// options: hours (0..1, how far the day goes in beat 3) · kind ('tree' | 'pine' | 'shrub') · snow (0..1)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, day = clamp(o.hours ?? 1);
  const S = kit.stage({ fov: 36, near: .1, far: 2600, fog: .0005, fogFall: .012, haze: 'sky', sun: [-48, 34], palette: { base: 'gold', key: '#ffe6c4', keyI: 4.2, fill: '#8fb0dc', fillI: .75, bounce: .8, fog: '#c4d0dc', post: { exposure: 1.3, contrast: 1.22, vignette: .22, saturation: 1.08 } } });
  const yard = kit.outside(S, { kind: o.kind || 'tree', snow: o.snow || 0, grass: o.snow ? 0 : 8, room: 30, seed: 5 });

  const one = kit.model(S, 'house', { height: 7, at: [0, 0, 0], rotY: -.5 }), body = new THREE.Box3().setFromObject(one);
  kit.shadows(S, { center: [0, 0, 0], radius: 26, size: 4096, sun: .025 }); kit.dof(S, { aperture: 1 }); kit.rays(S, { strength: .12 }); kit.hero(S, body);
  const rig = kit.shots(S, [
    { pos: [-3, .5, 17], look: [-3.4, 4.6, 0], fov: 38, aperture: .3 },
    { pos: [18, 15, 62], look: [-4, 8, 0], fov: 34, ease: 'glide', start: .04, aperture: .1 },
    { pos: [16, 5, 40], look: [4, 5.4, 0], fov: 34, ease: 'glide', start: .02, aperture: .08 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues(), sun = S.shared.sunDir.value;
  // with a real sky the sun alone decides the light: move it, and sky, shadows, haze and exposure follow
  const at = k => { const az = lerp(-48, -98, k) / 57.29578, el = lerp(34, 8, k) / 57.29578; sun.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); };

  return {
    enter() { cues.reset(); },
    update(s) {
      const k = smooth(clamp(((s.p[2] ?? 0) - .06) / .8)) * day; at(k); rig.pose(s); captions.update(s);
      cues.update(s, [[(s.p[1] ?? 0) > .1, 'gust', { gain: .4 }], [k > .55, 'swell', { gain: .35 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
