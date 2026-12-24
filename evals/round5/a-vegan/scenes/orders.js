// The kitchen pass, and the peak of the deck. Ten order slips over a steel pass are one person's year. Behind them, in the dark from the first second,
// hangs a hall with one slip for every million animals, and the lamps come on row by row until their light is too far away to read by.
// 1 unit = 10 cm, y = 0 is the steel. A slip is .8 x 1.7. The expensive effect is the light: every lamp falls off with the square of the distance, and every
// point, on paper, on steel or in the haze, asks the same function what hangs between it and the lamp (hallGap).
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, V3 = THREE.Vector3;
  const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const SIZE = [.8, 1.7], RED = '#c93a1a', LINE = 7.2, N = Math.round(spec.options.animals / 1e6);
  const TIERS = 3, SIDE = 150, PER = TIERS * SIDE * 2, STEP = 3, ROWS = Math.ceil(N / PER), AISLE = 6.1, GAP = .98, LOW = 2.9, TIER = 2.12, FIRST = -8;   // the hall: rows across the room, three slips above each other
  const LX0 = -120, LXS = 30, LXN = 9, LZ0 = -21, LZS = -24, LZN = 13, BULB = 11.4;   // its lamps
  const POST = [4.6, 12.6, -4.4];   // the heat lamp behind the ten slips. The key light stands in for it, so that slips, tray and hen throw real shadows
  const S = kit.stage({ fov: 34, near: .2, far: 900, fog: .0085, sun: [134, 48], palette: { base: 'night', key: '#ffc48c', keyI: 2.6, fill: '#5a78a8', fillI: 1.1, bounce: .5, sky: ['#05080d', '#0c131c', '#1a2430'], ground: '#3a2a1e', fog: '#0d1117', ink: '#fbf4e8', muted: '#d9cbb8', accent: '#ff7a3c', post: { exposure: 1.05, vignette: .3, saturation: 1.04, bloom: .55 } },
    pattern: { kind: 'glsl', call: 'passPool', lamps: 'hallGap', code: `
      float passPool(vec3 p){ vec3 d=vec3(${POST.map(v => v.toFixed(2)).join(',')})-p; float q=dot(d,d); return min(84./q,2.6)*smoothstep(.7,.86,dot(d,vec3(.371,.774,-.516))/sqrt(q)); }   // its shade points at the pass, so the hall behind stays dark
      float hallGap(vec3 p, vec3 at){ vec3 d=at-p; float r0=(${FIRST}.-p.z)/${STEP}., r1=(${FIRST}.-at.z)/${STEP}., dr=r1-r0; if(abs(dr)<.02) return 1.; float s=sign(dr), r=s>0.?floor(r0+.07)+1.:ceil(r0-.07)-1., t=1.;
        for(int i=0;i<9;i++){ float k=(r-r0)/dr; if(k>=1.) break; if(r>-.5&&r<${ROWS}.-.5){ vec3 q=p+d*k; float w=.02+.3*k, ax=abs(q.x)-${AISLE.toFixed(2)}, c=clamp(floor(ax/${GAP}+.5),0.,${SIDE - 1}.), n=clamp(floor((q.y-${(LOW - .85).toFixed(2)})/${TIER}+.5),0.,${TIERS - 1}.);
          vec2 e=abs(vec2(ax-c*${GAP},q.y-${(LOW - .85).toFixed(2)}-n*${TIER}))-vec2(.4,.85); vec2 m=1.-smoothstep(vec2(-w),vec2(w),e); t*=1.-.72*m.x*m.y; } r+=s; }
        return t; }` } });
  // the floor far below, and the pass: steel tables in a row down the whole aisle
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 900), kit.surface(S, 'tiles', { size: 12, tint: '#6a625a', mix: .6, rough: .28 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -9, -330); floor.userData.noCast = true; S.world.add(floor);
  const W = 9 * 2.7 / 2.41, pass = kit.models(S, 'pass', Array.from({ length: 30 }, (_, i) => [0, -9, 5 - i * W, 0]), { height: 9, vary: 0, far: 0, rough: .58, metal: .7 });
  const tray = kit.model(S, 'tray', { size: 4.8, at: [-1.7, 0, 1.9], rotY: .1, tint: '#c8ccce', mix: 1, rough: .5 });
  // paper
  const slip = (g, w, h, font, k) => { g.fillStyle = '#23201d'; g.font = font('monoMed', 58); g.textAlign = 'left'; g.fillText('ORDER', 34, 236); g.textAlign = 'right'; g.fillText(String(k + 1), w - 34, 236); g.fillRect(34, 268, w - 68, 5); g.textAlign = 'left'; g.font = font('mono', 50); g.fillText('1 ×', 34, 380); g.font = font('monoMed', 80); g.fillText('animal', 34, 486); g.fillRect(34, h - 170, w - 68, 5); g.font = font('mono', 44); g.fillText('this year', 34, h - 92); };
  const answer = (hen, size) => (g, w, h, font) => { g.fillStyle = hen ? RED : '#e9e2d3'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2 + h * .035); g.rotate(-Math.PI / 2); g.fillStyle = hen ? '#fff6e6' : '#4a443c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('displayBold', size); g.fillText(hen ? 'CHICKEN' : 'other', 0, size * .06); g.restore(); };
  // one person's ten: the seventh is the one that is not a chicken
  const ten = Array.from({ length: 10 }, (_, i) => [(i - 4.5) * 1.02, LINE - .06, 0, 0, i]);
  const mine = kit.prints(S, ten, { size: SIZE, kinds: 10, px: 384, sway: .035, gust: .35, bend: .05, thin: .42 }, slip, (g, w, h, f, k) => answer(k !== 6, 104)(g, w, h, f));
  const wire = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .035, 6), kit.material(S, { kind: 'metal', tint: '#8f9396' })); S.world.add(m); };   // kit-made: a steel wire is a line
  wire([[-26, LINE + 1.6, 0], [-9, LINE + .3, 0], [-3, LINE + .02, 0], [0, LINE, 0], [3, LINE + .02, 0], [9, LINE + .3, 0], [20, LINE + 1.1, 0]]);
  const pegs = kit.models(S, 'peg', ten.map(p => [p[0], LINE - .34, 0, 0]), { height: .55, vary: 0, turn: [0, 0, Math.PI / 2], far: 0 });
  // the hall
  const all = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / PER), q = i % PER, tier = q % TIERS, c = Math.floor(q / TIERS), side = c % 2 ? 1 : -1; return [side * (AISLE + (c >> 1) * GAP + (rnd(i) - .5) * .1), LOW + tier * TIER, FIRST - r * STEP, (rnd(i + 5) - .5) * .4, i % 100 < Math.round(spec.options.share * 100) ? 0 : 1]; });
  const hall = kit.prints(S, all, { size: SIZE, kinds: 2, px: 256, sway: .03, gust: 1, bend: .05, segments: 1, thin: .42, late: i => .8 * Math.floor(i / PER) / ROWS + .2 * rnd(i + 3) },
    (g, w, h, f) => { g.fillStyle = '#23201d'; g.font = f('monoMed', 40); g.fillText('ORDER', 20, 86); g.fillRect(20, 106, w - 40, 3); for (let k = 0; k < 7; k++) g.fillRect(20, 150 + k * 38, (w - 40) * (.35 + rnd(k) * .6), 9); g.fillRect(20, h - 60, w - 40, 3); }, (g, w, h, f, k) => answer(!k, 68)(g, w, h, f)); hall.mesh.userData.noCast = true;
  const lines = []; for (let r = 0; r < 12; r++) for (let t = 0; t < TIERS; t++) for (const s of [-1, 1]) lines.push([s * (AISLE - .4 + SIDE * GAP * .5), LOW + t * TIER, FIRST - r * STEP]);
  const rails = kit.field(S, { layout: lines, shape: 'box', size: [SIDE * GAP, .024, .024], tint: '#a9a39a' }).mesh; rails.userData.noCast = true;   // kit-made: steel wires, only where they are wider than a pixel
  // light: the heat lamp over the pass, a softer one from the front, and the hall's lamps as one grid
  const grid = []; for (let z = 0; z < LZN; z++) for (let x = 0; x < LXN; x++) grid.push([LX0 + x * LXS, BULB - .35, LZ0 + z * LZS, rnd(x + z * 9) * 6]);
  const lights = kit.models(S, 'pendant', grid, { height: 7, vary: 0, far: 0, tint: '#ffd3a0', mix: .35 }), post = kit.model(S, 'pendant', { height: 5, at: [POST[0], POST[1] - .2, POST[2]], tint: '#ffd3a0', mix: .35, glow: 3.4 }); post.traverse(o => { o.userData.noCast = true; });   // the light comes out of it, so it must not stand in its way
  kit.beams(S, { density: .0035, steps: 26, even: .12 });
  const lamps = kit.lamps(S, [{ at: [-7, 15, 15], to: [0, 3.5, 0], color: '#ffe0bd', power: .5, reach: 18, angle: 32, size: 1, range: 44, air: 0 },
    { at: [LX0, BULB, LZ0], to: [LX0, 0, LZ0], color: '#ffc08a', power: 2.1, reach: 9, angle: 80, size: .5, range: 38, repeat: { x: [LXN, LXS], z: [LZN, LZS] }, front: 0, spread: .22 }], { air: .024, reach: 260, walk: 36 });
  const hen = kit.model(S, 'hen', { height: 4.2, at: [0, 0, -40], rotY: -Math.PI / 2, life: { face: 'x', hinge: .36, legs: .32 } });
  kit.shadows(S, { center: [0, 3, 0], radius: 15, size: 2048, soft: 2, sun: .07 }); kit.ao(S, { radius: 1, strength: .8 }); kit.dof(S, { aperture: 1 }); kit.dust(S, { count: 700, area: [-9, 9, 0, 13, -26, 8], tint: '#ffd9a8' });
  kit.hero(S, () => S.at === 0 ? new THREE.Box3(new V3(-5, 5.4, -.4), new V3(5, 7.4, .4)) : S.at === 1 ? new THREE.Box3(new V3(-30, 1, -90), new V3(30, 9, -10)) : new THREE.Box3(new V3(.6, 0, -1), new V3(4.8, 4.4, 2.6)));
  const rig = kit.shots(S, [{ pos: [-6.6, 7.6, 20.4], look: [-5.2, 4.75, 0], fov: 36, aperture: .35 }, { pos: [9, 33, 45], look: [-9, 0, -42], fov: 38, ease: 'glide', aperture: .04, start: .05, log: true }, { pos: [-5.6, 5.2, 19.6], look: [-4.2, 4.5, 0], fov: 36, ease: 'glide', hold: .3, aperture: .3 }]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    update(s) {
      S.at = s.beat; const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; rig.pose(s);
      // the slips are clipped on one after the other; in the last beat they turn over and say what was ordered, first the ten, then the hall
      const put = i => clamp((p0 - .06 - i * .075) / .07), turn = i => smooth((p2 - .5 - i * .024) / .09);
      mine.apply(i => { const k = put(i), t = turn(i); return k <= 0 ? { s: 0 } : { y: (1 - smooth(k)) * 1.6, rotY: t * Math.PI, lean: (1 - k) * .5 + Math.sin(t * Math.PI) * .12 }; }); pegs.apply(i => ({ s: put(i) > .75 ? 1 : 0, y: (1 - smooth((put(i) - .75) / .25)) * .5 }));
      hall.turn((p2 - .62) / .32);
      const front = lerp(-.4, LZN + 1.6, clamp((p1 - .12) / .66)); lamps.wave(1, front); lights.apply(i => ({ glow: 3 * lamps.lit(1, i % LXN, Math.floor(i / LXN)) }));
      lamps.set(0, { power: lerp(.3, .9, smooth((p2 - .3) / .3)) }); S.beams.cones = lerp(.024, .008, smooth((p2 - .05) / .3)); S.beams.density = lerp(.0035, .0012, smooth(p2 / .3));
      const walk = clamp(p2 / .5), step = Math.sin(walk * 15 * Math.PI); hen.visible = p2 > 0; hen.position.set(lerp(.4, 2.7, walk), Math.abs(step) * .06, lerp(-44, 1.4, walk)); hen.rotation.y = -Math.PI / 2 - .55 * smooth((walk - .86) / .14) + (walk < 1 ? step * .05 : 0); hen.pose({ stride: walk < 1 ? step * .16 : 0, bow: walk < 1 ? Math.max(0, Math.cos(walk * 30 * Math.PI)) * .1 : 0 });
      cues.update(s, [...ten.map((_, i) => [p0 > .1 + i * .075, 'tap', { gain: .9, pitch: .95 + i * .03, pan: (i - 4.5) * .12 }]), ...Array.from({ length: 9 }, (_, i) => [p1 > .15 + i * .055, 'switch', { gain: 1.1 - i * .08, pitch: .8 }]), [p1 > .16, 'swell', { gain: .5 }], ...ten.map((_, i) => [p2 > .53 + i * .024, 'page', { gain: .5, pitch: 1 + i * .04 }]), [p2 > .68, 'whoosh', { gain: .5, pitch: .8 }], [p2 > .93, 'cluck', { gain: .45, pitch: .92 }]]);
      captions.update(s); kit.tick(S, s, 1);
    }, resize() {}, render(target, state) { kit.finish(S, target, state); },
  };
}
