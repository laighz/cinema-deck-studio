// seed: one red €100 coin on a yellow sheet -> 40 year bars and a rolling counter -> Isotype squares: most of it is interest on interest.
(ctx, spec) => {
  const { kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'studio' });
  const F = kit.flat(S, { palette: o.palette || 'bauhaus' });
  const sm = kit.smooth, cl = kit.clamp;
  let p = [0, 0, 0], beatNow = 0;
  const outBack = k => { k = cl(k); const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

  // the coin: a red disc with an ink rim and its value; reused as the callback in the last scene
  const coin = (d, x, y, r) => { d.circle(x + r * .06, y + r * .08, r, 'ink', { alpha: .22 }); d.circle(x, y, r, 'red', { stroke: 'ink', lw: Math.max(4, r * .03) });
    d.circle(x, y, r * .8, null, { stroke: 'ink', lw: Math.max(2, r * .012) }); d.text('€100', x, y + r * .17, { size: r * .48, font: 'displayBold', c: 'white', align: 'center' }); };

  // sheet 1: one coin drops onto the black ground band
  F.poster(d => {
    d.field('yellow'); d.rect(0, 880, 1920, 200, 'ink');
    const k = sm(((p[0]) - .08) / .5), y = -300 + (630 + 300) * outBack(k);
    // forty year marks around the coin: the time it will sit there
    for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + i / 40 * Math.PI * 2, rr = 245, on = sm((p[0] - .55 - i * .008) / .1);
      if (on > 0) d.circle(720 + Math.cos(a) * rr, y + Math.sin(a) * rr * .99, i % 10 ? 9 : 16, i % 10 ? 'ink' : 'red', { alpha: on }); }
    d.arc(720, y, 245, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sm((p[0] - .55) / .35), 'ink', { lw: 3, dash: [10, 12] });
    coin(d, 720, y, 200);
    d.cards(1560, 500, 300, 200, { n: 4, colors: ['blue', 'pink', 'white', 'mint'], spread: .6 });
    d.text('one deposit · year 0', 110, 990, { size: 40, font: 'textMed', c: 'white' });
    d.text('7 % a year', 1810, 990, { size: 40, font: 'textMed', c: 'yellow', align: 'right' });
    d.slot(1300, 470, 520, 292.5, { tilt: -.02 }); d.colorBar();
  });
  // sheet 2: forty year bars; the red foot of each bar is the original €100; a counter rolls to the 40-year value
  const BAR = { x: 140, step: 25.5, w: 18, base: 1000, k: .334 };
  F.poster(d => {
    d.field('pink'); const yrs = 40 * sm(((p[1]) - .3) / .62);
    for (let i = 0; i <= 40; i++) { const show = cl(yrs - i + 1); if (show <= 0) break;
      const v = 100 * 1.07 ** i, hgt = v * BAR.k * show, x = BAR.x + i * BAR.step;
      d.rect(x, BAR.base - hgt, BAR.w, hgt, 'blue'); d.rect(x, BAR.base - Math.min(hgt, 100 * BAR.k), BAR.w, Math.min(hgt, 100 * BAR.k), 'red'); }
    d.line(BAR.x - 10, BAR.base + 2, BAR.x + 40 * BAR.step + BAR.w + 10, BAR.base + 2, 'ink', { lw: 5 });
    d.text('year 0', BAR.x, 1050, { size: 30, font: 'textMed' }); d.text('year 40', BAR.x + 40 * BAR.step + BAR.w, 1050, { size: 30, font: 'textMed', align: 'right' });
    const val = yrs >= 39.999 ? 1497 : 100 * 1.07 ** yrs;
    d.text('€', 1200, 1000, { size: 130, font: 'displayBold', c: 'ink' });
    if (yrs >= 39.999 || yrs <= .001) d.text(yrs > 1 ? '1,497' : '100', 1290, 1000, { size: 130, font: 'displayBold' }); else d.counter(val, 1290, 1000, { size: 130 });
    d.text('red: your €100', 1205, 1050, { size: 30, font: 'textMed', c: 'red' });
    d.slot(1400, 110, 420, 236.25, { tilt: .025 });
  });
  // sheet 3: Isotype count in €100 squares: 1 red (deposit), 2.8 blue (simple interest), 11.2 yellow (interest on interest)
  const U = 120, G = 16, ST = U + G, BOT = 984;
  const column = (d, x, n, c, k) => { for (let i = 0; i < 4; i++) { const f = cl(Math.min(n - i, k * 4 - i)); if (f <= 0) continue; const hh = U * f;
    d.rect(x, BOT - i * ST - hh, U, hh, c, { outline: 'ink', lw: 4 }); } };
  F.poster(d => {
    d.field('mint'); const a = sm((p[2] - .22) / .18), b = sm((p[2] - .38) / .18), c = sm((p[2] - .52) / .4);
    column(d, 140, 1, 'red', a);
    column(d, 460, 2.8, 'blue', b);
    const yellow = 11.2 * c; for (let col = 0; col < 3; col++) column(d, 820 + col * ST, Math.min(4, yellow - col * 4), 'yellow', 1);
    d.text('your €100', 140, 1040, { size: 32, font: 'textMed' }); d.text('€280 simple\ninterest', 460, 1040, { size: 32, font: 'textMed', leading: 1.05 });
    d.text('€1,117 interest on interest', 820, 1040, { size: 32, font: 'textBold' });
    d.text('= €1,497', 1810, 760, { size: 120, font: 'displayBold', align: 'right', alpha: sm((p[2] - .8) / .15) });
    d.text('one square = €100', 1810, 840, { size: 34, font: 'textMed', align: 'right', alpha: sm((p[2] - .8) / .15) });
  });

  const heroes = [{ x: 475, y: 385, w: 490, h: 490 }, { x: 140, y: 500, w: 1040, h: 500 }, { x: 820, y: 440, w: 392, h: 544 }];
  kit.hero(S, () => heroes[Math.min(2, beatNow)]);
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  return {
    enter() { cue.reset(); },
    update(state) {
      p = [0, 1, 2].map(i => state.p[i] ?? 0); beatNow = state.beat;
      let z = 0; for (let i = 1; i < spec.beats.length; i++) z += kit.EASE.glide(((state.p[i] ?? 0) - .02) / .5);
      F.zoom = Math.min(z, 2); kit.tick(S, state, 0);
      cue.update(state, [[p[0] > .45, 'thud', { gain: .5 }], [p[1] > .05, 'whoosh', { gain: .4 }], [p[1] > .6, 'tick', { gain: .3 }], [p[1] > .9, 'tick', { gain: .35 }],
        [p[2] > .05, 'whoosh', { gain: .4 }], [p[2] > .3, 'thud', { gain: .3 }], [p[2] > .46, 'thud', { gain: .3 }], [p[2] > .9, 'pop', { gain: .4 }]]);
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
