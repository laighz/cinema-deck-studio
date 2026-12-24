// Two prices in one picture. Beat 1: the house has been lifted off its broken foundation, it hangs on steel beams, timber cribs and red jacks in the
// rain, and rises by another forty centimetres. Beat 2: straight down on the landing of its front steps, an insurance policy in the rain, one line stays
// readable. Beat 3: beside it the toolbox, a hand away. House, steps, ground, rain: traced; jacks, lamps, toolbox, flashlight, wrench: library. 1 unit = 1 metre.
(ctx, spec) => {
  const { kit, THREE } = ctx, S = kit.stage({ palette: { base: 'night', key: '#9fb6d8', keyI: .05, fill: '#3d4f6a', fillI: .35, bounce: .4 }, sun: [160, 40] }), caps = kit.captions(S, spec.beats, { ink: 'light', maxWidth: 880 }), hollow = false;
  const L1 = [-5.4, 2.62, 4.9], L2 = [6.3, 2.62, 3.4], BOX = [.42, 1.0945, .52], TORCH = [-.02, 1.0945, .86];
  const U = { uUp: .9, uTorch: 0, uRain: 1, uBox: new THREE.Vector4(BOX[0], BOX[1], BOX[2], .55), uL1: new THREE.Vector3(...L1), uL2: new THREE.Vector3(...L2), uClose: 0, uUnder: 1 };
  const HEAD = `uniform float uUp,uTorch,uRain,uClose,uUnder; uniform vec4 uBox; uniform vec3 uL1,uL2; const float uOpen=0.;`;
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
  const SITE = `
    const float JZ=.55,JX=2.75,CT=.86;   // the jacks in front: place, and height of the timber under them
    vec3 toHouse(vec3 p){ return p-vec3(0.,uUp,0.); }
    float crib(vec3 q,float top,float px){ float far=box(q-vec3(0.,top*.5,0.),vec3(.66,top*.5+.02,.66),0.); if(far>.3) return far; float n=5.,hh=top/n,i=clamp(floor(q.y/hh),0.,n-1.); q.y-=(i+.5)*hh; if(mod(i,2.)>.5) q.xz=q.zx; q.x+=.03*sin(i*7.); return box(vec3(abs(q.x)-.42,q.y,q.z+.04*sin(i*4.)),vec3(.095,hh*.5-.004,.62),.012); }
    float steps(vec3 p,float px,bool fine){ float far=box(p-vec3(0.,.95,1.4),vec3(1.0,1.15,1.5),0.); if(far>.6) return far; float d=1e3; for(int i=0;i<6;i++){ float e=1.25+.30*float(i),t=FL-.18*float(i); d=min(d,box2(vec2(p.z-.02-e*.5,p.y-t*.5),vec2(e*.5,t*.5))); } d=max(d,abs(p.x)-.90)-.008; gM=5.;
      float ax=abs(p.x)-.80,z=p.z; float hr=min(rod(vec3(ax,p.yz),vec3(0.,FL+.92,.12),vec3(0.,FL+.92,1.22),.022),rod(vec3(ax,p.yz),vec3(0.,FL+.92,1.22),vec3(0.,.92,2.86),.022)); float hy=z<1.22?FL+.92:mix(FL+.92,.92,(z-1.22)/1.64), fy=z<1.27?FL:FL-.18*(floor((z-1.27)/.3)+1.); float bz=mod(z,.15)-.075; hr=min(hr,max(length(vec2(ax,bz))-.0095,max(max(p.y-hy,fy-p.y),abs(z-1.49)-1.37))); for(int i=0;i<3;i++){ float k=i==0?.12:(i==1?1.22:2.86),ty=i==2?.92:FL+.92; hr=min(hr,max(length(vec2(ax,z-k))-.021,p.y-ty)); } if(hr<d){ d=hr; gM=8.; } return d; }
    float map(vec3 p,float px,bool fine){ vec3 h=toHouse(p); gH=h; float d=house(h,px,fine),m=gM; float s=steps(p,px,fine); if(s<d){ d=s; m=gM; }
      // the toolbox is a library model; a box a little smaller than it stands inside, for its shadow on the step
      vec3 b=p-uBox.xyz; b.xz=rot(uBox.w)*b.xz; s=box(b-vec3(0.,.055,0.),vec3(.18,.050,.075),.0); if(s<d){ d=s; m=12.; }
      float ax=abs(p.x); if(p.y<FND+uUp+.2){ // steel beams under the floor, timber cribs, the pistons of the jacks
        vec2 q=vec2(ax-JX,p.y-(FND-.03+uUp-.15)); float ib=min(box2(q,vec2(.010,.15)),box2(vec2(q.x,abs(q.y)-.14),vec2(.085,.010))); ib=max(ib,abs(p.z+5.1)-6.35); if(ib<d){ d=ib; m=14.; }
        float jt=CT+.40; s=max(length(vec2(ax-JX,p.z-JZ))-.030,max(p.y-(FND+uUp-.33),jt-.06-p.y)); if(s<d){ d=s; m=15.; }
        vec3 c=vec3(ax-JX,p.y,p.z-JZ); s=crib(c,CT,px); if(s<d){ d=s; m=13.; } c.z=p.z+9.8; s=crib(c,FND+uUp-.33,px); if(s<d){ d=s; m=13.; }
        // the old foundation, with a piece broken out
        float ri=abs(box2(vec2(p.x,p.z+L*.5),vec2(B-.10,L*.5-.10)))-.10; float br=nz(vec3(p.xz*3.1,p.y*3.)).x; float f=max(ri,p.y-FND+.10*smoothstep(.45,.75,br)); f=max(f,-(length(vec2(p.x+2.0,(p.y-FND)*1.5))-.62-.35*(br-.5))); if(f<d){ d=f; m=5.; } }
      float g=.06*(nz(vec3(p.xz*.6,1.)).x-.5); float path=step(ax,.86)*step(2.6,p.z); if(px<.05&&fine) g+=.055*(nz(vec3(p.xz*vec2(15.,15.),4.)).x-.3)*(1.-smoothstep(.01,.05,px)); g*=1.-path; float pud=smoothstep(.50,.62,nz(vec3(p.xz*.55+3.,2.)).x); g=mix(g,-.03,pud*(1.-path)); if(p.y-g<d){ d=p.y-g; m=0.; }
      gM=m; return d; }`;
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
  const RAIN = `
    const vec3 WORK=vec3(1.,.90,.74), L3=vec3(-.9,.62,-1.9);
    vec3 sky(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.044,.052,.066),vec3(.011,.016,.027),smoothstep(0.,.5,y))*(.8+.4*nz(vec3(d.xz/(y+.3)*1.3+uT*.01,2.)).x); float az=atan(d.x,-d.z),hl=.035+.12*nz(vec3(az*5.,4.,1.)).x*nz(vec3(az*2.,7.,3.)).y+.018*nz(vec3(az*37.,2.,1.)).y; return mix(c,vec3(.010,.014,.018),smoothstep(.006,-.006,d.y-hl)); }
    float cone(vec3 l,vec3 L){ vec3 a=normalize(vec3(0.,2.1,-1.)-L); return smoothstep(.45,.80,dot(-l,a)); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=60.; float t=march(ro,rd,.05,far,px,140,.9); vec3 c=sky(rd); bool hit=t<far;
      if(hit){ vec3 p=ro+rd*t,n=normal(p,max(px*t*.7,.0010)); map(p,px*t,true); float m=gM; vec3 h=gH,al,ex,v=-rd,ng=n; float rg,me; float ao=occlusion(p,n,uClose>.5?.12:.7); stuff(m==5.||m==0.?p:h,h,m,rd,px*t,n,al,rg,me,ex); float wet=0.;
        if(m==13.){ Skin s=skin(0,p.zyx,n.zyx,rd.zyx,px*t,1.5,.8); al=vec3(.34,.22,.12)*s.col/sMean[0]; rg=.6; } if(m==14.){ al=vec3(.15,.052,.030)*(.6+.8*nz(p*vec3(3.,6.,1.2)).x); rg=.5; me=.2; } if(m==15.){ al=vec3(.72); rg=.2; me=1.; } if(m==12.) al=vec3(.1);
        if(m==0.){ float pt=step(abs(p.x),.86)*step(2.6,p.z), pud=smoothstep(.50,.62,nz(vec3(p.xz*.55+3.,2.)).x)*(1.-pt); al=mix(al,vec3(.075,.052,.034)*(.6+.8*nz(p*7.).x),(1.-pt)*smoothstep(7.5,2.5,abs(box2(vec2(p.x,p.z+L*.5),vec2(B,L*.5))))*.9); al*=mix(.75,.35,pud); wet=max(pud,.35*pt); rg=mix(.5,.20,wet); vec2 rp=(nz(vec3(p.xz*14.,uT*7.)).xy-.5)*.10*pud; n=normalize(mix(n,vec3(rp.x,1.,rp.y),max(pud,.0))); }
        if(m==5.&&ng.y>.6){ float pd=smoothstep(.46,.66,nz(vec3(p.xz*2.1+7.,5.)).x); al*=mix(.72,.50,pd); rg=mix(.35,.12,pd); vec2 rp=(nz(vec3(p.xz*60.,uT*8.)).xy-.5)*.16; n=normalize(n+vec3(rp.x,0.,rp.y)*pd); } if(m==2.||m==8.) rg*=.6;
        bool gl=false; vec3 g=vec3(0.); if(m==1.||m==3.) g=glass(h,n,rd,0.,gl);
        vec3 amb=mix(vec3(.016,.018,.022),vec3(.040,.052,.072),ng.y*.5+.5); c=(gl?g:al)*amb*ao+gloss(gl?vec3(.04):al,gl?.05:rg,me,n,v)*sky(vec3(reflect(rd,n).x,abs(reflect(rd,n).y),reflect(rd,n).z))*ao;
        for(int i=0;i<2;i++){ vec3 L=i==0?uL1:uL2,l=L-p; float r2=dot(l,l),r=sqrt(r2); l/=r; float k=cone(l,L); if(k<=0.||dot(ng,l)<=-.05) continue; float sh=shadow(p+ng*.012,l,.015,r*.96,26.,j); c+=shine(gl?g:al,gl?.08:max(rg,.12),me,n,v,l)*WORK*(i==0?mix(37.,11.,uUnder):mix(17.,13.,uUnder))/(r2+2.)*k*sh; }
        // beat 1: a third lamp stands on the dirt under the house, so that the gap is what shines
        if(uUnder>.01){ vec3 l=L3-p; float r2=dot(l,l),r=sqrt(r2); l/=r; if(dot(ng,l)>-.05){ float sh=shadow(p+ng*.012,l,.03,r*.94,20.,j); c+=shine(gl?g:al,max(rg,.12),me,n,v,l)*vec3(1.,.72,.40)*uUnder*15./(r2+.5)*sh; } }
        if(m==5.&&ng.y>.6&&uClose>.5){ vec2 b=rot(uBox.w)*(p-uBox.xyz).xz; c*=mix(.16,1.,smoothstep(-.015,.075,box2(b,vec2(.225,.095)))); vec2 w=p.xz-vec2(.16,.98),wd=vec2(cos(1.1),-sin(1.1)); float e=length(w-wd*clamp(dot(w,wd),-.12,.12)); c*=mix(.35,1.,smoothstep(.005,.032,e)); }   // things from the library cast no shadow on a traced step: contact by hand
        if(uTorch>0.){ vec3 T=vec3(${(TORCH[0] + .0).toFixed(3)},${(TORCH[1] + .055).toFixed(3)},${TORCH[2].toFixed(3)}); vec3 l=T-p; float r2=dot(l,l); l/=sqrt(r2); c+=shine(al,rg,me,n,v,l)*vec3(1.,.78,.46)*uTorch*.09/(r2+.004)*smoothstep(-.2,.4,dot(-l,normalize(vec3(-.55,-.05,.75)))); } }
      else t=far;
      // damp air: the lamps have halos, and rain falls through their light
      for(int i=0;i<2;i++){ vec3 L=i==0?uL1:uL2; c+=WORK*halo(ro,rd,L,t)*(i==0?mix(.10,.0,uUnder):mix(.05,.03,uUnder)); } if(uUnder>.01) c+=vec3(1.,.70,.38)*halo(ro,rd,L3,t)*.035*uUnder;
      if(hit) c=mix(c,mix(vec3(.012,.016,.021),vec3(.030,.037,.048),.5),1.-exp(-max(t-9.,0.)*.030));
      float rain=0.; for(int i=0;i<5;i++){ float z=1.1*exp2(float(i)*.85)*(1.+.0*j); if(z>t) break; vec3 q=ro+rd*(z/max(dot(rd,uZ),.3)); vec2 u=vec2(dot(q,vec3(uX/length(uX)))+q.y*.07,q.y+uT*8.5+float(i)*3.7); vec2 cs=vec2(.055+.03*float(i),.95+.25*float(i)); vec2 k=u/cs,id=floor(k); k.y+=h1(id.x*7.1+float(i)*13.)*9.; id=floor(k); vec2 f=fract(k)-.5; float on=step(.60,h1(id.x*3.7+id.y*17.3+float(i))); float w=max(.0022+.0012*float(i),px*z*.7); float s=on*smoothstep(w,0.,abs(f.x+.3*(h1(id.y+id.x)-.5))*cs.x)*smoothstep(.5,.2,abs(f.y))*min(1.,.0030/(px*z*.7+.001)); float li=.05; for(int m=0;m<2;m++){ vec3 L=m==0?uL1:uL2,l=L-q; float r2=dot(l,l); li+=cone(l/sqrt(r2),L)*(m==0?mix(20.,9.,uUnder):9.)/(r2+3.); } rain+=s*li; }
      c+=WORK*rain*.20*uRain*(1.-.75*uClose);
      return vec4(max(c,0.),t); }`;
  const W = kit.world(S, { quality: .6, dof: true, skins: ['joist', 'stepc'], uniforms: U, glsl: { map: HEAD + HOUSE + SITE, world: STUFF + RAIN } });
  W.sun(200, 40);
  const lamps = kit.lamps(S, [{ at: L1, to: [0, 2.1, -1], angle: 62, power: 1.9, reach: 5, color: '#fff0d8' }, { at: L2, to: [0, 2.1, -1], angle: 62, power: .5, reach: 5, color: '#ffe6bd' }, { at: [TORCH[0], TORCH[1] + .055, TORCH[2]], power: 0, reach: .35, color: '#ffcf85' }, { at: [-.9, .62, -1.9], power: 0, reach: 2.6, color: '#ffc27a' }]); // the last one stands under the house in beat 1
  const flood = [kit.model(S, 'flood', { height: 2.75, at: [L2[0], 0, L2[2]], rotY: -2.2 })];
  const jacks = [-2.75, 2.75].map(x => kit.model(S, 'jack', { height: .42, at: [x, .86, .55], rotY: x < 0 ? .7 : -.5 }));
  const box = kit.model(S, 'toolbox', { size: .46, at: BOX, rotY: -.55 }), torch = kit.model(S, 'signal', { part: 'signal_flashlight', height: .115, at: TORCH, rotY: -.6 });
  const wrench = kit.model(S, 'ratchet', { size: .27, at: [.16, 1.0945, .98], turn: [Math.PI / 2, 0, 0], rotY: 1.1 }), nuts = kit.models(S, 'nut', [[.30, 1.0945, .93, .3, 1], [.345, 1.0945, .985, 1.1, 1], [.40, 1.0945, .92, 2.2, 1], [.47, 1.0945, .97, .9, 1]], { height: .018, vary: 0 });
  // an invented policy without the name of a company; only one line matters
  let wash = 0; const page = kit.print(S, { size: [.30, .40], px: 900, at: [-.36, 1.092, .60], tilt: 90, rotY: .10, tint: '#fbfaf6' }, (g, w, h, font) => { const x = w * .1; g.fillStyle = '#222b38'; g.textBaseline = 'alphabetic';
    g.globalAlpha = 1 - .72 * wash; g.font = font('display', 58); g.fillText('Homeowners policy', x, 130); g.fillRect(x, 158, w * .8, 4); g.font = font('text', 30); const rows = ['What this policy covers:', 'Fire and lightning', 'Wind and hail', 'Theft', 'A falling tree', 'Burst pipes'];
    rows.forEach((r, i) => { for (let k = 0; k < 1 + Math.round(wash * 9); k++) { g.globalAlpha = (1 - .55 * wash) / (1 + wash * 6); g.fillText(r, x + (i % 2) * wash * 5, 235 + i * 54 + k * 5 * (1 + (i % 3))); } });
    g.globalAlpha = 1; g.font = font('text', 30); g.fillText('What it does not cover:', x, 640); g.font = font('display', 76); g.fillStyle = '#b3241c'; g.fillText('Earthquake', x, 740);
    g.fillStyle = '#222b38'; g.font = font('text', 26); for (let i = 0; i < 6; i++) { g.globalAlpha = .55 - .4 * wash; g.fillRect(x, 830 + i * 46, w * (.78 - .13 * ((i * 7) % 4)), 9 + wash * 14); } g.globalAlpha = 1; });
  const cue = kit.cues(), e = (p, a, b) => kit.ease(kit.clamp((p - a) / (b - a))), V = (...a) => new THREE.Vector3(...a), pos = V(), look = V();
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, t = state.t, a = e(p1, 0, .55), b = e(p2, 0, .62);
      W.u.uUp.value = .9 + .62 * kit.smooth(kit.clamp((p0 - .08) / .8)); W.u.uClose.value = p1 > .3 ? 1 : 0;
      pos.set(-3.9, .95, 7.6).lerp(V(-3.5, .9, 7.0), kit.ease(p0)); look.set(-3.35, 2.95, -1); let fov = 53;
      pos.lerp(V(-.52, 1.80, .72), a); look.lerp(V(-.545, 1.09, .60), a); pos.y += .9 * Math.sin(Math.PI * a); fov += (38 - fov) * a;
      pos.lerp(V(-.20, 1.30, 1.72), b); look.lerp(V(.02, 1.30, .3), b); fov += (40 - fov) * b;
      const w = Math.round(kit.clamp((p1 - .55) / .4) * 12) / 12; if (w !== wash) { wash = w; page.redraw(); }
      const on = kit.smooth(kit.clamp((p2 - .66) / .06)); W.u.uTorch.value = on; W.u.uRain.value = 1 - .85 * b; lamps.set(2, { power: .5 * on }); const un = 1 - kit.smooth(kit.clamp(a * 1.25 - .1)); W.u.uUnder.value = un; lamps.set(0, { power: 1.9 - 1.3 * un }); lamps.set(3, { power: 1.1 * un });
      W.lens.focus = pos.distanceTo(b > .5 ? V(.25, 1.15, .75) : a > .5 ? V(-.34, 1.09, .6) : V(-1, 2, 0)); W.lens.aperture = .0 + .016 * b; W.lens.max = .012;
      pos.x += .006 * Math.sin(t * .2) * (1 - a) * 8; W.camera(pos, look, fov); caps.update(state);
      cue.update(state, [[p0 > .08, 'creak', { gain: .5, pitch: .7 }], [p0 > .5, 'creak', { gain: .4, pitch: .6 }], [p1 > .1, 'whoosh', { gain: .2 }], [p1 > .5, 'paper', { gain: .5 }], [p2 > .1, 'whoosh', { gain: .2 }], [p2 > .66, 'switch', { gain: .6 }]]); },
    render(target, state) { W.render(target, state, { post: { exposure: 1.25, contrast: 1.12, saturation: 1.0945, bloom: .5, threshold: 1.0, vignette: .3, halation: .4 } }); } };
}
