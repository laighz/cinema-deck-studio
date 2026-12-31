// Template "iceberg": what everybody sees is a tenth of what is there. Nothing here is computed ray by ray: a scanned boulder painted as ice, the kit's
// sea and a trawler from the library, so it stays sharp and runs everywhere. Beat 1 the tip against the sun, beat 2 the lens sinks until the water cuts
// the picture in two, beat 3 down and round, the ship passes over the body.
// options: sun [azimuth, elevation], share (of the volume above the water; ice .105), ship (false: the sea is empty)
// Another motif: any closed body for `berg` (an oil rig's leg, a reef, a root), another paint, the same three cameras.
(ctx, spec) => {
  const { kit } = ctx, { clamp, smooth, lerp } = kit, o = spec.options || {};
  // against the light: the sun stands behind the ship, lays a path on the water and shines through the edges of the ice
  const S = kit.stage({ fov: 40, near: .3, far: 2600, fog: .0005, haze: 'sky', sun: o.sun || [176, 5.5], palette: { base: 'dusk', sky: ['#22344a', '#5f768c', '#e3cfa8'], sun: '#ffd49a', key: '#ffd7a0', keyI: 4.6, fill: '#9fbdd8', fillI: 1.5, fog: '#b4b2ab', far: '#74879a', post: { exposure: 1, bloom: .3, threshold: 1.6, radius: .8, contrast: 1.16, vignette: .24, saturation: 1.04 } } });
  kit.sky(S, { ceiling: { cover: .86, edge: .13, scale: 1.3 } });
  const sea = kit.ocean(S, { reflect: true, amp: 1.5, shallow: '#0d6f74', deep: '#03211f', body: '#0a4a54', clear: 125 });
  const ICE = { head: 'float n3(vec3 p){ return noise(p.xz+p.y*.73)*.5+noise(p.xy*1.1+p.z*.61+7.)*.5; }', glsl: `
      /* old ice is blue where it is dense: in layers and in cracks. Snow lies on what faces up. */
      float strata=dot(P,vec3(.16,.93,-.22))+3.*n3(P*.07), band=smoothstep(.62,.86,noise(vec2(strata*.42,n3(P*.03)*3.)))*.8, hollow=1.-ao;
      float snow=smoothstep(.50,.80,n.y+.22*(n3(P*.6)-.5))*smoothstep(1.5,4.,P.y);
      base=mix(vec3(.86,.915,.95),vec3(.30,.62,.80),clamp(band*.75+hollow*.9,0.,1.))*mix(1.,clamp(l*1.8+.35,.6,1.25),.22); rough=mix(.34,.6,n3(P*1.7)); base=mix(base,vec3(.95,.96,.98),snow); rough=mix(rough,.85,snow);
      /* the strip the waves wash over is dark and shiny */
      float lap=1.1+.9*n3(P*.35)+.35*sin(seconds*.7+P.x*.2), wash=smoothstep(lap,lap-.7,P.y)*step(0.,P.y); base*=mix(vec3(1.),vec3(.55,.74,.82),wash); rough=mix(rough,.12,wash); coat=wash;
      /* below the surface: smooth, turquoise, and it glows a little with the light that went in from above */
      float under=smoothstep(.2,-1.5,P.y), dep=max(-P.y,0.); n=normalize(mix(n,skin,under*.55)); base=mix(base,mix(vec3(.80,.93,.96),vec3(.36,.66,.76),clamp(band+hollow,0.,1.)),under); soft=.75; softC=vec3(.42,.78,.95);
      float edgeOn=pow(1.-abs(dot(n,v)),2.), into=pow(max(dot(-v,sunDir),0.),2.), thinner=smoothstep(4.,26.,P.y);
      shine=(vec3(.16,.50,.62)*(.35+edgeOn*1.4+hollow*1.2)*(.35+.9*thinner)*into+vec3(.05,.10,.13))*dayC()*.17*(1.-.55*snow)*(1.-under)
        +under*vec3(.05,.25,.31)*(.35+.65*clamp(n.y*.6+.5,0.,1.))*exp(-dep*vec3(.05,.022,.018))*(1.-.6*hollow);` };
  const berg = kit.model(S, 'berg', { height: 96, turn: [2.3, 0, .4], at: [20, 0, -30], rotY: .2, sat: 0, closed: true, paint: ICE });
  berg.position.y -= kit.waterline(berg, o.share ?? .105);   // ice 917 kg, sea water 1025 kg per cubic metre: a tenth looks out, computed from the volume of this body
  kit.hero(S, berg);
  const ship = o.ship === false ? null : kit.model(S, 'trawler', { size: 17, at: [-26, -.9, 4], rotY: .5 });
  kit.shadows(S, { center: [10, 0, -20], radius: 90, size: 4096, sun: .02 });
  const rig = kit.shots(S, [
    { pos: [-34, 3.4, 78], look: [-2, 8, -30], fov: 40 },
    { pos: [-20, 2.4, 104], look: [2, -16, -30], fov: 56 },
    { pos: [-72, -47, -14], look: [10, -26, -41], fov: 62 },
  ]), captions = kit.captions(S, spec.beats), cues = kit.cues();
  return { enter() { cues.reset(); },
    update(s) {
      const sink = smooth(clamp((s.p[1] ?? 0) * 1.05)), dive = s.p[2] ?? 0, sail = smooth(dive);
      if (ship) { ship.position.set(lerp(-26, -8, sail), -.9 + .12 * Math.sin(s.t * .8), lerp(4, -3, sail)); ship.rotation.z = .02 * Math.sin(s.t * .7 + 1); }
      rig.pose(s); sea.split(sink > .01 && dive < .02 ? lerp(-1.3, .15, sink) : null); captions.update(s);
      cues.update(s, [[sink > .5, 'splash', { gain: .5 }], [dive > .15, 'sub', { gain: .6 }]]);
      if (s.dt > 0) { ctx.audio.param('wind', .35 * (1 - sail)); ctx.audio.param('hum', .1 + .4 * sail); }
    },
    render(target, s) { kit.tick(S, s); kit.finish(S, target, s); } };
}
