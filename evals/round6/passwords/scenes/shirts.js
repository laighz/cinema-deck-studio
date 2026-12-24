// Passwords as a washing line of team shirts, one character on each shirt: the length can be counted.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), cl = v => Math.max(0, Math.min(1, v));
  const out = v => 1 - Math.pow(1 - cl(v), 3);

  const line = (d, x0, x1, y, sag) => { const g = d.ctx; g.strokeStyle = d.P.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); g.stroke(); };
  const yAt = (x, x0, x1, y, sag) => { const u = cl((x - x0) / (x1 - x0)); return y + 4 * sag * u * (1 - u); };
  // a shirt hanging from two pegs; (x, y) is the middle of its collar on the line
  const shirt = (d, x, y, w, col, ch, sw, ink = 'white') => { const g = d.ctx, P = d.P; g.save(); g.translate(x, y); g.rotate(sw); const h = w * 1.3;
    g.beginPath(); g.moveTo(-w * .2, 8); g.quadraticCurveTo(0, 8 + w * .2, w * .2, 8); g.lineTo(w * .48, w * .18); g.lineTo(w * .62, w * .5); g.lineTo(w * .4, w * .6); g.lineTo(w * .38, h); g.lineTo(-w * .38, h); g.lineTo(-w * .4, w * .6); g.lineTo(-w * .62, w * .5); g.lineTo(-w * .48, w * .18); g.closePath();
    g.fillStyle = P[col]; g.fill(); g.lineJoin = 'round'; g.strokeStyle = P.ink; g.lineWidth = Math.max(3, w * .03); g.stroke();
    d.text(ch, 0, h * .76, { size: w * .72, font: 'anton', c: ink, align: 'center' });
    g.fillStyle = P.ink; for (const s of [-1, 1]) g.fillRect(s * w * .22 - 6, -14, 12, 36); g.restore(); };
  const wind = (i, t, k = 1) => .035 * k * Math.sin(t * 1.8 + i * .7);
  const brassKey = (d, x, y, s, sw) => { const g = d.ctx, P = d.P; g.save(); g.translate(x, y); g.rotate(sw); g.scale(s, s); g.fillStyle = P.orange; g.strokeStyle = P.ink; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 34); g.stroke(); g.beginPath(); g.arc(0, 62, 30, 0, 7); g.fill(); g.stroke(); g.fillRect(-9, 90, 18, 90); g.strokeRect(-9, 90, 18, 90); g.fillRect(9, 140, 22, 14); g.fillRect(9, 166, 22, 14); g.beginPath(); g.arc(0, 56, 10, 0, 7); g.fillStyle = P.paper; g.fill(); g.restore(); };
  const grass = (d, y) => { d.rect(0, y, 1920, 1080 - y, 'green'); d.rect(0, y, 1920, 10, 'white'); };

  // 1: the most used password
  F.poster((d, t) => { d.field('sky'); grass(d, 1000); line(d, -20, 1940, 620, 26);
    '123456'.split('').forEach((c, i) => { const k = out((t - .2 - i * .28) / .45), x = 560 + i * 232; if (k > 0) shirt(d, x, yAt(x, -20, 1940, 620, 26) - (1 - k) * 700, 234, 'red', c, wind(i, t)); });
    brassKey(d, 180, yAt(180, -20, 1940, 620, 26), 1.3, wind(9, t, 2));
  });

  // 2: three random words, fifteen shirts from edge to edge
  F.poster((d, t) => { d.field('yellow'); grass(d, 1000); line(d, -20, 1940, 660, 22);
    const word = 'coffeetrainfish', slide = out((t - .3) / 2.4);
    word.split('').forEach((c, i) => { const x = 92 + i * 124 + (1 - slide) * (1900 + i * 40); shirt(d, x, yAt(x, -20, 1940, 660, 22), 104, i < 6 ? 'red' : i < 11 ? 'blue' : 'ink', c, wind(i, t, 1 + 3 * (1 - slide))); });
    for (const [w, a, b] of [['coffee', 0, 6], ['train', 6, 11], ['fish', 11, 15]]) { const k = cl((t - 2.6 - a * .05) / .4); if (k > 0) { const x0 = 40 + a * 124, x1 = 40 + b * 124 - 14; d.rect(x0, 890, (x1 - x0) * k, 10, 'ink'); d.text(w, (x0 + x1) / 2, 962, { size: 58, font: 'textBold', align: 'center' }); } }
  });

  // 3: four accounts, four lines, four different passwords
  const ROWS = [['EMAIL', 'kettle ferry moss', 'red'], ['BANK', 'anchor maple quiz', 'blue'], ['MEMBERS', 'pillow cactus rug', 'ink'], ['WEBSITE', 'window lemon bear', 'orange']];
  F.poster((d, t) => { d.field('paper');
    ROWS.forEach(([name, words, col], r) => { const y = 500 + r * 142, k = out((t - .3 - r * .35) / .9); line(d, 400, 1920, y, 8); d.text(name, 90, y + 66, { size: 54, font: 'anton' });
      brassKey(d, 385, yAt(385, 400, 1920, y, 8), .55, wind(r, t, 2)); if (k <= 0) return; words.replace(/ /g, '').split('').forEach((c, i) => { const x = 450 + i * 90 + (1 - k) * 1600; shirt(d, x, yAt(x, 400, 1920, y, 8), 68, col, c, wind(i + r * 3, t)); }); });
    d.text('Examples only. Make your own.', 1800, 1050, { size: 30, c: 'ink', align: 'right' });
  });

  const flight = F.flight(spec.beats, { sheets: [0, 1, 2] }), cue = kit.cues(), frame = kit.card(S);
  const heroes = [{ x: 460, y: 620, w: 1400, h: 280 }, { x: 40, y: 640, w: 1840, h: 240 }, { x: 420, y: 500, w: 1440, h: 520 }]; let now = 0; kit.hero(S, () => heroes[now]);
  return {
    enter() { cue.reset(); },
    update(state) { now = Math.min(2, state.beat); flight.update(state); kit.tick(S, state, 0); const a = flight.clock(state, 0), b = flight.clock(state, 1), c = flight.clock(state, 2);
      cue.update(state, [...[0, 1, 2, 3, 4, 5].map(i => [state.beat === 0 && a > .55 + i * .28, 'pop', { gain: .6, pitch: 1 + i * .05 }]), [state.beat === 1 && b > .4, 'whoosh', { gain: .8 }], [state.beat === 1 && b > 2.7, 'chime', { gain: .5 }],
        ...[0, 1, 2, 3].map(r => [state.beat === 2 && c > .5 + r * .35, 'gust', { gain: .35, pitch: 1 + r * .1 }])]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
