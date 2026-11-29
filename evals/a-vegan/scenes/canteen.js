// Scene "canteen": one tray with an empty white plate on a long oak table in a sunlit canteen.
// mode "open":  beat 1 the plate lands on the tray (hook, callback planted); beat 2 the camera cranes up over
//               rows of identical trays on long tables (food's share of all greenhouse gases).
// mode "close": beat 1 two paper receipts rise beside the tray (vegan day vs medium-meat day);
//               beat 2 thirty trays line up down the table, one per day; beat 3 back to the opening angle,
//               the first tray takes the accent light (callback returned).
// options: mode "open"|"close", days (trays in the row, close mode), labels [vegan slip, meat slip, first tray, last tray],
//          slips [kg vegan, kg meat] (close mode)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const close = o.mode === 'close';
  const S = kit.stage({ palette: 'hall', fov: 36, near: .03, far: 160, fog: .016, sun: [-76, 27] });   // low morning sun from the left windows
  kit.room(S, { pool: [-.6, .6], wall: -8.5, floor: 'stone', window: [6, 3, 1.15], wallTint: '#bfb09a' });
  kit.dust(S, { count: 900, area: [-3, 3, .5, 3.2, -2, 2.4] });
  kit.shadows(S, { center: [-1.2, .75, 0], radius: close ? 5 : 3.2, soft: 2.4 });
  kit.dof(S, { aperture: 1, maxBlur: 12 });
  const add = (geo, mat, at) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); S.world.add(m); return m; };
  // end wall of the hall, so a look down the long table never runs into the void
  const endWall = add(new THREE.PlaneGeometry(60, 24), kit.material(S, { tint: '#b3a48f', kind: 'plaster' }), [-27, 12, 0]); endWall.rotation.y = Math.PI / 2; endWall.userData.noCast = true;

  // Oak table tops: planks along x, grain and pores, a satin finish that catches the window.
  const wood = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base;
    void main(){ vec3 n=normalize(wn); float plank=floor(wp.z/.18); float g=fbm(vec2(wp.x*.7+plank*3.1,wp.z*16.))*.6+noise(vec2(wp.x*2.5,wp.z*70.))*.4;
      float seam=1.-smoothstep(0.,.004,min(fract(wp.z/.18),1.-fract(wp.z/.18))*.18); gloss=.32;
      vec3 b=base*(.72+.4*g)*(.9+.2*hash(vec2(plank,2.)))*(1.-.5*seam*step(.9,n.y));
      o=vec4(shade(b,n,wp,0.),1.); }`, { base: { value: new THREE.Color('#7b5639') } });
  const TABLE_Y = .75, LEN = 26;
  const tables = close ? [0] : [0, -2.6, -5.2, 2.6];
  tables.forEach(z => add(kit.roundedBox(LEN, .05, .92, .02), wood, [-LEN / 2 + 3, TABLE_Y - .025, z]));
  // legs and benches as instanced blocks
  const legs = [], benches = [];
  tables.forEach(z => { for (let x = 2.4; x > -LEN + 3; x -= 2.2) { legs.push([x, 0, z - .36], [x, 0, z + .36]); }
    benches.push([-LEN / 2 + 3, .42, z - .78], [-LEN / 2 + 3, .42, z + .78]); });
  kit.field(S, { layout: legs, shape: 'box', size: [.06, TABLE_Y - .05, .06], tint: '#2b2622' });
  const bench = kit.field(S, { layout: benches, shape: 'box', size: [LEN, .05, .34], tint: '#6f4a2e' });
  bench.apply(() => ({ h: 1 }));

  // The hero: a sage tray, an empty plate (lathe with a real rim), fork, knife and a glass.
  const trayMat = kit.material(S, { tint: '#93a898', kind: 'matte' });
  const plateMat = kit.material(S, { tint: '#f4f1ea', kind: 'plaster' });
  const steel = kit.material(S, { tint: '#d4d7da', kind: 'metal' });
  const glassMat = kit.material(S, { tint: '#bfd8de', kind: 'glass' });
  const HERO = [0, TABLE_Y, .2];
  const hero = new THREE.Group(); hero.position.set(...HERO); S.world.add(hero);
  const tray = new THREE.Mesh(kit.roundedBox(.46, .022, .34, .009).translate(0, .011, 0), trayMat); hero.add(tray);
  const lip = new THREE.Mesh(kit.roundedBox(.44, .006, .32, .003).translate(0, .023, 0), kit.material(S, { tint: '#879c8c', kind: 'matte' })); hero.add(lip);
  const profile = [[0, 0], [.085, 0], [.092, .004], [.1, .011], [.118, .019], [.131, .024], [.134, .027], [.128, .026], [.112, .02], [.094, .012], [.086, .009], [0, .009]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const plate = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), plateMat); hero.add(plate);
  const fork = new THREE.Mesh(kit.roundedBox(.014, .004, .19, .002), steel); fork.position.set(-.165, .027, .01); fork.rotation.y = .03; hero.add(fork);
  const knife = new THREE.Mesh(kit.roundedBox(.016, .004, .21, .002), steel); knife.position.set(.165, .027, .01); knife.rotation.y = -.03; hero.add(knife);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.036, .031, .11, 40, 1, false).translate(0, .055 + .024, 0), glassMat); glass.position.set(.15, 0, -.115); hero.add(glass);

  // Other trays: the canteen (open) or the thirty days down one table (close).
  const pitch = .62, days = Math.max(2, Math.min(60, o.days || 30));
  const spots = [];
  if (close) for (let i = 1; i < days; i++) spots.push([HERO[0] - i * pitch, TABLE_Y, HERO[2]]);
  else tables.forEach(z => { for (let x = 2.6; x > -LEN + 3.4; x -= pitch) for (const side of [-.2, .2]) {
    if (z === 0 && side > 0 && Math.abs(x) < pitch * .6) continue; spots.push([x, TABLE_Y, z + side]); } });
  const trays = kit.field(S, { layout: spots, shape: 'box', size: [.46, .022, .34], tint: '#93a898' });
  const plates = kit.field(S, { layout: spots.map(([x, y, z]) => [x, y + .02, z]), shape: 'cylinder', size: [.26, .008, .26], tint: '#f1eee7' });

  // Close mode: two paper receipts standing next to the tray, height = kg CO2e of one day.
  const slipVals = Array.isArray(o.slips) ? o.slips : [2.47, 7.04];
  const paper = kit.material(S, { tint: '#efe9dd', kind: 'paper' }), paperHot = kit.material(S, { tint: '#efe4d2', kind: 'paper' });
  const slips = close ? slipVals.map((v, i) => add(kit.roundedBox(.075, 1, .006, .002).translate(0, .5, 0), i ? paperHot : paper, [.34 + i * .13, TABLE_Y, .05 - i * .05])) : [];
  const labels = (o.labels || []).map((t, i) => kit.label(S, t, { size: i < 2 ? 26 : 28, tint: S.pal.ink, font: i < 2 ? 'textMed' : 'display' }));

  const T = HERO;
  const opening = { pos: [T[0] + .8, T[1] + .36, T[2] + 1.0], look: [T[0] - .38, T[1] + .1, T[2] - .25], fov: 34, aperture: .5, focus: 1.25 };
  const keys = close ? [
    { pos: [T[0] + .62, T[1] + .5, T[2] + 1.05], look: [T[0] - .02, T[1] + .2, T[2] - .05], fov: 34, aperture: .35 },
    { pos: [T[0] + 1.3, T[1] + .95, T[2] + .75], look: [T[0] - 7, T[1] - .35, T[2] + 1.7], fov: 38, via: [[T[0] + 1.1, T[1] + .75, T[2] + 1.2]], ease: 'glide', aperture: .15 },
    { ...opening, via: [[T[0] + 1.1, T[1] + .6, T[2] + 1.2]], ease: 'glide', aperture: .6 },
  ] : [
    opening,
    { pos: [T[0] + 3.4, T[1] + 4.6, T[2] + 5.4], look: [T[0] - 3.2, T[1] - .3, T[2] - 2.2], fov: 40, via: [[T[0] + 1.2, T[1] + 1.1, T[2] + 2]], ease: 'glide', aperture: 0 },
  ];
  const rig = kit.shots(S, keys.slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();
  const kgScale = .055;

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p = i => state.p[i] ?? 0;
      if (!close) {
        const land = kit.smooth((p(0) - .05) / .45), rise = kit.smooth(p(1));
        plate.position.y = .32 * (1 - land) * (1 - land); plate.rotation.y = (1 - land) * .4;
        [fork, knife, glass].forEach((m, i) => { const k = kit.smooth((p(0) - .35 - i * .08) / .3); m.visible = k > .01; m.position.y = (m === glass ? 0 : .027) + .12 * (1 - k); });
        kit.tick(S, state, rise);
        trayMat.uniforms.glow.value = .12 * rise;
        cue.update(state, [[land > .97, 'thud', { gain: .45, pitch: 1.4 }], [p(0) > .6, 'click', { gain: .25 }], [rise > .1, 'rise', { gain: .35 }], [rise > .8, 'shimmer', { gain: .25 }]]);
        if (state.dt > 0) { ctx.audio.param('hum', .12 + .2 * rise); ctx.audio.param('wind', .05 + .25 * rise); }
      } else {
        const up = kit.smooth((p(0) - .1) / .6), row = p(1), home = kit.smooth(p(2));
        slips.forEach((m, i) => { const k = kit.smooth(up * 1.3 - i * .3) * (1 - kit.smooth(row * 2.5)); m.scale.y = Math.max(.001, slipVals[i] * kgScale * k); m.visible = k > .001; });
        const n = spots.length;
        trays.apply(i => { const k = kit.smooth((row * 1.25 - .08 - i / n) * 6); return { s: k > .01 ? 1 : 0, y: .25 * (1 - k) }; });
        plates.apply(i => { const k = kit.smooth((row * 1.25 - .08 - i / n) * 6 - .4); return { s: k > .01 ? 1 : 0, y: .25 * (1 - k) }; });
        kit.tick(S, state, home);
        trayMat.uniforms.glow.value = .9 * home; plateMat.uniforms.glow.value = .35 * home;
        const show0 = kit.smooth(up * 2 - .8) * (1 - home);
        labels[0]?.place([.34, TABLE_Y + slipVals[0] * kgScale + .05, .05], show0 * (1 - kit.smooth(row * 3)));
        labels[1]?.place([.47, TABLE_Y + slipVals[1] * kgScale + .05, 0], show0 * (1 - kit.smooth(row * 3)));
        labels[2]?.place([T[0], T[1] + .2, T[2]], kit.smooth(row * 3 - 1.4) * (1 - home));
        labels[3]?.place([T[0] - (days - 1) * pitch, T[1] + .2, T[2]], kit.smooth(row * 1.4 - .9) * (1 - home));
        cue.update(state, [[up > .2, 'paper', { gain: .4 }], [row > .15, 'tick', { gain: .3 }], [row > .35, 'tick', { gain: .3, pitch: 1.1 }], [row > .55, 'tick', { gain: .3, pitch: 1.2 }], [row > .75, 'tick', { gain: .3, pitch: 1.3 }], [home > .6, 'bell', { gain: .32 }]]);
        if (state.dt > 0) { ctx.audio.param('hum', .12 + .25 * home); ctx.audio.param('tension', .05 + .2 * row * (1 - home)); }
      }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
