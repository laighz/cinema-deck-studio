// The cut that keeps a thing. It stands still while the next world grows around it: first the ground at its foot, then the land out to the horizon, last the sky.
// In the middle of the cut its light changes. Both scenes say which thing that is: carry: kit.carry(S, thing).
// Serialized into the deck, so: no imports and nothing from outside the function.
export function cinemaCarry() {
  const ease = (x, a = 0, b = 1) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  return { dur: 3.2, create({ THREE, gfx }) {
    const V4 = () => new THREE.Vector4(), M4 = () => new THREE.Matrix4(), v = new THREE.Vector3(), w = new THREE.Vector3();
    const side = () => ({ lens: V4(), eye: M4(), box: M4(), foot: V4(), shift: V4() }), a = side(), b = side();
    const cut = gfx.pass(`uniform sampler2D tA, tB, dA, dB; uniform float p; uniform vec4 lA, lB, gA, gB, sA, sB; uniform mat4 mA, mB, iA, iB;
      float h(vec3 q){ q=fract(q*.1031); q+=dot(q,q.zyx+31.32); return fract((q.x+q.y)*q.z); }
      float noise(vec3 q){ vec3 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      vec2 in01(vec2 u){ u=abs(u); return 1.-abs(1.-u); }
      vec2 moved(vec4 s){ return in01(((vUv*2.-1.)*s.z+s.xy)*.5+.5); }
      // the point of its world that a pixel shows, how far away it is, and the direction of the look
      vec3 place(sampler2D d, vec2 u, vec4 l, mat4 m, out float t, out vec3 r){ vec2 c=u*2.-1.; r=vec3(c.x*l.x,c.y*l.y,-1.); vec4 s=textureLod(d,u,0.); if(l.z<0.){ t=abs(s.a); r=normalize(r); } else t=l.z*l.w/(l.w-s.r*(l.w-l.z)); r=mat3(m)*r; return m[3].xyz+r*t; }
      float inside(sampler2D d, vec2 u, vec4 l, mat4 m, mat4 i){ float t; vec3 r, q=(i*vec4(place(d,u,l,m,t,r),1.)).xyz; vec3 a=abs(q); return step(max(a.x,a.z),1.03)*step(q.y,1.03)*step(-1.,q.y); }
      // the thing itself, one pixel smaller than it is: its soft edge still holds the old ground
      float thing(sampler2D d, vec2 u, vec4 l, mat4 m, mat4 i){ vec2 e=1.2/uRes; return min(inside(d,u,l,m,i),min(min(inside(d,u+vec2(e.x,0.),l,m,i),inside(d,u-vec2(e.x,0.),l,m,i)),min(inside(d,u+vec2(0.,e.y),l,m,i),inside(d,u-vec2(0.,e.y),l,m,i)))); }
      void main(){ vec2 a=moved(sA), b=moved(sB); vec3 A=texture(tA,a).rgb, B=texture(tB,b).rgb, r; float t; vec3 P=place(dA,a,lA,mA,t,r), q=(P-gA.xyz)/gA.w;
        float far=smoothstep(8.,80.,t/gA.w), up=clamp(normalize(r).y,0.,1.), out1=log2(1.+length(vec3(q.xz,max(q.y,0.)*1.4))); vec2 way=normalize(q.xz+1e-5);
        float reach=.55*min(out1/9.,1.)+.45*far*pow(up,.6);   // 0 at the foot of the thing, .55 at the horizon, 1 straight overhead
        vec3 rb; float tb; place(dB,b,lB,mB,tb,rb); float fb=smoothstep(8.,80.,tb/gB.w); reach=max(reach,fb*(.55+.45*pow(clamp(normalize(rb).y,0.,1.),.6)));   // where the new picture has sky, the old one waits for the sky: else its trees turn into blue holes
        float n=(noise(vec3(way*3.,out1*4.))-.5)*.05+(noise(vec3(way*11.,out1*15.))-.5)*.03+(noise(vec3(vUv*uRes/9.,2.))-.5)*.012;
        float front=mix(-.06,1.1,p)-reach+n, new=smoothstep(0.,.03,front), rim=exp(-pow((front-.012)/.016,2.));
        float keep=max(thing(dA,a,lA,mA,iA),thing(dB,b,lB,mB,iB)), turn=smoothstep(.36,.7,p);
        vec3 c=mix(A,B,mix(new,turn,keep)); c+=(B*.55+vec3(.07,.06,.045))*rim*(1.-keep)*(1.-.6*far); o=vec4(c,1.); }`,
      { tA: null, tB: null, dA: null, dB: null, p: 0, lA: a.lens, lB: b.lens, gA: a.foot, gB: b.foot, sA: a.shift, sB: b.shift, mA: a.eye, mB: b.eye, iA: a.box, iB: b.box });
    const soft = gfx.pass('uniform sampler2D tA, tB; uniform float p; void main(){ o=mix(texture(tA,vUv),texture(tB,vUv),smoothstep(.3,.7,p)); }', { tA: null, tB: null, p: 0 });
    let told = false;
    const see = (inst, u) => { const k = inst?.carry, S = k?.S, s = S?.sight, t = s && k.now(); if (!t) return null; const c = S.camera, f = Math.tan(c.fov * Math.PI / 360); c.updateMatrixWorld();
      u.lens.set(f * c.aspect, f, s.ray ? -1 : c.near, c.far); u.eye.copy(c.matrixWorld); u.box.copy(t.box).invert(); u.foot.set(...t.foot, t.height);
      v.set(...t.foot).project(c); w.set(...t.foot).add({ x: 0, y: t.height, z: 0 }).project(c); if (!(v.z < 1) || !(w.z < 1)) return null;
      return { depth: s.texture, x: (v.x + w.x) / 2, y: (v.y + w.y) / 2, h: Math.max(.02, Math.hypot((w.x - v.x) * c.aspect, w.y - v.y)) }; };
    return { render({ A, B, p, out, a: from, b: to }) { if (p <= 0) return gfx.copy(A, out); if (p >= 1) return gfx.copy(B, out);
      const f = see(from.inst, a), g = see(to.inst, b);
      if (!f || !g) { if (!told) { told = true; console.warn('carry: ' + (f ? to : from).def.id + ' does not say which thing stays (carry: kit.carry(S, thing)), or it is behind the camera. The cut only dissolves.'); } soft.u.tA.value = A.texture; soft.u.tB.value = B.texture; soft.u.p.value = p; return soft.render(out); }
      // the two pictures are moved until the thing lies on itself; the way from the old place to the new one is part of the cut
      const e = ease(p, .1, .9), far = Math.max(f.h / g.h, g.h / f.h), off = Math.hypot(f.x - g.x, f.y - g.y); cut.gap = { size: +far.toFixed(2), off: +off.toFixed(2) };
      const h = f.h * Math.pow(g.h / f.h, e), x = f.x + (g.x - f.x) * e, y = f.y + (g.y - f.y) * e, fit = far < 2.2 && off < .9; if (globalThis.__cinemaGauge) globalThis.__cinemaCarried = cut.gap;
      for (const [s, u] of [[f, a], [g, b]]) { const k = fit ? s.h / h : 1; if (fit) u.shift.set(s.x - x * k, s.y - y * k, k, 0); else u.shift.set(0, 0, 1, 0); }
      const u = cut.u; u.tA.value = A.texture; u.tB.value = B.texture; u.dA.value = f.depth; u.dB.value = g.depth; u.p.value = p; cut.render(out); } };
  } };
}
