// Test scene: a thing from the library in full sun in front of a wall that is computed per pixel. The green stripes must not shine through it.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ fov: 36, window: false, sun: [-50, 40], palette: { base: 'hall', key: '#fff0d8', keyI: 3, fill: '#8fa4c8', fillI: .3 } }), captions = kit.captions(S, spec.beats);
  const W = kit.world(S, { uniforms: {}, glsl: { world: 'vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=(-6.-ro.z)/min(rd.z,-1e-3); return vec4(mix(vec3(.02,.02,.05),vec3(.1,1.2,.2),step(.5,fract((ro+rd*t).x*2.))),t); }' } });
  kit.model(S, 'house', { height: 2.6, at: [.6, 0, 0], rotY: -.62 });
  return { enter() {}, resize() { W.reset(); }, update(s) { W.shots(s, [{ pos: [-3.2, 2.7, 8], look: [0, 1.4, 0], fov: 36 }]); captions.update(s); }, render(t, s) { W.render(t, s); } };
}
