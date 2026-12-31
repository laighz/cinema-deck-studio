// Four fields painted with SEEN(#rrggbb): on the screen they must show the colours that were asked for.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'day' }), W = kit.world(S, { post: { bloom: 0, vignette: 0, grain: 0, exposure: 1.1 }, glsl: { world: `
    vec4 world(vec3 ro,vec3 rd,float px,float j){ vec2 uv=gl_FragCoord.xy/uRes; return vec4(uv.x<.25?SEEN(#e9dfd0):uv.x<.5?SEEN(#73430e):uv.x<.75?SEEN(#5d3f59):SEEN(#8ea0ab),20.); }` } });
  return { resize() { W.reset(); }, update(state) { W.shots(state, [{ pos: [0, 1, 5], look: [0, 1, 0], fov: 40 }], { sway: 0 }); }, render(target, state) { W.render(target, state); } };
}
