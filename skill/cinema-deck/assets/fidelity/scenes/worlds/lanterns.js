// World "lanterns": one paper lantern on a black lake, then a crowd you can still count, then lights to the far shore.
// Technique: the things themselves are the only light. One lantern is modelled, the lake repeats it cell by cell with its own place,
// turn, flicker and fate; a ray walks from cell to cell, and where a lantern is smaller than a pixel its light is averaged.
// Fits claims about people and cases: one is a face, many are a number; a share of all (who goes out, who turns), one among millions.
// Beat 1 one lantern close up. Beat 2 the camera rises and `count` lanterns are lit around the first. Beat 3 they reach the
// mountains; the `share` goes out (or changes colour) one after the other. The first lantern always stays lit.
// options: count (lanterns lit at the end of beat 2, 20-1500), share (0..1 of all lanterns that change in beat 3), other ('out' or a
// hex colour they turn to), glow (hex colour of the light), turnBeat (beat in which the share changes, default 2)
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats), CELL = 1.5;
  const col = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
  const near = (CELL * Math.sqrt((o.count || 400) / Math.PI) + .15) * 1.025, U = { uReach: { value: .5 }, uTurn: { value: 0 } };
  const W = kit.world(S, { uniforms: { ...U, uShare: o.share || 0, uGlow: col(o.glow || '#ffb066'), uOther: !o.other || o.other === 'out' ? new THREE.Vector3() : col(o.other) }, glsl: { map: `
    uniform float uReach,uTurn,uShare; uniform vec3 uGlow,uOther; const float C=1.5,TOP=.56;
    float row(float z){ return z==0.?0.:h1(z*7.3+2.)*C; }                                                     // rows are shifted, so no grid shows
    vec2 cellAt(vec2 p){ float z=floor(p.y/C+.5); return vec2(floor((p.x-row(z))/C+.5),z); }
    vec2 seat(vec2 id){ float z=step(.5,dot(id,id)); vec2 h=h2(id+vec2(17.,43.)); return id*C+vec2(row(id.y),0.)+z*(h-.5)*C*.62+vec2(sin(uT*.21+h.x*40.),cos(uT*.17+h.y*40.))*.035; }
    // how bright this lantern burns, and what became of it (0 as before, 1 changed)
    vec2 fate(vec2 id){ float z=step(.5,dot(id,id)); vec2 h=h2(id*1.31+vec2(5.,71.)); float r=length(id)*C; float on=mix(1.,smoothstep(0.,1.,(uReach-r)/(.3+uReach*.05)),z); float c=z*step(h.x,uShare); c*=smoothstep(h.y*.8,h.y*.8+.2,uTurn); return vec2(on,c); }
    vec3 light(vec2 id){ vec2 f=fate(id); float h=h1(id.x*13.7+id.y*57.3); float k=.72+.28*nz(vec3(uT*1.7+h*30.,h*17.,3.)).x+.16*(h-.5); return mix(uGlow,uOther,f.y)*f.x*k; }
    float body(vec3 q,float px,out float part){ q.y-=.018*sin(uT*.8+q.x); float w=.150+.040*q.y; vec3 a=abs(q); float raft=box(q-vec3(0.,.035,0.),vec3(.205,.022,.205),.008); float edgeW=max(a.x,a.z); float wr=px<.012?((nz(q*vec3(14.,9.,14.)).x-.5)*.006+(nz(q*vec3(5.,3.,5.)+4.).y-.5)*.012)*smoothstep(0.,.05,w-min(a.x,a.z)):0.;
      float shell=max(abs(box2(q.xz,vec2(w-.01))-.01+wr)-.0035,abs(q.y-.285)-.225); vec2 e=vec2(a.x-w,a.z-w); float post=max(length(e+.002)-.0065,abs(q.y-.285)-.235); float hoop=length(vec2(max(abs(edgeW-w)-.004,0.),abs(abs(q.y-.285)-.226)))-.0055; float d=shell; part=0.; float f=min(post,hoop); if(f<d){ d=f; part=1.; } if(raft<d){ d=raft; part=2.; } float cn=disc(q-vec3(0.,.085,0.),.032,.03); if(cn<d){ d=cn; part=3.; } return d*.85; }
    float gP; float map(vec3 p,float px,bool fine){ vec2 id=cellAt(p.xz); vec2 c=seat(id); vec3 q=vec3(p.x-c.x,p.y,p.z-c.y); q.xz=rot(h1(id.x*3.+id.y*11.+.7)*6.28*step(.5,dot(id,id))+1.12)*q.xz; return body(q,px,gP); }`,
  world: `
    const vec3 LAMP=vec3(3.2);
    float ridge(float a,float s,float f){ float h=nz(vec3(a*f,s,1.)).x*.55+nz(vec3(a*f*2.7,s,4.)).y*.28+nz(vec3(a*f*7.,s,9.)).z*.12+nz(vec3(a*f*21.,s,2.)).x*.04; return h; }
    vec3 sky(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.030,.050,.088),vec3(.0035,.0068,.018),smoothstep(0.,.42,y)); float az=atan(d.x,-d.z); c+=vec3(.060,.036,.034)*exp(-y*9.)*exp(-pow((az+.35)*1.1,2.));
      vec3 g=d*210.; vec3 i=floor(g); float h=h1(dot(i,vec3(1.,57.,113.))); vec3 f=fract(g)-.5; c+=vec3(.75,.85,1.)*step(.985,h)*smoothstep(.34,.0,length(f))*.55*smoothstep(.04,.25,y)*(.4+.6*h1(h*91.));
      float lit=smoothstep(20.,400.,uReach); float m1=.020+.155*ridge(az,3.,1.9)*(.55+.45*sin(az*1.3+1.9)),m2=.004+.085*ridge(az,8.,3.1); float e=.0012; c=mix(c,vec3(.0115,.0190,.034)+uGlow*.010*lit*exp(-y*30.),smoothstep(e,-e,d.y-m1)); c=mix(c,vec3(.0035,.0062,.0115)+uGlow*.030*lit*exp(-y*60.),smoothstep(e,-e,d.y-m2)); return c; }
    // light a surface receives from the lanterns around it
    vec2 neighbour(vec3 p,vec3 n,vec2 id){ float s=0.; for(int k=0;k<4;k++){ vec2 e=cellAt(p.xz+C*vec2(k==0?1.:k==1?-1.:0.,k==2?1.:k==3?-1.:0.)); vec3 l=vec3(seat(e),.27).xzy-p; float r=dot(l,l); vec2 f=fate(e); s+=f.x*(1.-f.y)*max(dot(n,l)/sqrt(r),0.)/(r*3.+.3); } return vec2(s,0.); }
    // colour of a lantern where the ray meets it
    vec3 skin(vec3 p,vec3 rd,vec2 id,float px){ float k=map(p,px,true); float part=gP; vec2 c=seat(id); vec3 L=vec3(c.x,.155,c.y); vec3 li=light(id)*LAMP; vec3 v=p-L; float r2=dot(v,v); vec3 n=normal(p,max(px,.0012)); bool inside=dot(n,-v)>0.&&part<.5&&length(v.xz)<.26&&dot(n.xz,v.xz)<0.;
      float fib=.80+.40*nz(vec3(p.xz*31.,p.y*9.)).x*nz(p*47.).y+.18*nz(p*13.).z; float rib=1.-.30*exp(-pow((fract((p.y-.06)*13.4)-.5)*13.,2.)); float fall=.046/(.026+r2); if(part<.5){ float b=dot(v,rd); float D=length(v-rd*b); float hot=exp(-D*D*150.)*.55; vec3 s=li*(fall*fib*rib+hot); s*=mix(vec3(1.,.72,.45),vec3(1.),sat(fall*1.1)); s*=inside?1.35:1.; vec2 ne=neighbour(p,n,id); s+=uGlow*ne.x*.10; return mix(s,li*(.10+.26*smoothstep(.46,.12,p.y)),smoothstep(.04,.14,px)); }
      if(px>.12) return li*.05;
      if(part>2.5) return li*2.2; vec3 w=part<1.5?vec3(.10,.050,.026):vec3(.20,.115,.062)*(.6+.8*nz(vec3(p.x*40.,p.y*8.,p.z*6.)).x); vec2 ne=neighbour(p,n,id); float up=part>1.5?smoothstep(.0,.035,length(v.xz)-.165)*.25+step(length(v.xz),.17):.35; return w*(li*fall*.5*up*max(.25,dot(n,-v)/sqrt(r2))+uGlow*ne.x*.9+vec3(.006,.010,.018)*(.5+.5*n.y)); }
    // walk the ray through the cells of the crowd. returns light, distance; far cells as an average
    vec4 crowd(vec3 ro,vec3 rd,float t0,float t1,float px,int n,out vec3 mist){ mist=vec3(0.); float t=max(t0,ro.y>TOP?(TOP-ro.y)/min(rd.y,-1e-5):0.); if(ro.y>TOP&&rd.y>=0.) return vec4(0.,0.,0.,-1.); if(rd.y>0.) t1=min(t1,(TOP-ro.y)/rd.y); float edge=uReach+C;
      for(int i=0;i<n;i++){ if(t>t1||px*t>.34) break; vec3 p=ro+rd*(t+.002); vec2 id=cellAt(p.xz); vec2 far=((id+.5*sign(rd.xz))*C+vec2(row(id.y),0.)-p.xz)/(rd.xz+vec2(1e-7)); float te=t+max(min(far.x,far.y),.0)+.004; if(length(id)*C<edge||dot(id,id)<.5){ vec2 c=seat(id); vec3 L=vec3(c.x,.27,c.y)-ro; float b=dot(L,rd); float D=length(L-rd*b); vec2 f=fate(id); vec3 li=f.x>.001?light(id):vec3(0.);
          if(D<.37&&b>0.&&f.x>.001){ float s=max(t,b-.38); for(int k=0;k<26;k++){ float d=map(ro+rd*s,px*s,true); if(d<clamp(px*s*.5,.0006,.022)) break; s+=d; if(s>b+.38||s>t1) break; } if(s<min(b+.38,t1)) return vec4(skin(ro+rd*s,rd,id,px*s),s); }
          if(b>0.&&b<t1+.5) mist+=li*(.0075*exp(-D*2.6)/(D+.10)); }
        t=te; }
      return vec4(0.,0.,0.,-1.); }
    // light of all lanterns too small to draw, for a ray that crosses the layer of lanterns at distance t
    vec3 mass(vec3 p,vec3 rd,float t){ float r=length(p.xz); float on=smoothstep(0.,1.,(uReach-r)/(.3+uReach*.05)); float tau=.136/(C*C)*TOP/max(abs(rd.y),.004); float tw=.35+1.3*nz(vec3(p.xz*vec2(.55,.16),uT*.3)).x*nz(vec3(p.xz*.05,2.)).y*2.+2.6*step(.86,h1(dot(floor(gl_FragCoord.xy*vec2(.8,1.)),vec2(1.,317.)))); float who=step(h1(dot(floor(gl_FragCoord.xy*vec2(.8,1.)),vec2(7.,113.))),uShare*uTurn); return mix(uGlow,uOther,mix(uShare*uTurn,who,.75))*LAMP*.155*(1.-exp(-tau*.8))*on*tw*exp(-t*.0016); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=430.; float tw=rd.y<-1e-4?-ro.y/rd.y:1e6; bool wet=tw<far; vec3 mi,c; vec4 h=crowd(ro,rd,.05,min(tw,far),px,54,mi); float t; 
      if(h.w>0.){ c=h.rgb; t=h.w; }
      else if(wet){ t=tw; vec3 p=ro+rd*t; float lod=smoothstep(.02,.5,px*t); vec4 a=nz(vec3(p.xz*1.15+uT*vec2(.05,.03),uT*.12)),b=nz(vec3(p.xz*vec2(3.7,4.3)-uT*.06,uT*.2)); vec2 s=(a.xy-.5)*.075+(b.zw-.5)*.045*(1.-lod); vec2 q=p.xz-seat(cellAt(p.xz)); float rr=length(q); s+=q/max(rr,.05)*sin(rr*34.-uT*2.2)*.018*exp(-rr*3.2)*(1.-lod);      // slow rings from the raft
        s+=(h2(gl_FragCoord.xy+uFr*7.)-.5)*(.030+.075*lod); vec3 n=normalize(vec3(s.x,1.,s.y)); vec3 r=reflect(rd,n); r.y=max(r.y,.004); r=normalize(r); float f=.025+.975*pow(1.-max(dot(-rd,n),0.),5.); f=mix(f,.30,.18); vec3 m2; vec4 g=crowd(p+vec3(0.,.002,0.),r,.0,60.,.0022+lod*.01,16,m2); c=(g.w>0.?g.rgb:sky(r)+m2)*f;
        vec2 id=cellAt(p.xz); vec3 w=vec3(0.); if(px*t<.12) for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=cellAt(p.xz+C*vec2(x,y)); vec2 e=p.xz-seat(k); w+=light(k)/(dot(e,e)*7.+.32); } c+=w*vec3(.030,.026,.022)*(.7+.6*a.z)+vec3(.0008,.0018,.0032);
        float k=smoothstep(.12,.33,px*t); c=mix(c,mass(p,rd,t)*(1.+f*1.0)+sky(r)*f*.6,k); }
      else { t=far; c=sky(rd); }
      // breath of mist over the water, lit by the crowd
      float L=min(t,far); float lay=abs(rd.y)>1e-4?min(L,3.5/abs(rd.y)):L; float on=smoothstep(8.,300.,uReach); if(h.w<0.) c=mix(c,vec3(.0085,.0125,.021)+mix(uGlow,uOther,uShare*uTurn*.8)*.050*on,(1.-exp(-max(lay-6.,0.)*.0062))*.85); c+=mi; return vec4(c,t); }` } });
  W.sun(180, 30);
  const cue = kit.cues(), tb = o.turnBeat ?? 2;
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { const a = kit.ease((state.p[1] ?? 0) * 1.05), b = kit.ease((state.p[2] ?? 0) * 1.3);
      W.u.uReach.value = .5 * Math.pow(near / .5, a) * Math.pow(640 / near, b); W.u.uTurn.value = kit.clamp(((state.p[tb] ?? 0) - .5) / .5);
      W.shots(state, [{ pos: [-.62, .66, 1.42], look: [-.20, .29, 0], fov: 38 }, { pos: [-7, 5, 13.5], look: [.3, .4, 0], fov: 46 }, { pos: [-15, 12, 31], look: [4, 1.2, -30], fov: 46 }], { sway: .015 }); caps.update(state);
      cue.update(state, [[(state.p[1] ?? 0) > .15, 'rise', { gain: .4 }], [(state.p[tb] ?? 0) > .55 && (o.share || 0) > 0, 'sub', { gain: .5 }]]); if (state.dt > 0) ctx.audio.param('wind', .12 + .2 * b); },
    render(target, state) { W.render(target, state, { post: { exposure: 1.25, contrast: 1.08, saturation: 1.06, bloom: .75, threshold: .8, vignette: .3, halation: .6 } }); } };
}
