// Left half: squares written as pow() of a negative number. Right half: the same squares written as a product. In GLSL the first is undefined: some cards
// give the square, others "not a number", and the picture has a black hole there. The deck must show the same grey on both sides on every card.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'day' }), W = kit.world(S, { glsl: { world: `
    vec4 world(vec3 ro,vec3 rd,float px,float j){ vec2 uv=gl_FragCoord.xy/uRes; float x=-.3-.5*uv.y; float v=uv.x<.5?pow(x,2.):x*x; vec3 w=uv.x<.5?pow(vec3(x),vec3(2.)):vec3(x*x); return vec4(.2+.6*(v+w.g)*vec3(1.),20.); }` } });
  return { resize() { W.reset(); }, update(state) { W.shots(state, [{ pos: [0, 1, 5], look: [0, 1, 0], fov: 40 }], { sway: 0 }); }, render(target, state) { W.render(target, state); } };
}
