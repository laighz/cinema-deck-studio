// Template "crowd": a number you can walk through (render.how "crowd"). 1 unit = 1 m.
// Beat 1: one of them, large enough to know it. Beat 2: the camera rises and the same thing goes on to the horizon. Beat 3: a share of
// them changes, starting at the one you know, so the share is seen among the whole and not beside it; the wave runs out while the camera
// is still high, then it comes down and stands under the first one: the share has a face again.
// Use it for "so many", "one in five", "all of us". Make it yours: another object (lit windows, bicycles, chairs, graves, buses), another
// ground, another change (goes out, turns round, falls over, is gone). Say on screen what one of them stands for.
// options: share (0..1 of all of them) · count · label (what one stands for) · turned (colour of those that change)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth } = kit, o = spec.options || {}, N = clamp(o.count ?? 5200, 50, 9000), share = clamp(o.share ?? .2), turned = o.turned || '#d9641e';
  const S = kit.stage({ fov: 34, near: .4, far: 2600, fog: .0006, fogFall: .012, haze: 'sky', sun: [-146, 17], palette: { base: 'gold', key: '#ffd9a4', keyI: 4.4, fill: '#86a0cc', fillI: .62, bounce: .6, sky: ['#5b7fb0', '#b3c0cf', '#f7dcb4'], fog: '#c4cbd2', post: { exposure: 1.5, contrast: 1.26, lift: [-.02, -.02, -.02], vignette: .22, saturation: 1.1 } } });
  kit.sky(S, { real: true, cirrus: .4 });
  const land = kit.terrain(S, { farms: false, valley: 170, height: 95, seed: 4 }), high = (x, z) => land.heightAt(x, z);

  // the one everybody meets first, in a clearing with room around it, and all the others in loose groups
  const AT = [7, high(7, 0) - .1, 0], TALL = 8.5, one = kit.models(S, 'tree', [[...AT, .4]], { height: TALL, vary: 0, far: 0, part: o.part, variants: ['^tree4'], sway: .02 });
  const clump = (x, z) => Math.sin(x * .043 + Math.sin(z * .021) * 2) * Math.sin(z * .037 + Math.cos(x * .017) * 2);
  const places = []; for (let k = 1; places.length < N && k < N * 40; k++) { const a = Math.sin(k * 12.9898) * 43758.5453, b = Math.sin(k * 78.233) * 12345.6789, u = a - Math.floor(a), v = b - Math.floor(b), d = 14 + 430 * v ** .62, w = (u - .5) * 2.5, x = AT[0] - 40 * v + Math.sin(w) * d, z = AT[2] + 6 - Math.cos(w) * d;
    if (Math.hypot(x - AT[0], z - AT[2]) < 16 || clump(x, z) < -.35 - .3 * u) continue; const h = high(x, z); if (h > 80) continue; places.push([x, h - .2, z, u * 6.283, .72 + .5 * ((k * .618) % 1)]); }
  const rest = kit.models(S, 'tree', places, { height: 7.4, vary: 0, variants: true, sway: .02 });
  // who changes: exactly the share, spread evenly; when: the wave runs outward from the first one
  const rank = places.map((_, i) => (i * .6180339887) % 1), far = places.map(p => Math.hypot(p[0] - AT[0], p[2] - AT[2])), last = Math.max(...far), Ca = new THREE.Color(), hues = [-.018, -.006, .008, .02].map(d => { Ca.set(turned); const q = Ca.getHSL({}); return '#' + new THREE.Color().setHSL((q.h + d + 1) % 1, q.s, q.l).getHexString(); });

  kit.shadows(S, { center: [AT[0], AT[1], 0], radius: 34, size: 4096, sun: .03 }); kit.dof(S, { aperture: 1 }); kit.rays(S, { strength: .1 });
  const tree = new THREE.Box3(new THREE.Vector3(AT[0] - 3.4, AT[1], -3), new THREE.Vector3(AT[0] + 3.4, AT[1] + TALL, 3)), all = new THREE.Box3(new THREE.Vector3(-90, 0, -210), new THREE.Vector3(90, 14, -20)); let wide = false;
  kit.hero(S, () => wide ? all : tree); const tag = o.label ? kit.label(S, o.label, { size: 36, tint: '#f4efe4' }) : null;
  const eye = (x, y, z) => [x, high(x, z) + y, z], rig = kit.shots(S, [
    { pos: eye(-3, 1.3, 20), look: [2.2, AT[1] + 5.5, 0], fov: 34, aperture: .35 },
    { pos: eye(-7, 15, 34), look: [3, 15.5, -40], fov: 40, ease: 'glide', start: .06, hold: .2, aperture: .12 },
    { pos: eye(-.5, 1.5, 12.5), look: [3.4, AT[1] + 5.6, -20], fov: 45, ease: 'glide', start: .3, hold: .12, aperture: .2 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues(); let seen = -1;

  return {
    enter() { cues.reset(); },
    update(s) {
      const p2 = s.p[2] ?? 0, wave = p2 * 1.7; wide = s.beat === 1 || (s.beat > 1 && p2 < .6);
      if (wave !== seen) { seen = wave; const on = (d, r) => r < share ? smooth(clamp((wave - d / last) / .12)) : 0, paint = (k, i) => k > .02 ? { tint: hues[i % 4], s: 1 - .06 * Math.sin(k * Math.PI) } : {}; one.apply(() => share > 0 ? paint(on(0, 0), 1) : {}); rest.apply(i => paint(on(far[i], rank[i]), i)); }
      rig.pose(s); captions.update(s); tag?.place([AT[0] + .4, AT[1] + TALL + .7, 0], smooth(clamp(((s.p[0] ?? 0) - .55) / .3)) * (1 - smooth(clamp((s.p[1] ?? 0) / .12))));
      cues.update(s, [[(s.p[1] ?? 0) > .1, 'gust', { gain: .5 }], ...[0, 1, 2, 3].map(i => [wave > .05 + i * .22, 'shimmer', { gain: .5 - i * .08, pitch: 1 + i * .12 }])]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
