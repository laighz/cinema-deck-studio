// A garage corner: a water heater on concrete, a stud wall, one work lamp. 1 unit = 1 m.
// Beat 1 it stands. Beat 2 the floor jerks, it tips and tears its pipe. Beat 3 the same heater held by two straps through the same jolt.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit;
  const S = kit.stage({ fov: 34, near: .1, far: 120, fog: .001, sun: [-40, 40], window: false, probe: { box: [[-4, 0, -2], [4, 3, 5]] },
    palette: { base: 'hall', key: '#ffdcae', keyI: .5, fill: '#5d749c', fillI: .7, bounce: .8, post: { exposure: 1.1, contrast: 1.16, vignette: .34 } } });
  kit.shadows(S, { center: [0, .5, 0], radius: 3.4, size: 4096, sun: .04 }); kit.ao(S, { radius: .18 }); kit.dof(S, { aperture: 1 }); kit.dust(S, { count: 140, area: [-2, 2, .1, 2.4, -.8, 2] });
  kit.lamps(S, [{ at: [-1.7, 2.5, 1.5], to: [.5, .5, -.2], color: '#ffd8a0', power: 3.4, reach: 2.2, range: 9, angle: 44, size: .08 }], { air: .025 });
  const plane = (w, h, material, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(...at); m.rotation.x = rx; m.receiveShadow = true; m.userData.noCast = true; S.world.add(m); return m; };
  plane(14, 12, kit.surface(S, 'concrete', { size: 1.6, rough: .5, coat: .1 }), [0, 0, 0], -Math.PI / 2);
  plane(14, 5, kit.surface(S, 'wall', { size: 2.2, tint: '#8d9a92', mix: .7 }), [0, 2.5, -.55]);
  const bar = (w, h, d, at, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...at); S.world.add(m); return m; }; // kit-made: wall studs, shelf board and pipes of the garage
  const wood = kit.material(S, { kind: 'wood', tint: '#a9855a' }), steel = kit.material(S, { kind: 'metal', tint: '#9aa0a4' }), brass = kit.material(S, { kind: 'metal', tint: '#d9a62c' }), dark = kit.material(S, { kind: 'metal', tint: '#3c4044' });
  for (const x of [-.34, .46, 1.26, 2.06]) bar(.045, 2.6, .09, [x, 1.3, -.5], wood); // kit-made: studs
  const R = .29, H = 1.42, CX = .46, pivot = new THREE.Group(); pivot.position.set(CX - R, .06, 0); S.world.add(pivot);
  const tank = kit.model(S, 'heater', { height: H, at: [0, 0, 0], rotY: 2.2 }); pivot.add(tank); tank.position.set(R, 0, 0);
  bar(.70, .06, .60, [CX, .03, 0], dark); // kit-made: stand under the tank
  const tube = (pts, r, mat) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .15), 48, r, 10), mat); S.world.add(m); return m; }; // kit-made: gas and water lines
  tube([[CX - .1, H - .12, 0], [CX - .1, 1.9, 0], [CX - .14, 2.05, -.4], [CX - .14, 3, -.45]], .022, steel);
  tube([[CX + .1, H - .12, 0], [CX + .1, 1.8, 0], [CX + .15, 1.95, -.4], [CX + .15, 3, -.45]], .022, steel);
  const gasA = tube([[1.45, 3, -.42], [1.45, .42, -.42], [1.3, .34, -.25], [.98, .34, -.04]], .018, brass), gasB = tube([[.98, .34, -.04], [.84, .34, .02], [CX + R - .02, .34, .08]], .018, brass);
  const straps = [1.14, .46].map(y => { const g = new THREE.Group(); const band = new THREE.Mesh(new THREE.TorusGeometry(R + .012, .022, 8, 64), dark); band.rotation.x = Math.PI / 2; band.scale.z = 1.6; g.add(band); // kit-made: metal strap
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.BoxGeometry(.035, .06, .5), dark); ear.position.set(s * (R + .02), 0, -.25); g.add(ear); const screw = new THREE.Mesh(new THREE.SphereGeometry(.028, 12, 8), steel); screw.position.set(s * (R + .045), 0, -.44); g.add(screw); } // kit-made: strap ends and lag screws
    g.position.set(CX, y, 0); S.world.add(g); return g; });
  let wide = false; const box = new THREE.Box3(new THREE.Vector3(CX - .35, 0, -.3), new THREE.Vector3(CX + .35, 1.5, .3)); kit.hero(S, () => wide ? new THREE.Box3(new THREE.Vector3(-.9, 0, -.3), new THREE.Vector3(1.0, .7, .5)) : box);
  const rig = kit.shots(S, [
    { pos: [-.55, 1.25, 3.4], look: [-.15, .92, 0], fov: 34, aperture: .25 },
    { pos: [-.95, 1.55, 3.3], look: [-.45, .55, 0], fov: 40, ease: 'glide', start: .1, hold: .3, aperture: .2 },
    { pos: [-.1, 1.2, 2.9], look: [-.1, .98, 0], fov: 33, ease: 'glide', start: 0, hold: .4, aperture: .35 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      const p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0, b = s.beat; wide = b === 1;
      let ang = 0, shake = 0;
      if (b === 1) { shake = smooth(clamp((p1 - .08) / .08)) * (1 - smooth(clamp((p1 - .62) / .15))); const f = clamp((p1 - .22) / .34); ang = f * f * f * 1.45 + Math.sin(clamp((p1 - .56) / .14) * Math.PI) * -.07 + .05 * shake * Math.sin(p1 * 80) * (1 - f); }
      if (b >= 2) { shake = smooth(clamp((p2 - .55) / .06)) * (1 - smooth(clamp((p2 - .8) / .15))); ang = .012 * shake * Math.sin(p2 * 120); }
      pivot.rotation.z = ang; gasB.visible = !(b === 1 && p1 > .34); 
      straps.forEach((g, i) => { const k = b >= 2 ? smooth(clamp((p2 - .08 - i * .18) / .24)) : 0; g.visible = b >= 2 && p2 > .08 + i * .18; g.position.z = (1 - k) * .9; g.scale.setScalar(1 + (1 - k) * .35); });
      rig.pose(s); if (shake > 0) { S.camera.position.y += Math.sin(s.t * 43) * .008 * shake; S.camera.position.x += Math.sin(s.t * 37) * .012 * shake; }
      captions.update(s);
      cues.update(s, [[b === 1 && p1 > .1, 'rocks', { gain: .5 }], [b === 1 && p1 > .34, 'snap', { gain: .9 }], [b === 1 && p1 > .55, 'slam', { gain: .9 }], [b === 1 && p1 > .6, 'steam', { gain: .5 }], [p2 > .3, 'knock', { gain: .8 }], [p2 > .5, 'knock', { gain: .8, pitch: 1.15 }], [p2 > .58, 'rocks', { gain: .4 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
