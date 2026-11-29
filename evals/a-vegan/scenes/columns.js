// Scene "columns": one kilo of each food as a ruled paper column standing in a sunset sea.
// Beat 1: the columns rise to their emissions (linear scale, a ruled line every 20 kg CO2e).
// Beat 2: the camera rides up the beef column into the cloud ceiling.
// Beat 3: above the clouds only beef stands in the sun; a thin band at its very top lights up: the transport share.
// options: values [kg CO2e per kg], labels, valueLabels, highlight (default: largest), cloud (value at the cloud layer),
//          band (share of the hero column lit at its top in beat 3, 0..1)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'sunset', fov: 42, near: .3, far: 2600, fog: .0009, fogFall: .004, sun: [200, 6], key: [236, 19] });   // low sun ahead-left; key from the same side models the columns
  const values = Array.isArray(o.values) && o.values.length && o.values.every(Number.isFinite) ? o.values : [100, 40, 24, 12, 10, 3, 1];
  const top = Math.max(...values, 1e-9), n = values.length;
  const hi = Number.isInteger(o.highlight) ? o.highlight : values.indexOf(top);
  const H = 150, k = H / top, cloudY = (Number.isFinite(o.cloud) ? o.cloud : top * .5) * k;
  const band = Math.max(.002, Math.min(.2, Number.isFinite(o.band) ? o.band : .005));
  kit.sky(S, { cirrus: .5 });
  kit.ocean(S, { level: 0, amp: .8 });
  kit.clouds(S, { height: cloudY, coverage: .82, scale: .006, thickness: 28 });
  kit.rays(S, { strength: .55 });

  // A shallow arc facing the camera: beef in the middle, the rest alternating outward in order.
  const order = values.map((_, i) => i).sort((a, b) => (a === hi ? -1 : b === hi ? 1 : a - b));
  const place = values.map((_, i) => { const slot = order.indexOf(i), side = slot % 2 ? 1 : -1, step = Math.ceil(slot / 2);
    return [side * step * 20 + (side > 0 ? 2 : 0), 0, -40 - step * 9]; });
  const width = 7, tick = 20 * k;
  const column = (tint, isHero) => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float glow, tick, topY, bandH, bandOn;
    void main(){ vec3 n=normalize(wn); float t=fract(wp.y/tick); float line=(1.-smoothstep(0.,.018*tick,min(t,1.-t)))*(1.-step(.9,abs(n.y)));
      float fib=fbm(wp.xy*vec2(3.,.35)+wp.z*2.)*.6+fbm(wp.zy*vec2(3.,.3))*.4; gloss=.05;
      vec3 c=shade(base*(.93+.1*fib)*(1.-.45*line),n,wp,glow);
      float back=max(dot(-n,keyDir),0.)*cloudShadow(wp); vec3 v=normalize(camPos-wp);
      c+=mix(keyC,vec3(1.),.5)*base*(back*.1+pow(max(dot(-v,sunDir),0.),3.)*.07)*(1.-.5*line);
      float inBand=smoothstep(topY-bandH-.08,topY-bandH+.08,wp.y)*bandOn;   // the top slice of the column: transport
      c=mix(c,vec3(1.,.42,.1)*(1.7+.5*sin(seconds*2.5)),inBand*.95);
      o=vec4(c,1.); }`,
    { base: { value: new THREE.Color(tint) }, glow: { value: 0 }, tick: { value: tick }, topY: { value: 1e4 }, bandH: { value: band * H }, bandOn: { value: 0 } });
  const paper = column('#ebe4d7'), lit = column('#fff3df');
  const cols = values.map((v, i) => { const m = new THREE.Mesh(kit.roundedBox(width, 1, width, .3).translate(0, .5, 0), i === hi ? lit : paper); m.position.set(...place[i]); S.world.add(m); return m; });
  const under = values.map((_, i) => kit.label(S, o.labels?.[i], { size: 30, tint: S.pal.ink }));
  const over = values.map((_, i) => kit.label(S, o.valueLabels?.[i], { size: 34, tint: S.pal.ink, font: 'display' }));
  const bandLabel = kit.label(S, o.bandLabel, { size: 34, tint: S.pal.ink, font: 'display' });
  const T = place[hi];
  const rig = kit.shots(S, [
    { pos: [T[0] + 14, 5, T[2] + 104], look: [T[0] - 8, 26, T[2] - 4], fov: 46 },
    { pos: [T[0] + 34, cloudY * .6, T[2] + 60], look: [T[0], cloudY * 1.12, T[2]], fov: 52, ease: 'inOut' },
    { pos: [T[0] + 42, H * 1.012, T[2] + 24], look: [T[0] - 9, H * .972, T[2] - 2], fov: 30, via: [[T[0] + 40, cloudY * 1.1, T[2] + 52]], ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const grow = kit.smooth(((state.p[0] ?? 0) - .05) / .75), ride = kit.smooth(state.p[1] ?? 0), crown = kit.smooth(state.p[2] ?? 0);
      const mark = kit.smooth(((state.p[2] ?? 0) - .45) / .35);
      kit.tick(S, state, Math.max(ride * .5, crown));
      lit.uniforms.glow.value = .18 * crown; lit.uniforms.bandOn.value = mark;
      const camY = S.camera.position.y;
      cols.forEach((m, i) => {
        const delay = i === hi ? .25 : (order.indexOf(i) / n) * .4;
        const h = Math.max(.4, values[i] * k * kit.smooth((grow - delay) / (1 - delay + 1e-6)));
        m.scale.y = h;
        if (i === hi) lit.uniforms.topY.value = place[i][1] + h;
        const topY = place[i][1] + h, hidden = camY > cloudY && topY < cloudY;
        over[i].place([place[i][0], topY + 5, place[i][2]], hidden || i === hi && (ride > .3 || crown > .2) ? 0 : kit.smooth(grow * 1.6 - .4));
        under[i].place([place[i][0], 2.4, place[i][2] + width * .8], camY > cloudY * .6 ? 0 : kit.smooth(grow * 1.6 - .5));
      });
      bandLabel.place([T[0] + width * .5 + 7, lit.uniforms.topY.value - band * H * .5 - 2.5, T[2] + 2], mark);
      cue.update(state, [[grow > .3, 'thud', { gain: .5 }], [ride > .45, 'shimmer', { gain: .35 }], [mark > .5, 'bell', { gain: .32 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .2 + .5 * ride); ctx.audio.param('hum', .1 + .3 * crown); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
