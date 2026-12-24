// Habit is a trail trodden into snow. Fresh snow fills it, and the hen lays the first tracks of a new one. 1 unit = 1 m, only the
// hen is six times too big: she is the main character.
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, V3 = THREE.Vector3;
  const S = kit.stage({ fov: 34, near: .2, far: 1500, fog: .0022, haze: 'sky', sun: [58, 9], palette: { base: 'dawn', key: '#ffdcbd', keyI: 2.6, fill: '#6684b8', cool: 1.7, fillI: 1.2, sky: ['#4f78b4', '#a9bfdc', '#f6d3bd'], ground: '#8fa3c4', fog: '#c3cbdd', ink: '#132038', muted: '#33425e', accent: '#ff7a3c', post: { exposure: .7, vignette: .18, saturation: 1.08 } } });
  const n2 = (x, z) => Math.sin(x * .11 + 1.3) * Math.cos(z * .13 + .4) * .55 + Math.sin(x * .031 - z * .043) * 1.6 + Math.sin(x * .37 + z * .29) * .07, rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const far = (x, z) => Math.max(0, (Math.hypot(x, z + 20) - 90) / 60) ** 1.6 * 9;
  const oldX = z => 1.4 + Math.sin(z * .06) * 3.2 + Math.max(0, -z - 30) * .12, base = (x, z) => n2(x, z) * smooth((Math.abs(z) + Math.abs(x)) / 30 + .25) + far(x, z);
  // the new way leaves the foreground on the right and bends off to the left
  const newAt = t => { const z = lerp(17, -46, t); return [lerp(3.2, -21, t * t) + Math.sin(t * 6) * .9, z]; };
  const height = (x, z, trail) => { let h = base(x, z); if (trail) { const d = Math.abs(x - oldX(z) - .12 * Math.sin(z * 1.9)), w = .5; const lump = Math.sin(z * 2.1 + x * 1.3) * .5 + Math.sin(z * 4.7 - x * 3.1) * .5; h += -.42 * (1 - smooth((d - w + .1) / .62)) * (1 + .12 * lump) + .1 * Math.exp(-(((d - w - .75) / .4) ** 2)) * (1 + .5 * lump); } return h; };
  const ground = trail => { const nx = 300, nz = 420, g = new THREE.BufferGeometry(), P = [], I = [], U = []; const X = i => { const t = i / nx * 2 - 1; return Math.sign(t) * (Math.abs(t) * 16 + Math.pow(Math.abs(t), 4) * 230); }, Z = j => { const t = j / nz; return 24 - t * 70 - Math.pow(t, 4) * 240; };
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const z = Z(j), x = X(i) + (trail ? oldX(z) * Math.exp(-Math.abs(X(i)) / 40) : 0); P.push(x, height(x, z, trail), z); U.push(i / nx, j / nz); if (i && j) { const a = j * (nx + 1) + i, b = a - 1, c = a - nx - 1, d = c - 1; I.push(d, a, b, d, c, a); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  // tracks: three toes and a spur every step, left and right of the new way
  const steps = []; { let L = 0, last = newAt(0); const stride = .95; for (let k = 1; k <= 2400; k++) { const p = newAt(k / 2400); L += Math.hypot(p[0] - last[0], p[1] - last[1]); if (L > stride) { L = 0; const a = Math.atan2(p[1] - last[1], p[0] - last[0]), sd = steps.length % 2 ? 1 : -1; steps.push([p[0] - Math.sin(a) * .26 * sd, p[1] + Math.cos(a) * .26 * sd, a + sd * .12, k / 2400]); } last = p; } }
  const tex = new THREE.DataTexture(new Float32Array(steps.length * 4), steps.length, 1, THREE.RGBAFormat, THREE.FloatType); steps.forEach((s, i) => tex.image.data.set(s, i * 4)); tex.needsUpdate = true;
  const u = { uWalk: { value: 0 }, uSteps: { value: tex } }, snowMat = tracks => kit.layers(S, ['snow', 'soil'], `
      Scan s=scan(0,p,dx,dy,2.4), big=scan(0,p,dx,dy,13.); b=vec3(.88,.91,.96)*s.c*mix(vec3(1.),big.c,.7); g=s.g*.8+big.g*1.1+drift(p)*1.25; b*=1.-.14*clamp(-s.h*2.,0.,1.); rough=.6; soft=.28; softC=vec3(.62,.76,1.);   // light sinks into snow, so small dents never turn black
      float sp=step(.9965,hash(floor(p*46.)))*smoothstep(.02,.004,max(length(dx),length(dy))); glow=sp*.5;
      ${tracks ? `if(p.y>-48.&&p.y<18.){ float t=clamp((17.-p.y)/63.,0.,1.); int n0=textureSize(uSteps,0).x, i0=int(t*float(n0)); for(int k=-5;k<=5;k++){ int i=i0+k; if(i<0||i>=n0) continue; vec4 q=texelFetch(uSteps,ivec2(i,0),0); if(q.w>uWalk) continue; vec2 e=p-q.xy; if(dot(e,e)>.6) continue; float c=cos(q.z), sn=sin(q.z); e=vec2(c*e.x+sn*e.y,-sn*e.x+c*e.y);
        float d=1e3; for(int j=0;j<4;j++){ float a=j==0?0.:j==1?.62:j==2?-.62:3.1416, len=j==3?.2:.46; vec2 v=vec2(cos(a),sin(a))*len; float hh=clamp(dot(e,v)/dot(v,v),0.,1.); d=min(d,length(e-v*hh)-.055*(1.2-hh*.6)); }
        float m=1.-smoothstep(-.01,.05,d); b=mix(b,vec3(.40,.50,.72),m*.8); vec2 gd=vec2(dFdx(d),dFdy(d)); float rim=smoothstep(.02,.06,d)*(1.-smoothstep(.06,.16,d)); b*=1.+.12*rim; } }` : `float X=p.x-3.2*sin(p.y*.06)-1.4-max(0.,-p.y-30.)*.12-.12*sin(p.y*1.9), inPath=1.-smoothstep(.42,.95,abs(X)); vec3 packed=mix(vec3(.60,.65,.77),vec3(.52,.47,.44),.35)*mix(vec3(1.),scan(1,p,dx,dy,2.2).c,.35);
        b=mix(b,packed,inPath*.75); float fade=smoothstep(.12,.03,max(length(dx),length(dy)));   // boot prints of many mornings, there and back
        for(int k=0;k<5;k++){ float fk=float(k), z=p.y*(k%2==0?1.:-1.)/.78+fk*.37, c=floor(z), f=fract(z)-.5, sd=mod(c,2.)*2.-1.; vec2 e=vec2(X-(hash(vec2(fk,3.))-.5)*.5-sd*.13+(hash(vec2(c,fk))-.5)*.1,f*.78); float heel=step(0.,e.y); vec2 q=vec2(e.x/(.052+.018*(1.-heel)),(e.y-(heel>.5?.09:-.06))/(heel>.5?.065:.115)); float d=length(q)-1.; float m=1.-smoothstep(-.35,.1,d), rim=smoothstep(-.1,.15,d)*(1.-smoothstep(.15,.7,d)); float hot=(.55+.45*hash(vec2(c+7.,fk)))*fade*inPath; b=mix(b,packed*.55,m*hot*.8); b*=1.+rim*.12*hot; }`}`,
    { glsl: `uniform float uWalk; uniform sampler2D uSteps;
      // long ridges the wind has laid across the slope, steep on the side away from it
      vec2 drift(vec2 p){ vec2 q=vec2(p.x*.82+p.y*.57,-p.x*.57+p.y*.82), e=vec2(.05,0.); float far=smoothstep(.5,.08,max(length(dFdx(p)),length(dFdy(p)))); q.y+=noise(q*vec2(.16,.3))*2.6; float a=noise(q*vec2(.22,.95)), b=noise((q+e)*vec2(.22,.95)), c=noise((q+e.yx)*vec2(.22,.95)); vec2 d=vec2(a-b,a-c)/.05*.16*far; return vec2(d.x*.82-d.y*.57,d.x*.57+d.y*.82); }`, values: u });
  const old = new THREE.Mesh(ground(true), snowMat(false)), fresh = new THREE.Mesh(ground(false), snowMat(true)); S.world.add(old, fresh);
  S.shared.snowAll.value = .8; const DEPTH = .19;   // how much fell
  kit.sky(S); const land = { heightAt: base };
  kit.scatter(S, land, { count: 420, area: [-170, 170, -190, -20], shape: 'pine', size: [6, 13, 6], where: (x, z) => Math.abs(x - oldX(z)) > 16 + rnd(x) * 12 && Math.abs(x + 21) > 13 && Math.hypot(x, z) > 40 });
  const hut = kit.models(S, 'house', [[oldX(-74) + 1, base(oldX(-74), -74) - .3, -74, .5]], { height: 9, vary: 0, far: 0 });
  const hen = kit.model(S, 'hen', { height: 2.6, at: [0, 0, 0], life: { face: 'x', hinge: .36, legs: .32 } }), fall = kit.flakes(S, { count: 5200, area: [-34, 34, -2, 26, -46, 24], size: .11, fall: 3.4, drift: .7 });
  kit.shadows(S, { center: [0, 0, -8], radius: 34, size: 4096, soft: 1.8 }); kit.ao(S, { radius: 1.2, strength: .5 }); kit.dof(S, { aperture: 1 });
  kit.hero(S, () => S.at < 2 ? new THREE.Box3(new V3(-3, -1, -30), new V3(6, 2, 14)) : new THREE.Box3(hen.position.clone().add(new V3(-1.6, 0, -1.6)), hen.position.clone().add(new V3(1.6, 2.7, 1.6))));
  const rig = kit.shots(S, [{ pos: [.2, 3.5, 19], look: [-1.2, 2.5, -14], fov: 34, aperture: .2 }, { pos: [-1.2, 4.2, 17.6], look: [-3.2, 2.9, -14], fov: 34, ease: 'glide', aperture: .15 }, { pos: [2.2, 4.4, 20.4], look: [-3.2, 1.9, -8], fov: 34, ease: 'glide', aperture: .25 }]);
  const captions = kit.captions(S, spec.beats), cues = kit.cues();
  return {
    update(s) {
      S.at = s.beat; const p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; rig.pose(s);
      const k = smooth((p1 - .12) / .74); fresh.visible = k > 0; fresh.position.y = lerp(-.62, DEPTH, k); fall.set(p1 <= 0 ? .12 : lerp(.12, 1, smooth(p1 / .16)) * (1 - .93 * smooth(p2 / .35))); S.shared.fogDensity.value = lerp(.0032, .009, smooth(p1 / .3) * (1 - smooth(p2 / .4)));
      const w = lerp(-.02, .47, 1 - (1 - clamp((p2 - .04) / .86)) ** 1.6), [x, z] = newAt(Math.max(0, w)), [x2, z2] = newAt(Math.max(0, w) + .004), st = Math.sin(w * 128), going = p2 < .9; u.uWalk.value = p2 > 0 ? w - .004 : -1;
      hen.visible = p2 > 0; hen.position.set(x, base(x, z) + DEPTH + Math.abs(st) * .05 * going - .04, z); hen.rotation.y = -Math.atan2(z2 - z, x2 - x) + (going ? st * .05 : 0); hen.pose({ stride: going ? st * .15 : 0, bow: going ? Math.max(0, st) * .1 : 0 });
      cues.update(s, [[p1 > .05, 'gust', { gain: .7 }], [p1 > .5, 'gust', { gain: .55, pitch: .85 }], ...Array.from({ length: 14 }, (_, i) => [p2 > .06 + i * .06, 'snowstep', { gain: .8, pitch: 1 + (i % 2) * .08 }])]);
      captions.update(s); kit.tick(S, s, 1);
    }, resize() {}, render(target, state) { kit.finish(S, target, state); },
  };
}
