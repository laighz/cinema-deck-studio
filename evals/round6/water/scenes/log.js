// The well record: one sheet on the plank cover of a well, a pencil, and the hand pump from the first sheet of the talk. 1 unit = 10 cm.
// Beat 1 the depth line is written, beat 2 the nitrate line, beat 3 the question, and the camera sinks to the pump behind.
(ctx, spec) => {
  const { kit, THREE } = ctx, { clamp, smooth, lerp } = kit;
  const S = kit.stage({ fov: 34, near: .2, far: 900, fog: .001, haze: 'sky', sun: [-58, 34],
    palette: { base: 'gold', key: '#ffe6c4', keyI: 2.4, fill: '#a8c2e8', fillI: .8, bounce: .8, fog: '#cfdae6', post: { exposure: .82, contrast: 1.2, vignette: .2 } } });
  kit.sky(S, { cirrus: .5 }); kit.clouds(S, { height: 300, coverage: .4 });
  const flat = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.userData.noCast = true; S.world.add(m); return m; };
  flat(900, 900, kit.surface(S, 'meadow', { size: 9, rough: .9, tint: '#3f5a2a', mix: .6 }), 0, -.12, -60);
  flat(13, 7.4, kit.surface(S, 'floor', { size: 6, rough: .55, tint: '#9b7048', mix: .4 }), .6, 0, .4);
  kit.models(S, 'tree', [[-44, 0, -90], [-30, 0, -105], [30, 0, -100], [46, 0, -84], [12, 0, -130], [-70, 0, -100]], { height: 26, vary: .25 });
  const pump = kit.model(S, 'pump', { height: 7.2, at: [6.4, 0, -8], rotY: .55 });

  const ink = '#17242c', blue = '#14608c';
  const state_ = { a: 0, b: 0, c: 0 };
  const sheet = kit.print(S, { size: [8.4, 5.6], px: 1500, bend: .03, grain: 4 }, (g, w, h, font) => {
    g.fillStyle = '#cdbf9e'; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.font = font('displayBold', 92); g.fillText('My well record', 70, 135);
    g.fillRect(70, 170, w - 140, 6);
    // the same pump, pipe and water line as on the first drawing of the talk
    const x = w - 260; g.fillStyle = '#243a44'; g.fillRect(x - 22, 232, 44, 86); g.fillRect(x - 36, 214, 72, 24); g.fillRect(x + 20, 252, 56, 18); g.save(); g.translate(x - 6, 222); g.rotate(-2.6); g.fillRect(0, -9, 110, 18); g.restore();
    g.fillStyle = '#a07650'; g.fillRect(x - 190, 318, 380, 14);
    g.fillStyle = '#9fd0e4'; g.fillRect(x - 190, 610, 380, 270); g.fillStyle = blue; g.fillRect(x - 190, 604, 380, 10);
    g.strokeStyle = ink; g.lineWidth = 7; g.strokeRect(x - 17, 332, 34, 450);
    g.setLineDash([16, 14]); g.beginPath(); g.moveTo(x - 110, 332); g.lineTo(x - 110, 604); g.stroke(); g.setLineDash([]);
    g.font = font('textMed', 38); g.fillStyle = ink; g.textAlign = 'right'; g.fillText('depth', x - 128, 470); g.textAlign = 'left';
    const row = (y, label, k, hand) => { g.fillStyle = ink; g.font = font('textMed', 52); g.fillText(label, 70, y); g.fillRect(70, y + 112, 860, 3);
      if (k > 0) { g.save(); g.beginPath(); g.rect(70, y + 20, 880 * k, 110); g.clip(); g.fillStyle = blue; g.font = font('serif', 76); g.fillText(hand, 84, y + 98); g.restore(); } };
    row(280, 'Depth to water, pump rested', state_.a, 'measured and dated');
    row(500, 'Nitrate, from a certified lab', state_.b, 'one sample, every year');
    if (state_.c > 0) { g.globalAlpha = state_.c; g.fillStyle = ink; g.font = font('displayBold', 72); g.fillText('Last year', 70, 800); g.fillText('This year', 70, 920); g.fillRect(470, 812, 460, 6); g.fillRect(470, 932, 460, 6); g.globalAlpha = 1; }
  });
  sheet.mesh.rotation.x = -Math.PI / 2; sheet.mesh.position.set(.9, .07, .5);
  const pencil = kit.model(S, 'stationery', { part: 'pencil_used', size: 3.2, at: [3.4, .1, 1.5] });

  kit.grass(S, { heightAt: () => -.12 }, { center: [1, -4], radius: 16, count: 3500, height: 1.1, where: (x, z) => z < -4 || x < -7 || x > 8.4 });
  kit.shadows(S, { center: [1, 0, -2], radius: 16, size: 4096, sun: .03 });
  kit.ao(S, { radius: .5 });
  kit.dof(S, { aperture: 1 });
  const rig = kit.shots(S, [
    { pos: [-.9, 9.6, 7.8], look: [-.9, 0, -.55], fov: 36, aperture: .12 },
    { pos: [.3, 7.6, 6.2], look: [-.4, 0, .1], fov: 36, ease: 'glide', aperture: .2 },
    { pos: [-.6, 7.4, 13.6], look: [.6, .9, -3], fov: 40, ease: 'glide', aperture: .05 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  let now = 0, last = ''; const box = new THREE.Box3();
  kit.hero(S, () => box.setFromObject(now >= 2 ? pump : sheet.mesh));
  return {
    enter() { cues.reset(); },
    update(s) {
      now = s.beat; const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0;
      state_.a = smooth(clamp((p0 - .25) / .6)); state_.b = s.beat >= 1 ? smooth(clamp((p1 - .25) / .6)) : 0; state_.c = s.beat >= 2 ? smooth(clamp((p2 - .1) / .4)) : 0;
      const key = [state_.a, state_.b, state_.c].map(v => v.toFixed(2)).join(); if (key !== last) { last = key; sheet.redraw(); }
      // the pencil writes at the end of the line that is filling
      const k = s.beat >= 1 ? state_.b : state_.a, row = s.beat >= 1 ? 1 : 0, writing = s.beat < 2 && k > 0 && k < 1;
      const wx = .9 + ((84 + 880 * k) / 1500 - .5) * 8.4, wz = .5 + ((378 + row * 220) / 1000 - .5) * 5.6; pencil.position.set(writing ? wx + 1 : 4.6, writing ? .2 + Math.sin(s.t * 14) * .02 : .14, writing ? wz + 1 : 2.6);
      rig.pose(s); captions.update(s);
      cues.update(s, [[p0 > .3, 'write', { gain: .8 }], [s.beat >= 1 && p1 > .3, 'write', { gain: .8, pitch: 1.1 }], [s.beat >= 2 && p2 > .3, 'paper', { gain: .5 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
