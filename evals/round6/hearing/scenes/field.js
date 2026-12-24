// The study, one figure per person: 25 with earplugs (left), 26 without (right). 1 unit = 1 m.
// Beat 1: they stand up in two groups behind their signs. Beat 2: the stage behind them plays and they dance. Beat 3: the ones with hearing loss turn red, 2 and 11.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit;
  const S = kit.stage({ fov: 34, near: .3, far: 900, fog: .0018, fogFall: .02, haze: 'sky', sun: [-62, 26], palette: { base: 'gold', key: '#ffe2b0', keyI: 3.2, fill: '#a9c2e8', fillI: 1.0, bounce: .9, sky: ['#4f86c9', '#a9c6e4', '#f6e3bd'], fog: '#cfd8df', ink: '#14202c', post: { exposure: .72, contrast: 1.35, vignette: .2, saturation: 1.12 } } });
  kit.sky(S, { real: false, cirrus: .5 });
  kit.ground(S, 'meadow', { size: 7, stain: .6, tint: '#4f7a33', mix: .65 });
  kit.shadows(S, { center: [0, 0, -4], radius: 24, size: 4096, sun: .03 }); kit.ao(S, { radius: .35 }); kit.dof(S, { aperture: 1 });
  kit.model(S, 'stage', { height: 9, at: [15, 0, -33], tint: '#232936', mix: .95, lift: .3, rough: .6 });
  for (const x of [4, 6.5, 19, 22]) kit.model(S, 'pine', { height: 6 + Math.abs(x) % 3, at: [x * 1.5, 0, -28 - Math.abs(x) * .3] });

  const group = (n, cx) => Array.from({ length: n }, (_, i) => { const col = i % 6, row = Math.floor(i / 6), j = Math.sin(i * 91.7) * .5; return [cx + (col - 2.5) * 1.45 + (row % 2) * .5 + j * .25, 0, -row * 1.75 + j * .3, (i * 37 % 9 - 4) * .07]; });
  const A = group(25, -5.6), B = group(26, 5.6), all = [...A, ...B];
  const dolls = kit.models(S, 'doll', all, { height: 1.95, vary: .05, far: 0 });
  // who lost hearing for a while: 2 of the 25 and 11 of the 26, spread through each group, turning one after another
  const hit = new Map(); [8, 19].forEach((i, k) => hit.set(i, k)); [1, 3, 6, 8, 10, 13, 15, 18, 20, 22, 25].forEach((i, k) => hit.set(25 + i, k + 2));
  const sign = (x, a, b) => { const q = kit.print(S, { size: [3.8, 1.25], px: 900, grain: 4, tint: '#fbf6ea' }, (g, w, h, font) => { g.fillStyle = '#14202c'; g.textAlign = 'center'; g.font = font('anton', h * .5); g.fillText(a, w / 2, h * .57); g.font = font('monoMed', h * .2); g.fillText(b, w / 2, h * .86); }); q.mesh.position.set(x, .75, 2.7); q.mesh.rotation.set(-.32, 0, 0); return q; };
  sign(-5.6, 'EARPLUGS', '25 PEOPLE'); sign(5.6, 'NONE', '26 PEOPLE');
  const plugs = kit.model(S, 'plugs', { size: .9, at: [-7.9, .02, 3.6], rotY: .4, tint: '#ff7a14', mix: .96, soft: .7 });

  const rig = kit.shots(S, [
    { pos: [0, 6.0, 16.5], look: [0, 3.0, -4], fov: 38, aperture: .1 },
    { pos: [-2.4, 6.6, 16], look: [0, 3.0, -4], fov: 38, ease: 'glide', aperture: .1 },
    { pos: [0, 7.6, 14.5], look: [0, 3.0, -3], fov: 42, ease: 'glide', start: .02, hold: .35, aperture: .06 },
  ]);
  kit.hero(S, () => new THREE.Box3(new THREE.Vector3(-9.5, 0, -7), new THREE.Vector3(9.5, 1.9, 1)));
  const captions = kit.captions(S, spec.beats, { ink: 'dark' }), cues = kit.cues(), RED = '#e0001e', box = new THREE.Box3();

  return {
    enter() { cues.reset(); },
    update(s) {
      const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0, music = smooth(clamp(p1 / .25)) * (1 - smooth(clamp(p2 / .15)));
      dolls.apply(i => { const up = smooth(clamp((p0 - .08 - (i % 7) * .025 - (i % 25) * .012) / .2)), k = hit.get(i), red = k === undefined ? 0 : smooth(clamp((p2 - .1 - k * .03) / .06));
        const bob = music * Math.abs(Math.sin(s.t * 6.3 + i * 1.7)) * .16;
        return { s: up, y: bob + red * Math.sin(red * Math.PI) * .5, lean: red * .32, rotY: music * .25 * Math.sin(s.t * 3.1 + i), tint: red > .5 ? RED : '#6d7580' }; });
      rig.pose(s); captions.update(s);
      cues.update(s, [[p0 > .2, 'rustle', { gain: .6 }], [p1 > .1, 'thud', { gain: .7, pitch: .7 }], [p1 > .3, 'thud', { gain: .7, pitch: .7 }], ...[0, 1, 2, 3].map(i => [p2 > .14 + i * .09, 'pop', { gain: .6, pitch: 1 - i * .06 }])]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
