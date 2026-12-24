// One white clapboard house and its concrete front steps, computed per pixel. 1 unit = 1 metre. The front wall is the plane z = 0, the front
// door its middle, the street lies at +z, y = 0 is the lawn. options.part:
//  'door'   beat 1 inside the dark hall, the red door opens onto fog, the steps stand a stride to the right; beat 2 from the street
//  'home'   the same house and the same steps in morning sun, and they meet
//  'slip'   the left corner at noon, from the lawn: wood on concrete; the ground jumps away under it; the corner comes down
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, slip = o.part === 'slip', door = !slip && o.part !== 'home';
  const S = kit.stage({ palette: door ? 'night' : 'gold', sun: door ? [0, 20] : slip ? [46, 31] : [52, 17] }), caps = kit.captions(S, spec.beats, door ? { ink: 'light', maxWidth: 900 } : { ink: 'dark', maxWidth: 860 });
  const U = { uOpen: 0, uOff: new THREE.Vector3(door ? 2.05 : 0, door ? -.20 : 0, door ? .040 : 0), uVeil: 0, uOut: 0, uDay: slip ? 1 : 0, uHatch: 0, uBoard: 0, uDust: 0 };
  const HEAD = `uniform float uOpen,uVeil,uOut,uDay,uHatch,uBoard,uDust; uniform vec3 uOff;`, hollow = door;
  //#house: the same block stands in stairs.js and jacks.js (work/join.mjs copies it from here)
  const HOUSE = `
    float gM; vec3 gH;
    const float FL=1.08,FND=.68,B=4.4,L=11.,E=3.95,SL=.80;   // floor, top of the foundation, half width, length, eaves, slope of the roof
    // the window next to a point: xy from its middle, z its number, w half its height; hs.x is always .52
    vec4 win(vec3 h,bool front){ if(front) return h.y>4.2?vec4(h.x,h.y-5.45,9.,.52):vec4(abs(h.x)-3.22,h.y-2.62,h.x<0.?0.:1.,.80); float k=clamp(floor(-h.z/3.4),0.,2.); return vec4(h.z+1.9+k*3.4,h.y-2.62,k+3.,.80); }
    float house(vec3 h,float px,bool fine){ float far=box(h-vec3(0.,3.9,-5.1),vec3(5.3,4.6,6.9),0.); if(far>1.2) return far;
      float ax=abs(h.x),zi=h.z+L*.5,top=(h.y-E-(B-ax)*SL)/sqrt(1.+SL*SL); vec2 w2=vec2(ax-B,abs(zi)-L*.5); float wall=min(max(w2.x,w2.y),0.)+length(max(w2,0.));
      float d=max(max(wall,top),FND-.03-h.y); gM=1.;
      if(fine&&px<.10){ d-=.017*(1.-fract((h.y+.02)/.125))*(1.-smoothstep(.02,.05,px)); 
        bool f=abs(h.z)<abs(ax-B)&&h.z>-1.; float in_=f?-h.z:B-ax; vec4 w=win(h,f); float q=box2(w.xy,vec2(.52,w.w)); bool dr=f&&ax<1.4&&h.y<3.6; if(dr) q=1.; d=max(d,-max(q,in_-.12));
        float t=max(max(q-.12,-q),abs(in_)-.045); t=min(t,max(max(q,-(q+.05)),abs(in_-.055)-.03)); t=min(t,max(max(q,min(abs(w.x),abs(w.y))-.016),abs(in_-.06)-.018)); t=min(t,max(box2(w.xy+vec2(0.,w.w+.15),vec2(.72,.035)),abs(in_)-.09));
        float dq=box2(vec2(h.x,h.y-FL-1.06),vec2(.50,1.06)); if(f) t=min(t,max(max(dq-.14,-dq),abs(in_)-.05)); t=min(t,max(max(max(-w2.x-.13,-w2.y-.13),FND-.03-h.y),max(wall-.035,top))); if(t<d){ d=t; gM=3.; } }
      // the hall behind the front door
      float hall=${hollow ? 'box(h-vec3(0.,FL+1.28,-3.1),vec3(1.02,1.28,2.98),0.)' : '1e3'}, way=box(h-vec3(0.,FL+1.06,0.),vec3(.50,1.06,${hollow ? '.2' : '.14'}),0.); float hole=min(hall,way); if(-hole>d){ d=-hole; gM=7.; }
      vec3 q=h-vec3(.49,FL+1.05,-.09); q.x=-q.x; q.xz=rot(-uOpen)*q.xz; float leaf=box(q-vec3(.49,0.,0.),vec3(.485,1.045,.024),.004); if(leaf<.05){ vec2 u=vec2(abs(q.x-.49)-.215,q.y); float pn=min(box2(u-vec2(0.,-.62),vec2(.13,.24)),box2(u-vec2(0.,.05),vec2(.13,.30))); leaf+=.010*smoothstep(.012,-.004,pn); leaf=min(leaf,length(vec3(q.x-.90,q.y+.05,abs(q.z)-.065))-.032); } if(leaf<d){ d=leaf; gM=4.; }
      float roof=max(max(abs(top-.09)-.09,ax-B-.42),abs(zi)-L*.5-.40); if(roof<d){ d=roof; gM=2.; } float ch=box(h-vec3(1.9,7.2,-6.),vec3(.32,1.2,.40),.01); if(ch<d){ d=ch; gM=9.; }
      // a small roof on two brackets over the door, a lantern beside it
      if(ax<1.5&&h.z<1.4){ float t2=(h.y-3.48-(1.12-ax)*.52)/1.127, roofd=max(max(max(t2-.09,3.42-h.y),ax-1.14),abs(h.z-.46)-.50), hd=roofd; hd=min(hd,rod(vec3(ax,h.yz),vec3(.92,2.72,.03),vec3(.92,3.44,.80),.036)); hd=min(hd,rod(vec3(ax,h.yz),vec3(.92,2.66,.045),vec3(.92,3.46,.045),.036)); if(hd<d){ d=hd; gM=roofd<=hd?2.:3.; }
        vec3 l=h-vec3(.98,2.52,.17); l.x=h.x-.80; float lb=box(l,vec3(.065,.11,.065),.008), cap=max(abs(l.y-.15)-.035,max(abs(l.x),abs(l.z))-.10+.55*(l.y-.12)); cap=min(cap,rod(l,vec3(0.,.17,0.),vec3(0.,.17,-.17),.014)); if(lb<d){ d=lb; gM=6.; } if(cap<d){ d=cap; gM=8.; } } else d=min(d,box(h-vec3(0.,3.25,.5),vec3(1.2,.97,.5),0.)+.02);
      return d; }
`;
  //#end
  // the corner without its bottom board: the bare beam, the bays under the floor, old nails, a gas pipe that belongs to the ground and to the house
  const SLIP = `
    float below(vec3 p,vec3 h,float d,inout float m){ if(max(abs(h.x)-B-1.,h.y-1.9)>.6) return d; float wx=box2(vec2(h.x,h.z+L*.5),vec2(B,L*.5));
      if(h.y<.9){ if(m==1.&&h.y<.875) m=12.; vec2 b=vec2(abs(mod(h.x,.44)-.22)-.185,h.y-.90); float bay=max(max(b.x,b.y),wx+.17); if(-bay>d){ d=-bay; m=12.; } }
      // the board over the beam: on the right it is still there, on the left it comes off and lies in the grass
      float bd=box(h-vec3(2.65,.765,.02),vec3(1.75,.115,.02),.003); vec3 q=p-vec3(-2.68,mix(.65,.05,smoothstep(.25,.85,uBoard)),mix(.02,.62,uBoard)); q.yz=rot(-1.45*uBoard)*q.yz; bd=min(bd,box(q-vec3(0.,.115,0.),vec3(1.72,.115,.018),.003)); if(bd<d){ d=bd; m=3.; }
      float nl=1e3; if(h.y<.8&&wx<.1){ vec3 k=vec3(mod(h.x+.31,.62)-.31,h.y,h.z+.10); float be=smoothstep(0.,.5,abs(uOff.x)); nl=min(rod(k,vec3(0.,.70,0.),vec3(.03*be,.55,0.),.012),rod(k,vec3(.03*be,.55,0.),vec3(.16*be,.55-.13*(1.-.35*be),0.),.012)); } if(nl<d){ d=nl; m=14.; }
      vec3 g=p-vec3(-B-.16,0.,-.85),u=h-vec3(-B-.16,0.,-.85); float pi=rod(g,vec3(0.),vec3(0.,.40,0.),.026); pi=min(pi,rod(g,vec3(0.,.36,0.),vec3(0.,.41,0.),.040)); pi=min(pi,rod(u,vec3(0.,.42,0.),vec3(0.,1.42,0.),.026)); pi=min(pi,rod(u,vec3(0.,1.42,0.),vec3(.2,1.42,0.),.026)); pi=min(pi,box(u-vec3(0.,1.02,0.),vec3(.085,.15,.13),.03)); if(pi<d){ d=pi; m=13.; }
      return d; }`;
  const GARDEN = `
    vec3 toHouse(vec3 p){ p-=vec3(uOff.xy,0.); float c=cos(uOff.z),s=sin(uOff.z); return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z); }
    // the front steps: a landing and five more steps, iron rails, a rolled newspaper
    float steps(vec3 p,float px,bool fine){ float far=box(p-vec3(0.,.95,1.4),vec3(1.0,1.15,1.5),0.); if(far>.6) return far; float d=1e3; for(int i=0;i<6;i++){ float e=1.25+.30*float(i),t=FL-.18*float(i); d=min(d,box2(vec2(p.z-.02-e*.5,p.y-t*.5),vec2(e*.5,t*.5))); } d=max(d,abs(p.x)-.90)-.008; gM=5.;
      if(fine||px<.1){ float ax=abs(p.x)-.80,z=p.z; float hr=min(rod(vec3(ax,p.yz),vec3(0.,FL+.92,.12),vec3(0.,FL+.92,1.22),.022),rod(vec3(ax,p.yz),vec3(0.,FL+.92,1.22),vec3(0.,.92,2.86),.022)); float hy=z<1.22?FL+.92:mix(FL+.92,.92,(z-1.22)/1.64), fy=z<1.27?FL:FL-.18*(floor((z-1.27)/.3)+1.); float bz=mod(z,.15)-.075; float b=max(length(vec2(ax,bz))-.0095,max(max(p.y-hy,fy-p.y),abs(z-1.49)-1.37)); hr=min(hr,b); for(int i=0;i<3;i++){ float k=i==0?.12:(i==1?1.22:2.86),ty=i==2?.92:FL+.92; hr=min(hr,max(length(vec2(ax,z-k))-.021,p.y-ty)); } if(hr<d){ d=hr; gM=8.; }
        float np=rod(p,vec3(-.02,.585,1.98),vec3(.36,.585,2.06),.043); if(np<d){ d=np; gM=10.; } }
      return d; }
    float leaves(vec3 p,float d,float px,float k){ if(d>.8) return d-.4; vec4 a=nz(p*1.7),b=nz(p*4.9); d+=(a.x-.5)*.9*k+(b.y-.5)*.42*k; if(px<.09) d+=(nz(p*13.).z-.5)*.26*k*(1.-smoothstep(.03,.09,px)); if(px<.03) d+=(nz(p*31.).x-.5)*.12*k*(1.-smoothstep(.01,.03,px)); return d*.62; }
    float yard(vec3 p,float px,bool fine){ float g=.05*(nz(vec3(p.xz*.6,1.)).x-.5); if(px<.05&&fine) g+=${slip ? '(.018*(nz(vec3(p.xz*6.,4.)).x-.3)+.075*(1.-smoothstep(.003,.016,px))*pow(nz(vec3(p.x*46.,p.y*5.,p.z*46.)).x,2.)+.020*(nz(vec3(p.xz*15.,4.)).y-.3))' : '.05*(nz(vec3(p.xz*vec2(15.,15.),4.)).x-.3)'}*(1.-smoothstep(.01,.05,px)); g*=smoothstep(.8,1.2,abs(p.x)+step(p.z,2.7)*2.); float d=p.y-g; gM=0.;
      float ri=abs(box2(vec2(p.x,p.z+L*.5),vec2(B-.10,L*.5-.10)))-.10; float f=max(ri${slip ? '+.03' : ''},p.y-FND); ${door || slip ? '' : 'f=max(f,-box(p-vec3(2.05,.36,0.),vec3(.46,.27,.5),0.)); f=max(f,-box(p-vec3(2.05,.32,-1.9),vec3(1.5,.31,1.6),0.));'} if(f<d){ d=f; gM=5.; }
      ${door ? '' : 'float ht=box(p-vec3(2.98,.36,.055),vec3(.46,.27,.02),.004); if(ht<d){ d=ht; gM=3.; }'}
      float hg=max(abs(abs(p.x)-${slip ? '13.4' : '9.6'})-.55,max(p.y-1.55,abs(p.z+2.)-9.)); hg=leaves(p,hg+.15,px,.6); if(hg<d){ d=hg; gM=11.; }
      float sh=${slip ? '1e3' : 'length((p-vec3(-3.3,.42,.62))*vec3(.8,1.,1.))-.55'}; 
      sh=min(sh,length((p-vec3(3.95,.40,.60))*vec3(1.,1.,1.))-.50); sh=leaves(p,sh+.06,px,.45); if(sh<d){ d=sh; gM=11.; }
      float c=1e3; for(int i=0;i<2;i++){ vec3 t=p-(i==0?${door ? 'vec3(-9.0,0.,-8.5)' : slip ? 'vec3(-19.,0.,-46.)' : 'vec3(-13.4,0.,-19.)'}:vec3(11.8,0.,-6.)); float far=length(t.xz)-4.6; if(far>1.5){ c=min(c,far); continue; } float k=min(length((t-vec3(0.,6.1,0.))*vec3(1.,.9,1.))-2.0,length(t-vec3(1.7,4.9,.8))-1.35); k=smin(k,length(t-vec3(-1.6,5.2,-.4))-1.45,.5); k=smin(k,length(t-vec3(.5,7.6,.3))-1.3,.6); k=smin(k,length(t-vec3(-.6,4.4,1.2))-1.0,.5); k=leaves(p,k,px,1.9); k=min(k,rod(t,vec3(0.),vec3(.1,5.,0.),.20)); k=min(k,rod(t,vec3(.05,3.0,0.),vec3(1.5,4.8,.6),.09)); k=min(k,rod(t,vec3(.05,2.8,0.),vec3(-1.4,5.,-.3),.09)); c=min(c,k*.9); } if(c<d){ d=c; gM=11.; } 
      ${door ? `for(int i=0;i<4;i++){ float k=float(i); vec3 q=p-vec3(-4.35+k*.33,.30+.06*k,.32+.12*sin(k*5.)); q.xy=rot(.55-.25*k)*q.xy; q.xz=rot(.5*sin(k*3.))*q.xz; float b=box(q,vec3(.62-.1*k,.065,.012),.002)*.9; if(b<d){ d=b; gM=1.; } }` : ''}
      return d; }
    ${slip ? SLIP : ''}
    float map(vec3 p,float px,bool fine){ vec3 h=toHouse(p); float d=house(h,px,fine),m=gM;${slip ? ' d=below(p,h,d,m);' : ''} float s=steps(p,px,fine); if(s<d){ d=s; m=gM; } float y=yard(p,px,fine); if(y<d){ d=y; m=gM; } gM=m; gH=h; return d; }`;
  //#stuff
  // colour, roughness and relief of what was hit
  const STUFF = `
    void stuff(vec3 p,vec3 h,float m,vec3 rd,float foot,inout vec3 n,out vec3 al,out float ro,out float me,out vec3 ex){ al=vec3(.3); ro=.8; me=0.; ex=vec3(0.); float near=1.-smoothstep(.01,.05,foot);
      if(m==1.||m==3.){ al=vec3(.72,.715,.68); ro=.55; float st=nz(h*vec3(1.1,.5,1.1)).x*.6+nz(h*vec3(7.,.9,7.)).y*.4; if(near>0.){ vec3 q=vec3(h.z+h.x,h.y,h.x-h.z); Skin s=skin(0,abs(n.x)>.5?h.zyx:h,abs(n.x)>.5?n.zyx:n,abs(n.x)>.5?rd.zyx:rd,foot,1.5,m==1.?.35:.2); vec3 k=s.col/sMean[0]; al*=mix(vec3(1.),k,.30*near); if(m==1.) n=normalize(mix(n,abs(n.x)>.5?s.n.zyx:s.n,near)); } al*=mix(1.,.80,smoothstep(.45,.75,st)*(m==1.?1.:.4)); al*=mix(.72,1.,smoothstep(FND-.05,FND+1.1,h.y)); if(m==3.) al=mix(al,vec3(.82,.81,.78),.6); 
        float ln=fract((h.y+.02)/.125); if(m==1.) al*=1.-.42*smoothstep(.10,.0,ln)*(1.-smoothstep(.03,.09,foot))-.08*smoothstep(.03,.09,foot); }
      if(m==2.){ float s=h.x<0.?-1.:1.,q2=abs(h.x)*1.28; vec2 g=vec2(h.z/.30,q2/.20); g.x+=.5*mod(floor(g.y),2.); vec2 i=floor(g),e=fract(g); float fd=1.-smoothstep(.04,.16,foot); al=vec3(.085,.090,.100)*mix(1.,.65+.7*h1(i.x*3.7+i.y*23.1),fd)*(.7+.6*nz(vec3(h.xz*.8,3.)).x); al*=1.-fd*.55*smoothstep(.86,1.,e.y)-fd*.4*smoothstep(.45,.5,abs(e.x-.5)); ro=.75; if(n.y<.25) al=vec3(.74,.73,.70); }
      if(m==4.){ al=vec3(.25,.034,.026)*(.85+.3*nz(h*vec3(9.,1.5,9.)).x); ro=.32; if(length(vec2(h.y-FL-1.0,0.))<.05&&false) al=vec3(.8,.6,.3); }
      if(m==5.){ Skin s=skin(1,p,n,rd,foot,2.2,.9); al=vec3(.40,.39,.37)*mix(vec3(1.),s.col/sMean[1],.9)*(.78+.44*nz(p*vec3(1.3,2.,1.3)).x); n=s.n; ro=.8; al*=mix(.55,1.,smoothstep(0.,.30,p.y)); al=mix(al,vec3(.10,.13,.06),.5*smoothstep(.55,.8,nz(p*3.).y)*smoothstep(.5,.0,p.y)); }
      if(m==7.){ float y=h.y-FL; if(y<.02&&n.y>.5){ float bd=floor(h.x/.09); Skin s=skin(0,vec3(h.z+bd*.37,h.y,h.x),n.zyx,rd.zyx,foot,1.3,.5); al=vec3(.25,.13,.065)*s.col/sMean[0]*(.8+.4*h1(bd+40.)); al*=smoothstep(.0,.006,abs(fract(h.x/.09)-.5)*-.09+.045)*.6+.4; ro=.30; } else { al=y<.98?vec3(.42,.42,.39):vec3(.20,.27,.27); if(y>.98){ vec2 u=vec2(h.z+h.x,y)/vec2(.21,.32); u.x+=.5*mod(floor(u.y),2.); vec2 f=fract(u)-.5; float fl=length(f*vec2(1.,1.4)); al*=1.+.22*smoothstep(.22,.18,fl)-.18*smoothstep(.10,.07,fl); } else al*=1.-.4*smoothstep(.012,.0,abs(fract(h.z/.11)-.5)*.11); if(abs(y-1.0)<.035||y<.13) al=vec3(.60,.59,.55); if(abs(h.x)<.52&&h.z>-.2) al=vec3(.70,.69,.65); ro=.6; } }
      if(m==8.){ al=vec3(.028,.030,.033)*(.8+.5*nz(p*20.).x); ro=.42; me=.3; }
      if(m==9.){ vec2 u=vec2(h.x+h.z,h.y)/vec2(.22,.075); u.x+=.5*mod(floor(u.y),2.); vec2 i=floor(u),e=abs(fract(u)-.5); al=mix(vec3(.26,.10,.065)*(.6+.8*h1(i.x*3.1+i.y*17.7)),vec3(.34,.31,.28),.7*max(smoothstep(.45,.5,e.x),smoothstep(.38,.5,e.y))); }
      if(m==10.){ vec3 a=normalize(vec3(.38,0.,.08)); float s=dot(p-vec3(-.02,.585,1.98),a); al=vec3(.66,.64,.59)*(1.-.45*smoothstep(.35,.7,nz(vec3(s*90.,p.y*140.,2.)).x)); if(abs(s-.19)<.008) al=vec3(.5,.06,.05); }
      if(m==11.){ vec4 k=nz(p*2.3); al=mix(vec3(.022,.046,.016),vec3(.070,.100,.028),k.x)*(.55+.9*k.y); ro=.7; }
      if(m==0.){ vec4 k=nz(vec3(p.xz*.33,1.)); float gr=nz(vec3(p.xz*vec2(9.,9.),6.)).x; al=mix(vec3(.030,.058,.016),vec3(.075,.095,.030),k.x)*(.55+.9*mix(gr,.5,smoothstep(.03,.2,foot))); float path=smoothstep(.86+foot,.80,abs(p.x))*step(2.6,p.z); if(path>0.){ Skin s=skin(1,p,vec3(0.,1.,0.),rd,foot,2.2,1.); vec3 c=vec3(.33,.32,.30)*s.col/sMean[1]*(1.-.6*smoothstep(.02+foot,.0,abs(mod(p.z,1.2)-.6))); al=mix(al,c,path); n=normalize(mix(n,s.n,path)); } float dirt=smoothstep(.75,.1,abs(box2(vec2(p.x,p.z+L*.5),vec2(B,L*.5))))*.85; al=mix(al,vec3(.105,.075,.050)*(.6+.8*gr),dirt*(1.-path)); }
    }
    // a dim room behind glass: curtains, and what the glass mirrors
    vec3 glass(vec3 h,vec3 n,vec3 rd,float lit,out bool is){ bool f=abs(h.z)<abs(abs(h.x)-B)&&h.z>-1.; vec4 w=win(h,f); float q=box2(w.xy,vec2(.52,w.w)),in_=f?-h.z:B-abs(h.x); is=q<-.004&&in_>.05&&h.y<7.&&!(f&&abs(h.x)<1.4&&h.y<3.6); if(!is) return vec3(0.); float cu=smoothstep(.17,.21,abs(w.x)+.05*sin(w.y*2.)),fold=.6+.25*sin(w.x*75.)+.15*sin(w.x*31.); return mix(vec3(.010,.012,.015),vec3(.16,.155,.145)*fold,cu*.9)+lit*vec3(1.,.60,.27)*mix(1.1,.55*fold,cu)*(.8+.3*w.y); }`;
  //#end
  const DOOR = `
    const vec3 LAMP=vec3(1.,.58,.24);
    vec3 fogC(vec3 d){ return mix(vec3(.115,.150,.190),vec3(.225,.270,.320),smoothstep(-.25,.55,d.y))*(.90+.22*nz(d*1.6+vec3(uT*.012)).x)*mix(2.0,1.,uOut); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=60.; float t=march(ro,rd,.02,far,px,120,.9); vec3 c=fogC(rd); bool hit=t<far; vec3 L=vec3(uOff.x+.80,2.52+uOff.y+.03,.17);
      if(hit){ vec3 p=ro+rd*t,n=normal(p,max(px*t*.7,.0012)); map(p,px*t,true); float m=gM; vec3 h=gH,al,ex; float rg,me; vec3 v=-rd; float ao=occlusion(p,n,uOut<.5?.45:1.1); bool in_=h.z<-.02&&abs(h.x)<1.04&&h.y>FL-.05&&h.y<FL+2.6&&h.z>-6.2;
        vec3 ng=n; stuff(p,h,m,rd,px*t,n,al,rg,me,ex); bool gl=false; vec3 g=vec3(0.); if(!in_&&(m==1.||m==3.)) g=glass(h,n,rd,step(3.8,h.y)*1.6,gl);
        vec3 amb=mix(vec3(.10,.115,.125),vec3(.36,.42,.49),ng.y*.5+.5)*mix(1.35,1.,uOut);
        if(in_){ /* the hall is lit through the open doorway: a bright rectangle, larger the wider the door stands open */ vec3 dc=vec3(0.,FL+1.15,.12)-h; float r2=dot(dc,dc); vec3 l=dc/sqrt(r2); float w=smoothstep(.02,1.45,uOpen); float e=max(dot(n,l)*.85+.15,0.)*max(l.z*.9+.1,0.)*2.2/(r2+.9); amb=vec3(.30,.37,.45)*e*w*4.6+vec3(.012,.014,.018); /* light under and around the closed door */ amb+=vec3(.25,.31,.38)*.10*exp(-r2*.7); c=al*amb*ao; vec3 rf=reflect(rd,n); if(uOut>.5) c*=.30; if(m==7.&&n.y>.5&&uOut<.5){ float tz=(.0-h.z)/max(rf.z,.02); vec3 q=h+rf*tz; float o_=smoothstep(.04,-.04,box2(vec2(q.x,q.y-FL-1.06),vec2(.50*w,1.06)))*w; c+=fresnel(dot(n,v),.05)*o_*vec3(.33,.40,.47)*1.7; } if(m==4.) c+=gloss(al,rg,0.,n,v)*vec3(.3,.36,.42)*w*max(rf.z,0.)*.8; }
        else { if(gl){ vec3 rf=reflect(rd,ng); c=g*amb*.8*(h.y>4.2?0.:1.)+(h.y>4.2?g*.9:vec3(0.))+fresnel(max(dot(v,ng),0.),.06)*fogC(vec3(rf.x,abs(rf.y),rf.z)); } else { c=al*amb*ao+gloss(al,rg,me,n,v)*fogC(reflect(rd,n))*ao*.7; if(m==4.) c*=.8; }
          vec3 l=L-p; float r2=dot(l,l); l/=sqrt(r2); if(!gl) c+=(shine(al,rg,me,n,v,l)*.8+al*.10)*LAMP*uDay*5.2/(r2+.35)*mix(.35,1.,ao)*step(0.,p.z-uOff.x*0.+.2); if(m==6.) c=LAMP*7.*uDay; }
      } else t=far;
      // fog: grey, thicker near the ground, with slow rags in it
      float rag=0.; for(int i=0;i<5;i++){ float x=(float(i)+j)*min(t,26.)/5.; vec3 q=ro+rd*x; rag+=nz(q*vec3(.16,.30,.16)+vec3(uT*.05,0.,uT*.03)).x*.65+nz(q*.55+vec3(uT*.08)).y*.35; } rag/=5.;
      float od=max(t-mix(1.2,2.5,uOut),0.); float k=1.-exp(-pow(od*mix(.115,.040,uOut)*mix(.65,1.45,rag),1.25)); c=mix(c,fogC(rd),k);
      c+=LAMP*halo(ro,rd,L,min(t,40.))*.085*uDay*uOut*exp(-length(L-ro)*.03);
      if(uVeil>.001){ float r=nz(rd*2.6+vec3(0.,uT*1.1,0.)).x*.6+nz(rd*7.+vec3(0.,uT*2.1,2.)).y*.4; c=mix(c,vec3(.255,.300,.350)*(.75+.5*r),smoothstep(0.,1.,uVeil*(1.+.6*(r-.5)*(1.-uVeil)*2.))); }
      return vec4(max(c,0.),t); }`;
  const BARE = ` if(m==12.){ bool x=abs(ng.x)>.5; Skin s=skin(0,x?h.yzx:h.yxz,x?ng.yzx:ng.yxz,x?rd.yzx:rd.yxz,px*t,1.3,1.); al=vec3(.29,.195,.12)*s.col/sMean[0]*(.75+.5*nz(h*vec3(1.4,6.,1.4)).x); n=x?s.n.zxy:s.n.yxz; rg=.75; } if(m==13.){ al=vec3(.46,.45,.42)*(.8+.4*nz(p*9.).x); rg=.4; me=.2; } if(m==11.&&p.y<4.&&p.z<-40.) al=vec3(.16,.12,.08); if(m==14.){ al=vec3(.17,.085,.05); rg=.5; me=.5; }`;
  const HOME = `
    const vec3 SUNC=${slip ? 'vec3(1.,.88,.70)*3.1' : 'vec3(1.,.76,.50)*3.9'};
    vec3 sky(vec3 d){ float s=max(dot(d,uSun),0.),y=max(d.y,0.); vec3 c=mix(vec3(.95,.80,.66),vec3(.42,.60,.80),smoothstep(0.,.22,y)); c=mix(c,vec3(.13,.30,.60),smoothstep(.15,.75,y)); c+=vec3(1.,.66,.36)*(pow(s,6.)*.30+pow(s,60.)*.6); vec2 q=d.xz/(y+.20); float ci=smoothstep(.48,.78,nz(vec3(q*vec2(.9,2.2)+uT*.003,3.)).x*.6+nz(vec3(q*vec2(2.7,6.),5.)).y*.4); return mix(c,vec3(1.02,.90,.80),ci*.5*smoothstep(.02,.2,y)); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=90.; float t=march(ro,rd,.05,far,px,150,.9); vec3 c=sky(rd); float tm=t; bool hit=t<far;
      if(hit){ vec3 p=ro+rd*t,n=normal(p,max(px*t*.7,.0012)); map(p,px*t,true); float m=gM; vec3 h=gH,al,ex,v=-rd,ng=n; float rg,me; float ao=occlusion(p,n,1.); stuff(p,h,m,rd,px*t,n,al,rg,me,ex);${slip ? BARE : ''} bool gl=false; vec3 g=vec3(0.); if(m==1.||m==3.) g=glass(h,n,rd,0.,gl);
        float sh=dot(ng,uSun)>0.?shadow(p+ng*.015,uSun,.02,24.,22.,j):0.; /* the sun has to climb over the hedges across the street: a soft edge that sinks down the house */ float up=${slip ? '1.' : 'smoothstep(-.35,.35,p.y+p.x*.05-mix(8.4,-.9,uDay))'}; float dap=.62+.38*smoothstep(.30,.55,nz(vec3((p-uSun*p.z/uSun.z).xy*.9,1.+uT*.02)).x); sh*=up*mix(dap,1.,smoothstep(1.5,4.,p.y));
        vec3 amb=mix(vec3(.24,.21,.17),vec3(.44,.58,.80),ng.y*.5+.5)*mix(.62,.88,uDay)${slip ? '*1.55' : ''}; if(gl){ vec3 rf=reflect(rd,ng); c=g*(amb+SUNC*sh*.5)*.8+fresnel(max(dot(v,ng),0.),.07)*sky(vec3(rf.x,abs(rf.y)+.02,rf.z)); } else { c=al*amb*ao+al*vec3(.9,.62,.38)*.20*up*max(-ng.y*.5+.5,0.)*ao+shine(al,rg,me,n,v,uSun)*SUNC*sh+gloss(al,rg,me,n,v)*sky(vec3(reflect(rd,n).x,abs(reflect(rd,n).y),reflect(rd,n).z))*ao*.6; ${slip ? '' : 'if(p.z<-.06&&p.y<FND&&abs(p.x)<B-.2) c=al*.03;'} if(m==11.) c+=al*SUNC*sh*.35; if(m==6.) c=vec3(.5,.42,.30); }
        // a flashlight lies in the crawl space behind the open hatch
        vec3 hl=vec3(1.75,.26,-1.05)-p; float r2=dot(hl,hl); float inside=${slip ? '0.' : 'step(p.z,-.02)*step(p.y,FND)*step(abs(p.x-2.),1.6)'}; vec3 T=vec3(1.,.74,.40)*uHatch; if(inside>.5){ al=vec3(.34,.26,.18)*(.7+.6*nz(p*9.).x); c=al*.03; tm=t*.30; } c+=al*T*inside*2.2/(r2+.10); float ou=step(.0,p.z)*step(abs(p.x-2.05),.9)*step(p.y,.2); c+=al*T*ou*1.1/(r2+.4);
        c=mix(c,sky(normalize(vec3(rd.x,.03,rd.z)))*.9,(1.-exp(-max(tm-14.,0.)*.016))*.9); }
      else t=far;
      ${slip ? `if(uDust>.002){ float T=1.; vec3 Lm=vec3(0.); float X=min(t,18.)/14.; for(int i=0;i<14;i++){ vec3 q=ro+rd*X*(float(i)+j); vec2 b=vec2(q.x-uOff.x,q.z+L*.5); float e=max(box2(b,vec2(B,L*.5)),0.); float n=nz(q*.9+vec3(-uT*.10,-uT*.16,uT*.12)).x*.6+nz(q*2.6+vec3(0.,-uT*.3,0.)).y*.4; float dn=sat(n*1.9-.55)*exp(-max(q.y,0.)*mix(1.5,.75,uDust))*exp(-e*e*.22)*uDust; float ex=exp(-dn*X*1.1); Lm+=T*(1.-ex)*(vec3(.62,.50,.36)*(.65+.5*pow(max(dot(rd,uSun),0.),3.))); T*=ex; } c=c*T+Lm; }` : ''}
      float mist=(1.-uDay)*(1.-exp(-tm*.035)); c=mix(c,vec3(.50,.58,.68),mist*.85);
      return vec4(max(c,0.),t); }`;
  const W = kit.world(S, { quality: .6, dof: false, skins: ['joist', 'stepc'], uniforms: U, glsl: { map: HEAD + HOUSE + GARDEN, world: STUFF + (door ? DOOR : HOME) } });
  const cue = kit.cues(), e = (p, a, b) => kit.ease(kit.clamp((p - a) / (b - a))), V = (...a) => new THREE.Vector3(...a), pos = V(), look = V();
  if (!door) W.sun();
  if (door) W.sun(20, 30);
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) {
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, t = state.t;
      if (door) { const CUT = .26, out = p1 > CUT, go = e(p0, .30, .92), leave = kit.clamp(p1 / CUT), lv = leave * leave;
        W.u.uOpen.value = 1.62 * e(p0, .16, .60); W.u.uOut.value = out ? 1 : 0; W.u.uDay.value = kit.smooth(kit.clamp((p1 - .34) / .25));
        W.u.uVeil.value = out ? 1 - kit.smooth(kit.clamp((p1 - CUT - .02) / .42)) : kit.smooth(kit.clamp((leave - .15) / .7));
        if (!out) { pos.set(2.10, 2.50, -3.3).lerp(V(2.52, 2.50, -.80), go); look.set(2.04, 1.75, 1.4).lerp(V(1.02, .96, 1.6), go); pos.lerp(V(2.5, 2.2, 2.4), lv); look.lerp(V(1.6, 1.4, 6), lv); W.camera(pos, look, 58 + 6 * go); }
        else { const k = 1 - Math.pow(1 - kit.clamp((p1 - CUT) / (1 - CUT)), 3); pos.set(3.6, 1.55, 13.2).lerp(V(2.3, 1.5, 11.3), k); look.set(-1.0, 3.35, -1); pos.x += .12 * Math.sin(t * .13); W.camera(pos, look, 46); } }
      else if (slip) { const p2 = state.p[2] ?? 0, k = kit.ease(kit.clamp(p0 / .86)), q = kit.clamp((p1 - .10) / .30), jerk = e(p1, .36, .46), down = kit.clamp((p2 - .16) / .085), fall = down * down, back = e(p1, .05, .75), wide = e(p2, .0, .8);
        // first it trembles, then the ground goes: seen from the house, which stays where it is
        const shake = p1 > .10 && p1 < 1 ? .05 * Math.sin(q * 34) * Math.sin(Math.PI * kit.clamp((p1 - .10) / .42)) : 0, hit = p2 > .245 ? Math.exp(-(p2 - .245) * 16) * Math.sin((p2 - .245) * 120) * .05 : 0;
        const x = -1.18 * jerk + shake; W.u.uOff.value.set(x, -.36 * fall + hit * .4, -.075 * fall); W.u.uBoard.value = Math.pow(kit.clamp((p0 - .52) / .16), 1.7); W.u.uDust.value = p2 > .2 ? kit.smooth(kit.clamp((p2 - .2) / .1)) * (1 - .62 * e(p2, .4, 1)) : 0;
        pos.set(-3.2, 1.6, 9.6).lerp(V(-5.15, .84, 2.75), k).lerp(V(-4.95, .42, 3.9), back).lerp(V(-6.9, .80, 8.2), wide); look.set(-1.5, 2.7, 0).lerp(V(-4.90, 1.0, 0), k).lerp(V(-4.86, 1.06, 0), back).lerp(V(-3.9, 2.55, 0), wide); pos.x += x + .04 * Math.sin(t * .13) + hit * .3; look.x += x; pos.y += hit * .5; W.camera(pos, look, 46 - 4 * k * (1 - wide)); }
      else { const k = e(p0, 0, 1); W.u.uDay.value = e(p0, .16, .42); W.u.uHatch.value = kit.smooth(kit.clamp((p0 - .55) / .2)); pos.set(1.5, 1.55, 13.2).lerp(V(.25, 1.5, 11.3), k); look.set(-3.05, 3.35, -1); pos.x += .10 * Math.sin(t * .13); W.camera(pos, look, 46); }
      caps.update(state);
      cue.update(state, slip ? [[p0 > .52, 'creak', { gain: .4 }], [p0 > .66, 'thud', { gain: .25 }], [p1 > .10, 'rumble', { gain: .6 }], [p1 > .36, 'rocks', { gain: .6 }], [(state.p[2] ?? 0) > .24, 'thud', { gain: .9 }], [(state.p[2] ?? 0) > .25, 'rocks', { gain: .6 }]] : door ? [[p0 > .15, 'creak', { gain: .5 }], [p1 > .02, 'gust', { gain: .35 }], [p1 > .36, 'switch', { gain: .25 }]] : [[p0 > .16, 'rise', { gain: .4 }], [p0 > .55, 'switch', { gain: .2 }]]);
      if (state.dt > 0) ctx.audio.param?.('wind', door ? .10 + .12 * e(p0, .2, .6) : .1); },
    render(target, state) { W.render(target, state, slip ? { post: { exposure: .74, contrast: 1.14, saturation: 1.1, bloom: .3, threshold: 1.2, vignette: .24 } } : door ? { post: { exposure: 1.25, contrast: 1.1, saturation: 1.12, bloom: .55, threshold: .9, vignette: .34, halation: .4 } } : { shafts: .05, post: { exposure: .86, contrast: 1.12, saturation: 1.1, bloom: .3, threshold: 1.2, vignette: .22 } }); } };
}
