// Template "bay": a wide, quiet place that is there before anybody comes (render.how "landscape"). 1 unit = 1 m, x to the right, the lens looks along -z, water at y = 0. No people.
// Beat 1: early, the sun still stands behind the mountains. The place lies in blue shade, mist on the water, a lamp in the hut, only the crest of the rock has light.
// Beat 2: the same picture an hour later. One action: the edge of the shade sinks, the light comes down the wall, crosses the water and reaches the meadow; the mist goes, the lamp goes out. Nobody does it.
// Use it for "it was there all along", "you only see it now", "time does the work", "what the shade hid". For a claim about a thing in a place take "place", for shares of land "valley".
// Make it yours, in this order: 1 WALL and LEFT, the two shores (a fjord, a quarry lake, a river bend, a coast), 2 the rows of MOUNTAINS, 3 the hero (the rock: an island, a dam, a lighthouse of the library),
// 4 what people left here (boat, hut: what does your topic leave at the water?), 5 the HOUR of both beats (autumn, evening: every hour has its own row of colours). Then plant, last the flowers.
// The order of the calls matters: stage, air, sky, land, what stands on it, water, then weather, bake, glance, overcast, shadows (they go over everything that is there), last hours().
// options: wall (options of kit.living.cliff) · mist (0..1, how thick it lies in beat 1) · hour (0..1, how far the sun gets in beat 2) · rays (0..1, the sun rays of beat 2, 0 switches them off)
//   boat, hut (names in the scene's "assets"; what is not there stays out and the console says so)
// assets: { "rowboat": "models/rowboat.glb", "cabin": "models/cabin.glb" }, fetched with: models.mjs get 439c61b8881b483688be86e7ad0cbd1e <folder> rowboat · models.mjs get 9cf56ec5285244fa91541df5341f839b <folder> cabin
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, K = kit.living, o = { mist: 1, hour: 1, rays: 1, boat: 'rowboat', hut: 'cabin', ...spec.options };
  const { wild, hills2, shore, paint, pick, AIR, LAY, BARE, copies } = K, RAD = Math.PI / 180;
  const LENS = { at: [0, 7.2, 0], to: [0, 9.4, -60], fov: 38 };   // the end frame of beat 2; plants and trees are measured against it

  // ---- stage, air, sky. The sun stands in the picture (sun), the light on the things comes more from the left (key), so that the rock has a sunny and a shaded side.
  // The sun of beat 2 stands half behind the firs on the crest of the rock: only an edge that cuts its light makes rays, a sun free in the sky has none. Move the rock or the lens and it needs a new edge
  const S = kit.stage({ fov: LENS.fov, near: .5, far: 13000, painted: true, fog: .00028, fogFall: .004, haze: 'sky', sun: [165.6, 13], key: [-122, 30],
    palette: { base: 'solar', sky: ['#2355a0', '#6b9ad4', '#ffe9cf'], rise: [.155, .37, 14], disc: [1.05, 8.9], fill: '#8fb6ee', ground: '#5f7048', keyI: 7.4, fillI: 2.1, bounce: .22,
      face: '#141a22', cool: 2.2,
      post: { bloom: .2, threshold: 1.3, exposure: .96, contrast: 1.07, lift: [-.004, .002, .012], vignette: .10 } } });
  S.shared.sunC.value.multiplyScalar(.21);   // the disc is painted by the sky, the light of the sun near it stays small
  K.air(S, {});
  // clouds: [direction, foot, width, height in degrees, a number]
  const sky = kit.name('sky', K.masses(S, { list: [[-24, 6.8, 17, 2.7, 3.3], [-3.5, 6.2, 9, 2, 8.8], [19, 8, 13, 4, 5.1]], veils: [[4, 16.5, 9, .9, .5, 8, 1], [-24, 19.5, 9, .7, .35, 4, 4]] }));
  const seen = hex => { const c = S.seen(hex); return new THREE.Vector3(...(Array.isArray(c) ? c : [c.r, c.g, c.b])); };   // a colour as it is to look in the picture

  // ---- the shape of the place. A shore is a line of points [x, z]; the land lies on its left hand, left(x, z) is the distance to it in metres
  const MOUNTAINS = [{ far: 1700, tall: 230, wide: 760, seed: 2, gully: .09, rock: .3, trees: 230 },
    { far: 3500, tall: 430, wide: 1500, seed: 5, gully: .11, rock: .9, pale: .12, snow: 215, trees: 170 }, { far: 6300, tall: 960, wide: 2500, seed: 9, pale: .22, gully: .12, snow: 400, trees: 100 }];
  kit.name('mountains', K.ranges(S, { at: [0, 0], from: -44, to: 44, gaps: [[-3, 8, .6]], rows: MOUNTAINS }));   // the gap is where the sun comes up
  const WALL = [[92, -286], [60, -264], [34, -224], [30, -170], [47, -122], [38, -72], [46, -24], [56, 24]],
    LEFT = [[-26, 30], [-21, 0], [-27, -34], [-50, -78], [-43, -128], [-74, -190], [-58, -270], [-96, -380], [-74, -520], [-140, -700], [-700, -1000], [-3000, -1200]];
  const wall = shore(WALL), left = shore(LEFT), right = shore([[4000, -1500], [900, -980], [240, -640], [150, -420], [120, -300], [200, 60]]);
  const CREST = [[-290, 8], [-262, 13], [-214, 30], [-168, 39], [-122, 44], [-72, 38], [-24, 34], [30, 30]];   // height of the rock along z
  const crest = (x, z) => { const i = clamp(CREST.findIndex(k => z < k[0]), 1, CREST.length - 1), [a, b] = [CREST[i - 1], CREST[i]];
    return lerp(a[1], b[1], smooth((z - a[0]) / (b[0] - a[0]))) + 4 * (hills2(x * .05 + 3, z * .05, 2) - .5); };
  const BANK = [-8, -8];   // the meadow under the lens
  const landAt = (x, z) => { const l = left(x, z), w = wall(x, z), r = right(x, z), q = Math.hypot(x - BANK[0], z - BANK[1]) / (13 + 3 * hills2(Math.atan2(x, -z) * 2.9 + 3, 2, 2)); let h = -5;
    if (l > -30) { const n = hills2(x * .013 + 5, z * .013, 3); h = l < 0 ? l * .22 : 1.3 * smooth(l / 4) + 24 * smooth((l - 4) / 70) * (.35 + n) + 60 * smooth((l - 60) / 260) * (.3 + n); }
    if (w > 9) h = Math.max(h, lerp(-5, crest(x, z) - .6, smooth((w - 9) / 6)) + 26 * smooth((w - 16) / 120) * (.4 + hills2(x * .02, z * .02 + 7, 3)));   // behind the rock: it reaches 14 m in
    if (r > -30 && z < -230) h = Math.max(h, r < 0 ? r * .2 : 1.2 * smooth(r / 6) + 70 * smooth((r - 6) / 240) * (.4 + hills2(x * .008, z * .008 + 3, 3)));
    return q < 1.5 ? Math.max(h, 5.2 * (1 - q * q) + .5 * (hills2(x * .3, z * .3, 2) - .5)) : h; };

  // the ground: one fan of cells that starts 6 m behind the lens, small cells near it, large ones far away. It ends under the foot of the mountains
  { const A = 330, B = 170, r0 = 2.5, r1 = 1500, wide = 84 * RAD, P = [], N = [], I = [];
    for (let j = 0; j <= B; j++) { const r = r0 * (r1 / r0) ** (j / B), e = Math.max(.2, r * .008);
      for (let i = 0; i <= A; i++) { const a = (i / A - .5) * wide, x = Math.sin(a) * r, z = 6 - Math.cos(a) * r, h = landAt(x, z), gx = (landAt(x + e, z) - h) / e, gz = (landAt(x, z + e) - h) / e,
        l = Math.hypot(gx, 1, gz);
      P.push(x, h, z); N.push(-gx / l, 1 / l, -gz / l); if (i < A && j < B) { const q = j * (A + 1) + i, m = A + 1; I.push(q, q + 1, q + m, q + 1, q + m + 1, q + m); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    const c = h => ({ value: new THREE.Vector3(...paint(h)) });
    const look = kit.shader(S, `${AIR} ${LAY} ${BARE} in vec3 wp, wn; out vec4 o; uniform vec3 gA, gB, gC, gSand;
      void main(){ vec3 n=normalize(wn); vec2 p=wp.xz; float d=length(wp-camPos), a=noise(p*.02+5.)*.6+noise(p*.071+9.)*.4, k=noise(p*.9)*.6+noise(p*2.9+3.)*.4;
        vec3 g=mix(mix(gA,gB,smoothstep(.3,.7,a)),gC,smoothstep(.52,.75,k*.6+a*.4)*.6)*(.78+.44*k);
        if(d<40.) g*=mix(.45,1.35,noise(p*vec2(5.,7.)+3.*noise(p*2.))*.5+noise(p*17.)*.5)*mix(.75,1.,smoothstep(20.,40.,d));   // next to the lens: blades
        // rock where it is steep, sand and a wet rim at the water
        g=mix(g,bare(g,n,wp,26.,4000.,80.,0.),.55); g=mix(g,gSand*(.7+.5*k),1.-smoothstep(.5,1.5,wp.y+(k-.5)*.9)); g*=mix(.45,1.,max(smoothstep(0.,.30,wp.y),smoothstep(120.,320.,d)));
        // the shade on a meadow is blue violet, never dark olive
        float sun=smoothstep(-.02,.82,dot(n,keyDir))*shadowAt(wp,n); g=mix(g*vec3(1.3,1.4,2.0)+vec3(.040,.052,.095)*(.35+k)*smoothstep(1.5,3.,wp.y),g,smoothstep(0.,.5,sun*sunAt(wp)));
        o=vec4(air(lay(g,n,sun*.92,.74*(.75+.25*n.y)),wp),1.); }`, { gA: c('#33451f'), gB: c('#4d5c27'), gC: c('#7a743a'), gSand: c('#8f8570'), ...K.bareTones(S, { rock: ['#56565f', '#7b7470', '#a69c8e'] }), ...S.air2 }, { side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, look); mesh.frustumCulled = false; S.world.add(mesh); kit.name('land', mesh); }   // kit-made: the ground

  // ---- the hero: a wall of rock on the right, and a low one on the meadow, a large calm shape close to the lens that throws a clear shade on the grass
  const rock = kit.name('rock', K.cliff(S, { path: WALL, top: crest, foot: -2, seed: 4, ...o.wall }));
  kit.name('rock on the meadow', K.cliff(S, { path: [[-12.4, -11.6], [-10, -12.9], [-7.2, -13.2]], top: x => 5.35 - .10 * Math.abs(x + 9.4), foot: 3, lip: 1.4, pillar: [2.6, 3.6], out: .7,
    beds: [.5, 2.2], seed: 7 }));

  // ---- woods: firs on both banks and along the crest, round trees at the water. What the lens sees small is built small (byHeight)
  const EYES = K.eyes(() => LENS, [0, 0]), firs = [], round = [], GREEN = ['#2a4532', '#31503a', '#27403a', '#3b5636', '#2d4a3c'];
  const fir = (x, y, z, s, k) => firs.push([x, y, z, wild(k) * 6, s * lerp(.8, 1.15, wild(k + .4)), s, s * lerp(.8, 1.15, wild(k + .4)), wild(k + .2) < .05 ? '#5d6234' : pick(GREEN, k), '#4b3a2d',
    .8 + .4 * wild(k + .7)]);
  const bush = (x, y, z, w, h, k) => round.push([x, y, z, wild(k) * 6, w, h, w, K.leaf(k, { dry: .14, rust: .03 }), '#4a3d31', .8 + .4 * wild(k + .7)]);
  const wood = (n, [x0, x1, z0, z1], key) => { for (let k = 1, c = 0; c < n && k < n * 40; k++) { const x = lerp(x0, x1, wild(k * 1.31 + key)), z = lerp(z0, z1, wild(k * 2.17 + key)),
      h = landAt(x, z), l = left(x, z), w = wall(x, z), s = lerp(8, 21, wild(k * 3.3 + key) ** .8);
    // not in the water, not on a slope too steep, in groups with clearings
    if (h < 1.6 || w > -4 && w < 15 || Math.hypot(x - BANK[0], z - BANK[1]) < 24 || hills2(x * .035 + 8, z * .035, 2) < .36 || Math.abs(landAt(x + 2, z) - h) > (w > 0 && w < 40 ? 9 : 2.6)) continue;
    c++; if ((l > 0 && l < 14 || wild(k * 5.1) < .10) && wild(k * 6.7) < .6) bush(x, h - .4 - s * .10, z, s * .62, s * .55, k); else fir(x, h - .3, z, s, k); } };
  [[150, [-90, -20, -130, -20]], [330, [-230, -40, -420, -110]], [260, [28, 130, -290, -60]], [300, [-520, -60, -900, -400]],
    [260, [110, 520, -900, -300]]].forEach(([n, box], i) => wood(n, box, i + 1));
  [[-5.9, 4.1, -12.9, 1.7, 1.5], [-6.9, 4.9, -13.9, 1.3, 1.1], [-10.6, 5.2, -13.4, 1.5, 1.0]].forEach(([x, y, z, w, h], i) => bush(x, y, z, w, h, i + 43));   // round the rock on the meadow
  // the rock says itself where something can stand: [x, y, z, width of the ledge]
  rock.userData.ledges.forEach(([x, y, z, w], i) => { if (y < 4 || w < 1.3 || wild(i * 2.3) > .8) return; const s = Math.min(3 + w * 1.6, lerp(4, 11, wild(i * 4.7)));
    if (wild(i * 6.1) < .55 || y < 10) bush(x, y - .35, z, Math.min(w * 1.3, 4.4), Math.min(w * .8, 2.6), i); else fir(x, y - .2, z, s, i); });
  { const [low, mid, high] = K.byHeight(firs, [45, 170], EYES), look = K.needles(S, { foot: .6, sky: 1 });
    kit.name('firs near', copies(S, K.conifer(3, { rings: 24, cards: 7, wide: .235 }), high, look));
    kit.name('firs', copies(S, K.conifer(5, { rings: 15, cards: 6, wide: .225, bend: false }), mid, look)); kit.name('firs far', copies(S, K.conifer(1, { far: true }), low, look)); }
  { const [low, high] = K.byHeight(round, [26], EYES); kit.name('trees', copies(S, K.lump(3, 5, .46), high, K.crowns(S)));
    kit.name('trees far', copies(S, K.lump(2, 3, .47), low, K.crowns(S, { dab: .12 }))); }

  // ---- the meadow under the lens: what stands on it in groups, last what is so close that it is out of focus. No umbels in the middle (herbs: 0): their small white heads before dark water flickered
  const meadow = (x, z) => Math.hypot(x - BANK[0], z - BANK[1]) < 21 ? smooth((landAt(x, z) - .8) / .7) : 0;
  { const W = K.drifts({ lens: LENS, ground: landAt, free: meadow, reach: [3.2, 30], size: 5, tall: [.24, .5], many: { tall: 330, herbs: 0, stones: 0, bushes: 0, flowers: 210, front: 8 } }),
    look = K.stalks(S, { sway: .012, thick: 3 });
    kit.name('tall grass', copies(S, K.culms(3, { stems: 3 }), W.tall, look));
    kit.name('wild flowers', copies(S, K.blooms(4), W.flowers, look));
    kit.foreground(S, [kit.name('herbs at the lens', copies(S, K.umbels(6), W.front, look))], { blur: 4.2, at: 7, focus: 60, most: 9 }); }

  // ---- what people left here. Without its file a thing stays out, and the rest of the scene runs
  const there = (name, what) => { const yes = Object.hasOwn(spec.assets || {}, name);
    if (!yes) console.warn('bay: no "' + name + '" in the assets of this scene, so there is no ' + what + '. The first comment of the file says how to fetch it.'); return yes; };
  const BOAT = [-6.5, -.35, -39], boat = there(o.boat, 'boat') && kit.name('boat', kit.model(S, o.boat, { length: 5, at: BOAT, rotY: .9, tint: '#6b4a30', mix: .85 }));
  const HUT = [-55, -112], lamp = { value: new THREE.Vector4(1, 0, 0, 0) }, wind = [1, .25];
  if (there(o.hut, 'hut')) { const y = landAt(...HUT) - .5; kit.name('hut', kit.model(S, o.hut, { height: 7.5, at: [HUT[0], y, HUT[1]], rotY: .75, tint: '#8a5a3c', mix: .35 }));
    kit.name('smoke', K.smoke(S, [[HUT[0] + 1.6, y + 7.4, HUT[1] - 1, .5, 13, 17, .6, -60]],
      { toward: wind, speed: 1.1, puffs: 20, tint: ['#d3d6e2', '#fff3e2'], clock: { value: 0 }, ship: { value: new THREE.Vector4(0, 0, 0, 0) } }));
    kit.name('lamp', K.sparks(S, [[HUT[0] + 3.3, y + 2.5, HUT[1] + 4.6, 1.5, '#ffb35c', 0, 5]], lamp)); }
  const GULLS = 9, gulls = K.flock(S, GULLS); kit.name('gulls', gulls.mesh);

  // ---- the water: it reads from a map how deep it is, and mirrors what stands at it
  const M = 256, side = 460, depth = new Float32Array(M * M * 4);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = ((i + .5) / M - .5) * side, z = -170 + ((j + .5) / M - .5) * side, w = wall(x, z);
    depth[(j * M + i) * 4] = Math.max(landAt(x, z), w > -40 ? w * .35 : -9); }
  const map = new THREE.DataTexture(depth, M, M, THREE.RGBAFormat, THREE.FloatType); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const water = kit.name('water', K.torn(S, { sky, slope: .5, ahead: [0, -1], still: [[-20, -90, 40, 50], [18, -160, 30, 60]], bed: { map, at: [-side / 2, -170 - side / 2, side] },
    deep: seen('#14505f'), mid: seen('#3c9a98'), shallow: seen('#7f9c86'), white: seen('#f7eedf') }));

  // ---- over everything that is there now: air, one shade for the whole land, light in that shade, shade of clouds, shadows near the lens. glance comes after bake: before it, land and rock would miss the shade
  // haze has the colour the sky has above that shore at that hour: lift says how many degrees above the horizon it is looked up. 9 fits a morning or a day with a low sun in the picture; every other hour has its own row for S.ask below
  K.weather(S, { half: 700, most: .56, lift: 9, mist: { top: 13, thick: .022, most: .85, from: 78, full: 210, size: 74 } });
  K.bake(S, { land: { at: [-10, -210], size: [520, 520] }, low: -4, top: 150, skip: /smoke|lamp|gulls/, climb: [.10, .05, 5] });   // climb: the edge of the shade that sinks in beat 2
  K.glance(S, { sky: .045, grass: .9, top: [1, 1, 1] });
  K.overcast(S, { at: [0, 0], near: 420, size: 900, far: 8000 });
  kit.shadows(S, { center: [4, 8, -84], radius: 96, size: 4096, soft: 1, sun: .010 }); kit.glare(S, { amount: .012, size: 1.5, tint: '#ffedd6' });
  const rays = o.rays > 0 && kit.godrays(S);

  // ---- HOUR: [what, its value early]. What stands in it now is the value of the later hour; hours() mixes the two
  // Everything with a colour of its own needs its row: sky, clouds, air, light, and the water too. A bay that keeps the teal of the day under a rose sky looks pasted in
  const V4 = (...a) => new THREE.Vector4(...a), q = S.shared, H = S.heavenly, W = water.material.uniforms, light = (hex, k = 1) => new THREE.Color(...paint(hex).map(v => v * k)),
    dir = (az, el) => new THREE.Vector3(Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), Math.cos(az * RAD) * Math.cos(el * RAD));
  const hours = K.hours([[H.hTop, seen('#2c4a86')], [H.hMid, seen('#8795c6')], [H.hLow, seen('#e6bfae')], [H.hWarm, seen('#f4c39c')], [H.hGlow, seen('#ffdcb4')], [H.hVeil, seen('#c3a9bd')],
    [H.cLit, seen('#eebfae')], [H.cDark, seen('#8d8bb4')], [H.hRing, V4(.10, .22, .70, .5)],   // sky and clouds
    [S.air2.airCool, seen('#7f86b4')], [S.air2.airWarm, seen('#e2b9a2')], [S.ask, V4(60, .693 / 620, .60, Math.tan(6 * RAD))],   // air: half of it at 620 m, .60 at most, its colour from 6 degrees above the shore
    [S.mist.mistA, V4(0, 15, .03 * o.mist, .9 * Math.min(1, o.mist))],
    [q.sunDir, dir(177, 2.2)], [q.sunC, light('#ff9a60', .10)], [q.keyC, light('#ffb48c', 5.2)], [q.fillC, light('#8795d8', 2.0)], [q.groundC, light('#4c5066')],   // light: the sun behind the ridge
    [q.sky0, light('#2c4a86')], [q.sky1, light('#8795c6')], [q.sky2, light('#e6bfae')],   // what boat and hut mirror
    [W.uDeep, seen('#26386e')], [W.uMid, seen('#6b74a0')], [W.uShallow, seen('#8a8298')], [W.uTint, new THREE.Vector3(...paint('#d2d3e6'))], [W.uWhite, seen('#f0cdb8')]]);   // the water
  S.mist.mistA.value.set(0, 9, .010 * o.mist, .55 * Math.min(1, o.mist));   // the later hour: what is left of the mist

  // beat 1: low over the grass and hardly moving. Beat 2: the lens stands up while the light comes, and then it rests
  const LOW = [[-.9, 6.3, -.8], [-.6, 8.5, -60]], END = [LENS.at, LENS.to, LENS.fov], cam = kit.track(S, spec.beats, spec.beats.map((b, i) => i > 1 ? [[0, ...END]]
    : i ? [[0, ...LOW, LENS.fov], [.42 * (b.seconds ?? 4), ...END]] : [[0, [-1.9, 6.3, .5], [-1.3, 8.5, -60], LENS.fov], [b.seconds ?? 4, ...LOW, LENS.fov]]));
  const captions = kit.captions(S, spec.beats, { scrim: .3 }), cues = kit.cues(); kit.hero(S, () => new THREE.Box3(new THREE.Vector3(20, 0, -200), new THREE.Vector3(60, 44, -60)));

  return {
    enter() { cues.reset(); },
    update(s) {
      // the action of beat 2: in the first two fifths of the beat the day comes. S.climb is the edge of the shade: 31 m up the rock early, below the water later
      const day = smooth(clamp(((s.p[1] ?? 0) - .05) / .36)) * o.hour, t = s.t;
      hours(1 - day, day); q.sunDir.value.normalize(); S.climb.value.x = lerp(31, -42, day); lamp.value.x = 1 - smooth(clamp((day - .35) / .2));
      if (rays) { rays.amount = .7 * day * o.rays; rays.shade = .3 * day * o.rays; }   // early there are none: the sun is still behind the mountains
      cam.pose(s); captions.update(s); S.skyRun.value.z = .0012 * t;
      if (boat) { boat.position.y = BOAT[1] + .05 * Math.sin(t * .9); boat.rotation.z = .025 * Math.sin(t * .8); }
      for (let i = 0; i < GULLS; i++) { const w = t * (.10 + .05 * wild(i)) + i * 1.9, r = lerp(14, 30, wild(i * 2.7));
        gulls.set(i, 14 + r * Math.cos(w), 13 + 9 * wild(i * 1.3) + Math.sin(t * .5 + i), -105 - 20 * wild(i * 3.1) + r * .6 * Math.sin(w),
          -Math.atan2(r * .6 * Math.cos(w), -r * Math.sin(w)), .2, 1.3); }   // nine gulls on flat circles before the rock
      kit.living.hold(S);
      cues.update(s, [[s.p[0] > .1, 'wave', { gain: .2, pan: -.3 }], [s.p[0] > .55, 'gull', { gain: .1, pan: .4 }], [(s.p[1] ?? 0) > .1, 'swell', { gain: .3 }],
        [(s.p[1] ?? 0) > .6, 'gull', { gain: .14, pan: .5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
