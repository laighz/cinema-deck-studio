// The peak: rows of lockers to the horizon, outdoors at dusk, computed per pixel. 1 unit = 1 m.
// Beat 1: one key sits in the lock of one red locker. Beat 2: the camera rises, the doors open in a wave that runs to the horizon.
// Beat 3: back down to the red locker, the email, where the other keys hang.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit;
  const S = kit.stage({ window: false, sun: [-35, 14], palette: { base: 'dusk', key: '#ffc58a', keyI: 1.6, fill: '#8088c0', fillI: 1.2, bounce: 1, ink: '#fbf1e4', muted: '#e3cfc0' } }), caps = kit.captions(S, spec.beats);
  const W = kit.world(S, { quality: .7, dof: true, uniforms: { uWave: 0, uMail: 0 }, glsl: {
    map: `uniform float uWave,uMail; const float WD=.46, D=3.6, H=1.7; float gM; vec2 gC; float gOpen;
      float openness(float i,float r){ if(i==0.&&r==0.) return uMail; float di=length(vec2(i*WD*.8,r*D)); float w=clamp((uWave-di-h1(i*3.7+r*11.3)*2.5)/3.,0.,1.); return w*w*(3.-2.*w); }
      float map(vec3 p,float px,bool fine){
        float r=max(floor((-p.z+D*.5)/D),0.), zc=p.z+r*D, i=floor(p.x/WD+.5), xc=p.x-i*WD;
        float d=p.y; gM=0.; gC=vec2(i,r); gOpen=0.;
        float car=max(box(vec3(xc,p.y-H*.5-.06,zc+.25),vec3(WD*.5+.001,H*.5,.25),0.),-box(vec3(xc,p.y-H*.5-.06,zc+.02),vec3(WD*.5-.018,H*.5-.035,.25),0.));
        if(car<d){ d=car; gM=1.; gOpen=openness(i,r); }
        for(int n=-1;n<=1;n++){ float k=i+float(n); float o=openness(k,r); float a=o*(r==0.&&k==0.?1.95:r==0.&&k==1.?1.42:1.55+.3*h1(k*7.+r));
          vec2 v=vec2(p.x-(k-.5)*WD,zc-.014), dd=vec2(cos(a),sin(a)); float al=dot(v,dd), ac=dot(v,vec2(-dd.y,dd.x));
          float q=box(vec3(al-WD*.5,p.y-H*.5-.06,ac),vec3(WD*.5-.008,H*.5-.012,.008),.004); if(q<d){ d=q; gM=2.; gC=vec2(k,r); gOpen=o; } }
        float roof=box(vec3(0.,p.y-H-.1,zc+.25),vec3(1e4,.035,.28),.01); if(roof<d){ d=roof; gM=3.; }
        return min(d,max(D-abs(zc)-.75,.05)+0.*d); }`,
    world: `vec3 skyc(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(1.0,.46,.17),vec3(.23,.14,.27),smoothstep(0.,.13,y)); c=mix(c,vec3(.018,.032,.085),smoothstep(.1,.42,y));
        vec2 q=vec2(atan(d.x,-d.z)*3.,y*38.); float cl=smoothstep(.45,.95,fbm(vec3(q.x,q.y,1.7))*1.5); c=mix(c,vec3(.14,.06,.11)+vec3(1.,.4,.18)*.4*smoothstep(.12,0.,y),cl*smoothstep(.0,.05,y)*(1.-smoothstep(.12,.3,y)));
        vec3 sd=normalize(vec3(.22,.035,-1.)); float s=max(dot(d,sd),0.); c+=vec3(1.,.6,.25)*(pow(s,60.)*.6+pow(s,900.)*2.);
        float az=atan(d.x,-d.z), tl=.012+.014*fbm(vec3(az*14.,3.,.5))+.006*fbm(vec3(az*60.,1.,2.)); if(d.y<tl) c=vec3(.045,.025,.05); return c; }
      vec4 world(vec3 ro,vec3 rd,float px,float j){
        float t=march(ro,rd,.05,240.,px,220,.85); vec3 hz=vec3(.34,.16,.14);
        if(t>240.||(t>60.&&rd.y>.0)) return vec4(skyc(rd),240.);
        vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t,.0015)); map(p,px*t,true); float m=gM, op=gOpen; vec2 c_=gC;
        float ao=occlusion(p,n,.3); vec3 L=normalize(vec3(-.45,.42,.8));
        vec3 li=vec3(.22,.24,.42)*(.55+.45*n.y)+vec3(1.,.62,.34)*1.35*max(dot(n,L),0.)+vec3(.9,.4,.2)*.5*max(-n.z,0.);
        vec3 alb=vec3(.1), em=vec3(0.); bool mail=(c_.x==0.&&c_.y==0.);
        float D_=3.6; float r=max(floor((-p.z+D_*.5)/D_),0.), zc=p.z+r*D_, i=floor(p.x/.46+.5), xc=p.x-i*.46;
        if(m<.5){ alb=vec3(.07,.065,.07)*(.8+.4*fbm(vec3(p.x*1.3,p.z*1.3,0.)));
          float front=zc>-.6?zc:zc+D_; float rr=zc>-.6?r:r+1.; float o=(openness(i,rr)+openness(i-1.,rr)+openness(i+1.,rr))/3.; em+=vec3(1.,.55,.2)*o*.16*exp(-max(front,0.)*1.4)*step(-.02,front); }
        else if(m<1.5){ alb=vec3(.035,.09,.13); bool inside=zc<.0&&zc>-.5&&abs(xc)<.214&&p.y<1.73&&p.y>.09;
          if(inside){ alb=vec3(.5,.42,.3); em+=(mail?vec3(1.,.66,.3)*.75:vec3(1.,.56,.2)*.55)*op*(.35+.65*smoothstep(.2,1.6,p.y)); li*=.35; } }
        else if(m<2.5){ alb=mail?vec3(.36,.028,.016):vec3(.022,.11,.19)*(.75+.5*h1(c_.x*5.+c_.y*3.));
          float wear=fbm(vec3(p.x*9.,p.y*5.,c_.y)); alb*=.8+.45*wear; alb=mix(alb,vec3(.16,.09,.06),smoothstep(.66,.78,fbm(vec3(p.x*23.,p.y*17.,3.)))*(1.-smoothstep(.002,.01,px*t))*.8*smoothstep(.55,.1,p.y));
          float ux=p.x-c_.x*.46; if(op<.02){ float sl=step(abs(ux),.11)*step(abs(p.y-1.56),.1)*step(.55,fract(p.y/.042)); alb*=1.-.7*sl*(1.-smoothstep(.003,.012,px*t));
              float kd=length(vec2(ux-.1,p.y-1.24)); if(kd<.045){ alb=vec3(.55,.4,.16); if(length(vec2(ux-.1,(p.y-1.235)*.45))<.0075) alb=vec3(.01); em+=vec3(.5,.3,.1)*smoothstep(.033,.045,kd)*.25; } }
          else em+=vec3(1.,.55,.2)*op*.03; }
        else alb=vec3(.12,.1,.11);
        { vec3 q=p-vec3(.05,1.3,0.); li+=vec3(1.,.74,.46)*2.6*exp(-dot(q,q)*2.6)*max(n.z,0.); }
        vec3 c=alb*li*(.3+.7*ao)+em*(.6+.4*ao);
        if(m>.5){ vec3 rf=reflect(rd,n); float fr=pow(1.-max(dot(-rd,n),0.),5.); c+=skyc(rf)*fr*.18; }
        float f=1.-exp(-max(t-8.,0.)*.012); c=mix(c,hz,f*.9);
        return vec4(c,t); }` } });
  W.lens = { focus: 2, aperture: .012, max: .012 };
  const lamps = kit.lamps(S, [{ at: [1.6, 2.6, 2.4], to: [0, 1.25, 0], color: '#ffd29a', power: 2.2, reach: 4, angle: 32 }]);
  const key = kit.model(S, 'keyring', { height: .32, at: [.14, 1.264, .09], lift: 1.6 });
  const hung = [-.11, 0, .11].map((x, i) => kit.model(S, 'keyring', { height: .5, at: [x, .86 + (i % 2) * .07, -.14 - i * .02], rotY: .5 - i * .45, lift: 2 }));
  const tag = kit.print(S, { size: [.5, .19], px: 500, at: [0, 2.02, .04], grain: .5, glow: .65 }, (g, w, h, font) => { g.fillStyle = '#a81a0a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4e0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font('anton', 140); g.fillText('EMAIL', w / 2, h * .53); });
  const box = new THREE.Box3(), B = (a, b) => box.set(new THREE.Vector3(...a), new THREE.Vector3(...b));
  let at = 0; kit.hero(S, () => at === 0 ? B([-.23, .7, 0], [.23, 1.75, .2]) : at === 1 ? B([-6, 0, -30], [6, 2, -8]) : B([-.3, .2, -.3], [.3, 2.1, .1]));
  const cues = kit.cues();
  return {
    enter() { cues.reset(); },
    resize() { W.reset(); },
    update(s) {
      const p1 = s.p[0] ?? 0, p2 = s.p[1] ?? 0, p3 = s.p[2] ?? 0; at = Math.min(2, s.beat);
      const turn = smooth(clamp((p2 - .04) / .12)), wave = clamp((p2 - .18) / .7);
      W.u.uWave.value = wave <= 0 ? 0 : at === 2 ? 400 : 3 + Math.pow(wave, 2.1) * 150;
      W.u.uMail.value = at === 2 ? 1 : smooth(clamp((p2 - .18) / .12));
      key.visible = wave <= 0; key.rotation.x = Math.PI / 2; key.rotation.y = .75 + turn * Math.PI / 2; key.position.z = .095 + (1 - smooth(clamp(p1 / .35))) * .35;
      hung.forEach((k, i) => { k.visible = p2 > .25; k.rotation.z = .06 * Math.sin(s.t * 1.3 + i * 2); });
      tag.mesh.visible = at === 2;
      W.shots(s, [
        { pos: [.98, 2.1, 1.6], look: [-.38, 1.64, -.3], fov: 43 },
        { pos: [1.6, 6.4, 7.5], look: [-.6, .9, -16], fov: 50, from: .12, to: .72 },
        { pos: [-.02, 2.2, 2.5], look: [-.48, 1.3, -.25], fov: 42, from: 0, to: .6 },
      ], { sway: .004 });
      W.lens.focus = at === 0 ? 1.55 : at === 1 ? 14 : 2.6;
      caps.update(s);
      cues.update(s, [[p1 > .34, 'click', { gain: .9 }], [p2 > .08, 'snap', { gain: 1 }], ...Array.from({ length: 7 }, (_, i) => [p2 > .22 + i * .09, 'slam', { gain: .55 - i * .05, pitch: 1 + i * .08 }]), [p3 > .45, 'bell', { gain: .6 }]]);
    },
    render(target, s) { kit.tick(S, s); W.render(target, s, { shafts: 0, post: { exposure: 1.1, contrast: 1.1, vignette: .3 } }); },
  };
}
