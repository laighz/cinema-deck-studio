// The words from the emergency line, set in type. They are black on black; a yellow torch light runs along the lines in the rhythm of the
// voice and leaves them lit. Beat 2: hard cut, one word fills a red frame. The quote is real (facts: "call"); the rhythm is ours.
(ctx, spec) => {
  const { kit, THREE } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), { clamp } = kit;
  const LINES = [['WE NEED TO', .5, 1.5], ['GET PEOPLE', 1.75, 2.75], ['OFF THE BRIDGE', 2.95, 4.35], ['IMMEDIATELY', 5.3, 6.2]], X0 = 56, X1 = 1864, Y0 = 34, H = 232, STEP = 248;
  const sheet = F.shader(`vec3 sheet(vec2 p){ vec3 c=vec3(.012,.011,.013);
      for(int i=0;i<4;i++){ float y=${Y0 + H / 2}.+float(i)*${STEP}., h=uHead[i]; if(h<-150.) continue; float d=seg(p,vec2(-400.,y),vec2(h,y),${H / 2}.); float e=length((p-vec2(h,y))*vec2(.8,1.)); vec3 lit=mix(vec3(.93,.66,.05),vec3(1.,.80,.16),smoothstep(620.,60.,e)*uLive[i]); put(c,.10*exp(-max(d,0.)/90.)*uLive[i],lit); put(c,ink(d),lit); }
      return mix(c,vec3(.80,.075,.045),uRed); }`, { uniforms: { uHead: new THREE.Vector4(-999, -999, -999, -999), uLive: new THREE.Vector4(), uRed: 0 } });
  const rows = LINES.map(([text], i) => kit.type(S, text, { size: 240, font: 'anton', color: '#0a090a', x: 960, y: Y0 + H / 2 + i * STEP, on: sheet }));
  const set = (T, i, dy = 0) => { let l = 1e9, r = -1e9, h = 0; T.each(g => { l = Math.min(l, g.x - g.w / 2); r = Math.max(r, g.x + g.w / 2); h = Math.max(h, g.h); return { alpha: 0 }; }); const k = (X1 - X0) / (r - l), v = (H - 40) / h, y = Y0 + H / 2 + i * STEP; T.each(g => ({ dx: X0 + (g.x - l) * k - g.x, dy: y - g.y + dy, sx: k, sy: v, alpha: 1 })); };
  // the last word again, alone, from edge to edge in its own proportions, said syllable by syllable; then it stands three times on the sheet, like a word that keeps ringing
  const BEAT = [0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4], ring = [0, 1, 2].map(i => kit.type(S, 'IMMEDIATELY', { size: 420, font: 'anton', color: i === 1 ? '#fff6e6' : '#7d0a06', x: 960, y: 540, on: sheet }));
  const say = t => { ring.forEach((T, i) => { let l = 1e9, r = -1e9, h = 0; T.each(g => { l = Math.min(l, g.x - g.w / 2); r = Math.max(r, g.x + g.w / 2); h = Math.max(h, g.h); return { alpha: 0 }; }); const k = 1836 / (r - l), up = h * k + 15;
      T.each((g, n) => { const p = i === 1 ? clamp((t - .02 - BEAT[n] * .17) / .16) : clamp((t - .98) / .22), pop = i === 1 ? 1 + .22 * (1 - kit.EASE.out(p)) : 1; return { dx: 42 + (g.x - l) * k - g.x, dy: 512 + (i - 1) * up * (i === 1 ? 1 : kit.EASE.out(p)) - g.y, sx: k * pop, sy: k * pop, alpha: p > 0 ? 1 : 0 }; }); }); };
  const cite = [0, 1].map(i => F.print(sheet, spec.beats[i]?.source || '', i ? { x: 44, y: 1046, size: 26, font: 'text', c: 'white' } : { x: 60, y: 1034, size: 26, font: 'text', c: 'paper' }));
  const flight = F.flight(spec.beats.map(b => ({ ...b, source: '' })), { sheets: [0, 0], captions: false }), cue = kit.cues(); let red = false; kit.hero(S, () => red ? { x: 47, y: 40, w: 1826, h: 1000 } : { x: 0, y: Y0, w: 1920, h: STEP * 4 });
  return { enter() { cue.reset(); },
    update(state) {
      flight.update(state); const t0 = (state.p[0] ?? 0) * (spec.beats[0].seconds ?? 9), p1 = state.p[1] ?? 0, t1 = p1 * (spec.beats[1]?.seconds ?? 5); red = p1 > 0; sheet.u.uRed.value = red ? 1 : 0;
      LINES.forEach(([, a, b], i) => { const k = clamp((t0 - a) / (b - a)), g = k * k * (3 - 2 * k) * .35 + k * .65; sheet.u.uHead.value.setComponent(i, t0 <= a ? -999 : -130 + g * (1920 + 420)); sheet.u.uLive.value.setComponent(i, clamp((t0 - a) * 8) * (1 - clamp((t0 - b) * 3))); if (red) rows[i].hide(); else set(rows[i], i); });
      if (red) say(t1); else ring.forEach(T => T.hide());
      cite[0].show(red ? 0 : kit.smooth(clamp((t0 - 6.6) / .6)), { style: 'fade' }); cite[1].show(red ? kit.smooth(clamp((t1 - 1.6) / .5)) : 0, { style: 'fade' }); if (ctx.page) ctx.page.ink = red ? '#fff6e6' : '#f0b010';
      cue.update(state, [...LINES.map(([, a], i) => [t0 > a, i < 3 ? 'switch' : 'rise', { gain: i < 3 ? .5 : .35, pitch: 1 + i * .05 }]), ...[0, 1, 2, 3, 4].map(i => [red && t1 > .02 + i * .17, 'thud', { gain: i ? .55 : .9, pitch: 1 + i * .04 }])]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); } };
}
