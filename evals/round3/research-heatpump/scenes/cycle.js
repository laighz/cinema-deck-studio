// Scene "cycle": the heat pump opened up in a dark workshop. A frosted finned coil (evaporator), a steel compressor,
// a glass tank of water (condenser side) and a small brass expansion valve, joined by copper pipes. Beat 1: close on
// the coil, the cold blue flow runs through it. Beat 2: the camera tracks to the compressor and pulls wide; the hot
// orange flow leaves it, the tank water warms and a line runs off to the radiators.
// options: labels [coil, compressor, valve, radiators]
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {}, L = o.labels || [];
  const S = kit.stage({ palette: 'night', fov: 38, fog: .02, sun: [-38, 34] });
  kit.room(S, { pool: [-.6, .9], wall: -5, floor: 'concrete', window: [4, 3, 1.4], wallTint: '#8e8a84' });
  kit.dust(S, { count: 700, area: [-6, 6, .2, 4.5, -3, 4] });
  kit.shadows(S, { center: [0, 1, .5], radius: 7.5, soft: 2.2 });
  kit.dof(S, { aperture: 1 });
  kit.ao(S, { radius: .5, strength: .7 });
  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };
  const steel = kit.material(S, { tint: '#8d969e', kind: 'metal' }), copper = kit.material(S, { tint: '#b8734a', kind: 'metal' });
  const brass = kit.material(S, { tint: '#c9a45a', kind: 'metal' }), dark = kit.material(S, { tint: '#2c3034', kind: 'matte' });
  add(kit.roundedBox(9.6, .14, 3.4, .04), kit.material(S, { tint: '#6c6862', kind: 'stone' }), [0, .07, .6]);   // a low stone plinth under the machine

  // Evaporator: a frame with frosted fins and a copper serpentine through them.
  const C = [-3.3, 0, .5];
  add(kit.roundedBox(2.5, .12, 1.5, .03), dark, [C[0], .2, C[2]]); add(kit.roundedBox(2.5, .12, 1.5, .03), dark, [C[0], 2.55, C[2]]);
  kit.field(S, { layout: Array.from({ length: 30 }, (_, i) => [C[0] - 1.16 + i * .08, .26, C[2]]), shape: 'box', size: [.025, 2.24, 1.36], tint: '#b9c4cc' });
  const serp = []; for (let k = 0; k < 7; k++) { const y = .5 + k * .3, z = C[2] + (k % 2 ? .12 : -.12), r = [C[0] + 1.36, y, z], l = [C[0] - 1.36, y, z]; if (k % 2) serp.push(l, r); else serp.push(r, l); }
  // Compressor: a steel capsule on a dark base.
  const P = [.2, .14, .55];
  const comp = new THREE.Group(); comp.position.set(...P); S.world.add(comp);
  add(kit.roundedBox(1.9, .16, 1.5, .04), dark, [0, .08, 0], comp);
  add(kit.lathe([[.62, .16], [.8, .3], [.84, .6], [.84, 1.55], [.74, 1.9], [.45, 2.08], [0, 2.12]], { segments: 72 }), steel, [0, 0, 0], comp);
  add(kit.lathe([[.3, 0], [.3, .2], [.18, .26], [0, .27]]), steel, [0, 2.08, 0], comp);
  // Tank: glass with water inside that warms.
  const Tk = [3.5, .14, .2];
  const water = kit.material(S, { tint: '#3b5966', kind: 'matte', glow: 0 });
  add(new THREE.CylinderGeometry(.66, .66, 2.2, 64).translate(0, 1.1, 0), water, [Tk[0], Tk[1] + .1, Tk[2]]);
  add(new THREE.CylinderGeometry(.76, .76, 2.4, 64, 1, true).translate(0, 1.2, 0), kit.material(S, { tint: '#d0e2ea', kind: 'glass' }), Tk);
  for (const y of [0, 2.4]) add(new THREE.CylinderGeometry(.8, .8, .14, 64), steel, [Tk[0], Tk[1] + y, Tk[2]]);
  // Expansion valve: a small brass body with a handwheel, in front.
  const V = [1.75, .14, 2.0];
  add(kit.lathe([[.16, 0], [.2, .1], [.2, .42], [.12, .5], [.06, .7], [0, .72]]), brass, V);
  const wheel = add(new THREE.TorusGeometry(.17, .025, 10, 40), brass, [V[0], V[1] + .72, V[2]]); wheel.rotation.x = Math.PI / 2;

  // Pipes and the flow inside them: one copper tube per leg, a glowing line over it that reveals the flow.
  const leg = (pts, tint) => { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    add(new THREE.TubeGeometry(curve, 96, .055, 10, false), copper, [0, 0, 0]); return kit.line(S, pts, { tint, width: .07 }); };
  const coldIn = leg([[V[0], V[1] + .3, V[2]], [.4, .3, 2.1], [-1.6, .32, 1.6], [C[0] + 1.7, .5, C[2] - .12], ...serp], '#66b8ff');
  const coldOut = leg([[C[0] - 1.36, 2.3, C[2] - .12], [C[0] - 1.55, 2.6, C[2]], [C[0] - .2, 2.85, C[2] + .1], [-1.0, 2.9, .5], [P[0] - .25, 2.5, P[2]], [P[0], P[1] + 2.3, P[2]]], '#7fd0ff');
  const hot = leg([[P[0] + .7, P[1] + 1.2, P[2]], [1.6, 1.6, .6], [2.6, 2.75, .3], [Tk[0], Tk[1] + 2.6, Tk[2]]], '#ff8a3a');
  const back = leg([[Tk[0] + .1, .35, Tk[2] + .7], [3.2, .3, 1.6], [2.4, .3, 2.1], [V[0] + .2, V[1] + .3, V[2]]], '#ffb070');
  const out = leg([[Tk[0] + .75, 1.7, Tk[2]], [4.6, 1.75, .2], [5.6, 1.8, -.2], [7.5, 1.8, -.6]], '#ff9a4a');

  const labels = L.map((t, i) => kit.label(S, t, { size: 30, tint: S.pal.ink }));
  const spots = [[C[0], 3.0, C[2]], [P[0], 2.75, P[2]], [V[0] + .1, 1.15, V[2]], [5.3, 2.15, 0]];
  const rig = kit.shots(S, [
    { pos: [-.9, 2.15, 4.2], look: [-5.3, 1.25, -.6], fov: 36, focus: 4.6, aperture: .6 },
    { pos: [4.6, 3.3, 9.2], look: [-1.3, 1.15, .2], fov: 40, via: [[-.2, 2.6, 4.6], [2.2, 3.0, 7.4]], ease: 'glide', aperture: .12 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, heat = kit.smooth(p1 * 1.5 - .25);
      kit.tick(S, state, heat);
      coldIn.set(kit.smooth(p0 * 1.6 - .1)); coldOut.set(kit.smooth(p0 * 1.6 - .6) * .999 + kit.smooth(p1 * 3) * .001);
      hot.set(kit.smooth(p1 * 1.8 - .2)); back.set(kit.smooth(p1 * 1.8 - .7)); out.set(kit.smooth(p1 * 1.8 - .8));
      water.uniforms.glow.value = 1.4 * kit.smooth(p1 * 1.8 - .55);
      comp.position.x = P[0] + Math.sin(state.t * 90) * .004 * heat;
      labels.forEach((l, i) => l.place(spots[i], i === 0 ? kit.smooth(p0 * 2.5 - .6) : kit.smooth(p1 * 2.2 - .6 - i * .15)));
      cue.update(state, [[p0 > .3, 'shimmer', { gain: .3 }], [p1 > .15, 'thud', { gain: .45 }], [heat > .5, 'rise', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .15 + .45 * heat); ctx.audio.param('speed', .1 + .4 * heat); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
