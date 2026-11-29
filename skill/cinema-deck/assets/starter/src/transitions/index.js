// Transitions get the two rendered scenes as textures (A = from, B = to, both sRGB) and p = 0..1.
// Contract: { dur, create(ctx) -> { start?(), render({ A, B, p, out, a, b, sa, sb, time }) } }
import { GL } from '../engine/gfx.js';
import { clamp, E } from '../engine/ease.js';
import { fold, wash, daybreak, tear } from './material.js';

const simple = (dur, frag) => ({ dur, create({ gfx }) {
  const P = gfx.pass(GL.all + frag, { tA: null, tB: null, p: 0, uAsp: 1 });
  return { render({ A, B, p, out, time }) { if (p <= 0) return gfx.copy(A, out); if (p >= 1) return gfx.copy(B, out);
    P.u.tA.value = A.texture; P.u.tB.value = B.texture; P.u.p.value = p; P.u.uAsp.value = gfx.aspect; P.u.uTime.value = time; P.render(out); } };
} });

export const fade = simple(0.7, `uniform sampler2D tA,tB; uniform float p,uAsp; void main(){ o=mix(texture(tA,vUv),texture(tB,vUv),smoothstep(0.,1.,p)); }`);

// Split-flap board: tiles flip on a hinge, diagonal stagger, overshoot on landing.
export const flaps = simple(2.6, `uniform sampler2D tA,tB; uniform float p,uAsp;
void main(){ vec2 grid=vec2(max(4.,floor(uAsp*12./1.7778+.5)),12.); vec2 g=vUv*grid, id=min(floor(g),grid-1.), f=g-id; vec2 c=(id+.5)/grid;
  float start=.06+(c.x*1.1+(1.-c.y)*.9)/2.*.62+hash12(id+3.7)*.08; float t=clamp((p-start)/.22,0.,1.);
  float th=t<.75?pow(t/.75,1.6)*3.14159:3.14159-.25*sin((t-.75)/.25*3.14159)*(1.-(t-.75)/.25)*.6;
  bool top=f.y>.5; float d=abs(f.y-.5)*2., h=cos(th); vec3 col; float e=1.;
  vec2 uvA=(id+f)/grid;
  if(th<1.5708){ if(top&&d<h){ col=texture(tA,(id+vec2(f.x,.5+d/h*.5))/grid).rgb; e=.35+.65*h; } else if(top){ col=texture(tB,uvA).rgb; e=1.-.5*(1.-h); } else col=texture(tA,uvA).rgb; }
  else { float hb=-h; if(!top&&d<hb){ col=texture(tB,(id+vec2(f.x,.5-d/hb*.5))/grid).rgb; e=.55+.45*hb; } else if(!top){ col=texture(tA,uvA).rgb; e=1.-.45*(1.-hb)*step(t,.99); } else col=texture(tB,uvA).rgb; }
  vec2 px=min(f,1.-f)*uRes/grid; float gap=t>0.&&t<1.?1.:0.; float line=smoothstep(.1,1.1,min(px.x,px.y)-.25); float mid=smoothstep(.2,.9,abs(f.y-.5)*uRes.y/grid.y);
  col*=e*mix(1.,mix(.10,1.,line),gap)*mix(1.,mix(.55,1.,mid),gap); o=vec4(col,1.); }`);

// Everything collapses into one glowing, vibrating string; the next scene grows out of it.
export const line = simple(2.4, `uniform sampler2D tA,tB; uniform float p,uAsp;
float io(float t){ t=clamp(t,0.,1.); return t<.5?16.*t*t*t*t*t:1.-pow(-2.*t+2.,5.)*.5; }
float sA(float x,float q){ return mix(1.,.003,io((q-.02-.13*abs(x-.5)*2.)/.31)); }
float sB(float x,float q){ float d=1.-abs(x-.5)*2.; float k=clamp((q-.52-.13*d*d)/.32,0.,1.); k=k*k*k*(k*(k*6.-15.)+10.); return mix(.003,1.,k); }
float yl(float x,float q){ float a=smoothstep(.10,.40,q)*(1.-smoothstep(.52,.86,q)), t=q*15.; return .5+a*sin(3.14159*x)*(.06*sin(3.14159*x)*cos(t)+.034*sin(6.28318*x+.3)*cos(t*1.9+.6)); }
vec3 avg(sampler2D t,float x){ vec3 c=vec3(0.); for(int i=0;i<8;i++) c+=toLin(texture(t,vec2(x,(float(i)+.5)/8.)).rgb); return c/8.; }
vec3 col(sampler2D t,float x,float s,float q){ float yc=mix(.5,yl(x,q),smoothstep(1.,.4,s)); float y=(vUv.y-yc)/s+.5; float cov=clamp(min(y,1.-y)*s*uRes.y+.5,0.,1.); return cov*toLin(texture(t,vec2(x,clamp(y,0.,1.))).rgb)*(1.+1.6*pow(1.-s,6.)); }
void main(){ float x=vUv.x; vec3 acc=vec3(0.);
  if(p<.62) acc+=col(tA,x,sA(x,p),p)*(1.-smoothstep(.48,.60,p));
  if(p>.46) acc+=col(tB,x,sB(x,p),p)*smoothstep(.47,.60,p);
  float hold=smoothstep(.16,.44,p)*(1.-smoothstep(.62,.95,p)); vec3 lc=mix(avg(tA,x),avg(tB,x),smoothstep(.44,.6,p)); lc=lc/(max(lc.r,max(lc.g,lc.b))+.06)*pow(luma(lc)+.015,.42);
  float dy=abs(vUv.y-yl(x,p)), w=mix(.005,.0015,smoothstep(.2,.45,p)), core=1.-smoothstep(w*.55,w*.55+1.6/uRes.y,dy);
  acc+=hold*lc*(core*2.3+exp(-dy*80.)*.62+exp(-dy*15.)*.19)+hold*core*luma(lc)*.5; acc=mix(acc,1.-exp(-acc*1.25),hold); o=vec4(toSrgb(acc),1.); }`);

// A sheet is slammed onto the screen: approach (light squeezed out), impact at 28.5 %, shake, ripple, ink pressure front, dust ring.
export const slam = simple(1.9, `uniform sampler2D tA,tB; uniform float p,uAsp;
vec3 paper(vec2 q){ return vec3(.848,.838,.812)*(1.+.045*(fbm(q*vec2(70.,64.))-.5)+.03*(vnoise(q*430.)-.5)); }
void main(){ vec2 asp=vec2(uAsp,1.), C=vec2(.5,.46); float k=clamp(p/.285,0.,1.);
  if(p<.285){ vec2 d=vUv-C; float z=1.+.16*k*k+.62*k*k*k*k; vec3 c=toLin(texture(tA,C+d/z).rgb); c*=1.-.6*k*k*k*smoothstep(.25,.75,length(d*vec2(1.,.8)));
    float size=.93+.75*k*k*k; vec2 q=(vUv-.5)/size+.5; float e=min(min(q.x,1.-q.x)*uAsp,min(q.y,1.-q.y)); float face=smoothstep(-.004-.05*k,.004+.05*k,e)*smoothstep(.42,1.,k);
    c=mix(c,paper((vUv-C)*asp),face); o=vec4(toSrgb(c),1.); return; }
  float tau=(p-.285)*1.9, f=exp(-tau*6.5); vec2 uv=vUv+vec2(sin(tau*34.+.4)*.0085,cos(tau*43.)*.016)*f; vec2 q=(uv-C)*asp; float r=length(q);
  float x=r-(.06+1.75*(1.-exp(-tau*2.3))), env=exp(-x*x*38.)*exp(-tau*2.6); vec2 off=q/max(r,1e-4)*cos(x*34.)*env*.0085;
  vec3 b=toLin(texture(tB,clamp(uv-off/asp,0.,1.)).rgb); float front=2.9*(1.-exp(-tau*2.6))-.42, n=fbm(q*9.)*.5+vnoise(q*120.)*.22+vnoise(q*330.)*.28;
  float end=smoothstep(.86,.985,p), press=mix(smoothstep(n-.1,n+.34,(front-r)*2.1+.43),1.,end); vec3 c=mix(paper(q),b,press);
  float dr=.16+1.5*(1.-exp(-tau*2.4)), dx=(r-dr)/(.10+.34*tau), re=exp(-dx*dx*(dx>0.?3.2:1.1))*exp(-tau*2.7)*(1.-end);
  c=mix(c,vec3(.36,.335,.30),clamp(re*smoothstep(.3,.72,fbm(vec2(atan(q.y,q.x)*3.,r*5.-tau*3.5)))*.85,0.,.8)); c*=1.+.03*sin(x*34.)*env;
  o=vec4(toSrgb(c),1.); }`);

// Portals: one slide becomes a surface inside the other scene. The original uses them five times.
// portal-in:  the old slide A lands on a quad that the NEW scene names in  portal: { in(sb)  { return { c, a, shade }; } }
// portal-out: the new slide B grows out of a quad that the OLD scene names in portal: { out(sa) { return { c, a, shade }; } }
// c = 4 clip-space corners [x, y] in the order TL, TR, BR, BL (project 3D points with Vector3.project(camera)).
// a = opacity of the mapped slide (fade it out at the end of portal-in so the scene's own surface takes over), shade = brightness.
// The hook drives its own camera with s.enter / s.exit, so the transition only maps pixels. No hook: a centred card.
const FULL = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
export const lerpQuad = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
export const FULL_QUAD = FULL;
function clipToSlide(c, M) { // inverse of the projective map unit square (u, v up) -> quad c; null if degenerate
  const [x3, y3] = c[0], [x2, y2] = c[1], [x1, y1] = c[2], [x0, y0] = c[3];
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
  if (!(Math.abs(den) > 1e-12)) return null;
  const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
  M.set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1);
  if (!(Math.abs(M.determinant()) > 1e-14)) return null; M.invert();
  const e = M.elements, cx = (x0 + x1 + x2 + x3) / 4, cy = (y0 + y1 + y2 + y3) / 4; if (e[2] * cx + e[5] * cy + e[8] < 0) M.multiplyScalar(-1);
  return M;
}
const portal = dir => ({ dur: dir === 'in' ? 3.2 : 2.8, create({ gfx }) {
  const { THREE } = gfx, M = new THREE.Matrix3(), mip = gfx.target({ mips: true, type: THREE.UnsignedByteType });
  const P = gfx.pass(`uniform sampler2D tBase,tTop; uniform mat3 uH; uniform float uA,uShade,uOn;
    void main(){ vec3 c=texture(tBase,vUv).rgb; vec3 q=uH*vec3(vUv*2.-1.,1.); float ok=step(1e-6,q.z)*uOn; vec2 uv=q.xy/max(q.z,1e-6);
      vec2 fw=max(fwidth(uv),vec2(1e-5)); vec2 e=min(uv,1.-uv)/fw; float cov=clamp(min(e.x,e.y)+.5,0.,1.)*ok;
      vec3 t=textureGrad(tTop,clamp(uv,0.,1.),dFdx(uv),dFdy(uv)).rgb*uShade;           // mipmaps: no shimmer when the slide is small
      float d=max(max(-uv.x,uv.x-1.),max(-uv.y,uv.y-1.)); c*=1.-ok*uA*(1.-cov)*step(0.,d)*.3*exp(-d*24.);   // contact shadow
      o=vec4(mix(c,t,cov*uA),1.); }`, { tBase: null, tTop: null, uH: M, uA: 1, uShade: 1, uOn: 1 });
  const card = k => FULL.map(([x, y]) => [x * k, y * k]);
  return { render({ A, B, p, out, a, b, sa, sb }) {
    if (p <= 0) return gfx.copy(A, out); if (p >= 1) return gfx.copy(B, out);
    const inn = dir === 'in', inst = inn ? b.inst : a.inst, hook = inst && inst.portal && inst.portal[dir];
    let r = hook ? hook.call(inst, inn ? sb : sa) : null;
    if (!r) r = inn ? { c: lerpQuad(FULL, card(0.34), E.io3(clamp(p / 0.7))), a: 1 - E.io3(clamp((p - 0.62) / 0.33)) }
                    : { c: lerpQuad(card(0.34), FULL, E.io3(clamp((p - 0.12) / 0.88))), a: E.io3(clamp(p / 0.22)) };
    gfx.copy(inn ? A : B, mip);                                                            // the slide that becomes a surface
    P.u.uOn.value = clipToSlide(r.c, M) ? 1 : 0; P.u.tBase.value = (inn ? B : A).texture; P.u.tTop.value = mip.texture;
    P.u.uA.value = r.a ?? 1; P.u.uShade.value = r.shade ?? 1; P.render(out);
  } };
} });

export const transitions = { fade, flaps, line, slam, 'portal-in': portal('in'), 'portal-out': portal('out'), fold, wash, daybreak, tear };
