// Two printed sheets. Sheet 1: the homeowners policy, a marker runs over the line that leaves the earthquake out. Sheet 2: the home as
// a printed house, and the slice of it that a separate quake policy still leaves to the owner, drawn to scale: 5 %, then up to 25 %.
(ctx, spec) => {
  const { kit } = ctx, { clamp, smooth } = kit;
  const S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: { paper: '#efe6d2', ink: '#17202c', red: '#c8361d', yellow: '#f4b51e', blue: '#1f3f66', grey: '#9a958a' } });
  const page = F.poster((d, t) => {
    d.field('blue'); d.rect(150, 440, 1620, 760, 'paper', { rot: -.008 });
    d.text('HOMEOWNERS POLICY', 250, 495, { size: 46, font: 'textBold', c: 'ink' }); d.text('sample page made up for this talk', 1670, 503, { size: 28, font: 'text', c: 'grey', align: 'right' });
    d.block(250, 558, 1420, 6, 'ink'); d.text('What we do not cover', 250, 585, { size: 40, font: 'textBold', c: 'ink' });
    for (let i = 0; i < 2; i++) for (let x = 250, k = 0; x < 1640 - i * 260; k++) { const w = 50 + (k * 37 + i * 53) % 90; d.block(x, 650 + i * 36, Math.min(w, 1640 - i * 260 - x), 12, 'grey'); x += w + 18; }
    d.block(235, 748, 870 * d.k(1.0, 1.9), 100, 'yellow'); d.block(235, 858, 1090 * d.k(1.9, 3.0), 100, 'yellow');
    d.text('Earth movement,', 250, 750, { size: 84, font: 'display', c: 'ink' }); d.text('including earthquake.', 250, 860, { size: 84, font: 'display', c: 'ink' });
    for (let x = 250, k = 0; x < 1500; k++) { const w = 60 + (k * 41) % 80; d.block(x, 1000, Math.min(w, 1500 - x), 12, 'grey'); x += w + 18; }
  });
  // the house is 600 units tall from the roof tip to the ground; its value is drawn as area, so the slice is a share of the area
  const home = F.shader(`
    vec3 sheet(vec2 p){ vec3 c=PAPER; float x=p.x-1320., y=p.y;
      float W= y<520.? 430.*clamp((y-250.)/270.,0.,1.) : 340.; float inside=max(abs(x)-W, max(250.-y, y-960.));
      put(c,ink(inside),BLUE);
      /* the area: roof triangle 270 high and 860 wide, walls 440 high and 680 wide. All of it is 415,300 units; 5 % is 30.5 units of wall, 25 % is 153 */
      float h5=30.5*ease(uA), h25=h5+122.2*ease(uB);
      if(h25>0.) put(c,ink(max(inside,960.-h25-y)),YELLOW);
      if(h5>0.) put(c,ink(max(inside,960.-h5-y)),RED);
      put(c,line(inside,8.),INK);
      put(c,ink(rect(p-vec2(1190.,640.),vec2(55.,55.),2.)),PAPER); put(c,ink(rect(p-vec2(1450.,640.),vec2(55.,55.),2.)),PAPER);
      put(c,ink(seg(p,vec2(830.,964.),vec2(1810.,964.),5.)),INK);
      return c; }`, { uniforms: { uA: 0, uB: 0 } });
  const low = F.print(home, '5%', { x: 1690, y: 880, size: 70, font: 'display', c: 'red' }), high = F.print(home, '25%', { x: 1690, y: 770, size: 70, font: 'display', c: 'ink' });
  let beat = 0; kit.hero(S, () => beat ? { x: 890, y: 250, w: 860, h: 720 } : { x: 235, y: 740, w: 1110, h: 220 });
  const flight = F.flight(spec.beats, { sheets: [page, home].map((_, i) => i), fly: 1.6 }), cue = kit.cues();
  return { enter() { cue.reset(); },
    update(state) { const p1 = state.p[1] ?? 0, a = clamp((p1 - .3) / .2), b = clamp((p1 - .55) / .3); home.u.uA.value = a; home.u.uB.value = b; low.show(smooth(a), { style: 'fade' }); high.show(smooth(b), { style: 'fade' }); beat = state.beat; flight.update(state);
      cue.update(state, [[(state.p[0] ?? 0) > .2, 'write', { gain: .6 }], [(state.p[0] ?? 0) > .42, 'write', { gain: .5, pitch: .9 }], [a > .1, 'stamp', { gain: .6 }], [b > .3, 'swell', { gain: .25 }]]); },
    render(target, state) { kit.tick(S, state); kit.finish(S, target, state); } };
}
