// Scene "zero": a column of ice in a snowy valley at dusk is a thermometer measured from absolute zero.
// Its foot is 0 K, a cloud ceiling sits just below the 0 °C mark, and only the tip (0 °C to 38 °C) stands above the clouds.
// Beat 1: the column grows out of the snow. Beat 2: the camera rides up its ruled side. Beat 3: above the clouds the tip lights amber.
// options: labels [foot, 0 °C mark, 38 °C mark]
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'dusk', fov: 42, near: .3, far: 2600, fog: .0011, fogFall: .006, sun: [200, 6], key: [228, 16] });
  const K0 = 273.15, KTOP = 273.15 + 38.3, H = 150, k = H / KTOP;   // heights in kelvin times k
  const zeroY = K0 * k, cloudY = 255 * k;                            // cloud slab centred well below the 0 °C mark
  kit.sky(S, { cirrus: .5 });
  const land = kit.terrain(S, { valley: 170, height: 80, seed: 5, farms: false, snow: 1, snowline: .3, grass: '#5a6650', rock: '#5d5a5c' });
  const clump = (x, z) => Math.sin(x * .029 + Math.sin(z * .015) * 2) * Math.sin(z * .025 + Math.cos(x * .012) * 2);
  kit.scatter(S, land, { count: 2200, area: [-450, 450, -450, 320], tint: '#22322a', size: [4.5, 11, 4.5], shape: 'pine',
    where: (x, z, h) => { const r = Math.hypot(x, z * 1.25) / 170; return r > .45 && r < 2.1 && h > 1.5 && h < 60 && clump(x, z) > .1; } });
  kit.clouds(S, { height: cloudY, coverage: .8, scale: .006, thickness: 12 });
  kit.rays(S, { strength: .55 });

  const base = [0, land.heightAt(0, -40), -40];
  const R = 4.2;
  // Ice: blue-white, translucent toward the sun, a ruler line every 10 K, the tip band (0 °C to 38 °C) glows amber in beat 3.
  const ice = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float tick, y0, zeroY, topY, warm;
    void main(){ vec3 n=normalize(wn); float h=wp.y-y0; float t=fract(h/tick); float side=1.-step(.9,abs(n.y));
      float line=(1.-smoothstep(0.,.06,min(t,1.-t)))*side; float major=(1.-smoothstep(0.,.6,abs(h-zeroY)))*side;
      float cr=fbm(vec2(atan(wp.x,wp.z)*3.,h*.08))*.6+fbm(wp.xy*.7)*.4; gloss=.55;
      vec3 b=vec3(.5,.66,.78)*(.78+.3*cr)*(1.-.55*line); vec3 c=shade(b,n,wp,0.);
      vec3 v=normalize(camPos-wp); float back=pow(max(dot(-v,sunDir),0.),3.); c+=vec3(.4,.65,.85)*(back*.3+.03)*(1.-.5*line); float fr=pow(1.-abs(dot(n,v)),3.); c+=skyBase(reflect(-v,n))*fr*.25;
      float band=smoothstep(zeroY-.3,zeroY+.3,h)*side; c=mix(c,c*.5+vec3(1.,.5,.16)*(.9+.2*sin(seconds*1.5+h*.4))*(1.-.4*line),band*warm);
      c+=vec3(1.,.75,.4)*major*(.6+1.4*warm);
      o=vec4(c,1.); }`, { tick: { value: 10 * k }, y0: { value: base[1] }, zeroY: { value: zeroY }, topY: { value: H }, warm: { value: 0 } });
  const column = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1, 72, 1).translate(0, .5, 0), ice);
  column.position.set(...base); S.world.add(column);
  const capM = kit.material(S, { tint: '#f2f6fa', kind: 'plaster' });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .18, 1), capM); S.world.add(cap);

  const L = [0, 1, 2].map(i => kit.label(S, o.labels?.[i], { size: i ? 34 : 30, tint: S.pal.ink, font: i ? 'display' : 'textMed' }));
  const T = base;
  const rig = kit.shots(S, [
    { pos: [T[0] + 34, T[1] + 7, T[2] + 98], look: [T[0] - 10, T[1] + 30, T[2]], fov: 44 },
    { pos: [T[0] + 30, T[1] + cloudY * .8, T[2] + 34], look: [T[0] - 8, T[1] + cloudY * 1.02, T[2]], fov: 50, via: [[T[0] + 28, T[1] + 12, T[2] + 52], [T[0] + 30, T[1] + cloudY * .4, T[2] + 40]], ease: 'glide' },
    { pos: [T[0] + 44, T[1] + H * 1.08, T[2] + 40], look: [T[0] - 14, T[1] + H * .9, T[2] - 4], fov: 40, via: [[T[0] + 30, T[1] + cloudY * 1.05, T[2] + 44]], ease: 'glide' },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S);

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const grow = kit.smooth(((state.p[0] ?? 0) - .05) / .75), ride = kit.smooth(state.p[1] ?? 0), crown = kit.smooth(((state.p[2] ?? 0) - .25) / .5);
      kit.tick(S, state, Math.max(ride, crown));
      const h = Math.max(.5, H * grow);
      column.scale.y = h; cap.position.set(T[0], T[1] + h, T[2]);
      ice.uniforms.warm.value = crown;
      const camY = S.camera.position.y, above = camY > cloudY + 8;
      L[0].place([T[0] + R + 9, T[1] + 4, T[2] + R + 2], above ? 0 : Math.max(kit.smooth((grow - .7) * 4) * (1 - kit.smooth(ride * 3)), 0));
      L[1].place([T[0] + R + 4, T[1] + zeroY, T[2] + R], above ? kit.smooth(crown * 2) : 0);
      L[2].place([T[0] + R + 4, T[1] + H + 1, T[2] + R], kit.smooth(crown * 2 - .6));
      cue.update(state, [[grow > .3, 'thud', { gain: .4 }], [ride > .1, 'rise', { gain: .3 }], [ride > .7, 'shimmer', { gain: .35 }], [crown > .5, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', .3 + .5 * ride); ctx.audio.param('hum', .1 + .3 * crown); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
