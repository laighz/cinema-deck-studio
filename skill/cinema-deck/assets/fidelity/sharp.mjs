import { occurrence } from './runtime.mjs';

// Sharpness of the finished picture. The reference renderer has three places where a frame gets soft on the presenting
// laptop although every headless screenshot looks crisp; this module fixes them by exact string replacement.
//
// 1. The resolution ladder. When frames take longer than 21 ms the renderer drops to 84, 70 and 58 % of the pixels and
//    stretches the result with a bilinear filter, so every texture and all type turn soft in the middle of a talk. Here it
//    stops at 80 %, and the scene kit first gives up things nobody sees (cloud and shadow steps, detail octaves) through gfx.q.
// 2. The stretch itself. The last pass now resamples with a Catmull-Rom filter and a contrast-adaptive sharpener whenever
//    the frame is smaller than the canvas. At full resolution the pass is untouched, pixel for pixel.
// 3. The picture of the previous slide (kit.screen, kit.sheet, recap tiles) was kept at 640 x 360. It is now 1280 x 720
//    with mipmaps and anisotropic filtering, so a slide that comes back as an object in the next scene stays readable.
export const LADDER = [1, .92, .86, .8];

const PRESENT = `uniform sampler2D tA; uniform float uBlack;
vec3 sharpUp(vec2 uv){ vec2 S=vec2(textureSize(tA,0)), P=uv*S; float up=gl_FragCoord.x/max(uv.x,1e-5)/S.x;
  if(up<1.02) return texture(tA,uv).rgb;
  vec2 c=floor(P-.5)+.5, f=P-c; vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f);
  vec2 w12=w1+w2, a=(c-1.)/S, b=(c+w2/w12)/S, d=(c+2.)/S;
  vec3 m=texture(tA,vec2(b.x,a.y)).rgb*w12.x*w0.y+texture(tA,vec2(a.x,b.y)).rgb*w0.x*w12.y+texture(tA,b).rgb*w12.x*w12.y+texture(tA,vec2(d.x,b.y)).rgb*w3.x*w12.y+texture(tA,vec2(b.x,d.y)).rgb*w12.x*w3.y;
  m/=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;
  vec2 e=1./S; vec3 n=texture(tA,uv-vec2(0.,e.y)).rgb,s=texture(tA,uv+vec2(0.,e.y)).rgb,l=texture(tA,uv-vec2(e.x,0.)).rgb,r=texture(tA,uv+vec2(e.x,0.)).rgb;
  vec3 lo=min(m,min(min(n,s),min(l,r))), hi=max(m,max(max(n,s),max(l,r)));
  vec3 k=-sqrt(clamp(min(lo,1.-hi)/max(hi,1e-3),0.,1.))*mix(.08,.17,clamp((up-1.)*4.,0.,1.));
  return clamp((m+(n+s+l+r)*k)/(1.+4.*k),lo,hi); }
void main(){ vec3 c=sharpUp(vUv)*(1.-uBlack);`;

export function patchSharp(source) {
  let html = occurrence(source, 'J=[1,.84,.7,.58]', 'J=' + JSON.stringify(LADDER), 'resolution ladder');
  html = occurrence(html, 'uniform sampler2D tA; uniform float uBlack; void main(){ vec3 c=texture(tA,vUv).rgb*(1.-uBlack);',
    PRESENT.replace(/\n/g, '\\n'), 'present pass');
  html = occurrence(html, 'z=h.snapshots[D]=a.target({w:640,h:360,type:$e})',
    '(z=h.snapshots[D]=a.target({w:1280,h:720,type:$e,mips:!0}),z.texture.anisotropy=8)', 'slide snapshots');
  return html;
}
