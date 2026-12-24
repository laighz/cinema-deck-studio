// Arrivals hall in morning light: one grey suitcase on a belt, and an orange rush tag. 1 unit = 10 cm.
// options.part 'end': the same place at the end of the talk, the bag leaves and the tag stays blank.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, END = o.part === 'end';
  const S = kit.stage({ fov: 30, near: .3, far: 500, fog: .0006, sun: [-44, 31], window: false, probe: { box: [[-50, 0, -40], [50, 36, 50]] },
    palette: { base: 'hall', key: '#ffe6c4', keyI: 3.2, fill: '#c4d6ee', fillI: 1.05, bounce: 1.15, ground: '#7a6a58', post: { exposure: 1.34 } },
    pattern: { kind: 'window', at: [-40, 0, 0], facing: [1, 0, 0], aim: [4, 7, -4], size: [16, 22], bars: [3, 3], bar: .5, repeat: [6, 19] } });
  kit.shadows(S, { center: [0, 4, -3], radius: 26, size: 4096, sun: .045 });
  kit.ao(S, { radius: .8 });
  kit.beams(S, { density: .0009 });
  kit.dust(S, { count: 260, area: [-16, 16, .5, 20, -18, 10] });
  kit.dof(S, { aperture: 1 });
  const plane = (w, h, material, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };
  plane(260, 160, kit.surface(S, 'concrete', { size: 14, tint: '#c3bcae', mix: .4, rough: .3, coat: .35, mirror: true }), [0, 0, 20], -Math.PI / 2);
  plane(260, 90, kit.surface(S, 'wall', { size: 24, tint: '#5f8c93', mix: .75 }), [0, 40, -34]);
  // the belt with the bag
  const belt = kit.model(S, 'belt', { height: 5.6, at: [2, 0, 0], rotY: Math.PI / 2, rough: .45 });
  const TOP = belt.box.y - .2;
  // two bags that wait far back give the hall its depth
  kit.model(S, 'beigecase', { height: 7.4, at: [-17, 0, -26], rotY: .4 });
  kit.model(S, 'beigecase', { height: 6.6, at: [27, 0, -24], rotY: -.7, tint: '#8a3f35', mix: .6 });
  const bag = new THREE.Group(); S.world.add(bag);
  const TALL = 7.6, hero = kit.model(S, 'greycase', { height: TALL, at: [0, TOP, 0], rotY: -.35, rough: .42, lift: 1.25, tint: '#5a86b5', mix: .6 }); bag.add(hero.object || hero);
  // the tag: card stock with a punched hole, on a loop
  const draw = blank => (g, w, h, font) => { g.fillStyle = '#e8691c'; g.fillRect(0, 0, w, h); g.fillStyle = '#241308'; g.textAlign = 'center';
    g.beginPath(); g.arc(w / 2, h * .09, w * .06, 0, 7); g.fill(); g.fillRect(w * .08, h * .2, w * .84, 8); g.fillRect(w * .08, h * .72, w * .84, 8);
    if (!blank) { g.font = font('anton', w * .34); g.fillText('RUSH', w / 2, h * .53); g.font = font('monoMed', w * .085); g.fillText('REFLIGHT', w / 2, h * .66); for (let i = 0, x = w * .14; x < w * .86; i++) { const b = 3 + (i * 7) % 11; g.fillRect(x, h * .77, b, h * .15); x += b + 6; } } };
  const card = blank => kit.print(S, { size: [2.5, 4.3], px: 700, tint: '#f0b080', bend: .05, grain: 6 }, draw(blank)), tag = card(false), empty = END ? card(true) : null;
  const loop = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 8, 40), // kit-made: a loop of string, a line and no object
    kit.material(S, { kind: 'matte', tint: '#2a2320' })); S.world.add(loop);
  const box = new THREE.Box3(); let onTag = false;
  kit.hero(S, () => onTag ? box.setFromObject(empty?.mesh.visible ? empty.mesh : tag.mesh).expandByScalar(.3) : box.setFromObject(bag));
  const rig = kit.shots(S, (END ? [
    { pos: [-2, 15, 33], look: [-2.6, 9.4, 0], fov: 30, aperture: .7 },
    { pos: [-2.6, 14, 20], look: [-2.8, 9, 0], fov: 30, ease: 'glide', aperture: .7 },
  ] : [
    { pos: [-8, 17, 37], look: [-2.2, 9, 0], fov: 30, aperture: .7 },
    { pos: [-2, 14.5, 25], look: [-2.4, 9.6, 0], fov: 30, ease: 'glide', aperture: .9 },
  ]).slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0;
      let x, ty, tx, tz = 2.3, rz = 0, rx = -.06;
      if (!END) {
        x = lerp(17, 2.5, kit.ease(clamp((p0 - .05) / .6)));
        const fall = s.beat >= 1 ? clamp((p1 - .08) / .3) : 0, swing = Math.sin(clamp((p1 - .38) / .5) * 16) * (1 - clamp((p1 - .38) / .5)) * .3;
        tag.mesh.visible = loop.visible = s.beat >= 1 && p1 > .08;
        tx = x - 1.9; ty = TOP + 4.2 + (1 - fall * fall) * 12; rz = swing + (1 - fall) * .5; onTag = false;
      } else {
        // beat 1: the bag stands. beat 2: it goes, the tag stays and lies down, blank
        const go = s.beat >= 1 ? kit.ease(clamp((p1 - .05) / .55)) : 0; x = lerp(2.5, 36, go * go);
        const lie = s.beat >= 1 ? smooth(clamp((p1 - .12) / .3)) : 0, blank = s.beat >= 1 && p1 > .3;
        tag.mesh.visible = !blank; empty.mesh.visible = blank; loop.visible = lie < .05; tx = lerp(x - 1.9, .2, clamp(go * 8)); ty = lerp(TOP + 4.2, TOP + 2.15, lie); rx = lerp(-.06, -.2, lie); tz = lerp(2.3, 1, lie); rz = lie * .1;
        onTag = s.beat >= 1;
      }
      bag.position.set(x, 0, 0); for (const c of [tag, empty]) if (c) { c.mesh.position.set(tx, ty, tz); c.mesh.rotation.set(rx, 0, rz); } loop.position.set(tx, ty + 2.2, tz - .2);
      rig.pose(s); captions.update(s);
      cues.update(s, END ? [[p1 > .12, 'whoosh', { gain: .4 }], [p1 > .42, 'paper', { gain: .8 }]] : [[p0 > .62, 'thud', { gain: .5 }], [s.beat >= 1 && p1 > .36, 'paper', { gain: .8 }], [s.beat >= 1 && p1 > .45, 'stamp', { gain: .5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
