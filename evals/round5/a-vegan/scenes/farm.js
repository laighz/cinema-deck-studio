// All farmland on Earth as a hundred plots on the canteen tray. The tray is 150 units long, a plot 14.4 x 9.6.
// part 'land': 80 plots feed animals, 17 of 100 bread rolls come back. part 'forest': 75 plots are no longer needed.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, forest = spec.options.part === 'forest';
  const S = kit.stage({ fov: 32, near: 1, far: 1200, fog: forest ? .0004 : .0003, sun: forest ? [-48, 30] : [-62, 24], palette: forest
    ? { base: 'hall', key: '#ffe9c4', keyI: 2.8, fill: '#b4cbd6', fillI: .9, bounce: 1, sky: ['#567a80', '#93b3ac', '#e6e2c4'], ground: '#56604a', fog: '#8fa59a', post: { exposure: .98, vignette: .24, saturation: 1.04 } }
    : { base: 'hall', key: '#ffe6c2', keyI: 3.1, fill: '#a9c0cc', fillI: .9, bounce: 1, sky: ['#4e6f69', '#86a596', '#e8d6ae'], ground: '#5b5540', fog: '#7c9486', post: { exposure: 1.05, vignette: .28, saturation: 1.06 } } });
  const CW = 14.4, CD = 9.6, X0 = -72, Z0 = -48, FLOOR = -2.75, rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const cells = Array.from({ length: 100 }, (_, i) => ({ i, c: i % 10, r: Math.floor(i / 10), x: X0 + (i % 10 + .5) * CW, z: Z0 + (Math.floor(i / 10) + .5) * CD }));
  const crops = cells.filter(c => c.c < 2), feed = cells.filter(c => c.c > 1), kept = feed.filter(c => c.c === 2 && c.r % 2 === 0), freed = feed.filter(c => !kept.includes(c));
  // the counter, the canteen wall far behind, the tray
  const plane = (w, h, mat, at, rx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };
  for (const x of [-900, 900]) { const m = plane(1600, 900, kit.material(S, { kind: 'plaster', tint: '#56786a' }), [x, 200, 0], 0); m.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
  plane(1600, 520, kit.surface(S, 'floor', { size: 260, tint: '#6b4a30', mix: .6, rough: .5 }), [0, FLOOR, 0], -Math.PI / 2); plane(2400, 900, kit.material(S, { kind: 'plaster', tint: '#56786a' }), [0, 200, -520], 0);
  kit.model(S, 'tray', { size: 150, at: [0, FLOOR, 0], tint: '#c8ccce', mix: 1, rough: .55 });
  // the land: grazed grass, ripe grain, vegetables in rows, bare soil in the wheel tracks; hedges as dark edges
  const u = { uGraze: { value: 0 }, uFree: { value: 0 }, uTrail: { value: 0 }, uGrow: { value: 1 } };
  const land = plane(CW * 10, CD * 10, kit.layers(S, ['meadow', 'pasture', 'crop', 'soil'], `
      vec2 g0=(p-vec2(-72.,-48.))/vec2(14.4,9.6), id=floor(g0), q=fract(g0); float h1=hash(id+.5), h2=hash(id*1.7+9.), feed=step(2.,id.x), kept=feed*step(id.x,2.5)*step(mod(id.y,2.),.5);
      vec2 rc=max(abs(p)-vec2(60.,36.),0.); if((id.x+id.y*.45+h1*.6)/14.>uGrow||length(rc)>13.4) discard;   // the tray has round corners
      Scan me=scan(0,p,dx,dy,5.), pa=scan(1,p,dx,dy,17.), cr=scan(2,p,dx,dy,3.2), so=scan(3,p,dx,dy,4.);
      vec3 grass=mix(vec3(.115,.165,.06),vec3(.17,.20,.08),h1)*me.c*mix(vec3(1.),pa.c,.5), grazed=mix(vec3(.25,.23,.115),vec3(.185,.205,.085),h2)*me.c*mix(vec3(1.),pa.c,.7), soil=vec3(.24,.16,.10)*so.c;
      float w=max(fwidth(p.x),fwidth(p.y)), row=mix(.5+.5*sin(p.y*6.2832/.62),.5,smoothstep(.1,.32,w)); vec3 grain=mix(vec3(.62,.44,.16),vec3(.52,.42,.18),h1)*cr.c, veg=mix(soil,vec3(.13,.27,.08)*me.c,.25+.75*row), crop=mix(grain,veg,step(.55,h2));
      float isCrop=max(1.-feed,kept*uFree); vec3 past=mix(grass,grazed,uGraze); past=mix(past,vec3(.10,.16,.05)*me.c,uFree*(1.-isCrop)*.75); b=mix(past,crop,isCrop); g=mix(me.g,cr.g,isCrop)*.8;
      vec2 e=min(q,1.-q)*vec2(14.4,9.6); float edge=min(e.x,e.y)+(noise(p*1.7)-.5)*.35; b=mix(b,soil*mix(1.,.8,h1),(1.-smoothstep(.12,.42,edge))*(1.-uFree*(1.-isCrop)*.8));
      float tz=6.*sin(p.x*.055+.6)+4.*sin(p.x*.021)-1., td=abs(p.y-tz+(noise(p*.9)-.5)*.7); b=mix(b,vec3(.42,.31,.20)*so.c,uTrail*(1.-smoothstep(.55,1.25,td))*step(-43.,p.x));`,
    { glsl: 'uniform float uGraze, uFree, uTrail, uGrow;', values: u }), [0, 0, 0], -Math.PI / 2);
  // grain on the plots that feed people
  const wheatAt = []; for (const c of (forest ? [...crops, ...kept] : crops)) for (let k = 0; k < 14; k++) wheatAt.push([c.x + (rnd(c.i * 31 + k) - .5) * 12.6, 0, c.z + (rnd(c.i * 17 + k * 3) - .5) * 8, rnd(k + c.i) * 6]);
  const wheat = kit.models(S, 'wheat', wheatAt, { height: 1.5, vary: .25, sway: .03, far: 0 });
  const trailZ = x => 6 * Math.sin(x * .055 + .6) + 4 * Math.sin(x * .021) - 1, stand = c => { const x = c.x + (rnd(c.i) - .5) * 3, z = c.z + (rnd(c.i + 40) - .5) * 1.8, d = z - trailZ(x); return [x, 0, forest && Math.abs(d) < 8 ? trailZ(x) + 8 * (d < 0 ? -1 : 1) : z]; };
  const stock = feed, cows = kit.models(S, 'cow', stock.map(c => [...stand(c), (rnd(c.i + 80) > .5 ? 1 : -1) * Math.PI / 2 + (rnd(c.i + 9) - .5) * .9]), { height: 4.4, vary: .08, far: 0, life: { face: 'z', hinge: .7, legs: .4, four: true } });
  // fences round the pasture: a run of short panels on every plot border
  const posts = []; const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 2.6); for (let k = 0; k < n; k++) { const f = (k + .5) / n; posts.push([lerp(x0, x1, f), 0, lerp(z0, z1, f), Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 0 : Math.PI / 2]); } };
  for (let r = 0; r <= 10; r += 2) run(X0 + 2 * CW, Z0 + r * CD, X0 + 10 * CW, Z0 + r * CD); for (let c = 2; c <= 10; c += 2) run(X0 + c * CW, Z0, X0 + c * CW, Z0 + 10 * CD);
  const fence = kit.models(S, 'fence', posts, { height: 1.45, vary: 0, turn: [0, Math.PI / 2, 0], tint: '#8d7a63', mix: .5, far: 0 });
  kit.shadows(S, { center: [0, 4, 0], radius: 104, size: 4096, soft: 1.6 }); kit.ao(S, { radius: 3, strength: .7 }); kit.dof(S, { aperture: 1 });
  const captions = kit.captions(S, spec.beats), cues = kit.cues(); let rig, update;
  const bounce = t => t <= 0 ? null : t < .7 ? { y: 60 * (1 - (t / .7) ** 2) } : { y: 0, h: 1 - .28 * Math.sin((t - .7) / .3 * Math.PI) * Math.exp(-(t - .7) * 6) };

  if (!forest) {
    // 83 rolls on the two columns that feed people, 17 on the eight that feed animals: one roll for every hundredth of our calories
    const heap = []; for (let k = 0; k < 83; k++) { const layer = k < 45 ? 0 : k < 73 ? 1 : 2, i = k - [0, 45, 73][layer], cols = [3, 2, 1][layer], cx = i % cols, rz = Math.floor(i / cols), rows = [15, 14, 10][layer]; heap.push([X0 + CW + (cx - (cols - 1) / 2) * 8.2 + (rnd(k) - .5) * 1.2, layer * 2.7, (rz - (rows - 1) / 2) * [5.9, 5.9, 6][layer] + (rnd(k + 7) - .5), rnd(k + 3) * 6]); }
    const few = Array.from({ length: 17 }, (_, k) => { const c = Math.floor(k * 80 / 17 + 1.5) % 80, f = feed[c]; return [f.x + CW * .5 * (f.c === 9 ? -1 : 1) * .98, .2, f.z + (rnd(k) - .5) * 2, rnd(k + 60) * 6]; }), rolls = kit.models(S, 'roll', [...heap, ...few], { size: 6.6, vary: .06, far: 0 });
    const HEN = 134, YAW = -Math.PI / 2 - .6, fx = Math.cos(YAW), fz = -Math.sin(YAW), prey = few.map((p, i) => [p, i]).sort((a, b) => Math.hypot(a[0][0] - 40, a[0][2] + 6) - Math.hypot(b[0][0] - 40, b[0][2] + 6))[0], [px, , pz] = prey[0];
    const hen = kit.model(S, 'hen', { height: HEN, at: [px - fx * .525 * HEN, FLOOR, pz - fz * .525 * HEN], rotY: YAW, life: { face: 'x', hinge: .36, legs: .32 } }), loot = kit.model(S, 'roll', { size: 6.6, at: [0, 0, 0] });
    let box = new THREE.Box3(new THREE.Vector3(-50, 0, -30), new THREE.Vector3(60, 14, 38)); kit.hero(S, () => box);
    rig = kit.shots(S, [{ pos: [-10, 88, 142], look: [0, 12, -6], fov: 34, aperture: .25 }, { pos: [30, 50, 100], look: [4, 11, -4], fov: 35, ease: 'glide', aperture: .3 }, { pos: [-44, 60, 150], look: [2, 34, -22], fov: 38, ease: 'glide', hold: .3, aperture: .2 }]);
    update = s => { const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0, grow = clamp(p0 / .8); u.uGrow.value = p1 > 0 ? 2 : grow * 1.1; u.uGraze.value = smooth(p1 * 1.6); if (S.was !== grow) { S.was = grow; wheat.apply(i => ({ s: smooth((p0 - .12 - (wheatAt[i][2] - Z0) / 96 * .3) / .12) })); }
      fence.apply(i => { const t = smooth((p1 - .02 - i / posts.length * .3) / .06); return { h: t, s: t > 0 ? 1 : 0 }; });
      cows.apply(i => { const b = bounce((p1 - .16 - rnd(i + 5) * .5) / .13); return b ? { ...b, s: 1 } : { s: 0 }; }); cows.set({ bow: p1 >= 1 ? .55 + .12 * Math.sin(s.t * .6) : 0 });
      const peck = clamp((p2 - .5) / .3), taken = p2 > .66, bow = p2 < .36 ? 0 : p2 < .66 ? 1.36 * smooth((p2 - .5) / .15) : lerp(1.36, .92, smooth((p2 - .68) / .2));
      rolls.apply(i => { const late = i >= 83, d = late ? .27 + (i - 83) * .008 : .02 + i * .0024, t = (p2 - d) / .07; if (t <= 0 || (i === 83 + prey[1] && taken)) return { s: 0 }; return { y: t < 1 ? 90 * (1 - t * t) : 0 }; });
      const come = smooth((p2 - .3) / .2); hen.visible = p2 > .3; { const back = .525 * HEN + (1 - come) * 110; hen.position.set(px - fx * back, FLOOR, pz - fz * back); } hen.pose({ bow, stride: come < 1 ? .1 * Math.sin(come * 12) : 0 });
      loot.visible = taken; loot.position.copy(hen.mouth()); loot.position.y -= 2.4; loot.rotation.set(.3, YAW, 0);
      cues.update(s, [[p1 > .02, 'swell', { gain: .35 }], ...Array.from({ length: 16 }, (_, i) => [p1 > .26 + i * .032, 'thud', { gain: .16 + (i % 3) * .05, pitch: 1.2 + (i % 5) * .12 }]), ...Array.from({ length: 10 }, (_, i) => [p2 > .08 + i * .022, 'thud', { gain: .2, pitch: 1.9 + (i % 4) * .1 }]), [p1 > .84, 'moo', { gain: .6, pan: .4 }], [p2 > .34, 'boom', { gain: .5 }], [p2 > .42, 'boom', { gain: .6 }], [p2 > .56, 'cluck', { gain: .55 }], [p2 > .65, 'tap', { gain: 1, pitch: .8 }]]); };
  } else {
    // the trail the hen has laid crosses the pasture; along it fences fall, cows leave, trees come up
    const near = (x, z) => Math.abs(z - trailZ(x)), wood = [], round = (x, z) => Math.hypot(Math.max(Math.abs(x) - 60, 0), Math.max(Math.abs(z) - 36, 0)) < 11.4; for (let k = 0; wood.length < 780 && k < 12000; k++) { const x = X0 + 2 * CW + 1 + rnd(k * 2 + 1) * (8 * CW - 2), z = Z0 + 1 + rnd(k * 2 + 2) * (10 * CD - 2), c = Math.floor((x - X0) / CW), r = Math.floor((z - Z0) / CD); if (c === 2 && r % 2 === 0) continue; if (near(x, z) < 2.6 || !round(x, z)) continue; if (wood.some(w => Math.hypot(w[0] - x, w[2] - z) < 2.1)) continue; wood.push([x, 0, z, rnd(k) * 6, .65 + rnd(k + 9) * .7]); }
    const sort = (a, b) => near(a[0], a[2]) - near(b[0], b[2]), oaks = wood.filter((_, i) => i % 9 === 0).sort(sort), pines = wood.filter((_, i) => i % 3 === 1).sort(sort), trees = wood.filter((_, i) => i % 9 !== 0 && i % 3 !== 1).sort(sort);
    const grown = [[kit.models(S, 'oak', oaks, { height: 7.5, vary: 0, sway: .01, tint: '#41592a', mix: .4, far: 45 }), oaks], [kit.models(S, 'pine', pines, { height: 9.5, vary: 0, sway: .008, tint: '#2c4a2b', mix: .62, lift: .8, far: 90 }), pines], [kit.models(S, 'tree', trees, { height: 8, vary: 0, variants: true, sway: .012, tint: '#47652b', mix: .5, lift: .62, far: 90 }), trees]];
    const hen = kit.model(S, 'hen', { height: 3.4, at: [0, 0, 0], life: { face: 'x', hinge: .36, legs: .32 } });
    kit.hero(S, () => new THREE.Box3(new THREE.Vector3(-40, 0, -30), new THREE.Vector3(62, 10, 39)));
    rig = kit.shots(S, [{ pos: [-56, 13, 8], look: [6, 10, -3], fov: 34, aperture: .3 }, { pos: [-46, 40, 82], look: [2, 13, -2], fov: 35, ease: 'glide', aperture: .3 }, { pos: [-24, 96, 196], look: [-14, 8, -10], fov: 32, ease: 'glide', aperture: .15 }]);
    let last = -1; update = s => { const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0; u.uGraze.value = 1; u.uTrail.value = 1; u.uFree.value = smooth(p1 * 1.5);
      const x = lerp(-37, -14, smooth(p0 * .9)) + 60 * smooth(p1), z = trailZ(x), step = Math.sin(x * 2.2); hen.position.set(x, Math.abs(step) * .08, z); hen.rotation.y = -Math.atan2(trailZ(x + .5) - z, .5); hen.pose({ stride: p1 < 1 ? step * .15 : 0, bow: p1 < 1 ? .1 * Math.max(0, step) : 0 });
      const key = Math.round(p1 * 4000); if (key !== last) { last = key;
        fence.apply(i => { const t = smooth((p1 - .02 - near(posts[i][0], posts[i][2]) / 44 * .3) / .1); return t >= 1 ? { s: 0 } : { lean: t * 1.5, h: 1 }; });
        cows.apply(i => { const c = feed[i], t = clamp((p1 - .02 - rnd(i) * .22) / .2); return t >= 1 ? { s: 0 } : { s: 1 - smooth((t - .6) / .4), at: stand(c) }; });
        for (const [f, at] of grown) f.apply(i => { const t = clamp((p1 - .2 - near(at[i][0], at[i][2]) / 44 * .5 - rnd(i) * .06) / .2), e = t <= 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); return { s: e }; }); }
      cues.update(s, [[p1 > .05, 'snap', { gain: .4 }], [p1 > .12, 'snap', { gain: .35, pitch: 1.2 }], [p1 > .2, 'swell', { gain: .5 }], ...[.28, .4, .52, .64].map((at, i) => [p1 > at, 'rustle', { gain: .7, pan: i % 2 ? .5 : -.5 }]), [p1 > .86, 'chirp', { gain: .6, pan: .5 }], [(s.p[2] ?? 0) > .1, 'gust', { gain: .5 }]]); };
  }
  return { update(state) { rig.pose(state); update(state); captions.update(state); kit.tick(S, state, 1); }, resize() {}, render(target, state) { kit.finish(S, target, state); } };
}
