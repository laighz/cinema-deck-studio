// Template "poster": flat print graphics in signal colours, one poster per beat, each one printed as a card inside the
// previous one, so the camera zooms from sheet to sheet. Use it for a share of a whole (a fan of n blades), a process or a
// mechanism (gears at a ratio), a rhythm or count (rows of dots, a rolling counter), and anything iterative: the next
// version, the next step, a loop. Replace the drawings with the picture of your claim; keep the grammar: one field colour
// per sheet, one hero shape, flat colour with outlines, the next sheet as a card, the colour bar on the first sheet.
// options: share (0..1, lit blades of the fan), blades (n), ratio (gear ratio, e.g. 2), steps (dots), palette "bauhaus"|"swiss"|"editorial"|"night",
//          fields [field colour per sheet], labels [short label per sheet]
(ctx, spec) => {
  const { kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'studio' });
  const F = kit.flat(S, { palette: o.palette || 'bauhaus' });
  const fields = o.fields || ['yellow', 'pink', 'mint', 'sky'];
  const share = Number.isFinite(o.share) ? o.share : .26, blades = o.blades || 26, ratio = o.ratio || 2, steps = o.steps || 14;
  const lab = i => o.labels?.[i] || '';
  let beatNow = 0, grow = 0;
  // sheet 1: one painted block on a field above a black ground; the next sheet waits as a card
  F.poster((d, t) => { d.field(fields[0]); d.rect(0, 820, 1920, 260, 'ink'); d.block(380, 440 - 150 * grow, 600, 400 + 150 * grow, 'red');   // grows, but stays clear of the caption
    d.text(lab(0), 400, 900, { size: 44, font: 'textMed', c: 'white' }); d.slot(1180, 470, 600, 337.5, { tilt: -.02 }); d.colorBar(); });
  // sheet 2: a fan of n blades, a share lit
  F.poster((d, t) => { d.field(fields[1]); d.arc(900, 960, 600, Math.PI * 1.05, Math.PI * 1.95, 'blue', { lw: 5, dash: [18, 14] });
    d.fan(900, 960, 640, { n: blades, lit: Math.round(blades * share * kit.smooth((t - .3) * .8)), c: 'blue', litC: 'yellow', spread: 70 });
    d.text(lab(1), 900, 560, { size: 56, font: 'displayBold', c: 'white', align: 'center' }); d.cards(1660, 400, 300, 210, { n: 5 }); d.slot(1330, 560, 520, 292.5, { tilt: .03 }); });
  // sheet 3: two gears at a ratio and a row of dots that keeps the rhythm
  F.poster((d, t) => { d.field(fields[2]); const a = t * .35;
    d.gear(430, 760, 360, 'ink', { teeth: 13 * ratio, rot: a, hole: .78, holeC: fields[2] }); d.pie(430, 760, 270, .5, 'red', { base: 'white' }); d.circle(430, 760, 120, 'blue'); d.circle(430, 760, 40, 'white');
    for (let i = 0; i < 8; i++) { const b = i / 8 * 6.283 + a; d.circle(430 + Math.cos(b) * 200, 760 + Math.sin(b) * 200, 34, 'yellow', { stroke: 'ink', lw: 4 }); }
    d.gear(960, 610, 360 / ratio * .95, 'blue', { teeth: 13, rot: -a * ratio, hole: .5, holeC: 'red', outline: true });
    d.dots(1060, 1000, steps, 64, 26, { share: .5, phase: t * 2, bg: 'yellow' }); d.text(lab(2), 960, 360, { size: 48, font: 'textMed', align: 'center' }); d.slot(1250, 420, 590, 331.9); });
  // sheet 4: rings and a woven sheet: the pattern repeats, one cell changed
  F.poster((d, t) => { d.field(fields[3]); for (let r = 1150, k = 0; r > 160; r -= 105, k++) d.ring(960, 540, r - 44, r, ['blue', 'white', 'yellow', 'red'][k % 4]);
    d.rect(560, 330, 840, 520, 'white', { outline: true }); d.weave(580, 350, 800, 480, { cols: 22, rows: 12, cut: .04 * kit.smooth(t - .5) });
    if (lab(3)) { d.rect(600, 370, 70 + lab(3).length * 44, 96, 'yellow', { outline: true }); d.text(lab(3), 630, 444, { size: 70, font: 'displayBold', c: 'red' }); }
    d.rect(0, 0, 1920, 236, 'white'); d.colorBar(236); });   // a calm paper band for the caption, the colour bar under it
  const heroes = [{ x: 380, y: 290, w: 600, h: 550 }, { x: 260, y: 320, w: 1280, h: 640 }, { x: 70, y: 400, w: 1200, h: 720 }, { x: 560, y: 330, w: 840, h: 520 }];
  kit.hero(S, () => heroes[Math.min(3, beatNow)]);
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  return {
    enter() { cue.reset(); },
    update(state) {
      grow = kit.smooth(((state.p[0] ?? 0) - .2) / .7); beatNow = state.beat;
      // each beat after the first flies into the next sheet; the ease holds the end frame
      let z = 0; for (let i = 1; i < spec.beats.length; i++) z += kit.EASE.glide(((state.p[i] ?? 0) - .05) / .8);
      F.zoom = Math.min(z, 3); kit.tick(S, state, 0);
      cue.update(state, [[grow > .5, 'thud', { gain: .4 }], [(state.p[1] ?? 0) > .5, 'whoosh', { gain: .4 }], [(state.p[2] ?? 0) > .5, 'whoosh', { gain: .4 }]]);
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
