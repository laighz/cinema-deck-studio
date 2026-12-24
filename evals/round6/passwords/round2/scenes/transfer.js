// One typed password, a football transfer. One printed sheet that fills up: the page loses the key, the slip is laid over it, the stamp lands.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), cl = v => Math.max(0, Math.min(1, v));
  const out = v => 1 - Math.pow(1 - cl(v), 3), io = v => { v = cl(v); return v * v * (3 - 2 * v); };

  const keyShape = (g, x, y, s, col, P) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = P.ink; g.lineWidth = 6;
    g.beginPath(); g.arc(0, 0, 46, 0, 7); g.rect(38, -13, 165, 26); g.rect(150, 10, 22, 32); g.rect(184, 10, 19, 44); g.fill(); g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.fillStyle = P.paper; g.beginPath(); g.arc(-8, 0, 18, 0, 7); g.fill(); g.stroke(); g.restore(); };

  // One yellow sheet for all three beats: the page takes the key, the slip is laid over the page, the stamp lands on the slip.
  const dots = (d, x0, y0, x1, y1, col, step = 36) => { const g = d.ctx; g.fillStyle = col; for (let y = y0, r = 0; y < y1; y += step, r++) for (let x = x0 + (r % 2) * step / 2; x < x1; x += step) { g.beginPath(); g.arc(x, y, 1 + cl((x - x0) / (x1 - x0)) * step * .3, 0, 7); g.fill(); } };
  const ground = d => { d.field('yellow'); dots(d, 0, 640, 900, 1100, 'rgba(238,66,42,.45)'); };
  const page = (d, t, dx, dy, rot) => { const g = d.ctx, P = d.P; g.save(); g.translate(1420 + dx, 900 + dy); g.rotate(rot); g.translate(-560, -450);
    g.fillStyle = P.ink; g.fillRect(34, 34, 1120, 900); g.fillStyle = P.paper; g.fillRect(0, 0, 1120, 900); g.strokeStyle = P.ink; g.lineWidth = 12; g.strokeRect(0, 0, 1120, 900);
    g.fillStyle = P.blue; g.fillRect(0, 0, 1120, 96); for (let i = 0; i < 3; i++) { g.fillStyle = ['#ee422a', '#f59b3a', '#f5efe2'][i]; g.beginPath(); g.arc(56 + i * 54, 48, 18, 0, 7); g.fill(); }
    d.text('Sign in', 80, 230, { size: 120, font: 'displayBold' }); g.lineWidth = 8; g.strokeStyle = P.ink;
    for (const y of [280, 450]) g.strokeRect(80, y, 900, 128);
    const e = 'director@club'; d.text(e.slice(0, Math.floor(cl((t - .2) / 1) * e.length)), 116, 368, { size: 68 });
    const n = Math.floor(cl((t - 1.3) / 1.3) * 11); g.fillStyle = P.ink; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(136 + i * 76, 514, 27, 0, 7); g.fill(); }
    d.rect(80, 620, 400, 104, 'red'); d.text('Log in', 280, 694, { size: 58, font: 'textBold', c: 'white', align: 'center' }); g.restore(); };
  const slip = (d, t, dy) => { const g = d.ctx, P = d.P; g.save(); g.translate(1110, 830 + dy); g.rotate(-.035);
    g.fillStyle = P.ink; g.fillRect(-665, -275, 1400, 640); g.fillStyle = P.paper; g.fillRect(-700, -310, 1400, 640); g.strokeStyle = P.ink; g.lineWidth = 12; g.strokeRect(-700, -310, 1400, 640);
    g.fillStyle = P.ink; g.fillRect(-700, -310, 1400, 120); d.text('PAYMENT REQUEST', -636, -224, { size: 70, font: 'displayBold', c: 'white' });
    d.text('Transfer fee to the European club', -636, -80, { size: 62, font: 'textBold' });
    d.text('Account', -636, 20, { size: 40, c: 'grey' }); d.text('the club’s own', -636, 106, { size: 100, font: 'mono' });
    const s = io((t - 1) / .6); g.fillStyle = P.red; g.fillRect(-660, 62, 880 * s, 22);
    const w = cl((t - 1.9) / 1.3); g.save(); g.beginPath(); g.rect(-660, 140, 1340 * w, 170); g.clip(); d.text('the thieves’ account', -636, 250, { size: 128, font: 'serifIt', c: 'red' }); g.restore();
    d.text(t > 3.6 ? 'APPROVED' : '', 620, 20, { size: 86, font: 'anton', c: 'blue', align: 'right' });
    g.restore(); };

  // 1: a sign-in page that is a copy; the password is typed, a hook comes down and lifts the key out of it
  F.poster((d, t) => { ground(d); const g = d.ctx, P = d.P; page(d, t, 0, 0, -.03);
    const down = io((t - 2.6) / 1), up = io((t - 3.9) / 1.1), hx = 1600, hy = -200 + 760 * down - 500 * up;
    g.strokeStyle = P.ink; g.lineWidth = 12; g.beginPath(); g.moveTo(hx, -20); g.lineTo(hx, hy); g.stroke();
    g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, hy + 70); g.arc(hx - 66, hy + 70, 66, 0, Math.PI); g.lineTo(hx - 132, hy + 30); g.stroke(); g.lineCap = 'butt';
    if (t > 3.6) keyShape(g, hx - 66, hy + 196, 1.7, P.orange, P);
  });

  // 2: the slip is laid over the page: the real account is struck out, theirs is written in
  F.poster((d, t) => { ground(d); page(d, 9, 90, -40, .07); slip(d, t, (1 - out(t / .6)) * 900); });

  // 3: the stamp, as large as the slip
  F.poster((d, t) => { ground(d); const g = d.ctx, P = d.P, k = cl((t - .9) / .22), sc = 2.4 - 1.4 * k * k, shake = k >= 1 ? Math.sin(t * 70) * 22 * Math.max(0, 1 - (t - 1.12) / .35) : 0;
    g.save(); g.translate(shake, 0); page(d, 9, 90, -40, .07); slip(d, 9, 0); g.restore();
    if (k > 0) { g.save(); g.translate(1150 + shake, 800); g.rotate(-.15); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 2); g.fillStyle = 'rgba(245,239,226,.9)'; g.fillRect(-620, -205, 1240, 410); g.strokeStyle = P.red; g.lineWidth = 36; g.strokeRect(-620, -205, 1240, 410); g.lineWidth = 10; g.strokeRect(-582, -167, 1164, 334);
      d.text('REFUSED', 0, 125, { size: 355, font: 'anton', c: 'red', align: 'center' }); g.restore(); }
  });

  const flight = F.flight(spec.beats, { sheets: [0, 1, 2] }), cue = kit.cues(), frame = kit.card(S);
  const heroes = [{ x: 860, y: 440, w: 1060, h: 640 }, { x: 420, y: 520, w: 1400, h: 560 }, { x: 520, y: 560, w: 1260, h: 460 }]; let now = 0; kit.hero(S, () => heroes[now]);
  return {
    enter() { cue.reset(); },
    update(state) { now = Math.min(2, state.beat); flight.update(state); kit.tick(S, state, 0); const a = flight.clock(state, 0), b = flight.clock(state, 1), c = flight.clock(state, 2);
      cue.update(state, [[state.beat === 0 && a > 1.4, 'type', { gain: .7 }], [state.beat === 0 && a > 3.6, 'snap', { gain: .9 }], [state.beat === 1 && b > 1, 'write', { gain: .9 }], [state.beat === 2 && c > 1.1, 'slam', { gain: 1 }]]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
