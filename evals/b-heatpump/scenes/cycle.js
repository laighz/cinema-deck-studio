// Scene "cycle": the cutaway. A house wall splits the frame: outside on snow, the outdoor coil with its fan and the
// compressor; inside, a glass tank of heating water; under them a brass valve. Beads of refrigerant run round one loop.
// Each beat wakes one part: the cold coil (boil), the compressor (squeeze, beads turn orange), the tank (heat into the
// water), the valve (pressure drops, beads turn cold), and the camera pulls back to the whole loop.
// options: labels [outdoor coil, compressor, heating water, valve]
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'night', fov: 40, fog: .02, sun: [55, 30], key: [55, 30] });   // key from the right: the warm side
  kit.room(S, { pool: [2.4, .6], wall: -5, floor: 'wood', window: [3, 3, 1.1], wallTint: '#9d8f7e' });
  kit.shadows(S, { center: [-.4, .9, 0], radius: 6.5, soft: 2 });
  kit.dof(S, { aperture: 1 });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };

  // Outside (x < 0): snow on the ground, night air behind; the house wall at x = 0.
  const snow = add(new THREE.PlaneGeometry(14, 14), kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 n=vec3(0,1,0); float f=fbm(wp.xz*1.7)*.5+fbm(wp.xz*9.)*.5; gloss=.4; vec3 c=shade(vec3(.78,.84,.92)*(.8+.3*f),n,wp,0.);
      c+=fillC*.05+vec3(.8,.9,1.)*pow(hash(floor(wp.xz*140.)),60.)*.8; o=vec4(c,1.); }`), [-7, .012, 1]);
  snow.rotation.x = -Math.PI / 2; snow.userData.noCast = true;
  add(new THREE.PlaneGeometry(14, 8), kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 c=mix(vec3(.02,.035,.07),vec3(.07,.1,.17),smoothstep(6.,0.,wp.y)); c+=vec3(.9,.95,1.)*step(.997,hash(floor(wp.xy*24.)))*.6; o=vec4(fogged(c,wp),1.); }`), [-7, 4, -4.95]);
  const plaster = kit.material(S, { tint: '#b9ab98', kind: 'plaster' });
  add(kit.roundedBox(.36, 3.6, 6.8, .03), plaster, [0, 1.8, -1.6]);   // the house wall, cut open at the front

  // Outdoor unit: metal casing, a fan behind a grille, and the coil as an ice-blue zigzag on its face.
  const casing = kit.material(S, { tint: '#aab2ba', kind: 'metal' });
  add(kit.roundedBox(2.2, 1.45, .8, .06), casing, [-3.35, .78, 0]);
  const fan = new THREE.Group(); fan.position.set(-3.85, .8, .43); S.world.add(fan);
  const dark = kit.material(S, { tint: '#22262b', kind: 'metal' });
  for (let i = 0; i < 4; i++) { const blade = new THREE.Group(); blade.rotation.z = i * Math.PI / 2; fan.add(blade);
    const b = add(kit.roundedBox(.2, .46, .02, .02), dark, [0, .25, 0], blade); b.rotation.y = .5; }
  add(new THREE.CylinderGeometry(.08, .08, .06, 20).rotateX(Math.PI / 2), dark, [0, 0, .01], fan);
  add(new THREE.TorusGeometry(.52, .025, 8, 48), casing, [-3.85, .8, .44]);
  const evapPts = []; { const runs = 9, xa = -3.15, xb = -2.45;
    for (let i = 0; i < runs; i++) { const y = .2 + 1.15 * i / (runs - 1), a = i % 2 ? xb : xa; evapPts.push([a, y, .44], [i % 2 ? xa : xb, y, .44]); } }

  // Compressor: a dark steel capsule beside the wall. Brass valve low down. Glass tank of heating water inside.
  const comp = kit.material(S, { tint: '#4b525a', kind: 'metal', glow: 0 });
  add(new THREE.CylinderGeometry(.34, .34, .8, 40), comp, [-1.25, .45, .55]);
  add(new THREE.SphereGeometry(.34, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), comp, [-1.25, .85, .55]);
  const compGlow = kit.material(S, { tint: '#ff7a33', glow: 0 });
  const ring = add(new THREE.TorusGeometry(.35, .025, 8, 48), compGlow, [-1.25, .5, .55]); ring.rotation.x = Math.PI / 2;
  const brass = kit.material(S, { tint: '#c49a5a', kind: 'metal' });
  add(kit.roundedBox(.26, .2, .2, .04), brass, [-1.0, .18, .9]);
  const valveGlow = kit.material(S, { tint: '#7fc0ff', glow: 0 });
  const wheel = add(new THREE.TorusGeometry(.1, .018, 8, 24), valveGlow, [-1.0, .36, .9]); wheel.rotation.x = Math.PI / 2;
  const water = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float heat;
    void main(){ vec3 n=normalize(wn); float sw=fbm(vec2(atan(wn.z,wn.x)*2.,wp.y*2.-seconds*.25)); vec3 cold=vec3(.06,.12,.16), warm=vec3(1.,.55,.22);
      vec3 b=mix(cold,warm,heat*(.75+.25*sw)); vec3 c=shade(b*.6,n,wp,heat*.9)+warm*heat*.35*smoothstep(.0,1.6,wp.y); o=vec4(c,1.); }`, { heat: { value: 0 } });
  add(new THREE.CylinderGeometry(.5, .5, 1.75, 48), water, [2.3, .95, .1]);
  add(new THREE.CylinderGeometry(.58, .58, 1.95, 48, 1, true), kit.material(S, { tint: '#b8d8e6', kind: 'glass' }), [2.3, .98, .1]);
  add(new THREE.CylinderGeometry(.62, .62, .08, 48), casing, [2.3, .04, .1]);
  add(new THREE.CylinderGeometry(.62, .62, .08, 48), casing, [2.3, 1.95, .1]);

  // The loop, as four stretches: through the outdoor coil, to the compressor, through the wall and down a coil in the tank,
  // back through the wall and the valve. Copper pipe for each, beads of refrigerant running along them.
  const helix = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2 * 4.5, y = 1.75 - i / 64 * 1.5; helix.push([2.3 + Math.cos(a) * .62, y, .1 + Math.sin(a) * .62]); }
  const parts = [
    { pts: evapPts, from: '#4f95ff', to: '#9fd0ff' },
    { pts: [evapPts[evapPts.length - 1], [-2.3, 1.45, .44], [-1.7, 1.25, .55], [-1.25, .95, .55]], from: '#9fd0ff', to: '#9fd0ff' },
    { pts: [[-1.25, .95, .55], [-1.0, 1.5, .45], [-.3, 1.75, .3], [.6, 1.85, .25], [1.6, 1.9, .25], [2.3 + .62, 1.78, .1]], from: '#ff7a33', to: '#ff7a33' },
    { pts: helix, from: '#ff7a33', to: '#e3b583' },
    { pts: [helix[helix.length - 1], [2.0, .16, .75], [1.0, .2, .9], [0, .2, .9], [-.85, .2, .9], [-1.15, .2, .9], [-1.9, .2, .6], [evapPts[0][0], evapPts[0][1], .44]], from: '#e3b583', to: '#4f95ff', valve: 5 },
  ].map(p => { const curve = new THREE.CatmullRomCurve3(p.pts.map(q => V(...q)), false, 'catmullrom', .2); return { ...p, curve, len: curve.getLength() }; });
  const copper = kit.material(S, { tint: '#a86b45', kind: 'metal' });
  parts.forEach(p => add(new THREE.TubeGeometry(p.curve, Math.max(64, p.pts.length * 18), .035, 8, false), copper, [0, 0, 0]));
  const total = parts.reduce((s, p) => s + p.len, 0);
  const N = 120, layout = Array.from({ length: N }, () => [0, 0, 0]);
  const beads = kit.field(S, { layout, shape: 'sphere', size: [.11, .11, .11], tint: '#6b7480' });
  const glows = [
    kit.line(S, parts[0].curve.getPoints(160).map(v => v.toArray()), { tint: '#6fb6ff', width: .045 }),
    kit.line(S, parts[2].curve.getPoints(80).map(v => v.toArray()), { tint: '#ff8a3a', width: .045 }),
  ];
  const cool = kit.dust(S, { count: 500, area: [-6, -.4, .1, 2.6, -2, 2.4], tint: '#cfe4ff' });
  const labels = (o.labels || []).map(t => kit.label(S, t, { size: 30, tint: S.pal.ink, font: 'textMed' }));
  const labelAt = [[-3.35, 2.05, .3], [-1.25, 1.35, .9], [2.3, 2.35, .1], [-1.0, .62, 1.2]];

  const rig = kit.shots(S, [
    { pos: [-1.05, 1.45, 3.4], look: [-3.55, .95, .1], fov: 40, focus: 3.9, aperture: .55 },
    { pos: [-.15, 1.25, 3.4], look: [-2.1, .7, .2], via: [[-.7, 1.6, 3.7]], ease: 'glide', focus: 3.0, aperture: .5 },
    { pos: [4.6, 1.95, 3.6], look: [1.55, 1.05, -.2], via: [[1.4, 2.0, 3.9]], ease: 'glide', focus: 4.4, aperture: .45 },
    { pos: [1.0, 3.3, 7.6], look: [-.7, .9, .2], fov: 40, via: [[3.4, 2.8, 6.4]], ease: 'glide', aperture: .1 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);
  const ca = new THREE.Color(), cb = new THREE.Color(), grey = '#6b7480', hexes = new Map();
  const hex = c => '#' + c.getHexString();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p = i => kit.smooth(((state.p[i] ?? 0) - .1) / .6);
      const a0 = p(0), a1 = p(1), a2 = p(2), a3 = p(3);
      const on = [a0, a0, a1, a2, a3];   // which stretch is awake
      kit.tick(S, state, .3 + .7 * Math.max(a1, a2));
      fan.rotation.z = -state.t * (2 + 6 * a0);
      glows[0].set(a0); glows[1].set(a1);
      comp.uniforms.glow.value = .35 * a1; compGlow.uniforms.glow.value = 1.6 * a1;
      water.uniforms.heat.value = a2;
      const flow = (state.t * .035) % 1;
      beads.apply(i => {
        let s = ((i / N + flow) % 1) * total, k = 0; while (k < parts.length - 1 && s > parts[k].len) { s -= parts[k].len; k++; }
        const part = parts[k], f = Math.min(1, s / part.len), q = part.curve.getPointAt(f);
        layout[i][0] = q.x; layout[i][1] = q.y - .055; layout[i][2] = q.z;
        let mix = f; if (part.valve) mix = kit.smooth((f - .55) / .12);   // the valve sits part way along the last stretch
        ca.set(part.from).lerp(cb.set(part.to), mix);
        const w = on[k]; ca.lerp(cb.set(grey), 1 - w);
        const key = Math.round(ca.r * 31) + '-' + Math.round(ca.g * 31) + '-' + Math.round(ca.b * 31); let h = hexes.get(key); if (!h) hexes.set(key, h = hex(ca));
        return { tint: h, glow: .25 + 1.1 * w };
      });
      valveGlow.uniforms.glow.value = 1.4 * a3;
      cool.material.uniforms.tint.value.set('#cfe4ff').multiplyScalar(.5 + .5 * a0);
      labels.forEach((l, i) => l.place(labelAt[i], state.beat === 3 ? a3 : state.beat === 1 && i === 1 ? a1 : 0));   // figure beats name their part in the caption
      cue.update(state, [[a0 > .3, 'shimmer', { gain: .35 }], [a1 > .3, 'thud', { gain: .4 }], [a2 > .4, 'shimmer', { gain: .4 }], [a3 > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .15 + .35 * a1); ctx.audio.param('wind', .25 * (1 - a2) + .1); ctx.audio.param('speed', .2 + .4 * a3); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
