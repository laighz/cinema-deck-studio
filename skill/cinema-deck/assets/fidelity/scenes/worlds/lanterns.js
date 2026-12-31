// World "lanterns": one paper lantern beside a dark bank, then a crowd you can still count, then a river of lights to the far shore.
// Technique: the things themselves are the only light. One lantern is modelled, the lake repeats it cell by cell with its own place,
// turn, flicker and fate; a current (`density`) decides which cells are taken, so the crowd has a shape: a stream, knots, bays, stragglers.
// Where a lantern is smaller than a pixel its light becomes a fine grain. The bank with its grass and stones are library objects that
// the engine puts into the traced picture; the lantern lights them (kit.lamps).
// Fits claims about people and cases: one is a face, many are a number; a share of all (who goes out, who turns), one among millions.
// Beat 1 one lantern close up, and what its light reaches. Beat 2 the camera rises and about `count` lanterns are lit around the first.
// Beat 3 they reach the mountains; the `share` goes out (or changes colour) one after the other. The first lantern always stays lit.
// options: count (lanterns lit at the end of beat 2, 20-1500), share (0..1 of all lanterns that change in beat 3), other ('out' or a
// hex colour they turn to), glow (hex colour of the light), turnBeat (beat in which the share changes, default 2)
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats), CELL = 1.5;
  const col = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
  // the current: the same formula as `density` in the shader, summed up until `count` lanterns are reached
  const mid = z => 5.5 * Math.sin(z * .062) * kit.smooth(kit.clamp(z / 26)) + 44 * Math.sin(z * .0118 + .35) * kit.smooth(kit.clamp((z - 24) / 150)), shore = x => .62 + .34 * Math.sin(x * .55 + .9) + .5 * Math.sin(x * .17 + 2.1);
  const density = (x, y) => { const z = -y, w = 3.4 + 4.2 * kit.smooth(kit.clamp(z / 22)) + .13 * Math.max(0, z - 14), d = (x - mid(z)) / w, core = Math.exp(-d * d) * (.62 + .38 * Math.sin(z * .19 + Math.sin(x * .21) * 1.7)), bay = (a, b, q) => Math.exp(-((x - a) ** 2 + (z - b) ** 2 * .3) / (q * q)); return y > shore(x) - .42 ? 0 : kit.clamp(core * 1.15 + .07 + .20 * kit.smooth(kit.clamp((z - 14) / 40)) + .7 * (bay(-46, 96, 9) + bay(38, 150, 13) + bay(-88, 220, 18) + bay(104, 290, 24))); };
  const near = (() => { const want = o.count || 400, ring = []; for (let j = -90; j <= 1; j++) for (let i = -90; i <= 90; i++) ring.push([Math.hypot(i, j) * CELL, density(i * CELL, j * CELL)]); ring.sort((a, b) => a[0] - b[0]); let n = 0; for (const [d, k] of ring) { n += k; if (n >= want) return d * 1.04; } return 130; })(), U = { uReach: { value: .5 }, uTurn: { value: 0 } };
  const sea = kit.waves({ size: [13, 2.3], slope: [.05, .075], dir: 1.9, spread: 1.1 }), W = kit.world(S, { waves: sea, uniforms: { ...U, uShare: o.share || 0, uGlow: col(o.glow || '#ffb066'), uOther: !o.other || o.other === 'out' ? new THREE.Vector3() : col(o.other) }, glsl: { map: `
    uniform float uReach,uTurn,uShare; uniform vec3 uGlow,uOther; const float C=1.5,TOP=.56;
    float row(float z){ return z==0.?0.:h1(z*7.3+2.)*C; }                                                     // rows are shifted, so no grid shows
    vec2 cellAt(vec2 p){ float z=floor(p.y/C+.5); return vec2(floor((p.x-row(z))/C+.5),z); }
    vec2 seat(vec2 id){ float z=step(.5,dot(id,id)); vec2 h=h2(id+vec2(17.,43.)); return id*C+vec2(row(id.y),0.)+z*(h-.5)*C*.62+vec2(sin(uT*.21+h.x*40.),cos(uT*.17+h.y*40.))*.035; }
    float bay(vec2 q,vec2 c,float r){ q-=c; return exp(-(q.x*q.x+q.y*q.y*.3)/(r*r)); }
    float mid(float z){ return 5.5*sin(z*.062)*smoothstep(0.,26.,z)+44.*sin(z*.0118+.35)*smoothstep(24.,174.,z); }
    float shore(float x){ return .62+.34*sin(x*.55+.9)+.5*sin(x*.17+2.1); }
    // the current: which share of the places is taken here
    float density(vec2 p){ float z=-p.y; if(p.y>shore(p.x)-.42) return 0.; float d=(p.x-mid(z))/(3.4+4.2*smoothstep(0.,22.,z)+.13*max(0.,z-14.)); return sat(exp(-d*d)*(.62+.38*sin(z*.19+sin(p.x*.21)*1.7))*1.15+.07+.20*smoothstep(14.,54.,z)+.7*(bay(vec2(p.x,z),vec2(-46.,96.),9.)+bay(vec2(p.x,z),vec2(38.,150.),13.)+bay(vec2(p.x,z),vec2(-88.,220.),18.)+bay(vec2(p.x,z),vec2(104.,290.),24.))); }
    // how bright this lantern burns, and what became of it (0 as before, 1 changed)
    vec2 fate(vec2 id){ float z=step(.5,dot(id,id)); vec2 h=h2(id*1.31+vec2(5.,71.)); float r=length(id)*C; float on=mix(1.,smoothstep(0.,1.,(uReach-r)/(.3+uReach*.05)),z); on*=mix(1.,step(h1(id.x*5.3+id.y*91.7+3.),density(id*C)),z); float c=z*step(h.x,uShare); c*=smoothstep(h.y*.8,h.y*.8+.2,uTurn); return vec2(on,c); }
    vec3 light(vec2 id){ vec2 f=fate(id); float h=h1(id.x*13.7+id.y*57.3); float k=.72+.28*nz(vec3(uT*1.7+h*30.,h*17.,3.)).x+.16*(h-.5); return mix(uGlow,uOther,f.y)*f.x*k; }
    float body(vec3 q,float px,out float part){ q.y-=.018*sin(uT*.8+q.x); float w=.150+.040*q.y; vec3 a=abs(q); float raft=box(q-vec3(0.,.035,0.),vec3(.205,.022,.205),.008); float edgeW=max(a.x,a.z); float wr=px<.012?((nz(q*vec3(14.,9.,14.)).x-.5)*.006+(nz(q*vec3(5.,3.,5.)+4.).y-.5)*.012)*smoothstep(0.,.05,w-min(a.x,a.z)):0.;
      float shell=max(abs(box2(q.xz,vec2(w-.01))-.01+wr)-.0035,abs(q.y-.285)-.225); vec2 e=vec2(a.x-w,a.z-w); float post=max(length(e+.002)-.0065,abs(q.y-.285)-.235); float hoop=length(vec2(max(abs(edgeW-w)-.004,0.),abs(abs(q.y-.285)-.226)))-.0055; float d=shell; part=0.; float f=min(post,hoop); if(f<d){ d=f; part=1.; } if(raft<d){ d=raft; part=2.; } float cn=disc(q-vec3(0.,.085,0.),.032,.03); if(cn<d){ d=cn; part=3.; } return d*.85; }
    float gP; float map(vec3 p,float px,bool fine){ vec2 id=cellAt(p.xz); vec2 c=seat(id); vec3 q=vec3(p.x-c.x,p.y,p.z-c.y); q.xz=rot(h1(id.x*3.+id.y*11.+.7)*6.28*step(.5,dot(id,id))+1.12)*q.xz; return body(q,px,gP); }`,
  world: `
    const vec3 LAMP=vec3(3.2);
    float ridge(float a,float s,float f){ float h=nz(vec3(a*f,s,1.)).x*.55+nz(vec3(a*f*2.7,s,4.)).y*.28+nz(vec3(a*f*7.,s,9.)).z*.12+nz(vec3(a*f*21.,s,2.)).x*.04; return h; }
    vec3 sky(vec3 d){ float y=max(d.y,0.),az=atan(d.x,-d.z),w=exp(-pow((az-.46)*1.25,2.)); vec3 c=mix(vec3(.026,.043,.070),vec3(.0030,.0060,.0165),smoothstep(0.,.46,y)); c+=(vec3(.27,.125,.055)*exp(-y*17.)+vec3(.030,.050,.062)*exp(-y*6.))*w;   // the last light behind the hills
      vec2 q=d.xz/(y+.13)*vec2(.55,1.5); float n=nz(vec3(q*.9,uT*.006+3.)).x*.5+nz(vec3(q*2.1,uT*.008+7.)).y*.3+nz(vec3(q*4.7,9.)).z*.2; float k=smoothstep(.44,.70,n)*smoothstep(.015,.10,y); c=mix(c,vec3(.0050,.0078,.0140)+vec3(.145,.062,.032)*w*exp(-y*6.5)*(1.3-n),k*.88);
      vec3 g=d*210.; vec3 i=floor(g); float h=h1(dot(i,vec3(1.,57.,113.))); vec3 f=fract(g)-.5; c+=vec3(.75,.85,1.)*step(.985,h)*smoothstep(.34,.0,length(f))*.55*(1.-k)*smoothstep(.04,.25,y)*(.4+.6*h1(h*91.));
      float lit=smoothstep(20.,400.,uReach); float m1=.020+.155*ridge(az,3.,1.9)*(.55+.45*sin(az*1.3+1.9)),m2=.004+.085*ridge(az,8.,3.1); float e=.0012; c=mix(c,vec3(.0115,.0190,.034)+uGlow*.010*lit*exp(-y*30.),smoothstep(e,-e,d.y-m1)); c=mix(c,vec3(.0035,.0062,.0115)+uGlow*.010*lit*exp(-y*60.),smoothstep(e,-e,d.y-m2)); return c; }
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
    // light of all lanterns too small to draw, for a ray that crosses their layer at distance t: a fine grain whose dots stay in their place on
    // the lake and are about a pixel wide at every distance. Mean 1.
    float grain(vec2 p,vec2 w,out float who){ vec2 g=exp2(ceil(log2(max(w*vec2(2.1,1.5),vec2(C*.5))))), i=floor(p/g); float k=h1(dot(i,vec2(1.7,57.3))+g.x*3.1); vec2 q=(fract(p/g)-.5-(h2(i+g.x)-.5)*.55)*g/w; who=h1(dot(i,vec2(7.9,31.1))+g.y); return exp(-dot(q,q)*1.3)*k*k*k*k*g.x/w.x*g.y/w.y/(2.42*.2); }
    vec3 mass(vec3 p,vec3 rd,float t,float px){ float r=length(p.xz), up=max(abs(rd.y),.004); float on=smoothstep(0.,1.,(uReach-r)/(.3+uReach*.05))*density(p.xz); float tau=.136/(C*C)*TOP/up, who; float see=.55+.45*smoothstep(.055,.12,up); /* even at the horizon single lights stay: their mean is a pale sheet of ice, and lilac where two colours mix */ float g=mix(1.,min(grain(p.xz,px*t*vec2(1.,1./up),who),9.),see); float w=mix(uShare*uTurn,step(who,uShare*uTurn),.95*see);
      return mix(uGlow,uOther,w)*LAMP*.42*(1.-exp(-tau*.8))*on*(.16+.84*g)*(.75+.5*nz(vec3(p.xz*.13,uT*.3)).x)*exp(-t*.0012)*mix(.30,1.,smoothstep(.02,.11,up)); }
    // what lies under the first metres: pebbles on the lake bed, lit through the moving surface by the lanterns above. Water swallows red first
    vec3 floorOf(vec3 p,vec3 d,float fx){ float dp=max(.03,(shore(p.x)-p.z)*.24+.02); float s=dp/max(-d.y,.2); vec3 q=p+d*s; dp=max(.03,(shore(q.x)-q.z)*.24+.02); s=dp/max(-d.y,.2); q=p+d*s; if(s>3.) return vec3(0.);
      vec3 al=vec3(.20,.155,.11),nn=vec3(0.,1.,0.); float ao=.45; vec2 u=q.xz*9.; for(int o=0;o<2;o++){ vec2 b=floor(u); float best=9.; vec2 bi=b,bd=vec2(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=b+vec2(x,y),h=h2(k+float(o)*31.); vec2 e=(u-k-.15-.7*h)*rot(h.x*6.)*mix(vec2(1.),vec2(1.35,.85),h.y)/(.46+.30*h1(k.x*3.1+k.y*17.)); float r=dot(e,e); if(r<best){ best=r; bi=k; bd=e; } }
        if(best<1.){ float t=h1(bi.x*7.7+bi.y*23.1+float(o)); al=mix(mix(vec3(.16,.135,.11),vec3(.36,.31,.25),t),vec3(.26,.17,.115),step(.82,t))*(.72+.5*nz(vec3(u*1.9,t*9.)).x); nn=normalize(vec3(bd.x*.8,1.,bd.y*.8)); ao=.35+.65*sqrt(1.-best); break; } u=u*2.3+5.; }
      vec2 w=q.xz*1.25; float a=textureLod(tWb,w*.31,1.5).x-textureLod(tWb,WR*w*.23+.3,1.5).x; float net=.35+1.5*pow(1.-sat(abs(a)*70.),3.)+.5*pow(1.-sat(abs(a)*20.),2.);
      vec3 li=vec3(0.); vec2 id=cellAt(q.xz); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=cellAt(q.xz+C*vec2(x,y)); vec2 e=seat(k); vec3 l=vec3(e.x,.22,e.y)-q; float r=dot(l,l); float cover=smoothstep(.16,.36,length(q.xz-e)); li+=light(k)*max(dot(nn,l)/sqrt(r),0.)/(r*3.2+.25)*mix(.05,1.,cover)*exp(-(dp+s)*vec3(1.5,.62,.80)); }
      return al*ao*(li*net*1.9+vec3(.002,.0045,.006)*exp(-(dp+s)*2.)); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=430.; float tw=rd.y<-1e-4?-ro.y/rd.y:1e6; bool wet=tw<far; vec3 mi,c; vec4 h=crowd(ro,rd,.05,min(tw,far),px,54,mi); float t, dice=1.; 
      if(h.w>0.){ c=h.rgb; t=h.w; }
      else if(wet){ t=tw; vec3 p=ro+rd*t; float fx=px*t, lod=smoothstep(.02,.5,fx), v; vec2 e=normalize(rd.xz+vec2(1e-6)); vec2 s=ripple(p.xz,vec2(-e.y,e.x)*fx*.5,e*fx*.3/max(-rd.y,.015),v);
        float gust=mix(.30,1.25,smoothstep(.32,.66,nz(vec3(p.xz*vec2(.06,.17)+uT*.012,4.)).x)); s*=gust; v*=gust*gust; vec2 q=p.xz-seat(cellAt(p.xz)); float rr=length(q); s+=q/max(rr,.05)*sin(rr*34.-uT*2.2)*.020*exp(-rr*3.2)*(1.-lod);      // calm and ruffled water side by side, and slow rings from the raft
        vec2 rough=(h2(gl_FragCoord.xy+uFr*7.)+h2(gl_FragCoord.yx+uFr*11.)-1.)*sqrt(v)*1.7; if(sqrt(v)>px*6.) dice=-1.; /* a rough mirror throws dice: the engine averages these pixels longer */ vec3 n=normalize(vec3(-s.x,1.,-s.y)),nr=normalize(vec3(-s.x-rough.x,1.,-s.y-rough.y)); float co=max(dot(-rd,n),.02); float f=.025+.975*pow(1.-co,5.); f=mix(f,.30,.10);
        vec3 r=reflect(rd,nr); r.y=abs(r.y)+.003; r=normalize(r); vec3 m2; vec4 g=crowd(p+vec3(0.,.002,0.),r,.0,60.,.0022+lod*.01,16,m2); c=(g.w>0.?g.rgb:sky(r)+m2)*f;
        vec2 id=cellAt(p.xz); vec3 w=vec3(0.); if(fx<.12) for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=cellAt(p.xz+C*vec2(x,y)); vec2 e=p.xz-seat(k); w+=light(k)/(dot(e,e)*7.+.32); } float vary=nz(vec3(p.xz*1.15,uT*.12)).z;
        if(fx<.03) c+=floorOf(p,refract(rd,n,.75),fx)*(1.-f)*(1.-smoothstep(.012,.03,fx)); c+=w*vec3(.016,.015,.012)*(.7+.6*vary)+vec3(.0005,.0016,.0024);
        float k=smoothstep(.12,.33,px*t); if(k>.35) dice=1.; /* from here on dots, not dice */ c=mix(c,mass(p,rd,t,px)*(1.+f*1.0)+sky(r)*f*.6,k); }
      else { t=far; c=sky(rd); }
      // breath of mist over the water, lit by the crowd
      float L=min(t,far); float lay=abs(rd.y)>1e-4?min(L,3.5/abs(rd.y)):L; float on=smoothstep(8.,300.,uReach); if(h.w<0.) c=mix(c,vec3(.0085,.0125,.021)+mix(uGlow,uOther,uShare*uTurn*.35)*.022*on,(1.-exp(-max(lay-6.,0.)*.0050))*.8); c+=mi; return vec4(c,dice*t); }` } });
  W.sun(180, 30);
  // the bank: scanned soil, wet where the lake reaches it, with grass and stones. 1 unit = 1 m
  const bumps = (x, z) => .035 * Math.sin(x * 3.1 + z * 1.7) + .025 * Math.sin(x * 7.3 - z * 5.1) + .05 * Math.sin(x * 1.3 + 2) * Math.sin(z * 1.1), land = { heightAt: (x, z) => { const d = z - shore(x); return d * .2 / (1 + Math.max(0, d) * .16) + bumps(x, z) * kit.clamp(d * 1.4 + .3); } };
  const geo = new THREE.PlaneGeometry(44, 17, 220, 110); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 7.6); { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, land.heightAt(P.getX(i), P.getZ(i))); geo.computeVertexNormals();
    const I = geo.index.array, keep = []; for (let i = 0; i < I.length; i += 3) if (Math.max(P.getY(I[i]), P.getY(I[i + 1]), P.getY(I[i + 2])) > -.012) keep.push(I[i], I[i + 1], I[i + 2]); geo.setIndex(keep); }   // the ground ends at the water: below it the traced lake bed takes over
  S.world.add(new THREE.Mesh(geo, kit.layers(S, ['soil'], 'Scan s=scan(0,p,dx,dy,1.7); float damp=1.-smoothstep(.02,.16,wp.y); b=sMean[0]*s.c*mix(.55,.2,damp); g=s.g*(1.2-.7*damp); rough=mix(.92,.24,damp);')));
  // the lens lies in the grass here, so it is scanned: tufts with seed heads, each one placed. For a lawn or a meadow kit.grass(S, land, …) grows blades wherever the camera looks.
  const dry = (x, z) => z > shore(x) + .16 && z < 8 && Math.sin(x * 2.1 + z * 1.3) + Math.sin(x * .9 - z * 2.7) > -.35 && Math.hypot(x + .75, z - 2.35) > .75, tufts = []; let dice = 8 * 9973 + 1; const roll = () => ((dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let k = 0; k < 5600 && tufts.length < 1860; k++) { const a = roll() * 6.2832, d = 9 * Math.pow(roll(), .8), x = Math.cos(a) * d, z = 2.6 + Math.sin(a) * d, rim = kit.smooth(kit.clamp((d / 9 - .4) / .6)); if (roll() > rim * .9 && dry(x, z)) tufts.push([x, land.heightAt(x, z) - .01, z, roll() * 6.283, (.6 + .9 * roll()) * (1 - .6 * rim)]); }
  kit.models(S, 'grass', tufts, { height: .51, vary: 0, sway: .025, variants: true, tint: '#7d8248', mix: .55, lift: 1.25 }).mesh.traverse(o => { o.userData.noCast = true; });
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, stones = [[.62, .78, .2], [.93, .98, .11], [-1.02, 1.0, .24], [-.62, .86, .1], [1.5, 1.05, .3]].map(([x, z, h], i) => [x, z, h, i]).concat(Array.from({ length: 26 }, (_, i) => { const x = (rnd(i) - .5) * 15; return [x, shore(x) + rnd(i + 50) * 1.1 - .12, .06 + .17 * rnd(i + 90) ** 2, i + 9]; }));
  kit.models(S, 'boulder', stones.map(([x, z, , i]) => [x, land.heightAt(x, z) - .035, z, i * 2.4]), { height: 1, vary: 0 }).apply(i => ({ s: stones[i][2] }));
  S.shared.fogDensity.value = .004; S.shared.skyI.value = .5;
  const lamp = kit.lamps(S, [{ at: [0, .25, 0], color: o.glow || '#ffb066', power: 1.1, reach: 1, size: .16, range: 14 }, { at: [1.5, .7, -5], color: o.glow || '#ffb066', power: 0, reach: 5, size: 2.5, range: 26 }]);
  const cue = kit.cues(), tb = o.turnBeat ?? 2;
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { const a = kit.ease((state.p[1] ?? 0) * 1.05), b = kit.ease((state.p[2] ?? 0) * 1.3);
      W.u.uReach.value = .5 * Math.pow(near / .5, a) * Math.pow(640 / near, b); W.u.uTurn.value = kit.clamp(((state.p[tb] ?? 0) - .5) / .5);
      lamp.set(1, { power: .13 * a });
      W.shots(state, [{ pos: [-.75, .62, 2.35], look: [-.36, .33, 0], fov: 36 }, { pos: [-3.1, 3.7, 7.4], look: [-1.1, .75, -7], fov: 44 }, { pos: [-5, 12, 11], look: [3, 0, -46], fov: 46 }], { sway: .015 }); caps.update(state);
      cue.update(state, [[(state.p[1] ?? 0) > .15, 'rise', { gain: .4 }], [(state.p[tb] ?? 0) > .55 && (o.share || 0) > 0, 'sub', { gain: .5 }]]); if (state.dt > 0) ctx.audio.param('wind', .12 + .2 * b); },
    render(target, state) { W.render(target, state, { post: { exposure: 1.25, contrast: 1.08, saturation: 1.06, bloom: .75, threshold: .8, vignette: .3, halation: .6 } }); } };
}
