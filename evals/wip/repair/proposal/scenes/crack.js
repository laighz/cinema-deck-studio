// The peak. 1 unit = 1 inch. The eye of one steel bar of the chain, its pin, and a crack a tenth of an inch deep on the inside of the hole.
// Beat 1: a torch looks at the outside. Beat 2: one move from an arm's length through the slit beside the pin to the bare steel inside the
// joint: pits, a crust of rust, and a crack; the light of the torch runs over it and goes on. Beat 3: down into the crack, the
// walls part, and far below lies the river: 46 lights in two lanes, where the road went down.
// Drawn: the width of the crack, its walls, the hair as a scale. From the facts: the depth (0.1), the number of lights (46).
(ctx, spec) => {
  const { kit, THREE, gfx } = ctx, S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats), tag = kit.label(S, spec.options?.hair || '', { size: 38, tint: '#17120d' });
  // ---- the valley behind the joint, painted once at the start (two passes), so a frame pays two picture reads for it instead of a loop.
  // P = tangents of the view: x to the right, y up. The far shore lies at SH, 11 % under the lens: the joint hides the true horizon, and here the valley shows between bar and ledge.
  const POST = { tone: 'aces', exposure: 1.12, contrast: 1.12, saturation: 1.08 }, seen = s => s.replace(/SEEN\((#[0-9a-f]{6})\)/g, (_, h) => S.seen.glsl(h, POST));
  const SH = -.195, FAR = [-1, -.2, 2.1, .64], RAIL = [-70, -18, 122, 8.8], LED = [-46, 4, 72, 14];   // left, low, width, height of each picture
  const DUSK = seen(`
    const float SH=-.195;
    vec3 dusk(vec2 P){ float y=P.y; vec3 c=mix(SEEN(#6f789c),SEEN(#2f4166),smoothstep(-.085,.15,y)); c=mix(c,SEEN(#1c2b49),smoothstep(.13,.42,y)); float g=exp(-max(y+.118+.05*abs(P.x+.34),0.)*21.); c=mix(c,SEEN(#c99b9b),g*.92); return mix(c,SEEN(#e6b79c),g*g*g*.75*exp(-3.*abs(P.x+.36))); }`);
  // the road that comes off the bridge: along the far shore, then up through the first hills and over the second. x, y, size of the lamp
  const way = [[-.80, -.1905], [-.46, -.1890], [-.17, -.1865], [-.105, -.1780], [-.15, -.1660], [-.30, -.1520], [-.335, -.1440], [-.25, -.1365], [-.20, -.1300], [-.225, -.1240], [-.19, -.1195]], lamps = [];
  { const seg = way.slice(1).map((b, i) => Math.hypot(b[0] - way[i][0], (b[1] - way[i][1]) * 3)), whole = seg.reduce((a, b) => a + b); let at = .012, k = 0; while (at < whole && lamps.length < 30) { let i = 0, u = at; while (i < seg.length - 1 && u > seg[i]) u -= seg[i++]; const f = Math.min(1, u / seg[i]), y = way[i][1] + (way[i + 1][1] - way[i][1]) * f, near = Math.pow(Math.max(0, (-.108 - y) / .082), 1.25);   // the farther, the smaller and the closer together
    lamps.push([way[i][0] + (way[i + 1][0] - way[i][0]) * f, y, .16 + .84 * near, 1]); at += (.012 + .062 * near) * (1 + .28 * Math.sin(k * 2.4 + 1) * near); k++; } }
  for (const [x, y, s] of [[.545, -.1895, .9], [.632, -.1870, .9], [.700, -.1885, .95], [.80, -.189, .9]]) lamps.push([x, y, s, 1]);
  const LAMPS = lamps.map(q => new THREE.Vector4(...q)), CHIM = [[-.612, -.1530, .052], [-.372, -.1585, .060], [-.236, -.1610, .046], [.606, -.1560, .050]];   // chimneys: x, y, how high the smoke can be seen
  const valley = gfx.pass(DUSK + seen(`
    uniform vec4 uL[${LAMPS.length}]; uniform vec3 uWay[${way.length}]; uniform vec3 uC[${CHIM.length}];
    float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
    float h21(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 p){ return vn(p)*.52+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.14+vn(p*9.1+5.)*.07; }
    #define S(a,b,x) smoothstep(a,b,x)
    const float A=.0009;
    float r3(float x){ return -.1180+.030*(fb(vec2(x*2.6+3.,1.))-.36)+.006*exp(-(x+.52)*(x+.52)/.0144); }
    float r2(float x){ return -.1330+.040*(fb(vec2(x*3.1+11.,4.))-.38); }
    float r1(float x){ return -.1520+.048*(fb(vec2(x*2.7+23.,8.))-.36)+.010*S(.4,.8,x); }
    float foot(float x){ return -.1790+.006*(fb(vec2(x*7.,2.))-.5); }
    // firs that stand on a line: coverage and how much of the crown is snow or sky light
    vec2 firs(vec2 P,float line,float h,float n,float seed,float share){ vec2 o=vec2(0.); float u=P.x*n; for(int k=-1;k<=1;k++){ float id=floor(u)+float(k), r=h1(id+seed), q=h1(id*1.7+seed+9.); if(q>share) continue; float cx=(id+.2+.6*h1(id*3.1+seed))/n, H=h*(.55+.8*r), b=line+h*.25*(h1(id*2.3+seed)-.7), v=(b+H-P.y)/H; if(v<0.||v>1.08) continue; float step_=fract(v*4.5+r), w=H*(.03+.27*v)*(.70+.38*step_); float c=S(w+A,w-A,abs(P.x-cx))*S(0.,.02,v); if(c>o.x*.99) o=vec2(max(c,o.x),(1.-S(.0,.35,step_))*.8+.35*S(.0,1.,(cx-P.x)/w)); } return o; }
    // one row of houses: every cell has another width, height, way to stand and other windows. The roofs carry snow, the gable looks at us, the long side recedes
    void row(inout vec3 c,vec2 P,float base,float h,float n,float seed,float share,float haze){ float u=P.x*n; for(int k=-1;k<=1;k++){ float id=floor(u)+float(k), r=h1(id*1.31+seed), q=h1(id*2.17+seed+4.), z=h1(id*3.7+seed+8.); if(h1(id*5.3+seed+2.)>share) continue;
        float cx=(id+.5+.34*(q-.5))/n, W=min(h*(.60+.52*r),.47/n), wall=h*(.42+.26*z), rise=h*(.30+.22*q), g=mix(.30,.62,r); vec2 p=vec2(P.x-cx,P.y-base-.0015*(q-.5)); if(z>.5) p.x=-p.x; float x=p.x/W; if(abs(x)>1.25||p.y>wall+rise*1.6) continue;
        float sx=(x+1.)/(2.*g); /* 0 to 1 across the gable */ float gable=step(0.,sx)*step(sx,1.), peak=wall+rise*(1.-abs(sx*2.-1.)); float inG=gable*S(peak+A,peak-A,p.y);
        float inS=step(1.,sx)*step(x,1.)*S(wall+A,wall-A,p.y); float ridge=-1.+g, rx=(p.y-wall)/rise; /* the long roof: from the ridge of the gable to the eaves */ float lo=mix(g*2.-1.,ridge,rx), inR=S(-A,A,p.y-wall+.0012)*S(rise+A,rise-A,p.y-wall)*S(lo-A/W,lo+A/W,x)*S(1.07+A/W,1.07-A/W,x-rx*.05);
        vec3 paint=mix(mix(SEEN(#3b4a6e),SEEN(#4d4a63),r),SEEN(#5b5a72),q*.6); vec3 body=paint*(.62+.38*S(0.,wall,p.y)); vec3 side=paint*.55;
        float shade=S(wall,wall-.10*h,p.y); vec2 cell=vec2(p.x/(h*.235)+20.,p.y/(h*.30)-.12); vec2 ci=floor(cell), cf=fract(cell)-.5; float pane=S(.27,.17,abs(cf.x))*S(.33,.23,abs(cf.y))*step(ci.y,1.)*step(0.,cell.y); float on=step(.52,h21(ci+vec2(id*7.+seed,3.)))*step(.16,h1(id*9.1+seed)); vec3 warm=mix(vec3(1.,.47,.15),vec3(1.,.66,.33),h21(ci*3.+id+seed)); vec3 win=mix(SEEN(#1b2740),warm*(.9+2.3*h21(ci+id*5.)),on);
        float inW=sx<1.?S(peak-.03*h,peak-.10*h,p.y)*step(.08,sx)*step(sx,.92):step(1.10,sx)*step(x,.94)*S(wall-.04*h,wall-.10*h,p.y);
        vec3 snow=mix(SEEN(#8c9cc4),SEEN(#b9a9bd),.5*S(-.1,-.6,P.x)+.3*q);
        vec3 k_=c; k_=mix(k_,mix(side*mix(.75,1.,shade),win,pane*inW),inS); k_=mix(k_,mix(body,win,pane*inW),inG); k_=mix(k_,snow*(.80+.30*rx),inR); float rim=gable*S(.13*h,.06*h,abs(p.y-peak-.02*h))*step(wall-.05*h,p.y); k_=mix(k_,snow*1.05,rim); /* snow on the gable edges */
        float ch=S(.10+A/W,.10-A/W,abs(x-.30))*step(wall+rise*.5,p.y)*S(wall+rise*1.34,wall+rise*1.30,p.y); k_=mix(k_,p.y>wall+rise*1.22?snow:paint*.5,ch);
        c=mix(k_,mix(c,k_,1.-haze),haze); } }
    void main(){ vec2 P=vec2(${FAR[0].toFixed(3)},${FAR[1].toFixed(3)})+vUv*vec2(${FAR[2].toFixed(3)},${FAR[3].toFixed(3)}); vec3 c=dusk(P); float x=P.x,y=P.y;
      // long thin clouds, rose from below; behind the words they stay within two hundredths
      float cl=S(.50,.78,fb(vec2(x*2.2+y*2.,y*26.)))*(.75*S(-.115,-.085,y)*S(.02,-.05,y)+.16*S(.0,.1,y)); c=mix(c,mix(SEEN(#5a6388),SEEN(#e3b3a6),S(.0,-.10,y)),cl*.55);
      vec3 mist=SEEN(#a894aa);
      float a=r3(x)+.0006*vn(vec2(x*420.,1.)); c=mix(c,mix(SEEN(#8d88aa),mist,S(a,a-.022,y)*.8),S(a+A,a-A,y));
      a=r2(x)+.0032*pow(vn(vec2(x*330.,3.)),1.5); vec3 h2_=mix(SEEN(#5f6c96),SEEN(#8a87a8),S(a,a-.028,y)*.85); h2_*=.93+.16*fb(vec2(x*60.,y*150.)); c=mix(c,h2_,S(a+A,a-A,y));
      a=r1(x); float in1=S(a+A,a-A,y); float field=S(.44,.58,fb(vec2(x*13.+y*20.,y*60.))); vec3 h1_=mix(SEEN(#33456d),SEEN(#7487b0),field*.85); h1_=mix(h1_,SEEN(#6f7ba3),S(a,a-.036,y)*.62); c=mix(c,h1_,in1);
      for(int k=0;k<4;k++){ float f=float(k), ln=a-.002-.0085*f; vec2 t=firs(P,ln,.0105+.0016*f,92.-9.*f,f*17.+3.,k==0?.86:.50+.3*vn(vec2(x*9.,f))); c=mix(c,mix(SEEN(#24345a),SEEN(#7384ae),t.y*.55)*(1.+.05*f),t.x*.94); }
      { float d=9.; for(int i=2;i<${way.length - 1};i++){ vec2 a_=uWay[i].xy,b_=uWay[i+1].xy-a_,q=P-a_; float h=clamp(dot(q,b_)/dot(b_,b_),0.,1.); q-=b_*h; float w=.0007+.0030*pow(clamp((-.112-P.y)/.07,0.,1.),1.4); d=min(d,length(q*vec2(1.,1.6))-w); } c=mix(c,SEEN(#c3b3c0),.9*S(.0011,-.0003,d)); }   // the road itself, trodden snow
      float gr=foot(x); vec3 snow=mix(SEEN(#61739d),SEEN(#7d8bb2),fb(vec2(x*30.,y*120.))); c=mix(c,snow,S(.020,-.004,y-gr-.006)); /* the snowy ground of the town fades in out of the haze */
      row(c,P,-.1660+.004*vn(vec2(x*9.,5.)),.0165,23.,3.,.78*S(.10,-.06,abs(x+.33)-.22)+.25,.34);
      vec2 t=firs(P,-.1690,.021,30.,71.,.46); c=mix(c,mix(SEEN(#22315a),SEEN(#8493bd),t.y*.5),t.x*.92);
      row(c,P,-.1755+.003*vn(vec2(x*11.,8.)),.0225,16.5,41.,.80*S(.12,-.05,abs(x+.36)-.26)+.22,.17);
      { /* the church: a tower with a snowy spire, the only thing that breaks the line of the second hill */ vec2 p=P-vec2(-.476,-.1780); float w=.0062; float tw=S(w+A,w-A,abs(p.x))*S(.0345,.0340,p.y)*step(0.,p.y); vec3 st=mix(SEEN(#55608a),SEEN(#303f66),S(-.2*w,.2*w,p.x)); st=mix(st,vec3(1.,.58,.24)*2.6,S(.0016,.0008,abs(p.x+.0022))*S(.0036,.0024,abs(p.y-.0265))); float sp=(.0345+.0235-p.y)/.0235; float s2=S(w*1.25*sp+A,w*1.25*sp-A,abs(p.x))*step(.0340,p.y); c=mix(c,st,tw); c=mix(c,mix(SEEN(#a9b2d2),SEEN(#4a5a86),S(-.1*w,.3*w,p.x)),s2); }
      t=firs(P,-.1800,.028,21.,133.,.52); c=mix(c,mix(SEEN(#1c2a4c),SEEN(#8493bd),t.y*.45),t.x*.95);
      row(c,P,-.1868,.0300,12.2,87.,.66*S(.14,-.04,abs(x+.40)-.30)+.22*step(.5,x)+.08,.05);
      // the quay: a dark wall with snow on it, the road, the lamps with their pools on the snow
      float road=-.1872+.0030*S(-.8,-.15,x); c=mix(c,snow*.95,S(road+.0012,road-.0004,y)); c=mix(c,SEEN(#1a2743)*(.8+.5*vn(vec2(x*90.,y*200.))),S(-.1905,-.1916,y)*(.8+.2*vn(vec2(x*14.,2.))));
      vec3 lamp=vec3(1.,.56,.22), l=vec3(0.); for(int i=0;i<${LAMPS.length};i++){ vec4 q=uL[i]; float s=q.z; vec2 b=P-q.xy, d=b-vec2(0.,.0135*s); float post=S(.0007*s+.0004,.0003*s,abs(b.x))*step(0.,b.y)*step(b.y,.0135*s); c=mix(c,SEEN(#141d33),post*.8*S(.25,.6,s)); float r2=dot(d,d); l+=lamp*(24.*S(.10,.75,s)*exp(-r2/(.0000032*s*s+.0000004))+2.2*exp(-r2/.0000011)+.55*s*s*exp(-r2/(.00011*s*s))+.10*s*exp(-r2/(.0010*s*s))); vec2 e=vec2(b.x,(b.y+.0008)*3.6); l+=lamp*.62*s*exp(-dot(e,e)/(.00016*s*s)); } c+=l;
      c=mix(c,SEEN(#8f8db0),.30*S(.010,.0,abs(y+.1880))*fb(vec2(x*6.+3.,4.))); // breath of the cold river along the shore
      // where smoke can be: thin over the chimney, wider and thinner as it leans with the wind
      float sm=0.; for(int i=0;i<${CHIM.length};i++){ vec3 q=uC[i]; float v=(y-q.y)/q.z; if(v<0.||v>1.) continue; float w=.0014+.0125*pow(v,.85); float cx=q.x+.040*pow(v,1.35); float e=(x-cx)/w; sm=max(sm,exp(-e*e)*(1.-.35*v)*S(1.,.55,v)*S(0.,.05,v)); }
      o=vec4(max(c,0.),sm); }`), { uL: { value: LAMPS }, uWay: { value: way.map(q => new THREE.Vector3(...q, 0)) }, uC: { value: CHIM.map(q => new THREE.Vector3(...q)) } });
  // out of focus: every point becomes a small disc, as in a lens; bright ones keep their light
  const soften = gfx.pass(`uniform sampler2D tA; uniform float uR; void main(){ vec4 s=vec4(0.); for(int i=0;i<56;i++){ float r=sqrt((float(i)+.5)/56.)*uR,q=float(i)*2.399963; s+=textureLod(tA,vUv+vec2(cos(q),sin(q))*r/uRes,0.); } o=s/56.; }`, { tA: null, uR: 3 });
  const paint = (w, h, pass, r, mips) => { const a = gfx.target({ w, h, filter: THREE.LinearFilter }), b = gfx.target({ w, h, mips, filter: THREE.LinearFilter }); pass.render(a); soften.u.tA.value = a.texture; soften.u.uR.value = r; soften.render(b); gfx.r.setRenderTarget(null); gfx.free(a); pass.dispose(); return b.texture; };
  // the rail behind the joint, one arm further out: two flat bars and crossed ones between them, painted once from where we stand as a picture on the plane z = -20. rgb is multiplied by the coverage in a
  const rail = gfx.pass(seen(`
    float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
    float h21(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    float bx(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
    const float T=-10.2, N=5.6; float gS;
    float steel(vec3 p){ float d=bx(p-vec3(p.x,T-.62,0.),vec3(9.,.62,.13),.05); d=min(d,bx(p-vec3(p.x,T-.10,.45),vec3(9.,.10,.55),.05));   /* an angle iron: one flange stands, one lies */
      d=min(d,bx(p-vec3(p.x,T-6.6,0.),vec3(9.,.5,.13),.05));
      for(int s=0;s<2;s++){ float g=s==0?1.:-1.; float u=mod(p.x+g*(p.y-T)*1.06+N*.5,N)-N*.5; vec3 q=vec3(u*.686,p.y-(T-3.6),p.z+g*.17); d=min(d,max(bx(q,vec3(.46,5.2,.10),.04),p.y-T+.3)); }
      float c1=mod(p.x+N*.5,N)-N*.5, c2=mod(p.x,N)-N*.5; vec2 rv=min(abs(vec2(c1,p.y-T+.62)),abs(vec2(c1,p.y-T+.62))); d=min(d,length(vec3(rv,(p.z-.13)*1.4))-.24); d=min(d,length(vec3(c2,p.y-T+3.40,(p.z-.24)*1.4))-.22);
      float ps=mod(p.x+21.,43.2)-21.6; d=min(d,bx(vec3(ps,p.y+14.5,p.z-.05),vec3(.95,4.5,.30),.06)); return d; }
    float snow(vec3 p){ float n=vn(vec2(p.x*.55,2.)), m=vn(vec2(p.x*1.9,7.)); float gap=smoothstep(.20,.34,vn(vec2(p.x*.21+4.,5.))); float h=(.30+.52*n+.12*m)*gap+.02; vec2 e=vec2((p.z-.42)/.62,(p.y-T)/h); float d=(length(e)-1.)*min(h,.55)*.8; d=max(d,T-.02-p.y); if(gap<.08) d=1.;
      for(int s=0;s<2;s++){ float g=s==0?1.:-1.; float k=(p.x+g*(p.y-T)*1.06)/N; float id=floor(k+.5); float u=(k-id)*N*.686; /* across the bar */ float ed=u-.46; vec2 a=vec2(ed+.02,(p.z+g*.17)); float f=vn(vec2(p.y*1.1+id*7.,g*3.+9.)); float low=smoothstep(T-6.2,T-1.,p.y); float r=(.06+.26*f)*step(.36,vn(vec2(id*3.1,g+p.y*.5)))*(1.25-.7*low); d=min(d,max(length(a)-r,p.y-T+.9)); }
      vec2 v=vec2(mod(p.x,N)-N*.5,p.y-(T-3.40)); d=min(d,length(vec3(v.x*.75,(v.y-.62)*1.0,p.z*1.1))-.40*step(.3,h1(floor(p.x/N)*3.+1.)));   /* a handful in every crotch */
      v=vec2(p.x,p.y-(T-6.1)); d=min(d,length(vec2(v.y*1.3,p.z*.9))-.34*smoothstep(.2,.6,vn(vec2(p.x*.6,11.)))); return d; }
    float m(vec3 p){ float a=steel(p),b=snow(p); gS=b<a?1.:0.; return min(a,b)*.8; }
    vec4 one(vec2 uv){ vec3 ro=vec3(-11.5,3.2,43.), q=vec3(${RAIL[0].toFixed(1)}+uv.x*${RAIL[2].toFixed(1)},${RAIL[1].toFixed(1)}+uv.y*${RAIL[3].toFixed(1)},-20.), rd=normalize(q-ro); vec3 o3=vec3(0.,0.,-20.); float t=length(q-ro)-1.8, e=t+4.2; float d=1.; bool hit=false; for(int i=0;i<46;i++){ d=m(ro+rd*t-o3); if(d<.012){ hit=true; break; } t+=d; if(t>e) break; } if(!hit) return vec4(0.);
      vec3 p=ro+rd*t-o3; m(p); float s=gS; vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 k=2.*vec3(ivec3((i+3)>>1,i>>1,i)&1)-1.; n+=k*m(p+k*.03); } n=normalize(n);
      float ao=.45+.55*clamp(m(p+n*.5+vec3(0.,.25,0.))/.6,0.,1.); float up=.5+.5*n.y; float back=max(dot(n,normalize(vec3(-.35,.35,-.85))),0.);   /* the light of the evening comes from behind the valley */
      float ru=smoothstep(.54,.66,vn(p.xy*vec2(.9,1.3))*.6+vn(p.xy*3.7+3.)*.4); vec3 c;
      if(s>.5) c=mix(SEEN(#33446c),SEEN(#93a5d0),smoothstep(.25,.95,up))*(.55+.45*ao)+SEEN(#e0b0a4)*.55*back;
      else { vec3 paint=mix(SEEN(#1a2743),SEEN(#231d2a),ru); c=paint*(.55+.45*ao)*(.8+.35*vn(p.xy*5.)); c+=SEEN(#51648f)*pow(up,5.)*.9; c+=SEEN(#8d9cc6)*smoothstep(.30,.75,n.y)*(1.-smoothstep(.8,.97,n.y))*.6; c+=SEEN(#c79a9a)*.35*back; }
      return vec4(c,1.); }
    void main(){ vec2 d=.25/uRes; o=(one(vUv+d*vec2(1,-.6))+one(vUv+d*vec2(-.6,-1))+one(vUv+d*vec2(-1,.6))+one(vUv+d*vec2(.6,1)))*.25; }`));
  // what lies on the ledge: x how high the fresh snow stands over the plate, z how hard it was trodden. Somebody came along the ledge from the left, step by step, and stopped in front of the joint, both feet towards it
  const STEPS = [[-39.0, 12.2, 1.42, 1], [-30.0, 7.6, 1.70, 0], [-21.0, 12.0, 1.46, 1], [-13.0, 7.8, 1.30, 0], [-5.2, 9.5, .10, 0], [.7, 9.3, .52, 1]],   // x, z, which way the toe points (0: to the joint), left or right foot
    GAIT = [[.2, .3, 0], [-.3, .2, 0], [.1, .5, .2], [.3, .1, 0], [-.55, .12, .1], [.5, .75, .9]];   // of every step: weight on the toe (+) or the heel (-), how much of the edge has broken in, how far the foot turned on its ball before it left
  // the torch lies in a heap of snow: LAMP a point on its axis, REST where its neck lies on the heap, s inches from the tail
  const LAMP = [-12.4, -5.2, 12.2], AIM = [3.2, 5.6, 0], dir = new THREE.Vector3(...AIM).sub(new THREE.Vector3(...LAMP)).normalize(), NECK = 6.3, REST = new THREE.Vector3(...LAMP).addScaledVector(dir, NECK - 7.8), FIRST = new THREE.Vector3(-5, -.3, 1);
  const crust = gfx.pass(`uniform vec4 uF[${STEPS.length}]; uniform vec3 uG[${STEPS.length}]; uniform vec3 uRest,uDir;
    #define S(a,b,x) smoothstep(a,b,x)
    float h21(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    vec2 h22(vec2 p){ return vec2(h21(p),h21(p*1.7+31.)); }
    float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    float fb(vec2 p){ return vn(p)*.52+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.14+vn(p*9.1+5.)*.07; }
    // the sole, below 0 inside; u.x across, u.y towards the toe; 9.8 long, 3.7 wide: the ball, the heel, and between them the waist, which hardly touches the ground
    float pad(vec2 u,vec2 c,vec2 r,float k){ vec2 a=abs(u-c)/r; return (pow(pow(a.x,k)+pow(a.y,k),1./k)-1.)*min(r.x,r.y); }
    float ball(vec2 u){ u.x-=.045*(u.y-1.5)*(u.y-1.5)*.5-.06; return pad(u,vec2(0.,2.05),vec2(1.86-.10*max(u.y-2.,0.),2.90),2.5); }
    float heel(vec2 u){ return max(pad(u,vec2(.05,-3.35),vec2(1.40,1.62),2.5),u.y+1.95+.16*u.x*u.x*.4); }
    // small lumps: every cell holds one or none, more of them where w is high
    float lumps(vec2 p,float size,float w,float seed){ vec2 g=p/size,b=floor(g); float o=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=b+vec2(x,y), r=h22(k+seed); if(h21(k*2.3+seed+5.)>w) continue; float R=.16+.26*r.y*r.y; vec2 e=g-k-.2-.6*r; e*=vec2(1.,.72+.5*r.x); float d=length(e)/R; o=max(o,pow(max(1.-d*d,0.),.7)*R*(.55+.45*r.x)); } return o*size; }
    void main(){ vec2 p=vec2(${LED[0].toFixed(1)},${LED[1].toFixed(1)})+vUv*vec2(${LED[2].toFixed(1)},${LED[3].toFixed(1)}); float h=.66+.75*(fb(p*.085+3.)-.42)+.13*(vn(p*.55)-.5)+.040*(vn(p*2.3+9.)-.5)+.016*(vn(p*6.)-.5); h*=.85+.30*smoothstep(12.,6.,p.y);
      float hard=0., loose=0.; for(int i=0;i<${STEPS.length};i++){ vec4 f=uF[i]; vec3 g=uG[i]; vec2 d=p-f.xy; float a=f.z; vec2 u=vec2(cos(a)*d.x+sin(a)*d.y,sin(a)*d.x-cos(a)*d.y); u.x*=f.w>.5?-1.:1.; if(abs(u.x)>4.5||abs(u.y)>7.) continue;
        float id=float(i)*17.+3.; vec2 w=u+(vec2(vn(p*1.5+id),vn(p*1.5+id+5.))-.5)*.26+(vec2(vn(p*5.2+id),vn(p*5.2+id+8.))-.5)*.10;
        // the foot that turned has pressed its ball twice, a little apart
        vec2 tw=w; float turn=g.z*.20; tw=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*(w-vec2(0.,1.))+vec2(0.,1.);
        float sb=min(ball(w),ball(tw)+.02), sh=heel(w), sw=pad(w,vec2(.18,-1.25),vec2(.98,1.6),2.2), s=min(sb,sh);
        // the tread: bars across the ball, bent to a soft V, with lugs along both sides; in the heel a horseshoe round three short bars. Where the rubber has a gap the snow stands up
        float rim=abs(u.x)-(1.12+.05*u.y*step(0.,u.y)*.5), v=u.y*1.02+.34*abs(u.x)+(rim>0.?.5:0.), b=abs(fract(v)-.5)*2.; vec2 cell=vec2(floor(v),rim>0.?sign(u.x)*2.:sign(u.x)*step(3.,u.y)); float gap=max(S(.52,.84,b),S(.15,.04,abs(rim))); gap=max(gap,S(.13,.03,abs(u.x))*S(2.6,2.9,u.y));
        float hr=abs(pad(u,vec2(.05,-3.35),vec2(.86,1.10),2.5)), hv=u.y*1.25+.2, hb=abs(fract(hv)-.5)*2.; float hgap=max(S(.17,.05,hr),S(.50,.82,hb)*step(pad(u,vec2(.05,-3.35),vec2(.86,1.10),2.5),0.)); if(sh<sb){ gap=hgap; cell=vec2(floor(hv),9.); }
        float own=h21(cell+id), worn=.35+.65*vn(p*.8+id*2.); float tilt=g.x*u.y*.030; float low=.11-tilt+.10*own+.05*vn(p*2.6+id); float floor_=low+gap*(.15+.09*own)*worn*(1.-.75*g.z*step(0.,u.y)*S(-.6,.5,u.x)); floor_+=.10*S(-.45,-.02,s);   /* towards the wall it rises a little: loose snow has slid down */
        float in_=S(.085,-.085,s), waist=S(.45,-.45,sw)*(1.-in_); h=mix(h,max(h-.15,.30)+.05*(vn(p*3.1+id)-.5),waist); float top=h; h=mix(h,min(floor_,top-.04),in_); hard=max(hard,max(in_,waist*.35));
        // the edge: here and there a slab has broken loose and leans in; lumps lie beside it, most of them in front of the toe and on the outer side
        float chip=S(.40,.62,vn(p*1.15+id*3.))*g.y, e=max(s,0.); h-=chip*.20*S(.42,.05,e)*step(0.,s)*(.5+vn(p*4.)); float near=exp(-max(min(s,sw),0.)/.55)*(1.-in_); loose=max(loose,near*(.26+.24*S(-1.,4.5,u.y)+.3*g.y)); h+=.05*S(.9,.1,e)*(1.-in_)*vn(p*2.2+id);
        h+=in_*lumps(p,.42,.10+.35*g.y*S(-.9,-.1,s),id+2.)*.8; }
      // the heap under the torch: along its axis as high as its belly, soft to both sides, steep in front of the neck; the body has pressed its own bed into it
      vec2 ax=normalize(uDir.xz); vec2 k=p-uRest.xz; float along=dot(k,ax), off=dot(k,vec2(-ax.y,ax.x)), rise=uDir.y/length(uDir.xz); off+=(vn(p*.7+4.)-.5)*.5; float belly=uRest.y+8.6+along*rise-1.00; float heap=min(belly+.72,uRest.y+8.6-.10)*exp(-pow(length(vec2(max(along-.9,0.)/(1.8+.5*vn(p*.9)),(off+.35)/(2.8+.9*vn(p*.5+8.)))),2.3)); heap+=.16*(vn(p*1.3+2.)-.5)*S(.1,.6,heap)+.09*(fb(p*2.6+5.)-.5)*S(.1,.6,heap);
      float over=S(-.12,.25,heap-h); h=mix(h,max(heap,h),over); hard*=1.-over; h=min(h,mix(9.,belly+.16-.25*S(.9,1.3,along),S(1.12+.2*S(.8,1.2,along),.85,abs(dot(k,vec2(-ax.y,ax.x)))))); loose=max(loose,.5*S(1.5,.2,abs(heap-.55)*1.6)*S(5.,2.5,length(k)))*S(1.5,.8,heap);
      h+=(lumps(p,.55,loose*.55,1.)+lumps(p+.3,.95,loose*.20,7.))*(1.-hard);
      float edge=smoothstep(4.0,4.5,p.y+.5*(vn(vec2(p.x*.9,1.))-.5)); 
      h*=edge; o=vec4(max(h,0.),0.,hard,1.); }`, { uF: { value: STEPS.map(q => new THREE.Vector4(...q)) }, uG: { value: GAIT.map(q => new THREE.Vector3(...q)) }, uRest: { value: REST }, uDir: { value: dir.clone() } });
  // 46 places on the water, two rows as on a road. The gaps differ, and no two stand closer than a fortieth of the height of the picture: every light counts for itself
  const LIGHTS = [[-3.49,-22.38], [-3.63,-20.74], [-2.51,-19.61], [-2.69,-18.14], [-1.68,-16.82], [-1.89,-15.15], [-1.01,-14.22], [-1.3,-12.53], [-0.12,-11.71], [-0.57,-10.42], [0.54,-9.48], [0.11,-8.01], [1.08,-7.21], [0.87,-5.83], [1.27,-4.77], [2.07,-3.97], [1.82,-2.7], [2.87,-1.76], [2.54,-0.42], [3.46,0.26], [3.14,1.42], [3.46,2.39], [4.35,3.31], [-0.67,-23.67], [-0.8,-21.88], [0.18,-20.83], [-0.08,-19.16], [1.15,-17.84], [0.78,-16.46], [1.78,-15.55], [1.48,-14.14], [2.64,-12.85], [2.34,-11.57], [3.5,-10.53], [3.85,-9.3], [3.4,-8.07], [4.35,-7.33], [4.1,-5.9], [5.17,-4.95], [4.97,-3.78], [5.1,-2.73], [5.33,-1.7], [6.34,-0.76], [6.03,0.69], [7.26,1.57], [6.84,2.73]];
  const U = { uLight: { value: LIGHTS.map(q => new THREE.Vector2(...q)) }, tFar: { value: paint(1600, 488, valley, 2.5, true) }, tRail: { value: paint(1708, 124, rail, 1.3, false) }, tLed: { value: paint(3072, 640, crust, .7, false) }, uAxis: new THREE.Vector3(), uHot: new THREE.Vector3(), uGap: 0, uPool: new THREE.Vector4(0, 0, 0, 0), uMacro: 1, uCold: 0, uLamp: new THREE.Vector3(), uSnow: 0, uAir: 1, uLit: 1, uNear: .4, uBend: 1 };
  const W = kit.world(S, { dof: true, quality: .6, skins: ['flaked', 'rust', 'scaled'], waves: kit.waves({ size: [17, 3.3], slope: [.10, .13], dir: .6, spread: 1. }), uniforms: U, glsl: { map: `
    uniform sampler2D tLed; uniform float uGap,uMacro,uCold,uSnow,uAir,uLit,uNear,uBend; uniform vec4 uPool; uniform vec3 uLamp,uAxis,uHot;
    const float HOLE=5.75, EYE=13.75, PIN=5.5; float gM; float sq(float x){ return x*x; }
    float plates(vec2 u,float seed){ vec2 b=floor(u),d=vec2(0.),id=b; float best=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=b+vec2(x,y); vec2 e=u-k-h2(k+seed); float r=dot(e,e); if(r<best){ best=r; d=e; id=k; } } vec2 t=h2(id*1.7+seed+9.)-.5; return dot(d,t)*1.5+(h1(id.x*7.1+id.y*3.3+seed)-.5)*.55; }   // steel breaks along grains: small flat faces, each tilted its own way
    // the same in large, for the broken faces of beat 3. One slab passes into the next over a steep short slope: with a jump between them the ray stops inside the step and draws a comb
    float slabs(vec2 u,float seed,float step_){ vec2 b=floor(u); float s=0.,w=1e-30; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=b+vec2(x,y), e=u-k-h2(k+seed), t=h2(k*1.7+seed+9.)-.5; float g=exp(-60.*dot(e,e)); s+=g*(dot(e,t)*1.5+(h1(k.x*7.1+k.y*3.3+seed)-.5)*step_); w+=g; } return s/w; }
    // the crack, in hundredths of an inch: 10 deep, runs along z, winds a little, closes to nothing at the bottom and at both ends
    float mid(vec3 q){ return .95*sin(q.z*.085+.4)+.38*sin(q.z*.23+1.)+.45*sin(q.y*.42+q.z*.1)*sat(-q.y*.3); }
    float deep(float z){ return 10.*sqrt(max(1.-z*z/2500.,0.)); }
    float wide(vec3 q){ float D=max(deep(q.z),.01); float a=2.25*pow(sat(1.+q.y/D),.60)*sat(D*.4)-max(0.,-q.y-D)*.8; return mix(a,2.+uGap*(3.5+max(-q.y-2.,0.)*.86),sat(uGap*3.)); }
    // the skin of the steel: no direction anywhere, or it reads as a smeared picture. Pits where water stood, a crust of rust with a height of its own
    float pits(vec2 u,float seed){ u+=(nz(vec3(u*.9,seed)).xy-.5)*1.5+(nz(vec3(u*2.7,seed+4.)).yz-.5)*.55; vec2 b=floor(u); float o=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=b+vec2(x,y); vec2 h=h2(k+seed); float r=length(u-k-h)/(.16+.42*h.x*h.y+.05); o=max(o,(1.-smoothstep(.1,1.,r))*step(.45,h.y)*(.3+.7*h.x*h.x)); } return o; }
    float crust(vec3 q,float lip){ float a=nz(vec3(q.x*.24,3.,q.z*.24)).x*.46+nz(vec3(q.x*.62,8.,q.z*.62)).y*.30+nz(vec3(q.x*1.7,1.,q.z*1.7)).z*.24; return smoothstep(.02,.20,a-.33-lip*(q.x<mid(q)?mix(.030,.075,smoothstep(8.,-6.,q.z)):.030)+.10*exp(-max(lip,0.)*.8)); }
    float micro(vec3 p,float px,bool fine){ vec3 q=p*100.; px*=100.; float d=q.y;
      float w=wide(q), x=abs(q.x-mid(q))-w; float e=0.; if(abs(x)<2.2&&q.y<3.){ float sd=q.x>mid(q)?31.:7.; vec2 u=vec2(q.z,q.y)+(nz(q*.21).xy-.5)*1.6; float w1=q.y*.62+1.1*nz(vec3(q.z*.045,q.y*.10,sd)).x*3.+.10*sin(q.z*.31); float sh=fract(w1); e=(nz(q*vec3(.10,.16,.07)+sd).z-.5)*1.7+(sh-smoothstep(.80,1.,sh)*1.)*.42; if(fine&&abs(x)<1.){ e+=plates(u*1.9+3.,sd+5.)*.115*(1.-smoothstep(.10,.4,px)); if(px<.12) e+=plates(u*5.3,sd+8.)*.045*(1.-smoothstep(.03,.12,px)); } if(uGap>.01){ float g=(nz(vec3(q.z*.050,q.y*.055,sd)).x-.5)*2.6+slabs(vec2(q.z*.21,q.y*.17)+sd,sd+5.,.30)*1.25; if(fine&&px<.35) g+=slabs(vec2(q.z*.75,q.y*.62)+nz(q*.4).xy*.5,sd+8.,.15)*.22; e=mix(e,g,smoothstep(.0,.5,uGap)); } e*=smoothstep(2.2,1.2,abs(x))*sat(w*1.4+.25); }
      float pit=1.1*exp(-dot(q.xz-vec2(.8,-9.),q.xz-vec2(.8,-9.))*.05); d+=pit; if(fine){ float k=smoothstep(1.5,0.,abs(d)), cr=crust(q,max(x,0.)); vec2 g=q.xz; float near=1.-smoothstep(.06,.30,px); float bare=1.-.75*cr; d+=k*bare*(.34*pits(g*.42,3.)+.15*pits(g*1.3,11.)*near)+k*((nz(vec3(g.x*.38,5.,g.y*.38)).x-.5)*.30+(nz(vec3(g.x*3.1,2.,g.y*3.1)).x-.5)*.055*near+(nz(vec3(g.x*8.3,7.,g.y*8.3)).x-.5)*.020*near); vec4 r1=nz(vec3(g.x*1.3,6.,g.y*1.3)),r2=nz(vec3(g.x*3.7+r1.y*2.,4.,g.y*3.7+r1.z*2.)); d-=k*cr*(.14+.30*r1.x+.20*abs(r2.y*2.-1.)*near+.10*nz(vec3(g.x*11.,9.,g.y*11.)).z*near); }
      float s=-smax(-d,x+e,.55); s=smax(d,-(x+e),.7)*.55; gM=2.; return s*.01; }
    // the hair, in hundredths of an inch: x runs along it. Its middle line (height, sideways), its radius (a little uneven, and to the left it runs out into a tip), and its right end, cut at a slant
    vec3 strand(vec3 q){ q-=vec3(.3,0.,-7.); q.xz=rot(.42)*q.xz; return q; }
    vec2 line(float s){ return vec2(.50+.16*cos(.62*s)+.0045*s*s+max(-s,0.)*s*s*.00085,1.15*sin(.30*s+.5)-.55+.010*s*s); }
    float thick(float s){ return .150*(1.+.16*(nz(vec3(s*.41,2.,7.)).x-.5)+.07*(nz(vec3(s*1.3,5.,7.)).y-.5))*mix(.20,1.,smoothstep(-9.8,-3.5,s)); }
    float hair(vec3 p){ vec3 q=strand(p*100.); float s=clamp(q.x,-10.,10.); vec2 c=line(s); return max((length(q.yz-c)-thick(s))*.85,max(q.x+.55*(q.y-c.x)-9.05,-9.8-q.x)*.85)*.01; }
    float plate(vec2 p,float z,float z0,float half_,float dir,float cut){ vec2 c=p-vec2(0.,HOLE); float e=length(c)-EYE; float bar=max(abs(c.y)-6.,-dir*c.x); float o=smin(e,bar,5.); o=max(o,HOLE-cut-length(c)); vec2 w=vec2(o,abs(z-z0)-half_); return min(max(w.x,w.y),0.)+length(max(w+.12,0.))-.12*step(-.12,max(w.x,w.y)); }
    // the floor of the hole is round. On the way in it is unrolled, so that inside it lies level
    vec3 level(vec3 p){ return vec3(p.x,mix(p.y,HOLE-length(p.xy-vec2(0.,HOLE)),uBend),p.z); }
    float map(vec3 p,float px,bool fine){ float d=1e3; gM=0.;
      if(uMacro>.5){ bool floor_=px<.02&&length(p.xy)<3.5&&abs(p.z)<1.05; d=plate(p.xy,p.z,0.,1.,1.,floor_?.15:0.); if(floor_){ float k=smax(micro(level(p),px,fine),abs(p.z)-1.,.06); if(k>d){ d=k; gM=2.; } }
        float b=plate(p.xy,p.z,-2.6,1.,-1.,0.); if(b<d){ d=b; gM=0.; }
        vec2 c=p.xy-vec2(.22,HOLE); float pin=max(length(c)-PIN,abs(p.z+.9)-3.1); pin=max(pin,(length(c)+p.z-PIN-1.95)*.7); vec2 h=abs(c); float nut=max(max(h.x*.866+h.y*.5,h.y)-3.3,abs(p.z-2.6)-.75); nut=max(nut,(length(c)+p.z-6.6)*.7); pin=min(pin,nut); float th=max(length(c)-1.25,abs(p.z-3.3)-.75); pin=min(pin,th); if(pin<d){ d=pin; gM=1.; }
        float ring=max(abs(length(c)-6.7)-1.25,abs(p.z+1.3)-.28); if(ring<d){ d=ring; gM=3.; }                                                       // a washer between the two bars: it closes the slit from behind
        float led=max(p.y+6.4,abs(p.z-11.)-7.1); if(led<.35){ vec4 h=textureLod(tLed,vec2((p.x+46.)/72.,(p.z-4.)/14.),0.); led=max((p.y+8.6-h.x)*.75,max(-(p.y+9.6),abs(p.z-11.)-7.)); } if(led<d){ d=led; gM=5.; }   /* a steel plate under a crust of frozen snow; its height is a picture */
        if(fine&&d<.4&&gM<4.5){ float calm=smoothstep(2.2,1.1,p.z)*smoothstep(1.2,.5,p.y)*smoothstep(4.,3.,abs(p.x)); d+=((nz(p*vec3(1.7,1.7,1.7)).x-.5)*.05+(nz(p*7.).y-.5)*.022*(1.-smoothstep(.03,.12,px)))*(1.-calm); } d*=.85; }
      else if(px<.02&&length(p.xy)<3.5&&abs(p.z)<1.05){ d=micro(p,px,fine); gM=2.; if(uGap<.02){ float hr=hair(p); if(hr<d){ d=hr; gM=4.; } vec2 c=p.xy-vec2(.22,HOLE); float pin=length(c)-PIN; if(pin<d){ d=pin; gM=1.; } } }
      return d; }`,
  world: DUSK + seen(`
    uniform sampler2D tFar,tRail; uniform vec2 uLight[46];
    // the flashlight, by the angle off its axis: a hot core that sits a little low and to the left, a wide soft skirt, one faint ring of the reflector, a trace of spill
    vec3 torch(vec3 v){ float w=1.-dot(v,uAxis), h=1.-dot(v,uHot); return vec3(1.,.90,.70)*.78*exp(-h/.0125)+vec3(1.,.80,.54)*(.50*exp(-w/.054)+.026*exp(-sq((w-.095)/.020)))+vec3(1.,.66,.36)*.060*exp(-w/.40); }
    // what lies behind the joint: the painted valley, in front of it whatever moves there
    vec4 valley(vec2 P,float lod){ return textureLod(tFar,(P-vec2(-1.,-.2))/vec2(2.1,.64),lod); }
    vec3 cars(vec2 P,float squash){ vec3 c=vec3(0.); float y=(P.y+.1857-.0030*smoothstep(-.8,-.15,P.x))*squash; for(int i=0;i<5;i++){ float f=float(i), to=i<3?1.:-1.; float x=fract(h1(f*3.7+2.)+to*uT*(.034+.014*h1(f*7.1+1.)))*.76-.90, seen=smoothstep(-.16,-.21,x); vec2 a=vec2(P.x-x-.0055*to,y), b=vec2(P.x-x+.0055*to,y); float g=(P.x-x)*to; c+=seen*(vec3(1.,.74,.42)*(2.6*exp(-dot(a,a)/.0000085)+.34*exp(-y*y/.000012)*smoothstep(.004,.010,g)*exp(-g*52.))+vec3(1.,.09,.035)*1.5*exp(-dot(b,b)/.000006)); } return c; }
    vec3 beyond(vec3 ro,vec3 rd,float px,inout float t){ vec2 P=rd.xy/max(-rd.z,.2); vec3 c;
      if(P.y>SH){ vec4 f=valley(P,0.); c=f.rgb; if(f.a>.01){ float n=nz(vec3(P.x*75.-uT*.20,P.y*60.-uT*.32,uT*.06)).x*.6+nz(vec3(P*vec2(170.,130.)-vec2(.5,.75)*uT,3.)).y*.4; c=mix(c,mix(SEEN(#b9b9d4),SEEN(#8a85aa),smoothstep(-.138,-.112,P.y)),sat(f.a*1.35)*smoothstep(.14,.50,n)); } if(P.y<-.165) c+=cars(P,1.); }
      else { // the river: the same picture upside down, torn by the waves; every lamp becomes a broken column
        float D=36./-P.y, k=SH-P.y, v; vec2 w=vec2(P.x*D,-D)*.30; float fx=px*D*.30; vec2 s=ripple(w,vec2(fx,0.),vec2(0.,fx/max(-P.y,.05)),v); s*=.40+1.1*smoothstep(.35,.7,nz(vec3(w*.10,uT*.03)).x); vec2 e=s*vec2(.030,.065)*smoothstep(0.,.018,k);
        c=valley(vec2(P.x,SH+k)+e,1.).rgb*.6+valley(vec2(P.x,SH+k+.018)+e*1.8,2.5).rgb*.4; c=mix(SEEN(#13213f),c,mix(.66,.30,smoothstep(0.,.10,k)));
        float l=max(valley(vec2(P.x+s.x*.040,SH+.006+k*.15),2.4).r-.45,0.); c+=vec3(1.,.64,.32)*l*(.25+1.15*smoothstep(.0,.11,s.y))*exp(-k*9.)+cars(vec2(P.x+s.x*.05,-.1857+k-.009),.32)*.45*(.4+1.6*smoothstep(.0,.12,s.y)); c*=mix(.5,1.,smoothstep(0.,.005,k)); }
      float r=(-20.-ro.z)/min(rd.z,-.01); vec2 q=((ro+rd*r).xy-vec2(-70.,-18.))/vec2(122.,8.8); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 g=textureLod(tRail,q,0.); c=c*(1.-g.a)+g.rgb; if(g.a>.5) t=r; }   /* the rail, where it stands */
      return c; }
    // the river far below, seen through the broken bar: black water, snow falling down to it, and one light for every person. The flakes stay dimmer and bluer than the lights and keep away from them (near): who counts must not count snow
    vec3 river(vec3 d,float px){ float t=36./max(-d.y,.05); vec2 p=d.xz*t; p.y+=6.; float fx=px*t,v; vec2 s=ripple(p*.62,vec2(fx*.62,0.),vec2(0.,fx*.62),v); float calm=.35+.9*smoothstep(.35,.7,nz(vec3(p*.07,uT*.02)).x); s*=calm;
      vec3 c=vec3(.0030,.0085,.0150)+vec3(.030,.055,.085)*pow(sat(.42+s.x*2.4+s.y*1.5),3.)+vec3(.10,.15,.21)*pow(sat(.25+s.x*2.2-s.y*1.2),7.);
      vec3 l=vec3(0.); float near=0.; for(int i=0;i<46;i++){ float f=float(i), r=h1(f*3.7+1.); vec2 q=p-uLight[i], w=q+s*2.6; float r2=dot(q,q); if(r2>90.) continue; near=max(near,exp(-r2*.35)); float k=.85+.15*sin(uT*(.7+r)+f); l+=mix(vec3(1.,.58,.24),vec3(1.,.78,.52),r)*k*(2.1*exp(-r2/.016)+.34*exp(-r2/.075)+.20*exp(-dot(w,w)/.16)+.030/(r2+2.4)); } c+=l*uCold;
      for(int k=0;k<5;k++){ float f=fract(uT*.045+float(k)*.2); float hh=mix(1.2,30.,f*f); vec2 u=d.xz*hh/max(-d.y,.05)*vec2(1.5)+float(k)*7.3; vec2 id=floor(u); vec2 h=h2(id+float(k)*13.); float r=length(fract(u)-.25-.5*h); c+=vec3(.085,.12,.18)*(1.-.85*near*uCold)*smoothstep(.055+fx*.4,.012,r)*step(.80,h.y)*smoothstep(0.,.12,f)*smoothstep(1.,.8,f); } return c; }
    // how much of the torch arrives inside the crack: up along the beam to the mouth, and is the mouth open there?
    float beam(vec3 q,float j){ vec3 l=normalize(vec3(.13,1.,uPool.y)); float u=max(-q.y,0.)/l.y; vec3 m=q+l*u; float open=wide(vec3(m.x,0.,m.z))-abs(m.x-mid(vec3(m.x,0.,m.z))); float a=1.; for(int k=1;k<=4;k++){ vec3 s=q+l*u*(float(k)-.5+.5*j)/4.; a=min(a,(wide(s)+.35-abs(s.x-mid(s)))*1.6); } return sat(open*1.1+.1)*sat(a)*exp(-sq((m.z-uPool.x)/uPool.z)); }
    // what the hair takes from the light on the steel under it. q on the steel, l towards the light: a core as wide as the hair, softer the higher it lies, and in the middle a little light that came through
    float shade(vec3 q,vec3 l){ float t=(.6-q.y)/l.y; for(int i=0;i<2;i++){ vec3 a=strand(q+l*t); t=max((line(clamp(a.x,-10.,10.)).x-q.y)/l.y,0.); } vec3 a=strand(q+l*t); float e=abs(a.z-line(clamp(a.x,-10.,10.)).y), w=thick(a.x), soft=.42+.40*t; return 1.-.92*smoothstep(w*1.6+soft,w*.4,e)*smoothstep(-9.9,-8.,a.x)*smoothstep(9.15,8.95,a.x)*(1.-.22*exp(-sq(e/(.5*w)))); }
    // light in a hair: a clear thread of horn. Lamp light goes in on one side, is gathered and leaves on the other as a warm band; the rims stay dark; one narrow white line on top, torn a little by the scales
    vec3 thread(vec3 p,vec3 rd,vec3 l,float b,float dim,inout vec3 n){ vec3 q=strand(p*100.); float s=clamp(q.x,-10.,10.); vec2 c=line(s), k=(line(s+.05)-line(s-.05))*10.; vec3 T=normalize(vec3(1.,k)), L=l, V=-rd; L.xz=rot(.42)*L.xz; V.xz=rot(.42)*V.xz;
      vec3 m=q-vec3(s,c); m=normalize(m-T*dot(m,T)); bool cut=q.x+.55*(q.y-c.x)>9.0; vec3 A=normalize(cross(V,T)); if(A.y<0.) A=-A; float u=dot(m,A), th=sqrt(max(1.-u*u,0.)), up=dot(normalize(L-T*dot(L,T)),A);
      vec3 through=exp(-vec3(.50,1.30,2.40)*(.18+1.15*th)*(.88+.30*nz(vec3(s*.30,4.,2.)).x)); float band=exp(-sq((u+.34*up)/.22)); vec3 o_=(through*(.24+1.55*band)+vec3(.85,.72,.52)*(.03+.12*band))*(b+dim*.35);
      o_*=1.-.72*smoothstep(.50,1.,abs(u)); o_*=1.-.20*exp(-sq((u+.02)/.15))*smoothstep(.40,.62,nz(vec3(s*.8,1.,1.)).x);
      float v=s/.13+1.5*nz(vec3(s*1.1,u*1.6+3.,3.)).x+1.1*u, f=fract(v), step_=smoothstep(0.,.30,f)*(1.-.35*f), own=h1(floor(v)*1.7+3.);   // flat scales, one over the other: each throws the light a little differently
      vec3 H=normalize(L+V); float N=dot(m,normalize(normalize(H-T*dot(H,T))+.40*normalize(V-T*dot(V,T)))), M=.35+.65*exp(-sq(dot(T,H)+.10*(own-.5))/.22);
      o_+=vec3(1.,.95,.86)*b*M*pow(max(N,0.),90.)*(1.1+.9*step_*own*2.)+vec3(1.,.66,.34)*b*M*pow(max(N,0.),9.)*.22*(.8+.4*step_);
      if(cut) o_=vec3(.52,.31,.14)*(b*.8+dim*.4)*(1.25-.6*length(q.yz-c)/thick(s))*(.75+.5*nz(q*6.).x); return o_; }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ bool mac=uMacro>.5; float far=mac?90.:3.4; float t=march(ro,rd,mac?uNear:.0015,far,px,mac?140:130,.86); vec3 p=ro+rd*t; bool hit=t<far; vec3 c; vec3 n=vec3(0.,1.,0.); float m=0.;
      float te=mac?max((ro.z-1.02)/max(-rd.z,.05),0.):0.; vec3 en=ro+rd*te; bool slit=!mac||(en.y<1.5&&length(en.xy-vec2(0.,HOLE))<HOLE+.01&&length(en.xy-vec2(.22,HOLE))>PIN-.01);                   // where the ray enters the slit
      if(hit){ bool deep_=mac&&abs(p.z)<1.02&&p.y<1.; n=normal(p,max(px*t,mac&&!deep_?.004:.00008)); map(p,px*t,true); m=gM; float in_=mac?(deep_&&m>.5&&m<2.5?smoothstep(1.,m>1.5?.985:.70,p.z):0.):1.; vec3 n0=n,cO=vec3(0.),cI=vec3(0.);
        vec3 q=(mac?level(p):p)*100.; vec3 L=uLamp-p; float r2=dot(L,L); L/=sqrt(r2);
        if(in_<1.){ float ao=occlusion(p,n,.9), rust, rough; vec3 alb, ng=n; // outside: aluminium paint, rust where water stood, lit by one torch from the side
          if(m>4.5){ vec4 h=textureLod(tLed,vec2((p.x+46.)/72.,(p.z-4.)/14.),0.); rust=1.; rough=.85; alb=mix(vec3(.80,.85,.95),vec3(.56,.68,.90),h.z*.75); n=normalize(n+(nz(p*vec3(3.1,1.,3.1)).xyz-.5)*.20+(nz(p*vec3(13.,1.,13.)).xyz-.5)*.10); }   /* snow, blue where a sole has pressed it to ice. rust=1: it mirrors nothing */
          else { vec3 pw=p+(nz(p*.9).xyz-.5)*1.6+(nz(p*3.1).yzx-.5)*.5; float a=nz(pw*.42).x*.42+nz(pw*1.3+3.).y*.28+nz(pw*3.9).z*.18+nz(pw*11.).x*.12; float run=nz(vec3(pw.x*1.5,p.y*.16,p.z)).x*.7+nz(vec3(pw.x*5.,p.y*.4,p.z)).y*.3; vec2 cc=p.xy-vec2(0.,HOLE); float seam=exp(-abs(length(cc)-HOLE)*1.1)+.6*exp(-abs(length(cc)-EYE)*1.6); rust=smoothstep(.52,.64,a+.17*seam+.34*(run-.5)*smoothstep(HOLE+3.,HOLE-3.,p.y)); if(m==1.) rust=smoothstep(.42,.62,a+.1); if(m==3.) rust=smoothstep(.40,.6,a);
          alb=mix(vec3(.50,.52,.53)*(.72+.35*nz(pw*2.).x+.2*nz(p*13.).y),mix(vec3(.23,.085,.030),vec3(.42,.19,.075),nz(p*9.).x),rust); Skin k0=skin(0,p+vec3(3.,7.,1.),n,rd,px*t,34.,.9), k1=skin(1,p.yxz+vec3(5.,2.,0.),n.yxz,rd.yxz,px*t,40.,1.2); rust=smoothstep(.35,.65,rust+k1.h*.55*rust*(1.-rust)*4.); alb=mix(alb*mix(1.,clamp(dot(k0.col/sMean[0],vec3(.333)),.6,1.2),.35),alb*clamp(k1.col/sMean[1],.25,2.6),rust); n=normalize(n+(k0.n-n)*(1.-rust)*.5+(k1.n.yxz-n)*rust); rough=mix(.42,.86,rust); }
          float sh=shadow(p+ng*.03,L,.05,min(sqrt(r2)-1.4,30.),m>4.5?5.:9.,j), pit=1.; if(m>4.5){ /* a print is deep enough to keep the warm light out; and the torch takes light from the snow it lies in */ vec3 d=normalize(vec3(2.6,4.6,8.)-p); for(int i=1;i<=7;i++){ float u=.07*float(i)*(1.+.28*float(i))*(.8+.4*j); vec3 q=p+d*u; float over=textureLod(tLed,vec2((q.x+46.)/72.,(q.z-4.)/14.),0.).x-8.6-q.y; pit=min(pit,1.-over/(.07+.16*u)); } pit=sat(pit); pit*=pit*(3.-2.*pit); vec3 a=p-uLamp; float s=clamp(dot(a,uAxis),-9.4,-.6), e=length(a-uAxis*s); pit=max(pit,.72*smoothstep(4.6,2.6,e)); sh=max(sh,.55*smoothstep(4.6,2.4,e)); ao=mix(ao,1.,.5*smoothstep(4.,2.,e))*(.30+.70*smoothstep(.80,1.50,e)); }
          vec3 lc=torch(-L)*520.*uLit/(r2+20.); if(m>4.5) lc+=vec3(1.,.72,.44)*uLit*12./(r2+18.); c=shine(alb,rough,0.,n,-rd,L)*lc*sh;  if(m>4.5) c+=alb*ao*(vec3(.036,.064,.128)+vec3(.060,.030,.034)*max(dot(n,vec3(-.33,.38,-.86)),0.));
          /* what comes back: from the lit steel, and from the snow under the torch. It is what opens the shaded rim of the eye and the back bar */ vec3 b1=vec3(2.6,4.6,8.)-p, b2=vec3(-6.5,-7.4,8.)-p; float q1=dot(b1,b1), q2=dot(b2,b2); c+=alb*ao*uLit*(vec3(1.,.68,.38)*(m>4.5?15.*(.20+.80*pit):6.)*sat(.42+.58*dot(n,b1)/sqrt(q1))/(q1+50.)+vec3(1.,.60,.30)*8.*sat(.35+.65*dot(n,b2)/sqrt(q2))/(q2+34.));
          c+=alb*ao*(vec3(.040,.062,.100)*(.55+.45*n.y)+vec3(.050,.030,.018)*max(-n.y,0.)); c+=mix(vec3(.105,.085,.100),vec3(.020,.034,.066),smoothstep(-.12,.5,reflect(rd,n).y))*fresnel(max(dot(-rd,n),0.),.05)*(1.-rust)*.8*ao; cO=c; n=n0; }
        if(in_>0.){ float ao=occlusion(p,n,.012); // inside: broken steel, brown where air and water have been, bright faces deeper down
          float y=max(-q.y,0.); vec3 qw=q+(nz(q*.6).xyz-.5)*2.; float a=nz(qw*.32).x*.5+nz(qw*1.0).y*.3+nz(qw*3.3).z*.2; float rust=smoothstep(.42,.70,a+.36-.105*y); rust*=m==2.?1.:.7; float top=m==2.?smoothstep(-.9,-.15,q.y)*smoothstep(.35,.75,n.y):0., lip=abs(q.x-mid(q))-wide(vec3(q.x,0.,q.z)); float cr=crust(q,max(lip,0.)); rust=mix(rust,cr,top); float dirt=top*(1.-cr)*max(smoothstep(.05,.6,pits(q.xz*.42,3.)),.8*smoothstep(.1,.7,pits(q.xz*1.3,11.))); vec3 st=mix(vec3(.27,.30,.34),vec3(.52,.55,.59),nz(q*.9+7.).x); vec3 alb=mix(st,mix(vec3(.25,.085,.022),vec3(.62,.29,.085),nz(q*2.3).y),rust); alb*=mix(1.,.55+.75*nz(vec3(q.x*.33,1.,q.z*.33)).y,top); alb=mix(alb,vec3(.105,.050,.024),dirt*.85); alb=mix(alb,alb*(.45+1.1*nz(vec3(q.x*5.,q.y,q.z*5.)).x),top*rust); if(m==4.) alb=vec3(.23,.115,.050); if(m==1.) alb=mix(vec3(.13,.115,.10),vec3(.17,.075,.030),smoothstep(.45,.62,nz(q*.30).x*.6+nz(q*1.1).y*.4))*(.5+nz(q*2.3).z);
          { Skin r1=skin(1,q+vec3(3.,0.,9.),n,rd,px*t*100.,17.,1.6), r2=skin(2,q.zyx+vec3(1.,0.,4.),n.zyx,rd.zyx,px*t*100.,24.,1.1); float on=step(1.5,m)*step(m,2.5); alb=mix(alb,alb*clamp(r1.col/sMean[1],.2,2.8),on*rust); alb=mix(alb,alb*clamp(dot(r2.col/sMean[2],vec3(.333)),.35,1.9),on*(1.-rust)); n=normalize(n+(r1.n-n)*on*rust+(r2.n.zyx-n)*on*(1.-rust)*.8); } alb=mix(alb,alb*vec3(.62,.50,.44),top*rust); vec3 l=normalize(vec3(.13,1.,uPool.y)); float b=beam(q,j)*uPool.w; float lit=exp(-sq((q.z-uPool.x)/uPool.z)-sq((q.x-3.)/(q.x<3.?9.:15.)))*uPool.w; b=mix(b,lit,top); float hs=mac||uGap>.02||m!=2.||q.y<-3.||abs(q.z+7.)>6.5||abs(q.x)>11.?1.:shade(q,l); b*=hs; float nl=max(dot(n,l),0.); vec3 H=normalize(l-rd); vec3 warm=vec3(1.,.88,.66); float bare=(1.-max(rust,dirt))*step(1.5,m)*step(m,2.5); float nh=max(dot(n,H),0.), sp=pow(nh,mix(30.,7.,rust))*(1.-.8*rust); /* bare steel hardly scatters: a face is bright where it mirrors the opening, dark beside it */ alb*=1.-.62*bare; vec3 rf=reflect(rd,n); float sky=smoothstep(-.15,.95,rf.y)*(.35+.65*smoothstep(.7,.1,abs(rf.x)));
          float near=exp(-sq((q.z-uPool.x)/(uPool.z*2.1)))*uPool.w*mix(1.,hs,.9); float side=.5+.5*dot(n,normalize(vec3(0.,m==1.?-.55:.55,uPool.x-q.z)));
          c=alb*warm*b*(nl*4.6+.30)+warm*sp*b*2.0+bare*st*(warm*(b*(1.5*pow(nh,9.)+3.2*pow(nh,70.))+near*ao*sky*1.15*exp(-max(y,0.)*.05))+vec3(.16,.24,.36)*ao*sky*.55*(1.-uGap)*exp(-y*.10)); c+=alb*warm*vec3(1.,.80,.62)*near*side*ao*1.05*exp(-max(y,0.)*.075)*(m==1.?1.5:1.);                                                  // light that has already bounced once
          float shut=(1.-top)*(1.-uGap); c*=mix(1.,.02+.98*exp(-max(y-.7,0.)*.50),shut); c*=mix(1.,.66,top); float up=exp(-y*mix(.16,.40,shut)); c+=alb*ao*(m==1.?.35:1.)*vec3(.150,.225,.340)*(.40+.60*up)*(.55+.45*n.y)*(1.-uGap);                                                                     // what is left without the torch
          if(uGap>.001){ vec3 cold=vec3(.115,.185,.265); float dn=.5-.5*n.y; float ck=pow(max(dot(n,normalize(vec3(-sign(q.x)*.30,-.62,.72))),0.),2.); c+=alb*ao*ao*cold*(.20*dn+4.4*ck*sqrt(ck)+.13)*uGap*exp(-max(0.,9.-y)*.055)+cold*pow(max(dot(reflect(rd,n),vec3(0.,-1.,0.)),0.),5.)*(1.-rust)*.35*uGap; c*=mix(1.,.34+.56*smoothstep(55.,8.,y),uGap); c+=alb*ao*ao*cold*vec3(.9,1.,1.1)*uGap*.50*smoothstep(8.,60.,y)*(.25+.75*dn); c+=alb*(cold*1.15+vec3(.10,.05,.02)*uCold)*uGap*smoothstep(50.,160.,y); c+=alb*ao*uGap*top*(vec3(.19,.21,.27)*(.4+.6*n.y)); c+=alb*vec3(1.,.60,.27)*uCold*dn*ao*.13*smoothstep(0.,14.,y)*(.25+1.3*nz(qw*.55+5.).x*nz(qw*2.1).y*2.); }
          if(m==4.) c=thread(p,rd,l,lit,.10+.5*near,n); else c*=mix(1.,hs,.30); cI=c; }
        c=mix(cO,cI,in_);
      } else { t=far; if(mac) c=beyond(ro,rd,px,t); else c=rd.y<0.?river(rd,px):vec3(.0); }
      if(mac){ // the beam in cold air, snow
        for(int k=0;k<4;k++){ float dd=8.+float(k)*7.5; if(dd>t) break; vec3 q=ro+rd*dd; vec2 u=vec2(dot(q,normalize(uX)),dot(q,normalize(uY)))/(1.+float(k)*.35); u+=vec2(.35*sin(uT*.3+float(k)),uT*(1.1+.2*float(k))); vec2 id=floor(u); vec2 h=h2(id+float(k)*17.); float r=length(fract(u)-.2-.6*h); vec3 v=q-uLamp; c+=(vec3(.10,.13,.18)+torch(normalize(v))*uLit*78./(dot(v,v)+30.))*smoothstep(.030+.030*h.y,.004,r)*(.35+.9*h.y*h.y)*step(.55,h.x)*uSnow; } }
      if(slit&&t>te){ // dust in the beam
        float tm=min(t-te,.6); vec3 s=vec3(0.); for(int i=0;i<14;i++){ float f=(float(i)+j)/14.*tm; vec3 q=(en+rd*f)*100.; if(q.y<0.) s+=beam(q,j)*mix(exp(q.y*.55),1.,uGap)*(.45+1.1*nz(q*.35+vec3(0.,-uT*.15,uT*.1)).x); else s+=.22*exp(-sq((q.z-uPool.x)/uPool.z)); } c+=vec3(1.,.84,.58)*s*tm/14.*uPool.w*1.2;
        for(int k=1;k<=5&&!mac;k++){ float dd=.028*float(k)*(1.+.2*float(k)); if(dd>t) break; vec3 q=(ro+rd*dd)*100.; vec3 u=q*.55+vec3(uT*.05,-uT*.04,uT*.07); vec3 id=floor(u); float h=h1(dot(id,vec3(1.,57.,113.))); float r=length(fract(u)-.3-.4*vec3(h,fract(h*7.),fract(h*13.))); c+=vec3(1.,.80,.5)*smoothstep(.05,.012,r)*step(.72,h)*(beam(q,j)*2.2+.02)*uPool.w; }
        c=mix(c,vec3(.006,.008,.012),smoothstep(.45,1.05,t-te)*(1.-uGap)); }                                                                                                    // the back of the slit is dark
      if(mac&&uAir>.01){ // the cone in the cold air: last, so that it lies over steel, slit and valley alike
        /* rays are spent by angle as the lamp sees them: most of them where the cone is. Its rim is soft; it gets weaker with every inch but reaches the steel */
        vec3 to=ro-uLamp; float tm=min(t,60.), b_=dot(to,rd), D=sqrt(max(dot(to,to)-b_*b_,.16)), a0=atan(b_/D), a1=atan((tm+b_)/D), s=0.; for(int i=0;i<16;i++){ float u=D*tan(mix(a0,a1,(float(i)+j)/16.))-b_; vec3 q=ro+rd*u, v=q-uLamp; float al=dot(v,uAxis); if(al<0.) continue; v+=uAxis*4.5; float r=length(v), w=1.-dot(v/r,uAxis); s+=(exp(-w/.0085)+.12*exp(-w/.04))*smoothstep(24.,17.,al)*(D*D+(u+b_)*(u+b_))/D/(2.6+.16*al)*(.55+.9*nz(q*.42+vec3(-.06,.10,0.)*uT).x); } c+=vec3(1.,.82,.55)*s*(a1-a0)/16.*.21*uLit*uAir;
        for(int k=0;k<6;k++){ float dd=(k<3?32.2:34.)+float(k)*1.7; if(dd>t) break; vec3 q=ro+rd*dd, v=q-uLamp+uAxis*4.5; float r=length(v), w=1.-dot(v/r,uAxis); if(w>.04||r<4.6) continue; vec2 u=vec2(dot(q,normalize(uX)),dot(q,normalize(uY)))*1.05+float(k)*3.7; u+=vec2(.30*sin(uT*.4+float(k)*2.),uT*(1.2+.15*float(k))); vec2 h=h2(floor(u)+float(k)*23.+5.); float e=length(fract(u)-.2-.6*h); c+=vec3(1.,.90,.72)*smoothstep(.060+.085*h.y*h.y,.020,e)*step(.50,h.x)*exp(-w/.010)*smoothstep(21.,13.,r)*2.4*uLit*uAir; }   /* flakes that fall through the cone light up */
      }
      return vec4(max(c,0.),t); }`) } });
  W.sun(200, 20);
  // the torch on the ledge, its neck on a heap of snow: a scanned object in the traced picture, warm glass towards the steel
  const aim = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), turn = new THREE.Matrix4();
  const torch = kit.model(S, 'torch', { size: 9.4 }), hold = new THREE.Group(); S.world.add(hold); hold.add(torch); torch.position.set(.917, -torch.box.y / 2, 0);  S.thingsNear = .5;
  const cue = kit.cues(), v = new THREE.Vector3(), l = new THREE.Vector3(), mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => kit.smooth(kit.clamp((x - a) / (b - a)));
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) {
      const p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, dive = kit.ease(kit.clamp(p1 / .56)), d = Math.exp(mix(Math.log(43), Math.log(.17), dive)), inside = d < 1.02;
      // one path for the whole ride: d is the distance to the crack, equal time for every factor of ten
      const out = kit.smooth(kit.clamp((d - .9) / 38)), low = sm(.9, .22, d);
      v.set(-11.5 * out - 2.2 * sm(1, 9, d) * (1 - out), mix(.1, 3.2, out), d); l.set(-10.8 * out, mix(.06, 3.4, Math.pow(out, .8)), 0);
      v.y = mix(v.y, .058, low); v.x = mix(v.x, .034, low); l.y = mix(l.y, -.030, low); l.x = mix(l.x, -.030, low); l.z = mix(0, -.03, low);
      let fov = mix(43, 62, low);
      if (p2 > 0) { const k = kit.ease(kit.clamp(p2 / .50)); v.lerp(new THREE.Vector3(.004, .02, .10), k); l.lerp(new THREE.Vector3(.0, -.20, -.02), k); fov = mix(fov, 58, k); }
      const gap = kit.ease(kit.clamp((p2 - .22) / .34)), snap = p2 > .20 && p2 < .5 ? Math.sin(state.t * 70) * .0016 * (1 - kit.clamp((p2 - .22) / .28)) : 0; v.x += snap; v.y += snap * .6;
      const sway = Math.max(.0012, .0024 * d); v.x += Math.sin(state.t * .21) * sway; v.y += Math.sin(state.t * .27 + 1) * sway * .6;
      W.camera(v, l, fov); S.camera.near = inside ? .001 : .5; S.camera.far = 400; S.camera.updateProjectionMatrix();
      W.lens.focus = Math.exp(mix(Math.log(v.distanceTo(l) * .98), Math.log(.13), sm(1.1, .3, d))); W.lens.aperture = W.lens.focus * mix(.0035, .0037, sm(1, 40, d));
      W.u.uNear.value = kit.clamp((d - 1.02) * .16 + .0015, .0015, .4); W.u.uBend.value = sm(1.02, 2.2, d);
      
      const u = W.u; u.uMacro.value = inside ? 0 : 1; u.uGap.value = gap; const sec = (state.p[0] ?? 0) * (spec.beats[0].seconds ?? 6), on = sec - 1; u.uLit.value = on < 0 ? 0 : on < .07 ? .6 : on < .16 ? .12 : 1; /* the flashlight comes on */ u.uCold.value = sm(.45, .8, p2); u.uSnow.value = sm(1.5, 12, d); u.uAir.value = sm(7, 34, d);   /* who comes near stands in the cone and no longer sees it */
      // the torch is laid down on its heap of snow: it turns on its neck, the tail sinks below the picture, the light climbs from the lower rim of the eye to the pin between 1.2 and 3 s. Then it lies, and trembles as the whole bridge does
      const lift = sm(1.2, 3, sec), T = state.t; aim.set(...AIM).lerp(FIRST, 1 - lift); aim.x += .10 * Math.sin(T * 5.1) + .06 * Math.sin(T * 8.3 + 1); aim.y += .09 * Math.sin(T * 4.3 + 2) + .06 * Math.sin(T * 7.7);
      dir.copy(aim).sub(REST).normalize(); hold.position.copy(REST).addScaledVector(dir, 4.7 - NECK); side.set(-.08, -.33, -.94).addScaledVector(dir, -side.dot(dir)).normalize(); up.crossVectors(dir, side); hold.quaternion.setFromRotationMatrix(turn.makeBasis(side, up, dir));   // its cord hangs behind it, where the lens does not see it
      u.uLamp.value.copy(REST).addScaledVector(dir, 9.4 - NECK); u.uAxis.value.copy(dir); u.uHot.value.set(dir.x - .055, dir.y - .045, dir.z).normalize();
      // the torch passes overhead, once, and goes on
      const go = kit.clamp((p1 - .50) / .50); u.uPool.value.set(mix(34, -7, kit.smooth(go)), mix(.25, -.45, go), mix(9.5, 13, go), mix(1, 0, sm(.18, .46, p2)));
      hold.visible = !inside; caps.update(state); tag.place([.100, .016, -.026], state.beat === 1 ? sm(.74, .92, p1) : 0);
      cue.update(state, [[(state.p[0] ?? 0) * (spec.beats[0].seconds ?? 6) > 1, 'switch', { gain: .8 }], [p1 > .06, 'whoosh', { gain: .35, pitch: .6 }], [p1 > .52, 'creak', { gain: .25, pitch: .7 }], [p2 > .21, 'snap', { gain: .9, pitch: .6 }], [p2 > .24, 'boom', { gain: .7 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', inside ? .05 + .5 * gap : .3); ctx.audio.param('hum', .12); } },
    render(target, state) { const p2 = state.p[2] ?? 0; W.render(target, state, { post: { exposure: 1.12, contrast: 1.12, saturation: 1.08, bloom: .55, threshold: .9, vignette: .34, halation: .5 } }); } };
}
