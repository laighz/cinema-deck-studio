// Test scene: a floor with a scanned skin on the left, its mean grey on the right. Both halves must be equally bright, only the left one has detail.
// shine, gloss and edge are called so that they have to compile.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ fov: 50, window: false }), captions = kit.captions(S, spec.beats);
  const W = kit.world(S, { skins: ['concrete'], glsl: { map: 'float map(vec3 p,float px,bool fine){ return p.y; }', world: `vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=march(ro,rd,.1,60.,px,96,.9); if(t>60.) return vec4(0.,0.,0.,60.); vec3 p=ro+rd*t,n=normal(p,.002);
    Skin s=skin(0,p,n,rd,px*t,2.,1.); vec3 grey=vec3(.3)*(p.x<0.?dot(s.col/sMean[0],vec3(1./3.)):1.); vec3 lit=shine(grey,1.,0.,p.x<0.?s.n:n,-rd,normalize(vec3(.2,1.,.1)))+gloss(grey,1.,0.,n,-rd)*.0; return vec4(lit*(1.-.5*edge(p,n,.05)),t); }` } });
  return { enter() {}, resize() { W.reset(); }, update(s) { W.shots(s, [{ pos: [0, 3, 2.4], look: [0, 0, 0], fov: 50 }], { sway: 0 }); captions.update(s); }, render(t, s) { W.render(t, s, { post: { vignette: 0, bloom: 0, grain: 0 } }); } };
}
