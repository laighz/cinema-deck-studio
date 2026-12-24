// World "scales": which side weighs more. Technique: one function says how much window light reaches a point; floor, walls, brass,
// dust and beams all ask it, so the room holds together. Beat 1 the empty side, beat 2 the second weight lands and the beam tips,
// beat 3 the camera goes down to the heavy pan. The iron's volume is proportional to the value.
// options: values [left, right], labels [left, right], sun [azimuth, elevation]
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats);
  const v = o.values || [1, 3], big = Math.max(...v), size = v.map(x => .30 * Math.cbrt(x / big));
  const U = { uTilt: { value: 0 }, uDrop: { value: 1 }, uSize: { value: new THREE.Vector2(...size) } };
  const W = kit.world(S, { dof: true, uniforms: U, glsl: { map: `
    uniform float uTilt,uDrop; uniform vec2 uSize; float gM;
    void put(inout float d,float e,float m){ if(e<d){ d=e; gM=m; } }
    vec3 arm(float s){ return vec3(s*1.18*cos(uTilt),2.36-s*1.18*sin(uTilt),0.); }
    float lump(vec3 p,float r){ p.y-=r*1.05; float d=disc(p,r*.82,r)-r*.12; d=smax(d,-(length(vec2(length(p.xz)-r*.90,p.y-r*.42))-r*.09),.02); float k=disc(p-vec3(0.,r*1.28,0.),r*.13,r*.2)-.01; k=smin(k,length((p-vec3(0.,r*1.62,0.))*vec3(1.,1.5,1.))-r*.36,.05*r/.3); return smin(d,k,.05*r/.3); }
    float pan(vec3 p,float s,float r,float lift){ vec3 a=arm(s); p-=a; float sw=.02*sin(uT*.9+s); p.xy=rot(sw)*p.xy; float d=1e3; float c=length(p-vec3(0.,-.55,0.))-1.05; if(c>.3) return c+.15;
      float an=atan(p.z,p.x); float k=floor(an/2.0944+.5)*2.0944; vec3 q=p; q.xz=rot(k)*q.xz; d=rod(q,vec3(0.,-.06,0.),vec3(.56,-1.18,0.),.009+.004*cos(q.y*70.)); d=min(d,length(p-vec3(0.,-.04,0.))-.035);
      vec3 b=p-vec3(0.,-.92,0.); float bowl=max(abs(length(b-vec3(0.,.42,0.))-.90)-.010,b.y+.26); bowl=smin(bowl,length(vec2(length(p.xz)-.595,p.y+1.18))-.016,.02); d=min(d,bowl); float e=lump(p-vec3(0.,-1.292+lift,0.),r); if(e<d){ gM=3.; return e; } gM=2.; return d*.8; }
    float map(vec3 p,float px,bool fine){ gM=0.; float d=p.y+1.25;                                                                                   // 0 floor boards
      float W1=min(p.z+3.4,min(p.x+4.6,4.2-p.x)); put(d,W1,1.);                                                                                    // 1 plaster
      put(d,-(dot(vec2(p.y-3.1,p.z+3.4),vec2(.82,-.57))),5.); { vec3 q=p; q.x=mod(q.x+.7,1.9)-.95; float b=max(abs(q.x)-.11,abs(dot(vec2(p.y-3.1,p.z+3.4),vec2(.82,-.57))+.10)-.13); put(d,b,4.); }
      float hole=box2(vec2(p.y-2.9,p.z-3.3),vec2(1.2)); if(p.x>3.5) { d=max(d,-max(hole,3.9-p.x)); put(d,max(max(hole-.09,-hole),abs(p.x-4.16)-.09),4.); put(d,max(min(abs(p.z-3.3),abs(p.y-2.9))-.03,max(hole,abs(p.x-4.2)-.03)),4.); }
      put(d,box(p-vec3(0.,-.11,0.),vec3(2.15,.055,.85),.015),4.); { vec3 q=p; q.xz=abs(q.xz)-vec2(1.95,.68); put(d,box(q-vec3(0.,-.7,0.),vec3(.06,.55,.06),.01),4.); }
      { vec3 q=p-vec3(-3.3,-.72,-2.5); q.xz=rot(.3)*q.xz; put(d,box(q,vec3(.62,.50,.45),.01)-(fine?.006*step(.5,fract(q.y*4.)):0.),4.); q-=vec3(.05,.72,0.); q.xz=rot(-.5)*q.xz; put(d,box(q,vec3(.40,.21,.30),.01),4.); }
      float s=length(p-vec3(0.,1.35,0.))-2.4; if(s<.3){ float m=box(p-vec3(0.,-.015,0.),vec3(.46,.04,.30),.02); float c=disc(p-vec3(0.,.05,0.),.24-.35*sat(p.y*2.),.05)-.02; c=smin(c,rod(p,vec3(0.,.1,0.),vec3(0.,2.30,0.),.038+.018*smoothstep(.06,0.,abs(p.y-1.1))+.03*exp(-p.y*5.)),.04); c=min(c,length(p-vec3(0.,1.10,0.))-.085); c=min(c,length(p-vec3(0.,2.62,0.))-.055); c=min(c,rod(p,vec3(0.,2.3,0.),vec3(0.,2.6,0.),.022)); put(d,m,4.); put(d,c,2.);
        vec3 q=p-vec3(0.,2.36,0.); q.xy=rot(-uTilt)*q.xy; float x=abs(q.x); float b=box(q-vec3(0.,.055*(1.-x*.8),0.),vec3(1.20,.030+.040*(1.-x/1.2),.018),.012); b=min(b,length(vec3(x-1.18,q.y,q.z))-.045); b=min(b,length(q)-.075); put(d,b,2.); float n=rod(q,vec3(0.),vec3(0.,-.62,.05),.008); put(d,n,2.);
        float g=gM; float e=pan(p,-1.,uSize.x,0.); if(e<d) d=e; else gM=g; g=gM; e=pan(p,1.,uSize.y,(1.-uDrop)*2.4); if(e<d) d=e; else gM=g; } else put(d,s+.6,2.);
      return d*.92; }`,
  world: `
    const vec3 SUN=vec3(1.,.72,.42)*11.; const vec3 WC=vec3(4.2,2.9,3.3);
    // the light of the window at a point: panes, bars, softer with distance
    float win(vec3 p){ float s=(4.2-p.x)/uSun.x; if(s<0.) return 0.; vec3 q=p+uSun*s; vec2 u=vec2(q.y-WC.y,q.z-WC.z); float w=.012+s*.010; float a=smoothstep(1.2+w,1.2-w,abs(u.x))*smoothstep(1.2+w,1.2-w,abs(u.y)); a*=smoothstep(.03-w,.03+w,abs(u.x))*smoothstep(.03-w,.03+w,abs(u.y)); return a*(.72+.28*nz(vec3(u*2.2,uT*.05)).x); }
    // sky from the window, and the glow of the lit floor
    vec3 fill(vec3 p,vec3 n){ vec3 d=WC-p; float r=dot(d,d); d/=sqrt(r); vec3 c=vec3(.42,.60,.92)*6.5*max(dot(n,d)*.75+.25,0.)*max(d.x,.05)/(r*.55+1.); vec3 f=vec3(4.2-uSun.x*((WC.y+1.25)/uSun.y),-1.2,WC.z-uSun.z*((WC.y+1.25)/uSun.y)); vec3 e=f-p; float q=dot(e,e); e/=sqrt(q); c+=vec3(1.,.55,.27)*3.2*max(dot(n,e)*.7+.3,0.)/(q*.6+1.4); return c+vec3(.030,.024,.022); }
    vec3 wood(vec3 p,vec3 q,float sc){ float g=nz(vec3(q.x*.7,q.y*9.,q.z*9.)*sc).x, f=nz(vec3(q.x*2.,q.y*46.,q.z*46.)*sc).y; return mix(vec3(.12,.058,.030),vec3(.42,.235,.125),g*.65+f*.35); }
    vec3 surf(vec3 p,vec3 n,out float gl){ float m=gM; gl=.0; if(m<.5){ float b=floor(p.z*3.6); vec3 a=wood(p,vec3(p.x+b*7.,p.z,b),1.)*mix(.7,1.15,h1(b+9.)); gl=.35; return a*mix(.25,1.,smoothstep(.0,.05,abs(fract(p.z*3.6)-.0))*smoothstep(1.,.95,fract(p.z*3.6))); } if(m<1.5) return vec3(.56,.49,.41)*(.72+.4*nz(p*1.3).x)*(.9+.2*nz(p*13.).y); if(m<2.5) return vec3(.88,.60,.26); if(m<3.5) return vec3(.085,.088,.094)*(1.+nz(p*30.).x); if(m<4.5){ gl=.5; return wood(p,abs(n.x)>.7?p.zyx:p,1.)*.85; } return vec3(.20,.13,.085)*(.7+.5*nz(vec3(p.x*8.,p.y,p.z)).x); }
    // what a surface mirrors: the room and the window. ro: how rough it is; the window gets edges as wide as the scatter at its distance, instead of one thrown direction per frame
    vec3 env(vec3 p,vec3 r,float ro){ vec3 c=fill(p+r*.8,-r)*vec3(.40,.31,.25); if(r.x>.01){ float s=(4.2-p.x)/r.x,w=.03+ro*s*.42; vec3 q=p+r*s-WC; float a=smoothstep(1.2+w,1.2-w,abs(q.y))*smoothstep(1.2+w,1.2-w,abs(q.z))*mix(smoothstep(.0,.06,abs(q.y))*smoothstep(.0,.06,abs(q.z)),.92,smoothstep(.04,.20,w))/(1.+w*w*.25); c+=a*vec3(1.5,1.6,1.8)*2.2; } return c; }
    vec3 lit(vec3 p,vec3 n,vec3 rd,float px,float j,bool full){ float gl; float m=gM; vec3 a=surf(p,n,gl); float ao=full?occlusion(p,n,.30):.6; float w=win(p+n*.02),nl=max(dot(n,uSun),0.); float sh=w*nl>.002?w*(full?shadow(p+n*.012,uSun,.02,4.2,20.,j):1.):0.;
      if(m>1.5&&m<3.5){ vec3 r=reflect(rd,n); vec3 F=m<2.5?a:vec3(.10); F+=(1.-F)*pow(1.-max(dot(-rd,n),0.),5.)*.7; float ro=m<2.5?.18:.34; vec3 h=normalize(uSun-rd); float q=ro*ro,dd=dot(n,h)*dot(n,h)*(q*q-1.)+1.; vec3 e=env(p,r,ro); return F*(e*ao+sh*SUN*min(q*q/(3.14*dd*dd),10.)*(m<2.5?.25:.035))+(m<2.5?a*.10:a)*(sh*SUN+fill(p,n)*ao); }
      vec3 c=a*(sh*SUN+fill(p,n)*ao); if(gl>0.){ vec3 r=reflect(rd,n); c+=env(p,r,.06)*fresnel(dot(-rd,n),.03)*gl*ao; } return c; }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=march(ro,rd,.05,14.,px,110,.9); vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t*.8,.001)); map(p,px*t,true); float m=gM; vec3 c;
      if(p.x>4.3||t>13.9){ c=vec3(1.5,1.6,1.8)*3.; } else { c=lit(p,n,rd,px,j,true); if(m>1.5&&m<2.5){ vec3 r=reflect(rd,n); float q=march(p+n*.02,r,.02,3.,.01,44,.9); if(q<3.){ vec3 s=p+n*.02+r*q; vec3 k=normal(s,.004); float off=map(s,.01,true); c=mix(c,lit(s,k,r,.01,j,false)*vec3(.88,.60,.26),.75*smoothstep(.04,.015,off)*smoothstep(2.6,1.2,q)); /* a ray that ran out of steps stands in the air and hit nothing. And far things are squeezed into less than a pixel by the bowl, a sunny table in the distance blinked along the rim: they fade */ } } }
      float L=0.; for(int i=0;i<22;i++){ vec3 q=ro+rd*t*(float(i)+j)/22.; float w=win(q); if(w>.01) L+=w*(.45+.75*nz(q*1.7+vec3(uT*.03,-uT*.02,0.)).x); } float g=dot(rd,uSun); c+=SUN*L*t/22.*.013*(.6+2.4*pow(sat(g*.5+.5),4.));
      for(int i=0;i<6;i++){ float z=.8+float(i)*.62; if(z>t) break; vec3 q=ro+rd*z; float w=win(q); if(w<.02) continue; vec3 s=q*7.+vec3(uT*.10,uT*.05,float(i)*3.); vec3 id=floor(s),f=fract(s)-.5; vec2 h=(h2(id.xy+id.z*31.)-.5)*.7; f.xy-=h; f.z-=(h1(id.x+id.y*7.+id.z*13.)-.5)*.6; float d=length(cross(f,rd)); c+=SUN*w*smoothstep(.032,.0,d)*step(.80,h1(dot(id,vec3(3.,51.,7.))))*.16; }
      return vec4(c,t); }` } });
  W.sun(o.sun?.[0] ?? 130, o.sun?.[1] ?? 17); W.lens.max = .014;
  const cue = kit.cues(), labels = (o.labels || []).map(t => kit.label(S, t, { size: 32, tint: '#ffeccc' })), lo = Math.min(...v) / big, max = .30 * (1 - lo), side = Math.sign(v[1] - v[0]) || 0;
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { const k = Math.max(0, Math.min(1, (state.p[1] ?? 0) * 1.6)), drop = Math.min(1, k * 2.2), swing = Math.max(0, (k - .42) / .58);
      const t = swing <= 0 ? 0 : 1 - Math.exp(-swing * 4.5) * Math.cos(swing * 9); U.uDrop.value = 1 - Math.pow(1 - drop, 2) * (1 - drop); U.uTilt.value = -.20 * (1 - t) + side * max * t;
      const tl = U.uTilt.value, at = q => [q * 1.18 * Math.cos(tl), 2.36 - q * 1.18 * Math.sin(tl), 0], h = at(side || 1);
      W.shots(state, [{ pos: [-2.1, 1.35, 5.3], look: [-.75, 1.50, 0], fov: 42 }, { pos: [-.6, 1.5, 5.2], look: [-.70, 1.42, 0], fov: 42 }, { pos: [h[0] - 1.3, h[1] - .72, 2.35], look: [h[0] - .62, h[1] - .74, 0], fov: 40 }]); caps.update(state);
      const e = kit.ease(state.p[2] ?? 0); W.lens.focus = 5.3 + (2.6 - 5.3) * e; W.lens.aperture = .035 + .035 * e;
      labels.forEach((l, i) => { const a = at(i ? 1 : -1); l.place([a[0], a[1] - 1.52, .3], i ? kit.smooth(k) : 1); });
      cue.update(state, [[k > .38, 'thud', { gain: .7 }], [k > .5, 'creak', { gain: .3 }]]); if (state.dt > 0) ctx.audio.param('room', .2); },
    render(target, state) { W.render(target, state, { post: { exposure: 1.05, contrast: 1.14, saturation: 1.05, bloom: .45, vignette: .34 } }); } };
}
