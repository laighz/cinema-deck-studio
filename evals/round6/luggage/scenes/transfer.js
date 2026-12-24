// Flat print. Sheet 1: 100 delayed bags sorted by cause; the transfer chute holds 39. Sheet 2: per 1,000 passengers, domestic against international.
// options: causes [[label, share of 100]] (first is the transfer) · dom · intl
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: o.palette || 'swiss' });
  const causes = o.causes;
  // one suitcase: body, handle, two ribs. k = width
  const bag = (d, x, y, w, c, share = 1) => { const g = d.ctx, h = w * 1.3; d.save(); if (share < 1) { g.beginPath(); g.rect(x - w, y - h, w * .5 + w * share, h * 2); g.clip(); }
    g.lineWidth = Math.max(3, w * .1); g.strokeStyle = d.P.ink; g.strokeRect(x - w * .2, y - h * .68, w * .4, h * .2);
    d.rect(x - w / 2, y - h / 2, w, h, c, { r: w * .16 }); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - w * .24, y - h * .4, w * .07, h * .8); g.fillRect(x + w * .17, y - h * .4, w * .07, h * .8); d.restore(); };
  // sheet 1: ten by ten, then they fall into their chutes; chute width follows the share
  const chutes = causes.map((c, i) => ({ x: [150, 660, 870, 1080, 1320, 1510, 1710][i], cols: i ? 3 : 7, gap: i ? 46 : 60 }));
  const spots = []; causes.forEach(([, n], k) => { const C = chutes[k]; for (let j = 0; j < n; j++) spots.push({ k, x: C.x + (j % C.cols) * C.gap + 24, y: 890 - Math.floor(j / C.cols) * (k ? 60 : 74) }); });
  const one = F.poster((d, t) => { d.field('paper'); d.rect(0, 942, 1920, 14, 'ink'); d.rect(130, 370, 450, 600, 'red');
    d.rect(0, 956, 1920, 124, 'paper'); 
    spots.forEach((s, i) => { const col = i % 25, row = Math.floor(i / 25), sx = 700 + col * 46, sy = 420 + row * 70, k = d.k(.3 + (99 - i) * .012, 1.5 + (99 - i) * .012), x = sx + (s.x - sx) * k, y = sy + (s.y - sy) * k - Math.sin(k * Math.PI) * 60;
      bag(d, x, y, s.k ? 36 : 46, s.k ? 'ink' : 'yellow'); });
  }, { slot: { x: 1420, y: 120, w: 420, tilt: .03 } });
  const labels = causes.map(([name, n], k) => [F.print(one, String(n), { x: chutes[k].x, y: k ? 968 : 958, size: k ? 44 : 72, font: 'displayBold' }), F.print(one, name, { x: chutes[k].x, y: k ? 1022 : 1032, size: k ? 29 : 34 })]);
  // sheet 2: countable: 1.65 and 9.12 suitcases
  const two = F.poster((d, t) => { d.field('yellow'); const row = (v, y, c, off) => { for (let i = 0; i < Math.ceil(v); i++) { const k = d.k(off + i * .09, off + .35 + i * .09); if (k > 0) bag(d, 190 + i * 164, y - (1 - k) * 120, 116 * k, c, Math.min(1, v - i)); } };
    row(o.dom, 520, 'ink', .1); row(o.intl, 820, 'red', .5); d.rect(110, 930, 1700, 10, 'ink'); });
  F.print(two, 'Domestic  ' + o.dom, { x: 560, y: 500, size: 66, font: 'displayBold' });
  F.print(two, 'International  ' + o.intl, { x: 130, y: 960, size: 66, font: 'displayBold' });
  F.print(two, 'mishandled bags per 1,000 passengers', { x: 130, y: 1036, size: 34 });
  const flight = F.flight(spec.beats, { maxWidth: 1150, size: 68 }), cue = kit.cues(), frame = kit.card(S); let now = 0;
  kit.hero(S, () => now ? { x: 130, y: 420, w: 1560, h: 480 } : { x: 130, y: 400, w: 1650, h: 540 });
  return {
    enter() { cue.reset(); },
    update(state) { now = state.beat; flight.update(state); const t0 = flight.clock(state, 0); labels.forEach(([a, b], k) => { const v = now > 0 || t0 > 1.9 + k * .1 ? 1 : 0; a.show(v, { style: 'fade' }); b.show(v, { style: 'fade' }); }); kit.tick(S, state, 0);
      cue.update(state, [[state.beat === 0 && t0 > .4, 'rustle', { gain: .5 }], [state.beat === 0 && t0 > 2, 'thud', { gain: .5 }], [state.beat === 1 && flight.time(state, 1) > .3, 'whoosh', { gain: .4 }], [state.beat === 1 && flight.clock(state, 1) > .9, 'pop', { gain: .5 }]]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
