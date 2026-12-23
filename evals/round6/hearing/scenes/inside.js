// Inside the cochlea: four columns of hair cells, each with a V-shaped bundle of stereocilia, running to the horizon. Computed per pixel.
// Beat 1: the bundles sway with a soft wave. Beat 2: a hard wave travels down the rows and leaves bundles lying. Beat 3: the camera rises; they stay down.
// 1 unit is about one bundle's width (a few millionths of a metre): a drawing of the organ, not a measurement; the number of broken cells is not data.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, S = kit.stage({ palette: 'dawn' });
  const caps = kit.captions(S, spec.beats, { ink: 'dark' }), cues = kit.cues();
  const W = kit.world(S, { dof: true, quality: .68, uniforms: { uFront: -4, uAmp: .3, uMore: 0 }, glsl: {
    map: `uniform float uFront,uAmp,uMore; float gM, gDead, gH;
      const vec2 PITCH=vec2(2.,1.9);
      float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 u=p-a,v=b-a; float h=sat(dot(u,v)/dot(v,v)); return length(u-v*h)-mix(ra,rb,h); }
      float map(vec3 p,float px,bool fine){
        float col=clamp(floor(p.x/PITCH.x+.5),-2.,1.), n=floor(-p.z/PITCH.y+.5); vec2 id=vec2(col,n);
        vec3 q=vec3(p.x-col*PITCH.x,p.y,p.z+n*PITCH.y);
        /* the membrane and the dome of each cell */
        float floor_=p.y+.55+.06*sin(p.x*3.1)*sin(p.z*2.7);
        float dome=smax(length((q-vec3(0.,-.55,0.))*vec3(1.,1.35,1.15))-.86, q.y-.02, .2); dome/=1.35;
        float d=floor_; gM=0.; if(dome<d){ d=dome; gM=1.; }
        float r1=h1(n*7.31+col*3.7+1.), r3=h1(n*4.9+col*9.1+2.), r2=h1(n*1.7+col*11.3+5.);
        float dead=max(step(r1,.55)*smoothstep(-.6,1.2,uFront-n-r2), step(r3,.3)*smoothstep(0.,1.,uMore*14.-n-r2*3.));
        float crest=exp(-pow((n-uFront)*.9,2.))*step(-2.,uFront);
        float lean=uAmp*(.2*sin(uT*3.-n*.9+col*.3)) - crest*.95*uAmp;
        float bound=box(q-vec3(0.,.6,-.15),vec3(.98,.75,.93),0.);
        if(bound<d){
          if(bound>.12 && !fine) d=min(d,bound); else if(bound>.25) d=min(d,bound); else {
            float kk=clamp(floor(q.x/.17+.5),-4.,4.), k2=clamp(kk+(q.x>kk*.17?1.:-1.),-4.,4.);
            for(int s=0;s<2;s++){ float k=s==0?kk:k2; float jk=h1(k*13.1+n*3.1+col*17.);
              for(int j=0;j<3;j++){ float fj=float(j); float len=(.52+.26*fj)*(1.-.028*abs(k));
                vec3 a=vec3(k*.17,-.02,.32-fj*.17-abs(k)*.075);
                vec3 up=normalize(vec3(0.,1.,lean*(1.+.2*fj)));
                vec3 down=normalize(vec3((jk-.5)*1.5+k*.07,.12+.22*fract(jk*7.+fj*.37),-1.+fract(jk*3.+fj*.21)*1.3));
                vec3 dir=normalize(mix(up,down,dead*(.82+.18*jk)));
                float c=cap(q,a,a+dir*len,.074,.052); if(c<d){ d=c; gM=2.; gDead=dead; gH=sat(dot(q-a,dir)/len); }
              } }
          }
        }
        /* never step past the border of the own cell */
        float edge=min((PITCH.x*.5-abs(q.x))+(col<-1.5&&q.x<0.?9.:0.)+(col>.5&&q.x>0.?9.:0.), PITCH.y*.5-abs(q.z));
        return min(d,max(edge,0.)+.07);
      }`,
    world: `
      vec3 liquid(vec3 rd){ float y=rd.y; vec3 c=mix(vec3(.22,.05,.10),vec3(.95,.42,.22),smoothstep(-.6,-.0,y)); c=mix(c,vec3(1.1,.78,.48),smoothstep(-.02,.12,y)); c=mix(c,vec3(.08,.30,.42),smoothstep(.12,.55,y));
        float s=max(dot(rd,uSun),0.); c+=vec3(1.3,.9,.55)*(pow(s,10.)*.35+pow(s,160.)*1.4); c*=.9+.2*fbm(rd*3.+vec3(0.,uT*.04,0.)); return c; }
      vec4 world(vec3 ro, vec3 rd, float px, float j){
        vec3 bg=liquid(rd); float t0=.1; if(ro.y>1.3){ if(rd.y>=-.002) return vec4(bg,70.); t0=max(t0,(1.3-ro.y)/rd.y); }
        float t=march(ro,rd,t0,70.,px,150,.92);
        if(t>70.) return vec4(bg,70.);
        if(map(ro+rd*t,px*t,true)>px*t*6.+.01) return vec4(liquid(normalize(vec3(rd.x,.04,rd.z)))*.72,70.);
        vec3 p=ro+rd*t; map(p,px*t,true); float m=gM, dd=gDead, hh=gH; vec3 n=normal(p,max(px*t,.003));
        float sh=shadow(p+n*.02,uSun,.04,7.,9.,j), oc=occlusion(p,n,.35), dif=max(dot(n,uSun),0.), rim=pow(1.-sat(dot(n,-rd)),2.5), back=pow(max(dot(rd,uSun),0.),3.);
        dd*=1.; vec3 base; if(m>1.5){ base=mix(vec3(.80,.47,.16),vec3(1.,.82,.45),hh); base=mix(base,vec3(.20,.24,.36),dd); }
          else if(m>.5){ base=vec3(.30,.045,.09)*(.85+.3*nz(p*9.).x); } else { base=vec3(.07,.012,.04)*(.8+.4*nz(p*5.).y); }
        vec3 c=base*(dif*sh*vec3(2.5,2.0,1.4)+oc*(vec3(.34,.30,.40)+vec3(.22,.34,.44)*max(n.y,0.)));
        if(m>1.5) c+=(1.-dd)*(rim*vec3(1.5,1.0,.5)*(.35+back)+base*.2)*oc;
        else c+=rim*vec3(.55,.28,.22)*oc;
        vec3 h=normalize(uSun-rd); c+=pow(max(dot(n,h),0.),48.)*sh*vec3(1.6,1.3,1.)*(m>1.5?1.-.8*dd:.35);
        float f=1.-exp(-max(t-6.,0.)*.022); c=mix(c,liquid(normalize(vec3(rd.x,.04,rd.z)))*.7,f);
        return vec4(c,t); }` } });
  W.sun(38, 30);
  let beat = 0; const box = new THREE.Box3();
  kit.hero(S, () => box.set(new THREE.Vector3(-1.2, -.2, -3), new THREE.Vector3(1, 1.1, .5)));
  return {
    enter() { cues.reset(); }, resize() { W.reset(); },
    update(s) {
      beat = s.beat; const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0;
      W.u.uFront.value = s.beat < 1 ? -4 : -3 + 34 * clamp((p1 - .08) / .84) + 8 * p2;
      W.u.uMore.value = smooth(clamp((p2 - .25) / .6));
      W.u.uAmp.value = .35 + .9 * smooth(clamp(p1 / .15)) * (1 - smooth(clamp((p1 - .82) / .18)));
      W.shots(s, [
        { pos: [2.9, 2.2, 3.8], look: [-1.5, .95, -1.2], fov: 40 },
        { pos: [3.6, 3.1, 4.4], look: [-2.1, .9, -4.5], fov: 44, to: .7 },
        { pos: [1.4, 9.2, 3.6], look: [-2.4, -.4, -5.4], fov: 46, from: .05, to: .7 },
      ], { sway: .008 });
      W.lens = { focus: [4.6, 7, 12][s.beat] ?? 6, aperture: [.025, .02, .015][s.beat] ?? .02, max: .016 };
      caps.update(s);
      cues.update(s, [[p0 > .1, 'shimmer', { gain: .5 }], [p1 > .1, 'sub', { gain: .8 }], [p1 > .3, 'thud', { gain: .8, pitch: .6 }], [p1 > .55, 'creak', { gain: .7 }], [p2 > .4, 'heart', { gain: .7 }]]);
    },
    render(target, s) { W.render(target, s, { shafts: .12, post: { exposure: 1.0 } }); },
  };
}
