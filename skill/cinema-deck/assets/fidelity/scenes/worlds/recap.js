// World "recap": the way we came. The earlier scenes of the talk stand as lit pictures on stones in a still lake at dawn.
// Fits: a summary, "what we have seen", the way from the first claim to the last, before the closing sentence.
// Technique: pictures of the talk itself (ctx.snapshots) in one atlas, mirrored in computed water, with their shadows in the mist.
// Beat 1 stands in front of the first picture, beat 2 flies past all of them to the last one, beat 3 rises: the whole way at once.
// options: scenes [ids in order] (default: every scene before this one, at most 16), sun [azimuth, elevation], mist (0..2),
// labels [short text per picture] shown in beat 3 over the five nearest (no default). Scenes nobody has visited yet show their title on a plain card.
(ctx, spec) => {
  const { kit, THREE, gfx } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats, { ink: 'dark' }), MAX = 16, GAP = 5.2;
  const all = ctx.deck?.scenes || [], here = all.findIndex(s => s.id === spec.id), known = Object.fromEntries(all.map(s => [s.id, s.title]));
  let ids = o.scenes || all.slice(0, here < 0 ? all.length : here).map(s => s.id); if (ids.length > MAX) { const n = ids.length; ids = Array.from({ length: MAX }, (_, i) => ids[Math.round(i * (n - 1) / (MAX - 1))]); }
  if (!ids.length) ids = [''];   // nothing to look back on: one blank card instead of a crash
  const N = ids.length, at = i => { const s = i % 2 ? -1 : 1; return [s * (2.15 + .25 * Math.sin(i * 2.3)), -i * GAP, s * .30]; };
  const pan = Array.from({ length: MAX }, (_, i) => new THREE.Vector4(...at(i), i));
  // the atlas: 4 x 4 pictures, painted again whenever a new one has been taken
  const atlas = gfx.target({ w: 2560, h: 1440, mips: true, filter: THREE.LinearFilter }), old = gfx.target({ w: 2560, h: 1440 });
  const paste = gfx.pass(`uniform sampler2D tA,tO; uniform vec2 uTile; uniform float uCard; void main(){ vec2 u=vUv*4.-uTile; vec3 c=texture(tA,u).rgb; c=mix(c,pow(c,vec3(.4545)),uCard); o=vec4((abs(u.x-.5)<.5&&abs(u.y-.5)<.5)?c:texture(tO,vUv).rgb,1.); }`, { uCard: 0, tA: null, tO: null, uTile: new THREE.Vector2() });
  const card = ids.map(id => kit.canvas(1280, 720, (g, w, h, font) => { const r = g.createLinearGradient(0, 0, w, h); r.addColorStop(0, '#2c3c58'); r.addColorStop(1, '#8a6a6e'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = '#f6efe4'; let z = 96; const t = known[id] || ''; do { z -= 4; g.font = font('display', z); } while (z > 30 && g.measureText(t).width > w - 180); g.fillText(t, 90, h - 100); }).t);
  let seen = '';
  const paint = () => { const key = ids.map(id => ctx.snapshots?.[id] ? '1' : '0').join('') + ':' + ids.length; if (key === seen) return; seen = key; ids.forEach((id, i) => { const s = ctx.snapshots?.[id]; paste.u.tA.value = s?.texture || card[i]; paste.u.uCard.value = s ? 0 : 1; paste.u.tO.value = old.texture; paste.u.uTile.value.set(i % 4, Math.floor(i / 4)); paste.render(atlas); gfx.copy(atlas, old); }); W.reset(); };
  const W = kit.world(S, { uniforms: { tAtlas: { value: atlas.texture }, uPan: { value: pan }, uN: N, uMist: o.mist ?? 1 }, glsl: { map: `
    uniform sampler2D tAtlas; uniform vec4 uPan[16]; uniform float uN,uMist;
    const vec3 HB=vec3(1.60,.90,.055); const float BY=1.10;
    float map(vec3 p,float px,bool fine){ return p.y; }
    // a picture is a box, a stone an ellipsoid: both are hit exactly, no marching. id, distance, normal, point on the picture
    vec2 slab(vec3 o,vec3 d,vec3 b,out vec3 n){ vec3 m=1./d,k=abs(m)*b,a=-m*o-k,e=-m*o+k; float s=max(max(a.x,a.y),a.z),f=min(min(e.x,e.y),e.z); n=-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz); return s>f||f<0.?vec2(-1.):vec2(s,f); }
    float hit(vec3 ro,vec3 rd,out vec3 n,out float id,out vec3 q){ float t=1e4; id=-1.; n=vec3(0.); q=n; for(int i=0;i<16;i++){ if(float(i)>=uN) break; vec4 a=uPan[i]; vec3 c=vec3(a.x,.7,a.y),v=ro-c; float b=dot(v,rd); if(dot(v,v)-b*b>4.6) continue; mat2 R=rot(a.z); vec3 l=ro-vec3(a.x,BY,a.y),d=rd; l.xz=R*l.xz; d.xz=R*d.xz; vec3 m; vec2 s=slab(l,d,HB,m); if(s.x>0.&&s.x<t){ t=s.x; id=float(i); q=l+d*t; m.xz=m.xz*R; n=m; }
        vec3 e=vec3(2.05+.2*sin(a.x*9.),.30,1.05+.2*cos(a.x*7.)); vec3 lo=l+vec3(0.,BY+.06,0.); vec3 u=lo/e,w=d/e; float A=dot(w,w),B=dot(u,w),C=dot(u,u)-1.,D=B*B-A*C; if(D>0.){ float z=(-B-sqrt(D))/A; if(z>0.&&z<t){ t=z; id=float(i)+100.; q=lo+d*z; m=normalize(q/(e*e)); m.xz=m.xz*R; n=m; } } } return t; }
    float open(vec3 p,vec3 l){ float s=1.; for(int i=0;i<16;i++){ if(float(i)>=uN) break; vec4 a=uPan[i]; vec3 v=p-vec3(a.x,BY,a.y); mat2 R=rot(a.z); v.xz=R*v.xz; vec3 d=l; d.xz=R*d.xz; float t=-v.z/d.z; if(t<0.) continue; vec2 u=v.xy+d.xy*t; float w=.02+t*.02; s*=1.-smoothstep(w,-w,max(abs(u.x)-HB.x,abs(u.y)-HB.y)); } return s; }`,
  world: `
    const vec3 SUN=vec3(1.,.60,.34)*7.;
    float ridge(float a,float s,float h){ return h*(.35+.9*nz(vec3(a*s,s,1.)).x+.35*nz(vec3(a*s*3.1,s,4.)).y+.10*nz(vec3(a*s*11.,s,7.)).z); }
    float gDisc=1.;
    vec3 sky(vec3 d){ float s=max(dot(d,uSun),0.),y=max(d.y,0.); float az=pow(max(dot(normalize(d.xz+1e-5),normalize(uSun.xz)),0.),2.); vec3 c=mix(mix(vec3(.42,.42,.56),vec3(1.25,.66,.42),az),vec3(.44,.42,.58),smoothstep(0.,.16,y)); c=mix(c,vec3(.10,.17,.36),smoothstep(.08,.62,y));
      vec2 q=d.xz/(y+.12); float k=smoothstep(.50,.72,fbm(vec3(q*vec2(.35,.95),2.+uT*.003)))*smoothstep(.03,.16,y); c=mix(c,mix(vec3(.36,.32,.44),vec3(1.4,.62,.44),az*(1.-smoothstep(.05,.5,y))),k*.7); c+=vec3(1.,.56,.30)*(pow(s,18.)*.35+pow(s,220.)*1.2)+vec3(24.,15.,8.)*smoothstep(.9993,.9997,s)*gDisc;
      float a=atan(d.x,-d.z); vec3 hz=mix(vec3(.46,.44,.56),vec3(1.20,.68,.46),az); float e=fwidth(d.y)+.0008; for(int i=0;i<3;i++){ float f=float(i),r=ridge(a+f*2.,2.6+f*1.6,.115-.036*f); float in_=smoothstep(e,-e,d.y-r); c=mix(c,mix(vec3(.060,.075,.12),hz,.72-.22*f-.25*smoothstep(0.,r,y)*(1.-f*.3)),in_); } return c; }
    vec3 pic(float id,vec2 u,float l){ vec2 t=vec2(mod(id,4.),floor(id/4.)); vec2 g=vec2(.5)/vec2(640.,360.)*exp2(l); return toLin(textureLod(tAtlas,(t+clamp(u,g,1.-g))/4.,l).rgb); }
    vec3 stone(vec3 p,vec3 n,vec3 rd,float id,float j){ vec4 a=nz(p*2.3),b=nz(p*9.); vec4 e=nz(p*27.); float crack=smoothstep(.012,.0,abs(a.w-.5+(b.w-.5)*.35))*.35; n=normalize(n+(vec3(a.xyz)-.5)*.9+(b.xyz-.5)*.75+(e.xyz-.5)*.45); float wet=smoothstep(.16,.02,p.y+(a.x-.5)*.12); vec3 alb=mix(vec3(.10,.10,.105),vec3(.27,.255,.235),b.x*.6+e.x*.4)*(1.-crack)*mix(1.,.38,wet); vec4 q=uPan[int(id)]; vec3 g=pic(id,vec2(.5,.3),7.); vec2 f=vec2(sin(q.z),cos(q.z)); float side=smoothstep(-.1,.5,dot(p.xz-q.xy,f*vec2(-1.,1.)));
      vec3 c=alb*(max(dot(n,uSun),0.)*open(p,uSun)*SUN+mix(vec3(.12,.12,.17),vec3(.34,.36,.50),n.y*.5+.5)+g*1.6*side); vec3 r=reflect(rd,n); r.y=abs(r.y); return c+sky(r)*fresnel(dot(-rd,n),.03)*mix(.08,.55,wet); }
    vec3 shade(vec3 ro,vec3 rd,float t,vec3 n,float id,vec3 q,float px,float j){ vec3 p=ro+rd*t; if(id>99.) return stone(p,n,rd,id-100.,j);
      if(abs(q.z)>HB.z-.002&&q.z>0.){ vec2 u=q.xy/HB.xy; vec2 b=(HB.xy-abs(q.xy)); float e=min(b.x,b.y); if(e>.045){ vec2 v=q.xy/(HB.xy-.045)*.5+.5; float l=max(log2(max(px*t*640./(2.*HB.x)/max(abs(dot(rd,n)),.2),1e-3)),0.); vec3 c=pic(id,v,l); c=c/(1.18-c*.72)*1.25; float f=fresnel(dot(-rd,n),.03); return c+sky(reflect(rd,n))*f*.35; } }
      float w=nz(vec3(q.x*2.,q.y*24.,q.z*24.)).x; vec3 a=mix(vec3(.10,.065,.045),vec3(.24,.16,.11),w); vec3 c=a*(max(dot(n,uSun),0.)*SUN*.8+mix(vec3(.12,.12,.16),vec3(.36,.38,.52),n.y*.5+.5)); return c+sky(reflect(rd,n))*fresnel(dot(-rd,n),.03)*.4; }
    vec2 ripple(vec2 p,float t){ float f=1./(1.+t*.05); vec4 a=nz(vec3(p*.75+uT*.06,uT*.10)),b=nz(vec3(p*2.6-uT*.07,uT*.17)); vec2 g=((a.xy-.5)*.030+(b.xy-.5)*.020)*f; float n=min(floor(max(-p.y/${GAP.toFixed(1)}+.5,0.)),uN-1.); vec2 d=p-uPan[int(n)].xy; float r=length(d/vec2(2.05,1.05)); g+=normalize(d+1e-4)*sin(r*17.-uT*1.4)*exp(-max(r-1.,0.)*2.4)*.022*f; return g; }
    // mist: a thin layer on the lake, banks that drift, darker where a picture stands in front of the sun
    vec4 mist(vec3 ro,vec3 rd,float t,float j){ float T=1.; vec3 L=vec3(0.); float far=min(t,70.); float g=pow(max(dot(rd,uSun),0.),5.); for(int i=0;i<16;i++){ float u=(float(i)+j)/16.,s=far*u*u,dt=far*2.*u/16.; vec3 p=ro+rd*s; if(p.y>3.4) continue; float d=(exp(-max(p.y,0.)*1.5)*.055*smoothstep(.30,.75,nz(vec3(p.x*.16+uT*.02,p.y*.5,p.z*.20)).x+.25*nz(p*.7).y)+.0018)*uMist; float e=exp(-d*dt); vec3 c=mix(vec3(.40,.40,.52),vec3(.95,.62,.48),.35+g*.4)*.52+SUN*(.03+.36*g)*open(p,uSun); L+=T*(1.-e)*c; T*=e; } return vec4(L,T); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ vec3 n,q; float id; float t=hit(ro,rd,n,id,q); float tw=rd.y<0.?-ro.y/rd.y:1e5; vec3 c; vec3 base=sky(rd);
      if(t<tw&&t<9e3){ c=shade(ro,rd,t,n,id,q,px,j); }
      else if(tw<900.){ t=tw; vec3 p=ro+rd*t; vec2 g=ripple(p.xz,t); vec3 m=normalize(vec3(-g.x,1.,-g.y)); vec3 r=reflect(rd,m); r.y=abs(r.y)+.001; vec3 k,u; float w; float s=hit(p,r,k,w,u); gDisc=0.; vec3 rf=s<9e3?shade(p,r,s,k,w,u,px*2.,j):sky(r); vec4 mr=mist(p,r,min(s,40.),j); rf=rf*mr.a+mr.rgb; float f=fresnel(dot(-rd,m),.02); f=mix(f,1.,.34); c=mix(vec3(.016,.030,.042),rf,f); vec3 h=normalize(uSun-rd); vec3 y=normalize(vec3(h.x,h.y*1.,h.z*.35)); c+=SUN*pow(max(dot(normalize(m+vec3((nz(vec3(p.x*5.,p.z*14.,uT*.8)).x-.5)*.05,0.,0.)),y),0.),1400.)*.8*open(p,uSun); c=mix(c,sky(normalize(vec3(rd.x,.012,rd.z))),1.-exp(-t*.006)); }
      else { t=900.; c=base; }
      vec4 f=mist(ro,rd,t,j); return vec4(c*f.a+f.rgb,t); }` } });
  W.sun(o.sun?.[0] ?? -7, o.sun?.[1] ?? 7);
  const cue = kit.cues(), pos = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const labels = (o.labels || []).slice(0, N).map(t => kit.label(S, t, { size: 24, tint: '#fff0dc' }));
  // in front of picture s (a real number: between two pictures the camera passes through the gap). It flies just above the upper edges, so that a picture
  // passing on the left stays below the horizon and never stands behind the caption; it comes down again in front of the last one
  const stand = (s, P, L) => { const i = Math.min(N - 1, Math.floor(s)), k = Math.min(N - 1, i + 1), f = kit.smooth(s - i), A = at(i), B = at(k), x = A[0] + (B[0] - A[0]) * f; P.set(x * .10 - .55 * (1 - Math.sin(Math.PI * f)), 1.32 + .95 * kit.smooth(s / .55) - .5 * kit.smooth((s - N + 1.7) / .7) * (N > 1 ? 1 : 0), -s * GAP + 4.7); L.set(x * .80 - .55, 1.10, -s * GAP - 1.2 * Math.sin(Math.PI * f)); };
  return { enter() { cue.reset(); paint(); }, resize() { W.reset(); },
    update(state) { paint(); const raw = state.p[1] ?? 0, e = kit.ease(state.p[2] ?? 0), go = raw * raw * (3 - 2 * raw), t = state.t, m = ctx.mouse || {}; stand(go * (N - 1), pos, look);
      const len = (N - 1) * GAP; a.set(-2.6 - len * .02, 2.5 + len * .062, 6.0 + len * .055); b.set(-.35 - len * .008, .55, -len * .34 - 1.2); pos.lerp(a, e); look.lerp(b, e); pos.y += 1.2 * Math.sin(Math.PI * e);
      pos.x += .05 * Math.sin(t * .19) + .10 * (m.x || 0); pos.y += .03 * Math.sin(t * .23); W.camera(pos, look, 42 + 4 * e); caps.update(state);
      labels.forEach((l, i) => { const p = at(i); l.place([p[0], 2.28, p[1]], i < 5 ? kit.smooth(kit.clamp(((state.p[2] ?? 0) - .6) / .4)) : 0); });
      cue.update(state, [[raw > .04 && N > 1, 'whoosh', { gain: .4 }], [(state.p[2] ?? 0) > .1, 'whoosh', { gain: .25 }]]); if (state.dt > 0) ctx.audio.param('wind', .12 + .25 * Math.sin(Math.PI * raw)); },
    render(target, state) { W.render(target, state, { shafts: .10, post: { exposure: .84, contrast: 1.2, saturation: 1.12, vignette: .28 } }); } };
}
