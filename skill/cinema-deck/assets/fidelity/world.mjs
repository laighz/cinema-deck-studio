// kit.world: the engine behind every traced scene (references/worlds.md). A scene brings a distance function and a
// function that colours one ray; the engine brings camera, noise, marching helpers, accumulation over frames, depth of
// field, light shafts, grade and captions. Serialized into the deck with toString(): no imports.
export function cinemaWorld(ctx, { stack, SCAN, scanUniforms } = {}) {
  const { THREE, gfx } = ctx, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), once = (k, f) => (gfx.cinemaWorld ||= {})[k] ||= f();
  const clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  // 32^3 random bytes: the only texture a world needs
  const volume = () => once('volume', () => { const n = 32, b = new Uint8Array(n * n * n * 4); let s = 9137; for (let i = 0; i < b.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; b[i] = s >>> 24; }
    const t = new THREE.Data3DTexture(b, n, n, n); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; });
  const LIB = `
  uniform highp sampler3D tN; uniform vec3 uRo,uX,uY,uZ,uSun; uniform float uT,uFr; uniform vec2 uJit; uniform vec4 uP;
  #define sat(x) clamp(x,0.,1.)
  vec4 nz(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(tN,(i+f+.5)/32.,0.); }                    // four smooth noises, 0..1
  float fbm(vec3 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*nz(p).x; p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
  float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
  vec2 h2(vec2 p){ vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
  float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
  float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
  float smax(float a,float b,float k){ return -smin(-a,-b,k); }
  mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
  float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
  float box2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
  float rod(vec3 p,vec3 a,vec3 b,float r){ vec3 u=p-a,v=b-a; return length(u-v*sat(dot(u,v)/dot(v,v)))-r; }
  float disc(vec3 p,float r,float h){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
  vec3 toLin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
  float fresnel(float c,float f0){ return f0+(1.-f0)*pow(1.-sat(c),5.); }
  // light scattered towards the eye along a ray of length t by a lamp at L: exact, no steps
  float halo(vec3 ro,vec3 rd,vec3 L,float t){ vec3 q=ro-L; float b=dot(q,rd),D=sqrt(max(dot(q,q)-b*b,1e-4)); return (atan((t+b)/D)-atan(b/D))/D; }
  // One surface under a sun, 1 = a white wall that faces it: the matt part and a highlight as wide as the surface is rough (GGX). Multiply with sun colour and shadow.
  vec3 shine(vec3 col,float rough,float metal,vec3 n,vec3 v,vec3 l){ float nl=dot(n,l); if(nl<=0.) return vec3(0.); vec3 h=normalize(v+l),F0=mix(vec3(.04),col,metal); float nv=max(dot(n,v),.02),nh=max(dot(n,h),0.),a=max(rough*rough,.006),a2=a*a,d=(nh*a2-nh)*nh+1.;
    vec3 F=F0+(1.-F0)*pow(1.-sat(dot(v,h)),5.); return (col*(1.-metal)*(1.-F)+F*min(a2/(d*d)*.5/mix(2.*nl*nv,nl+nv,a),36.))*nl; }
  // The share of its surroundings that the same surface mirrors: c+=gloss(col,rough,metal,n,v)*yourSky(reflect(rd,n))*ao. Without it steel is grey clay.
  vec3 gloss(vec3 col,float rough,float metal,vec3 n,vec3 v){ vec4 r=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a=min(r.x*r.x,exp2(-9.28*max(dot(n,v),0.)))*r.x+r.y; return mix(vec3(.04),col,metal)*(r.z-1.04*a)+r.w+1.04*a; }
  float map(vec3 p,float px,bool fine);`;
  // Scanned surfaces on computed shapes (skins: ['timber', ...], pictures from models.mjs get-surface). Things people built are not noise: a board, a road, a painted
  // beam has grain, joints and stains that only a scan has. q, n, rd: point, normal and ray in the coordinates of the thing, x along the grain; foot: width of a
  // pixel there (px*t); size: metres per tile; relief: how deep the grain is. col is the true colour of the scan, h its height (-.5 to .5).
  const SKIN = n => SCAN.replace(/\bnoise\(/g, 'skinNoise(').replace('uniform highp sampler2DArray', 'float skinNoise(vec2 p){ return nz(vec3(p,.5)).x; }\n uniform highp sampler2DArray').replace('LAYERS', String(n)) + `
  struct Skin { vec3 col; vec3 n; float h; };
  Skin skin(int L,vec3 q,vec3 n,vec3 rd,float foot,float size,float relief){ vec3 w=pow(abs(n),vec3(8.)); w/=w.x+w.y+w.z; float k=dot(rd,n); vec3 a=rd-n*k, u=normalize(a+(1.-step(1e-6,dot(a,a)))*vec3(.31,.57,.76)), la=u*foot/max(abs(k),.06), sh=cross(n,u)*foot; Skin s=Skin(vec3(0.),vec3(0.),0.); vec3 g=vec3(0.);
    if(w.x>.02){ Scan c=scan(L,q.zy,la.zy,sh.zy,size); s.col+=w.x*c.c; s.h+=w.x*c.h; g+=w.x*vec3(0.,c.g.y,c.g.x); }
    if(w.y>.02){ Scan c=scan(L,q.xz,la.xz,sh.xz,size); s.col+=w.y*c.c; s.h+=w.y*c.h; g+=w.y*vec3(c.g.x,0.,c.g.y); }
    if(w.z>.02){ Scan c=scan(L,q.xy,la.xy,sh.xy,size); s.col+=w.z*c.c; s.h+=w.z*c.h; g+=w.z*vec3(c.g.x,c.g.y,0.); }
    s.col*=sMean[L]; s.n=normalize(n+g*relief); return s; }`;
  const MARCH = `
  bool spent=false;   // true after a march that ran out of steps in the open air: no hit, whatever t says
  float march(vec3 ro,vec3 rd,float t,float far,float px,int n,float k){ spent=true; for(int i=0;i<n;i++){ float d=map(ro+rd*t,px*t,true); if(d<px*t*.8||t>far){ spent=false; break; } t+=d*k; } return t; }
  vec3 normal(vec3 p,float e){ vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 k=2.*vec3(ivec3((i+3)>>1,i>>1,i)&1)-1.; n+=k*map(p+k*e,e,true); } return normalize(n); }   // a loop, so that map is inlined once and long worlds still compile
  float edge(vec3 p,vec3 n,float s){ return sat(1.+map(p-n*s,.02*s,false)/s); }   // 0 on a face, up to 1 within s metres of an outer edge: where paint chips, wood is worn round and steel shines
  float occlusion(vec3 p,vec3 n,float s){ float a=0.; for(int k=1;k<=4;k++){ float h=s*float(k*k)*.25; a+=sat(map(p+n*h,.02*s,false)/h*1.25); } a*=.25; return a*(.15+.85*a); }
  float shadow(vec3 p,vec3 l,float a,float b,float hard,float j){ float s=1.,t=a*(1.+j); for(int i=0;i<26;i++){ float h=map(p+l*t,.01*t,false); s=min(s,hard*h/t); if(s<.005||t>b) break; t+=clamp(h,a*.6+t*.04,b*.12); } s=sat(s); return s*s*(3.-2.*s); }`;

  function world(S, { glsl, uniforms = {}, waves: sea, skins = [], quality = .5, warm = 14, dof = false, sharp = 1.6, post: ownPost = {} }) {
    const GRADE = { tone: 'aces', exposure: 1, bloom: .4, threshold: 1, radius: .9, contrast: 1.08, saturation: 1.08, vignette: .26, grain: .024, halation: .4, ...ownPost };
    const lit = src => src.replace(/\bSEEN\(\s*(#[0-9a-f]{6})\s*\)/gi, (_, h) => S.seen.glsl(h, GRADE));   // SEEN(#73430e): the light that shows as this colour
    const asked = +new URLSearchParams(location.search).get('trace'); if (asked) quality = Math.min(asked, 1);   // deck.html?trace=.25: see what a slow computer will see
    const cam = { uRo: { value: V() }, uX: { value: V() }, uY: { value: V() }, uZ: { value: V() } };
    const U = { tN: { value: volume() }, uSun: { value: V(0, 1, 0) }, uT: { value: 0 }, uFr: { value: 0 }, uJit: { value: new THREE.Vector2() }, uP: { value: new THREE.Vector4() }, ...cam };   // uP: progress of the first four beats
    if (sea) Object.assign(U, sea.uniforms);
    if (skins.length) { if (!stack) throw new Error('kit.world: skins need the library of the kit.'); const T = stack(skins); ctx.cinema.pending.push(T.ready); Object.assign(U, scanUniforms(T)); }
    for (const k in uniforms) U[k] = uniforms[k] && typeof uniforms[k] === 'object' && 'value' in uniforms[k] ? uniforms[k] : { value: uniforms[k] };
    const trace = gfx.pass(LIB + (sea ? sea.glsl + CAPS(sea.dir) : '') + (skins.length ? SKIN(skins.length) : '') + lit(glsl.map || 'float map(vec3 p,float px,bool fine){ return 1e3; }') + MARCH + lit(glsl.world) + `
    void main(){ vec2 uv=(gl_FragCoord.xy+uJit)/uRes*2.-1.; vec3 rd=normalize(uZ+uX*uv.x+uY*uv.y); vec4 c=world(uRo,rd,length(uY)*2./uRes.y*.8,fract(ign(gl_FragCoord.xy)+uFr*.618034)); uvec4 b=floatBitsToUint(c)&0x7f800000u; if(b.x==0x7f800000u||b.y==0x7f800000u||b.z==0x7f800000u||b.w==0x7f800000u) c=vec4(0.,0.,0.,1e3); o=vec4(clamp(c.rgb,0.,80.),c.a); }`, U);
    if (!ctx.headless) (gfx.fresh ||= []).push(trace);   // the engine compiles it in the background before the scene is shown
    const prev = { pRo: { value: V() }, pX: { value: V() }, pY: { value: V() }, pZ: { value: V() } };
    // From few rays to a full picture. uUp: how many pixels of the picture one ray has to feed, per axis (2 on a fast card, 4 when rays are saved). The more there are,
    // the narrower a ray counts and the more the earlier frames have to bring. Every weight falls off smoothly around the pixel: a yes or no per ray would show as blocks.
    const gather = gfx.pass(`uniform sampler2D tC,tH; uniform vec2 uJit,uLow; uniform vec3 uRo,uX,uY,uZ,pRo,pX,pY,pZ; uniform float uFresh;
      vec3 f(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 g(vec3 c){ return c/max(1e-3,1.-max(c.r,max(c.g,c.b))); }
      // the last picture, read with a filter that keeps edges (Catmull-Rom); with a plain one a moving camera makes the picture softer with every frame
      vec3 before(vec2 u){ vec2 p=u*uRes, c=floor(p-.5)+.5, x=p-c, x2=x*x, x3=x2*x, a=-.5*x3+x2-.5*x, b=1.5*x3-2.5*x2+1., d=-1.5*x3+2.*x2+.5*x, e=.5*x3-.5*x2, m=b+d, q=(c+d/m)/uRes, l=(c-1.)/uRes, h=(c+2.)/uRes; float w=m.x*a.y+a.x*m.y+m.x*m.y+e.x*m.y+m.x*e.y;
        return (f(texture(tH,vec2(q.x,l.y)).rgb)*m.x*a.y+f(texture(tH,vec2(l.x,q.y)).rgb)*a.x*m.y+f(texture(tH,q).rgb)*m.x*m.y+f(texture(tH,vec2(h.x,q.y)).rgb)*e.x*m.y+f(texture(tH,vec2(q.x,h.y)).rgb)*m.x*e.y)/w; }
      void main(){ float up=max(uRes.y/uLow.y,1.), K=1.1*up; vec2 l=vUv*uLow-uJit-.5; ivec2 ip=ivec2(floor(l+.5)), mx=ivec2(uLow)-1; vec3 a=vec3(0.),wide=a,m1=a,m2=a; float w=1e-6,ww=0.,wm=0.,wd=0.,far=0.,best=0.,t=1e9;
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 q=clamp(ip+ivec2(x,y),ivec2(0),mx); vec4 s=texelFetch(tC,q,0); vec3 c=f(s.rgb); vec2 e=vec2(ip+ivec2(x,y))-l; float r=dot(e,e),k=exp(-r*K)+1e-7,v=exp(-r*2.2),n=exp(-r*1.3); a+=c*k; w+=k; wide+=c*v; ww+=v; m1+=c*n; m2+=c*c*n; wm+=n; best=max(best,exp(-r*K*2.)); if(s.a<0.){ wd+=n; far-=s.a*n; } if(abs(x)+abs(y)<2) t=min(t,abs(s.a)); }
        a/=w; wide/=ww; m1/=wm; m2/=wm; float dice=wd/wm, keep=mix(1.6,1.1,dice);
        // a negative distance says: this ray throws dice (a rough mirror, light scattered in water). One throw per frame is no detail, so it is averaged over more neighbours of its own kind and over more frames
        if(dice>.004){ far/=wd; vec3 b=vec3(0.),d1=b,d2=b; float v=0.; for(int y=-1;y<=1;y++)for(int x=-4;x<=4;x++){ vec4 s=texelFetch(tC,clamp(ip+ivec2(x,y),ivec2(0),mx),0); if(s.a>=0.||abs(s.a+far)>.3*far) continue; vec3 c=f(s.rgb); vec2 e=vec2(ip+ivec2(x,y))-l; float k=exp(-e.x*e.x*.16-e.y*e.y*1.5); d1+=c*k; d2+=c*c*k; v+=k; } /* wide and low, as waves are seen from the side */
          if(v>.01){ d1/=v; d2/=v; a=mix(a,d1,dice); wide=mix(wide,d1,dice); m1=mix(m1,d1,dice); m2=mix(m2,d2,dice); best*=1.-.65*dice; } }
        vec3 sg=sqrt(max(m2-m1*m1,0.)); vec2 n=vUv*2.-1.; vec3 P=uRo+normalize(uZ+uX*n.x+uY*n.y)*t-pRo; float z=dot(P,pZ); vec2 u=vec2(dot(P,pX)/dot(pX,pX),dot(P,pY)/dot(pY,pY))/max(z,1e-4)*.5+.5;
        if(uFresh>.5||z<=0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))){ o=vec4(g(wide),t); return; }
        vec3 h=clamp(before(u),m1-sg*keep,m1+sg*keep); o=vec4(g(max(mix(h,a,mix(.06/up,.17,best)),0.)),t); }`, { tC: null, tH: null, uLow: new THREE.Vector2(), uFresh: 1, uJit: U.uJit, ...cam, ...prev });
    // library objects (grass, stones, a table) that stand in the scene: drawn as meshes, then put in front of or behind what was traced, by distance
    const join3 = gfx.pass(`uniform sampler2D tA,tB,tD; uniform vec2 uNF; uniform vec3 uX,uY,uZ; float z(vec2 u){ float d=texture(tD,u).r; return d>=1.?1e6:uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
      void main(){ vec4 c=texture(tA,vUv), b=texture(tB,vUv); if(b.a<.004){ o=c; return; } vec2 e=1./uRes, n=vUv*2.-1.; float d=z(vUv); if(b.a<.996){ for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) d=min(d,z(vUv+vec2(x,y)*e)); if(d>9e5) d=0.; } d*=length(uZ+uX*n.x+uY*n.y);
        float k=d<c.a+.004*d?1.:0.; o=vec4(mix(c.rgb,b.rgb+c.rgb*(1.-b.a),k),mix(c.a,min(c.a,d),k*step(.5,b.a))); }`, { tA: null, tB: null, tD: null, uNF: new THREE.Vector2(), uX: cam.uX, uY: cam.uY, uZ: cam.uZ }), mixed = gfx.target({ filter: THREE.LinearFilter });
    // depth of field from the traced distance; near things may blur over their edges, far things may not
    const lens = dof ? gfx.pass(`uniform sampler2D tA; uniform float uFocus,uAp,uMax; float coc(float t){ return clamp((1./uFocus-1./max(t,.01))*uAp,-uMax,uMax); }
      void main(){ vec4 c=texture(tA,vUv); float me=coc(c.a),r0=abs(me),near=0.; vec2 asp=vec2(uRes.y/uRes.x,1.); float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
        for(int i=0;i<10;i++){ float q=float(i)*.628+a; vec2 u=vUv+vec2(cos(q),sin(q))*asp*uMax*(i%2==0?1.:.5); near=max(near,-coc(texture(tA,u).a)); } float R=max(r0,near); if(R<.0006){ o=c; return; }
        vec3 s=c.rgb; float w=1.; for(int i=0;i<44;i++){ float r=sqrt((float(i)+.5)/44.)*R, q=float(i)*2.399963+a; vec4 k=texture(tA,vUv+vec2(cos(q),sin(q))*asp*r); float cc=coc(k.a), rr=cc>me?min(abs(cc),r0*1.5):abs(cc); float m=smoothstep(r-R*.12,r,rr); s+=mix(s/w,k.rgb,m); w+=1.; } o=vec4(s/w,c.a); }`, { tA: null, uFocus: 5, uAp: .02, uMax: .02 }) : null;
    const shaft = gfx.pass(`uniform sampler2D tA; uniform vec2 uS; void main(){ vec3 c=vec3(0.); float w=0.; vec2 d=(uS-vUv)*.85; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      for(int i=0;i<26;i++){ float f=(float(i)+j)/26.,k=exp(-f*1.6); vec2 u=vUv+d*f; vec3 s=min(texture(tA,u).rgb,vec3(8.)); s*=smoothstep(.7,2.2,max(s.r,s.g)); c+=s*k*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5); w+=k; } o=vec4(c/w,1.); }`, { tA: null, uS: new THREE.Vector2() });
    // the picture is traced at half size and gathered over time, so its edges are a little soft. Each pixel moves away from the mean of its four
    // neighbours, and may leave their range only by a tenth of it: edges get steeper, grain does not grow, blur from the lens stays blur
    const join = gfx.pass(`uniform sampler2D tA,tR; uniform float uK,uSharp; uniform vec2 uPx; vec3 f(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 g(vec3 c){ return c/max(1e-3,1.-max(c.r,max(c.g,c.b))); }
      vec3 crisp(){ vec2 e=1./uRes; vec3 c=f(texture(tA,vUv).rgb),n=f(texture(tA,vUv+vec2(0.,e.y)).rgb),s=f(texture(tA,vUv-vec2(0.,e.y)).rgb),l=f(texture(tA,vUv-vec2(e.x,0.)).rgb),r=f(texture(tA,vUv+vec2(e.x,0.)).rgb);
        vec3 lo=min(c,min(min(n,s),min(l,r))),hi=max(c,max(max(n,s),max(l,r))),m=(hi-lo)*.1; return g(clamp(c+(c-(n+s+l+r)*.25)*uSharp,max(lo-m,0.),min(hi+m,.999))); }
      void main(){ vec3 r=vec3(0.); if(uK>0.){ float w=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ float g=exp(-float(x*x+y*y)*.35); r+=texture(tR,vUv+vec2(x,y)*uPx).rgb*g; w+=g; } r/=w; } o=vec4(crisp()+r*uK,1.); }`, { tA: null, tR: null, uK: 0, uSharp: sharp, uPx: new THREE.Vector2() });
    const low = gfx.target({ scale: quality, filter: THREE.NearestFilter }), hist = [gfx.target({}), gfx.target({})], ray = gfx.target({ scale: .25 }), out = gfx.target({}), soft = dof ? gfx.target({}) : null;
    let cur = 0, fresh = true, frame = 0, last = -9; const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
    const step = () => { frame++; U.uFr.value = frame % 64; U.uJit.value.set(halton(frame % 32 + 1, 2) - .5, halton(frame % 32 + 1, 3) - .5); trace.render(low);
      gather.u.tC.value = low.texture; gather.u.tH.value = hist[cur].texture; gather.u.uLow.value.set(low.width, low.height); gather.u.uFresh.value = fresh ? 1 : 0; cur ^= 1; gather.render(hist[cur]); fresh = false;
      for (const [a, b] of [['pRo', 'uRo'], ['pX', 'uX'], ['pY', 'uY'], ['pZ', 'uZ']]) prev[a].value.copy(cam[b].value); };
    // keeping pace on a slower computer: a frame that takes too long first costs rays, not sharpness of type and objects. Half a second over the limit takes one
    // step down, two and a half smooth seconds one step up again. A step up that did not hold is not tried a second time in this scene, so nothing swings.
    // The first two steps buy 60 frames a second and hardly show. The last two are soft, so they are only taken under 36 frames a second.
    // A single long frame is a hitch and counts little: at the start of a scene there are some, and they used to leave the whole scene soft. Several in a row do
    // count, or a computer at three frames a second would never get fewer rays. While the next scenes are being prepared it takes four seconds of them.
    const LEAN = [1, .86, .74, .64, .5], SOFT = 3; let lean = 0, seen = 0, pace = 15, held = 0, stall = 0, best = 0, raised = -1e9;
    const thin = n => { lean = n; pace = 15; held = 0; low._scale = quality * LEAN[lean]; if (!low._parked) low.setSize(Math.max(1, Math.round(gfx.W * low._scale)), Math.max(1, Math.round(gfx.H * low._scale))); };
    const keepPace = () => { const now = performance.now(), raw = now - seen, d = Math.min(raw, 60); seen = now; if (ctx.headless || gfx.still || document.hidden || asked) return; if (raw <= 200) stall = 0; else if ((stall += raw) < (gfx.busy ? 4000 : 800)) return;
      pace += (d - pace) * .12; held += raw; if (!gfx.busy) gfx.trace = low._scale;
      const end = pace > 28 ? LEAN.length - 1 : SOFT - 1; if (lean < end) gfx.spare = now + 900;   // there are still rays to save before the frame has to lose pixels
      if (pace > 19.5 && held > 500 && lean < end) { if (now - raised < 5000) best = lean + 1; thin(pace > 45 ? Math.max(lean + 1, SOFT - 1) : lean + 1); } else if (pace < 17.4 && held > 2500 && lean > best) { raised = now; thin(lean - 1); } };
    const pos = V(), look = V(), a = V(), b = V();
    const W = {
      u: U, lens: { focus: 5, aperture: 0, max: .02 },
      sun(az, el) { if (az === undefined) { U.uSun.value.copy(S.shared.sunDir.value); return W; } az *= Math.PI / 180; el *= Math.PI / 180; U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); return W; },   // azimuth 0 = straight ahead (-z), the other way round than the sun of a stage; without arguments: the sun of the stage
      // one camera key per beat: { pos, look, fov, from, to }; the move into key i fills the share from..to (0..1) of beat i. log: distances shrink
      // and grow by a factor, for rides through scales. With one key more than there are beats the first key is the entry shot. Same idea as kit.shots,
      // but ease, start, hold and via belong to kit.shots only.
      shots(state, keys, { sway = .02, log = false } = {}) { const more = keys.length - state.p.length === 1 ? 1 : 0;
        pos.set(...keys[0].pos); look.set(...keys[0].look); let fov = keys[0].fov ?? 45;
        for (let i = 1; i < keys.length; i++) { const k = keys[i], raw = clamp(((state.p[i - more] ?? 0) - (k.from ?? 0)) / ((k.to ?? 1) - (k.from ?? 0))), e = ease(raw); if (!raw) continue; a.set(...k.look); b.set(...k.pos);
          if (log) { const d0 = pos.distanceTo(look), d1 = b.distanceTo(a), d = d0 * Math.pow(d1 / d0, e), n0 = pos.clone().sub(look).normalize(), n1 = b.clone().sub(a).normalize(); const w = d1 === d0 ? e : (d - d0) / (d1 - d0); look.lerp(a, w); pos.copy(n0.lerp(n1, e).normalize().multiplyScalar(d).add(look)); }
          else { pos.lerp(b, e); look.lerp(a, e); } fov += ((k.fov ?? 45) - fov) * e; }
        const d = pos.distanceTo(look) * sway, t = state.t, m = ctx.mouse || {}; pos.x += d * (.5 * Math.sin(t * .19) + (m.x || 0)); pos.y += d * (.3 * Math.sin(t * .23 + 1) + (m.y || 0) * .4);
        return W.camera(pos, look, fov); },
      camera(p, l, fov = 45, roll = 0) { if (Array.isArray(p)) p = V(...p); if (Array.isArray(l)) l = V(...l); const H = globalThis.__cinemaHold; if (H) [p, l, fov, roll] = H.on && H.world || (H.world = [p.clone(), l.clone(), fov, roll]);   // as in kit.mjs: the lens stands, the scene runs on
        const f = Math.tan(fov * Math.PI / 360), asp = gfx.W / gfx.H, z = cam.uZ.value.copy(l).sub(p).normalize(); cam.uRo.value.copy(p); cam.uX.value.set(-z.z, 0, z.x).normalize(); if (roll) cam.uX.value.applyAxisAngle(z, roll);
        cam.uY.value.crossVectors(cam.uX.value, z).normalize().multiplyScalar(f); cam.uX.value.multiplyScalar(f * asp);
        const c = S.camera; c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(l); if (roll) c.rotateZ(-roll); c.fov = fov; c.aspect = asp; c.near = .01; c.far = 1e5; c.updateProjectionMatrix(); c.updateMatrixWorld(); return W; },   // so kit.label finds its place
      project(p) { const v = V(...(p.toArray ? p.toArray() : p)).sub(cam.uRo.value), z = v.dot(cam.uZ.value); if (z <= 0) return null; return [v.dot(cam.uX.value) / cam.uX.value.lengthSq() / z, v.dot(cam.uY.value) / cam.uY.value.lengthSq() / z, z]; },   // clip x, clip y, depth
      reset() { fresh = true; },
      render(target, state, { shafts = 0, post = {} } = {}) { S.watch?.(); keepPace();
        U.uT.value = state.t; U.uP.value.set(state.p[0] ?? 0, state.p[1] ?? 0, state.p[2] ?? 0, state.p[3] ?? 0); S.shared.seconds.value = state.t; sea?.update(state.t);
        const jump = Math.abs(state.t - last) > .13 || state.t < last || fresh; last = state.t; if (jump) fresh = true; for (let i = 0; i < (!jump ? 1 : ctx.headless ? warm : gfx.still ? 6 : 2); i++) step();   // live, the frames after a cut finish the picture; stills and tests get it at once

        let h = hist[cur]; S.traced = h.texture; const things = S.things?.(state); if (things) { const u = join3.u; u.tA.value = h.texture; u.tB.value = things.texture; u.tD.value = things.depthTexture; u.uNF.value.set(S.camera.near, S.camera.far); join3.render(mixed); h = mixed; }
        S.sight = { texture: h.texture, ray: true }; S.gauge?.(h.texture, true);
        if (lens && W.lens.aperture > 0) { const u = lens.u; u.tA.value = h.texture; u.uFocus.value = W.lens.focus; u.uAp.value = W.lens.aperture; u.uMax.value = W.lens.max; lens.render(soft); h = soft; }
        const s = W.project(U.uSun.value.clone().multiplyScalar(1e4).add(cam.uRo.value)), k = s ? shafts : 0;
        if (k > 0) { shaft.u.tA.value = h.texture; shaft.u.uS.value.set(s[0] * .5 + .5, s[1] * .5 + .5); shaft.render(ray); }
        join.u.tA.value = h.texture; join.u.tR.value = ray.texture; join.u.uPx.value.set(1 / ray.width, 1 / ray.height); join.u.uK.value = k; join.render(out);
        S.present(out, target, { ...GRADE, time: state.t, ...post }); },
    };
    return W;
  }
  // Whitecaps, for water seen from above: a crest of two to eight metres with a hard edge where the wave breaks, and behind it a veil full of holes that the wind draws out.
  // GLSL: vec2 whitecaps(vec2 p, float px /* metres per pixel */, float wind /* 0 calm, 1 many */) = x: foam (white), y: water full of bubbles (turquoise)
  const CAPS = dir => `
    vec2 whitecaps(vec2 p,float w,float wind){ const vec2 D=vec2(${Math.cos(dir).toFixed(4)},${Math.sin(dir).toFixed(4)}); vec2 q=vec2(dot(p,D),dot(p,vec2(-D.y,D.x))); vec4 slow=nz(vec3(p*vec2(.011,.016)+uT*.004,8.)); float gust=smoothstep(.42,.72,slow.y), foam=0., air=0.;
      vec2 lw=(nz(vec3(q*.55,uT*.12)).xy-.5)*1.5; float lace=smoothstep(.16,.02,abs(nz(vec3((q+lw)*vec2(.75,1.25),3.)).x-.5))*.75+smoothstep(.15,.02,abs(nz(vec3((q+lw)*vec2(2.1,3.1),9.)).y-.5))*.45;
      // three sizes: a few long breakers, some of middle length, many small ones; each with its own direction, length and age, gathered where the gust is strong
      for(int k=0;k<3;k++){ float z=k==0?1.9:k==1?1.:.5; vec2 cell=vec2(17.,13.)*z, g=q/cell+float(k)*vec2(.37,.71); g.x+=.5*mod(floor(g.y),2.); vec2 id=floor(g), r=h2(id+float(k)*31.+vec2(3.,11.)), r2=h2(id*1.7+float(k)*13.+vec2(41.,7.)); float r3=h1(id.x*5.3+id.y*17.9+float(k)*3.1); if(r.x>(.03+(k==0?.38:.62)*gust)*wind) continue;
        vec2 c=(fract(g)-.5)*cell-vec2(2.6,0.)*z-(r2-.5)*vec2(4.,3.5)*z; float t=(r3-.5)*1.1; c=mat2(cos(t),sin(t),-sin(t),cos(t))*c; float len=(.55+3.3*r.y*r.y)*z, taper=smoothstep(len,len*.25,abs(c.y+(r3-.5)*len*.6)); if(taper<=0.) continue;
        float bend=.06*c.y*c.y/z*(r2.x-.35)*2.+(nz(vec3(c.y*.6/z+id.y*7.,id.x*5.,1.)).x-.5)*2.6*z+(nz(vec3(c.y*2.3+id.x*9.,id.y*3.,4.)).y-.5)*.9, a=c.x-bend, young=smoothstep(.15,.6,r2.y);   // an old one has lost its edge, only the veil is left
        float broken=smoothstep(.30,.55,nz(vec3(c.y*1.5/z+id.y*3.,id.x*2.,6.)).z+.25*taper), front=smoothstep(w+.05,-w,a)*smoothstep(-(.2+1.*taper)*min(z,1.2),-.05,a)*broken*young, veil=smoothstep(w+.05,-w-.2,a)*exp(a*(.22+.4*r2.y)/z)*taper;
        foam=max(foam,max(front*(.72+.28*lace)*smoothstep(0.,.35,taper),veil*lace*mix(.75,1.05,young))); air=max(air,veil*.9); }
      foam=max(foam,lace*.42*wind*gust*smoothstep(.56,.74,nz(vec3(q*vec2(.045,.34),2.)).x));   // old foam the wind has drawn into streaks
      return vec2(sat(foam),sat(air)); }`;
  // the skin of water: two tiles of moving waves, computed once per frame and read with the graphics card's own filter. So a wave has a clean edge near the lens
  // and calms down with distance instead of turning into noise; what a pixel can no longer resolve comes back as `v`, the spread of the slopes inside it.
  // GLSL: vec2 ripple(vec2 p, vec2 dx, vec2 dy, out float v) = slope at p for a pixel that covers dx and dy on the water; float swellH(vec2 p) = height.
  // size: length of the two tiles in metres; slope: steepness of each; dir: where the wind blows (radians); spread: 0 = all waves one way, 1.5 = a lake with no wind of its own
  function waves({ size = [17, 3.3], slope = [.06, .09], dir = .7, spread = .8, fine = 1, seed = 7, detail = 512 } = {}) {
    let r = seed * 7919 + 1; const N = 30, rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296), T = Math.PI * 2;
    const band = (L, lo, hi, s) => Array.from({ length: N }, (_, i) => { const m = lo * Math.pow(hi / lo, (i + rnd()) / N), a = dir + (rnd() + rnd() + rnd() - 1.5) * 1.4 * spread * (.6 + .8 * i / N); let x = Math.round(Math.cos(a) * m), y = Math.round(Math.sin(a) * m); if (!x && !y) x = 1;
      const k = T * Math.hypot(x, y) / L; return { x: T * x / L, y: T * y / L, a: s * Math.sqrt(6 / N) / k * (.5 + rnd()) * Math.pow(m / lo, fine - 1), p: rnd() * T, w: Math.sqrt(9.81 * k + 7.4e-5 * k * k * k) }; });
    const tiles = [band(size[0], 1.5, 26, slope[0]), band(size[1], 2.5, 40, slope[1])].map((list, j) => { const n = j ? detail : detail >> 1, t = gfx.target({ w: n, h: n, mips: true, wrap: THREE.RepeatWrapping }), u = list.map(() => new THREE.Vector4()); t.texture.anisotropy = 8; return { list, t, u }; });
    const draw = once('waves', () => gfx.pass(`uniform vec4 uW[${N}]; uniform float uL;
      void main(){ vec2 p=vUv*uL; float h=0.; vec2 g=vec2(0.); for(int i=0;i<${N};i++){ vec4 w=uW[i]; float a=dot(w.xy,p)+w.w, e=exp(sin(a)-1.); vec2 s=w.xy*(w.z*e*cos(a)); h+=w.z*e; g+=s; p-=s*.9/dot(w.xy,w.xy)*length(w.xy); }   // steep crests, long troughs; each wave carries the smaller ones along
        o=vec4(h,g,dot(g,g)); }`, { uW: { value: tiles[0].u }, uL: 1 }));
    const f = x => x.toFixed(4), [A, B] = size, C = B * 2.37; let at = null;
    return { size, dir, uniforms: { tWa: { value: tiles[0].t.texture }, tWb: { value: tiles[1].t.texture } },
      glsl: `uniform sampler2D tWa,tWb; const mat2 WR=mat2(.8,.6,-.6,.8);
    vec2 ripple(vec2 p,vec2 dx,vec2 dy,out float v){ vec4 a=textureGrad(tWa,p/${f(A)},dx/${f(A)},dy/${f(A)}),b=textureGrad(tWb,p/${f(B)},dx/${f(B)},dy/${f(B)}),c=textureGrad(tWb,WR*p/${f(C)}+.37,WR*dx/${f(C)},WR*dy/${f(C)}); v=max(a.w-dot(a.yz,a.yz),0.)+max(b.w-dot(b.yz,b.yz),0.)+.5*max(c.w-dot(c.yz,c.yz),0.); return a.yz+b.yz+.7*(c.yz*WR); }
    float swellH(vec2 p){ return textureLod(tWa,p/${f(A)},1.).x; }`,
      update(t) { if (t === at) return; at = t; tiles.forEach((k, j) => { k.list.forEach((w, i) => k.u[i].set(w.x, w.y, w.a, (w.p - w.w * t) % T)); draw.u.uW.value = k.u; draw.u.uL.value = size[j]; draw.render(k.t); }); } };
  }
  return { world, waves, ease };
}
