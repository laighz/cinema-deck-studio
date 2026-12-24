// Passwords as team shirts on a washing line: big, cut by the edges, printed with a second plate.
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

  // print dots in a corner of a sheet
  const dots = (d, x0, y0, x1, y1, col, step = 34) => { const g = d.ctx; g.fillStyle = col; for (let y = y0, r = 0; y < y1; y += step, r++) for (let x = x0 + (r % 2) * step / 2; x < x1; x += step) { const k = cl((y - y0) / (y1 - y0)); g.beginPath(); g.arc(x, y, 1 + k * step * .3, 0, 7); g.fill(); } };
  // a big shirt with a second printing plate a little off, and lines of words on its body
  const big = (d, x, y, w, col, lines, size, sw, ink = 'white') => { const g = d.ctx, P = d.P, h = w * 1.3;
    g.save(); g.translate(x + 26, y + 22); g.rotate(sw); g.beginPath(); g.moveTo(-w * .48, w * .18); g.lineTo(-w * .2, 8); g.lineTo(w * .2, 8); g.lineTo(w * .48, w * .18); g.lineTo(w * .62, w * .5); g.lineTo(w * .4, w * .6); g.lineTo(w * .38, h); g.lineTo(-w * .38, h); g.lineTo(-w * .4, w * .6); g.lineTo(-w * .62, w * .5); g.closePath(); g.fillStyle = 'rgba(22,20,18,.28)'; g.fill(); g.restore();
    shirt(d, x, y, w, col, '', sw, ink);
    g.save(); g.translate(x, y); g.rotate(sw); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-w * .38, h * .9, w * .76, w * .05);
    lines.forEach(([text, s, dy, font]) => d.text(text, 0, h * dy, { size: s, font: font || 'anton', c: ink, align: 'center' })); g.restore(); };

  // the key of the talk, hanging into every sheet from above
  const hangKey = (d, t) => { const g = d.ctx; g.strokeStyle = d.P.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(1650, -20); g.lineTo(1650, 90); g.stroke(); brassKey(d, 1650, 80, 1.55, wind(9, t, 1.6)); };

  // 1: the most used password, six shirts as large as the sheet allows
  F.poster((d, t) => { d.field('sky'); dots(d, 0, 760, 1920, 1100, 'rgba(22,20,18,.16)'); line(d, -20, 1940, 480, 30); hangKey(d, t);
    '123456'.split('').forEach((c, i) => { const k = out((t - .2 - i * .28) / .45), x = 150 + i * 324; if (k > 0) big(d, x, yAt(x, -20, 1940, 480, 30) - (1 - k) * 900, 330, 'red', [[c, 300, .78]], 300, wind(i, t)); });
  });

  // 2: three random words, three big shirts
  F.poster((d, t) => { d.field('yellow'); dots(d, 0, 780, 1920, 1100, 'rgba(238,66,42,.35)'); line(d, -20, 1940, 540, 26); hangKey(d, t);
    [['coffee', 'red', '6'], ['train', 'blue', '5'], ['fish', 'ink', '4']].forEach(([w, col, n], i) => { const k = out((t - .3 - i * .5) / .7), x = 420 + i * 550 + (1 - k) * 1900; big(d, x, yAt(x, -20, 1940, 540, 26), 440, col, [[w, 150, .56], [n + ' letters', 54, .82, 'textBold']], 150, wind(i, t, 1 + 3 * (1 - k))); });
  });

  // 3: four accounts, four shirts, four different passwords
  const ROWS = [['EMAIL', 'kettle ferry moss', 'red', 'white'], ['BANK', 'anchor maple quiz', 'blue', 'white'], ['MEMBERS', 'pillow cactus rug', 'ink', 'white'], ['WEBSITE', 'window lemon bear', 'orange', 'ink']];
  F.poster((d, t) => { d.field('paper'); dots(d, 0, 860, 1920, 1100, 'rgba(33,150,214,.4)'); line(d, -20, 1940, 455, 26); hangKey(d, t);
    ROWS.forEach(([name, words, col, ink], r) => { const k = out((t - .3 - r * .4) / .8), x = 255 + r * 470, [a, b, c] = words.split(' '); big(d, x, yAt(x, -20, 1940, 455, 26) - (1 - k) * 900, 370, col, [[name, name.length > 5 ? 78 : 96, .34], [a, 54, .55, 'displayBold'], [b, 54, .68, 'displayBold'], [c, 54, .81, 'displayBold']], 90, wind(r, t), ink); });
    d.text('Examples only. Make your own.', 960, 1050, { size: 40, font: 'textBold', c: 'ink', align: 'center' });
  });

  const flight = F.flight(spec.beats, { sheets: [0, 1, 2] }), cue = kit.cues(), frame = kit.card(S);
  const heroes = [{ x: 0, y: 470, w: 1920, h: 450 }, { x: 180, y: 460, w: 1600, h: 580 }, { x: 40, y: 460, w: 1840, h: 500 }]; let now = 0; kit.hero(S, () => heroes[now]);
  return {
    enter() { cue.reset(); },
    update(state) { now = Math.min(2, state.beat); flight.update(state); kit.tick(S, state, 0); const a = flight.clock(state, 0), b = flight.clock(state, 1), c = flight.clock(state, 2);
      cue.update(state, [...[0, 1, 2, 3, 4, 5].map(i => [state.beat === 0 && a > .55 + i * .28, 'pop', { gain: .6, pitch: 1 + i * .05 }]), [state.beat === 1 && b > .4, 'whoosh', { gain: .8 }], [state.beat === 1 && b > 2.7, 'chime', { gain: .5 }],
        ...[0, 1, 2, 3].map(r => [state.beat === 2 && c > .5 + r * .35, 'gust', { gain: .35, pitch: 1 + r * .1 }])]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
