// gfx: WebGL2 renderer, render targets, full-screen passes, post chain, present.
// Convention: every scene renders DISPLAY-REFERRED sRGB (0..1) into its target.
// 3D scenes render linear HDR into their own target, then gfx.post(...) into the output.
import * as THREE from 'three';

export const GL = {
  hash: `float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 hash22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
`,
  noise: `float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){s+=a*vnoise(p);p=m*p*2.03;a*=.5;}return s;}
`,
  color: `vec3 toLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 toSrgb(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`,
};
GL.all = GL.hash + GL.noise + GL.color;

const VS = `in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const HEAD = `precision highp float; precision highp int; in vec2 vUv; out vec4 o; uniform vec2 uRes; uniform float uTime;\n`;

export function createGfx(canvas, { headless = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: headless });
  r.autoClear = false;
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const cam = new THREE.Camera();
  const all = new Set();
  const g = {
    THREE, r, W: 2, H: 2, aspect: 1,
    target({ scale = 1, w = 0, h = 0, depth = false, samples = 0, type = THREE.HalfFloatType, filter = THREE.LinearFilter, mips = false } = {}) {
      const t = new THREE.WebGLRenderTarget(w || Math.max(1, Math.round(g.W * scale)), h || Math.max(1, Math.round(g.H * scale)),   // mips: minified sampling (portals)
        { type, depthBuffer: depth, samples, minFilter: mips ? THREE.LinearMipmapLinearFilter : filter, magFilter: filter, generateMipmaps: mips });
      t._scale = scale; t._fixed = !!w; all.add(t); return t;
    },
    pass(frag, uniforms = {}, { blending = THREE.NoBlending, transparent = false } = {}) {
      const u = { uRes: { value: new THREE.Vector2() }, uTime: { value: 0 } };
      for (const k in uniforms) { const v = uniforms[k]; u[k] = v && typeof v === 'object' && 'value' in v ? v : { value: v }; }
      const material = new THREE.RawShaderMaterial({ vertexShader: VS, fragmentShader: HEAD + frag, uniforms: u, glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending, transparent });
      const mesh = new THREE.Mesh(tri, material); mesh.frustumCulled = false;
      return { u, material, render(target = null, clear = false) {
        u.uRes.value.set(target ? target.width : g.W, target ? target.height : g.H);
        r.setRenderTarget(target); if (clear) r.clear(); r.render(mesh, cam);
      } };
    },
    draw(scene, camera, target, { clear = true, color = 0x000000, alpha = 1 } = {}) {
      r.setRenderTarget(target);
      if (clear) { r.setClearColor(color, alpha); r.clear(true, true, false); }
      r.render(scene, camera);
    },
    copy(src, dst) { cp.u.tA.value = src.texture || src; cp.render(dst); },
    resize(W, H) {
      g.W = W; g.H = H; g.aspect = W / H; r.setSize(W, H, false);
      for (const t of all) if (!t._fixed) t.setSize(Math.max(1, Math.round(W * t._scale)), Math.max(1, Math.round(H * t._scale)));
    },
  };
  const cp = g.pass('uniform sampler2D tA; void main(){ o=texture(tA,vUv); }', { tA: null });

  // ---- post: threshold bloom (4 levels) + exposure + tone + contrast/saturation + vignette + grain
  const V2 = THREE.Vector2, down = [], up = [];
  for (let i = 0; i < 4; i++) { down.push(g.target({ scale: 1 / (2 << i) })); up.push(g.target({ scale: 1 / (2 << i) })); }
  const bd = g.pass(`uniform sampler2D tA; uniform vec2 uPx; uniform float uThr,uFirst;
    vec3 s(vec2 d){ vec3 c=min(texture(tA,vUv+d*uPx).rgb,vec3(64.)); if(uFirst>.5){ float l=max(c.r,max(c.g,c.b)); c*=max(0.,l-uThr)/max(l,1e-4); } return c; }
    void main(){ o=vec4((s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.25,1.); }`, { tA: null, uPx: new V2(), uThr: 1, uFirst: 0 });
  const bu = g.pass(`uniform sampler2D tA,tB; uniform vec2 uPx;
    void main(){ vec3 c=(texture(tA,vUv+vec2(-1,-1)*uPx).rgb+texture(tA,vUv+vec2(1,-1)*uPx).rgb+texture(tA,vUv+vec2(-1,1)*uPx).rgb+texture(tA,vUv+vec2(1,1)*uPx).rgb)*.25; o=vec4(texture(tB,vUv).rgb+c,1.); }`, { tA: null, tB: null, uPx: new V2() });
  const gr = g.pass(GL.all + `uniform sampler2D tA,tB; uniform float uExp,uBloom,uTone,uCon,uSat,uVig,uGrain;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 d=vUv-.5; vec3 c=max(texture(tA,vUv).rgb,0.)+texture(tB,vUv).rgb*uBloom; c*=uExp;
      if(uTone>.5) c=aces(c); c=toSrgb(c); c=(c-.5)*uCon+.5; c=mix(vec3(luma(c)),c,uSat);
      c*=1.-uVig*smoothstep(.25,1.05,length(d*vec2(uRes.x/uRes.y,1.)*1.1));
      c+=(hash12(gl_FragCoord.xy+fract(uTime*7.3)*97.)-.5)*uGrain*(1.-abs(luma(c)-.5));
      o=vec4(clamp(c,0.,1.),1.); }`, { tA: null, tB: null, uExp: 1, uBloom: 0, uTone: 1, uCon: 1, uSat: 1, uVig: 0, uGrain: 0 });
  g.post = (src, dst, { exposure = 1, bloom = 0, threshold = 1, tone = 'aces', contrast = 1, saturation = 1, vignette = 0, grain = 0, time = 0 } = {}) => {
    let tex = down[0].texture;
    if (bloom > 0) {
      let s = src;
      for (let i = 0; i < 4; i++) { bd.u.tA.value = s.texture; bd.u.uPx.value.set(1 / s.width, 1 / s.height); bd.u.uFirst.value = i ? 0 : 1; bd.u.uThr.value = threshold; bd.render(down[i]); s = down[i]; }
      let a = down[3];
      for (let i = 2; i >= 0; i--) { bu.u.tA.value = a.texture; bu.u.tB.value = down[i].texture; bu.u.uPx.value.set(1 / a.width, 1 / a.height); bu.render(up[i]); a = up[i]; }
      tex = up[0].texture;
    }
    const u = gr.u; u.tA.value = src.texture; u.tB.value = tex; u.uExp.value = exposure; u.uBloom.value = bloom; u.uTone.value = tone === 'aces' ? 1 : 0;
    u.uCon.value = contrast; u.uSat.value = saturation; u.uVig.value = vignette; u.uGrain.value = grain; u.uTime.value = time; gr.render(dst);
  };
  // ---- present: to screen with 1/255 dither and fade-to-black
  const pr = g.pass(GL.hash + 'uniform sampler2D tA; uniform float uBlack; void main(){ vec3 c=texture(tA,vUv).rgb*(1.-uBlack); c+=(hash12(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.; o=vec4(c,1.); }', { tA: null, uBlack: 0 });
  g.present = (src, time = 0, black = 0) => { pr.u.tA.value = src.texture; pr.u.uTime.value = time; pr.u.uBlack.value = black; pr.render(null); };
  return g;
}
