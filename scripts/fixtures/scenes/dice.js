// Test scene: every pixel throws dice. On the left the world says so (negative distance), on the right it does not: the left half has to come out calmer.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ fov: 50, window: false }), captions = kit.captions(S, spec.beats);
  const W = kit.world(S, { glsl: { map: 'float map(vec3 p,float px,bool fine){ return p.y; }', world: `vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=rd.y<-1e-3?-ro.y/rd.y:60.; vec3 p=ro+rd*t; return vec4(vec3(step(.5,h2(gl_FragCoord.xy+uFr*7.).x)*.6),p.x<0.?-t:t); }` } });
  return { enter() {}, resize() { W.reset(); }, update(s) { W.shots(s, [{ pos: [0, 3, 2.4], look: [0, 0, 0], fov: 50 }], { sway: 0 }); captions.update(s); }, render(t, s) { W.render(t, s, { post: { vignette: 0, bloom: 0, grain: 0 } }); } };
}
