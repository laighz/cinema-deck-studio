// One typed password, a football transfer. Three printed sheets with hard cuts: the hook takes the key, the account is swapped, the bank stamps it.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), cl = v => Math.max(0, Math.min(1, v));
  const out = v => 1 - Math.pow(1 - cl(v), 3), io = v => { v = cl(v); return v * v * (3 - 2 * v); };

  const keyShape = (g, x, y, s, col, P) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = P.ink; g.lineWidth = 6;
    g.beginPath(); g.arc(0, 0, 46, 0, 7); g.rect(38, -13, 165, 26); g.rect(150, 10, 22, 32); g.rect(184, 10, 19, 44); g.fill(); g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.fillStyle = P.paper; g.beginPath(); g.arc(-8, 0, 18, 0, 7); g.fill(); g.stroke(); g.restore(); };

  // 1: a sign-in page that is a copy; the password is typed, a hook comes down and lifts the key out of it
  F.poster((d, t) => { d.field('yellow'); const g = d.ctx, P = d.P;
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(962, 462, 840, 560); g.fillStyle = P.paper; g.fillRect(940, 440, 840, 560); g.strokeStyle = P.ink; g.lineWidth = 8; g.strokeRect(940, 440, 840, 560);
    d.text('Sign in', 1010, 545, { size: 76, font: 'display' }); d.text('Email', 1010, 625, { size: 34 }); d.text('Password', 1010, 780, { size: 34 });
    for (const y of [645, 800]) { g.lineWidth = 5; g.strokeRect(1010, y, 700, 82); }
    const e = 'director@club'; d.text(e.slice(0, Math.floor(cl((t - .2) / 1) * e.length)), 1032, 700, { size: 42 });
    const n = Math.floor(cl((t - 1.3) / 1.3) * 12); g.fillStyle = P.ink; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(1045 + i * 52, 841, 15, 0, 7); g.fill(); }
    d.rect(1010, 912, 250, 64, 'blue'); d.text('Log in', 1135, 957, { size: 36, font: 'textBold', c: 'white', align: 'center' });
    // the hook on its line: down, catches the key, up
    const down = io((t - 2.6) / 1), up = io((t - 3.9) / 1.1), hx = 1540, hy = -200 + 1040 * down - 640 * up;
    g.strokeStyle = P.ink; g.lineWidth = 7; g.beginPath(); g.moveTo(hx, -20); g.lineTo(hx, hy); g.stroke();
    if (t > 3.6) keyShape(g, hx - 6, hy + 40, 1.45, P.orange, P);
    g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, hy + 50); g.arc(hx - 45, hy + 50, 45, 0, Math.PI); g.lineTo(hx - 90, hy + 18); g.stroke(); g.lineCap = 'butt';
  });

  // 2: the slip: the real account is struck out, theirs is written in
  F.poster((d, t) => { d.field('mint'); const g = d.ctx, P = d.P;
    g.save(); g.translate(1290, 800); g.rotate(-.025); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-548, -228, 1140, 500); g.fillStyle = P.paper; g.fillRect(-570, -250, 1140, 500);
    g.fillStyle = P.ink; g.fillRect(-570, -250, 1140, 90); d.text('PAYMENT REQUEST', -520, -186, { size: 46, font: 'displayBold', c: 'white' });
    d.text('Transfer fee to the European club', -520, -80, { size: 46 });
    d.text('Account', -520, 20, { size: 34, c: 'grey' }); d.text('the club’s own', -520, 92, { size: 74, font: 'mono' });
    const s = io((t - 1) / .6); g.fillStyle = P.red; g.fillRect(-535, 60, 650 * s, 13);
    const w = cl((t - 1.9) / 1.3); g.save(); g.beginPath(); g.rect(-530, 110, 1100 * w, 130); g.clip(); d.text('the thieves’ account', -520, 195, { size: 88, font: 'serifIt', c: 'red' }); g.restore();
    d.text(t > 3.6 ? 'APPROVED' : '', 500, 20, { size: 60, font: 'anton', c: 'blue', align: 'right' });
    g.restore(); keyShape(g, 190, 930, 1.5, P.orange, P);
  });

  // 3: the stamp
  F.poster((d, t) => { const k = cl((t - .9) / .22); d.field(k >= 1 ? 'ink' : 'mint'); const g = d.ctx, P = d.P, sc = 2.4 - 1.4 * k * k, shake = k >= 1 ? Math.sin(t * 70) * 14 * Math.max(0, 1 - (t - 1.12) / .35) : 0;
    g.save(); g.translate(960 + shake, 790); g.rotate(-.055); g.fillStyle = P.paper; g.fillRect(-760, -190, 1520, 370);
    d.text('PAYMENT REQUEST', -700, -110, { size: 46, font: 'displayBold' }); d.text('the thieves’ account', -700, 120, { size: 74, font: 'serifIt', c: 'red' }); g.restore();
    if (k > 0) { g.save(); g.translate(1270 + shake, 850); g.rotate(-.14); g.scale(sc * .86, sc * .86); g.globalAlpha = Math.min(1, k * 2); g.strokeStyle = P.red; g.lineWidth = 24; g.strokeRect(-490, -150, 980, 300);
      d.text('REFUSED', 0, 98, { size: 280, font: 'anton', c: 'red', align: 'center' }); g.restore(); }
  });

  const flight = F.flight(spec.beats, { sheets: [0, 1, 2] }), cue = kit.cues(), frame = kit.card(S);
  const heroes = [{ x: 940, y: 440, w: 840, h: 560 }, { x: 720, y: 550, w: 1140, h: 500 }, { x: 480, y: 600, w: 1000, h: 380 }]; let now = 0; kit.hero(S, () => heroes[now]);
  return {
    enter() { cue.reset(); },
    update(state) { now = Math.min(2, state.beat); flight.update(state); kit.tick(S, state, 0); const a = flight.clock(state, 0), b = flight.clock(state, 1), c = flight.clock(state, 2);
      cue.update(state, [[state.beat === 0 && a > 1.4, 'type', { gain: .7 }], [state.beat === 0 && a > 3.6, 'snap', { gain: .9 }], [state.beat === 1 && b > 1, 'write', { gain: .9 }], [state.beat === 2 && c > 1.1, 'slam', { gain: 1 }]]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
