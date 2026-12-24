// Template "montage": one word, five looks, one line that survives (references/flat.md). The word fills the frame in hard cuts,
// each look says something else about it, and the middle runs faster than the ends. One element never cuts: a single line that
// bends, breaks into steps and straightens again while the word above it changes. The last look stands and carries the claim.
// Use it when a word is the claim (a name, a promise, a term everyone uses and nobody defines). The looks have to be reasons:
// write next to each look in the board what it says about the word. Take out a look that says nothing.
// looks: 'wall' (the word among its small words) · 'steps' (pixels, twelve pictures a second) · 'rings' (repeated on turning circles)
//        'rope' (the letters hang on the line, which gives) · 'fill' (as large as the frame, one letter after the other leads)
// options: word · looks (2-5, the first belongs to beat 1, the last to the end of beat 2) · holds: seconds per look in the middle, faster and
//          faster · words: small words for wall and rings · fields, inks, lines: colour names per look · palette
(ctx, spec) => {
  const { kit } = ctx, { smooth, clamp } = kit, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: o.palette || 'bauhaus' });
  const word = o.word || 'SLACK', words = o.words || ['rope', 'knot', 'load', 'span', 'give', 'pull', 'hold', 'line'], looks = o.looks || ['wall', 'steps', 'rings', 'rope', 'fill'], n = looks.length;
  const LOOK = { wall: ['paper', 'ink', 'red'], steps: ['blue', 'white', 'yellow'], rings: ['yellow', 'ink', 'red'], rope: ['pink', 'blue', 'ink'], fill: ['red', 'white', 'ink'] };
  const tone = i => [o.fields?.[i] || LOOK[looks[i]][0], o.inks?.[i] || LOOK[looks[i]][1], o.lines?.[i] || LOOK[looks[i]][2]];
  const holds = o.holds || [1.15, .8, .8].slice(0, Math.max(0, n - 2)), cuts = [0]; holds.slice(0, n - 2).forEach(h => cuts.push(cuts.at(-1) + h));   // look i + 1 starts at cuts[i], seconds into beat 2
  const big = Math.min(520, 2000 / Math.max(3, word.length)), wide = 1700;
  // the line in every look: the middle point, its length, how much it bends (1 / radius; + sags, a full circle closes) and its weight
  const LINE = { wall: { x: 960, y: 850, l: 700, k: 0, w: 12 }, steps: { x: 960, y: 842, l: 1920, k: 0, w: 22 }, rings: { x: 960, y: 1026, l: 2 * Math.PI * 446, k: 1 / 446, w: 9 }, rope: { x: 960, y: 800, l: 2050, k: 1 / 1700, w: 12 }, fill: { x: 960, y: 1000, l: 1700, k: 0, w: 16 } };
  const sheet = F.shader(`vec3 sheet(vec2 p){ vec3 c=uField; if(uGrid>.5) p=(floor(p/uGrid)+.5)*uGrid; float k=max(uBend,2e-6), R=1./k, h=min(uLen*.5*k,3.1416); vec2 q=p-vec2(uMid.x,uMid.y-R);
      float d=abs(atan(q.x,q.y))<=h?abs(length(q)-R):length(q-R*vec2(sin(h)*sign(q.x),cos(h))); put(c,ink(d-uWide*.5),uLine); return c; }`,
    { uniforms: { uField: new ctx.THREE.Vector3(), uLine: new ctx.THREE.Vector3(), uMid: new ctx.THREE.Vector2(), uBend: 0, uLen: 0, uWide: 0, uGrid: 0 } });
  const type = looks.map((look, i) => { const c = tone(i)[1], on = sheet; return look === 'rings' ? kit.type(S, word, { font: 'displayBold', color: c, on }) : look === 'steps' ? kit.type(S, word, { size: Math.min(330, 1500 / word.length), font: 'pixel', color: c, x: 960, y: 700, on }) : look === 'wall' ? kit.type(S, word, { size: Math.min(300, 1300 / word.length), color: c, x: 960, y: 700, on }) : look === 'rope' ? kit.type(S, word, { size: Math.min(460, 2100 / word.length), color: c, x: 960, y: 640, on }) : kit.type(S, word, { size: big, color: c, x: 960, y: 690, on }); });
  const now = { x: 0, y: 0, l: 0, k: 0, w: 0 };
  const draw = { // t: seconds since the look came
    wall: (T, t) => T.wall({ progress: smooth((t + .3) / 1.5), time: t, words, area: [90, 372, 1740, 610], hole: 70 }),
    steps: (T, t) => T.stepped({ time: t + .12, frames: 8, wave: 1 }),
    rings: (T, t) => T.rings({ progress: smooth((t + .45) / .8), time: t, x: 960, y: 580, radius: 400, rings: 5, size: 66, words: [word, ...words.slice(0, 2)], speed: 60 }),
    rope: (T, t) => { const R = 1 / Math.max(now.k, 2e-6); T.each((g, i, m) => { const a = (g.x - 960) * (1 + g.h * .8 / R) / R, s = 1 - (1 - clamp((t + .25 - i * .05) / .4)) ** 3, up = g.h / 2 + now.w / 2 + 4 + (1 - s) * 260; return { dx: now.x + (R - up) * Math.sin(a) - g.x, dy: now.y - R + (R - up) * Math.cos(a) - g.y, rot: -a, alpha: clamp(s * 4) }; }); },
    fill: (T, t) => T.fill({ progress: smooth((t + .1) / .8), width: wide, height: 600, y: 684, lead: t > 1 ? Math.min(word.length - 1, (t - 1) / 1.5 * (word.length - 1)) * 1 : null, boost: 1 + 1.4 * smooth((t - .9) / .5) * (1 - smooth((t - 2.6) / .7)) }),
  };
  const beats = spec.beats.map((b, i) => i === 1 && n > 2 ? { ...b, say: Math.min(.8, (cuts.at(-1) + .3) / (b.seconds ?? 6)), ink: tone(n - 1)[1] } : { ...b, ink: tone(i ? n - 1 : 0)[1] });
  const flight = F.flight(beats, { sheets: beats.map(() => 0) }), cue = kit.cues(), frame = kit.card(S), v3 = (u, c) => { const k = F.P[c] || c; u.value.set(...[1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16) / 255)); };
  let live = type[0]; kit.hero(S, () => live.box);
  return {
    enter() { cue.reset(); },
    update(state) {
      const t0 = flight.time(state, 0), t1 = state.beat > 0 || state.p[1] > 0 ? flight.time(state, 1) : -1; let i = 0; if (t1 >= 0) { i = 1; while (i < n - 1 && t1 >= cuts[i]) i++; }
      // the line starts to change before the cut and settles after it: the cut is hidden in its movement
      const from = LINE[looks[Math.max(0, i - 1)]], here = LINE[looks[i]], next = LINE[looks[Math.min(n - 1, i + 1)]], since = i ? t1 - cuts[i - 1] : t0, left = t1 >= 0 && i < n - 1 ? cuts[i] - t1 : 9;
      const come = i ? .5 + .5 * (1 - (1 - clamp(since / .42)) ** 3) : 1, go = .5 * clamp(1 - left / .16) ** 2; for (const k in now) now[k] = from[k] + (here[k] - from[k]) * come + (next[k] - here[k]) * go;
      if (looks[i] === 'rope') { now.k *= 1 + .16 * Math.exp(-since * 2.2) * Math.sin(since * 9) + .012 * Math.sin(since * 1.4); }
      const first = i ? 1 : smooth(t0 / .7), [f, , l] = tone(i), u = sheet.u; v3(u.uField, f); v3(u.uLine, l); u.uMid.value.set(now.x, now.y); u.uBend.value = now.k; u.uLen.value = now.l * first; u.uWide.value = now.w; u.uGrid.value = looks[i] === 'steps' ? 22 : 0;
      type.forEach((T, j) => { if (j === i) draw[looks[j]](T, since); else T.hide(); }); live = type[i]; if (ctx.page) ctx.page.ink = F.P[tone(i)[1]] || tone(i)[1];
      flight.update(state); kit.tick(S, state, 0); cue.update(state, [...cuts.map((c, j) => [t1 >= c && t1 >= 0, 'tick', { gain: .6 }]), [t1 >= cuts.at(-1) + .1, 'thud', { gain: .5 }]]);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
