// doubling: coin stacks every 10 years (1, 2, 4, 8, 15) -> time bars vs money blocks (last 10 years beat the first 30) -> late start ends with half.
(ctx, spec) => {
  const { kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'studio' });
  const F = kit.flat(S, { palette: o.palette || 'swiss' });
  const sm = kit.smooth, cl = kit.clamp;
  let p = [0, 0, 0], beatNow = 0;
  // a coin seen side-on: a red rounded slab with an ink outline; stacks count in €100 units (Isotype)
  const slab = (d, x, y, w, h, c = 'red', alpha = 1) => d.rect(x, y, w, h, c, { r: h / 2, outline: 'ink', lw: 4, alpha });
  const stack = (d, x, base, n, k, { w = 120, h = 26, step = 30, c = 'red' } = {}) => { const shown = n * cl(k);
    for (let i = 0; i < Math.ceil(shown); i++) { const f = cl(shown - i), drop = (1 - sm(f)) * 60; slab(d, x, base - (i + 1) * step - drop, w, h, c, sm(f)); } };

  // sheet 1: a 40-year timeline with stacks at every decade
  const XS = [140, 440, 740, 1040, 1340], N = [1, 2, 4, 8, 15], LAB = ['€100', '€197', '€387', '€761', '€1,497'];
  F.poster(d => {
    d.field('white'); const base = 900; d.rect(0, base + 8, 1920, 1080 - base - 8, 'ink');
    for (let yr = 0; yr <= 40; yr++) { const x = 200 + yr * 30; d.line(x, base + 8, x, base + (yr % 10 ? 26 : 46), 'white', { lw: yr % 10 ? 3 : 6 }); }
    XS.forEach((x, i) => { const k = sm((p[0] - .12 - i * .13) / .2);
      stack(d, x, base, N[i], k);
      d.text(LAB[i], x + 60, base - N[i] * 30 - 30, { size: 36, font: 'textBold', align: 'center', alpha: k });
      d.text(i * 10 + (i === 4 ? ' years' : ''), 200 + i * 300, base + 92, { size: 34, font: 'textMed', c: 'white', align: 'center' });
      if (i) d.text('×2', 50 + i * 300, base + 150, { size: 40, font: 'displayBold', c: 'red', align: 'center', alpha: k }); });
    d.slot(1510, 560, 340, 191.25, { tilt: -.02 });
  });
  // sheet 2: grey bar = time, coloured block = money earned in that time
  F.poster(d => {
    d.field('mint'); const k = sm((p[1] - .4) / .5), PX = 36, MK = 1.4;
    d.text('years 1–30', 140, 500, { size: 38, font: 'textBold' }); d.rect(140, 520, 30 * PX, 22, 'grey');
    d.block(140, 560, 661 * MK * k, 120, 'blue'); d.text('+€661', 170, 640, { size: 52, font: 'displayBold', c: 'white', alpha: sm((k - .6) / .3) });
    d.text('years 31–40', 140, 770, { size: 38, font: 'textBold' }); d.rect(140, 790, 10 * PX, 22, 'grey');
    d.block(140, 830, 736 * MK * k, 120, 'yellow'); d.text('+€736', 170, 910, { size: 52, font: 'displayBold', c: 'ink', alpha: sm((k - .6) / .3) });
    d.text('grey: time   colour: money', 140, 1030, { size: 30, font: 'textMed', c: 'ink' });
    d.slot(1470, 400, 380, 213.75, { tilt: .025 });
  });
  // sheet 3: two students, same €100 and rate; the late starter misses one doubling
  F.poster(d => {
    d.field('pink'); const base = 960, a = sm((p[2] - .3) / .4), b = sm((p[2] - .38) / .3), gap = sm((p[2] - .75) / .2);
    stack(d, 300, base, 15, a, { w: 240, h: 30, step: 34 }); stack(d, 700, base, 7.6, b, { w: 240, h: 30, step: 34 });
    d.line(270, base + 4, 980, base + 4, 'ink', { lw: 6 });
    if (gap > 0) d.rect(700, base - 15 * 34, 240, (15 - 7.6) * 34 - 4, 'pink', { outline: 'red', lw: 5, alpha: gap });
    d.text('€1,497', 420, base - 15 * 34 - 24, { size: 44, font: 'textBold', align: 'center', alpha: a });
    d.text('€761', 820, base - 7.6 * 34 - 24, { size: 44, font: 'textBold', align: 'center', alpha: b });
    d.text('start at 20', 420, base + 60, { size: 34, font: 'textMed', align: 'center' }); d.text('start at 30', 820, base + 60, { size: 34, font: 'textMed', align: 'center' });
    d.text('both at 60', 1080, base + 60, { size: 34, font: 'textMed', c: 'grey' });
    d.text('½', 1300, 820, { size: 320, font: 'displayBold', c: 'red', alpha: gap });
  });

  const heroes = [{ x: 140, y: 430, w: 1320, h: 480 }, { x: 140, y: 480, w: 1040, h: 470 }, { x: 300, y: 430, w: 640, h: 540 }];
  kit.hero(S, () => heroes[Math.min(2, beatNow)]);
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  return {
    enter() { cue.reset(); },
    update(state) {
      p = [0, 1, 2].map(i => state.p[i] ?? 0); beatNow = state.beat;
      let z = 0; for (let i = 1; i < spec.beats.length; i++) z += kit.EASE.glide(((state.p[i] ?? 0) - .02) / .5);
      F.zoom = Math.min(z, 2); kit.tick(S, state, 0);
      cue.update(state, [...[0, 1, 2, 3, 4].map(i => [p[0] > .2 + i * .13, 'thud', { gain: .25 + i * .05 }]),
        [p[1] > .05, 'whoosh', { gain: .4 }], [p[1] > .6, 'paper', { gain: .4 }], [p[2] > .05, 'whoosh', { gain: .4 }], [p[2] > .8, 'thud', { gain: .4 }]]);
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
