// Template "valley": land that can be counted (render.how "landscape"). 1 unit is about 3 m: a tree is a tenth of a field wide.
// Beat 1: just above the crowns at the edge of the fields, low sun, long shadows: it is a place. Beat 2: the camera rises until the plots can be
// counted, and the share ripens, plot after plot, from the far end towards us. Beat 3: down again to the lane; a smaller share comes into flower.
// Use it for shares of land, area, water, harvest, "all the ground we have". Make it yours: what grows or stands there, the season (snow: 1), what the
// share turns into. Two colours of the land itself and one accent; a plot that glows like a screen is a chart on a lawn.
// options: share (0..1, plots that ripen in beat 2) · rise (0..1, plots in flower in beat 3; they lie inside the share when rise <= share) ·
//          shareTint · riseTint · labels [share label, rise label] · seed · farms (false: meadow) · snow (0..1)
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth } = kit, o = spec.options || {};
  const S = kit.stage({ fov: 34, near: .3, far: 2600, fog: .0011, fogFall: .010, haze: 'sky', sun: [-112, 13], palette: { base: 'gold', key: '#ffdca8', keyI: 4.4, fill: '#86a0cc', fillI: .62, bounce: .6, fog: '#c4cbd2', post: { exposure: o.snow ? .95 : 1.46, contrast: 1.34, lift: [-.02, -.02, -.02], vignette: .22, saturation: 1.02 } } });
  kit.sky(S, { real: true, cirrus: .45 });
  const land = kit.terrain(S, { valley: 210, height: 120, seed: o.seed ?? 2, fieldSize: 9, reach: 1.35, farms: o.farms ?? true, snow: o.snow ?? 0, snowline: .7, grass: '#4f5c33', fieldA: '#5f7a34', fieldB: '#a98f4e',
    share: o.share ?? .6, rise: o.rise ?? .2, shareTint: o.shareTint || '#d9a441', riseTint: o.riseTint || '#c23a22', riseGlow: 0, from: [30, -230] });
  const high = (x, z) => land.heightAt(x, z), wild = k => { const v = Math.sin(k * 12.9898) * 43758.5453; return v - Math.floor(v); };

  // Woods on the slopes in clumps, single trees and short rows between the plots. All small, many: they are what the eye measures the fields with.
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2), woods = [], single = [], N = 8600;
  for (let k = 1; woods.length < N && k < N * 22; k++) { const x = 760 * (wild(k) - .5), z = 560 * (wild(k + .37) - .72), r = Math.hypot(x, z * 1.25) / 210, h = high(x, z); if (r < .86 || h < 1.5 || h > 74 || clump(x, z) < .22 - .1 * wild(k + .11)) continue; woods.push([x, h - .2, z, wild(k + .7) * 6.283, .7 + .6 * wild(k + .9)]); }
  for (let k = 1; single.length < 620 && k < 9000; k++) { const a = wild(k * 1.7) * 6.283, d = 235 * Math.sqrt(wild(k * 2.3)), x = Math.cos(a) * d, z = Math.sin(a) * d, row = 1 + Math.floor(5 * wild(k * 3.1) ** 2), b = .35 + 1.571 * Math.round(wild(k * 4.1)); for (let j = 0; j < row; j++) { const u = x + Math.cos(b) * j * 3.4, v = z + Math.sin(b) * j * 3.4; single.push([u, high(u, v) - .1, v, wild(k + j) * 6.283, .7 + .55 * wild(k * 5 + j)]); } }
  kit.models(S, 'pine', woods.filter((_, i) => i % 3), { height: 4.4, vary: 0, lift: .9, sway: .01 });
  kit.models(S, 'tree', [...woods.filter((_, i) => i % 3 === 0), ...single], { height: 3.7, vary: 0, variants: true, sway: .01 });
  // a hamlet: three or four roofs tell the scale faster than any number
  kit.models(S, 'house', [[-34, 0, -22, .4, 1], [-28, 0, -30, 1.9, .8], [-40, 0, -31, -.7, .9], [52, 0, -96, .2, 1], [59, 0, -101, 1.3, .85]].map(([x, , z, r, s]) => [x, high(x, z) - .05, z, r, s]), { height: 2.7, vary: 0 });

  kit.shadows(S, { center: [0, 2, -10], radius: 150, size: 4096, sun: .02 }); kit.rays(S, { strength: .12 }); kit.dof(S, { aperture: 1 });
  const fields = new THREE.Box3(new THREE.Vector3(-110, 0, -140), new THREE.Vector3(110, 6, 60)); kit.hero(S, () => fields);
  const tags = [0, 1].map(i => o.labels?.[i] ? kit.label(S, o.labels[i], { size: 36, tint: '#f6f0e2' }) : null);
  const eye = (x, y, z) => [x, high(x, z) + y, z], rig = kit.shots(S, [
    { pos: eye(-26, 6.5, 118), look: [6, 15, -60], fov: 35, aperture: .1 },
    { pos: eye(-46, 74, 176), look: [6, 6, -36], fov: 36, ease: 'glide', start: .02, hold: .1, aperture: 0 },
    { pos: eye(18, 5, 66), look: [-14, 11.5, -60], fov: 38, ease: 'glide', start: .04, aperture: .1 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues();

  return {
    enter() { cues.reset(); },
    update(s) {
      const a = clamp(((s.p[1] ?? 0) - .25) / .7), b = clamp(((s.p[2] ?? 0) - .3) / .65); rig.pose(s); captions.update(s);
      land.set('shareMix', a); land.set('riseMix', b);
      tags[0]?.place([0, 12, -60], smooth((a - .85) / .15) * (1 - smooth(clamp((s.p[2] ?? 0) / .1)))); tags[1]?.place([-8, 6, -10], smooth((b - .85) / .15));
      cues.update(s, [[(s.p[1] ?? 0) > .05, 'gust', { gain: .5 }], ...[0, 1, 2].map(i => [a > .1 + i * .3, 'shimmer', { gain: .45, pitch: 1 + i * .12 }]), [b > .3, 'swell', { gain: .35 }]]);
      if (s.dt > 0) ctx.audio.param('wind', .3 + .25 * smooth(s.p[1] ?? 0));
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
