// Template "sheet": one drawing, two scenes (references/flat.md). In the first scene it is paper: a print pinned to a wall, with a
// measure and a note on it. In the second scene the same drawing fills the frame and runs. Both call draw(d, t), so the picture
// that wakes up is exactly the picture that hung there. Use it when a rule or a mechanism has to come out of the real world:
// a plan, a form, a patent, a page of a manual. Name this one file in both scenes and set "part".
// options: part 'wall' (first scene) | 'run' (second scene) · title, labels: words on the sheet · note, length: words of the two marks · ratio:
//          how much longer the long string is (its swing then takes the square root of that) · field, palette
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, run = o.part === 'run', S = kit.stage(run ? { palette: 'studio' } : { fov: 34, near: .2, far: 200, fog: .0008, sun: [-62, 34], window: false, probe: { box: [[-30, 0, 0], [30, 30, 40]] }, palette: { base: 'hall', key: '#ffe3c0', keyI: 3, fill: '#b9c8de', fillI: .9, bounce: 1, ground: '#5d4a38', post: { exposure: 1.02 } },
    pattern: { kind: 'window', at: [-30, 0, 12], facing: [1, 0, 0], aim: [2.5, 12.6, 0], size: [13, 15], bars: [3, 3], bar: .3 } }), pal = o.palette || 'bauhaus', ratio = o.ratio || 4, labels = o.labels || ['short string', 'long string'], TAU = Math.PI * 2;
  // the drawing: two pendulums from one beam. Their periods follow the square root of the length, so 4 times the length is 2 times the time.
  const beam = 420, len = [500 / ratio, 500], at = [520, 1290], T1 = 1.5, period = [T1, T1 * Math.sqrt(ratio)];
  const draw = (d, t) => {
    d.field(o.field || 'yellow'); d.line(260, beam, 1580, beam, 'ink', { lw: 18, cap: 'butt' }); for (let i = 0; i < 27; i++) d.line(278 + i * 48, beam - 10, 304 + i * 48, beam - 42, 'ink', { lw: 5 });
    len.forEach((l, i) => { const time = t > 90 ? 0 : Math.max(0, t - .6), A = -.5 * Math.cos(time / period[i] * TAU), x = at[i], c = i ? 'red' : 'blue';   // starts exactly as printed: pulled to the left
      d.arc(x, beam, l + 74 * (i ? 1 : .62), Math.PI / 2 - .5, Math.PI / 2 + .5, 'ink', { lw: 4, dash: [4, 16] }); d.line(x, beam, x + Math.sin(-.5) * l, beam + Math.cos(.5) * l, 'ink', { lw: 3, dash: [10, 14] });
      const X = x + Math.sin(A) * l, Y = beam + Math.cos(A) * l; d.line(x, beam, X, Y, 'ink', { lw: 7 }); d.circle(X, Y, i ? 58 : 38, c, { stroke: 'ink', lw: 7 }); d.circle(x, beam, 13, 'white', { stroke: 'ink', lw: 6 });
      const n = Math.floor(time / period[i] + .02); d.text(String(n), i ? 1640 : 720, 800, { size: 170, font: 'displayBold', c }); d.text(labels[i], i ? 1646 : 726, 852, { size: 34, font: 'textMed' }); });
    if (o.title) d.text(o.title, 260, 330, { size: 40, font: 'textBold' });
  };
  const frame = kit.card(S), cue = kit.cues();
  if (run) {
    const F = kit.flat(S, { palette: pal }); F.poster(draw); const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0) }); kit.hero(S, () => ({ x: at[1] - 330, y: beam, w: 660, h: 580 }));
    return { enter() { cue.reset(); }, update(state) { flight.update(state); kit.tick(S, state, 0); const t = flight.clock(state, 0) - .6; cue.update(state, Array.from({ length: 6 }, (_, i) => [t > period[0] * i, 'tick', { gain: .5, pitch: i % Math.round(period[1] / period[0]) ? 1.3 : .8 }])); }, render(target, state) { kit.finish(S, target, state); }, portal: frame.portal };
  }
  // the room: 1 unit = 10 cm. The print hangs on a painted wall, the light of one tall window rakes across it
  const W = 16, H = W * 9 / 16, y = 13, { THREE } = kit;
  kit.shadows(S, { center: [0, y, 0], radius: 13, size: 4096, sun: .05 }); kit.beams(S, { density: .0016 }); kit.dust(S, { count: 160, area: [-9, 9, 4, 20, 1, 9] });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), kit.surface(S, 'wall', { size: 26, tint: '#7d8a86', mix: .6 })); wall.position.set(0, 20, 0); wall.userData.noCast = true; S.world.add(wall);
  const paper = kit.print(S, { size: [W, H], px: 2048, at: [0, y, .12], bend: .012, grain: 8 }, kit.drawing(draw, { palette: pal })); kit.hero(S, paper.mesh);
  const P = (u, v) => [(u / 1920 - .5) * W, y + (.5 - v / 1080) * H, .3];   // a point of the drawing in the room
  const rig = kit.shots(S, [{ pos: [9.5, 11, 25], look: [-3.4, 14.6, 0] }, { pos: [4.2, 12.2, 20], look: [-1.2, 14.1, 0], ease: 'glide' }, { pos: [0, y, H / 2 / Math.tan(17 * Math.PI / 180) * .985], look: [0, y, 0], ease: 'glide', hold: .1 }].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), end = [at[1] - Math.sin(.5) * len[1], beam + Math.cos(.5) * len[1]], size = kit.measure(S, { from: P(at[1], beam), to: P(...end), text: o.length || ratio + ' × the string', side: 'left', offset: 34, size: 36, color: '#1b1b1d', halo: 0 }), note = kit.note(S, o.note || 'Same push, same weight', { at: P(at[0] - Math.sin(.5) * len[0], beam + Math.cos(.5) * len[0]), side: 'left', rise: -90 });
  return {
    enter() { cue.reset(); },
    update(state) { const p = i => kit.clamp(state.p[i] ?? 0), last = spec.beats.length - 1; rig.pose(state); captions.update(state); const leave = last > 1 ? kit.smooth(p(last) / .3) : 0;
      size.update(state, kit.smooth((p(1) - .3) / .4), leave); note.update(state, kit.smooth((p(1) - .6) / .35), leave); kit.tick(S, state, 0); cue.update(state, [[p(1) > .3, 'tick', { gain: .5 }]]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
