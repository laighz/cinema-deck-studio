// Template "traced": a world that no camera could film, computed per pixel (references/traced-worlds.md).
// This one: layered sea stacks in a silt canyon. Beat 1 one lantern at night, beat 2 sunrise, beat 3 up to the top of the tall column.
// Keep the method, replace the world: map() is the shape, the colour block is the material, cams are the shots.
// Nothing here is a model or an image. One distance function gives the shape, 32^3 random bytes give all texture.
// Per pixel: march to the rock -> normal, occlusion, shadow -> layered stone and three-way light -> march again for mist.
// The picture is traced at reduced size with a shifting sub-pixel offset and accumulated over frames.
// options: sun [azimuth, elevation], mist (1), quality (.5 = share of the full resolution that is traced)
(ctx, spec) => {
  const { THREE, gfx, kit } = ctx, o = spec.options || {};
  const S = kit.stage({ palette: 'dusk', fov: 50, far: 900 });
  // ---- the only texture: 32^3 random RGBA bytes, smoothly interpolated
  const N = 32, bytes = new Uint8Array(N * N * N * 4); let seed = 9137;
  for (let i = 0; i < bytes.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; bytes[i] = seed >>> 24; }
  const vol = new THREE.Data3DTexture(bytes, N, N, N); vol.format = THREE.RGBAFormat; vol.minFilter = vol.magFilter = THREE.LinearFilter;
  vol.wrapS = vol.wrapT = vol.wrapR = THREE.RepeatWrapping; vol.unpackAlignment = 1; vol.needsUpdate = true;

  const cam = { uRo: { value: new THREE.Vector3() }, uX: { value: new THREE.Vector3() }, uY: { value: new THREE.Vector3() }, uZ: { value: new THREE.Vector3() } };
  const U = { uTop: { value: 0 }, tN: { value: vol }, uSun: { value: new THREE.Vector3() }, uDay: { value: 0 }, uLamp: { value: new THREE.Vector3(1.75, 1.75, 9) }, uLampI: { value: 0 }, uT: { value: 0 }, uMist: { value: o.mist ?? 1 },
    uJit: { value: new THREE.Vector2() }, uFr: { value: 0 }, ...cam };

  const WORLD = `
  uniform highp sampler3D tN; uniform vec3 uRo,uX,uY,uZ,uSun,uLamp; uniform float uTop,uDay,uLampI,uT,uMist,uFr; uniform vec2 uJit;
  vec4 nz(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(tN,(i+f+.5)/32.,0.); }
  float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
  float smax(float a,float b,float k){ return -smin(-a,-b,k); }
  // x, z, radius, height of each stack: placed by hand, because composition is not random
  const vec4 ST[9]=vec4[9](vec4(-9.5,3.,2.2,7.6),vec4(9.5,-3.,3.1,21.),vec4(-17.,-22.,3.6,17.),vec4(3.6,-24.,2.6,17.),vec4(21.,-34.,5.6,39.),vec4(-6.,-47.,4.0,27.),vec4(-29.,-60.,8.,52.),vec4(14.,-74.,5.2,36.),vec4(-1.,-108.,8.,58.));
  float gGround,gIron; vec3 gQ;
  float map(vec3 p,float px,bool fine){
    // bend space first: every straight line in the formulas below becomes a natural one
    vec3 n1=sin(p.yzx*vec3(.31,.23,.27)+vec3(1.,4.,2.)+1.2*sin(p.zxy*vec3(.17,.21,.13)));
    vec3 q=p+n1*vec3(.55,.18,.55)+sin(p.zxy*vec3(1.3,1.1,1.5)+n1.yzx*2.)*vec3(.11,.06,.11); gQ=q;
    float d=1e3;
    for(int i=0;i<9;i++){ vec4 s=ST[i]; vec2 v=q.xz-s.xy; float far=length(v)-s.z*2.; if(far>d) continue;
      float h=clamp(q.y/s.w,0.,1.); float a=float(i)*1.7;
      // waist and cap: soft layers wear back, hard layers stay out
      float r=s.z*(1.18-.62*h+.20*sin(h*9.+a)*h+.42*exp(-pow((h-.93)*9.,2.))+.55*exp(-h*9.));
      vec2 e=vec2(cos(a)*v.x+sin(a)*v.y,(cos(a)*v.y-sin(a)*v.x)*1.35); float k=length(e)-r; k=smax(k*.72,(q.y-s.w)*.8,s.z*.35); d=min(d,k); }
    // canyon walls
    float pk=nz(vec3(p.z*.045,p.x*.03,3.)).x*.65+nz(vec3(p.z*.13,p.x*.09,8.)).y*.35;
    float w=(38.+7.*sin(p.z*.045)+q.y*.35-abs(q.x+4.))*.72; w=smax(w,(q.y-16.-46.*pk)*.6,3.); d=smin(d,w,1.5);
    if(d<1.7){ // erosion only where a ray can see it
      vec4 a=nz(q*vec3(.42,.13,.42)); vec4 b=nz(q*vec3(.95,.2,.95)+5.);
      float e=(abs(a.x-.5)-.21)*1.5+(abs(b.x-.5)-.21)*.8;                                   // vertical cracks and flutes
      float bed=nz(vec3(q.x*.09,q.y*1.05+n1.z*.7,q.z*.09)).y; float hard=smoothstep(.40,.58,bed); e+=(hard-.5)*.42;    // benches
      if(fine){ float am=.34,fr=2.3; for(int i=0;i<4;i++){ float f=1.-smoothstep(.3,.85,px*fr); if(f<=0.) break; vec4 n=nz(vec3(q.x*fr,q.y*fr*(i<2?.16:.4),q.z*fr)+float(i)*5.3); e+=(abs(n.x-.5)-.21)*am*f*(.45+.55*hard); fr*=2.2; am*=.5; }
        e+=(nz(vec3(q.x*.2,q.y*7.,q.z*.2)).z-.5)*.05*(1.-smoothstep(.03,.10,px)); }
      d+=e*smoothstep(1.7,.8,d); }
    // the ground: silt terraces with ripples
    float g=p.y-.25-.55*nz(vec3(p.xz*.07,2.)).x-.16*nz(vec3(p.xz*.3,6.)).y; if(fine) g-=(.5+.5*sin(p.x*3.2+p.z*1.4+3.*nz(vec3(p.xz*.35,1.)).x*3.))*.035*(1.-smoothstep(.1,.5,px));
    g*=.8; gGround=smoothstep(.35,-.05,g-d); d=smin(d,g,.9);
    // the lantern hangs on a bent iron rod
    vec3 l=p-uLamp; float rod=1e3; if(dot(l,l)<9.){ rod=length(vec2(length(l.xz-vec2(.34,0.))-0.,max(max(l.y-.34,0.),0.)))-.022; vec2 b=vec2(l.x-.17,l.y-.34); rod=min(rod,length(vec2(length(b)-.17,l.z))-.018+step(b.y,0.)*max(-b.y,0.)); float cg=max(abs(l.y)-.15,length(l.xz)-.085); cg=max(cg,-(length(l.xz)-.070)); float an=atan(l.z,l.x); cg=max(cg,.012-abs(sin(an*2.))*-.0-.0); float bars=max(abs(l.y)-.14,abs(length(l.xz)-.08)-.006); bars=max(bars,(abs(fract(an*.6366+.5)-.5)-.10)*.08); float lid=max(abs(l.y-.17)-.03,length(l.xz)-.10+max(l.y-.17,0.)*2.); float foot=max(abs(l.y+.155)-.018,length(l.xz)-.095); rod=min(rod,min(bars,min(lid,foot))); }
    gIron=step(rod,d); return min(d,rod*.8); }
  vec3 nrm(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e,e,true)+k.yyx*map(p+k.yyx*e,e,true)+k.yxy*map(p+k.yxy*e,e,true)+k.xxx*map(p+k.xxx*e,e,true)); }
  // the colour of air depends on how much of it you look through, and on where the sun is
  vec3 air(vec3 rd,float k){ float s=max(dot(rd,uSun),0.);
    vec3 near=vec3(.018,.070,.135), mid=mix(vec3(.070,.200,.290),vec3(.46,.235,.215),smoothstep(.35,.97,s)), far=mix(vec3(.23,.39,.45),vec3(.98,.56,.30),smoothstep(.62,1.,s));
    far=mix(far,vec3(.16,.31,.47),smoothstep(.12,.7,rd.y)*.7);
    vec3 night=vec3(.0032,.0058,.0110)*(1.-.5*k); return mix(night,mix(mix(near,mid,smoothstep(0.,.45,k)),far,smoothstep(.35,1.,k)),uDay*uDay); }
  vec3 sunC(){ return vec3(1.,.55,.26)*12.*uDay*uDay; }
  float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;

  const trace = gfx.pass(WORLD + `
  void main(){ vec2 uv=(gl_FragCoord.xy+uJit)/uRes*2.-1.; vec3 rd=normalize(uZ+uX*uv.x+uY*uv.y), ro=uRo; float px=length(uY)*2./uRes.y*.8; float j=fract(ign(gl_FragCoord.xy)+uFr*.618034);
    const float FAR=260.; float t=.05+.1*j,d=1.; for(int i=0;i<118;i++){ d=map(ro+rd*t,px*t,true); if(d<px*t*.8||t>FAR) break; t+=d*(.68+.24*smoothstep(1.,6.,d)); }
    bool hit=t<FAR; vec3 c;
    if(hit){ vec3 p=ro+rd*t; vec3 n=nrm(p,max(px*t*1.1,.004)); float ground=gGround, iron=gIron; vec3 q=gQ;
      float ao=0.; for(int k=1;k<=3;k++){ float h=.22*float(k*k); ao+=clamp(map(p+n*h,px*t*4.,false)/h*1.3,0.,1.); } ao/=3.; ao*=.12+.88*ao;
      float nl=dot(n,uSun), sh=0.; if(uDay>.02&&nl>-.1){ sh=1.; float st=.08+.25*j; for(int k=0;k<18;k++){ float h=map(p+n*.06+uSun*st,px*t*6.,false); sh=min(sh,11.*h/st); if(sh<.01||st>90.) break; st+=clamp(h,.12+st*.05,9.); } sh=clamp(sh,0.,1.); sh=sh*sh*(3.-2.*sh); }
      // stone: colour follows the same bent height as the relief, so stripes and ledges belong together
      vec4 a=nz(vec3(q.x*.07,q.y*.62,q.z*.07)), b=nz(vec3(q.x*.16,q.y*2.9,q.z*.16)); float u=a.x*.62+b.y*.38;
      vec3 rock=mix(vec3(.10,.115,.125),vec3(.40,.25,.16),smoothstep(.26,.56,u)); rock=mix(rock,vec3(.66,.53,.38),smoothstep(.58,.78,u)); rock=mix(rock,vec3(.17,.25,.23),.65*smoothstep(.55,.8,a.z));
      float moss=smoothstep(.55,.9,n.y+.35*(b.w-.5))*(1.-ground); rock=mix(rock,vec3(.13,.19,.075),moss*.85);
      vec3 silt=mix(vec3(.16,.15,.145),vec3(.36,.335,.31),nz(vec3(p.xz*.5,3.)).x); vec3 alb=mix(mix(rock,silt,ground),vec3(.035,.030,.026),iron); ground*=1.-iron;
      float df=max(nl,0.);
      vec3 amb=(.5+.5*n.y)*vec3(.075,.200,.390)+(.5-.5*n.y)*vec3(.30,.15,.09)*.55+max(dot(n,normalize(vec3(uSun.x,.1,uSun.z))),0.)*vec3(.62,.33,.17)*.40+max(dot(n,vec3(.6,.3,.74)),0.)*vec3(.040,.110,.170);
      c=alb*(df*sh*sunC()+ao*amb*uDay*uDay*.88);
      c+=alb*sh*vec3(1.,.25,.08)*smoothstep(0.,.3,df)*smoothstep(.7,.2,df)*2.*uDay;                      // the turn from light to shadow glows warm
      c+=alb*ao*vec3(.0034,.0060,.0115)*(.3+.7*n.y)*(1.-uDay);                                            // night sky
      float wet=ground*smoothstep(.62,.35,nz(vec3(p.xz*.09,4.)).x); vec3 rf=reflect(rd,n); rf.y=abs(rf.y); float fr=.03+.97*pow(1.-max(dot(-rd,n),0.),5.); c=mix(c,air(rf,.9)+sunC()*.5*pow(max(dot(rf,uSun),0.),60.)*sh,wet*fr*.85);
      // beat 3: a film of light on the cap of the tall column
      if(uTop>.001){ vec2 cv=p.xz-vec2(9.5,-3.); c+=vec3(1.,.62,.24)*uTop*(.35+.65*nz(p*2.6).x)*1.5*smoothstep(4.6,3.2,length(cv))*smoothstep(.45,.85,n.y)*smoothstep(19.,20.2,p.y); }
      // lantern: inverse square, with a cheap shadow through the same distance function
      vec3 v=uLamp-p; float r2=dot(v,v),r=sqrt(r2); if(uLampI>.001&&r<26.){ vec3 l=v/r; float ls=1.,st=.15+.1*j; for(int k=0;k<10;k++){ if(st>r-.55) break; float h=map(p+n*.05+l*st,.05,false); ls=min(ls,9.*h/st); st+=clamp(h,.1,1.6); } c+=alb*vec3(1.,.50,.17)*uLampI*max(dot(n,l)*.85+.15,0.)*clamp(ls,0.,1.)/(r2+.25)*smoothstep(26.,12.,r); }
    } else { t=FAR; c=air(rd,1.); c+=vec3(30.,18.,9.)*smoothstep(.99935,.99968,dot(rd,uSun))*uDay*uDay; }
    // mist: a second march, dense low down, in drifting banks, thin above
    float T=1.; vec3 L=vec3(0.); float sd=max(dot(rd,uSun),0.); const int M=16; float prev=0.;
    for(int i=0;i<M;i++){ float f=(float(i)+j)/float(M), g=(float(i)+1.)/float(M); float ts=t*f*f, dt=t*g*g-prev; prev=t*g*g; vec3 p=ro+rd*ts;
      vec4 a=nz(p*vec3(.075,.16,.075)+vec3(uT*.030,-uT*.012,uT*.018)), b=nz(p*vec3(.21,.42,.21)+vec3(uT*.05,0.,3.)); float m=a.x*.62+b.y*.38;
      float low=exp(-max(p.y,0.)*.36)*smoothstep(.28,.72,m+.06)*.20*smoothstep(3.,20.,ts);
      float bank=(exp(-pow((p.y-8.-4.*a.z)*.42,2.))+.8*exp(-pow((p.y-20.-5.*a.w)*.25,2.)))*smoothstep(.47,.64,m)*.30*smoothstep(12.,40.,ts);
      float den=(.0030+.0085*smoothstep(8.,60.,ts)+low+bank)*uMist; float ex=exp(-den*dt); float k=1.-exp(-ts*.021);
      vec3 s=air(rd,k)+(vec3(1.05,.52,.24)*pow(sd,6.)*.30+vec3(2.6,1.35,.62)*pow(sd,48.)*.55)*uDay*uDay*smoothstep(4.,60.,ts)+sunC()*(low+bank)*.10*(.25+pow(sd,3.));
      L+=T*(1.-ex)*s; T*=ex; }
    c=c*T+L; if(!hit) c+=vec3(8.,4.8,2.4)*smoothstep(.99925,.99968,dot(rd,uSun))*uDay*uDay*(.25+.75*T);
    // glow around the lantern: light scattered along the ray has an exact formula, no steps needed
    { vec3 q=ro-uLamp; float b=dot(q,rd), D=sqrt(max(dot(q,q)-b*b,.004)); float s=(atan((t+b)/D)-atan(b/D))/D; c+=vec3(1.,.46,.14)*uLampI*.0045*s*(.7+.6*nz(uRo*.2+rd*4.+uT*.05).x); float z=-b; if(z>0.&&z<t) c+=vec3(6.,3.4,1.4)*uLampI*.10*exp(-D*D*900.); }
    o=vec4(max(c,0.),t); }`, U);

  // accumulate: reproject last frame, clamp it to the colours around the new sample, blend in a little of the new one
  const prev = { pRo: { value: new THREE.Vector3() }, pX: { value: new THREE.Vector3() }, pY: { value: new THREE.Vector3() }, pZ: { value: new THREE.Vector3() } };
  const gather = gfx.pass(`uniform sampler2D tC,tH; uniform vec2 uJit,uLow; uniform vec3 uRo,uX,uY,uZ,pRo,pX,pY,pZ; uniform float uFresh;
    vec3 f(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 g(vec3 c){ return c/max(1e-3,1.-max(c.r,max(c.g,c.b))); }
    void main(){ vec2 l=vUv*uLow-uJit-.5; ivec2 ip=ivec2(floor(l+.5)), mx=ivec2(uLow)-1; vec3 a=vec3(0.),m1=a,m2=a; float w=0.,best=0.,t=1e9;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 q=clamp(ip+ivec2(x,y),ivec2(0),mx); vec4 s=texelFetch(tC,q,0); vec3 c=f(s.rgb); vec2 e=vec2(ip+ivec2(x,y))-l; float k=exp(-dot(e,e)*2.2); a+=c*k; w+=k; m1+=c; m2+=c*c; best=max(best,exp(-dot(e,e)*4.5)); if(abs(x)+abs(y)<2) t=min(t,s.a); }
      a/=w; m1/=9.; m2/=9.; vec3 sg=sqrt(max(m2-m1*m1,0.)); vec2 n=vUv*2.-1.; vec3 P=uRo+normalize(uZ+uX*n.x+uY*n.y)*t-pRo; float z=dot(P,pZ); vec2 u=vec2(dot(P,pX)/dot(pX,pX),dot(P,pY)/dot(pY,pY))/max(z,1e-4)*.5+.5;
      if(uFresh>.5||z<=0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))){ o=vec4(g(a),t); return; }
      vec3 h=clamp(f(texture(tH,u).rgb),m1-sg*1.4,m1+sg*1.4); o=vec4(g(mix(h,a,mix(.03,.17,best))),t); }`, { tC: null, tH: null, uLow: new THREE.Vector2(), uFresh: 1, uJit: U.uJit, ...cam, ...prev });
  // light shafts: what is bright near the sun is smeared away from it
  const shafts = gfx.pass(`uniform sampler2D tA; uniform vec2 uS; void main(){ vec3 c=vec3(0.); float w=0.; vec2 d=(uS-vUv)*.85; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    for(int i=0;i<26;i++){ float f=(float(i)+j)/26.,k=exp(-f*1.6); vec2 u=vUv+d*f; vec3 s=min(texture(tA,u).rgb,vec3(8.)); s*=smoothstep(.7,2.2,max(s.r,s.g)); c+=s*k*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5); w+=k; } o=vec4(c/w,1.); }`, { tA: null, uS: new THREE.Vector2() });
  const join = gfx.pass(`uniform sampler2D tA,tR; uniform float uK; uniform vec2 uPx; vec3 f(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 g3(vec3 c){ return c/max(1e-3,1.-max(c.r,max(c.g,c.b))); }
    // steeper edges after tracing at half size: away from the mean of the four neighbours, but hardly out of their range, so grain does not grow
    vec3 crisp(){ vec2 e=1./uRes; vec3 c=f(texture(tA,vUv).rgb),n=f(texture(tA,vUv+vec2(0.,e.y)).rgb),s=f(texture(tA,vUv-vec2(0.,e.y)).rgb),l=f(texture(tA,vUv-vec2(e.x,0.)).rgb),r=f(texture(tA,vUv+vec2(e.x,0.)).rgb);
      vec3 lo=min(c,min(min(n,s),min(l,r))),hi=max(c,max(max(n,s),max(l,r))),m=(hi-lo)*.1; return g3(clamp(c+(c-(n+s+l+r)*.25)*1.6,max(lo-m,0.),min(hi+m,.999))); }
    void main(){ vec3 r=vec3(0.); float w=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ float g=exp(-float(x*x+y*y)*.35); r+=texture(tR,vUv+vec2(x,y)*uPx).rgb*g; w+=g; } o=vec4(crisp()+r/w*uK,1.); }`, { tA: null, tR: null, uK: 0, uPx: new THREE.Vector2() });

  const low = gfx.target({ scale: o.quality ?? .5, filter: THREE.NearestFilter }), hist = [gfx.target({}), gfx.target({})], ray = gfx.target({ scale: .25 }), out = gfx.target({});
  let cur = 0, fresh = true, frame = 0, last = -9;
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const step = () => {
    frame++; U.uFr.value = frame % 64; U.uJit.value.set(halton(frame % 32 + 1, 2) - .5, halton(frame % 32 + 1, 3) - .5); trace.render(low);
    gather.u.tC.value = low.texture; gather.u.tH.value = hist[cur].texture; gather.u.uLow.value.set(low.width, low.height); gather.u.uFresh.value = fresh ? 1 : 0; cur ^= 1; gather.render(hist[cur]); fresh = false;
    for (const [a, b] of [['pRo', 'uRo'], ['pX', 'uX'], ['pY', 'uY'], ['pZ', 'uZ']]) prev[a].value.copy(cam[b].value);
  };
  const cams = [ // position, look, fov
    [[.4, 1.25, 13.4], [.75, 1.72, 9], 46], [[1.2, 2.3, 23], [-1.6, 8.2, -6], 60], [[4.2,23.4,9.5],[2.45,21.6,-3],54]];
  const caps = kit.captions(S, spec.beats), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), sunV = new THREE.Vector3();

  return {
    resize() { fresh = true; },
    update(state) {
      const k = ease(state.p[1] ?? 0), day = ease(((state.p[1] ?? 0) - .12) / .8), t = state.t, m = ctx.mouse || { x: 0, y: 0 };
      pos.set(...cams[0][0]).lerp(look.set(...cams[1][0]), k); look.set(...cams[0][1]).lerp(sunV.set(...cams[1][1]), k);
      const up = ease(state.p[2] ?? 0), to = new THREE.Vector3(...cams[2][0]); pos.lerp(to, up); look.lerp(to.set(...cams[2][1]), up); U.uTop.value = ease(((state.p[2] ?? 0) - .55) / .4);
      pos.x += .25 * Math.sin(t * .11) * (.3 + k) + (m.x || 0) * .4; pos.y += .10 * Math.sin(t * .17) * (.3 + k); pos.z -= Math.max(0, state.since ? state.since(1) - 9 : 0) * .05 * k;
      const fov = (cams[0][2] + (cams[1][2] - cams[0][2]) * k + (cams[2][2] - cams[1][2]) * up) * Math.PI / 360, asp = gfx.W / gfx.H, z = cam.uZ.value.copy(look).sub(pos).normalize();
      cam.uRo.value.copy(pos); cam.uX.value.set(-z.z, 0, z.x).normalize(); cam.uY.value.crossVectors(cam.uX.value, z).normalize().multiplyScalar(Math.tan(fov)); cam.uX.value.multiplyScalar(Math.tan(fov) * asp);
      const az = (o.sun?.[0] ?? 7) * Math.PI / 180, el = ((o.sun?.[1] ?? 10.5) * day - 1.5 * (1 - day)) * Math.PI / 180; U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
      U.uDay.value = day; U.uT.value = t; U.uLampI.value = 7 * ease((state.p[0] ?? 0) * 2) * (1 - .55 * day) * (1 + .05 * Math.sin(t * 9) + .04 * Math.sin(t * 5.3));
      S.shared.seconds.value = t; caps.update(state);
      if (state.dt > 0) { ctx.audio.param('wind', .2 + .4 * k); ctx.audio.param('hum', .08); }
    },
    render(target, state) {
      const jump = Math.abs(state.t - last) > .13 || state.t < last || fresh; last = state.t; if (jump) fresh = true;
      for (let i = 0; i < (!jump ? 1 : ctx.headless ? o.warm ?? 14 : gfx.still ? 6 : 2); i++) step();   // live, the frames after a cut finish the picture
      const h = hist[cur], s = U.uSun.value, zc = s.dot(cam.uZ.value), sx = s.dot(cam.uX.value) / cam.uX.value.lengthSq() / Math.max(zc, .01), sy = s.dot(cam.uY.value) / cam.uY.value.lengthSq() / Math.max(zc, .01), d = U.uDay.value;
      shafts.u.tA.value = h.texture; shafts.u.uS.value.set(sx * .5 + .5, sy * .5 + .5); shafts.render(ray);
      join.u.tA.value = h.texture; join.u.tR.value = ray.texture; join.u.uPx.value.set(1 / ray.width, 1 / ray.height); join.u.uK.value = .22 * d * (zc > 0 ? 1 : 0); join.render(out);
      S.present(out, target, { tone: 'aces', exposure: 1.0 - .22 * d, bloom: .7 - .3 * d, threshold: .6 + .6 * d, radius: .9, contrast: 1.06 + .16 * d, saturation: 1.12, vignette: .32, grain: .026, halation: .5, time: state.t });
    },
  };
}
