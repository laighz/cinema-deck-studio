// The peak. 1 unit = 1 inch. The eye of one steel bar of the chain, its pin, and a crack a tenth of an inch deep on the inside of the hole.
// Beat 1: a torch looks at the outside. Beat 2: one move from an arm's length through the slit beside the pin to the bare steel inside the
// joint: pits, a crust of rust, and a crack; the light of the torch runs over it and goes on. Beat 3: down into the crack, the
// walls part, and far below lies the river: 46 lights in two lanes, where the road went down.
// Drawn: the width of the crack, its walls, the hair as a scale. From the facts: the depth (0.1), the number of lights (46).
(ctx, spec) => {
  const { kit, THREE } = ctx, S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats), tag = kit.label(S, spec.options?.hair || '', { size: 38, tint: '#17120d' });
  const U = { uGap: 0, uPool: new THREE.Vector4(0, 0, 0, 0), uMacro: 1, uCold: 0, uLamp: new THREE.Vector3(), uAim: new THREE.Vector3(), uSnow: 0, uLit: 1, uNear: .4, uBend: 1 };
  const W = kit.world(S, { dof: true, quality: .6, skins: ['flaked', 'rust', 'scaled'], waves: kit.waves({ size: [17, 3.3], slope: [.10, .13], dir: .6, spread: 1. }), uniforms: U, glsl: { map: `
    uniform float uGap,uMacro,uCold,uSnow,uLit,uNear,uBend; uniform vec4 uPool; uniform vec3 uLamp,uAim;
    const float HOLE=5.75, EYE=13.75, PIN=5.5; float gM; float sq(float x){ return x*x; }
    float plates(vec2 u,float seed){ vec2 b=floor(u),d=vec2(0.),id=b; float best=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=b+vec2(x,y); vec2 e=u-k-h2(k+seed); float r=dot(e,e); if(r<best){ best=r; d=e; id=k; } } vec2 t=h2(id*1.7+seed+9.)-.5; return dot(d,t)*1.5+(h1(id.x*7.1+id.y*3.3+seed)-.5)*.55; }   // steel breaks along grains: small flat faces, each tilted its own way
    // the crack, in hundredths of an inch: 10 deep, runs along z, winds a little, closes to nothing at the bottom and at both ends
    float mid(vec3 q){ return .95*sin(q.z*.085+.4)+.38*sin(q.z*.23+1.)+.45*sin(q.y*.42+q.z*.1)*sat(-q.y*.3); }
    float deep(float z){ return 10.*sqrt(max(1.-z*z/2500.,0.)); }
    float wide(vec3 q){ float D=max(deep(q.z),.01); float a=2.25*pow(sat(1.+q.y/D),.60)*sat(D*.4)-max(0.,-q.y-D)*.8; return mix(a,2.+uGap*(3.4+max(-q.y-2.,0.)*.95),sat(uGap*3.)); }
    // the skin of the steel: no direction anywhere, or it reads as a smeared picture. Pits where water stood, a crust of rust with a height of its own
    float pits(vec2 u,float seed){ u+=(nz(vec3(u*.9,seed)).xy-.5)*1.5+(nz(vec3(u*2.7,seed+4.)).yz-.5)*.55; vec2 b=floor(u); float o=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 k=b+vec2(x,y); vec2 h=h2(k+seed); float r=length(u-k-h)/(.16+.42*h.x*h.y+.05); o=max(o,(1.-smoothstep(.1,1.,r))*step(.45,h.y)*(.3+.7*h.x*h.x)); } return o; }
    float crust(vec3 q,float lip){ float a=nz(vec3(q.x*.24,3.,q.z*.24)).x*.46+nz(vec3(q.x*.62,8.,q.z*.62)).y*.30+nz(vec3(q.x*1.7,1.,q.z*1.7)).z*.24; return smoothstep(.02,.20,a-.33-lip*(q.x<mid(q)?mix(.030,.075,smoothstep(8.,-6.,q.z)):.030)+.10*exp(-max(lip,0.)*.8)); }
    float micro(vec3 p,float px,bool fine){ vec3 q=p*100.; px*=100.; float d=q.y;
      float w=wide(q), x=abs(q.x-mid(q))-w; float e=0.; if(abs(x)<2.2&&q.y<3.){ float sd=q.x>mid(q)?31.:7.; vec2 u=vec2(q.z,q.y)+(nz(q*.21).xy-.5)*1.6; float w1=q.y*.62+1.1*nz(vec3(q.z*.045,q.y*.10,sd)).x*3.+.10*sin(q.z*.31); float sh=fract(w1); e=(nz(q*vec3(.10,.16,.07)+sd).z-.5)*1.7+(sh-smoothstep(.80,1.,sh)*1.)*.42; if(fine&&abs(x)<1.){ e+=plates(u*1.9+3.,sd+5.)*.115*(1.-smoothstep(.10,.4,px)); if(px<.12) e+=plates(u*5.3,sd+8.)*.045*(1.-smoothstep(.03,.12,px)); } e*=smoothstep(2.2,1.2,abs(x))*sat(w*1.4+.25); }
      float pit=1.1*exp(-dot(q.xz-vec2(.8,-9.),q.xz-vec2(.8,-9.))*.05); d+=pit; if(fine){ float k=smoothstep(1.5,0.,abs(d)), cr=crust(q,max(x,0.)); vec2 g=q.xz; float near=1.-smoothstep(.06,.30,px); float bare=1.-.75*cr; d+=k*bare*(.34*pits(g*.42,3.)+.15*pits(g*1.3,11.)*near)+k*((nz(vec3(g.x*.38,5.,g.y*.38)).x-.5)*.30+(nz(vec3(g.x*3.1,2.,g.y*3.1)).x-.5)*.055*near+(nz(vec3(g.x*8.3,7.,g.y*8.3)).x-.5)*.020*near); vec4 r1=nz(vec3(g.x*1.3,6.,g.y*1.3)),r2=nz(vec3(g.x*3.7+r1.y*2.,4.,g.y*3.7+r1.z*2.)); d-=k*cr*(.14+.30*r1.x+.20*abs(r2.y*2.-1.)*near+.10*nz(vec3(g.x*11.,9.,g.y*11.)).z*near); }
      float s=-smax(-d,x+e,.55); s=smax(d,-(x+e),.7)*.55; gM=2.; return s*.01; }
    float hair(vec3 p){ vec3 q=p*100.-vec3(.3,.62,-7.); q.xz=rot(.42)*q.xz; q.y-=.05*q.x*q.x*.18-.10; q.z-=.35*sin(q.x*.35); return (length(q.yz)-.15-.012*sin(q.x*21.))*.8*.01+max(abs(q.x)-9.,0.)*.01; }
    float plate(vec2 p,float z,float z0,float half_,float dir,float cut){ vec2 c=p-vec2(0.,HOLE); float e=length(c)-EYE; float bar=max(abs(c.y)-6.,-dir*c.x); float o=smin(e,bar,5.); o=max(o,HOLE-cut-length(c)); vec2 w=vec2(o,abs(z-z0)-half_); return min(max(w.x,w.y),0.)+length(max(w+.12,0.))-.12*step(-.12,max(w.x,w.y)); }
    // the floor of the hole is round. On the way in it is unrolled, so that inside it lies level
    vec3 level(vec3 p){ return vec3(p.x,mix(p.y,HOLE-length(p.xy-vec2(0.,HOLE)),uBend),p.z); }
    float map(vec3 p,float px,bool fine){ float d=1e3; gM=0.;
      if(uMacro>.5){ bool floor_=px<.02&&length(p.xy)<3.5&&abs(p.z)<1.05; d=plate(p.xy,p.z,0.,1.,1.,floor_?.15:0.); if(floor_){ float k=smax(micro(level(p),px,fine),abs(p.z)-1.,.06); if(k>d){ d=k; gM=2.; } }
        float b=plate(p.xy,p.z,-2.6,1.,-1.,0.); if(b<d){ d=b; gM=0.; }
        vec2 c=p.xy-vec2(.22,HOLE); float pin=max(length(c)-PIN,abs(p.z+.9)-3.1); pin=max(pin,(length(c)+p.z-PIN-1.95)*.7); vec2 h=abs(c); float nut=max(max(h.x*.866+h.y*.5,h.y)-3.3,abs(p.z-2.6)-.75); nut=max(nut,(length(c)+p.z-6.6)*.7); pin=min(pin,nut); float th=max(length(c)-1.25,abs(p.z-3.3)-.75); pin=min(pin,th); if(pin<d){ d=pin; gM=1.; }
        float ring=max(abs(length(c)-6.7)-1.25,abs(p.z+1.3)-.28); if(ring<d){ d=ring; gM=3.; }                                                       // a washer between the two bars: it closes the slit from behind
        float led=max(abs(p.y+9.1)-.5,abs(p.z-11.)-7.); vec2 rv=vec2(mod(p.x+2.,5.)-2.5,p.z-16.2); float riv=max(length(vec3(rv.x,(p.y+8.6)*1.5,rv.y))-.62,-p.y-8.7); led=min(led,riv); if(led<d){ d=led; gM=3.; }
        if(fine&&d<.4){ float calm=smoothstep(2.2,1.1,p.z)*smoothstep(1.2,.5,p.y)*smoothstep(4.,3.,abs(p.x)); d+=((nz(p*vec3(1.7,1.7,1.7)).x-.5)*.05+(nz(p*7.).y-.5)*.022*(1.-smoothstep(.03,.12,px)))*(1.-calm); } d*=.85; }
      else if(px<.02&&length(p.xy)<3.5&&abs(p.z)<1.05){ d=micro(p,px,fine); gM=2.; if(uGap<.02){ float hr=hair(p); if(hr<d){ d=hr; gM=4.; } vec2 c=p.xy-vec2(.22,HOLE); float pin=length(c)-PIN; if(pin<d){ d=pin; gM=1.; } } }
      return d; }`,
  world: `
    // evening over the valley: cold blue, a last pale strip, lights of a town out of focus
    vec3 dusk(vec3 d){ float y=d.y; vec3 c=mix(vec3(.060,.082,.115),vec3(.012,.022,.046),smoothstep(-.05,.55,y)); c+=vec3(.10,.060,.045)*exp(-abs(y+.06)*9.); float hill=-.075+.05*nz(vec3(d.x*3.,2.,4.)).x+.02*nz(vec3(d.x*11.,5.,1.)).y; c=mix(c,vec3(.013,.021,.035)+vec3(.020,.028,.042)*exp(-abs(y-hill)*16.),smoothstep(.012,-.012,y-hill));
      for(int i=0;i<9;i++){ float f=float(i); vec2 u=vec2(-.62+f*.155+.06*h1(f*3.1),-.10-.035*h1(f*7.7)); float r=length(vec2(d.x,y)-u); c+=mix(vec3(1.,.50,.18),vec3(1.,.74,.42),h1(f*5.))*smoothstep(.013,.004,r)*(.16+.20*h1(f*9.3)); } float u=d.x*5.5+.2, a=min(abs(fract(u+y*4.2)-.5),abs(fract(u-y*4.2)-.5)); float lat=smoothstep(.115,.045,a)*smoothstep(-.34,-.31,y)*smoothstep(-.10,-.13,y); lat=max(lat,smoothstep(.017,.008,abs(y+.115))); lat=max(lat,smoothstep(.020,.010,abs(y+.325))); return c*(1.-.72*lat); }
    // the river far below, seen through the broken bar: black water, snow falling down to it, and one light for every person
    vec3 river(vec3 d,float px){ float t=36./max(-d.y,.05); vec2 p=d.xz*t; p.y+=6.; float fx=px*t,v; vec2 s=ripple(p*.62,vec2(fx*.62,0.),vec2(0.,fx*.62),v); float calm=.35+.9*smoothstep(.35,.7,nz(vec3(p*.07,uT*.02)).x); s*=calm;
      vec3 c=vec3(.0030,.0085,.0150)+vec3(.030,.055,.085)*pow(sat(.42+s.x*2.4+s.y*1.5),3.)+vec3(.10,.15,.21)*pow(sat(.25+s.x*2.2-s.y*1.2),7.);
      vec3 l=vec3(0.); for(int i=0;i<46;i++){ float f=float(i); vec2 h=h2(vec2(f*3.7+1.,f*1.3+7.)); float lane=mod(f,2.)-.5, at_=floor(f*.5)-11.; vec2 a=vec2(lane*3.1+(h.x-.5)*.95,at_*1.22+(h.y-.5)*1.05); a=rot(.30)*a+vec2(1.6,-10.); vec2 q=p-a, w=q+s*3.4; float r2=dot(q,q),g2=dot(w,w); float k=.85+.15*sin(uT*(.7+h.x)+f); l+=mix(vec3(1.,.58,.24),vec3(1.,.78,.52),h.x)*k*(.016/(r2+.010)+.050/(g2+.12)+.011/(r2+1.6)); } c+=l*uCold;
      for(int k=0;k<5;k++){ float f=fract(uT*.045+float(k)*.2); float hh=mix(1.2,30.,f*f); vec2 u=d.xz*hh/max(-d.y,.05)*vec2(1.5)+float(k)*7.3; vec2 id=floor(u); vec2 h=h2(id+float(k)*13.); float r=length(fract(u)-.25-.5*h); c+=vec3(.20,.26,.34)*smoothstep(.055+fx*.4,.012,r)*step(.80,h.y)*smoothstep(0.,.12,f)*smoothstep(1.,.8,f); } return c; }
    // how much of the torch arrives inside the crack: up along the beam to the mouth, and is the mouth open there?
    float beam(vec3 q,float j){ vec3 l=normalize(vec3(.13,1.,uPool.y)); float u=max(-q.y,0.)/l.y; vec3 m=q+l*u; float open=wide(vec3(m.x,0.,m.z))-abs(m.x-mid(vec3(m.x,0.,m.z))); float a=1.; for(int k=1;k<=4;k++){ vec3 s=q+l*u*(float(k)-.5+.5*j)/4.; a=min(a,(wide(s)+.35-abs(s.x-mid(s)))*1.6); } return sat(open*1.1+.1)*sat(a)*exp(-sq((m.z-uPool.x)/uPool.z)); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ bool mac=uMacro>.5; float far=mac?90.:3.4; float t=march(ro,rd,mac?uNear:.0015,far,px,mac?140:130,.86); vec3 p=ro+rd*t; bool hit=t<far; vec3 c; vec3 n=vec3(0.,1.,0.); float m=0.;
      float te=mac?max((ro.z-1.02)/max(-rd.z,.05),0.):0.; vec3 en=ro+rd*te; bool slit=!mac||(en.y<1.5&&length(en.xy-vec2(0.,HOLE))<HOLE+.01&&length(en.xy-vec2(.22,HOLE))>PIN-.01);                   // where the ray enters the slit
      if(hit){ bool deep_=mac&&abs(p.z)<1.02&&p.y<1.; n=normal(p,max(px*t,mac&&!deep_?.004:.00008)); map(p,px*t,true); m=gM; float in_=mac?(deep_&&m>.5&&m<2.5?smoothstep(1.,m>1.5?.985:.70,p.z):0.):1.; vec3 n0=n,cO=vec3(0.),cI=vec3(0.);
        vec3 q=(mac?level(p):p)*100.; vec3 L=uLamp-p; float r2=dot(L,L); L/=sqrt(r2);
        if(in_<1.){ float ao=occlusion(p,n,.9); // outside: aluminium paint, rust where water stood, lit by one torch from the side
          vec3 pw=p+(nz(p*.9).xyz-.5)*1.6+(nz(p*3.1).yzx-.5)*.5; float a=nz(pw*.42).x*.42+nz(pw*1.3+3.).y*.28+nz(pw*3.9).z*.18+nz(pw*11.).x*.12; float run=nz(vec3(pw.x*1.5,p.y*.16,p.z)).x*.7+nz(vec3(pw.x*5.,p.y*.4,p.z)).y*.3; vec2 cc=p.xy-vec2(0.,HOLE); float seam=exp(-abs(length(cc)-HOLE)*1.1)+.6*exp(-abs(length(cc)-EYE)*1.6); float rust=smoothstep(.52,.64,a+.17*seam+.34*(run-.5)*smoothstep(HOLE+3.,HOLE-3.,p.y)); if(m==1.) rust=smoothstep(.42,.62,a+.1); if(m==3.) rust=smoothstep(.40,.6,a);
          vec3 alb=mix(vec3(.50,.52,.53)*(.72+.35*nz(pw*2.).x+.2*nz(p*13.).y),mix(vec3(.23,.085,.030),vec3(.42,.19,.075),nz(p*9.).x),rust); Skin k0=skin(0,p+vec3(3.,7.,1.),n,rd,px*t,34.,.9), k1=skin(1,p.yxz+vec3(5.,2.,0.),n.yxz,rd.yxz,px*t,40.,1.2); rust=smoothstep(.35,.65,rust+k1.h*.55*rust*(1.-rust)*4.); alb=mix(alb*mix(1.,clamp(dot(k0.col/sMean[0],vec3(.333)),.6,1.2),.35),alb*clamp(k1.col/sMean[1],.25,2.6),rust); vec3 ng=n; n=normalize(n+(k0.n-n)*(1.-rust)*.5+(k1.n.yxz-n)*rust); float rough=mix(.42,.86,rust);
          vec3 ax=normalize(uAim-uLamp); float cone=smoothstep(.80,.965,dot(-L,ax)); float hot=smoothstep(.955,.995,dot(-L,ax)); float sh=shadow(p+ng*.03,L,.05,min(sqrt(r2)-1.4,30.),9.,j);
          vec3 lc=vec3(1.,.83,.58)*520.*uLit*(cone*.55+hot*.8)/(r2+20.); c=shine(alb,rough,0.,n,-rd,L)*lc*sh;
          c+=alb*ao*(vec3(.040,.062,.100)*(.55+.45*n.y)+vec3(.050,.030,.018)*max(-n.y,0.)); c+=dusk(reflect(rd,n))*fresnel(max(dot(-rd,n),0.),.05)*(1.-rust)*.8*ao; cO=c; n=n0; }
        if(in_>0.){ float ao=occlusion(p,n,.012); // inside: broken steel, brown where air and water have been, bright faces deeper down
          float y=max(-q.y,0.); vec3 qw=q+(nz(q*.6).xyz-.5)*2.; float a=nz(qw*.32).x*.5+nz(qw*1.0).y*.3+nz(qw*3.3).z*.2; float rust=smoothstep(.42,.70,a+.36-.105*y); rust*=m==2.?1.:.7; float top=m==2.?smoothstep(-.9,-.15,q.y)*smoothstep(.35,.75,n.y):0., lip=abs(q.x-mid(q))-wide(vec3(q.x,0.,q.z)); float cr=crust(q,max(lip,0.)); rust=mix(rust,cr,top); float dirt=top*(1.-cr)*max(smoothstep(.05,.6,pits(q.xz*.42,3.)),.8*smoothstep(.1,.7,pits(q.xz*1.3,11.))); vec3 st=mix(vec3(.27,.30,.34),vec3(.52,.55,.59),nz(q*.9+7.).x); vec3 alb=mix(st,mix(vec3(.25,.085,.022),vec3(.62,.29,.085),nz(q*2.3).y),rust); alb*=mix(1.,.55+.75*nz(vec3(q.x*.33,1.,q.z*.33)).y,top); alb=mix(alb,vec3(.105,.050,.024),dirt*.85); alb=mix(alb,alb*(.45+1.1*nz(vec3(q.x*5.,q.y,q.z*5.)).x),top*rust); if(m==4.) alb=vec3(.23,.115,.050); if(m==1.) alb=mix(vec3(.13,.115,.10),vec3(.17,.075,.030),smoothstep(.45,.62,nz(q*.30).x*.6+nz(q*1.1).y*.4))*(.5+nz(q*2.3).z);
          { Skin r1=skin(1,q+vec3(3.,0.,9.),n,rd,px*t*100.,17.,1.6), r2=skin(2,q.zyx+vec3(1.,0.,4.),n.zyx,rd.zyx,px*t*100.,24.,1.1); float on=step(1.5,m)*step(m,2.5); alb=mix(alb,alb*clamp(r1.col/sMean[1],.2,2.8),on*rust); alb=mix(alb,alb*clamp(dot(r2.col/sMean[2],vec3(.333)),.35,1.9),on*(1.-rust)); n=normalize(n+(r1.n-n)*on*rust+(r2.n.zyx-n)*on*(1.-rust)*.8); } alb=mix(alb,alb*vec3(.62,.50,.44),top*rust); vec3 l=normalize(vec3(.13,1.,uPool.y)); float b=beam(q,j)*uPool.w; b=mix(b,exp(-sq((q.z-uPool.x)/uPool.z)-sq((q.x-3.)/(q.x<3.?9.:15.)))*uPool.w,top); float nl=max(dot(n,l),0.); vec3 H=normalize(l-rd); vec3 warm=vec3(1.,.88,.66); float bare=(1.-max(rust,dirt))*step(1.5,m)*step(m,2.5); float nh=max(dot(n,H),0.), sp=pow(nh,mix(30.,7.,rust))*(1.-.8*rust); /* bare steel hardly scatters: a face is bright where it mirrors the opening, dark beside it */ alb*=1.-.62*bare; vec3 rf=reflect(rd,n); float sky=smoothstep(-.15,.95,rf.y)*(.35+.65*smoothstep(.7,.1,abs(rf.x)));
          float near=exp(-sq((q.z-uPool.x)/(uPool.z*2.1)))*uPool.w; float side=.5+.5*dot(n,normalize(vec3(0.,m==1.?-.55:.55,uPool.x-q.z)));
          c=alb*warm*b*(nl*4.6+.30)+warm*sp*b*2.0+bare*st*(warm*(b*(1.5*pow(nh,9.)+3.2*pow(nh,70.))+near*ao*sky*1.15*exp(-max(y,0.)*.05))+vec3(.16,.24,.36)*ao*sky*.55*(1.-uGap)*exp(-y*.10)); c+=alb*warm*vec3(1.,.80,.62)*near*side*ao*1.05*exp(-max(y,0.)*.075)*(m==1.?1.5:1.);                                                  // light that has already bounced once
          float shut=(1.-top)*(1.-uGap); c*=mix(1.,.02+.98*exp(-max(y-.7,0.)*.50),shut); c*=mix(1.,.66,top); float up=exp(-y*mix(.16,.40,shut)); c+=alb*ao*(m==1.?.35:1.)*vec3(.150,.225,.340)*(.40+.60*up)*(.55+.45*n.y)*(1.-uGap);                                                                     // what is left without the torch
          if(uGap>.001){ vec3 cold=vec3(.115,.185,.265); float dn=.5-.5*n.y; float ck=pow(max(dot(n,normalize(vec3(-sign(q.x)*.30,-.62,.72))),0.),2.); c+=alb*ao*ao*cold*(.45*dn+2.3*ck+.10)*uGap*exp(-max(0.,9.-y)*.055)+cold*pow(max(dot(reflect(rd,n),vec3(0.,-1.,0.)),0.),5.)*(1.-rust)*.35*uGap; c*=mix(1.,.10+.90*smoothstep(75.,14.,y),uGap); c+=alb*vec3(1.,.60,.27)*uCold*dn*ao*.055*smoothstep(0.,14.,y)*(.25+1.3*nz(qw*.55+5.).x*nz(qw*2.1).y*2.); }
          if(m==4.){ float rim=pow(1.-max(dot(-rd,n),0.),2.); c+=vec3(1.,.66,.32)*rim*near*1.6; } cI=c; }
        c=mix(cO,cI,in_);
      } else { t=far; c=mac?dusk(rd):(rd.y<0.?river(rd,px):vec3(.0)); }
      if(mac){ // the beam in cold air, snow
        vec3 ax=normalize(uAim-uLamp); vec3 s=vec3(0.); float tm=min(t,60.); for(int i=0;i<18;i++){ float f=(float(i)+j)/18.*tm; vec3 q=ro+rd*f; vec3 v=q-uLamp; float r=length(v); float k=smoothstep(.88,.985,dot(v/r,ax)); s+=vec3(1.,.82,.55)*k/(r*r*.16+3.)*(.6+.8*nz(q*.33+uT*.05).x); } c+=s*tm/18.*.115*uLit;
        for(int k=0;k<4;k++){ float dd=8.+float(k)*7.5; if(dd>t) break; vec3 q=ro+rd*dd; vec2 u=vec2(dot(q,normalize(uX)),dot(q,normalize(uY)))/(1.+float(k)*.35); u+=vec2(.35*sin(uT*.3+float(k)),uT*(1.1+.2*float(k))); vec2 id=floor(u); vec2 h=h2(id+float(k)*17.); float r=length(fract(u)-.2-.6*h); vec3 v=q-uLamp; float lit=uLit*smoothstep(.8,.97,dot(normalize(v),ax))*60./(dot(v,v)+30.); c+=(vec3(.10,.13,.18)+vec3(1.,.85,.6)*lit)*smoothstep(.030+.030*h.y,.004,r)*(.35+.9*h.y*h.y)*step(.55,h.x)*uSnow; } }
      if(slit&&t>te){ // dust in the beam
        float tm=min(t-te,.6); vec3 s=vec3(0.); for(int i=0;i<14;i++){ float f=(float(i)+j)/14.*tm; vec3 q=(en+rd*f)*100.; if(q.y<0.) s+=beam(q,j)*mix(exp(q.y*.55),1.,uGap)*(.45+1.1*nz(q*.35+vec3(0.,-uT*.15,uT*.1)).x); else s+=.22*exp(-sq((q.z-uPool.x)/uPool.z)); } c+=vec3(1.,.84,.58)*s*tm/14.*uPool.w*1.2;
        for(int k=1;k<=5&&!mac;k++){ float dd=.028*float(k)*(1.+.2*float(k)); if(dd>t) break; vec3 q=(ro+rd*dd)*100.; vec3 u=q*.55+vec3(uT*.05,-uT*.04,uT*.07); vec3 id=floor(u); float h=h1(dot(id,vec3(1.,57.,113.))); float r=length(fract(u)-.3-.4*vec3(h,fract(h*7.),fract(h*13.))); c+=vec3(1.,.80,.5)*smoothstep(.05,.012,r)*step(.72,h)*(beam(q,j)*2.2+.02)*uPool.w; }
        c=mix(c,vec3(.006,.008,.012),smoothstep(.45,1.05,t-te)*(1.-uGap)); }                                                                                                    // the back of the slit is dark
      return vec4(max(c,0.),t); }` } });
  W.sun(200, 20);
  // the torch on the ledge: a scanned object in the traced picture, warm glass towards the steel
  const LAMP = [-12.4, -5.2, 12.2], AIM = [3.2, 5.6, 0], dir = new THREE.Vector3(...AIM).sub(new THREE.Vector3(...LAMP)).normalize();
  const torch = kit.model(S, 'torch', { size: 9.4 }), hold = new THREE.Group(); S.world.add(hold); hold.add(torch); torch.position.set(0, -torch.box.y / 2, 0); hold.position.set(...LAMP).addScaledVector(dir, -3.1); hold.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir); S.thingsNear = .5;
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
      
      const u = W.u; u.uMacro.value = inside ? 0 : 1; u.uGap.value = gap; const on = (state.p[0] ?? 0) * (spec.beats[0].seconds ?? 6) - 1; u.uLit.value = on < 0 ? 0 : on < .07 ? .6 : on < .16 ? .12 : 1; /* the flashlight comes on */ u.uCold.value = sm(.45, .8, p2); u.uSnow.value = sm(1.5, 12, d);
      u.uLamp.value.set(...LAMP).addScaledVector(dir, 1.6); u.uAim.value.set(...AIM);
      // the torch passes overhead, once, and goes on
      const go = kit.clamp((p1 - .50) / .50); u.uPool.value.set(mix(34, -7, kit.smooth(go)), mix(.25, -.45, go), mix(9.5, 13, go), mix(1, 0, sm(.18, .46, p2)));
      hold.visible = !inside; caps.update(state); tag.place([.100, .016, -.026], state.beat === 1 ? sm(.74, .92, p1) : 0);
      cue.update(state, [[(state.p[0] ?? 0) * (spec.beats[0].seconds ?? 6) > 1, 'switch', { gain: .8 }], [p1 > .06, 'whoosh', { gain: .35, pitch: .6 }], [p1 > .52, 'creak', { gain: .25, pitch: .7 }], [p2 > .21, 'snap', { gain: .9, pitch: .6 }], [p2 > .24, 'boom', { gain: .7 }]]);
      if (state.dt > 0) { ctx.audio.param('wind', inside ? .05 + .5 * gap : .3); ctx.audio.param('hum', .12); } },
    render(target, state) { const p2 = state.p[2] ?? 0; W.render(target, state, { post: { exposure: 1.12, contrast: 1.12, saturation: 1.08, bloom: .55, threshold: .9, vignette: .34, halation: .5 } }); } };
}
