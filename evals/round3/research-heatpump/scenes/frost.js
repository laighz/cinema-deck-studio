// Scene "frost": a snowy valley at dusk, an old house with a heat pump by the wall, and in front of it a glass
// thermometer on a post (the callback object). Beat 1: close on the thermometer, the red line settles at zero, the
// house soft behind it. Beat 2: the camera swings past the post to the house; its windows light up and the fan turns.
// options: zeroLabel (text at the zero mark)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'night', fov: 38, near: .05, far: 2600, fog: .0006, fogFall: .01, sun: [203, -1.5], key: [98, 15] });   // key from the right side: the afterglow models the post, the plate and the house front
  // Blue hour after a winter sunset: the sun just under the horizon behind the house, a deep blue sky, cool light on the
  // snow from the afterglow, so the warm windows and the red line of the thermometer are the only warm things.
  const sh = S.shared, set = (k, h, m = 1) => sh[k].value.set(h).multiplyScalar(m);
  set('sky0', '#081428'); set('sky1', '#25406a'); set('sky2', '#d99a72'); set('farC', '#38527a'); set('fogC', '#3d5579');
  set('keyC', '#c3d2ee', 1.2); set('fillC', '#34497a'); set('sunC', '#ffc890'); set('groundC', '#1b2433');
  S.pal.post = { ...S.pal.post, exposure: 1.08, contrast: 1.2, bloom: .5, threshold: 1.0, vignette: .45 };
  kit.sky(S, { cirrus: .4 });
  const land = kit.terrain(S, { valley: 320, height: 120, seed: 7, farms: false, snow: 1, snowline: .25, grass: '#5a6446', rock: '#5d5866' });
  const g = (x, z) => land.heightAt(x, z);
  const H = [-8, 0, -30]; H[1] = g(H[0], H[2]) - .15;
  const TP = [4.35, 0, -1.0]; TP[1] = g(TP[0], TP[2]);
  // Pines in clumps on the slopes and a few near the house; none between the camera and the house.
  const clump = (x, z) => Math.sin(x * .045 + Math.sin(z * .021) * 2) * Math.sin(z * .033 + Math.cos(x * .017) * 2);
  kit.scatter(S, land, { count: 2200, area: [-420, 420, -460, 160], shape: 'pine', tint: '#1d2b24', size: [4.5, 11, 4.5], seed: 5,
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 320; const clear = Math.hypot(x - H[0], z - H[2]) > 16 && !(x > -30 && x < 30 && z > -40 && z < 20);
      return clear && r > .12 && r < 1.6 && h < 70 && clump(x, z) > .05; } });
  kit.scatter(S, land, { count: 14, area: [-30, 8, -52, -40], shape: 'pine', tint: '#1b2a22', size: [3.4, 9, 3.4], seed: 11, where: () => true });
  kit.dust(S, { count: 1600, area: [-6, 12, -1, 7, -14, 4], tint: '#dfe8ff' });   // light snow in the air near the camera
  kit.shadows(S, { center: [H[0] + 2, H[1], H[2] + 4], radius: 24, soft: 2.4 });
  kit.dof(S, { aperture: 1, maxBlur: 16 });
  kit.ao(S, { radius: .8, strength: .6 });

  const add = (geo, mat, at, parent = S.world) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); parent.add(m); return m; };
  // The old house: plaster walls, a snowy gable roof, a stone chimney, deep windows that can light up.
  const house = new THREE.Group(); house.position.set(...H); house.rotation.y = -.42; S.world.add(house);
  const plaster = kit.material(S, { tint: '#9c8e7a', kind: 'plaster' }), snow = kit.material(S, { tint: '#e9eef6', kind: 'plaster' });
  add(kit.roundedBox(10, 5.6, 8, .08), plaster, [0, 2.8, 0], house);
  add(kit.extrude([[-4.98, 0], [4.98, 0], [0, 3.4]], { depth: 7.9, bevel: 0 }), plaster, [0, 5.6, 0], house);
  const pitch = Math.atan2(3.4, 5), slab = Math.hypot(5.6, 3.8);
  for (const s of [-1, 1]) { const r = add(kit.roundedBox(slab, .32, 8.9, .1), snow, [s * 2.62, 7.42, 0], house); r.rotation.z = -s * pitch; }
  add(kit.roundedBox(.9, 2.4, .9, .05), kit.material(S, { tint: '#6b5a52', kind: 'stone' }), [2.2, 8.4, -1.6], house);
  add(kit.roundedBox(1.0, .14, 1.0, .05), snow, [2.2, 9.62, -1.6], house);
  add(kit.roundedBox(1.25, 2.3, .2, .04), kit.material(S, { tint: '#3b2a20', kind: 'matte' }), [0, 1.15, 4.02], house);
  const windows = [];
  const win = (at, turn) => { const m = kit.material(S, { tint: '#2a241f', kind: 'matte', glow: 0 });
    const w = add(kit.roundedBox(1.1, 1.45, .16, .03), m, at, house); w.rotation.y = turn; windows.push(m);
    const sill = add(kit.roundedBox(1.35, .1, .34, .03), snow, [at[0] + Math.sin(turn) * .12, at[1] - .8, at[2] + Math.cos(turn) * .12], house); sill.rotation.y = turn; };
  [[-3.2, 1.7], [3.2, 1.7], [-3.2, 4.15], [0, 4.15], [3.2, 4.15]].forEach(([x, y]) => win([x, y, 4.0], 0));
  [[-2.2, 1.7], [2.2, 1.7], [-2.2, 4.15], [2.2, 4.15]].forEach(([z, y]) => win([5.0, y, z], Math.PI / 2));
  // The heat pump's outdoor unit beside the house: a metal case, a dark grille and a fan that turns.
  const unit = new THREE.Group(); unit.position.set(6.6, .25, 1.4); unit.rotation.y = Math.PI / 2 - .25; house.add(unit);
  const steel = kit.material(S, { tint: '#c7cacd', kind: 'metal' });
  add(kit.roundedBox(1.5, 1.15, .6, .06), steel, [0, .62, 0], unit);
  add(kit.roundedBox(1.52, .08, .62, .03), snow, [0, 1.24, 0], unit);
  add(new THREE.CircleGeometry(.43, 48), kit.material(S, { tint: '#16191c', kind: 'matte' }), [-.2, .62, .305], unit);
  const fan = new THREE.Group(); fan.position.set(-.2, .62, .29); unit.add(fan);
  for (let k = 0; k < 3; k++) { const b = add(kit.roundedBox(.12, .38, .02, .01), kit.material(S, { tint: '#3a3f44', kind: 'metal' }), [0, .2, 0], fan); b.position.set(Math.sin(k * 2.094) * .2, Math.cos(k * 2.094) * .2, 0); b.rotation.z = -k * 2.094 + .3; }
  for (const x of [-.6, .6]) add(kit.roundedBox(.1, .25, .5, .02), steel, [x, -.12, 0], unit);

  // The thermometer on a post: wooden post, paper scale plate with ticks, glass tube, red liquid.
  const post = new THREE.Group(); post.position.set(...TP); post.rotation.y = .32; S.world.add(post);
  add(kit.roundedBox(.12, 1.3, .12, .02), kit.material(S, { tint: '#4a3a2c', kind: 'stone' }), [0, .62, -.1], post);
  const plate = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base, ink, mark; uniform float y0;
    void main(){ vec3 n=normalize(wn); float ly=wp.y-y0; float T=(ly-.2)/.0125-30.; float side=abs(suv.x-.5);
      float f2=abs(fract(T/2.+.5)-.5), f10=abs(fract(T/10.+.5)-.5); float inRange=step(-30.5,T)*step(T,50.5);
      float minor=(1.-smoothstep(.04,.09,f2))*step(.13,side)*step(side,.22), major=(1.-smoothstep(.012,.024,f10))*step(.13,side)*step(side,.33);
      float tick=max(minor,major)*inRange; float zero=(1.-smoothstep(.03,.06,abs(T)/10.))*step(.13,side)*step(side,.36);
      float fib=fbm(wp.xy*vec2(40.,6.))*.08; gloss=.08;
      vec3 c=mix(base*(.95+fib),ink,tick*.85); c=mix(c,mark,zero); o=vec4(shade(c,n,wp,0.),1.); }`,
    { base: { value: new THREE.Color('#ece6d9') }, ink: { value: new THREE.Color('#26221e') }, mark: { value: new THREE.Color('#b8321c') }, y0: { value: TP[1] + .7 } });
  const meter = new THREE.Group(); meter.position.set(0, .7, 0); post.add(meter);
  add(kit.roundedBox(.34, 1.32, .035, .015), plate, [0, .66, 0], meter);
  add(kit.roundedBox(.36, .05, .07, .02), snow, [0, 1.345, 0], meter);
  const glass = kit.material(S, { tint: '#cfe3ec', kind: 'glass' });
  const red = kit.material(S, { tint: '#c22a14', kind: 'matte', glow: .35 });
  add(new THREE.SphereGeometry(.05, 24, 16), red, [0, .085, .045], meter);
  const liquid = add(new THREE.CylinderGeometry(.015, .015, 1, 16).translate(0, .5, 0), red, [0, .12, .045], meter);
  add(kit.lathe([[.065, .03], [.07, .085], [.06, .14], [.03, .18], [.029, 1.22], [.018, 1.26], [0, 1.265]]), glass, [0, 0, .045], meter);
  const level = T => .2 + (T + 30) * .0125;   // local height of a temperature on the plate
  const zeroLabel = kit.label(S, o.zeroLabel, { size: 30, tint: S.pal.ink });
  const zeroAt = new THREE.Vector3();

  const camG = g(5.2, 2.2);
  const rig = kit.shots(S, [
    { pos: [5.15, camG + 1.5, 2.2], look: [-1.2, TP[1] + 1.95, -14], fov: 36, focus: 3.25, aperture: .95 },
    { pos: [11.5, H[1] + 3.0, -6.5], look: [-19.5, H[1] + 5.2, -31], fov: 38, via: [[7.6, camG + 2.4, .2]], ease: 'glide', focus: 26, aperture: .15 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, warm = kit.smooth(p1 * 1.6 - .2);
      kit.tick(S, state, warm);
      const T = kit.lerp(7, -.4, kit.smooth(p0 * 1.25));
      liquid.scale.y = Math.max(.001, level(T) - .12);
      windows.forEach((m, i) => { m.uniforms.glow.value = .12 + 3.0 * kit.smooth(p1 * 2.4 - .35 - ((i * 5) % 9) * .09); });
      fan.rotation.z = -state.t * (1.5 + 14 * warm);
      meter.localToWorld(zeroAt.set(.27, level(0), 0));
      zeroLabel.place(zeroAt.toArray(), kit.smooth(p0 * 2.5 - .6) * (1 - kit.smooth(p1 * 4)));
      cue.update(state, [[p0 > .55, 'tick', { gain: .25 }], [p1 > .2, 'whoosh', { gain: .3 }], [warm > .45, 'shimmer', { gain: .4 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .45 - .15 * warm); ctx.audio.param('hum', .05 + .35 * warm); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
