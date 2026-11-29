// Scene "trails": a valley at blue hour. Each glowing route is one diary entry of a day.
// Beat 1: one route draws itself between the lit places of a day.
// Beat 2: the habit share of all routes re-traces the same loop and becomes one bright bundle; the rest are dim one-offs.
// Beat 3: the routes keep running on their own while the camera pulls far back.
// options: share (0..1, fraction of routes that are habits), lines (total routes)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const share = Number.isFinite(o.share) ? o.share : .43;
  const L = Math.max(10, Math.min(90, o.lines ?? 60));
  const habitN = Math.round(L * share);
  const S = kit.stage({ palette: 'dusk', fov: 40, near: .5, far: 2600, fog: .0012, fogFall: .01, sun: [205, 3], key: [205, 9] });   // last light behind the far ridge
  kit.sky(S, { cirrus: .5 });
  const land = kit.terrain(S, { valley: 150, height: 120, seed: 7, fieldSize: 8, lake: [95, -70, 26],
    grass: '#3f4d36', fieldA: '#4e5a36', fieldB: '#6b6044', rock: '#5b5450', share: 0, rise: 0 });
  kit.ocean(S, { level: .2, amp: .05, speed: .4 });
  const clump = (x, z) => Math.sin(x * .031 + Math.sin(z * .017) * 2) * Math.sin(z * .027 + Math.cos(x * .013) * 2);
  kit.scatter(S, land, { count: 2400, area: [-420, 420, -420, 300], tint: '#1f2a1f', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 150; return r > .8 && r < 2.1 && h > 1.5 && h < 60 && clump(x, z) > .1; } });
  kit.clouds(S, { height: 720, coverage: .35, scale: .003, thickness: 30 });

  // Places of a day, on the valley floor.
  const P = { home: [-78, 46], shop: [-48, -6], lecture: [38, -34], canteen: [66, 6], library: [6, -66], gym: [-34, -56], park: [72, 58], station: [-96, -36], friend: [20, 70] };
  const names = Object.keys(P);
  const at = ([x, z], lift = .9) => [x, land.heightAt(x, z) + lift, z];
  let seed = 11; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const route = (stops, wobble, jitter) => {
    const pts = [];
    stops.forEach((name, k) => {
      const a = P[name];
      if (k) {
        const b = P[stops[k - 1]], dx = a[0] - b[0], dz = a[1] - b[1], len = Math.hypot(dx, dz) || 1, nx = -dz / len, nz = dx / len;
        const bend = (rnd() - .5) * wobble;
        for (const t of [.25, .5, .75]) { const off = Math.sin(t * Math.PI) * bend + (rnd() - .5) * jitter;
          pts.push(at([b[0] + dx * t + nx * off, b[1] + dz * t + nz * off])); }
      }
      pts.push(at([a[0] + (rnd() - .5) * jitter, a[1] + (rnd() - .5) * jitter]));
    });
    return pts;
  };
  const loop = ['home', 'shop', 'lecture', 'canteen', 'lecture', 'home'];
  const lines = [];
  for (let i = 0; i < L; i++) {
    const habit = i < habitN;
    let stops;
    if (habit) stops = loop;
    else { const n = 2 + Math.floor(rnd() * 2); stops = Array.from({ length: n }, () => names[Math.floor(rnd() * names.length)]).filter((s, k, a) => !k || s !== a[k - 1]); if (stops.length < 2) stops.push('park'); }
    const pts = habit ? route(stops, 6, 1.6) : route(stops, 70, 10);
    const ln = kit.line(S, pts, { tint: habit ? '#ffb45e' : '#5f7fa8', width: habit ? .32 : .22 });
    lines.push({ ln, habit, phase: rnd(), speed: .55 + rnd() * .35, start: habit ? i / Math.max(1, habitN) : rnd() });
  }
  // Lights of the places and of the villages around them.
  const lamps = kit.field(S, { layout: names.map(n => at(P[n], .2)), shape: 'sphere', size: [2.4, 2.4, 2.4], tint: '#ffd9a0' });
  const village = kit.scatter(S, land, { count: 520, area: [-130, 130, -110, 110], shape: 'sphere', size: [.8, .8, .8], tint: '#ffcf8a', seed: 5,
    where: (x, z) => names.some(n => Math.hypot(x - P[n][0], z - P[n][1]) < 10 + 8 * Math.abs(Math.sin(x * .3 + z * .2))) });
  village.apply(i => ({ s: .6 + .7 * Math.abs(Math.sin(i * 7.7)), tint: i % 5 ? '#ffcf8a' : '#ffe8c4', glow: 1 }));
  const labels = [['Home', 'home'], ['Lecture hall', 'lecture'], ['Canteen', 'canteen']].map(([t, n]) => [kit.label(S, t, { size: 26, tint: '#fff1df' }), at(P[n], 9)]);

  const rig = kit.shots(S, [
    { pos: [-52, 28, 96], look: [8, 0, -12], fov: 42 },
    { pos: [-50, 175, 190], look: [-26, 0, -6], fov: 40, via: [[-60, 60, 130]], ease: 'glide' },
    { pos: [40, 340, 250], look: [-40, 0, -10], fov: 38, log: true, ease: 'inOut' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      const first = kit.smooth((p0 - .1) / .75), many = kit.clamp((p1 - .05) / .8), run = state.beat >= 2;
      kit.tick(S, state, Math.max(kit.smooth(p1), kit.smooth(p2)));
      lines.forEach((l, i) => {
        let k = 0;
        if (i === 0) k = first;
        else if (state.beat >= 1) k = l.habit ? kit.smooth((many - l.start * .8) / .2) : kit.smooth((many - l.start * .75) / .25);
        if (run && l.habit) {   // the loop keeps tracing itself: staggered heads run along the bundle
          const c = (state.t * l.speed * .12 + l.phase) % 1, w = kit.smooth(p2 * 3);
          k = kit.lerp(1, .15 + .85 * c, w);
        }
        l.ln.mesh.visible = k > .001; l.ln.set(k);
      });
      lamps.apply(() => ({ glow: 1.2 }));
      labels.forEach(([lab, p]) => lab.place(p, state.beat === 0 ? kit.smooth((p0 - .3) / .4) : 0));
      cue.update(state, [[first > .2, 'whoosh', { gain: .15 }], [many > .3, 'shimmer', { gain: .35 }], [p2 > .4, 'bell', { gain: .28 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .2 + .3 * p2); ctx.audio.param('hum', .1 + .25 * many); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, { exposure: .95 }); },
    portal: frame.portal,
  };
}
