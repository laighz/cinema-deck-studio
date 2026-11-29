// Scene "kelvin": a giant glass thermometer stands in a cold sea at dusk. The sea surface is 0 °C; the sea floor is
// absolute zero. The red column fills the tube from the floor up to the surface: everything under the surface is heat
// that frosty air still holds. Beat 1: split shot at the waterline. Beat 2: dive to the floor (0 K) and look up.
// Beat 3: rise to the ring at 231 K where propane boils; it lights up ice blue.
// options: surfaceLabel, bottomLabel, bandLabel
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'dusk', fov: 40, near: .1, far: 2600, fog: .0009, fogFall: .004, sun: [186, 5], key: [214, 16] });
  kit.sky(S, { cirrus: .5 });
  const sea = kit.ocean(S, { level: 0, amp: .45, speed: .8, reflect: true, clear: 50, deep: '#04101c', shallow: '#1d5a66' });
  kit.clouds(S, { height: 150, coverage: .55, scale: .004, thickness: 26 });
  kit.rays(S, { strength: .45 });
  const K = .25, Y = kelvin => (kelvin - 273.15) * K;   // 1 K = 0.25 units; the surface is 273.15 K
  const floorY = Y(0) - 1.6;
  // The sea floor: dark sand with ripples, a few rocks around the bulb.
  const sand = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ float r=sin(wp.x*1.3+fbm(wp.xz*.2)*6.)*.5+.5; float n=fbm(wp.xz*.6); vec3 b=vec3(.32,.3,.26)*(.7+.35*n)*(.9+.12*r);
      vec3 nn=normalize(vec3(cos(wp.x*1.3)*.12,1.,0.)); o=vec4(shade(b,nn,wp,0.),1.); }`);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), sand); bed.position.y = floorY; bed.userData.noCast = true; S.world.add(bed);
  kit.scatter(S, { heightAt: () => floorY }, { count: 60, area: [-40, 40, -40, 30], shape: 'rock', tint: '#3e403c', size: [2.2, 1.6, 2.2], seed: 4,
    where: (x, z) => Math.hypot(x, z) > 4.5 });
  kit.dust(S, { count: 1800, area: [-12, 16, floorY, -.5, -12, 16], tint: '#cfeef2' });   // particles in the water

  // The thermometer: glass tube, a bulb on the floor, the red column up to the surface, ruler rings every 10 K.
  const add = (geo, mat, at) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); S.world.add(m); return m; };
  const glass = kit.material(S, { tint: '#d3e6ee', kind: 'glass' });
  const red = kit.material(S, { tint: '#c42b15', kind: 'matte', glow: .5 });
  const top = 3.6, bulbR = 2.4, tubeR = 1.05;
  add(kit.lathe([[bulbR * .95, floorY + .2], [bulbR, floorY + bulbR], [bulbR * .8, floorY + bulbR * 1.75], [tubeR, floorY + bulbR * 2.3], [tubeR, top], [tubeR * .6, top + .5], [0, top + .65]], { segments: 72 }), glass, [0, 0, 0]);
  add(new THREE.SphereGeometry(bulbR * .82, 48, 32), red, [0, floorY + bulbR, 0]);
  add(new THREE.CylinderGeometry(.5, .5, 1, 32).translate(0, .5, 0).scale(1, -floorY - bulbR, 1), red, [0, floorY + bulbR, 0]);
  const steel = kit.material(S, { tint: '#b9bec4', kind: 'metal' });
  for (let k = 0; k <= 280; k += 10) {
    const major = k % 50 === 0, y = Y(k); if (y > -.2 || y < floorY + bulbR * 2.2) continue;   // rings only under the surface
    const r = add(new THREE.TorusGeometry(tubeR + .04, major ? .075 : .035, 10, 64), steel, [0, y, 0]); r.rotation.x = Math.PI / 2;
  }
  const zeroRing = add(new THREE.TorusGeometry(tubeR + .1, .1, 12, 72), kit.material(S, { tint: '#e9e1d4', kind: 'metal' }), [0, .02, 0]); zeroRing.rotation.x = Math.PI / 2;   // the 0 °C mark at the waterline
  const blue = kit.material(S, { tint: '#7cc8ff', kind: 'matte', glow: 0 });
  const band = add(new THREE.TorusGeometry(tubeR + .12, .14, 16, 96), blue, [0, Y(231.1), 0]); band.rotation.x = Math.PI / 2;

  const surfaceLabel = kit.label(S, o.surfaceLabel, { size: 34, tint: S.pal.ink, font: 'display' });
  const bottomLabel = kit.label(S, o.bottomLabel, { size: 34, tint: S.pal.ink, font: 'display' });
  const bandLabel = kit.label(S, o.bandLabel, { size: 34, tint: '#cfeaff', font: 'display' });

  const rig = kit.shots(S, [
    { pos: [9.5, .42, 15], look: [-2.6, -.6, -1], fov: 44 },
    { pos: [16, floorY + 3, 19], look: [-3.7, floorY + 13, 3.6], fov: 54, via: [[10, -6, 14], [13, floorY * .6, 17]], ease: 'inOut', hold: .2 },
    { pos: [6.4, Y(231.1) - 1.2, 8.2], look: [-2.4, Y(231.1) + 1.2, -.5], fov: 42, via: [[11, floorY * .5, 13]], ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    exit() { sea.split(null); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      const dive = kit.smooth(p1), ring = kit.smooth(p2 * 1.6 - .5);
      kit.tick(S, state, Math.max(dive * .6, ring));
      sea.split(S.camera.position.y > -.35 ? .08 : null);
      blue.uniforms.glow.value = 2.6 * ring;
      red.uniforms.glow.value = .5 + 2.1 * dive * (1 - ring * .6);   // the column glows as the dive shows how much heat is below the surface
      surfaceLabel.place([2.1, .35, .6], kit.smooth(p0 * 2.4 - .5) * (1 - kit.smooth(p1 * 3)));
      bottomLabel.place([3.8, floorY + bulbR * 1.2, .6], kit.smooth(p1 * 2.2 - 1.1) * (1 - kit.smooth(p2 * 3)));
      bandLabel.place([2.6, Y(231.1), .4], ring);
      cue.update(state, [[p0 > .4, 'splash', { gain: .25 }], [p1 > .1, 'whoosh', { gain: .35 }], [p1 > .75, 'boom', { gain: .25 }], [ring > .4, 'shimmer', { gain: .45 }]]);
      if (state.dt > 0) { ctx.audio.param('water', .55 - .25 * dive); ctx.audio.param('tension', .1 + .4 * dive * (1 - ring)); ctx.audio.param('hum', .1 + .25 * ring); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
