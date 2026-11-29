// Scene "cup" / "table": a white cup on a sunlit oak table by a window, and the coffee rings it leaves in the same spot.
// mode "first":  beat 1 the cup lands; beat 2 it lifts away and the older rings appear (illustration), camera cranes up.
// mode "return": beat 1 the cup lands in its old ring; beat 2 a glass of water slides in beside it;
//                beat 3 the glass lifts away and leaves a faint new ring that takes the accent; camera cranes up.
// options: mode, rings (number of older rings in the stack)
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const back = o.mode === 'return';
  const N = Math.max(1, Math.min(40, o.rings ?? 30));
  const TOP = .76;                                   // table top height (metres)
  const S = kit.stage({ palette: 'hall', fov: 34, near: .02, far: 40, fog: .025, sun: [148, 21] });   // low morning sun from behind-right: lit rims, shadows toward the camera
  kit.room(S, { pool: [-1.4, -.6], wall: -2.2, floor: 'wood', window: [4, 3, .9] });
  kit.dust(S, { count: 650, area: [-1.1, 1.1, .78, 1.7, -.7, .7], tint: '#f6e7cf' });
  kit.shadows(S, { center: [0, TOP, 0], radius: .9, soft: 2.4 });
  kit.dof(S, { aperture: 1, maxBlur: 16 });

  // Window light as a pattern of panes, centred on the cup: shared by the table, the cup and the coffee.
  const GOBO = `uniform vec3 poolC; uniform vec3 win;
    float gobo(vec3 p){ vec3 r=normalize(cross(keyDir,vec3(0,1,0))), u=cross(r,keyDir);
      vec2 q=vec2(dot(p-poolC,r),dot(p-poolC,u))/win.z+vec2(win.x,win.y)*.5+vec2(.18,.12); vec2 f=fract(q);
      float bars=smoothstep(.0,.07,f.x)*smoothstep(1.,.93,f.x)*smoothstep(.0,.08,f.y)*smoothstep(1.,.92,f.y);
      float inside=smoothstep(-.12,.1,q.x)*smoothstep(win.x+.12,win.x-.1,q.x)*smoothstep(-.12,.1,q.y)*smoothstep(win.y+.12,win.y-.1,q.y);
      return mix(.15,1.,bars)*inside; }`;
  const goboU = () => ({ poolC: { value: new THREE.Vector3(-.02, TOP, .02) }, win: { value: new THREE.Vector3(3, 2, .105) } });

  // Oak table top with the coffee rings in the wood.
  const ringC = new THREE.Vector2(0, 0), newC = new THREE.Vector2(.135, .06);
  const tableM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; ${GOBO}
    uniform vec2 ringC, newC; uniform float ringN, newK, glowK;
    float ringAt(vec2 q, vec2 c, float r, float seed){
      vec2 d=q-c; float L=length(d); float a=atan(d.y,d.x);
      float rr=r*(1.+.035*(noise(vec2(a*1.3+seed*7.1,seed*1.7))-.5));
      float e=abs(L-rr); float line=exp(-e*e/(.0013*.0013));
      float fill=smoothstep(rr,rr-.006,L)*(.012+.02*noise(q*260.+seed));
      float arc=smoothstep(.22,.62,noise(vec2(a*1.1+seed*3.3,seed*5.7)));
      return (line+fill)*mix(.25,1.,arc); }
    void main(){ vec3 n=normalize(wn); vec2 q=wp.xz;
      float plank=floor((wp.z+3.)/.16); float off=hash(vec2(plank,4.))*9.;
      float grain=fbm(vec2((wp.x+off)*2.4,wp.z*70.+plank*3.))*.6+fbm(vec2((wp.x+off)*9.,wp.z*240.))*.4;
      float figure=.5+.5*sin((wp.z*90.+fbm(vec2(wp.x*1.5+off,plank))*14.));
      vec3 oak=vec3(.62,.43,.27)*(.78+.42*grain)*(.92+.1*figure)*(.88+.22*hash(vec2(plank,1.)));
      float seam=1.-smoothstep(.0,.0025,min(fract((wp.z+3.)/.16),1.-fract((wp.z+3.)/.16))*.16);
      oak*=1.-.6*seam*step(.5,n.y);
      // the stack of old rings: one per morning, jittered, older ones fainter
      float s=0.;
      if(length(q-ringC)<.07) for(int i=0;i<40;i++){ float fi=float(i); float k=clamp(ringN-fi,0.,1.); if(k<=0.) break;
        vec2 j=(vec2(hash(vec2(fi,1.3)),hash(vec2(fi,2.7)))-.5)*.017;
        float w=ringAt(q,ringC+j,.0352+hash(vec2(fi,3.1))*.0025,fi)*(.16+.3*hash(vec2(fi,4.9)))*k;
        s=1.-(1.-s)*(1.-w); }
      float nr=ringAt(q,newC,.0335,51.)*.22*newK;
      vec3 stainC=vec3(.40,.27,.18);
      vec3 base=mix(oak,oak*stainC,clamp(s*1.25,0.,1.));
      base=mix(base,oak*vec3(.72,.7,.68),clamp(nr*1.6,0.,1.));
      gloss=.3*step(.5,n.y); occl=.07+.93*gobo(wp);
      vec3 c=shade(base,n,wp,0.);
      float g=gobo(wp); c*=mix(.5,1.,g); c+=base*keyC*.06*g;
      c+=accent*nr*glowK*3.2*(.9+.1*sin(seconds*2.));
      o=vec4(c,1.); }`,
  { ...goboU(), ringC: { value: ringC }, newC: { value: newC }, ringN: { value: back ? N : 0 }, newK: { value: 0 }, glowK: { value: 0 } });
  const top = new THREE.Mesh(kit.roundedBox(1.9, .045, 1.0, .012), tableM); top.position.set(-.25, TOP - .0225, -.1); S.world.add(top);
  const legM = kit.material(S, { tint: '#5a3b24', kind: 'matte' });
  for (const [x, z] of [[-1.1, -.52], [.6, -.52], [-1.1, .32], [.6, .32]]) {
    const leg = new THREE.Mesh(kit.roundedBox(.06, TOP - .045, .06, .01), legM); leg.position.set(x, (TOP - .045) / 2, z); S.world.add(leg);
  }

  // Glazed ceramic: lit by the window panes, a soft reflection of the room.
  const ceramic = (tint) => kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; ${GOBO} uniform vec3 base;
    void main(){ vec3 n=normalize(wn); if(!gl_FrontFacing) n=-n; vec3 v=normalize(camPos-wp); gloss=.85; occl=.12+.88*gobo(wp);
      vec3 c=shade(base*(.97+.03*noise(wp.xy*400.)),n,wp,0.); float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);
      c=mix(c,envC(reflect(-v,n))*(.25+.75*occl),fr*.55); c+=base*fillC*.05; o=vec4(c,1.); }`,
  { ...goboU(), base: { value: new THREE.Color(tint) } });
  const cup = new THREE.Group(); S.world.add(cup);
  const prof = [[0, .0], [.031, .0], [.034, .003], [.036, .012], [.0425, .088], [.044, .095], [.0425, .097], [.0405, .094], [.039, .088], [.0335, .014], [0, .010]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), ceramic('#f2eee7')); cup.add(body);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.024, .0068, 18, 40, Math.PI * 1.05), ceramic('#f2eee7'));
  handle.rotation.z = -Math.PI / 2 - .08; handle.position.set(.043, .052, 0); cup.add(handle);
  cup.rotation.y = .67;   // handle to the right, seen in profile
  const coffeeM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; ${GOBO}
    void main(){ vec3 n=vec3(0,1,0); vec3 v=normalize(camPos-wp); gloss=1.; occl=.15+.85*gobo(wp);
      float d=length(suv-.5)*2.; vec3 base=mix(vec3(.11,.055,.025),vec3(.32,.17,.07),smoothstep(.75,1.,d));
      vec3 c=shade(base,n,wp,0.)*.8; float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.); c=mix(c,envC(reflect(-v,n)),fr*.7); o=vec4(c,1.); }`, goboU());
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(.0392, 48).rotateX(-Math.PI / 2), coffeeM); coffee.position.y = .08; cup.add(coffee);

  // A glass of water for the new habit (return mode only).
  const glass = new THREE.Group(); glass.visible = back; S.world.add(glass);
  let water = null;
  if (back) {
    const gp = [[0, 0], [.03, 0], [.0315, .002], [.0335, .115], [.0315, .115], [.0295, .006], [0, .006]].map(([x, y]) => new THREE.Vector2(x, y));
    const glassM = kit.material(S, { tint: '#e6f2f4', kind: 'glass' }); glassM.depthWrite = true;
    const shell = new THREE.Mesh(new THREE.LatheGeometry(gp, 64), glassM); shell.renderOrder = 3; glass.add(shell);
    // Water: catches the window light, lets the table glow through, a bright meniscus line on top.
    const waterM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; ${GOBO}
      void main(){ vec3 n=normalize(wn); vec3 v=normalize(camPos-wp); float g=gobo(wp); gloss=.9; occl=.2+.8*g;
        vec3 c=shade(vec3(.66,.84,.9),n,wp,0.)*.9+keyC*vec3(.9,.95,1.)*g*.22*(1.-abs(n.y));
        float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.); c=mix(c,envC(reflect(-v,n)),fr*.6);
        c+=keyC*.6*g*smoothstep(.5,.98,n.y);
        o=vec4(c,mix(.55,.85,fr)); }`, goboU(), { transparent: true });
    water = new THREE.Mesh(new THREE.CylinderGeometry(.029, .0285, 1, 48).translate(0, .5, 0), waterM);
    water.renderOrder = 2; water.position.y = .007; glass.add(water);
  }

  const C = [0, TOP, 0];
  const keys = back ? [
    { pos: [.46, 1.0, .58], look: [-.07, .80, 0], fov: 34, aperture: .45 },
    { pos: [.40, .9, .46], look: [.11, .80, .06], fov: 32, via: [[.47, .95, .52]], ease: 'glide', aperture: .7 },
    { pos: [.08, 1.42, .30], look: [.02, TOP, .0], fov: 34, via: [[.3, 1.15, .45]], ease: 'glide', aperture: .22 },
  ] : [
    { pos: [.46, 1.0, .58], look: [-.07, .80, 0], fov: 34, aperture: .45 },
    { pos: [.06, 1.40, .30], look: [-.035, TOP, 0], fov: 33, via: [[.32, 1.18, .5]], ease: 'glide', aperture: .22 },
  ];
  const rig = kit.shots(S, keys.slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), frame = kit.card(S, { at: [.2, .05], size: .28 });
  void C;

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0;
      const land = kit.smooth((p0 - .05) / .55);
      // the cup comes down from above and settles with a small bounce
      const drop = (1 - land) * .22 + Math.sin(kit.clamp((p0 - .6) / .12) * Math.PI) * .003;
      let lift = 0, slide = 0;
      if (!back) lift = kit.smooth((p1 - .02) / .5);
      cup.position.set(lift * .32, TOP + drop + lift * .45, lift * -.05);
      cup.rotation.z = lift * .25;
      let rings = 0;
      if (!back) rings = 1 + kit.clamp((p1 - .2) / .6) * (N - 1);   // the ring under the cup, then the older mornings
      else rings = N;
      tableM.uniforms.ringN.value = (!back && p1 <= 0) ? 0 : rings;
      let lit = 0;
      if (back) {
        slide = kit.smooth((p1 - .04) / .6);
        const fill = kit.smooth((p1 - .55) / .4), away = kit.smooth((p2 - .04) / .5);
        glass.position.set(newC.x + (1 - slide) * .55 + away * .2, TOP + away * .4, newC.y - (1 - slide) * .05);
        glass.visible = slide > .001;
        water.scale.y = .015 + .085 * Math.max(fill, state.beat >= 2 ? 1 : 0);
        tableM.uniforms.newK.value = state.beat >= 2 ? kit.smooth((p2 - .2) / .4) : 0;
        lit = kit.smooth((p2 - .35) / .45);
        tableM.uniforms.glowK.value = lit;
      }
      kit.tick(S, state, Math.max(lit, back ? 0 : kit.smooth(p1)));
      cue.update(state, [
        [land > .97, 'thud', { gain: .35 }],
        [!back && p1 > .08, 'whoosh', { gain: .18 }],
        [!back && p1 > .35, 'shimmer', { gain: .3 }],
        [back && slide > .5, 'paper', { gain: .25 }],
        [back && p1 > .6, 'drip', { gain: .3 }],
        [back && lit > .4, 'bell', { gain: .3 }],
      ]);
      if (state.dt > 0) { ctx.audio.param('hum', .12 + .2 * lit); ctx.audio.param('tension', .05); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
