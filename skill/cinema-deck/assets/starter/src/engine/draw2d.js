// 2D layer in a 1920x1080 design space (y down, letterboxed): fonts, view, overlay,
// per-glyph text blocks, rects and the design-tool selection box.
import * as THREE from 'three';
import { clamp, E, hex, rnd } from './ease.js';

export const FONTS = {
  display: ['Unbounded', 300], displayBold: ['Unbounded', 800],
  text: ['Geist', 400], textMed: ['Geist', 500], textBold: ['Geist', 650],
  mono: ['Geist Mono', 400], monoMed: ['Geist Mono', 500],
  serif: ['Newsreader', 400], serifIt: ['Newsreader', 400, 'italic'],
  anton: ['Anton', 400], jb: ['JetBrains Mono', 700],
  arial: ['Arial, Arimo, "Liberation Sans", Helvetica', 400, 'normal', true],
};
export const font = (k, px) => { const [f, w, st = 'normal', raw] = FONTS[k] || FONTS.text; return `${st} ${w} ${px}px ${raw ? f : `"${f}", Arial, sans-serif`}`; };
const FILES = [['Unbounded', 'unbounded300.woff2', { weight: '300' }], ['Unbounded', 'unbounded800.woff2', { weight: '800' }],
  ['Geist', 'geist.woff2', { weight: '100 900' }], ['Geist Mono', 'geistmono400.woff2', { weight: '400' }], ['Geist Mono', 'geistmono500.woff2', { weight: '500' }],
  ['Newsreader', 'newsreader.woff2', { weight: '200 800' }], ['Newsreader', 'newsreader-italic.woff2', { weight: '200 800', style: 'italic' }],
  ['Anton', 'anton.woff2', {}], ['JetBrains Mono', 'jbmono700.woff2', { weight: '700' }]];
export async function loadFonts() {
  const src = window.__FONTS || {};
  await Promise.all(FILES.map(async ([fam, file, d]) => {
    try { const f = new FontFace(fam, `url(${src[file] || 'fonts/' + file})`, d); await f.load(); document.fonts.add(f); } catch (e) { console.warn('font', file, e.message); }
  }));
}

export function createView() {
  const cam = new THREE.OrthographicCamera(0, 1920, 0, 1080, -10, 10);
  const v = { x0: 0, y0: 0, x1: 1920, y1: 1080, w: 1920, h: 1080, scale: 1, cam,
    resize(W, H) { const s = Math.min(W / 1920, H / 1080); v.scale = s; v.w = W / s; v.h = H / s; v.x0 = (1920 - v.w) / 2; v.y0 = (1080 - v.h) / 2; v.x1 = v.x0 + v.w; v.y1 = v.y0 + v.h;
      Object.assign(cam, { left: v.x0, right: v.x1, top: v.y0, bottom: v.y1 }); cam.updateProjectionMatrix(); },
    fromClip(x, y) { return [v.x0 + (x * 0.5 + 0.5) * v.w, v.y0 + (0.5 - y * 0.5) * v.h]; },
  };
  return v;
}

export class Overlay {
  constructor(gfx, view) { this.gfx = gfx; this.view = view; this.scene = new THREE.Scene(); }
  add(...xs) { for (const x of xs) this.scene.add(x.mesh || x); return xs[0]; }
  render(target, { clear = false } = {}) { const r = this.gfx.r; r.setRenderTarget(target); if (clear) { r.setClearColor(0, 1); r.clear(); } r.render(this.scene, this.view.cam); }
}

const PREMUL = { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, glslVersion: THREE.GLSL3 };

// ---------- Rect: colored or textured quad. Draw order = renderOrder.
const RV = 'precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uR; out vec2 vUv; void main(){ vUv=position.xy+.5; gl_Position=projectionMatrix*vec4(uR.xy+vUv*uR.zw,0.,1.); }';
const RF = 'precision highp float; in vec2 vUv; out vec4 o; uniform vec3 uC; uniform float uA,uT; uniform sampler2D tA; void main(){ vec4 c=uT>.5?texture(tA,vUv):vec4(uC,1.); o=c*uA; }';
export class Rect {
  constructor({ x = 0, y = 0, w = 10, h = 10, color = '#ffffff', tex = null, order = 0 } = {}) {
    this.mat = new THREE.RawShaderMaterial({ ...PREMUL, vertexShader: RV, fragmentShader: RF, uniforms: { uR: { value: new THREE.Vector4(x, y, w, h) }, uC: { value: new THREE.Vector3(...hex(color)) }, uA: { value: 1 }, uT: { value: tex ? 1 : 0 }, tA: { value: tex } } });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order;
  }
  set(x, y, w, h) { this.mat.uniforms.uR.value.set(x, y, w, h); return this; }
  alpha(a) { this.mat.uniforms.uA.value = a; this.mesh.visible = a > 0.001; return this; }
  color(c) { this.mat.uniforms.uC.value.set(...hex(c)); return this; }
  texture(t) { this.mat.uniforms.tA.value = t; this.mat.uniforms.uT.value = t ? 1 : 0; return this; }
}

// ---------- SelectBox: blue design-tool selection with 8 handles; the deck "edits itself" with it.
export const SELECT = '#2b5cff';
const SV = 'precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uRect; uniform float uPad; out vec2 vP; void main(){ vec2 h=uRect.zw*.5+uPad; vP=position.xy*2.*h; gl_Position=projectionMatrix*vec4(uRect.xy+uRect.zw*.5+vP,0.,1.); }';
const SF = `precision highp float; in vec2 vP; out vec4 o; uniform vec4 uRect; uniform vec3 uC; uniform float uA,uS,uLine;
float box(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
void main(){ vec2 h=uRect.zw*.5; float d=abs(box(vP,h)); vec4 c=vec4(uC,1.)*smoothstep(uLine*.5+.8,uLine*.5-.2,d);
 float best=1e5; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ if(x==0&&y==0)continue; best=min(best,length(vP-vec2(x,y)*h)); }
 c=mix(c,vec4(uC,1.),smoothstep(uS+.8,uS-.2,best)); c=mix(c,vec4(1.),smoothstep(uS-uLine*1.1+.8,uS-uLine*1.1-.2,best)); o=c*uA; }`;
export class SelectBox {
  constructor({ color = SELECT, handle = 9, line = 2.4 } = {}) {
    this.base = handle;
    this.mat = new THREE.RawShaderMaterial({ ...PREMUL, vertexShader: SV, fragmentShader: SF, uniforms: { uRect: { value: new THREE.Vector4() }, uC: { value: new THREE.Vector3(...hex(color)) }, uA: { value: 0 }, uS: { value: handle }, uLine: { value: line }, uPad: { value: 40 } } });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 100;
  }
  set(x, y, w, h) { this.mat.uniforms.uRect.value.set(x, y, w, h); return this; }
  alpha(a) { this.mat.uniforms.uA.value = a; this.mesh.visible = a > 0.002; return this; }
  size(s) { this.mat.uniforms.uS.value = this.base * s; return this; }
  around(t, pad = 18) { const b = t.box; return this.set(t.x + b.x - pad, t.y + b.y - pad * 0.6, b.w + pad * 2, b.h + pad * 1.2); }
}

// ---------- TextBlock: glyphs as instanced quads from a canvas atlas -> every glyph can move.
const TV = `precision highp float; in vec2 position; in vec4 iRect,iUv,iT,iF,iC,iX; uniform mat4 projectionMatrix,modelViewMatrix;
out vec2 vUv; out vec4 vC,vF,vX; out vec2 vP; flat out vec4 vCell;
void main(){ vec2 c=iRect.xy+iRect.zw*.5; vec2 q=position*iRect.zw*iX.xy*iT.z; q.x-=q.y*iF.w; float s=sin(iT.w),k=cos(iT.w); q=vec2(q.x*k-q.y*s,q.x*s+q.y*k);
 vec2 p=c+q+iT.xy; vP=p; vUv=iUv.xy+(position+.5)*iUv.zw; vCell=vec4(iUv.xy,iUv.xy+iUv.zw); vC=iC; vF=iF; vX=iX; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.); }`;
const TF = `precision highp float; in vec2 vUv; in vec4 vC,vF,vX; in vec2 vP; flat in vec4 vCell; out vec4 o; uniform sampler2D tA; uniform vec2 uPx; uniform float uAlpha,uPpu;
float s(vec2 u){ return any(lessThan(u,vCell.xy))||any(greaterThan(u,vCell.zw))?0.:texture(tA,u).a; }
void main(){ if(vF.z>.5&&(vP.y<vX.z||vP.y>vX.w)) discard; float b=vF.y*uPpu, a=0.;
 if(b<.4) a=s(vUv); else { float w=0.; for(int i=0;i<16;i++){ float f=(float(i)+.5)/16.; float t=float(i)*2.399963; float g=exp(-2.2*f); a+=g*s(vUv+vec2(cos(t),sin(t))*sqrt(f)*b*uPx); w+=g; } a/=w; }
 a*=vF.x*uAlpha; o=vec4(vC.rgb*a,a); }`;
const measure = document.createElement('canvas').getContext('2d');
const QUAD = new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5]);

export function createType(getPpu) {
  const blocks = new Set();
  class TextBlock {
    constructor(text, o = {}) {
      this.o = { x: 0, y: 0, size: 48, font: 'text', color: '#ffffff', align: 'left', valign: 'top', leading: 1.12, tracking: 0, maxWidth: 0, ...o };
      this.x = this.o.x; this.y = this.o.y; this.alpha = 1; this._ppu = 0; this.cap = 0;
      this.canvas = document.createElement('canvas');
      this.tex = new THREE.CanvasTexture(this.canvas); Object.assign(this.tex, { generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, flipY: false, premultiplyAlpha: false });
      this.mat = new THREE.RawShaderMaterial({ ...PREMUL, vertexShader: TV, fragmentShader: TF, uniforms: { tA: { value: this.tex }, uPx: { value: new THREE.Vector2() }, uAlpha: { value: 1 }, uPpu: { value: 1 } } });
      this.mesh = new THREE.Mesh(new THREE.InstancedBufferGeometry(), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10;
      this.mesh.onBeforeRender = () => { this.mat.uniforms.uAlpha.value = this.alpha; };
      blocks.add(this); this.set(text);
    }
    set(text) { if (text === this.text) return this; this.text = text; this._layout(); this._ppu = 0; this._raster(); this.animate(this._fn); return this; }
    style(s) { Object.assign(this.o, s); if ('x' in s) this.x = s.x; if ('y' in s) this.y = s.y; const t = this.text; this.text = null; return this.set(t); }
    _layout() {
      const s = this.o, chars = [...String(this.text)];
      measure.font = font(s.font, s.size);
      const width = str => measure.measureText(str).width + Math.max(0, [...str].length - 1) * s.tracking * s.size;
      let lines = String(this.text).split('\n');
      if (s.maxWidth) lines = lines.flatMap(l => { const out = []; let cur = ''; for (const w of l.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && width(t) > s.maxWidth) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return out; });
      const lh = s.size * s.leading; this.height = lh * lines.length;
      const y0 = s.valign === 'middle' ? -this.height / 2 : s.valign === 'bottom' ? -this.height : s.valign === 'base' ? -lh * 0.5 - s.size * 0.35 : 0;
      this.glyphs = []; this.lines = []; this.width = 0; let n = 0, word = -1;
      lines.forEach((line, li) => {
        const lw = width(line); this.width = Math.max(this.width, lw);
        const lx = s.align === 'center' ? -lw / 2 : s.align === 'right' ? -lw : 0, top = y0 + li * lh, base = top + lh * 0.5 + s.size * 0.35;
        this.lines.push({ x: lx, y: top, w: lw, h: lh });
        let inWord = false, pre = '';
        for (const ch of line) {
          const x = lx + width(pre + ch) - measure.measureText(ch).width; pre += ch;
          if (ch === ' ') { inWord = false; continue; }
          if (!inWord) { word++; inWord = true; }
          const w = measure.measureText(ch).width;
          this.glyphs.push({ ch, n: n++, word, line: li, x, y: base, w, size: s.size, top, bot: top + lh, cx: x + w / 2, cy: top + lh / 2, color: hex(s.color) });
        }
      });
      this.n = n; this.words = word + 1;
      this.box = { x: s.align === 'center' ? -this.width / 2 : s.align === 'right' ? -this.width : 0, y: y0, w: this.width, h: this.height };
      if (n > this.cap || !this.buf) {
        this.cap = Math.max(24, n); const geo = new THREE.InstancedBufferGeometry();
        geo.setIndex([0, 1, 2, 0, 2, 3]); geo.setAttribute('position', new THREE.BufferAttribute(QUAD, 2)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
        this.buf = new THREE.InstancedInterleavedBuffer(new Float32Array(this.cap * 24), 24, 1); this.buf.setUsage(THREE.DynamicDrawUsage);
        ['iRect', 'iUv', 'iT', 'iF', 'iC', 'iX'].forEach((k, i) => geo.setAttribute(k, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4)));
        this.mesh.geometry.dispose(); this.mesh.geometry = geo;
      }
      this.mesh.geometry.instanceCount = n;
    }
    _raster() {
      const ppu = Math.min(getPpu(), 6); if (Math.abs(ppu - this._ppu) < 0.001) return; this._ppu = ppu;
      const pad = gl => gl.size * 0.3 + 3; let x = 1, y = 1, rowH = 0; const cells = [];
      const area = this.glyphs.reduce((a, gl) => a + (gl.w + 2 * pad(gl)) * (gl.size * 1.3 + 2 * pad(gl)), 0) * ppu * ppu;
      const W = Math.min(8192, Math.max(64, Math.ceil(Math.sqrt(area) * 1.15 + 64)));
      for (const gl of this.glyphs) { const w = Math.ceil((gl.w + 2 * pad(gl)) * ppu), h = Math.ceil((gl.size * 1.3 + 2 * pad(gl)) * ppu); if (x + w + 1 > W) { x = 1; y += rowH + 1; rowH = 0; } cells.push([x, y, w, h]); x += w + 1; rowH = Math.max(rowH, h); }
      const H = Math.max(4, y + rowH + 1);
      if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; this.tex.dispose(); }
      const c = this.canvas.getContext('2d'); c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
      this.glyphs.forEach((gl, i) => { const [cx, cy, cw, ch] = cells[i], p = pad(gl); c.font = font(this.o.font, gl.size * ppu); c.fillText(gl.ch, cx + p * ppu, cy + (p + gl.size * 0.95) * ppu);
        gl.rect = [gl.x - p, gl.y - p - gl.size * 0.95, cw / ppu, ch / ppu]; gl.uv = [cx / W, cy / H, cw / W, ch / H]; });
      this.tex.needsUpdate = true; this.mat.uniforms.uPx.value.set(1 / W, 1 / H); this.mat.uniforms.uPpu.value = ppu;
    }
    // fn(glyph, r, block) may set r.dx dy rot scale sx sy skew alpha blur clip r g b
    animate(fn) {
      this._raster(); this._fn = fn; const a = this.buf.array, r = {};
      this.glyphs.forEach((gl, i) => {
        Object.assign(r, { dx: 0, dy: 0, rot: 0, blur: 0, clip: 0, skew: 0, scale: 1, sx: 1, sy: 1, alpha: 1, r: gl.color[0], g: gl.color[1], b: gl.color[2] });
        if (fn) fn(gl, r, this);
        const o = i * 24; a.set(gl.rect, o); a.set(gl.uv, o + 4);
        a.set([r.dx, r.dy, r.scale, r.rot, r.alpha, r.blur, r.clip, r.skew, r.r, r.g, r.b, 1, r.sx, r.sy, gl.top, gl.bot], o + 8);
      });
      this.buf.needsUpdate = true; this.mesh.position.set(this.x, this.y, 0); this.mesh.visible = this.alpha > 0.001 && this.n > 0; return this;
    }
    // p: 0..1 in, q: 0..1 out. styles: rise blur type fade scatter drop. by: glyph|word|line
    show(p, { style = 'rise', q = 0, stagger = 0.5, by = 'glyph', seed = 1 } = {}) {
      if (p <= 0 || q >= 1) { this.mesh.visible = false; return this; }
      const N = by === 'word' ? this.words : by === 'line' ? this.lines.length : this.n, R = rnd(seed); const jit = this.glyphs.map(() => R());
      return this.animate((gl, r) => {
        const idx = by === 'word' ? gl.word : by === 'line' ? gl.line : gl.n, off = N > 1 ? (idx / (N - 1)) * stagger : 0;
        const v = clamp((p - off) / (1 - stagger)), m = clamp((q - off) / (1 - stagger)), g = E.out4(v), b = E.in3(m);
        if (style === 'rise') { r.dy = (1 - g) * gl.size * 1.15 - b * gl.size * 1.15; r.clip = 1; r.alpha = v > 0 ? 1 : 0; }
        else if (style === 'blur') { r.alpha = E.out2(v) * (1 - b); r.blur = (1 - g + b) * gl.size * 0.28; r.scale = 1 + (1 - g) * 0.06; }
        else if (style === 'type') r.alpha = v > 0 && m < 1 ? 1 : 0;
        else if (style === 'fade') r.alpha = E.out2(v) * (1 - b);
        else if (style === 'scatter') { const an = jit[gl.n] * 6.283, d = (1 - g) * 500 + b * 600; r.dx = Math.cos(an) * d; r.dy = Math.sin(an) * d; r.rot = (1 - g + b) * (jit[gl.n] - 0.5) * 5; r.alpha = E.out2(clamp(v * 2)) * (1 - b); }
        else if (style === 'drop') { const y = E.outBack(v, 1.9); r.dy = (1 - y) * -gl.size * 0.9 + b * gl.size; r.rot = (1 - y) * (jit[gl.n] - 0.5) * 0.8; r.alpha = E.out2(clamp(v * 2)) * (1 - b); }
      });
    }
    dispose() { blocks.delete(this); this.tex.dispose(); this.mat.dispose(); this.mesh.geometry.dispose(); }
  }
  return { block: (t, o) => new TextBlock(t, o), refresh() { for (const b of blocks) { b._ppu = 0; b.animate(b._fn); } } };
}
