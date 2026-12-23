// The same table twice. part "morning": the morning after, the clock trembles while the room is quiet, two earplugs lie unused.
// part "leave": golden evening before the next show, the earplugs come forward, a boombox slides far away, the earplugs and the key move onto the ticket.
// 1 unit = 10 cm.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, eve = (spec.options || {}).part === 'leave';
  const S = kit.stage({ fov: 30, near: .2, far: 260, fog: .0007, sun: eve ? [-78, 17] : [-60, 36], window: false, probe: { box: [[-30, 0, -34], [46, 30, 40]] },
    palette: eve ? { base: 'hall', key: '#ffb56a', keyI: 4.2, fill: '#9fb0d8', fillI: 1.0, bounce: 1.2, ground: '#8a5f40', ink: '#1d1a16', muted: '#5b5146', post: { exposure: 1.02, contrast: 1.18, vignette: .24, saturation: 1.1 } }
      : { base: 'hall', key: '#fff0d8', keyI: 3.6, fill: '#bcd2f0', fillI: 1.2, bounce: 1.1, ground: '#8a765f', ink: '#1d1a16', muted: '#5b5146', post: { exposure: 1.02, contrast: 1.16, vignette: .18 } },
    pattern: { kind: 'window', at: [-30, 0, 0], facing: [1, 0, 0], aim: eve ? [1.5, .6, 0] : [1, .8, .2], size: [11, 16], bars: [2, 4], bar: .42, repeat: [4, 11] } });
  kit.shadows(S, { center: [.5, 1, -2], radius: 14, size: 4096, sun: .045 });
  kit.ao(S, { radius: .45 });
  kit.beams(S, { density: eve ? .0018 : .0008 });
  kit.dust(S, { count: 240, area: [-9, 9, .3, 7, -10, 6] });
  kit.dof(S, { aperture: 1 });
  const plane = (w, h, material, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };
  plane(160, 90, kit.surface(S, 'floor', { size: 8, rough: .32, coat: .35, mirror: true }), [0, 0, 4], -Math.PI / 2);
  plane(200, 70, kit.surface(S, 'wall', { size: 24, tint: eve ? '#c98f6a' : '#a9cfc9', mix: .85 }), [0, 30, -16]);

  // the things on the table
  const clock = kit.model(S, 'clock', { height: 2.1, at: eve ? [3.0, 0, -2.6] : [3.1, 0, -.9], rotY: -.38 });
  kit.model(S, 'mug', { height: 1.15, at: eve ? [-6.5, 0, -2.5] : [-2.9, 0, .5], rotY: .6, rough: .35, coat: .5 });
  kit.model(S, 'vase', { height: 3.6, at: [6.4, 0, -4.4] });
  if (!eve) kit.model(S, 'books', { height: 2.3, at: [-10.5, 0, -10], rotY: .25 });
  const ticket = kit.print(S, { size: [2.9, 1.3], px: 1000, bend: .006, grain: 5, tint: '#f6d7c4' }, (g, w, h, font) => {
    g.fillStyle = '#0d0c0b'; g.textAlign = 'left'; g.font = font('anton', w * .14); g.fillText('LIVE TONIGHT', w * .06, h * .45); g.font = font('anton', w * .062); g.fillText('STANDING · ADMIT ONE', w * .06, h * .72);
    g.fillRect(w * .78, h * .08, 5, h * .84); for (let i = 0; i < 26; i++) g.fillRect(w * .82 + i * w * .0055, h * .2, i % 3 ? 3 : 7, h * .6); });
  ticket.mesh.rotation.set(-Math.PI / 2, 0, eve ? -.08 : .16); ticket.mesh.position.set(.8, .03, .9);
  const plug = (at, rotY) => { const m = kit.model(S, 'plugs', { size: .95, at, rotY, tint: '#ff7a14', mix: .96, soft: .7, rough: .75, detail: 'mineral', lift: 1.15 }); return m; };
  const plugs = plug([-.3, 0, 2.25], .5);
  const key = kit.model(S, 'key', { size: 1.25, at: [2.7, .06, 2.2], turn: [-90, 0, 40], tint: '#e2c27a', mix: .9, lift: 1.8, metal: 1, rough: .35 });
  const box = eve ? kit.model(S, 'boombox', { height: 2.0, at: [.4, 0, -3.4], rotY: .15 }) : null;

  const rig = kit.shots(S, eve ? [
    { pos: [1.2, 3.1, 8.2], look: [-.55, 1.05, .7], fov: 30, aperture: .45 },
    { pos: [3.4, 3.4, 10.4], look: [-1.1, 1.1, -1.5], fov: 34, ease: 'glide', aperture: .2 },
    { pos: [.45, 2.9, 4.9], look: [-.15, .75, .85], fov: 30, ease: 'glide', start: .05, hold: .3, aperture: .45 },
  ] : [
    { pos: [-1.8, 3.9, 10.2], look: [-.2, 1.3, -.2], fov: 30, aperture: .3 },
    { pos: [.6, 2.7, 8.6], look: [.9, 1.35, -.6], fov: 30, ease: 'glide', hold: .45, aperture: .5 },
    { pos: [-.4, 2.9, 6.6], look: [-.55, .85, 1.5], fov: 29, ease: 'glide', start: .06, hold: .3, aperture: .55 },
  ]);
  const h = new THREE.Box3(), h2 = new THREE.Box3(); let beat = 0;
  kit.hero(S, () => { if (!eve) return beat < 2 ? h.setFromObject(clock) : h.setFromObject(plugs); return beat === 1 ? h.setFromObject(box) : h.setFromObject(plugs); });
  const captions = kit.captions(S, spec.beats, { ink: 'dark' }), cues = kit.cues(), base = clock.rotation.z;

  return {
    portal: kit.portal(S, ticket.mesh),
    enter() { cues.reset(); },
    update(s) {
      beat = s.beat; const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0;
      if (!eve) {
        const on = smooth(clamp((p1 - .15) / .12)) * (1 - .65 * smooth(clamp(p2 / .2))), t = s.t;
        clock.rotation.z = base + on * .055 * Math.sin(t * 61); clock.position.set(3.1 + on * .04 * Math.sin(t * 47), on * .09 * Math.abs(Math.sin(t * 29)), -.9);
        const r = smooth(clamp((p2 - .12) / .38)); plugs.position.set(lerp(-2.6, -.75, r), 0, lerp(2.9, 2.2, r)); plugs.rotation.y = lerp(3.6, .5, r);
        cues.update(s, [[p1 > .18, 'alarm', { gain: .5 }], [p1 > .55, 'ping', { gain: .4, pitch: 2 }], [p2 > .46, 'tap', { gain: .8 }]]);
      } else {
        const a = smooth(clamp((p0 - .15) / .3)), hop = Math.sin(clamp((p0 - .15) / .3) * Math.PI) * .9, go = smooth(clamp((p1 - .1) / .5)), take = smooth(clamp((p2 - .15) / .35));
        plugs.position.set(lerp(lerp(-1.9, -.55, a), .2, take), hop * .5 + take * .06 + Math.sin(take * Math.PI) * .6, lerp(lerp(1.5, 2.35, a), 1.0, take)); plugs.rotation.y = lerp(2.4, .5, a) + take * .4;
        key.position.set(lerp(2.7, 1.3, take), .06 + Math.sin(take * Math.PI) * .7, lerp(2.2, .9, take));
        box.position.set(lerp(.4, -.2, go), 0, lerp(-3.4, -12.5, go));
        cues.update(s, [[p0 > .45, 'tap', { gain: .8 }], [p1 > .2, 'whoosh', { gain: .5 }], [p2 > .5, 'coin', { gain: .6 }]]);
      }
      rig.pose(s); captions.update(s);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
