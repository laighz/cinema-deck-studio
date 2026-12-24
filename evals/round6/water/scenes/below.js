// A farm as it is usually drawn, and the same sheet going on under its lower edge. One sheet unit is one unit of area:
// the pond is one part and the water in the ground ninety-nine, inside the widest view. Beat 1 the farm, beat 2 the whole
// cut, beat 3 the end of the well pipe among the grains. options: none
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'editorial' });
  const sheet = F.shader(`
    float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    /* nearest grain of a jittered grid: distance in radii, random number */
    vec2 grain(vec2 p){ vec2 i=floor(p),f=fract(p); float best=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); float a=h21(i+g), b=h21(i+g+41.7); vec2 v=g+.15+.7*vec2(a,b)-f; float d=length(v*vec2(1.,1.2))/(.34+.24*fract(a*13.7)); if(d<best){ best=d; id=fract(b*7.3); } } return vec2(best,id); }
    float tri(vec2 p,vec2 c,float w,float h){ vec2 q=p-c; return max(q.y-0.,abs(q.x)*h/w-q.y-h)*.8; }
    vec3 sheet(vec2 p){
      vec3 sky=mix(vec3(.93,.87,.74),vec3(.55,.74,.83),clamp((600.-p.y)/900.,0.,1.));
      vec3 c=sky; put(c,ink(circle(p-vec2(1650.,250.),86.)),vec3(.96,.72,.25));
      vec3 INKC=vec3(.13,.11,.1);
      /* far fields */
      float hill=680.-46.*sin(p.x*.0031+1.)-22.*sin(p.x*.0083); put(c,ink(hill-p.y),vec3(.62,.66,.36));
      /* house and barn */
      vec2 h=p-vec2(900.,700.); put(c,ink(rect(h,vec2(105.,70.),3.)),vec3(.93,.9,.82)); put(c,line(rect(h,vec2(105.,70.),3.),7.),INKC);
      float roof=tri(p,vec2(900.,636.),135.,88.); put(c,ink(roof),vec3(.72,.24,.17)); put(c,line(roof,7.),INKC);
      put(c,ink(rect(h-vec2(-40.,28.),vec2(20.,40.),2.)),INKC); put(c,ink(rect(h-vec2(42.,-4.),vec2(28.,24.),2.)),vec3(.3,.45,.55));
      vec2 b=p-vec2(1150.,712.); put(c,ink(rect(b,vec2(80.,58.),2.)),vec3(.66,.2,.15)); put(c,line(rect(b,vec2(80.,58.),2.),7.),INKC); float br=tri(p,vec2(1150.,658.),100.,56.); put(c,ink(br),INKC);
      /* crop rows in perspective */
      float g=smoothstep(760.,758.,p.y)*smoothstep(724.,728.,p.y); float rows=step(.5,fract((p.x-960.)/(p.y-640.)*1.15)); put(c,g*step(1560.,p.x),mix(vec3(.38,.5,.2),vec3(.55,.62,.26),rows));
      /* ground: soil, then sand and gravel with water in the gaps */
      float wav=8.*sin(p.x*.012)+5.*sin(p.x*.031+2.);
      put(c,ink(760.-p.y),vec3(.42,.27,.16));
      if(p.y>764.) c=mix(c,vec3(.27,.17,.1),step(.7,h21(floor(p/9.)))*.5);
      float wt=858.+wav; if(p.y>wt-2.){ vec2 gr=grain(p/46.); float deep=clamp((p.y-wt)/900.,0.,1.);
        vec3 water=mix(vec3(.11,.52,.72),vec3(.03,.2,.42),deep); vec3 stone=mix(vec3(.80,.68,.48),vec3(.55,.45,.34),gr.y); stone=mix(stone,water,.18+.38*deep);
        vec3 w=water; put(w,ink((gr.x-1.)*19.),stone); float s=grain(p/17.+9.).x; put(w,ink((s-.62)*7.)*step(1.12,gr.x),mix(stone,water,.4));
        /* a lens of clay: tight ground, and calm paper for the words of beat 3 */
        vec2 le=(p-vec2(760.,1015.))/vec2(560.,150.); float lens=(length(le)-1.+.05*sin(p.x*.021)+.03*sin(p.x*.057))*130.; put(w,ink(lens)*uLens,vec3(.2,.14,.12)); put(w,ink(lens+14.)*uLens*step(.82,h21(floor(p/vec2(26.,7.)))),vec3(.3,.22,.18));
        put(c,ink(wt-p.y),w); put(c,line(p.y-wt,6.),vec3(.8,.93,.97)); }
      put(c,line(p.y-760.,8.),INKC);
      /* the pond: half an ellipse whose area is one ninety-ninth of the water below */
      vec2 q=(p-vec2(420.,760.))/vec2(250.,110.); float pond=max((length(q)-1.)*110.,760.-p.y);
      put(c,ink(pond),vec3(.11,.52,.72)); put(c,line(pond,9.),INKC); put(c,line(p.y-778.,3.)*ink(pond+20.),vec3(.8,.93,.97));
      /* the well pipe and the hand pump on it */
      float pipe=rect(p-vec2(1400.,1070.),vec2(13.,330.),2.); put(c,ink(pipe),vec3(.78,.8,.82)); put(c,line(pipe,6.),INKC);
      for(float k=0.;k<5.;k++) put(c,ink(rect(p-vec2(1400.,1270.+k*26.),vec2(13.,4.),1.)),INKC);
      float pump=rect(p-vec2(1400.,690.),vec2(24.,70.),8.); pump=min(pump,rect(p-vec2(1400.,618.),vec2(36.,18.),9.)); pump=min(pump,seg(p,vec2(1420.,668.),vec2(1462.,672.),12.)); pump=min(pump,seg(p,vec2(1462.,672.),vec2(1466.,704.),10.)); pump=min(pump,seg(p,vec2(1396.,610.),vec2(1316.,560.),8.)); pump=min(pump,rect(p-vec2(1400.,756.),vec2(52.,8.),3.));
      put(c,ink(pump),vec3(.2,.27,.3)); put(c,line(pump,6.),INKC);
      float drop=fract(T*.6); put(c,ink(circle(p-vec2(1466.,712.+drop*46.),7.*(1.-drop*.4)))*step(0.,T-.3),vec3(.11,.52,.72));
      return c; }`, { uniforms: { uLens: 0 } });
  const views = [{ x: 960, y: 350, k: 1 }, { x: 960, y: 900, k: 2 }, { x: 1160, y: 1240, k: .68 }];
  const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0), views: spec.beats.map((b, i) => views[Math.min(i, 2)]), move: 3, maxWidth: 1000 });
  const cue = kit.cues(), frame = kit.card(S); let now = 0;
  const heroes = [{ x: 1260, y: 720, w: 260, h: 260 }, { x: 100, y: 480, w: 1700, h: 580 }, { x: 1150, y: 120, w: 450, h: 800 }];
  kit.hero(S, () => heroes[Math.min(2, now)]);
  return {
    enter() { cue.reset(); },
    update(state) { now = state.beat; sheet.u.uLens.value = state.beat >= 2 ? kit.smooth(kit.clamp((state.p[2] ?? 0) * 2.5)) : 0; flight.update(state); kit.tick(S, state, 0);
      cue.update(state, [[state.beat === 0 && state.p[0] > .3, 'drip', { gain: .5 }], [state.beat === 1 && state.p[1] > .2, 'wave', { gain: .5 }], [state.beat === 2 && state.p[2] > .5, 'bubble', { gain: .6 }]]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
