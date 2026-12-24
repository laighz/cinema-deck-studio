// A house cut open on its foundation, seen from the front, computed per pixel. 1 unit = 1 m.
// options: bolted (false: the house rests on its foundation and walks off it; true: a bolt goes in and the house holds)
(ctx, spec) => {
  const { kit, THREE } = ctx, { clamp, smooth, lerp } = kit, o = spec.options || {}, bolted = !!o.bolted;
  const S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats);
  const W = kit.world(S, { quality: .55, warm: 10, skins: ['soil', 'concrete', 'floor'], uniforms: { uG: 0, uH: 0, uTip: 0, uBolt: 0, uFocusLamp: 1 }, glsl: {
    map: `uniform float uG,uH,uTip,uBolt,uFocusLamp; float gM;
      vec3 house(vec3 p){ vec3 r=p-vec3(2.6+uH,.6,0.); float a=uTip*.118, c=cos(a), s=sin(a); return vec3(c*r.x+s*r.y+2.6, -s*r.x+c*r.y+.6, r.z); }
      float hexd(vec3 p,float r,float h){ vec2 q=abs(p.xz); float d=max(q.x*.866+q.y*.5,q.y)-r; return max(d,abs(p.y)-h); }
      float map(vec3 p,float px,bool fine){ float d=1e3, m=0., e; vec3 g=p-vec3(uG,0.,0.);
        float soil=p.y+(fine?(nz(vec3(g.x*5.,0.,g.z*5.)).x-.5)*.05+(nz(vec3(g.x*17.,0.,g.z*17.)).y-.5)*.022:0.); soil=max(soil,p.z); if(soil<d){d=soil;m=1.;}
        /* concrete stem walls on a footing, the back wall of the crawl space, one pier */
        vec3 f=vec3(abs(g.x)-2.6,g.y,g.z); float w=box(f-vec3(0.,.14,-1.5),vec3(.17,.46,1.5),.012); w=min(w,box(f-vec3(0.,-.42,-1.5),vec3(.31,.1,1.5),.02));
        w=min(w,box(g-vec3(0.,.24,-3.05),vec3(2.77,.36,.14),.012)); w=min(w,box(g-vec3(-.5,.05,-1.4),vec3(.17,.11,.17),.02)); w=max(w,p.z); if(w<d){d=w;m=2.;}
        vec3 q=house(p);
        float wood=box(vec3(abs(q.x)-2.56,q.y-.67,q.z+1.5),vec3(.17,.069,1.5),.008);
        wood=min(wood,box(q-vec3(0.,.87,-1.5),vec3(2.36,.13,1.5),.008));
        wood=min(wood,box(q-vec3(-.5,.45,-1.4),vec3(.06,.29,.06),.008));
        wood=min(wood,box(vec3(abs(q.x)-2.71,q.y-1.9,q.z+1.5),vec3(.065,1.16,1.5),.008));
        /* table and chair legs */
        wood=min(wood,box(q-vec3(1.15,1.58,-1.3),vec3(.52,.03,.34),.008)); wood=min(wood,box(vec3(abs(q.x-1.15)-.44,q.y-1.29,q.z+1.3),vec3(.028,.29,.028),.004));
        wood=min(wood,box(q-vec3(-1.45,1.42,-2.1),vec3(.75,.16,.45),.07)); wood=min(wood,box(q-vec3(-1.45,1.74,-2.5),vec3(.75,.34,.1),.07));
        wood=max(wood,p.z); if(wood<d){d=wood;m=3.;}
        float wall=box(q-vec3(0.,2.04,-3.02),vec3(2.71,1.02,.07),.008); wall=max(wall,-box(q-vec3(-.35,2.12,-3.02),vec3(.62,.46,.3),.005));
        wall=min(wall,box(q-vec3(.95,2.35,-2.94),vec3(.3,.22,.025),.008)); wall=max(wall,p.z); if(wall<d){d=wall;m=4.;}
        float ax=abs(q.x); vec2 rf=vec2(ax,q.y-4.28); vec2 rn=normalize(vec2(1.28,3.05)); float roof=abs(dot(rf,rn))-.075; roof=max(roof,max(ax-3.05,q.z)); roof=max(roof,-q.z-3.2); roof=max(roof,2.8-q.y); if(roof<d){d=roof;m=5.;}
        float gable=max(dot(rf,rn),max(3.04-q.y,abs(q.z+3.02)-.07)); if(gable<d){d=gable;m=4.;}
        float glass=box(q-vec3(-.35,2.12,-3.06),vec3(.62,.46,.02),.002); if(glass<d){d=glass;m=8.;}
        float frame=min(box(q-vec3(-.35,2.12,-3.02),vec3(.028,.46,.04),.003),box(q-vec3(-.35,2.12,-3.02),vec3(.62,.028,.04),.003)); if(frame<d){d=frame;m=3.;}
        /* table lamp */
        vec3 l=q-vec3(1.15,2.02,-1.3); float sh=max(length(l.xz)-(.2-l.y*.35),abs(l.y)-.15); if(sh<d){d=sh;m=7.;}
        float st=min(rod(q,vec3(1.15,1.6,-1.3),vec3(1.15,1.9,-1.3),.022),disc(q-vec3(1.15,1.63,-1.3),.11,.02)); if(st<d){d=st;m=6.;}
        /* a work light lying in the crawl space */
        float tl=rod(g,vec3(.62,.07,-.62),vec3(.92,.07,-.55),.055); tl=min(tl,rod(g,vec3(.92,.07,-.55),vec3(1.02,.07,-.53),.075)); if(tl<d){d=tl;m=6.;}
        /* anchor bolts with square washer and nut */
        if(uBolt>0.){ vec3 b=vec3(abs(p.x-uG)-2.47,p.y-(1.-uBolt)*.55,p.z-.035);
          float bo=rod(b,vec3(0.,.3,0.),vec3(0.,.85,0.),.021); if(fine) bo+=.0035*sin(b.y*420.)*step(.79,b.y);
          bo=min(bo,box(b-vec3(0.,.752,0.),vec3(.075,.013,.07),.003)); bo=min(bo,hexd(b-vec3(0.,.79,0.),.048,.024)); if(bo<d){d=bo;m=6.;} }
        gM=m; return d; }`,
    world: `
      vec3 sky(vec3 d){ float y=d.y; vec3 c=mix(vec3(.62,.27,.12),vec3(.028,.052,.13),smoothstep(-.02,.34,y)); c=mix(c,vec3(.008,.015,.045),smoothstep(.3,.9,y));
        float a=atan(d.x,-d.z); float ridge=.03+.07*nz(vec3(a*6.,.5,.5)).x+.02*nz(vec3(a*37.,2.,2.)).y; if(y<ridge) c=mix(vec3(.012,.018,.028),vec3(.05,.04,.045),smoothstep(ridge-.06,ridge,y));
        vec3 st=d*240.; float s=step(.993,h1(dot(floor(st),vec3(1.,57.,113.))))*smoothstep(.34,.08,length(fract(st)-.5)); c+=s*smoothstep(.2,.5,y)*.6; return c; }
      vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=march(ro,rd,.05,40.,px,110,.8); if(t>40.) return vec4(sky(rd),200.);
        vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.0015)); map(p,px*t,true); float m=gM; vec3 q=house(p), g=p-vec3(uG,0.,0.);
        bool inroom=q.y>.99&&abs(q.x)<2.66&&q.z<.02&&q.y<4.2, under=q.y<=.76&&abs(g.x)<2.45&&p.y>-.02;
        vec3 col=vec3(.3); float rough=.8, metal=0.; vec3 em=vec3(0.);
        if(m==1.){ Skin s=skin(0,g,n,rd,px*t,1.4,1.); col=s.col*.8; n=s.n; if(p.z>-.004&&p.y<-.02){ col*=mix(1.,.42,smoothstep(0.,-.7,p.y)); col+=vec3(.07,.05,.035)*step(.74,nz(vec3(g.x*9.,g.y*16.,1.)).x); } }
        else if(m==2.){ Skin s=skin(1,g,n,rd,px*t,1.2,.6); col=s.col*1.25; n=s.n; col*=.8+.3*nz(g*vec3(3.,9.,3.)).x; }
        else if(m==3.){ Skin s=skin(2,q.yxz+vec3(.0,floor(q.y*7.)*.37,0.),n.yxz,rd.yxz,px*t,1.1,.5); col=s.col*vec3(1.5,1.3,1.05); n=s.n.yxz; if(q.y<.75&&q.y>.6&&abs(q.x)>2.3) col*=1.25; }
        else if(m==4.){ col=vec3(.62,.5,.36)*(.92+.14*nz(q*24.).x); if(q.z>-2.93&&abs(q.x-.95)<.25&&abs(q.y-2.35)<.17) col=mix(vec3(.04,.1,.15),vec3(.45,.2,.08),step(2.32+.07*nz(vec3(q.x*9.,1.,1.)).x,q.y)); }
        else if(m==5.){ col=vec3(.10,.07,.065)*(.7+.6*nz(q*vec3(9.,30.,9.)).x); }
        else if(m==6.){ col=vec3(.55,.53,.5); metal=1.; rough=.34; }
        else if(m==7.){ em=vec3(3.2,1.75,.7)*(.75+.25*sat(n.y+.6))*uFocusLamp; col=vec3(.5,.3,.15); }
        else if(m==8.){ vec3 d=normalize(vec3(rd.x,.12+(q.y-2.12)*.3,rd.z)); em=sky(d)*1.1; col=vec3(.02); rough=.1; }
        float ao=occlusion(p,n,.35);
        /* lamp in the room, work light under the floor, last light of the evening */
        float a=uTip*.118, c0=cos(a), s0=sin(a); vec3 lq=vec3(1.15,2.02,-1.3)-vec3(2.6,.6,0.); vec3 LL=vec3(c0*lq.x-s0*lq.y+2.6+uH, s0*lq.x+c0*lq.y+.6, lq.z);
        vec3 LW=vec3(1.12+uG,.09,-.5);
        vec3 Ld; vec3 Lc; float far;
        if(inroom){ vec3 v=LL-p; far=length(v); Ld=v/far; Lc=vec3(3.6,2.1,.95)*uFocusLamp*1.5/(.55+far*far*.55); }
        else if(under){ vec3 v=LW-p; far=length(v); Ld=v/far; Lc=vec3(3.6,2.3,1.2)*1.6/(.3+far*far*.55); }
        else { far=8.; Ld=uSun; Lc=vec3(2.5,1.25,.55); }
        float sh=m==7.?1.:shadow(p+n*.012,Ld,.03,max(far-.2,.1),9.,j);
        vec3 amb=inroom?vec3(.16,.10,.065):under?vec3(.035,.028,.024):mix(vec3(.05,.04,.035),vec3(.10,.14,.26),.5+.5*n.y);
        vec3 c=col*(1.-metal)*(amb*ao+Lc*sat(dot(n,Ld))*sh)+shine(col,rough,metal,n,-rd,Ld)*Lc*sh+gloss(col,rough,metal,n,-rd)*(amb*2.+vec3(.05))*ao+em;
        /* the front cut also catches the work light, so that the bolt and the joint read */
        if(p.z>-.01&&m<4.){ vec3 v=vec3(1.5+uG,1.35,1.1)-p; float D=dot(v,v); c+=col*vec3(2.2,1.7,1.15)*sat(dot(n,v/sqrt(D)))/(.8+D*.8); }
        c+=vec3(1.,.6,.25)*.012*halo(ro,rd,LL,t)*uFocusLamp;
        return vec4(c,t); }` } });
  W.sun(-52, 16);
  const cues = kit.cues(), hero = new THREE.Box3(new THREE.Vector3(-3, -.5, -3), new THREE.Vector3(3, 4.3, 0)), close = new THREE.Box3(new THREE.Vector3(2.2, .2, -.3), new THREE.Vector3(3, 1, .1));
  let beat = 0; kit.hero(S, () => (bolted ? beat === 0 : beat === 0) ? close : hero);
  const closeK = { pos: [1.55, 1.12, 2.15], look: [2.04, .84, -.1], fov: 40 };
  const keys = bolted
    ? [closeK, { pos: [1.9, .95, 1.55], look: [2.18, .74, -.05], fov: 40 }, { pos: [-1.6, 1.7, 9.6], look: [-1.9, 2.0, -.5], fov: 41 }]
    : [closeK, { pos: [-1.3, 1.9, 10], look: [-2.0, 2.05, -.5], fov: 40, to: .5 }, { pos: [-3.5, .6, 4.4], look: [-3.15, 1.35, -.2], fov: 48, from: .05, to: .85 }];
  return {
    enter() { cues.reset(); }, resize() { W.reset(); },
    update(state) {
      beat = state.beat; const p = i => state.p[i] ?? 0, sec = i => p(i) * (spec.beats[i]?.seconds ?? 6);
      const quake = i => { const s = sec(i), T = spec.beats[i]?.seconds ?? 6, env = smooth(clamp((s - .8) / .8)) * smooth(clamp((T - .4 - s) / 1.6)); return env * (.17 * Math.sin(s * 11) + .06 * Math.sin(s * 23 + 1)); };
      let g = 0, h = 0, tip = 0, bolt = 0;
      if (bolted) { bolt = .001 + .999 * kit.ease(clamp((p(0) - .12) / .6)); g = quake(1); h = g; }
      else { g = quake(1) + quake(2) * clamp(1 - p(2) * 1.4); h = quake(1) * .2; const k = kit.ease(clamp((p(2) - .2) / .28)), fall = clamp((p(2) - .34) / .18); h += .46 * k; tip = fall * fall; const b = clamp((p(2) - .52) / .14); tip -= .07 * Math.sin(b * Math.PI) * (p(2) > .52 ? 1 : 0); }
      W.u.uG.value = g; W.u.uH.value = h; W.u.uTip.value = tip; W.u.uBolt.value = bolt; W.u.uFocusLamp.value = 1;
      W.shots(state, keys, { sway: .006 }); caps.update(state);
      cues.update(state, bolted
        ? [[p(0) > .5, 'gear', { gain: .5 }], [p(0) > .72, 'click', { gain: .7 }], [sec(1) > 1, 'rocks', { gain: .5 }], [p(2) > .1, 'chime', { gain: .25 }]]
        : [[sec(1) > .8, 'rocks', { gain: .7 }], [sec(1) > 1.4, 'creak', { gain: .5 }], [p(2) > .22, 'creak', { gain: .9, pitch: .7 }], [p(2) > .52, 'slam', { gain: .9 }], [p(2) > .56, 'sub', { gain: .6 }]]);
    },
    render(target, state) { W.render(target, state, { post: { exposure: 1.12, contrast: 1.08, vignette: .25, bloom: .4 } }); },
  };
}
