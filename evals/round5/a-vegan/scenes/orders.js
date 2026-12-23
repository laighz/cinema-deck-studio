// The kitchen pass. Ten order slips on a line are one person's year; the hall behind them holds one slip for every million animals.
// 1 unit = 10 cm. A slip is .8 x 1.7.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, V3 = THREE.Vector3;
  const S = kit.stage({ fov: 32, near: .2, far: 700, fog: .0055, sun: [24, 38], palette: { base: 'night', key: '#ffc58a', keyI: 2.3, fill: '#4b5f78', sky: ['#0b1016', '#1d2630', '#5b4433'], ground: '#2a211b', fog: '#17171a', ink: '#fbf4e8', muted: '#d9cbb8', accent: '#ff7a3c', post: { exposure: 1.02, vignette: .3, saturation: 1.05, bloom: .5 } } });
  const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 800), kit.surface(S, 'tiles', { size: 12, tint: '#5b4a40', mix: .6, rough: .22 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -300); S.world.add(floor);
  const SIZE = [.8, 1.7], RED = '#d2401f';
  const slip = (g, w, h, font, k) => { g.fillStyle = '#23201d'; g.font = font('monoMed', 58); g.textAlign = 'left'; g.fillText('ORDER', 34, 236); g.textAlign = 'right'; g.fillText(String(k + 1), w - 34, 236); g.fillRect(34, 268, w - 68, 5); g.textAlign = 'left'; g.font = font('mono', 50); g.fillText('1 ×', 34, 380); g.font = font('monoMed', 80); g.fillText('animal', 34, 486); g.fillRect(34, h - 170, w - 68, 5); g.font = font('mono', 44); g.fillText('this year', 34, h - 92); };
  const answer = (hen, size) => (g, w, h, font) => { g.fillStyle = hen ? RED : '#e9e2d3'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2 + h * .035); g.rotate(-Math.PI / 2); g.fillStyle = hen ? '#fff6e6' : '#4a443c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('displayBold', size); g.fillText(hen ? 'CHICKEN' : 'other', 0, size * .06); g.restore(); };
  // one person's ten: the seventh is the one that is not a chicken
  const LINE = 7.2, ten = Array.from({ length: 10 }, (_, i) => [(i - 4.5) * 1.02, LINE - .06, 0, 0, i]);
  const mine = kit.prints(S, ten, { size: SIZE, kinds: 10, px: 384, sway: .035, bend: .05 }, slip, (g, w, h, f, k) => answer(k !== 6, 104)(g, w, h, f));
  const wire = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .035, 6), kit.material(S, { kind: 'metal', tint: '#8f9396' })); S.world.add(m); };   // kit-made: a steel wire is a line
  wire([[-7, LINE + .22, 0], [-3, LINE + .02, 0], [0, LINE, 0], [3, LINE + .02, 0], [7, LINE + .22, 0]]);
  const pegs = kit.models(S, 'peg', ten.map(p => [p[0], LINE - .34, 0, 0]), { height: .55, vary: 0, turn: [0, 0, Math.PI / 2], far: 0 });
  // the hall: one slip for every million animals of the year, on lines across the room, four above each other, an aisle in the middle
  const N = Math.round(spec.options.animals / 1e6), TIERS = 4, SIDE = 58, PER = TIERS * SIDE * 2, STEP = 2.15, ROWS = Math.ceil(N / PER);
  const all = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / PER), q = i % PER, tier = q % TIERS, c = Math.floor(q / TIERS), side = c % 2 ? 1 : -1; return [side * (5.7 + (c >> 1) * .98 + (rnd(i) - .5) * .16), 2.7 + tier * 2.12, -7 - r * STEP, (rnd(i + 5) - .5) * .5, i % 100 < Math.round(spec.options.share * 100) ? 0 : 1]; });
  const hall = kit.prints(S, all, { size: SIZE, kinds: 2, px: 256, sway: .03, bend: .05, segments: 1, late: i => .75 * Math.floor(i / PER) / ROWS + .25 * rnd(i + 3),
    shade: i => { const [x, , z] = all[i], dz = z > -20 ? z : ((-z - 41 + 13.5) % 27) - 13.5; return .07 + .78 * Math.exp(-(dz * dz + x * x) / 230) + .16 * Math.exp(-Math.abs(x) / 18); } },   // pools of light under the lamps
    (g, w, h, f) => { g.fillStyle = '#23201d'; g.font = f('monoMed', 40); g.fillText('ORDER', 20, 86); g.fillRect(20, 106, w - 40, 3); for (let k = 0; k < 7; k++) g.fillRect(20, 150 + k * 38, (w - 40) * (.35 + rnd(k) * .6), 9); g.fillRect(20, h - 60, w - 40, 3); }, (g, w, h, f, k) => answer(!k, 68)(g, w, h, f)); hall.mesh.userData.noCast = true;
  const lines = []; for (let r = 0; r < 60; r++) for (let t = 0; t < TIERS; t++) for (const s of [-1, 1]) lines.push([s * (5.3 + SIDE * .49), 2.7 + t * 2.12, -7 - r * STEP]);
  const rails = kit.field(S, { layout: lines, shape: 'box', size: [SIDE * .98, .035, .035], tint: '#8f9396' }).mesh; rails.userData.noCast = true;   // kit-made: steel wires
  const lights = kit.models(S, 'pendant', Array.from({ length: 13 }, (_, i) => [0, 14.6, -41 - i * 27, i]), { height: 7, vary: 0, far: 0 }), front = kit.models(S, 'pendant', [[2.7, 9.5, .6, 0], [5.4, 9.5, .6, 1], [8.1, 9.5, .6, 2]], { height: 3.4, vary: 0, far: 0 });
  const hen = kit.model(S, 'hen', { height: 4.2, at: [0, 0, -40], rotY: -Math.PI / 2, life: { face: 'x', hinge: .36, legs: .32 } });
  kit.shadows(S, { center: [0, 5, -6], radius: 16, size: 2048, soft: 2 }); kit.ao(S, { radius: 1, strength: .7 }); kit.dof(S, { aperture: 1 }); kit.dust(S, { count: 500, area: [-8, 8, 1, 14, -40, 6], tint: '#ffd9a8' });
  kit.hero(S, () => S.at === 0 ? new THREE.Box3(new V3(-5, 5.4, -.4), new V3(5, 7.4, .4)) : S.at === 1 ? new THREE.Box3(new V3(-16, 1, -60), new V3(16, 9, -6)) : new THREE.Box3(new V3(.2, 0, -1), new V3(4.4, 4.4, 2.6)));
  const rig = kit.shots(S, [{ pos: [-3.4, 7.5, 13.2], look: [-.2, 7.35, 0], fov: 32, aperture: .5 }, { pos: [4, 16, 31], look: [-14, 12.6, -40], fov: 40, ease: 'glide', aperture: .08, start: .06 }, { pos: [-1.8, 3.7, 20], look: [-.7, 5.3, 0], fov: 34, ease: 'glide', hold: .3, aperture: .3 }]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    update(s) {
      S.at = s.beat; const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; rig.pose(s);
      // the slips are clipped on one after the other; in the last beat they turn over and say what was ordered, first the ten, then the hall
      const put = i => clamp((p0 - .06 - i * .075) / .07), turn = i => smooth((p2 - .5 - i * .024) / .09);
      mine.apply(i => { const k = put(i), t = turn(i); return k <= 0 ? { s: 0 } : { y: (1 - smooth(k)) * 1.6, rotY: t * Math.PI, lean: (1 - k) * .5 + Math.sin(t * Math.PI) * .12 }; }); pegs.apply(i => ({ s: put(i) > .75 ? 1 : 0, y: (1 - smooth((put(i) - .75) / .25)) * .5 }));
      hall.turn((p2 - .64) / .3); hall.mesh.visible = rails.visible = p1 > 0;
      const lit = i => smooth((p1 - .16 - i * .028) / .05); lights.apply(i => ({ glow: 3.2 * lit(i) })); front.apply(() => ({ glow: 3.4 }));
      S.shared.fogDensity.value = lerp(.06, .0055, smooth((p1 - .1) / .55));
      const walk = clamp(p2 / .5), step = Math.sin(walk * 15 * Math.PI); hen.visible = p2 > 0; hen.position.set(lerp(.6, 2.3, walk), Math.abs(step) * .06, lerp(-34, 1.4, walk)); hen.rotation.y = -Math.PI / 2 - .55 * smooth((walk - .86) / .14) + (walk < 1 ? step * .05 : 0); hen.pose({ stride: walk < 1 ? step * .16 : 0, bow: walk < 1 ? Math.max(0, Math.cos(walk * 30 * Math.PI)) * .1 : 0 });
      cues.update(s, [...ten.map((_, i) => [p0 > .1 + i * .075, 'tap', { gain: .9, pitch: .95 + i * .03, pan: (i - 4.5) * .12 }]), ...Array.from({ length: 9 }, (_, i) => [p1 > .17 + i * .04, 'switch', { gain: 1.1 - i * .07, pitch: .8 }]), [p1 > .2, 'swell', { gain: .5 }], ...ten.map((_, i) => [p2 > .53 + i * .024, 'page', { gain: .5, pitch: 1 + i * .04 }]), [p2 > .7, 'whoosh', { gain: .5, pitch: .8 }], [p2 > .93, 'cluck', { gain: .45, pitch: .92 }]]);
      captions.update(s); kit.tick(S, s, 1);
    }, resize() {}, render(target, state) { kit.finish(S, target, state); },
  };
}
