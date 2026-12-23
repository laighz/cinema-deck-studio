// Template "place": a thing where it stands, outdoors (render.how "landscape" or "scanned"). 1 unit = 1 m.
// Beat 1: near the ground, the thing large, its place out of focus behind it. Beat 2: the camera steps back and the place gets room.
// Beat 3: the camera stands, the day goes on: the sun sinks, the shadow runs out over the lawn. Time has passed and nobody had to say it.
// Use it for "out there", "every day", "for years", "nobody comes". Make it yours: what stands there (a bench, a bicycle, a goal, a school
// bus), which trees, which season (snow: 1), and what the day does to it. The light always changes something the caption speaks about.
// options: hours (0..1, how far the day goes in beat 3) · kind ('tree' | 'pine' | 'shrub': what grows in the land around; the wood behind the house is pine or tree) · snow (0..1)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, day = clamp(o.hours ?? 1), wood = o.kind === 'pine' ? 'pine' : 'tree';
  const S = kit.stage({ fov: 36, near: .1, far: 2600, fog: .0005, fogFall: .012, haze: 'sky', sun: [-48, 34], palette: { base: 'gold', key: '#ffe6c4', keyI: 4.2, fill: '#8fb0dc', fillI: .75, bounce: .8, fog: '#c4d0dc', post: { exposure: o.snow ? .88 : 1.3, contrast: 1.22, vignette: .22, saturation: 1.08 } } });
  const yard = kit.outside(S, { kind: o.kind || 'tree', snow: o.snow || 0, grass: o.snow ? 0 : 8, room: 52, seed: 5 });

  // The hero is white, so it stands before shade: a dark wood close behind it. In front of the lens a tree out of focus: the eye looks in from somewhere (not in snow: white on white is a smudge).
  const wild = k => { const v = Math.sin(k * 12.9898) * 43758.5453; return v - Math.floor(v); }, rows = Array.from({ length: 34 }, (_, i) => { const a = -.95 + 1.9 * (i % 17) / 16, d = i < 17 ? 21 : 30; return [Math.sin(a) * d * 1.5 + 4 * (wild(i) - .5), 0, -Math.cos(a) * d + 5 * (wild(i + 50) - .5), wild(i + 9) * 6.28, .95 + .5 * wild(i + 70)]; });
  kit.models(S, wood, rows, { height: 11, vary: 0, variants: true, lift: .62, sway: .02 });
  if (!o.snow) kit.models(S, wood, [[-6.3, -2.2, 33.5, .6, 1], [19.8, -2.6, 31, 2.2, 1]], { height: 9, vary: 0, variants: true, lift: .55, sway: .03 });

  const one = kit.model(S, 'house', { height: 7, at: [0, 0, 0], rotY: -.5 }), body = new THREE.Box3().setFromObject(one);
  kit.shadows(S, { center: [0, 0, 0], radius: 26, size: 4096, sun: .025 }); kit.dof(S, { aperture: 1 }); kit.rays(S, { strength: .12 }); kit.hero(S, body);
  const rig = kit.shots(S, [
    { pos: [-3, .5, 17], look: [-3.4, 4.6, 0], fov: 38, aperture: .3 },
    { pos: [-13, 2.4, 40], look: [-3.5, 5.6, 0], fov: 30, ease: 'glide', start: .04, focus: 41, aperture: .5 },
    { pos: [15, 4, 38], look: [2.5, 5.2, 0], fov: 30, ease: 'glide', start: .02, focus: 40, aperture: .3 },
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
