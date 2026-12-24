// Energy as height: lifting a house takes work in proportion to how high it goes, so one front step stands for a magnitude 5, thirty-two steps for a 6
// and 32 x 32 = 1,024 for a 7. All of them are there: the flight is one distance function, repeated, not a picture of stairs.
// Beat 1 one step in the grass, beat 2 thirty-two, beat 3 the camera rides along the growing flight through the clouds. 1 unit = 1 metre, a step is 18 cm.
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'night' }), caps = kit.captions(S, spec.beats, { ink: 'light', maxWidth: 1000 }), hollow = false;
  const RISE = .18, RUN = .30, STEPS = o.steps || [1, 32, 1024];
  const U = { uN: 1, uCloud: 0, uLamp: 0, uFast: 0 };
  const HEAD = `uniform float uN,uCloud,uLamp,uFast; const float uOpen=1.6;`;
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
  const FLIGHT = `
    const float RISE=.18,RUN=.30,WIDE=1.15;
    vec3 toHouse(vec3 p){ return p-vec3(0.,uN*RISE-FL,-RUN*(uN-1.)-1.25); }
    float qd(vec2 v){ return length(max(v,0.))+min(max(v.x,v.y),0.); }
    // the flight: step i begins at z = -i*RUN and is (i+1)*RISE high; under it a wall down to the ground
    float flight(vec3 p,float px){ float zh=-RUN*(uN-1.)-1.25; float d; float k=(p.y-RISE*(-p.z/RUN+1.))*.8575; float soft=smoothstep(.028,.075,px+uFast);
      if(k>.16||soft>=1.) d=max(k+.06*soft,p.z); else { float i=clamp(floor(-p.z/RUN),0.,uN-1.); d=1e3; for(int j=-1;j<=1;j++){ float s=clamp(i+float(j),0.,uN-1.); d=min(d,qd(vec2(p.z+s*RUN,p.y-min(s+1.,uN)*RISE))); } d=mix(d,max(k+.06,p.z),soft); }
      d=max(d,p.y-uN*RISE); d=max(d,zh-L+1.-p.z); d=max(d,p.y-(uN*RISE-(p.z<zh?.45:0.))); return max(d,abs(p.x)-WIDE); }
    float leaves(vec3 p,float d,float px,float k){ if(d>.8) return d-.4; vec4 a=nz(p*1.7),b=nz(p*4.9); d+=(a.x-.5)*.9*k+(b.y-.5)*.42*k; if(px<.09) d+=(nz(p*13.).z-.5)*.26*k*(1.-smoothstep(.03,.09,px)); return d*.62; }
    float map(vec3 p,float px,bool fine){ vec3 h=toHouse(p); gH=h; float d=house(h,px,fine),m=gM; float pl=box(h-vec3(0.,FND-.45,-L*.5),vec3(B-.10,.45,L*.5-.10),.01); if(pl<d){ d=pl; m=5.; }
      float f=flight(p,px); if(f<d){ d=f; m=5.; }
      if(p.y<13.){ float g=.10*(nz(vec3(p.xz*.35,1.)).x-.5)+(px<.05&&fine?.07*(nz(vec3(p.xz*vec2(15.,15.),4.)).x-.3)*(1.-smoothstep(.01,.05,px)):0.); float y=p.y-g*smoothstep(.0,.5,max(abs(p.x)-WIDE,p.z)); if(y<d){ d=y; m=0.; }
        for(int i=0;i<4;i++){ vec3 c=i==0?vec3(-9.5,0.,-11.):(i==1?vec3(9.,0.,-13.):(i==2?vec3(-16.,0.,-22.):vec3(15.,0.,-5.))); vec3 t=(p-c)/(i==0?.82:(i==1?.95:1.1)); float far=length(t.xz)-3.4,k; if(far>1.5) k=far; else { k=min(length((t-vec3(0.,4.0,0.))*vec3(1.,.9,1.))-1.5,length(t-vec3(1.2,3.2,.6))-1.); k=smin(k,length(t-vec3(-1.1,3.4,-.3))-1.05,.5); k=smin(k,length(t-vec3(.3,5.1,.2))-.95,.6); k=leaves(p,k,px,1.6); k=min(k,length(t.xz)>.0?max(length(t.xz)-.14,t.y-3.6):1e3); } k*=.8; if(k<d){ d=k; m=11.; } } }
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
  const NIGHT = `
    const vec3 LAMP=vec3(1.,.60,.27), MOON=vec3(.66,.79,1.)*1.55; const float TOP=112.,LOW=66.;
    vec3 sky(vec3 d){ float s=dot(d,uSun),y=max(d.y,0.); vec3 c=mix(vec3(.066,.104,.165),vec3(.016,.032,.072),smoothstep(0.,.34,y)); c=mix(c,vec3(.005,.010,.028),smoothstep(.26,.95,y)); float a=acos(clamp(s,-1.,1.)); c+=vec3(.46,.58,.80)*(.13*exp(-a*5.)+.30*exp(-a*17.)); float az=atan(d.x,-d.z),hl=.012+.045*nz(vec3(az*2.6,4.,1.)).x+.006*nz(vec3(az*23.,2.,1.)).y; if(uCloud<.6) c=mix(c,vec3(.016,.026,.042),smoothstep(.002,-.002,d.y-hl)*(1.-uCloud));
      float R=.098; if(a<R*1.02){ vec3 q=(d-uSun*s)/R; float mu=sqrt(max(1.-dot(q,q),0.)); vec4 u=nz(d*38.+3.),v=nz(d*120.); float mar=smoothstep(.42,.62,u.x*.75+u.y*.25); vec3 mo=vec3(1.02,1.,.94)*(1.12-.34*mar-.12*(v.x-.5)-.10*smoothstep(.6,.8,v.y))*(.72+.28*mu); c=mix(c,mo*1.15,smoothstep(R*1.02,R*.985,a)); }
      else { vec2 g=vec2(atan(d.x,-d.z)*120.,d.y*140.),i=floor(g); vec2 r=h2(i); c+=vec3(.85,.92,1.)*step(.955,r.x)*smoothstep(.11,.0,length(fract(g)-.5-(r-.5)*.6))*r.y*r.y*1.4*smoothstep(.04,.3,y); } return c; }
    float topY(vec2 p){ vec2 q=p+vec2(uT*.9,uT*.35); return TOP-8.+18.*(nz(vec3(q*.0085,1.)).x-.5)*2.+9.*(nz(vec3(q*.026,uT*.01+4.)).y-.5)*2.; }
    float cloud(vec3 p,bool fine){ if(p.y>TOP+22.||p.y<LOW-6.) return 0.; float k=topY(p.xz)-p.y; if(k<-16.) return 0.; vec3 q=p+vec3(uT*1.1,0.,uT*.4); float n=nz(q*.052).x*.58+nz(q*.13).y*.28; if(fine) n+=nz(q*.34).z*.14; else n+=.07; return sat((k+(n-.52)*40.)/9.)*smoothstep(LOW-6.,LOW+10.,p.y)*uCloud; }
    // light that falls on a point from the lamp and the open door of the house
    vec3 warm(vec3 p,vec3 n,vec3 al){ vec3 h=toHouse(p); vec3 l=vec3(.80,2.55,.30)-h; float r2=dot(l,l); vec3 c=al*LAMP*sat(dot(n,l/sqrt(r2))*.8+.2)*7.5/(r2+.5); vec3 k=vec3(0.,FL+1.5,-.5)-h; r2=dot(k,k); float beam=step(-.02,h.z)*smoothstep(1.05,.45,abs(h.x)/(1.+max(h.z,0.)*.10)); c+=al*LAMP*sat(dot(n,k/sqrt(r2))+.12)*beam*26./(r2+3.); return c*uLamp; }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=700.; float t=march(ro,rd,.05,far,px,170,.9); vec3 c=sky(rd); bool hit=t<far; float dep=t;
      if(hit){ vec3 p=ro+rd*t,n=normal(p,max(px*t*.7,.0015)); map(p,px*t,true); float m=gM; vec3 h=gH,al,ex,v=-rd,ng=n; float rg,me; float ao=occlusion(p,n,.8); stuff(m==5.||m==0.?vec3(p.x,p.y+(m==5.?3.:0.),p.z-30.):p,h,m,rd,px*t,n,al,rg,me,ex); if(m==0.){ al=mix(vec3(.030,.055,.018),vec3(.060,.080,.028),nz(vec3(p.xz*.33,1.)).x)*(.55+.9*nz(vec3(p.xz*9.,6.)).x); }
        bool gl=false; vec3 g=vec3(0.); if(m==1.||m==3.) g=glass(h,n,rd,step(4.2,h.y)*uLamp*1.8,gl);
        float sh=dot(ng,uSun)>0.?shadow(p+ng*.02,uSun,.03,60.,20.,j):0.; float cs=p.y<LOW?1.-.35*uCloud:1.;
        vec3 amb=mix(vec3(.020,.028,.044),vec3(.050,.082,.150),ng.y*.5+.5)*mix(1.25,1.5,uCloud); if(m==5.&&uCloud>.5&&p.y<TOP+40.) amb+=vec3(.10,.14,.22)*smoothstep(TOP+40.,TOP,p.y)*.8*(.5-.5*ng.y);
        if(gl) c=g*mix(amb*2.,vec3(1.),step(4.2,h.y)*uLamp)+fresnel(max(dot(v,ng),0.),.06)*sky(reflect(rd,ng)); else c=al*amb*ao+(m==0.||m==11.?al*max(dot(n,uSun)*.8+.1,0.)*1.1:shine(al,rg,me,n,v,uSun)*2.)*MOON*sh*cs+warm(p,n,al)*mix(.4,1.,ao); if(m==5.&&p.z>toHouse(p).z*0.-RUN*uN+.01){ /* the worn front edge of every step catches the moon behind it */ float k=p.z<0.?fract(p.y/RISE):0., w=max(px*t/RISE,.10); float line=mix(smoothstep(1.-w*1.6,1.-w*.4,k),.15,smoothstep(.016,.046,px*t+uFast)); c+=MOON*vec3(.9,.95,1.)*.34*line*step(.4,ng.z+smoothstep(.016,.05,px*t))*smoothstep(1.,6.,uN)*(1.-smoothstep(WIDE-.05,WIDE,abs(p.x))); } if(m==6.) c=LAMP*7.*uLamp; 
        // the door stands open: the hall behind it is lit
        if(abs(h.x)<.50&&h.y>FL&&h.y<FL+2.12&&h.z<-.10&&h.z>-1.) c=LAMP*uLamp*(1.5+1.1*smoothstep(1.3,-.2,length(vec2(h.x*1.6,h.y-FL-1.5))));
        c=mix(c,sky(normalize(vec3(rd.x,.05,rd.z)))*.8,(1.-exp(-max(t-20.,0.)*.0016))*.8); }
      else { t=far;  }
      float T=1.; if(uCloud>.002){ float hi=TOP+22.,lo=LOW-6.; float a=(lo-ro.y)/rd.y,b=(hi-ro.y)/rd.y; float t0=max(min(a,b),0.),t1=min(max(a,b),min(t,1500.)); if(ro.y>lo&&ro.y<hi){ t0=0.; t1=min(rd.y>0.?b:a,min(t,1500.)); }
        if(t1>t0){ vec3 Lm=vec3(0.); float s=max(dot(rd,uSun),0.); const int N=46; float X=t0,st=min((t1-t0)/float(N),6.); for(int i=0;i<N;i++){ float w=st*(.45+float(i)*.055), x=X+w*j; X+=w; if(x>t1||T<.02) break; vec3 q=ro+rd*x; float dn=cloud(q,x<260.)*smoothstep(.8,5.,x); if(dn>.004){ float up=cloud(q+uSun*7.,false)+.8*cloud(q+uSun*20.,false); float lit=exp(-up*1.25); vec3 e=MOON*(.30+1.5*pow(s,5.))*.62*lit+mix(vec3(.016,.030,.062),vec3(.085,.125,.215),sat((q.y-LOW-8.)/44.))*.9; vec3 lh=toHouse(q); e+=LAMP*uLamp*.5/(1.+dot(lh,lh)*.02); e=mix(e,sky(normalize(vec3(rd.x,.03,rd.z))),1.-exp(-x*.0011)); float ex=exp(-dn*w*.085); Lm+=T*(1.-ex)*e; T*=ex; if(T>.5) dep=min(t,x); } } c=c*T+Lm; if(T<.4) dep=min(t,dep); } }
      if(ro.y>TOP&&rd.y<0.&&t>=far&&T>.02){ float x=(TOP-14.-ro.y)/rd.y; vec3 fl=mix(vec3(.050,.080,.145),sky(normalize(vec3(rd.x,.03,rd.z))),1.-exp(-x*.0011)); c=mix(c,fl,T*uCloud); }
      vec3 Lp=vec3(.80,uN*RISE-FL+2.55,-RUN*(uN-1.)-1.05); c+=LAMP*halo(ro,rd,Lp,t)*.05*uLamp*T*exp(-length(Lp-ro)*.02);
      return vec4(max(c,0.),T<.4?dep:t); }`;
  const W = kit.world(S, { quality: .6, skins: ['joist', 'stepc'], uniforms: U, glsl: { map: HEAD + HOUSE + FLIGHT, world: STUFF + NIGHT } });
  W.sun(2.0, 28.9);
  const cue = kit.cues(), e = (p, a, b) => kit.ease(kit.clamp((p - a) / (b - a))), V = (...a) => new THREE.Vector3(...a), pos = V(), look = V();
  const top = n => [n * RISE, -RUN * (n - 1) - 1.25];
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) {
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, t = state.t;
      const n = 1 + (STEPS[1] - 1) * e(p1, .04, .86), grow = kit.smooth(kit.clamp((p2 - .02) / .62)), N = p2 > 0 ? STEPS[1] * Math.pow(STEPS[2] / STEPS[1], grow) : n; W.u.uN.value = N;
      W.u.uLamp.value = kit.smooth(kit.clamp((p0 - .22) / .08)); W.u.uCloud.value = e(p2, .0, .20);
      const [hy, hz] = top(N), a = e(p1, 0, .9), u = kit.ease(kit.clamp((p2 - .16) / .74)), zc = 8.5 + (-205 - 8.5) * u;
      pos.set(-3.6, .70, 7.0 + .8 * (1 - kit.ease(p0))).lerp(V(-5.2, .85, 8.5), a); look.set(-3.5, 2.75, -2.2).lerp(V(-2.6, 6.6, -8), a);
      if (p2 > 0) { const s = Math.max(0, -zc / RUN * RISE), rideY = .85 + 128.9 * u; pos.set(-5.2 + 2.1 * u - 4 * Math.sin(Math.PI * u), Math.max(rideY, s + 1.2), zc); const up = V(-2.6 - 26 * u, hy + .85 - 10 * u, hz), k = e(p2, 0, .12); look.lerp(up, k); if (u > 0) { const far = V(-26.0, 152.0, -313); look.lerp(far, kit.ease(kit.clamp((p2 - .45) / .45))); } }
      W.u.uFast.value = .16 * Math.pow(Math.sin(Math.PI * u), 2);
      pos.x += .08 * Math.sin(t * .13) * (1 + 6 * u); W.camera(pos, look, 50 + 2 * u); caps.update(state);
      cue.update(state, [[p0 > .22, 'switch', { gain: .3 }], [p1 > .04, 'rocks', { gain: .35 }], [p1 > .80, 'thud', { gain: .4 }], [p2 > .03, 'rise', { gain: .6 }], [p2 > .30, 'gust', { gain: .6 }], [p2 > .86, 'chime', { gain: .4 }]]);
      if (state.dt > 0) ctx.audio.param?.('wind', .08 + .4 * u); },
    render(target, state) { const u = kit.ease(state.p[2] ?? 0); W.render(target, state, { post: { exposure: 1.35 - .10 * u, contrast: 1.12, saturation: 1.12, bloom: .5, threshold: 1.0, vignette: .28, halation: .45 } }); } };
}
