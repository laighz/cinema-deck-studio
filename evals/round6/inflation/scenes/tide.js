// The peak. Prices as water in a concrete shaft. 1 unit of height = 1 / 0.14 points of the price index (2015 = 100 stands at y = 0).
// Painted lines: April 2021, October 2022, November 2026. Beat 1: the pipe runs thick and the water climbs from the first line to the second.
// Beat 2: the pipe is turned down and the water still climbs to the third. Beat 3: from above, a lamp under water finds the first line, five
// metres down. Beat 4: a new line a little higher lights up: the target is a rise, not zero.
// options: i21, i22, i26 (index values), peak, now (rates in percent; the pipe's cross section follows them)
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats);
  const H = i => (i - 100) * .14, Y21 = H(o.i21 ?? 110.1), Y22 = H(o.i22 ?? 126.2), Y26 = H(o.i26 ?? 144.5), YN = H((o.i26 ?? 144.5) * 1.02);
  const THICK = .36, THIN = THICK * Math.sqrt((o.now ?? 3.6) / (o.peak ?? 11.1));
  const txt = kit.canvas(1024, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.font = '700 96px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle';
    ['April 2021', 'October 2022', 'November 2026', '+2 % a year'].forEach((t, i) => g.fillText(t, 8, 64 + 128 * i, 1008)); });
  txt.t.colorSpace = THREE.NoColorSpace;
  const U = { uLevel: { value: Y21 }, uPipe: { value: THICK }, uOn22: { value: 0 }, uOn26: { value: 0 }, uDeep: { value: 0 }, uNew: { value: 0 }, uFlow: { value: 0 }, uTurn: { value: 0 }, uLines: { value: new THREE.Vector4(Y21, Y22, Y26, YN) }, tTxt: txt.t };
  const W = kit.world(S, { quality: .6, uniforms: U, glsl: { map: `float map(vec3 p,float px,bool fine){ return 1e3; }`, world: `
    uniform float uLevel,uPipe,uDeep,uNew,uFlow,uTurn,uOn22,uOn26; uniform vec4 uLines; uniform sampler2D tTxt;
    const vec3 LAMP=vec3(1.2,11.5,-1.6); const vec3 MOUTH=vec3(5.4,9.6,-2.6);
    float text(vec2 q,float row){ if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 0.; return textureLod(tTxt,vec2(q.x,1.-(row+1.-q.y)*.25),1.).r; }
    /* a painted line with its name: y is the height on the wall, side -1 writes the name under the line */
    void mark(inout vec3 alb,inout vec3 glow,vec3 p,float y,float row,float side,float dash,vec3 col,float on){ float d=abs(p.y-y); float k=smoothstep(.055,.035,d)*step(-3.4,p.x)*step(p.x,5.2); if(dash>0.) k*=step(.35,fract(p.x*1.6));
      float h=.62; float base=side>0.?y+.12:y-.12-h; float t=text(vec2((p.x-.1)/(h*8.), (p.y-base)/h),row); float c=max(k,t); alb=mix(alb,col,c*on); glow+=col*c*on*.10; }
    float gMirror=0.; vec3 wallCol(vec3 p,vec3 n,out vec3 glow){ glow=vec3(0.); vec2 uv=abs(n.x)>.5?p.zy:abs(n.y)>.5?p.xz:p.xy;
      vec4 a=nz(vec3(uv*.55,1.)),b=nz(vec3(uv*3.1,4.)),c=nz(vec3(uv.x*2.4,uv.y*.16,7.)); vec3 alb=vec3(.23,.215,.19)*(.72+.55*a.x)*(.86+.28*b.y); alb*=1.-.32*smoothstep(.55,.85,c.z);
      float seam=min(abs(fract(uv.y/1.9)-.5)*1.9,abs(fract(uv.x/3.4)-.5)*3.4); alb*=mix(.5,1.,smoothstep(.0,.04,.95-seam>0.?abs(seam):seam)); vec2 hq=vec2(fract(uv.x/1.7)-.5,fract(uv.y/.95)-.5)*vec2(1.7,.95); alb*=mix(.45,1.,smoothstep(.05,.075,length(hq)+step(.5,h1(floor(uv.x/1.7)*7.+floor(uv.y/.95)))*.0));
      if(p.y<uLevel) alb*=vec3(.62,.72,.70);
      if(n.z>.5&&gMirror<.5){ mark(alb,glow,p,uLines.x,0.,1.,0.,vec3(.98,.70,.10),1.); mark(alb,glow,p,uLines.y,1.,1.,0.,vec3(.92,.90,.84),uOn22); mark(alb,glow,p,uLines.z,2.,-1.,0.,vec3(.92,.90,.84),uOn26); mark(alb,glow,p,uLines.w,3.,1.,1.,vec3(.98,.40,.16),uNew); }
      return alb; }
    vec3 light(vec3 p,vec3 n,vec3 alb){ vec3 l=LAMP-p; float r2=dot(l,l); l/=sqrt(r2); vec3 c=alb*(vec3(1.,.72,.45)*150.*max(dot(n,l),0.)*pow(sat(dot(-l,normalize(vec3(0.,-1.,-.35)))*.5+.55),3.)/(r2+14.)+vec3(.10,.16,.25)*(.55+.45*n.y));
      vec3 m=vec3(.6,uLines.x+.35,-2.6)-p; float q=dot(m,m); m/=sqrt(q); c+=alb*vec3(.35,.95,.90)*uDeep*26.*max(dot(n,m)*.75+.25,0.)/(q+3.); return c; }
    /* the inside of the shaft: walls at x = -6 and 6, back wall z = -4, floor y = -1.5, open above into the dark */
    vec4 shaft(vec3 ro,vec3 rd){ float t=200.; vec3 n=vec3(0.,0.,1.); float a;
      if(rd.z<0.){ a=(-4.-ro.z)/rd.z; if(a>0.&&a<t){ t=a; n=vec3(0.,0.,1.); } }
      if(rd.x<0.){ a=(-6.-ro.x)/rd.x; if(a>0.&&a<t){ t=a; n=vec3(1.,0.,0.); } } else if(rd.x>0.){ a=(6.-ro.x)/rd.x; if(a>0.&&a<t){ t=a; n=vec3(-1.,0.,0.); } }
      if(rd.y<0.){ a=(-1.5-ro.y)/rd.y; if(a>0.&&a<t){ t=a; n=vec3(0.,1.,0.); } }
      if(t>199.) return vec4(.004,.006,.010,200.);
      vec3 p=ro+rd*t; vec3 glow; vec3 alb=wallCol(p,n,glow); vec3 c=light(p,n,alb)+glow*(.4+step(p.y,uLevel-.4)*.9+uDeep*step(p.y,uLevel)*2.2);
      c*=1.-.45*exp(-min(min(p.x+6.,6.-p.x)*step(.5,abs(n.z))*1.+step(abs(n.z),.5)*(p.z+4.),9.)*1.4); c*=1.-.9*smoothstep(9.,16.,p.y); c*=mix(1.,mix(.22,1.,smoothstep(-4.5,1.5,p.x)),smoothstep(uLevel-.5,uLevel+1.5,p.y)); return vec4(c,t); }
    /* pipe, valve wheel and the falling stream */
    float gId;
    float thing(vec3 p){ vec3 q=p-MOUTH; float d=max(length(q.yz)-.52,-q.x); d=max(d,-(length(q.yz)-.42)); d=min(d,max(length(q.yz)-.66,abs(q.x-.14)-.14)); gId=1.;
      vec3 v=p-(MOUTH+vec3(.75,.95,0.)); v.xy*=1.; float a=atan(v.z,v.x)+uTurn; float wheel=length(vec2(length(v.xz)-.52,v.y))-.075; float spoke=max(length(vec2(length(v.xz)*sin(mod(a,1.5708)-.785),v.y))-.045,length(v.xz)-.52); float stem=max(length(v.xz)-.09,abs(v.y+.28)-.34); float w=min(min(wheel,spoke),stem); if(w<d){ d=w; gId=2.; }
      float fall=max(MOUTH.y-p.y,0.); float cx=MOUTH.x-min(sqrt(fall)*.42,1.35); float wob=(nz(vec3(p.y*2.2+uT*9.,1.,2.)).x-.5)*.10; float s=length(vec2(p.x-cx-wob,p.z-MOUTH.z-wob))-uPipe*(1.-.35*sat(fall/6.))*(.85+.3*nz(vec3(p.x*4.,p.y*1.6+uT*11.,p.z*4.)).y); s=max(s,max(p.y-MOUTH.y,uLevel-p.y)); s=max(s,p.x-MOUTH.x-.05); if(s<d&&uFlow>.5){ d=s; gId=3.; } return d; }
    float calm(){ vec2 uv=gl_FragCoord.xy/uRes; return 1.-.74*smoothstep(.76,.48,uv.x)*smoothstep(.55,.78,uv.y); }
    vec4 under(vec3 ro,vec3 rd,float px,float j){ vec4 h=shaft(ro,rd); float t=h.a; vec3 c=h.rgb; float tw=rd.y>0.?(uLevel-ro.y)/rd.y:1e4;
      if(tw<t){ vec3 p=ro+rd*tw; vec2 cx=vec2(MOUTH.x-1.35,MOUTH.z); float r=length(p.xz-cx); vec2 s=vec2(nz(vec3(p.xz*1.1+uT*.3,2.)).x-.5,nz(vec3(p.xz*1.1-uT*.25,9.)).y-.5)*.22+normalize(p.xz-cx+1e-4)*sin(r*6.-uT*8.)*exp(-r*.5)*.14; vec3 n=normalize(vec3(s.x,-1.,s.y));
        vec3 g=refract(rd,n,1.33); gMirror=1.; vec3 mir=vec3(.012,.085,.095)+shaft(p-vec3(0.,.002,0.),reflect(rd,n)).rgb*.12; gMirror=0.; c=dot(g,g)>.01?mix(shaft(p+vec3(0.,.002,0.),g).rgb*.8+vec3(.05,.2,.2),mir,sat(fresnel(dot(rd,-n),.04)*2.)):mir; c*=.7; c+=vec3(.6,.8,.75)*pow(sat(1.-r*.45),3.)*(.6+.8*nz(vec3(p.xz*6.,uT*4.)).x); t=tw; }
      vec3 T=exp(-vec3(.085,.030,.026)*t); c=c*T+vec3(.004,.040,.048)*(1.-T);
      float sh=0.; for(int i=0;i<12;i++){ float q=min(t,14.)*(float(i)+j)/12.; vec3 p=ro+rd*q; sh+=pow(nz(vec3((p.x+p.y*.25)*1.6,(p.z)*1.6,uT*.25)).x,4.)*exp(-(uLevel-p.y)*.35); } c+=vec3(.10,.28,.27)*sh*min(t,14.)/12.*.35;
      for(int i=0;i<3;i++){ float z=1.5+float(i)*2.1; vec3 p=(ro+rd*z)*3.+vec3(uT*.05,-uT*.06,0.); vec3 g=floor(p); vec3 f=fract(p)-.5; vec2 k=h2(g.xy+g.z*17.)-.5; c+=vec3(.12,.2,.2)*smoothstep(.05,.0,length(f.xy-k*.7))*step(.7,h1(g.x+g.z*5.)); }
      return vec4(c*calm(),t); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ if(ro.y<uLevel) return under(ro,rd,px,j); vec4 back=shaft(ro,rd); vec3 c=back.rgb; float t=back.a;
      float tw=rd.y<0.?(uLevel-ro.y)/rd.y:-1.;
      if(tw>0.&&tw<t){ vec3 p=ro+rd*tw; vec2 cx=vec2(MOUTH.x-min(sqrt(max(MOUTH.y-uLevel,0.))*.42,1.35),MOUTH.z); float r=length(p.xz-cx); float wave=sin(r*7.-uT*9.)*exp(-r*.7)*uPipe*.55*uFlow*(1.-uDeep*.6);
        vec2 s=vec2(nz(vec3(p.xz*1.3+uT*.35,2.)).x-.5,nz(vec3(p.xz*1.3-uT*.30,9.)).y-.5)*.04+vec2(nz(vec3(p.xz*4.1-uT*.7,5.)).z-.5,nz(vec3(p.xz*4.1+uT*.6,3.)).w-.5)*.04*(1.-uDeep*.7)+normalize(p.xz-cx+1e-4)*wave*.16; vec3 n=normalize(vec3(-s.x,1.,-s.y));
        vec3 rr=reflect(rd,n); rr.y=abs(rr.y); gMirror=1.; vec3 rf=shaft(p+vec3(0.,.001,0.),rr).rgb; gMirror=0.; float lg=pow(max(dot(rr,normalize(LAMP-p)),0.),220.); rf+=vec3(1.,.75,.48)*lg*7.;
        vec3 g=refract(rd,n,.752); vec4 u=shaft(p-vec3(0.,.001,0.),g); vec3 T=exp(-vec3(.20,.085,.075)*u.a*(1.-uDeep*.45)); vec3 under=u.rgb*T+vec3(.006,.050,.056)*(1.-T)*(1.+uDeep*.7);
        float f=fresnel(dot(-rd,n),.03); c=mix(under,rf,sat(f*.9));
        float foam=smoothstep(uPipe*3.2,uPipe*.6,r+(nz(vec3(p.xz*5.,uT*3.)).x-.5)*.55)*uFlow; c=mix(c,vec3(.55,.62,.62),foam*.75);
        float edge=min(min(p.x+6.,6.-p.x),p.z+4.); c+=vec3(.25,.33,.33)*smoothstep(.12,.0,edge)*.7; t=tw; }
      /* the pipe and the stream in front */
      float s=.5; { vec3 q=ro-vec3(4.4,9.8,-2.6); }
      for(int i=0;i<64;i++){ vec3 p=ro+rd*s; float d=thing(p); if(d<max(px*s,.004)) break; s+=max(d*.8,.01); if(s>t) break; }
      if(s<t){ vec3 p=ro+rd*s; float id=gId; vec2 e=vec2(.01,0.); vec3 n=normalize(vec3(thing(p+e.xyy)-thing(p-e.xyy),thing(p+e.yxy)-thing(p-e.yxy),thing(p+e.yyx)-thing(p-e.yyx))+1e-5); vec3 l=normalize(LAMP-p); float nl=max(dot(n,l),0.); float sp=pow(max(dot(reflect(rd,n),l),0.),40.);
        if(id<1.5) c=vec3(.10,.085,.07)*(nl*3.+.35)+vec3(1.,.75,.5)*sp*1.4; else if(id<2.5) c=vec3(.55,.035,.02)*(nl*3.4+.35)+vec3(1.,.8,.6)*sp*1.2; else { vec3 g=shaft(p,refract(rd,n,.76)).rgb; float str=nz(vec3(p.x*7.,p.y*2.+uT*14.,p.z*7.)).x; c=mix(g,vec3(.36,.50,.52),.45+.35*str)+vec3(1.,.9,.75)*sp*2.; } t=s; }
      /* lamp and its glow */
      c+=vec3(1.,.70,.42)*halo(ro,rd,LAMP,t)*.035;
      return vec4(c*calm(),t); }` } });
  W.sun(180, 40);
  const cue = kit.cues(); let beat = 0; const box = [new THREE.Box3(new THREE.Vector3(-1, Y21, -4), new THREE.Vector3(4.6, Y22 + 1, -2.6)), new THREE.Box3(new THREE.Vector3(-1, Y22, -4), new THREE.Vector3(4.6, Y26 + 1.4, -2.6)),
    new THREE.Box3(new THREE.Vector3(-.2, Y21 - .2, -4.01), new THREE.Vector3(4, Y21 + .8, -3.99)), new THREE.Box3(new THREE.Vector3(-1, Y26 - 1, -4), new THREE.Vector3(4.6, YN + 1, -2.6))];
  kit.hero(S, () => box[Math.max(0, Math.min(3, beat))]);
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) {
      const p = i => state.p[i] ?? 0, e = kit.ease; beat = state.beat;
      const up1 = e(Math.min(1, Math.max(0, (p(0) - .08) / .82))), up2 = e(Math.min(1, Math.max(0, (p(1) - .2) / .75))), turn = e(Math.min(1, p(1) / .22));
      U.uLevel.value = Y21 - .1 + (Y22 - Y21) * up1 + (Y26 - Y22) * up2; U.uPipe.value = THICK + (THIN - THICK) * turn; U.uTurn.value = turn * 5.5; U.uFlow.value = 1;
      U.uDeep.value = e(Math.min(1, Math.max(0, (p(2) - .2) / .5))) * (1 - .8 * e(p(3))); U.uOn22.value = e(Math.min(1, Math.max(0, (p(0) - .5) / .4))); U.uOn26.value = e(Math.min(1, Math.max(0, (p(1) - .55) / .4))); U.uNew.value = e(Math.min(1, Math.max(0, (p(3) - .4) / .4)));
      W.shots(state, [{ pos: [-.6, 6.4, 11.5], look: [-.5, 4.2, -4], fov: 48 }, { pos: [2.6, 9.0, 4.2], look: [1.6, 5.9, -4], fov: 48 }, { pos: [-.6, 2.9, 6.8], look: [-.3, 3.6, -4], fov: 50 }, { pos: [-.4, 9.6, 8.8], look: [-.1, 6.0, -4], fov: 46 }], { sway: .006 });
      caps.update(state);
      cue.update(state, [[p(0) > .05, 'gust', { gain: .6 }], [p(1) > .04, 'creak', { gain: .7 }], [p(1) > .2, 'tick', { gain: .4 }], [p(2) > .3, 'switch', { gain: .7 }], [p(3) > .45, 'shimmer', { gain: .5 }]]); },
    render(target, state) { W.render(target, state, { post: { exposure: 1.12, contrast: 1.1, saturation: 1.04, bloom: .35, vignette: .34 } }); } };
}
