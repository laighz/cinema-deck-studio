// Scene "kelvin" (from template summit): temperatures counted from absolute zero as paper columns rising out of a sunset sea.
// Winter air, a room and heating water stand almost level; the camera rides up through the cloud layer, and above it
// only the top slice of the heating-water column glows: the small step a heat pump lifts.
// Added option: band (value above which the highlighted column glows in beat 3).
// options: values [numbers, linear], labels [names under the columns], valueLabels [over the columns], highlight index (default: largest),
//          cloud (value where the cloud layer sits, default 55 % of the largest), ground "sea"|"land", palette "sunset"|"gold"|"dusk", tint, tilt
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: o.palette || 'sunset', fov: 42, near: .3, far: 2600, fog: .0009, fogFall: .004, sun: [196, 7], key: [232, 20] });   // low sun ahead-left, key from the same side so the columns get a lit edge
  const values = Array.isArray(o.values) && o.values.length && o.values.every(Number.isFinite) ? o.values : [100, 24, 10, 3, 1];
  const top = Math.max(...values.map(Math.abs), 1e-9), n = values.length;
  const hi = Number.isInteger(o.highlight) ? o.highlight : values.indexOf(Math.max(...values));
  const H = 150, k = H / top, cloudY = (Number.isFinite(o.cloud) ? o.cloud : top * .55) * k;   // the tallest column is 150 units
  kit.sky(S, { cirrus: .45 });
  const sea = o.ground === 'land' ? null : kit.ocean(S, { level: 0, amp: .9 });
  const land = o.ground === 'land' ? kit.terrain(S, { valley: 160, height: 70, share: 0, rise: 0 }) : null;
  const ground = (x, z) => land ? land.heightAt(x, z) : 0;
  const deck = kit.clouds(S, { height: cloudY, coverage: .82, scale: .006, thickness: 30 });
  if (o.rays !== 0) kit.rays(S, { strength: o.rays ?? .6 });

  // Columns in a shallow arc facing the camera, the highlighted one in the middle.
  const order = values.map((_, i) => i).sort((a, b) => (a === hi ? -1 : b === hi ? 1 : a - b));
  const place = values.map((_, i) => { const slot = order.indexOf(i), side = slot % 2 ? 1 : -1, step = Math.ceil(slot / 2);
    const x = side * step * 34 + (side > 0 ? 3 : 0), z = -40 - step * 14; return [x, ground(x, z), z]; });
  const width = 7;
  // Paper columns with a ruler: a fine line every `tickEvery` value units, so height reads as an amount.
  const raw = top / 8, mag = Math.pow(10, Math.floor(Math.log10(raw))), tickEvery = o.tickEvery || [1, 2, 5, 10].map(f => f * mag).find(t => t >= raw) || raw;
  // Paper columns: fibres, ruled lines, light shining through the paper when the sun is behind them.
  const column = (tint, glow) => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float glow, tick, y0, band;
    void main(){ vec3 n=normalize(wn); float t=fract((wp.y-y0)/tick); float line=(1.-smoothstep(0.,.02*tick,min(t,1.-t)))*(1.-step(.9,abs(n.y)));
      float fib=fbm(wp.xy*vec2(3.,.35)+wp.z*2.)*.6+fbm(wp.zy*vec2(3.,.3))*.4; gloss=.05;
      float above=smoothstep(band-.6,band+.6,wp.y); float edge=exp(-abs(wp.y-band)*1.5)*step(.0,glow);
      vec3 tone=mix(base,vec3(1.,.62,.3),above*min(glow*3.,1.));
      vec3 c=shade(tone*(.93+.1*fib)*(1.-.45*line),n,wp,glow*above); c+=vec3(1.,.55,.25)*edge*glow*1.5;
      float back=max(dot(-n,keyDir),0.)*cloudShadow(wp); vec3 v=normalize(camPos-wp);
      c+=mix(keyC,vec3(1.),.5)*base*(back*.1+pow(max(dot(-v,sunDir),0.),3.)*.07)*(1.-.5*line);   // light through the paper
      o=vec4(c,1.); }`,
    { base: { value: new THREE.Color(tint) }, glow: { value: glow }, tick: { value: tickEvery * k }, y0: { value: 0 }, band: { value: (Number.isFinite(o.band) ? o.band : 1e9) * k } });
  const paper = column(o.tint || '#ece6da', 0), lit = column('#fff4e2', 0);
  const cols = values.map((v, i) => {
    const m = new THREE.Mesh(kit.roundedBox(width, 1, width, .35).translate(0, .5, 0), i === hi ? lit : paper);
    m.position.set(...place[i]); S.world.add(m); return m;
  });
  const under = values.map((_, i) => kit.label(S, o.labels?.[i], { size: 30, tint: S.pal.ink }));
  const over = values.map((_, i) => kit.label(S, o.valueLabels?.[i], { size: 36, tint: S.pal.ink, font: 'display' }));
  const T = place[hi];
  const rig = kit.shots(S, [
    { pos: [T[0] + 26, T[1] + 6, T[2] + 92], look: [T[0] - 6, T[1] + 22, T[2]], fov: 44 },
    { pos: [T[0] + 30, T[1] + cloudY * .72, T[2] + 52], look: [T[0], T[1] + cloudY * 1.25, T[2]], fov: 50 },   // under the ceiling, looking up as the column disappears into it
    { pos: [T[0] + 22, T[1] + H * 1.1, T[2] + 92], look: [T[0] - 20, T[1] + H * .8, T[2] - 6], fov: 40, via: [[T[0] + 38, T[1] + cloudY * 1.05, T[2] + 70]], ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  const tmp = new THREE.Vector3();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const grow = kit.smooth(((state.p[0] ?? 0) - .05) / .75), ride = kit.smooth(state.p[1] ?? 0), crown = kit.smooth(state.p[2] ?? 0);
      kit.tick(S, state, Math.max(ride, crown));
      lit.uniforms.glow.value = .9 * crown;
      const camY = S.camera.position.y;
      cols.forEach((m, i) => {
        const delay = i === hi ? .25 : (order.indexOf(i) / n) * .4;
        const h = Math.max(.4, Math.abs(values[i]) * k * kit.smooth((grow - delay) / (1 - delay + 1e-6)));
        m.scale.y = h;
        const topY = place[i][1] + h, hidden = camY > cloudY && topY < cloudY;   // below the cloud sea when we are above it
        over[i].place([place[i][0], topY + 5, place[i][2]], hidden ? 0 : kit.smooth(grow * 1.6 - .4));
        under[i].place([place[i][0], place[i][1] + 2.2, place[i][2] + width * .8], camY > cloudY ? 0 : kit.smooth(grow * 1.6 - .5));
      });
      cue.update(state, [[grow > .3, 'thud', { gain: .5 }], [ride > .45, 'shimmer', { gain: .35 }], [crown > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .2 + .5 * ride); ctx.audio.param('hum', .1 + .3 * crown); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
