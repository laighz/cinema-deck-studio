// Test scene: a bright, busy floor that stands still under two captions. At the click nothing in the picture may jump, and the old caption is still there.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'dark', fov: 50, window: false }), captions = kit.captions(S, spec.beats);
  const W = kit.world(S, { glsl: { map: 'float map(vec3 p,float px,bool fine){ return p.y; }', world: `vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=rd.y<-1e-3?-ro.y/rd.y:60.; vec3 p=ro+rd*t; return vec4(vec3(.35+.3*step(.5,fract(p.x*1.5))),t); }` } });
  return { enter() {}, resize() { W.reset(); }, update(s) { W.shots(s, [{ pos: [0, 3, 2.4], look: [0, 0, 0], fov: 50 }, { pos: [0, 3, 2.4], look: [0, 0, 0], fov: 50 }], { sway: 0 }); captions.update(s); }, render(t, s) { W.render(t, s, { post: { vignette: 0, bloom: 0, grain: 0 } }); } };
}
