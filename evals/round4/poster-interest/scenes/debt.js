// debt: the poster goes dark; a red credit card at 21.2 % -> red stacks double every 3.4 years next to a small savings stack -> the red €100 coin returns beside "72 ÷ [ ]".
(ctx, spec) => {
  const { kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'studio' });
  const F = kit.flat(S, { palette: o.palette || 'night' });
  const sm = kit.smooth, cl = kit.clamp;
  let p = [0, 0, 0], beatNow = 0, time = 0;
  const slab = (d, x, y, w, h, c = 'red', alpha = 1) => d.rect(x, y, w, h, c, { r: h / 2, outline: '#0b0c10', lw: 4, alpha });
  const stack = (d, x, base, n, k, { w = 170, h = 44, step = 52, c = 'red' } = {}) => { const shown = n * cl(k);
    for (let i = 0; i < Math.ceil(shown); i++) { const f = cl(shown - i), drop = (1 - sm(f)) * 60; slab(d, x, base - (i + 1) * step - drop, w, h, c, sm(f)); } };

  // sheet 1: a red card slides in on the dark sheet
  F.poster(d => {
    d.field('paper'); const k = sm((p[0] - .1) / .5), x = 1040 + (1 - k) * 900;
    d.rect(x + 18, 438, 760, 480, '#000000', { r: 40, alpha: .35 });
    d.rect(x, 420, 760, 480, 'red', { r: 40 });
    d.rect(x + 70, 520, 130, 96, 'yellow', { r: 14 }); d.line(x + 70, 568, x + 200, 568, '#0b0c10', { lw: 3 }); d.line(x + 135, 520, x + 135, 616, '#0b0c10', { lw: 3 });
    for (let g = 0; g < 4; g++) for (let j = 0; j < 4; j++) d.circle(x + 80 + g * 160 + j * 28, 720, 9, 'white');
    d.text('APR', x + 70, 840, { size: 44, font: 'monoMed', c: 'white' }); d.text('21.2 %', x + 690, 850, { size: 110, font: 'displayBold', c: 'white', align: 'right' });
    d.slot(110, 640, 600, 337.5, { tilt: .02 });
  });
  // sheet 2: ten years on one timeline: red debt doubles at 3.4, 6.8, 10.2 years; savings at 7 % has barely doubled once
  const XS = [140, 487, 834, 1180], N = [1, 2, 4, 8];
  F.poster(d => {
    d.field('#1b1e26'); const base = 900;
    d.line(120, base + 8, 1520, base + 8, 'white', { lw: 6 });
    for (let yr = 0; yr <= 10; yr++) { const x = 215 + yr * 102; d.line(x, base + 8, x, base + 30, 'white', { lw: 3 }); }
    XS.forEach((x, i) => { const k = sm((p[1] - .35 - i * .12) / .16);
      stack(d, x, base, N[i], k);
      d.text(['0', '3.4', '6.8', '10.2 years'][i], x + 75, base + 80, { size: 34, font: 'textMed', c: 'white', align: 'center' });
      if (i) d.text('×2', x - 98, base - 40, { size: 40, font: 'displayBold', c: 'red', align: 'center', alpha: k }); });
    const s = sm((p[1] - .85) / .12); stack(d, 1370, base, 2, s, { c: 'mint' });
    d.text('savings\nat 7 %', 1455, base - 170, { size: 30, font: 'textMed', c: 'mint', align: 'center', alpha: s });
    d.slot(1590, 600, 290, 163.125, { tilt: -.02 });
  });
  // sheet 3: the red coin from the first sheet comes back next to the division the audience does tonight
  F.poster(d => {
    d.field('paper'); const k = sm((p[2] - .3) / .4), blink = .8 + .2 * Math.cos(time * 3.2);
    const r = 230, x = 560, y = 680 + (1 - k) * 40;
    d.circle(x + 14, y + 18, r, '#000000', { alpha: .35 }); d.circle(x, y, r, 'red', { stroke: '#0b0c10', lw: 7 });
    d.circle(x, y, r * .8, null, { stroke: '#0b0c10', lw: 3 }); d.text('€100', x, y + r * .17, { size: r * .48, font: 'displayBold', c: 'white', align: 'center' });
    d.text('72 ÷', 860, 760, { size: 200, font: 'displayBold', c: 'white', alpha: k });
    d.rect(1440, 600, 330, 190, 'paper', { r: 18, outline: 'yellow', lw: 8, alpha: k * blink });
    d.text('your rate', 1605, 715, { size: 44, font: 'textMed', c: 'yellow', align: 'center', alpha: k * blink });
    d.text('= years until it doubles', 865, 900, { size: 58, font: 'textMed', c: 'white', alpha: k });
  });

  const heroes = [{ x: 1040, y: 420, w: 760, h: 480 }, { x: 140, y: 460, w: 1400, h: 440 }, { x: 330, y: 450, w: 1440, h: 460 }];
  kit.hero(S, () => heroes[Math.min(2, beatNow)]);
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  return {
    enter() { cue.reset(); },
    update(state) {
      p = [0, 1, 2].map(i => state.p[i] ?? 0); beatNow = state.beat; time = state.t;
      let z = 0; for (let i = 1; i < spec.beats.length; i++) z += kit.EASE.glide(((state.p[i] ?? 0) - .02) / .5);
      F.zoom = Math.min(z, 2); kit.tick(S, state, 0);
      cue.update(state, [[p[0] > .45, 'thud', { gain: .5 }], [p[1] > .05, 'whoosh', { gain: .4 }], ...[0, 1, 2, 3].map(i => [p[1] > .45 + i * .12, 'thud', { gain: .3 + i * .06 }]),
        [p[2] > .05, 'whoosh', { gain: .4 }], [p[2] > .6, 'bell', { gain: .4 }]]);
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
