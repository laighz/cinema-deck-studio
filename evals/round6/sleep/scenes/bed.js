// A nightstand beside a window: the alarm clock, a lamp, a small stack of books. 1 unit = 10 cm.
// part 'morning' (the opening): dark winter morning at 6:30, the clock rings, the lamp comes on, the camera finds the window with the block across the street.
// part 'night' (the close): the same place in the evening, the hands go round to 10:30, the lamp goes out, the clock stays in the moonlight.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, o = spec.options || {}, night = o.part === 'night';
  const S = kit.stage({ fov: 30, near: .2, far: 200, fog: .0006, sun: [-70, 34], window: false, probe: { box: [[-22, 0, -4], [22, 26, 30]] },
    palette: { base: 'night', key: night ? '#8fa8e0' : '#7f9ce0', keyI: 1.25, fill: '#4a5f92', fillI: .75, bounce: .8, ground: '#2a2420', post: { exposure: 1.22, vignette: .32 } },
    pattern: { kind: 'window', at: [-22, 0, 0], facing: [1, 0, 0], aim: [0, 6.5, -.5], size: [7, 10], bars: [2, 3], bar: .4 } });
  kit.shadows(S, { center: [0, 4, 0], radius: 13, size: 4096, sun: .06 });
  kit.ao(S, { radius: .5 });
  kit.dust(S, { count: 160, area: [-6, 6, 3, 12, -2, 6] });
  kit.dof(S, { aperture: 1 });
  const lampAt = [-.95, 8.55, -.2];
  const L = kit.lamps(S, [{ at: lampAt, to: [.5, 5.8, .9], color: '#ffc180', power: 3.4, reach: 5, angle: 66, size: .35, range: 30, air: .006 },
    { at: [2.2, 8.2, 4.2], to: [.7, 7, .4], color: '#9fb6ea', power: .55, reach: 4.6, angle: 40, size: .8, range: 20, air: 0 }], { air: .006 });

  const plane = (w, h, material, at, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(...at); m.rotation.x = rx; m.userData.noCast = true; S.world.add(m); return m; };   // kit-made: window frame, cord, peg and shelf board are architecture, not objects
  plane(90, 60, kit.surface(S, 'floor', { size: 9, rough: .5, coat: .2 }), [0, 0, 8], -Math.PI / 2);
  plane(90, 50, kit.surface(S, 'wall', { size: 22, tint: '#46566e', mix: .72 }), [0, 25, -2.6]);
  // the window: night (or a winter morning) over the block across the street, computed per pixel
  const view = kit.shader(S, `in vec2 suv; out vec4 o; uniform float uDawn, uLit;
    void main(){ vec2 p=suv; vec3 c=mix(vec3(.045,.07,.14),vec3(.008,.014,.04),smoothstep(.3,1.,p.y)); c+=uDawn*vec3(.10,.07,.07)*exp(-(p.y-.45)*7.);
      vec2 g=floor(p*vec2(90.,110.)); float h=fract(sin(dot(g,vec2(12.9,78.2)))*43758.5); c+=vec3(.5,.6,.8)*step(.992,h)*step(.62,p.y);
      vec2 b=(p-vec2(.14,.0))/vec2(.74,.62); if(b.x>0.&&b.x<1.&&b.y<1.){ c=vec3(.012,.015,.028); vec2 w=b*vec2(10.,10.); vec2 id=floor(w), f=fract(w); float r=fract(sin(dot(id,vec2(41.3,17.7)))*9631.3);
        if(f.x>.22&&f.x<.78&&f.y>.22&&f.y<.8&&id.y>=0.) c=r<uLit?vec3(1.15,.66,.28)*(.55+.6*fract(r*7.)):vec3(.02,.032,.06); }
      o=vec4(c,1.); }`, { uDawn: { value: 0 }, uLit: { value: .55 } });
  const WX = 3.5, WY = 10.4, win = plane(4.6, 6.4, view, [WX, WY, -2.54]);
  const frame = kit.material(S, { kind: 'wood', tint: '#c9c4b8' });
  for (const [w, h, x, y] of [[5.1, .28, 0, 3.3], [5.4, .4, 0, -3.35], [.28, 6.8, -2.42, 0], [.28, 6.8, 2.42, 0], [.14, 6.4, 0, 0], [4.6, .14, 0, .6]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .34), frame); m.position.set(WX + x, WY + y, -2.45); S.world.add(m); }   // kit-made: window frame, cord, peg and shelf board are architecture, not objects

  kit.model(S, 'stand', { height: 6, at: [0, 0, -.3], rotY: -.06 });
  kit.model(S, 'lamp', { height: 3.5, at: [-1.45, 6, -.7], rotY: 1.25 });
  const H = 2.3, clock = kit.model(S, 'clock', { height: H, at: [.75, 6, .55], rotY: -.28, split: true, hide: /glass/i });
  // hands turn about the middle of the face. rest: the angle each hand has in the file, clockwise from twelve
  const hands = [['^houd', 158.6], ['^minute', 299.3], ['^second', 23.6]].map(([re, rest]) => { const mesh = clock.part(re), g = new THREE.Group(); g.position.set(0, .378, .0911); mesh.position.set(0, -.378, -.0911); g.add(mesh); clock.add(g); return { g, rest }; });
  const set = (hours, sec) => { const want = [(hours % 12) * 30, (hours % 1) * 360, sec * 6]; hands.forEach((h, i) => h.g.rotation.z = -(want[i] - h.rest) * Math.PI / 180); };
  kit.hero(S, clock);

  const rig = kit.shots(S, night ? [
    { pos: [-1.6, 9.2, 13.4], look: [-1.5, 8.1, 0], aperture: .5 },
    { pos: [-1.9, 8.2, 9.8], look: [-1.7, 7.75, .3], ease: 'glide', aperture: .8 },
    { pos: [-2.1, 9.6, 15.4], look: [-1.7, 8.3, 0], ease: 'glide', aperture: .4 },
  ] : [
    { pos: [-1.05, 8.6, 9.6], look: [-1.1, 8.2, .3], aperture: .9 },
    { pos: [-1.6, 9.2, 13.4], look: [-1.5, 8.1, 0], ease: 'glide', start: .2, aperture: .5 },
    { pos: [-.6, 9.9, 17], look: [.0, 9.55, -1], ease: 'glide', aperture: .3 },
  ]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    enter() { cues.reset(); },
    update(s) {
      const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0;
      let on, ring = 0, hours = 6.5;
      if (night) { hours = 6.5 + 16 * smooth(clamp((p1 - .08) / .6)); on = 1 - smooth(clamp((p2 - .45) / .12)); view.uniforms.uDawn.value = 0; view.uniforms.uLit.value = lerp(.55, .16, smooth(clamp(p2 * 1.2))); }
      else { on = smooth(clamp((p1 - .12) / .1)); ring = s.beat === 0 ? Math.sin(Math.PI * clamp((p0 - .1) / .45)) : 0; view.uniforms.uDawn.value = smooth(p2); view.uniforms.uLit.value = .55; }
      set(hours, night ? 0 : s.t % 60);
      clock.rotation.z = ring * Math.sin(s.t * 70) * .06; clock.position.y = 6 + ring * Math.abs(Math.sin(s.t * 43)) * .05;
      L.set ? L.set(0, { power: 3.4 * on + .02 }) : null;
      rig.pose(s); captions.update(s);
      cues.update(s, night ? [[p1 > .1, 'gear', { gain: .5 }], [p1 > .68, 'bell', { gain: .35 }], [p2 > .5, 'switch', { gain: .8 }]] : [[p0 > .1, 'alarm', { gain: .5 }], [p1 > .12, 'switch', { gain: .8 }]]);
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); },
  };
}
