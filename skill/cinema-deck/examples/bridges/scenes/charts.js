// The nurses' station, ten past two at night. Beat 1: a flashlight goes to one line of one chart, is laid down on a mug and stays there. Beat 2: the
// lens rises, the light runs out from that page over the desk like a ring in water, and every chart in which somebody had written a warning keeps it
// (options.charted of options.all). Beat 3: back to the page, and the question of the talk is written into the two empty lines under the entry.
// 1 unit = 10 cm, desk top y 0, floor y -7.5. Everything follows from the seconds of the beats, so every moment can be opened directly.
// The entries on the pages are made up; the two numbers are from the facts.
(ctx, spec) => {
  const { kit, THREE } = ctx, { clamp } = kit, o = spec.options || {}, ALL = o.all ?? 64, HIT = o.charted ?? 54, PI = Math.PI, SEC = spec.beats.map(b => b.seconds ?? 6), W = 2.1, H = 2.97;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), color = h => new THREE.Color(h), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, glv = a => 'vec3(' + a.toArray().map(v => v.toFixed(5)).join(',') + ')', M4 = new THREE.Matrix4();

  // ================================================================ the plan
  // The page lies tilted on a clipboard. P(u, v): a place on it, u from the left, v from the top; h above the paper
  const MID = V(-1.37, .53, .25), UX = V(2.05, 0, -.44).normalize(), NY = V().crossVectors(V(.59, -.86, 2.78).normalize(), UX).normalize(), VZ = V().crossVectors(UX, NY).normalize();
  const P = (u, v, h = 0) => MID.clone().addScaledVector(UX, (u - .5) * W).addScaledVector(VZ, (v - .5) * H).addScaledVector(NY, h);
  const TIP = V(-1.64, .334, 1.12), END = V(-.30, .364, .72);   // the pen
  // 64 charts in 4 rows: 17, 17, 16 and 14. One place in front holds the clipboard; the one to the right of it stays free for the mug, another for the stethoscope: nothing lies on a chart that is counted
  const HOME = 3 * 16 + 7, MOVED = { [HOME + 1]: [0, 16], [HOME - 2]: [1, 16] }, cell = i => MOVED[i] || [Math.floor(i / 16), i % 16];   // [row from the back, column]
  const spot = i => { const [r, c] = cell(i), tight = r < 2; return [-18.45 + (tight ? 2.306 : 2.46) * c + (rnd(i) - .5) * (tight ? .06 : .16), -9.96 + 3.32 * r + (rnd(i + 30) - .5) * .16, (rnd(i + 60) - .5) * (tight ? .05 : .09)]; };
  const DULL = new Set([[1, 2], [1, 8], [1, 10], [1, 11], [2, 5], [2, 10], [2, 15], [3, 6], [3, 7], [4, 6]].map(([r, c]) => (r - 1) * 16 + c - 1).slice(0, ALL - HIT));

  // ================================================================ light
  // What gets through: the lamp of the flashlight stands far behind its head and shines only in front of it, the clipboard and the pen throw its shadow;
  // the lamp behind the door comes through the gap, the lights of the corridor through its mouth, the large lamp stays above the desk
  const uTF = { value: V(0, 1, 0) }, uTD = { value: V(-1, 0, 0) };
  const GATES = `uniform vec3 uTF, uTD; float indoors(vec3 p){ return p.z<-50.6?0.:1.; } const vec3 pgC=${glv(MID)}, pgN=${glv(NY)}, pgX=${glv(UX)}, pgZ=${glv(VZ)}, pnA=${glv(TIP)}, pnB=${glv(END)};
    float gates(vec3 p, vec3 at){
      if(at.x<-20.){ if(p.y<-7.3||p.z<-49.2) return 0.; float x=mix(at.x,p.x,(-49.6-at.z)/(p.z-at.z)); return smoothstep(-7.1,-6.7,x)*(1.-smoothstep(-5.1,-4.7,x)); }
      if(at.z<-50.){ if(p.z<-49.45) return at.y>0.?0.:1.-.95*smoothstep(-56.,-51.5,p.z)*(step(p.x,-1.9)+step(17.9,p.x)); float x=mix(at.x,p.x,(-50.-at.z)/(p.z-at.z)); return smoothstep(-2.6,-1.4,x)*(1.-smoothstep(17.4,18.6,x))*(p.y>-1.?mix(1.,.2,smoothstep(-13.,-6.,p.z)):1.); }
      if(at.y>20.) return smoothstep(-3.,-.5,p.y);
      if(at.y>8.){ float a=dot(p-uTF,uTD), r=length(p-uTF-uTD*a); return (1.-smoothstep(.27,.40,r))*(1.-smoothstep(0.,.1,a))*smoothstep(-2.5,-2.2,a)*mix(1.,.35,smoothstep(-.30,-.25,a))*(p.x>.9&&p.y<1.02?.45:1.); }
      if(at.x<3.) return 1.;
      float s=dot(p-uTF,uTD); if(s<=0.) return 0.; float k=smoothstep(0.,.16,s), h=dot(p-pgC,pgN); vec3 l=at-p;
      if(h<-.03){ vec3 x=p-l*(h/dot(l,pgN))-pgC; float a=abs(dot(x,pgX)), b=dot(x,pgZ); k*=1.-(1.-smoothstep(1.15,1.23,a))*smoothstep(-1.92,-1.84,b)*(1.-smoothstep(1.55,1.63,b)); }
      else if(h<.3){ vec3 d=normalize(l), r=p-pnA, e=pnB-pnA; float b=dot(d,e), c=dot(d,r), f=dot(e,r), t=clamp((f-b*c)/max(dot(e,e)-b*b,1e-4),0.,1.), q=b*t-c; if(q>.02) k*=mix(.16,1.,smoothstep(.026,.088,length(r+d*q-e*t))); }
      return k; }`;
  const S = kit.stage({ fov: 36, near: .1, far: 600, fog: .0016, window: false, sun: [-46, 38], pattern: { kind: 'glsl', code: GATES, uniforms: { uTF, uTD }, lamps: 'gates', call: 'indoors' }, probe: { at: [0, 2.6, 1.2], near: .3 },
    palette: { base: 'night', key: '#8e9fc2', keyI: .27, fill: '#a0aac4', fillI: .33, bounce: .3, ground: '#141a28', fog: '#0a1222', far: '#0a1222', sky: ['#0a1120', '#0d1628', '#101a2e'], ink: '#f6f0e2', muted: '#d8d0c0',
      post: { exposure: 1.1, contrast: 1, saturation: 1, vignette: .18, bloom: .42, threshold: .85, halation: .3, grain: .022 } } });
  kit.shadows(S, { center: [0, 0, -5], radius: 23, size: 4096, sun: .08 }); kit.dof(S, { aperture: 1 }); kit.ao(S, { radius: .5 }); kit.mirror(S, { level: -7.5 });

  // the ring of light: how far it has come from the page (uR), and how far the yellow marker has come (uM), which stays when the light goes back
  const uR = { value: 0 }, uM = { value: 0 }, uWarm = { value: color('#ffffff').setRGB(.98, .76, .43) };
  const MARK = `uniform float uR, uM; uniform vec3 uWarm; float inkY=0.;
    float reached(float r, float d){ float k=clamp((r-d)/3.8,0.,1.); return k*k*(3.-2.*k); }
    float level(float d){ return mix(1.,.52,smoothstep(3.,22.,d)); }
    vec3 mark(vec2 q, float row, float k){ if(k<=0.) return vec3(1.); float y=(1.-q.y-(.235+row*.082))/(.082*.42)+.05*sin(q.x*19.+row*3.)+.03*sin(q.x*53.), x=(q.x-.074)/.852, e=k*1.05-.02+.012*y;   // one stroke of a marker over a row, from left to right
      inkY=(1.-smoothstep(.90,1.04,abs(y)))*smoothstep(-.004,.004,x+.004*sin(y*4.))*(1.-smoothstep(e-.012,e,x))*step(x,1.004)*(.93+.07*noise(vec2(q.x*46.,y*2.+row))); return mix(vec3(1.),vec3(1.,.475,.012),inkY); }`;
  const patch = (m, pairs, uniforms) => { for (const [a, b] of pairs) { for (const k of ['fragmentShader', 'vertexShader']) if (m[k].includes(a)) { m[k] = m[k].replace(a, () => b); a.done = 1; } if (!(m.fragmentShader + m.vertexShader).includes(b)) throw new Error('charts: the kit no longer has "' + a + '"'); } Object.assign(m.uniforms, uniforms); return m; };

  // ================================================================ helpers for bodies
  const join = list => { const geo = new THREE.BufferGeometry(), parts = list.map(g => g.index ? g.toNonIndexed() : g); for (const [n, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const out = new Float32Array(parts.reduce((s, g) => s + g.attributes.position.count, 0) * w); let at = 0; for (const g of parts) { out.set(g.attributes[n].array, at); at += g.attributes[n].array.length; } geo.setAttribute(n, new THREE.BufferAttribute(out, w)); } return geo; };
  const box = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);   // kit-made: one helper for the slabs of the room
  const put = (geo, mat, far = true) => { const m = new THREE.Mesh(geo, mat); if (far) m.userData.noCast = true; m.frustumCulled = false; S.world.add(m); return m; };
  const GLOW = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true };   // light that only adds: write vec4(light, 0.)

  // ================================================================ the room
  // floor: blue-grey linoleum, sheets of 2 m, two tracks of bed wheels out of the corridor and round to the door, the strip of light, a blue shine from the corridor
  const floorMat = kit.shader(S, `uniform vec3 base; void main(){ vec3 n=normalize(wn); micro=0.; vec2 p=wp.xz, f=fwidth(p)+1e-4; Grain s=grain(dMineral,vec2(.04,1.1)); vec3 b=base*(.84+.30*(fbm(p*.10)*.6+fbm(p*.7+3.)*.4)+.10*s.h);
      vec2 d=abs(fract(p/20.+.5)-.5)*20.; float ln=max((1.-smoothstep(.04,.05+f.x*1.4,d.x))*min(1.,.2/f.x),(1.-smoothstep(.04,.05+f.y*1.4,d.y))*min(1.,.2/f.y)); b*=1.-.42*ln;
      float R=length(p-vec2(-.5,-44.)), t=p.y>-44.?min(abs(R-5.5),abs(R-11.5)):min(min(abs(p.x-5.),abs(p.x-11.)),min(abs(p.x+6.),abs(p.x+12.))+(p.y<-49.5?99.:0.)), tr=1.-smoothstep(.10,.34,t); b*=1.-.20*tr;
      seen=mirrored(wp,n,.35); rimK=1.5; vec3 c=surf(b,.74,0.,n,wp,0.);
      float q=p.y+49.6, k=q/35.6, w=mix(1.,1.8,k), st=(1.-smoothstep(w*.30,w*1.5+3.2*k,abs(p.x-mix(-5.9,8.5,k))))*smoothstep(-.1,.1,q);
      float far=mix(1.,.36,smoothstep(3.,13.,q))+.22*smoothstep(23.,31.,q); c+=st*(vec3(.30,.13,.030)*exp(-q*q/16.)+vec3(.030,.0155,.0045)*far);
      c+=vec3(.0062,.0110,.0270)*exp(-pow((p.x-9.)/8.5,2.))*mix(.42,1.,1.-smoothstep(-44.,-14.,p.y))*step(-60.,p.y)*(1.-.45*st)*(.90+.20*noise(p*.22+vec2(seconds*.07,-seconds*.05)));
      o=vec4(fogged(c,wp),1.); }`, { base: color('#646c80') }); floorMat.userData.mirror = true;
  const floor = put(new THREE.PlaneGeometry(180, 390).rotateX(-PI / 2).translate(0, -7.5, -155), floorMat); kit.name('floor', floor);
  // wall with two openings; the walls, the ceiling and the end of the corridor
  const plaster = tint => kit.shader(S, `uniform vec3 base; void main(){ vec3 n=normalize(wn); micro=0.; Grain s=grain(dMineral,vec2(.05,1.2)), f=grain(dFibre,vec2(.8,3.)); vec3 b=base*(1.+.18*s.h+.26*s.b+.1*f.h); b*=mix(.60,1.,smoothstep(-6.80,-6.74,wp.y)); if(wp.z<-50.6) b*=mix(.74,1.,smoothstep(.90,1.,wp.y)); vec3 c=surf(b,.86,0.,bump(n,s.g+f.g*.7,.16),wp,0.); if(wp.z<-50.6) c+=b*vec3(.055,.095,.150); c=mix(c,vec3(.0095,.0120,.0215),step(.5,abs(n.x))*step(-50.55,wp.z)); o=vec4(fogged(c,wp),1.); }`, { base: color(tint) });
  const wall = put(join([box(-90, -13.7, -7.5, 17.5, -50.5, -49.5), box(-13.7, -4.9, 14, 17.5, -50.5, -49.5), box(-4.9, -2, -7.5, 17.5, -50.5, -49.5), box(18, 90, -7.5, 17.5, -50.5, -49.5)]), plaster('#74849d')); kit.name('wall', wall);
  const hall = put(join([box(-3, -2, -7.5, 17.5, -350, -50.5), box(18, 19, -7.5, 17.5, -350, -50.5), box(-3, 19, 17.5, 18.5, -350, -50), box(-3, 19, -7.5, 17.5, -351, -350)]), plaster('#5a6680'));
  const doors = [], rails = [], nights = [], halos = []; [[-2, 1], [18, -1]].forEach(([x, s]) => { let from = -52; for (let k = 0; k < 6; k++) { const z = k < 5 ? -70 - 56 * k : -349, near = z + 6.2; rails.push(new THREE.CylinderGeometry(.26, .26, from - near, 14).rotateX(PI / 2).translate(x + s * .95, 1.5, (from + near) / 2)); for (let q = from - 2; q > near + 1; q -= 11) rails.push(box(...[x, x + s * .95].sort((a, b) => a - b), 1.36, 1.56, q - .12, q + .12)); from = z - 6.2;   // kit-made: doors, handrails and night lights are plain slabs and rods
      if (k < 5) { doors.push(box(...[x, x + s * .22].sort((a, b) => a - b), -7.5, 14, z - 5, z + 5), box(...[x, x + s * .42].sort((a, b) => a - b), -7.5, 14.8, z - 5.7, z - 5), box(...[x, x + s * .42].sort((a, b) => a - b), -7.5, 14.8, z + 5, z + 5.7), box(...[x, x + s * .42].sort((a, b) => a - b), 14, 14.8, z - 5, z + 5)); rails.push(new THREE.CylinderGeometry(.13, .13, 3.4, 10).translate(x + s * .62, 2, z + 4)); } }   // kit-made: doors, handrails and night lights are plain slabs and rods
    for (let k = 0; k < 11; k++) { const z = -56 - 28 * k; nights.push(box(...[x, x + s * .34].sort((a, b) => a - b), -4.5, -3.4, z - .8, z + .8)); halos.push(new THREE.PlaneGeometry(6, 6).translate(x + s * Math.min(1.5, .5 + .2 * k), -3.95, z + .9)); } });   // kit-made: doors, handrails and night lights are plain slabs and rods
  const hallDoors = put(join(doors), plaster('#465470')), hallRails = put(join(rails), kit.material(S, { kind: 'matte', tint: '#8794ab' })); kit.name('corridor', hall, hallDoors, hallRails);
  const light = (body, uniforms = {}, extra) => kit.shader(S, `uniform float uBreath; void main(){ ${body} }`, { uBreath: 1, ...uniforms }, extra);   // a thing that is light itself
  const lights = put(join(nights), light('o=vec4(vec3(2.5,1.12,.40)*mix(1.,.06,smoothstep(70.,140.,distance(camPos,wp))),1.);')); kit.name('night lights', lights); lights.userData.noProbe = true;
  put(join(halos), light('float r=length(suv-.5)*2., d=distance(camPos,wp), w=max(.62,d/200.); o=vec4(vec3(.26,.105,.028)*pow(max(1.-r,0.),2.6)+vec3(2.7,1.25,.46)*(1.-smoothstep(w*.15,w*1.25,r*3.))*smoothstep(70.,140.,d)*min(1.,.75/w),0.);', {}, GLOW)).userData.noReflect = true;
  const pane = put(new THREE.PlaneGeometry(14, 12).translate(8, 6.5, -349.9), light('vec2 q=abs(fract(suv*vec2(2.,1.))-.5)*2.; float bar=smoothstep(.93,.97,q.x); o=vec4(mix(vec3(.046,.080,.180),vec3(.012,.022,.048),bar)*(.75+.5*suv.y),1.);')); kit.name('far window', pane);
  // the door of the room: ajar, with light behind it
  const leaf = put(box(-15.7, -6.9, -7.45, 14, -49.45, -48.95), kit.material(S, { kind: 'matte', tint: '#6a7f95' })), grip = put(join([new THREE.CylinderGeometry(.17, .17, 6, 16).translate(-7.72, 2.25, -48.3), box(-7.80, -7.64, -.35, -.15, -48.95, -48.3), box(-7.80, -7.64, 4.65, 4.85, -48.95, -48.3)]), kit.material(S, { kind: 'metal', tint: '#aab4c4' })); kit.name('door', leaf, grip);   // kit-made: a sliding door is a slab with a rod
  const gap = put(new THREE.PlaneGeometry(13, 22).translate(-9.6, 3.5, -51.4), light('float y=wp.y; vec3 c=mix(vec3(.62,.29,.070),vec3(1.75,.62,.140),exp(-pow((y-2.6)/5.2,2.))); c*=.86+.14*smoothstep(-7.5,-4.,y); o=vec4(c,1.);')), room = put(join([box(-4.95, -4.9, -7.5, 14, -51.4, -50.4)]), light('o=vec4(vec3(.62,.26,.06),1.);')); kit.name('door light', gap); gap.userData.noProbe = true;
  put(new THREE.PlaneGeometry(26, 26).translate(-5.9, 3.5, -48.8), light('float d=max(abs(wp.x+5.9)-1.,0.); o=vec4(vec3(.060,.032,.010)*exp(-d*.75)*exp(-pow((wp.y-2.6)/9.,2.)),0.);', {}, GLOW)).userData.noReflect = true;
  // the night falls through a window behind us: a soft pale patch on the wall, four panes, leaning to the right
  const patchOn = put(new THREE.PlaneGeometry(34, 22).translate(-30, 6, -49.4), light('vec2 q=wp.xy-vec2(-30.,6.); q.x-=q.y*.176; vec2 e=1.-smoothstep(vec2(10.6,6.6),vec2(13.,8.9),abs(q)), b=smoothstep(vec2(.15),vec2(1.25),abs(q)); o=vec4(vec3(.0066,.0150,.0430)*e.x*e.y*mix(.30,1.,b.x*b.y)*(.80+.25*suv.y),0.);', {}, GLOW)); kit.name('blue patch', patchOn); patchOn.userData.noReflect = true;

  // ================================================================ the desk and what stands at its far edge
  const lit = new Float32Array(64 * 4), litMap = new THREE.DataTexture(lit, 16, 4, THREE.RGBAFormat, THREE.FloatType);
  for (let i = 0; i < 64; i++) { const [x, z] = spot(i); lit.set([x, z, i === HOME || DULL.has(i) ? 0 : 1, 0], i * 4); } litMap.needsUpdate = true;
  const deskMat = patch(kit.surface(S, 'floor', { size: 15.6, tint: '#cf8450', mix: 1, rough: .52, relief: .9 }), [['uniform vec3 tintC;', `uniform vec3 tintC, uWarm; uniform float uR; uniform highp sampler2D uLit;
      float shimmer(vec2 p){ ivec2 i0=ivec2(floor((p-vec2(-18.45,-9.96))/vec2(2.46,3.32))); float s=0.; for(int k=0;k<4;k++){ ivec2 c=i0+ivec2(k&1,k>>1); if(c.x<0||c.y<0||c.x>15||c.y>3) continue; vec4 q=texelFetch(uLit,c,0); if(q.z<.5) continue;
          float d=distance(q.xy,vec2(-1.37,.25)); vec2 e=max(abs(p-q.xy)-vec2(1.05,1.485),0.); s+=clamp((uR-d)/3.8,0.,1.)*exp(-dot(e,e)*7.-length(e)*1.4)*mix(1.,.55,smoothstep(3.,22.,d)); } return min(s,1.5); }`],
    ['vec3 c=surf(b,rg,0.,n,wp,0.);', 'vec3 c=surf(b,rg,0.,n,wp,0.)*mix(1.,.62,smoothstep(7.,19.,camPos.y)); if(uR>0.&&n.y>.5) c+=b*uWarm*shimmer(wp.xz)*.31;']], { uR, uWarm, uLit: { value: litMap } });   // every bright chart throws a warm shimmer on the wood round it, 5 cm far
  const top = put((kit.roundedBox || ((w, h, d) => new THREE.BoxGeometry(w, h, d)))(44, .4, 17.4, .05), deskMat); top.position.set(0, -.2, -5.3); const under = put(box(-21.5, 21.5, -7.5, -.4, -13.5, 2.9), kit.material(S, { kind: 'matte', tint: '#4a3226' })); kit.name('desk', top, under);   // kit-made: a desk is a slab on closed panels
  const phone = kit.model(S, 'phone', { height: .9, at: [7.5, 0, -12.65], stretch: [1.3, 1, .88], tint: '#c2c8d2', mix: .8, lift: 1.7 }); kit.name('telephone', phone);
  const screen = kit.model(S, 'monitor', { size: 5.5, at: [15.25, 0, -13.05], rotY: PI + .1745, paint: 'float l=dot(base,vec3(.3,.6,.1)); base=vec3(.115,.142,.205)*(.6+.8*min(l,1.)); rough=.42; float e=1.-abs(dot(normalize(wn),normalize(camPos-wp))); shine+=vec3(.022,.034,.066)*(.25+smoothstep(.55,1.,e));' }); screen.traverse(m => { if (m.material?.uniforms?.mEmiC) m.material.uniforms.mEmiC.value.set(0, 0, 0); }); kit.name('computer', screen);
  const dot = put(new THREE.PlaneGeometry(.6, .6), light('float r=length(suv-.5)*2.; o=vec4(vec3(1.,.42,.06)*(1.6*(1.-smoothstep(.12,.20,r))+.14*pow(max(1.-r,0.),3.)),0.);', {}, GLOW)); dot.position.set(13.2, .62, -12.55); dot.rotation.set(-.75, 0, 0); dot.userData.noReflect = true;
  const chair = kit.model(S, 'chair', { height: 10, at: [14, -7.5, -23.5], rotY: 1.047, paint: 'float l=dot(base,vec3(.3,.6,.1)); base=vec3(.38,.52,.78)*(.55+.9*min(l,1.)); rough=.6; float e=1.-abs(dot(normalize(wn),normalize(camPos-wp))); shine+=vec3(.010,.017,.036)*smoothstep(.45,1.,e);' }); kit.name('chair', chair);

  // ================================================================ the charts
  const XS = [.07, .20, .295, .385, .93], T0 = .235, DY = .082;
  const page = (g, w, h, font, rows, press = .030) => {   // a printed table, entries by hand
    g.fillStyle = '#1d2a3a'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = font('textBold', w * .042); g.fillText('Observations', w * .07, h * .134); g.font = font('text', w * .022); g.fillStyle = '#4b5866'; g.fillText('Night shift. Page made up for this talk.', w * .07, h * .157);
    const X = XS.map(x => x * w); g.strokeStyle = '#8593a3'; g.lineWidth = w * .0016; g.font = font('textMed', w * .020); g.fillStyle = '#4b5866'; ['Time', 'Pulse', 'Breaths', 'Notes'].forEach((t, i) => g.fillText(t, X[i] + w * .008, h * (T0 - DY * .5) - h * .009));
    for (let i = 0; i <= 9; i++) { const y = h * (T0 - DY * .5 + i * DY); g.beginPath(); g.moveTo(X[0], y); g.lineTo(X[4], y); g.stroke(); } X.forEach(x => { g.beginPath(); g.moveTo(x, h * (T0 - DY * .5)); g.lineTo(x, h * (T0 + 8.5 * DY)); g.stroke(); });
    rows.forEach((r, i) => { const y = h * (T0 + i * DY) + h * .012; g.fillStyle = '#0c1f52'; r.forEach((t, k) => { g.save(); g.translate(X[k] + w * .010, y); g.rotate(-.012 + .01 * rnd(i * 7 + k)); let px = w * .042; g.font = font('serifIt', px); const m = g.measureText(t).width, space = X[k + 1] - X[k] - w * .016; if (m > space) { px *= space / m; g.font = font('serifIt', px); } g.fillText(t, 0, 0); g.lineWidth = px * press; g.strokeStyle = '#0c1f52'; g.strokeText(t, 0, 0); g.restore(); }); }); };
  const OWN = [['22:00', '84', '16', 'Asleep.'], ['23:30', '86', '16', 'Asleep. Skin warm.'], ['01:00', '92', '18', 'Awake. No pain.'], ['02:10', '104', '24', 'Restless. Says she feels strange.']], HOURS = ['21:40', '23:00', '00:30', '02:15', '03:50'];
  // six drawings: four with a warning (its row is in ROW), two without
  const SIX = [[[82, 15, 'Asleep.'], [84, 15, 'Quiet.'], [88, 17, 'Asks for water.'], [101, 23, 'Short of breath.'], [104, 24, 'Doctor called.']], [[76, 14, 'Reading.'], [78, 14, 'Asleep.'], [96, 20, 'Not herself.'], [98, 21, 'Awake.'], [99, 22, 'No change.']], [[90, 16, 'Awake.'], [88, 16, 'Asleep.'], [91, 17, 'Quiet.'], [95, 19, 'Awake.'], [112, 26, 'Breathing fast.']], [[80, 15, 'Quiet.'], [81, 15, 'Asleep.'], [85, 16, 'Asleep.'], [58, 12, 'Confused.'], [56, 11, 'Hard to wake.']],
    [[78, 14, 'Asleep.'], [77, 14, 'Asleep.'], [79, 15, 'No change.'], [78, 14, 'Asleep.'], [80, 15, 'Asleep.']], [[84, 16, 'Awake.'], [82, 15, 'Drank some tea.'], [83, 15, 'Quiet.'], [81, 15, 'Asleep.'], [82, 15, 'No change.']]].map(d => d.map((r, i) => [HOURS[i], String(r[0]), String(r[1]), r[2]]));
  let dulls = 0; const places = []; for (let i = 0; i < 64; i++) if (i !== HOME) { const [x, z, a] = spot(i), [r, c] = cell(i); places.push([x - Math.sin(a) * H / 2, .012 + rnd(i + 90) * .003, z - Math.cos(a) * H / 2, a, DULL.has(i) ? 4 + dulls++ % 2 : (c + 2 * r + 1) % 4]); }   // never two of the same next to each other
  const sheets = kit.prints(S, places, { size: [W, H], kinds: 6, px: 680, sway: 0, bend: 0, segments: 1, thin: 0, shade: () => 1 }, (g, w, h, font, k) => page(g, w, h, font, SIX[k])); sheets.apply(() => ({ lean: -PI / 2 })); kit.name('charts', sheets.mesh);
  patch(sheets.mesh.material, [['flat out float kd, gl, sh;', 'flat out float kd, gl, sh, ds;'], ['sh=aShade;', 'sh=aShade; ds=distance((m*vec4(0.,-dim.y*.5,0.,1.)).xz,vec2(-1.37,.25));'], ['flat in float kd, gl, sh;', 'flat in float kd, gl, sh, ds; ' + MARK],
    ['ink*=sh;', 'ink*=sh; float warn=step(kd,3.5), on=warn*reached(uR,ds); ink*=mark(suv,kd<.5?3.:kd<1.5?2.:kd<2.5?4.:3.,warn*clamp((uM-ds)/3.8,0.,1.));'], ['c=fogged(c,wp);', 'c+=base*ink*uWarm*on*level(ds)*(1.+.55*inkY); c=fogged(c,wp);']], { uR, uM, uWarm });

  // ================================================================ the still life
  const board = new THREE.Group(), LB = 3.474; board.add(kit.model(S, 'clipboard', { size: LB, paint: { glsl: 'vec3 m=normalize(wn); float over=step(.05,dot(wp-uC,uN)); base=mix(base,vec3(.34,.37,.42),over); metal=mix(metal,1.,over); rough=mix(rough,.36,over); if(over>.5) n=skin; float e=1.-abs(dot(m,normalize(camPos-wp))); shine+=vec3(.42,.19,.045)*smoothstep(.55,.95,e)*smoothstep(.10,.70,dot(m,normalize(vec3(-5.9,3.,-49.)-wp)))*over;', uniforms: { uC: MID, uN: NY } } })); board.quaternion.setFromRotationMatrix(M4.makeBasis(UX, NY, VZ)); board.position.copy(MID).addScaledVector(NY, -.062).addScaledVector(VZ, 1.6 - LB / 2); S.world.add(board); kit.name('clipboard', board);
  const book = put(box(-.85, .85, 0, .66, -.5, .45), kit.material(S, { kind: 'fabric', tint: '#2a3552' }), false); book.position.copy(P(.5, .06)).setY(0); book.rotation.y = .211;   // kit-made: the closed book under the far end, hidden
  const sheet = kit.print(S, { size: [W, H], px: 2200, at: MID.toArray(), grain: 5 }, (g, w, h, font) => page(g, w, h, font, OWN, .052)); sheet.mesh.quaternion.setFromRotationMatrix(M4.makeBasis(UX, VZ.clone().negate(), NY)); kit.name('page', sheet.mesh);
  patch(sheet.mesh.material, [['uniform vec3 base;', 'uniform vec3 base; ' + MARK], ['if(!gl_FrontFacing) n=-n;', 'if(!gl_FrontFacing) n=-n; float on=reached(uR,0.); ink*=mark(suv,3.,clamp(uM/3.8,0.,1.));'], ['c=fogged(c,wp);', 'c*=1.+.32*inkY; c+=base*ink*uWarm*on*.55*(1.+.35*inkY); c=fogged(c,wp);']], { uR, uM, uWarm });
  // the pen: in the file it lies across its box, with the cap over the tip; here it is turned level, without the cap
  const PA = V(-.3569, .0261, -.4798), PB = V(.347, .631, .464), pen = new THREE.Group(), penIn = kit.model(S, 'pen', { size: 1.4 / PA.distanceTo(PB), split: true, hide: /Object_13/, paint: { glsl: 'if(uBlue>.5){ base=vec3(.055,.165,.95); rough=.34; metal=0.; coat=.7; } else { base=vec3(.62,.60,.56); rough=.30; metal=1.; }', uniforms: { uBlue: 0 } } }), turned = new THREE.Quaternion().setFromUnitVectors(PB.clone().sub(PA).normalize(), V(0, 0, 1));
  penIn.quaternion.copy(turned); penIn.position.copy(PA.clone().add(PB).multiplyScalar(-.5 * 1.4 / PA.distanceTo(PB)).applyQuaternion(turned)); pen.add(penIn); pen.scale.set(1.22, 1.22, 1); pen.position.copy(TIP).add(END).multiplyScalar(.5); pen.quaternion.setFromUnitVectors(V(0, 0, 1), TIP.clone().sub(END).normalize()); S.world.add(pen); kit.name('pen', pen);
  penIn.traverse(m => { const u = m.material?.uniforms; if (u && /Object_(4|6)\b/.test(m.name)) { u.mCut.value = 0; u.uBlue.value = 1; } });
  const mug = kit.model(S, 'mug', { height: 1, at: [1.589, .012, -.196], rotY: -2.2143, lift: 1.35, rough: .62 }); kit.name('mug', mug);
  // the stethoscope: chest piece and ear tips from the library, the tube laid in one loop
  const rubber = kit.shader(S, 'void main(){ vec3 n=normalize(wn); micro=0.; coat=.75; skin=n; o=vec4(fogged(surf(vec3(.010,.012,.018),.42,0.,n,wp,0.),wp),1.); }'), steel = kit.material(S, { kind: 'metal', tint: '#c4ccd8' });
  const DOWN = .55, low = p => V(p[0], p[1], p[2] + DOWN), rope = (pts, r, mat) => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(low), false, 'centripetal'), 40 * pts.length, r, 12), mat, false);   // kit-made: the tube has to lie in the loop of the plan
  const chest = kit.model(S, 'stethoscope', { size: 3, split: true, hide: /Object_(9|11|13|14)\b/, at: [-4.7 - .333, .015, -2.3 + .756 + DOWN] }), ears = kit.model(S, 'stethoscope', { size: 3.51, split: true, hide: /Object_(7|13|14)\b/, at: [-6.47, .015, 1.455 + DOWN], rotY: -PI / 2 });
  const tube = rope([[-4.92, .085, -2.34], [-5.35, .08, -2.42], [-6.05, .08, -2.32], [-6.62, .08, -1.82], [-6.55, .08, -1.15], [-5.95, .08, -.80], [-5.42, .08, -1.12], [-5.50, .09, -1.68], [-6.10, .13, -1.80], [-6.66, .20, -1.48], [-7.02, .10, -.80], [-7.08, .08, -.10], [-6.85, .08, .48], [-6.42, .10, .72]], .06, rubber);   // kit-made: the tube has to lie in the loop of the plan
  const arms = join([[[-6.44, .10, .70], [-6.05, .11, .46], [-5.5, .13, .32], [-5.05, .16, .33], [-4.82, .17, .40]], [[-6.44, .10, .74], [-6.05, .11, .98], [-5.5, .13, 1.13], [-5.05, .16, 1.12], [-4.82, .17, 1.05]]].map(a => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a.map(low)), 60, .034, 10)).concat([new THREE.SphereGeometry(.10, 20, 14).translate(-6.43, .10, .72 + DOWN)])), spring = put(arms, steel, false); kit.name('stethoscope', chest, ears, tube, spring);   // kit-made: two spring arms

  // ================================================================ the flashlight and its light
  // second, aim on the page (u, v), front of the head, half angle of the light. From 4.2 s on it lies: head on the clipboard, barrel on the mug
  const curve = rows => { const T = rows.map(r => r[0]), Y = rows.map(r => r.slice(1).flat()), n = rows.length, M = Y.map((y, i) => y.map((_, c) => { if (!i || i === n - 1) return 0; const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], a = (y[c] - Y[i - 1][c]) / h0, b = (Y[i + 1][c] - y[c]) / h1; return a * b <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b); }));
    return t => { t = clamp(t, T[0], T[n - 1]); let i = 0; while (i < n - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], x = (t - T[i]) / h; return Y[i].map((a, c) => { const d = Y[i + 1][c] - a, p = M[i][c] * h, q = M[i + 1][c] * h; return a + x * (p + x * (3 * d - 2 * p - q + x * (p + q - 2 * d))); }); }; };
  const way = curve([[0, [.46, .24], [1.02, 1.80, 1.55], 2], [.8, [.46, .24], [1.02, 1.80, 1.55], 2], [1.5, [.14, .49], [1.02, 1.80, 1.55], 2.2], [2.4, [.40, .49], [.82, 1.62, 1.33], 2.2], [3.3, [.66, .49], [.62, 1.45, 1.10], 2.2], [4.2, [.54, .596], [-.19, .78, .22], 3.5]]);
  const LT = 2, hold = new THREE.Group(), torch = kit.model(S, 'torch', { size: LT, paint: 'float l=dot(base,vec3(.3,.6,.1)), ra=length(kP.xy/2.-vec2(-.0983,.121)), z=kP.z, dark=max(max(smoothstep(.738,.746,z),1.-smoothstep(-.812,-.802,z)),max(smoothstep(.121,.123,ra),(1.-smoothstep(.12,.20,l))*step(.0935,ra)*step(0.,z)*(1.-step(.46,z)))); base=mix(vec3(.82,.325,.014)*(.84+.28*min(l*1.8,1.)),vec3(.010,.015,.025)*(.6+6.*min(l,.1)),dark); rough=mix(.40,.78,dark); coat=.35*(1.-dark);' }), LIES = V(-1.24, -.452, .333).normalize(); torch.position.set(.0983 * LT, -.121 * LT, -.5 * LT); hold.add(torch); S.world.add(hold); kit.name('flashlight', hold);
  const glass = put(new THREE.CircleGeometry(.185, 40), light('float r=length(suv-.5)*2.; o=vec4(mix(vec3(2.3,1.25,.52),vec3(.95,.38,.095),smoothstep(.05,.95,r))*(.86+.14*cos(r*26.))*uBreath,1.);')); glass.position.z = .004; hold.add(glass);   // kit-made: the lit glass
  const cone = put(new THREE.CylinderGeometry(1, .42, 1, 48, 1, true).rotateX(PI / 2).translate(0, 0, .5), light('vec3 v=normalize(camPos-wp); float a=pow(abs(dot(normalize(wn),v)),2.4), u=clamp(suv.y,0.,1.); o=vec4(vec3(1.,.80,.50)*a*uBreath*(.020+.055*exp(-u*5.))*(.7+.6*noise(wp.xy*5.+vec2(seconds*.10,-seconds*.16)))*smoothstep(0.,.05,u)*(1.-u),0.);', {}, { ...GLOW, side: THREE.DoubleSide })); cone.userData.noReflect = cone.userData.noProbe = true;   // kit-made: thin haze in the light
  const L = kit.lamps(S, [
    { at: [8, 4, 0], to: MID.toArray(), color: '#ffcd99', power: 2.6, reach: 9.6, angle: 3.5, size: .3, range: 60 },   // 0 the flashlight, 85 cm behind its head
    { at: [-1, 1.3, .5], color: '#ffc98a', power: .035, reach: 1, size: .5, range: 5, air: 0 },                         // 1 what the lit paper sends back
    { at: [0, 26, -5], color: '#ffc98c', power: 0, reach: 26, size: 3, range: 90, air: 0 },                             // 2 comes up with the charts
    { at: [-23.9, 7, -95], color: '#ffab58', power: .55, reach: 82, size: 1, range: 260, air: 0 },                      // 3 behind the door
    { at: [-1.35, -3.9, -56], color: '#ffb85c', power: .34, reach: 3.4, size: .6, range: 17, air: 0, repeat: { x: [2, 18.7], z: [11, -28] } },   // 4 the night lights
    { at: [8, 8, -57], color: '#7f9fe0', power: .30, reach: 40, size: 3, range: 150, air: 0 },                            // 5 the blue of the corridor
    { at: [-4, 10, 7], color: '#ffd8a4', power: 1.4, reach: 14, size: 2, range: 90, air: 0 }], { air: 0 });             // 6 on the flashlight alone, and on the rim of the mug under it
  const still = L.sum(); L.sum = () => still;   // the surroundings are photographed once, not at every step of the ring
  const dust = kit.dust(S, { count: 26, area: [0, 1, 0, 1, 0, 1], tint: '#020203' }), specks = dust.geometry.attributes.position; for (let i = 0; i < 26; i++) { const s = .05 + .95 * rnd(i + 300), a = 6.283 * rnd(i + 400), r = .42 * Math.sqrt(rnd(i + 500)); specks.setXYZ(i, -.19 - .92 * s + r * Math.cos(a) * .3, .30 + .72 * rnd(i + 600), .22 + .25 * s + r * Math.sin(a)); }   // only in the beam: a speck outside it looks like dirt on the page
  specks.needsUpdate = true;
  dust.frustumCulled = false; dust.material.vertexShader = dust.material.vertexShader.replace('vec4 w=modelMatrix*vec4(p,1.)', 'p.y=.28+mod(p.y-.28+seconds*(.012+.018*seed),1.5); vec4 w=modelMatrix*vec4(p,1.)').replace('k=(.06+.14*seed)', 'k=(.08+.17*seed)*smoothstep(.28,.40,p.y)*(1.-smoothstep(1.6,1.78,p.y))');

  // ================================================================ the question, written by hand: ink that multiplies the paper, opened letter by letter
  const ASK = String(spec.beats[2]?.caption || '').split(/\s+/), half = Math.ceil(ASK.length / 2), INKW = .84 * W, INKH = DY * H * 1.22, pens = [ASK.slice(0, half).join(' '), ASK.slice(half).join(' ')].map((text, i) => {
    const N = 260, go = { T: [0, 1], X: [0, 1] }, map = kit.canvas(2400, Math.round(2400 * INKH / INKW), (g, w, h, font) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); let px = h * .7; g.font = font('serifIt', px); const m = g.measureText('hg'), tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; px *= h * (.22 / INKH) / tall; g.font = font('serifIt', px);
      const x0 = w * .01 / .84, wide = w * .80 / .84, sx = wide / g.measureText(text).width, k = px / (h * .7), base = h * .5 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k * .5; g.save(); g.translate(x0, base); g.scale(sx, 1); g.fillStyle = '#122466'; g.fillText(text, 0, 0); g.lineWidth = px * .012; g.strokeStyle = '#122466'; g.strokeText(text, 0, 0); g.restore();
      // the way of the hand: a letter takes as long as it is wide, a little uneven, and before every word it waits .08 s
      const at = n => (x0 + g.measureText(text.slice(0, n)).width * sx) / w, words = text.split(' ').length - 1, T = [0], X = [at(0) - .004]; let sum = 0; const len = [...text].map((c, n) => c === ' ' ? 0 : (at(n + 1) - at(n) + .008) * (.62 + .76 * rnd(n + 40 * i + 700))), all = len.reduce((a, b) => a + b, 0); [...text].forEach((c, n) => { if (c === ' ') { T.push(T.at(-1) + .08 / 1.2); X.push(X.at(-1)); T.push(T.at(-1) + 1e-4); X.push(at(n + 1) - .003); } else { sum = len[n] / all * (1 - words * (.08 / 1.2 + 1e-4)); T.push(T.at(-1) + sum); X.push(at(n + 1) + (n === text.length - 1 ? .02 : -.002)); } }); go.T = T; go.X = X; });
    map.t.anisotropy = 8; const m = put(new THREE.PlaneGeometry(INKW, INKH, N, 1), kit.shader(S, 'uniform sampler2D ink; void main(){ o=vec4(texture(ink,suv).rgb,1.); }', { ink: { value: map.t } }, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
    m.quaternion.copy(sheet.mesh.quaternion); m.position.copy(P(.49, T0 + (4 + i) * DY, .004)); m.userData.noReflect = m.userData.noProbe = true; return { mesh: m, set(t) { let x = 0; if (t > 0) { const { T, X } = go; let k = 0; while (k < T.length - 2 && t > T[k + 1]) k++; x = lerp(X[k], X[k + 1], clamp((t - T[k]) / Math.max(1e-6, T[k + 1] - T[k]))); if (t >= 1) x = 1; } m.visible = x > 0; m.geometry.setDrawRange(0, 6 * Math.round(N * clamp(x))); } }; });
  kit.name('question', ...pens.map(p => p.mesh));

  // ================================================================ the lens
  const still0 = [[.05, 1.85, 3.75], [-.92, .93, -.8]], high = [[0, 30.5, 14.5], [0, 0, -12]], rest = [[-.34, 1.27, 2.72], [-.93, .7, .55]], a1 = { aperture: .7 }, a0 = { aperture: 0 };
  const cam = kit.track(S, spec.beats, [
    [[0, [.35, 2.1, 6.1], [-1.3, .82, .05], 36, a1], [.6, [.35, 2.1, 6.1], [-1.3, .82, .05], 36, a1], [2.6, [.2, 1.98, 4.93], [-1.11, .88, -.38], 36, a1], [4.6, ...still0, 36, a1], [SEC[0], ...still0, 36, a1]],
    [[0, ...still0, 36, a1], [.4, ...still0, 36, a1], [1.3, [.24, 2.36, 4.36], [-.9, .9, -1.14], 36.4, { aperture: .4 }], [2, [.63, 4.43, 6.2], [-.89, .6, -2.72], 37.2, a0], [2.8, [.99, 10.4, 9.5], [-.65, .3, -5.2], 38.4, a0], [3.6, [.76, 20.9, 12.7], [-.3, 0, -8.9], 39.4, a0], [4.8, ...high, 40, a0], [SEC[1], ...high, 40, a0]],
    [[0, ...high, 40, a0], [.2, ...high, 40, a0], [1, [.32, 22.6, 12.6], [-.24, 0, -9.1], 39.6, a0], [1.4, [.67, 13.4, 9.8], [-.52, .2, -5.5], 39, a0], [1.8, [.55, 6.6, 6.8], [-.74, .4, -2.5], 38.2, a0], [2.2, [.17, 3.2, 4.6], [-.86, .6, -.7], 37.3, { aperture: .15 }], [2.6, [-.14, 1.82, 3.4], [-.92, .65, .1], 36.6, { aperture: .6 }], [3.4, ...rest, 36, { aperture: 1 }], [SEC[2], ...rest, 36, { aperture: 1 }]]]);
  const near = new THREE.Box3().setFromObject(board), field = new THREE.Box3(V(-19.6, 0, -11.5), V(19.6, .2, 1.5)), lines = new THREE.Box3().setFromPoints([P(.07, .44), P(.93, .44), P(.07, .80), P(.93, .80)]); let sharp = near; kit.hero(S, () => sharp);   // what has to be sharp

  // ================================================================ words
  const say = (text, font, size, x, y, more = {}) => { const { ink = '#f6f0e2', leading = 1.12, style = 'rise', maxWidth = 1200 } = more, t = ctx.text(text, { font, size, color: ink, maxWidth, x, y, leading }); S.overlay.add(t); return { t, text, size, x, y, style, bottom: y + (t.height ?? size) }; }, split = t => String(t || '').split('\n');
  const [B1, B2] = spec.beats, WORDS = [[], [], []];
  { let y = 104; split(B1.caption).forEach((line, i) => { const w = say(line, 'display', 76, 110, y); WORDS[0].push([w, .4 + .16 * i, .6]); y = w.bottom; }); WORDS[0].push([say(B1.source, 'text', 28, 114, y + 22, { style: 'fade' }), .9, .4]); }
  { const f = say(String(B2.figure), 'display', 210, 110, 78, { leading: .95 }); let y = f.bottom + 22; WORDS[1].push([f, 4.05, .6]); split(B2.caption).forEach((line, i) => { const w = say(line, 'textMed', 40, 114, y, { leading: 1.2, style: 'fade' }); WORDS[1].push([w, 4.25 + .08 * i, .5]); y = w.bottom; }); WORDS[1].push([say(B2.source, 'text', 28, 114, y + 14, { style: 'fade' }), 4.45, .45]); }
  const BOX = WORDS.map(l => l.length ? [86, Math.min(...l.map(([w]) => w.y)) - 24, Math.max(...l.map(([w]) => w.x + (w.t.width ?? 700))) + 30, Math.max(...l.map(([w]) => w.bottom)) + 16] : null);
  const words = (b, t) => { let vis = 0; WORDS.forEach((l, i) => l.forEach(([w, from, dur], k) => { w.t.alpha = 1; if (i === b) { const u = sm(from, from + dur, t); w.t.show(u, { style: w.style }); if (!k) vis = u; } else if (i === b - 1 && t < .42) w.t.show(1, { style: w.style, q: clamp((t - .02 * k) / .36) }); else w.t.show(0, { style: w.style }); }));
    const A = BOX[b - 1], B = BOX[b], u = b === 0 ? sm(.2, .9, t) : b === 1 ? sm(2.6, 4.2, t) : 0, out = b ? 1 - sm(0, .9, t) : 0, box = out > .001 ? A : B; S.scrim = .42; S.captionInk = 1; S.captionBox = box; S.captionVis = !box ? 0 : out > .001 ? out : u; S.shade = box && { box, ink: 1, vis: S.captionVis };
    globalThis.__cinemaCaption = vis > .5 ? { box: BOX[b], ink: 1, lines: WORDS[b].map(([w]) => ({ text: String(w.text), size: w.size, rows: 1, box: [w.x, w.y + w.size * .09, w.x + (w.t.width ?? 700), w.bottom - w.size * .11], ink: 1 })) } : null; };

  // ================================================================ one moment of the scene
  const cues = kit.cues(), F = V(), A = V(), D = V(), X = V(), Y = V(), Q = V(), UP = V(0, 1, 0);
  const pose = s => {
    const b = Math.min(s.beat, 2), now = i => clamp(s.p[i] ?? 0) * SEC[i], t1 = b === 0 ? now(0) : SEC[0], t2 = b === 0 ? 0 : b === 1 ? now(1) : SEC[1], t3 = b === 2 ? now(2) : 0, T = s.t || 0;
    sharp = b === 2 && t3 > 1 ? lines : b === 0 || (b === 1 && t2 < 2) ? near : field; cam.pose({ ...s, t: 0 });   // the lens does not breathe: it stands while people read and think
    // the flashlight and its light
    const [u, v, x, y, z, half] = way(t1), lies = sm(3.3, 4.2, t1), breath = 1 + .02 * sm(6.2, 7, t3) * Math.sin(T * 2 * PI / 5); A.copy(P(u, v)); F.set(x, y, z); D.subVectors(A, F).normalize(); uTF.value.copy(F); uTD.value.copy(D);
    L.set(0, { at: F.clone().addScaledVector(D, -8.5).toArray(), to: A.toArray(), angle: half, power: 2.6 * breath }); Q.copy(A).addScaledVector(NY, .75); L.set(1, { at: Q.toArray() });
    cone.position.copy(F); cone.quaternion.setFromUnitVectors(V(0, 0, 1), D); const reach = F.distanceTo(A) * 1.12, wide = (8.5 + reach) * Math.tan(half * PI / 180) * .86; cone.scale.set(wide, wide, reach); cone.material.uniforms.uBreath.value = glass.material.uniforms.uBreath.value = breath;
    D.lerp(LIES, lies).normalize(); X.crossVectors(UP, D).normalize(); Y.crossVectors(D, X); hold.quaternion.setFromRotationMatrix(M4.makeBasis(X, Y, D)); hold.position.copy(F); hold.position.y -= .045 * lies;
    // the ring of light over the desk: out from 3 s of beat 2 on, back in beat 3
    const out = 9.5 * Math.max(0, t2 - 3); uM.value = b === 0 ? 0 : b === 1 ? out : 99; uR.value = b === 0 ? 0 : b === 1 ? out : 27 * (1 - clamp((t3 - .3) / 1.9)); L.set(2, { power: .014 * sm(0, 24, uR.value) });
    pens.forEach((p, i) => p.set(b === 2 ? (t3 - [3.6, 5][i]) / 1.2 : 0)); words(b, now(b));
    cues.update(s, [[b === 0 && t1 > 3.6, 'paper', { gain: .35 }], [b === 0 && t1 > 4.2, 'tap', { gain: .4 }], [b === 1 && t2 > .5, 'whoosh', { gain: .22, pitch: .7 }], ...[3, 3.6, 4.2, 4.8, 5.4].map((at, i) => [b === 1 && t2 > at, 'tick', { gain: .34 - .05 * i, pitch: 1 + .07 * i }]),
      [b === 2 && t3 > .3, 'whoosh', { gain: .22, pitch: .55 }], [b === 2 && t3 > 3.6, 'write', { gain: .5 }], [b === 2 && t3 > 5, 'write', { gain: .46, pitch: .92 }]]);
    kit.tick(S, s, 0);
  };
  return { enter() { cues.reset(); }, update(s) { pose(s); }, render(target, s) { kit.finish(S, target, s); } };
}
