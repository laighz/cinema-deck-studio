// Light type on a white wall. In beat 2 the new line waits 4 s and ends at 6.5 s: between the lines the wall is as white as without type.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'day' }), W = kit.world(S, { post: { bloom: 0, vignette: 0, grain: 0, exposure: 1.1 }, glsl: { world: `
    vec4 world(vec3 ro,vec3 rd,float px,float j){ return vec4(SEEN(#e9dfd0),20.); }` } });
  const C = kit.captions(S, spec.beats.map((b, i) => (i ? { ...b, wait: 4, until: 6.5 } : b)), { ink: 'light' });
  return { resize() { W.reset(); }, update(state) { W.shots(state, [{ pos: [0, 1, 5], look: [0, 1, 0], fov: 40 }, { pos: [0, 1, 5], look: [0, 1, 0], fov: 40 }], { sway: 0 }); C.update(state); }, render(target, state) { W.render(target, state); } };
}
