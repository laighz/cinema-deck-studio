// A stone causeway in a meadow valley at golden hour: one block per day, height = how automatic the behaviour feels.
// The heights follow a curve that rises fast and levels off (95 % of the plateau on day `mid`). Illustration of the shape.
// beat 1 the causeway builds day by day; beat 2 the camera rides its top to the glowing block of day `mid`;
// beat 3 looks back down at day `early`, still on the slope; beat 4 two more causeways build: fastest (`fast`) and slowest (`slow`, forecast past `study`).
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const num = (v, d) => Number.isFinite(v) ? v : d;
  const MID = num(o.mid, 66), FAST = num(o.fast, 18), SLOW = num(o.slow, 254), STUDY = num(o.study, 84), EARLY = num(o.early, 21);
  const S = kit.stage({ palette: 'gold', fov: 42, near: .5, far: 2600, fog: .00045, fogFall: .01, sun: [62, 7], key: [60, 11] });   // low sun front-right: side light on the causeway
  kit.sky(S, { cirrus: .5 });
  const land = kit.terrain(S, { valley: 235, height: 125, seed: 5, fieldSize: 9, farms: false, grass: '#4b5f2c' });
  const clump = (x, z) => Math.sin(x * .029 + Math.sin(z * .019) * 2) * Math.sin(z * .025 + Math.cos(x * .011) * 2);
  kit.scatter(S, land, { count: 2400, area: [-520, 520, -520, 320], tint: '#2b4123', size: [5, 12, 5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 235; return r > .82 && r < 2 && h > 3 && h < 70 && clump(x, z) > .1; } });
  kit.scatter(S, land, { count: 260, area: [-200, 220, -160, 120], tint: '#3a5428', size: [4, 6, 4], shape: 'tree', seed: 11,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 235; return r > .35 && r < .85 && Math.abs(z) > 30 && clump(x * 1.6, z * 1.6) > .45; } });
  kit.clouds(S, { height: 320, coverage: .56, scale: .0032, thickness: 34 });   // their shadows dapple the meadow
  kit.rays(S, { strength: .35 });
  kit.shadows(S, { center: [0, 8, -6], radius: 46, soft: 1.8 });
  kit.dof(S, { aperture: 1, maxBlur: 10 });

  const DS = .62, W = 3.2, H = 15, X0 = -26;
  const curve = (day, D) => 1 - Math.exp(-Math.log(20) * day / D);   // 95 % of the plateau on day D
  const stone = (z, D, days, tint) => {
    const parts = [];
    for (let i = 0; i < days; i++) {
      const x = X0 + (i + .5) * DS, g = land.heightAt(x, z), top = g + .5 + H * curve(i + 1, D), bottom = g - 2;
      parts.push([kit.roundedBox(DS * .965, top - bottom, W, .04, 1).translate(x, (top + bottom) / 2, z), 0]);
    }
    const m = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float x0, ds, reveal, study, hot, cool, hotDay, coolDay;
      void main(){ float day=floor((wp.x-x0)/ds); if(day>=reveal) discard; vec3 n=normalize(wn);
        float f1=fbm(wp.xz*.9+wp.y*.6), f2=fbm(wp.xy*3.1+wp.z*2.3); gloss=.22;
        vec3 b=base*(.68+.48*f1)*(.86+.28*f2)*(.86+.24*fract(sin(day*12.9898)*43758.5453));
        float fc=step(study-.5,day); b=mix(b,vec3(.9,.87,.8),fc*.6);                 // forecast days: paler stone
        float h=hot*(1.-step(.5,abs(day-hotDay))), c2=cool*(1.-step(.5,abs(day-coolDay)));
        vec3 c=shade(b,n,wp,0.);
        c+=accent*h*(1.3+.9*max(n.y,0.)); c+=vec3(.78,.88,1.)*c2*(.5+.5*max(n.y,0.));
        o=vec4(c,1.); }`,
      { base: { value: new THREE.Color(tint) }, x0: { value: X0 }, ds: { value: DS }, reveal: { value: 0 }, study: { value: 1e4 },
        hot: { value: 0 }, cool: { value: 0 }, hotDay: { value: -9 }, coolDay: { value: -9 } });
    const mesh = new THREE.Mesh(kit.merge(parts), m); S.world.add(mesh);
    return { mesh, u: m.uniforms, top: i => land.heightAt(X0 + (i + .5) * DS, z) + .5 + H * curve(i + 1, D), x: i => X0 + (i + .5) * DS, z };
  };
  const hero = stone(0, MID, STUDY, '#c4b9a6');
  const fast = stone(-10, FAST, STUDY, '#97907f');
  const slow = stone(-21, SLOW, Math.round(SLOW), '#97907f');
  hero.u.hotDay.value = MID - 1; hero.u.coolDay.value = EARLY - 1;
  fast.u.hotDay.value = FAST - 1; slow.u.hotDay.value = Math.round(SLOW) - 1; slow.u.study.value = STUDY;

  const L = o.labels || [];
  const lab21 = kit.label(S, L[0], { size: 32, tint: S.pal.ink, font: 'display' });
  const lab66 = kit.label(S, L[1], { size: 36, tint: S.pal.ink, font: 'display' });
  const labFast = kit.label(S, L[2], { size: 30, tint: S.pal.ink, font: 'display' });
  const labSlow = kit.label(S, L[3], { size: 30, tint: S.pal.ink, font: 'display' });

  const hx = hero.x, ht = hero.top;
  // Key 0 is where beat 1 starts; beat i ends on key i (state.p is shifted by one in update).
  const rig = kit.shots(S, [
    { pos: [-2, 9, 56], look: [-4, 8.5, 0], fov: 40, aperture: .1 },
    { pos: [5, 9.5, 50], look: [-1, 8.5, 0], fov: 40, aperture: .1 },                                                        // side view of the whole causeway
    { pos: [hx(47), ht(47) + 3.4, -6.2], look: [hx(MID - 1) + 1.5, ht(MID - 1) - .4, 3.4], fov: 46,                         // ride the top toward the sun to the lit block
      via: [[hx(3), ht(3) + 6, -15], [hx(20), ht(20) + 4.5, -9]], ease: 'glide', aperture: .45 },
    { pos: [hx(12), ht(40) + 7, 36], look: [hx(40), ht(30) - 7, 0], fov: 44,                                        // side view again: day 21 still on the slope
      via: [[hx(40), ht(60) + 10, 22]], ease: 'glide', aperture: .2 },
    { pos: [-48, 38, 74], look: [34, 6, -20], fov: 46, ease: 'glide', hold: .25, aperture: 0 },                              // crane up: three causeways
  ].slice(0, spec.beats.length + 1));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose({ ...state, p: [1, ...state.p] });
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, p3 = state.p[3] ?? 0;
      const build = kit.smooth(p0 / .8) * STUDY + (state.beat > 0 ? STUDY : 0);
      hero.u.reveal.value = Math.min(STUDY, build);
      const hot = kit.smooth((p1 - .5) / .3), cool = kit.smooth((p2 - .35) / .35);
      hero.u.hot.value = hot; hero.u.cool.value = cool;
      fast.u.reveal.value = STUDY * kit.smooth(p3 / .55); slow.u.reveal.value = Math.round(SLOW) * kit.smooth((p3 - .05) / .75);
      const ends = kit.smooth((p3 - .6) / .25); fast.u.hot.value = ends; slow.u.hot.value = ends;
      kit.tick(S, state, Math.max(hot, cool, ends));
      lab66.place([hx(MID - 1), ht(MID - 1) + 2.4, 0], hot * (1 - kit.smooth(p3 * 4)));
      lab21.place([hx(EARLY - 1), ht(EARLY - 1) + 2.2, 0], cool * (1 - kit.smooth(p3 * 4)));
      labFast.place([fast.x(FAST - 1), fast.top(FAST - 1) + 3, fast.z], ends);
      labSlow.place([slow.x(Math.round(SLOW) - 1), slow.top(Math.round(SLOW) - 1) + 3, slow.z], ends);
      const taps = [.08, .16, .25, .35, .46, .58, .7].map(t => [p0 > t, 'domino', { gain: .18 + t * .2, pitch: 1.5 - t * .6 }]);
      cue.update(state, [...taps, [p1 > .1, 'rise', { gain: .35 }], [hot > .5, 'shimmer', { gain: .4 }], [cool > .5, 'bell', { gain: .25, pitch: .8 }],
        [p3 > .03, 'whoosh', { gain: .45 }], [ends > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .2 + .35 * kit.smooth(p1) * (1 - p2 * .5) + .3 * p3); ctx.audio.param('hum', .08 + .25 * hot); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state, { contrast: 1.2 }); },
  };
}
