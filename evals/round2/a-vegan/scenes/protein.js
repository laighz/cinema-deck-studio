// Scene "protein": paper columns of greenhouse gas per 100 g of protein rise out of a sunset sea; beef pierces the clouds.
// Beat 2 rides the beef column up through the cloud ceiling. Beat 3: above the clouds only beef is left in the sun, and a
// thin glowing band at its crown (option band, a share of its height) shows how little of it is transport.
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
    const x = side * step * 21 + (side > 0 ? 3 : 0), z = -40 - step * 6; return [x, ground(x, z), z]; });
  const width = 7;
  // Paper columns with a ruler: a fine line every `tickEvery` value units, so height reads as an amount.
  const raw = top / 8, mag = Math.pow(10, Math.floor(Math.log10(raw))), tickEvery = o.tickEvery || [1, 2, 5, 10].map(f => f * mag).find(t => t >= raw) || raw;
  // Paper columns: fibres, ruled lines, light shining through the paper when the sun is behind them.
  const column = (tint, glow) => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float glow, tick, y0, bandY, bandK;
    void main(){ vec3 n=normalize(wn); float t=fract((wp.y-y0)/tick); float line=(1.-smoothstep(0.,.02*tick,min(t,1.-t)))*(1.-step(.9,abs(n.y)));
      float fib=fbm(wp.xy*vec2(3.,.35)+wp.z*2.)*.6+fbm(wp.zy*vec2(3.,.3))*.4; gloss=.05;
      vec3 c=shade(base*(.93+.1*fib)*(1.-.45*line),n,wp,glow);
      float back=max(dot(-n,keyDir),0.)*cloudShadow(wp); vec3 v=normalize(camPos-wp);
      c+=mix(keyC,vec3(1.),.5)*base*(back*.1+pow(max(dot(-v,sunDir),0.),3.)*.07)*(1.-.5*line);   // light through the paper
      float inBand=smoothstep(bandY-.04,bandY+.04,wp.y)*bandK; c=mix(c,vec3(1.,.36,.09)*(.9+.2*fib),inBand);   // the transport band: the top share of the column
      o=vec4(c,1.); }`,
    { base: { value: new THREE.Color(tint) }, glow: { value: glow }, tick: { value: tickEvery * k }, y0: { value: 0 }, bandY: { value: 1e9 }, bandK: { value: 0 } });
  const paper = column(o.tint || '#ece6da', 0), lit = column('#fff4e2', 0);
  const cols = values.map((v, i) => {
    const full = Math.max(.4, Math.abs(v) * k);   // built at full height, so the rounded edges stay small and the crown is flat
    const m = new THREE.Mesh(kit.roundedBox(width, full, width, .35).translate(0, full / 2, 0), i === hi ? lit : paper); m.userData.full = full;
    m.position.set(...place[i]); S.world.add(m); return m;
  });
  const under = values.map((_, i) => kit.label(S, o.labels?.[i], { size: 30, tint: S.pal.ink }));
  const over = values.map((_, i) => kit.label(S, o.valueLabels?.[i], { size: 36, tint: S.pal.ink, font: 'display' }));
  // The transport band: the top `band` share of the hero column, drawn in the column's own shader so its height is exact.
  const bandShare = Number.isFinite(o.band) ? o.band : .005;
  const bandLabel = kit.label(S, o.bandLabel, { size: 34, tint: S.pal.ink, font: 'display' });
  const T = place[hi];
  const rig = kit.shots(S, [
    { pos: [T[0] + 26, T[1] + 6, T[2] + 92], look: [T[0] - 6, T[1] + 22, T[2]], fov: 44 },
    { pos: [T[0] + 30, T[1] + cloudY * .72, T[2] + 52], look: [T[0], T[1] + cloudY * 1.25, T[2]], fov: 50 },   // under the ceiling, looking up as the column disappears into it
    { pos: [T[0] + 19, T[1] + H + 1.4, T[2] - 17], look: [T[0] - 7, T[1] + H - 4, T[2] + 3], fov: 32, via: [[T[0] + 70, T[1] + cloudY * 1.2, T[2] + 40], [T[0] + 52, T[1] + H * .94, T[2] - 12]], ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  const tmp = new THREE.Vector3();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const grow = kit.smooth(((state.p[0] ?? 0) - .05) / .75), ride = kit.smooth(state.p[1] ?? 0), crown = kit.smooth(state.p[2] ?? 0);
      kit.tick(S, state, Math.max(ride, crown));
      lit.uniforms.glow.value = .35 * crown;
      const camY = S.camera.position.y;
      cols.forEach((m, i) => {
        const delay = i === hi ? .25 : (order.indexOf(i) / n) * .4;
        const h = Math.max(.4, Math.abs(values[i]) * k * kit.smooth((grow - delay) / (1 - delay + 1e-6)));
        m.scale.y = h / m.userData.full; m.userData.h = h;
        const topY = place[i][1] + h, hidden = camY > cloudY && topY < cloudY;   // below the cloud sea when we are above it
        over[i].place([place[i][0], topY + 5, place[i][2]], hidden ? 0 : kit.smooth(grow * 1.6 - .4));
        under[i].place([place[i][0], place[i][1] + 2.2, place[i][2] + width * .8], camY > cloudY ? 0 : kit.smooth(grow * 1.6 - .5));
      });
      const bh = H * bandShare, bandOn = kit.smooth((crown - .35) / .4);
      lit.uniforms.bandY.value = T[1] + (cols[hi].userData.h ?? 0) - bh; lit.uniforms.bandK.value = bandOn;
      bandLabel.place([T[0] - 7, T[1] + (cols[hi].userData.h ?? 0) - .3, T[2] - 9], bandOn);   // to the right of the crown in the closing shot
      cue.update(state, [[grow > .3, 'thud', { gain: .5 }], [ride > .45, 'shimmer', { gain: .35 }], [crown > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .2 + .5 * ride); ctx.audio.param('hum', .1 + .3 * crown); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
