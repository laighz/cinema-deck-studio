// World "word": one word or number as a solid thing, in three materials. Fits a claim that hangs on a single term or figure and on what
// becomes of it: fragile, then hard, then clear. Technique: the text is painted once on a canvas, turned into a distance field in
// JS, extruded in the shader and traced: true shadows, letters that mirror each other, light bent twice through ice.
// Beat 1 the first material in low side light, beat 2 a front runs through the word and leaves the second, beat 3 the third.
// options: text (1-8 letters), materials [three of 'plaster', 'metal', 'gold', 'ice'], font ('displayBold' | 'anton' | 'serif'),
// suns [[azimuth, elevation] per beat]; without it, plaster gets a low sun from the front left and the others a sun from the side or behind
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats), text = String(o.text || 'WORD');
  const KIND = { plaster: 0, metal: 1, gold: 2, ice: 3 }, mats = (o.materials || ['plaster', 'metal', 'ice']).map(k => KIND[k] ?? 0);
  // plaster only looks white when its front faces catch the light; mirrors and ice want the sun further round
  const suns = o.suns || [[-82, 11], [-30, 7], [27, 9]].map((s, i) => (mats[i] ?? mats[1]) === 0 ? [-114, 12] : s);
  // text -> signed distance in world units. gfx keeps one per text, two passes of a one-dimensional distance transform
  const NX = 1024, NY = 384, field = (() => { let ratio = 1;
    const map = kit.canvas(NX, NY, (g, w, h, font) => { let px = 330; const f = font(o.font || 'displayBold', px); g.font = f; let m = g.measureText(text); const tall = () => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; const k = Math.min((w - 110) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), (h - 90) / tall()); px *= k; g.font = font(o.font || 'displayBold', px); m = g.measureText(text);
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; g.fillText(text, (w - wide) / 2 + m.actualBoundingBoxLeft, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); ratio = tall() / h; });
    const c = map.t.image, d = c.getContext('2d').getImageData(0, 0, NX, NY).data, n = NX * NY, INF = 1e20, out = new Float64Array(n), inn = new Float64Array(n);
    for (let i = 0; i < n; i++) { const a = 1 - d[i * 4] / 255; out[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, .5 - a) ** 2; inn[i] = a >= 1 ? INF : a <= 0 ? 0 : Math.max(0, a - .5) ** 2; }
    const N = Math.max(NX, NY), f = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1), edt = (g, at, step, len) => { for (let q = 0; q < len; q++) f[q] = g[at + q * step]; let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[at + q * step] = f[r] + (q - r) * (q - r); } };
    for (const g of [out, inn]) { for (let x = 0; x < NX; x++) edt(g, x, NX, NY); for (let y = 0; y < NY; y++) edt(g, y * NX, 1, NX); }
    const sd = new Float32Array(n), tmp = new Float32Array(n), G = [.06, .24, .4, .24, .06]; for (let i = 0; i < n; i++) sd[i] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) / NX;   // a light blur takes the pixel steps out of slanted edges
    const blur = (a, b, sx, sy) => { for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { let s = 0; for (let k = -2; k < 3; k++) s += G[k + 2] * a[Math.min(NY - 1, Math.max(0, y + k * sy)) * NX + Math.min(NX - 1, Math.max(0, x + k * sx))]; b[y * NX + x] = s; } }; for (let i = 0; i < 2; i++) { blur(sd, tmp, 1, 0); blur(tmp, sd, 0, 1); }
    const b = new Uint16Array(n); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) b[(NY - 1 - y) * NX + x] = THREE.DataUtils.toHalfFloat(sd[y * NX + x]);
    const t = new THREE.DataTexture(b, NX, NY, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { t, ratio }; })();
  const width = Math.min(9.4, 2.5 / field.ratio * NX / NY), high = width * NY / NX, base = high * (1 - field.ratio) / 2;                                   // world size of the canvas; the letters stand on the ground
  const U = { tF: { value: field.t }, uW: { value: new THREE.Vector4(width, high, base, Math.min(.42, width * .055)) }, uA: { value: 0 }, uB: { value: 1 }, uFront: { value: 0 } };
  const W = kit.world(S, { uniforms: U, glsl: { map: `
    uniform sampler2D tF; uniform vec4 uW; uniform float uA,uB,uFront; float gM;                                                                 // uW: width, height, base line, half depth
    float front(vec3 p){ return p.x+(nz(p*1.3).x-.5)*1.1+(nz(p*5.).y-.5)*.22-mix(-uW.x*.5-2.2,uW.x*.5+2.2,uFront); }
    float kind(vec3 p){ float k=uFront<.5?uA:uB; if(uFront>0.&&uFront<1.) k=front(p)<0.?uB:uA; return k; }
    float rim(vec3 p){ return uFront<=0.||uFront>=1.?0.:exp(-abs(front(p))*9.); }
    float word(vec3 p,float px,bool fine){ vec3 b=vec3(uW.x*.5,uW.y*.5,uW.w); vec3 q=p-vec3(0.,uW.y*.5-uW.z-.03,0.); vec2 u=clamp(q.xy/vec2(uW.x,uW.y)+.5,.002,.998); float d2=textureLod(tF,u,0.).r*uW.x+length(max(abs(q.xy)-b.xy,0.));
      float k=kind(p); float r=k<.5?.035:(k<2.5?.13:.085); if(k>.5&&k<2.5){ d2-=.012+.010*sin(q.x*5.+uT*.7)*sin(q.y*4.-uT*.5); } vec2 e=vec2(d2,abs(q.z)-b.z)+r; float d=min(max(e.x,e.y),0.)+length(max(e,0.))-r;
      if(fine&&d<.12){ float f=1.-smoothstep(.004,.03,px); if(k<.5){ vec4 n=nz(p*3.1),m=nz(p*17.); float edge=sat(1.-length(e-r)/.10); d+=(m.x-.5)*.006*f+smoothstep(.70,.82,n.x)*.014*(.5+m.y)*f+edge*(smoothstep(.46,.74,n.z)*.030+(m.z-.5)*.014)*f; } else if(k>2.5){ vec4 n=nz(p*2.2); d+=(n.x-.5)*.055+(nz(p*7.).y-.5)*.016*f; } } return d*.8; }
    float land(vec3 p,float px){ float k=kind(vec3(p.x,.2,p.z)); float h=0.; if(k<.5){ h=(nz(p*vec3(.7,0.,.7)).x-.5)*.05+(nz(p*vec3(9.,0.,9.)).y-.5)*.010*(1.-smoothstep(.01,.05,px)); } else if(k>2.5){ h=(nz(p*vec3(.55,0.,.8)+3.).x-.5)*.16+(nz(p*vec3(2.4,0.,3.4)).y-.5)*.05; vec2 g=p.xz+(nz(p*vec3(3.,0.,3.)+7.).xy-.5)*.12; h+=((nz(vec3(rot(.6)*g*17.,1.7)).z-.5)+(nz(vec3(rot(1.4)*g*37.,5.3)).x-.5)*.5)*.007*(1.-smoothstep(.008,.04,px)); } return p.y-h; }
    float map(vec3 p,float px,bool fine){ float g=land(p,fine?px:.1); gM=0.; float w=word(p,px,fine); if(w<g){ gM=1.; return w; } return g*.9; }`,
  world: `
    float gB;                                                                                                                                     // how far the second light has taken over
    vec3 suncol(){ return mix(vec3(1.,.74,.50)*5.2,vec3(1.,.55,.27)*7.5,sat(gB)); }
    vec3 day(vec3 d,float k){ float s=max(dot(d,uSun),0.),y=max(d.y,0.); vec3 c; if(k<.5) c=mix(vec3(.34,.30,.30),vec3(.085,.12,.19),smoothstep(0.,.55,y))+vec3(1.,.66,.40)*pow(s,4.)*.30;
      else if(k<2.5){ float az=pow(max(dot(normalize(d.xz+1e-4),normalize(uSun.xz)),0.),2.); c=mix(mix(vec3(.30,.16,.24),vec3(1.7,.66,.24),az),vec3(.17,.12,.27),smoothstep(0.,.16,y)); c=mix(c,vec3(.022,.045,.13),smoothstep(.08,.62,y)); vec2 q=d.xz/(y+.10); float n=nz(vec3(q*vec2(.7,1.3),2.)).x*.55+nz(vec3(q*vec2(1.9,3.1),5.)).y*.30+nz(vec3(q*vec2(5.,8.),7.)).z*.13+nz(vec3(q*vec2(13.,19.),9.)).w*.07; float w=smoothstep(.45,.70,n)*smoothstep(.0,.08,y); c=mix(c,mix(vec3(.13,.09,.15),vec3(2.3,.80,.32),az*(1.-smoothstep(.05,.6,y))+.06),w*.85); }
      else { c=mix(vec3(.46,.42,.47),vec3(.12,.24,.42),smoothstep(0.,.26,y)); c=mix(c,vec3(.025,.08,.20),smoothstep(.15,.8,y))+vec3(1.,.56,.26)*(pow(s,9.)*.24+pow(s,40.)*.30); } return c+(suncol()*(pow(s,60.)*.07+pow(s,700.)*.5)+vec3(26.,15.,7.)*smoothstep(.9992,.9997,s))*(k<2.5?1.:.55); }
    vec3 sky(vec3 d){ return uFront<=0.?day(d,uA):(uFront>=1.?day(d,uB):mix(day(d,uA),day(d,uB),smoothstep(0.,1.,uFront))); }
    vec3 env(vec3 p,vec3 r){ if(r.y>0.) return sky(r); float s=-p.y/min(r.y,-.01); vec3 q=p+r*s; float k=kind(vec3(q.x,.2,q.z)); vec3 h=sky(vec3(r.x,-r.y*.8+.02,r.z)); vec3 g=k<.5?vec3(.42,.39,.37):(k<2.5?h*.30+vec3(.010,.010,.014):h*.4+vec3(.30,.36,.42)); return mix(g,h,sat(1.-exp(-s*.02))); }
    // matt things: the ground and plaster. ao and sh are measured once per pixel and handed in
    vec3 matt(vec3 p,vec3 n,vec3 rd,float k,float m,float ao,float sh){ float nl=max(dot(n,uSun),0.);
      if(k<.5&&m>.5){ /* white plaster: a paler warm key, blue sky in the shade, the warm ground lighting the lower half */
        vec3 key=mix(suncol(),vec3(suncol().r*.9),.34)*.88, amb=sky(normalize(n+vec3(0.,.35,0.)))*.85+vec3(.08,.16,.38)*(.7+.3*n.y)+vec3(.06,.13,.30)*(1.-nl*sh)+suncol()*vec3(.55,.42,.30)*.15*(1.-n.y)*exp(-max(p.y,0.)*1.1);
        return vec3(.87,.85,.81)*(.91+.15*nz(p*1.8).x)*(key*nl*sh+amb*ao); }
      vec3 a=k<.5?mix(vec3(.70,.65,.59),vec3(.82,.79,.74),m)*(.90+.18*nz(p*1.8).x):vec3(.72,.80,.88); vec3 c=a*(suncol()*nl*sh+ao*(sky(normalize(n+vec3(0.,.35,0.)))*1.15+vec3(.30,.24,.19)*(1.-n.y)*.6*(k<.5?1.:.4)+sky(normalize(vec3(uSun.x,.25,uSun.z)))*.12));
      if(k>2.5) c+=suncol()*sh*step(.985,h1(dot(floor(p*46.),vec3(1.,57.,113.))))*pow(sat(dot(reflect(rd,n),uSun)),6.)*1.6; return c; }
    float trowel(vec3 p,float f){ p+=(nz(p*1.9+3.).xyz-.5)*.32; vec3 w=vec3(rot(.55)*p.xy,p.z); return (nz(w*vec3(2.2,11.,7.)).x-.5)*.020+(nz(vec3(rot(.3)*p.xy,p.z)*vec3(3.,19.,9.)+5.).y-.5)*.004+(nz(p*29.+nz(p*11.).xyz*2.).z-.5)*.005*f; }   // height of the strokes and grain
    // what a mirror sees: one real hit, shaded cheaply
    vec3 seen(vec3 p,vec3 r,float px){ float q=march(p,r,.03,14.,px,44,1.); if(q>14.) return env(p,r); vec3 s=p+r*q; vec3 m=normal(s,.012); map(s,.02,true); float o=gM,k=kind(o>.5?s:vec3(s.x,.2,s.z)); if(k<.5||(k>2.5&&o<.5)) return matt(s,m,r,k,o,.7,.75); vec3 e=env(s,reflect(r,m)); return o<.5?e*.5+.004:e*(k<1.5?vec3(.86,.87,.90):(k<2.5?vec3(1.,.66,.26):vec3(.35,.6,.72))); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ gB=mix(uA<.5||uA>2.5?0.:1.,uB<.5||uB>2.5?0.:1.,uFront); float far=140.; float t=march(ro,rd,.1,far,px,120,1.); if(t>far) return vec4(sky(rd),900.); vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t*.8,.004)); map(p,px*t,true); float m=gM,k=kind(m>.5?p:vec3(p.x,.2,p.z)); bool wet=k>.5&&k<2.5, ice=m>.5&&k>2.5;
      float ao=occlusion(p,n,m>.5?.4:.7), sh=dot(n,uSun)>0.||ice?shadow(p+n*.02,uSun,.04,16.,16.,j):0.; vec3 c; vec3 r=reflect(rd,n),at=p+n*.02; float T=0.; vec3 q=p-n*.03,d=rd;
      if(m<.5&&wet){ float f=1./(1.+t*.10); vec4 a=nz(vec3(p.xz*vec2(1.6,2.6)+uT*.10,uT*.2)); n=normalize(vec3((a.x-.5)*.030*f,1.,(a.y-.5)*.050*f)); r=reflect(rd,n); r.y=max(r.y,.004); }
      if(ice){ d=refract(rd,n,.76); for(int i=0;i<40;i++){ float h=-word(q+d*T,.01,false); if((h<.002&&T>.04)||T>3.) break; T+=max(h,.012); } vec3 e=q+d*T; vec2 u=vec2(.012,-.012); vec3 g=-normalize(u.xyy*word(e+u.xyy,.01,false)+u.yyx*word(e+u.yyx,.01,false)+u.yxy*word(e+u.yxy,.01,false)+u.xxx*word(e+u.xxx,.01,false)); vec3 x=refract(d,g,1.31); if(dot(x,x)<.01) x=reflect(d,g); r=x; at=e-g*.03; }
      float pore=0.; if(m>.5&&k<.5){ float f=1.-smoothstep(.006,.025,px*t), h0=trowel(p,f); vec2 u=vec2(.012,0.); vec3 g=(vec3(trowel(p+u.xyy,f),trowel(p+u.yxy,f),trowel(p+u.yyx,f))-h0)/u.x; n=normalize(n-(g-n*dot(g,n))*1.7); pore=smoothstep(.76,.86,nz(p*21.+nz(p*9.).xyz*2.5).w)*f; }
      vec3 s=wet||ice?seen(at,r,px*t):vec3(0.); float nv=max(dot(-rd,n),0.);
      if(ice){ float glow=0.,fl=0.; for(int i=0;i<6;i++){ vec3 w=q+d*T*(float(i)+j)/6.; float od=max(-word(w,.02,false),0.)+max(-word(w+uSun*.35,.02,false),0.)*1.2; glow+=exp(-od*2.6); vec4 v=nz(w*vec3(2.3,1.6,2.3)+4.); fl+=pow(1.-abs(v.x-.5)*2.,26.)*.8+smoothstep(.71,.76,nz(w*11.).x)*.8; }
        float ph=.35+pow(max(dot(rd,uSun)*.5+.5,0.),4.)*1.5,st=T/6.; vec3 milk=vec3(.12,.50,.66); s*=exp(-vec3(2.3,.62,.34)*T-fl*st*1.5); s+=milk*suncol()*glow*st*.085*ph+(sky(vec3(0.,1.,0.))+vec3(.12,.16,.2))*milk*fl*st*.9; vec3 r2=reflect(rd,n); s=mix(s,env(p,r2),fresnel(nv,.03))+suncol()*pow(max(dot(r2,uSun),0.),220.)*1.4*sh+vec3(.30,.72,.82)*pow(1.-nv,2.5)*.7; /* the last term lights the rounded rims */ c=mix(s,vec3(.55,.72,.84)*(suncol()*max(dot(n,uSun),0.)*sh*.55+sky(vec3(0.,1.,.1))*1.2),smoothstep(.56,.84,nz(p*2.6+7.).x+n.y*.35)*.45); }
      else if(wet&&m>.5){ vec3 f=k<1.5?vec3(.88,.89,.92):vec3(1.,.66,.26); float z=max(dot(r,uSun),0.); c=(f+(1.-f)*pow(1.-nv,5.))*(s*(.55+.45*ao)+suncol()*sh*(pow(z,500.)*7.+pow(z,40.)*.30)); }
      else if(wet) c=s*(.10+.90*pow(1.-nv,3.))+vec3(.004,.005,.008);
      else { c=matt(p,n,rd,k,m,ao,sh)*(1.-.34*pore); if(k>2.5) c+=vec3(.10,.42,.60)*exp(-max(word(p+vec3(0.,.25,0.),.05,false),0.)*2.2)*.35; }
      if(m>.5) c+=vec3(1.,.62,.28)*rim(p)*4.;
      return vec4(mix(c,sky(normalize(vec3(rd.x,.02,rd.z))),1.-exp(-t*t*.00055-t*.004)),t); }` } });
  const cue = kit.cues();
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { const a = state.p[1] ?? 0, b = state.p[2] ?? 0, second = b > 0, f = kit.smooth(Math.min(1, (second ? b : a) * 1.15)); U.uA.value = mats[second ? 1 : 0]; U.uB.value = mats[second ? 2 : 1] ?? mats[1]; U.uFront.value = f;
      const s0 = suns[second ? 1 : 0], s1 = suns[second ? 2 : 1] || s0; W.sun(s0[0] + (s1[0] - s0[0]) * f, s0[1] + (s1[1] - s0[1]) * f); const k = Math.max(.78, width / 9.4);
      W.shots(state, [{ pos: [-3.0 * k, 1.35, 7.9 * k], look: [.5 * k, 1.75, 0], fov: 46 }, { pos: [3.6 * k, .62, 7.5 * k], look: [.1 * k, 1.75, 0], fov: 48 }, { pos: [-2.4 * k, .8, 7.6 * k], look: [.1, 1.95, 0], fov: 46 }]); caps.update(state);
      cue.update(state, [[a > .05, 'whoosh', { gain: .5 }], [b > .05, 'shimmer', { gain: .5 }]]); if (state.dt > 0) ctx.audio.param('hum', .12 + .15 * f); },
    render(target, state) { const e = kit.ease(state.p[2] ?? 0), f = U.uFront.value, by = l => l[U.uA.value] + (l[U.uB.value] - l[U.uA.value]) * f; W.render(target, state, { shafts: .05 * e, post: { exposure: by([.46, .92, .80, .78]), contrast: by([1.24, 1.12, 1.12, 1.16]), saturation: 1.06, bloom: by([.22, .45, .45, .32]) } }); } };
}
