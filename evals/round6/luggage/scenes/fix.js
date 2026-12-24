// Flat print. Sheet 1: 180 squares, one per second of the old reflight task; one is left. Sheet 2: the recovery time of a delayed bag, with a quarter cut away.
// options: before (seconds) · after (seconds) · cut (share of recovery time saved)
(ctx, spec) => {
  const { kit } = ctx, { clamp } = kit, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: o.palette || 'bauhaus' });
  const N = Math.round(o.before), AFTER = Math.round(o.after), COLS = 30;
  const one = F.poster((d, t) => { d.field('blue'); const gone = d.k(1.3, 3.4);
    for (let i = 0; i < N; i++) { const x = 120 + (i % COLS) * 56.5, y = 430 + Math.floor(i / COLS) * 86, keep = i < AFTER, out = keep ? 0 : clamp(gone * 1.6 - (N - i) / N * .6);
      if (keep) { d.ctx.strokeStyle = d.P.yellow; d.ctx.lineWidth = 6; d.ctx.strokeRect(x + 13, y - 12, 18, 14); d.rect(x, y, 44, 70, 'yellow', { r: 9 }); }
      else if (out < 1) d.rect(x + out * 6, y + out * out * 40, 44 * (1 - out), 70 * (1 - out), 'white', { r: 6 });
      if (!keep && out > 0) { d.ctx.strokeStyle = 'rgba(255,255,255,.28)'; d.ctx.lineWidth = 3; d.ctx.strokeRect(x, y, 44, 70); } }
  }, { slot: { x: 1340, y: 90, w: 440, tilt: .03 } });
  const was = F.print(one, 'before: ' + N + ' seconds per bag', { x: 120, y: 980, size: 46, c: 'white' }), is = F.print(one, 'after: ' + AFTER + ' second', { x: 1150, y: 980, size: 46, c: 'white', font: 'displayBold' });
  const two = F.poster((d, t) => { d.field('yellow'); const g = d.ctx, cx = 1500, cy = 640, R = 300, cut = o.cut * d.k(.4, 1.8);
    d.circle(cx, cy, R + 24, 'ink'); d.circle(cx, cy, R, 'paper');
    g.fillStyle = d.P.blue; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R - 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - cut)); g.closePath(); g.fill();
    if (cut > 0) { const a = -Math.PI / 2 - Math.PI * cut, push = 46 * d.k(1.8, 2.5); g.fillStyle = d.P.red; g.beginPath(); g.moveTo(cx + Math.cos(a) * push, cy + Math.sin(a) * push); g.arc(cx + Math.cos(a) * push, cy + Math.sin(a) * push, R - 26, -Math.PI / 2 - Math.PI * 2 * cut, -Math.PI / 2); g.closePath(); g.fill(); }
    d.circle(cx, cy, 22, 'ink');
    // the orange tag again, still unprinted
    d.line(250, 870, 330, 900, 'ink', { lw: 5 }); d.rect(300, 880, 250, 130, '#e8691c', { r: 14 }); d.circle(330, 945, 14, 'yellow', { stroke: 'ink', lw: 6 }); });
  F.print(two, '26% less time', { x: 130, y: 650, size: 112, font: 'displayBold' });
  F.print(two, 'to recover a delayed bag', { x: 136, y: 800, size: 44 });
  const flight = F.flight(spec.beats, { maxWidth: 1100, size: 68 }), cue = kit.cues(), frame = kit.card(S); let now = 0;
  kit.hero(S, () => now ? { x: 1000, y: 290, w: 720, h: 700 } : { x: 120, y: 430, w: 1690, h: 500 });
  return {
    enter() { cue.reset(); },
    update(state) { now = state.beat; flight.update(state); const t0 = flight.clock(state, 0); was.show(now > 0 || t0 > .5 ? 1 : 0, { style: 'fade' }); is.show(now > 0 || t0 > 3.4 ? 1 : 0, { style: 'fade' }); kit.tick(S, state, 0);
      cue.update(state, [[state.beat === 0 && t0 > 1.3, 'count', { gain: .5 }], [state.beat === 0 && t0 > 3.4, 'chime', { gain: .7 }], [state.beat === 1 && flight.time(state, 1) > .3, 'whoosh', { gain: .4 }], [state.beat === 1 && flight.clock(state, 1) > 1.8, 'scissors', { gain: .6 }]]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
