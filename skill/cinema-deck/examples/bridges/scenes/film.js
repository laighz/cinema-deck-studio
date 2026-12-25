// Five hours of drone film, one picture for every second: 375 strips of 48 pictures hang in a dark hall like film that dries, 18,000 pictures in all.
// Beat 1: the first strip, an arm's length away, is pulled down picture by picture. Beat 2: the camera steps back into the aisle and the light goes
// through rank after rank, down to a lamp at the far end; somebody stands there and looks at it all. Beat 3: the light goes out behind every picture but
// one, eleven metres further on; the camera flies there and a magnifier shows what is on it. Person and rails are there from the first second, in the dark.
// All pictures are drawn. From the facts: the length of the film (hours x 3,600 pictures) and that only one second shows the crack. 1 unit = 1 cm.
(ctx, spec) => {
  const { kit, THREE } = ctx, { clamp, smooth } = kit, o = spec.options || {}, S = kit.stage({ fov: 34, near: 2, far: 9000, fog: 0, window: false, key: [176, 5], palette: { base: 'studio', key: '#ffe9cc', keyI: 1.1, fill: '#7f94b4', fillI: .16, ink: '#17191c', muted: '#454a50', post: { exposure: 1, contrast: 1.06, vignette: .24, bloom: .55 } } });
  const PER = 48, STRIPS = Math.round((o.frames || 18000) / PER), W = 13, PY = 7.2, TOP = 382, GX = 34, GZ = 85, LEFT = 15, FAR = 3000, HERO = 60, RUN = 4;
  kit.dof(S, { aperture: 1 });
  // where the strips hang: to the right of the aisle from the first rank on, to the left only further back, so the words have a dark wall
  const h1 = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, hang = []; let hit = -1;
  for (let r = 0; hang.length < STRIPS; r++) for (let c = -26; c < 12 && hang.length < STRIPS; c++) { if (c < 0 && r < LEFT) continue; const n = hang.length, first = n === 0, mark = r === LEFT && c === -4, still = first || mark; if (mark) hit = n;
    hang.push({ rail: -r * GZ, x: (c < 0 ? -HERO + (c + 1) * GX : HERO + c * GX) + (still ? 0 : (h1(n) - .5) * 12) + (c === 0 && (r === 12 || r === 13) ? 20 : 0), z: -r * GZ + (still ? 0 : (h1(n + .3) - .5) * 30), turn: still ? 0 : (h1(n + .6) - .5) * .9, twist: still ? .05 : (h1(n + .8) - .5) * .9, drop: still ? 0 : (h1(n + .9) - .5) * 14 }); }
  const ROW = 31, AT = [hang[hit].x, TOP - (ROW + .5) * PY, hang[hit].z];
  const PICTURES = `
    float hh(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
    float band(vec2 p,float a,float off,float w,float fw){ float d=abs(dot(p,vec2(-sin(a),cos(a)))-off)-w; return smoothstep(fw,-fw,d)*sat(w*1.4/fw+.1); }
    vec3 st0(float ch){ float a=hh(ch*9.1+3.); return a<.5?vec3(.50,.56,.62):a<.8?vec3(.60,.62,.58):vec3(.44,.54,.58); }
    // one second of the flight: steel against sky and brown water. Seconds of the same shot look alike and move on a little
    vec3 shot(vec2 uv,float f,float fw){ float clip=floor(f/31.), k=fract(f/31.); float a=hh(clip*1.7+.3),b=hh(clip*3.1+2.),c=hh(clip*5.3+4.); vec2 p=(uv-.5)*vec2(1.5,1.); fw=fw/2.4+.003; p+=vec2((k-.5)*(b-.5)*2.6,(k-.5)*(c-.5)*1.7);
      float ch=floor(clip/11.), h=hh(ch*2.3+.7); float hz=mix(-.75,.55,hh(ch*4.1+5.))+(c-.5)*.35+.10*sin(k*3.); vec3 top=h<.42?vec3(.30,.52,.80):h<.62?vec3(.62,.70,.76):h<.82?vec3(.20,.42,.60):vec3(.94,.56,.36), low=h<.42?vec3(.74,.86,.95):h<.62?vec3(.86,.88,.88):h<.82?vec3(.60,.76,.84):vec3(1.,.80,.56); vec3 sky=mix(low,top,sat((p.y-hz)*1.1+.1)); vec3 wat=mix(h<.42?vec3(.52,.42,.33):h<.62?vec3(.42,.40,.34):h<.82?vec3(.42,.40,.27):vec3(.62,.38,.26),vec3(.30,.38,.24),step(.80,hh(ch*7.7)))*(.86+.28*noise(vec3(p*vec2(9.,34.),clip))); vec3 col=mix(wat,sky,smoothstep(-fw-.01,fw+.01,p.y-hz)); vec3 rail=st0(ch);
      vec3 st=rail*mix(.8,1.1,c); float a1=mix(-.5,.5,a), a2=a1+mix(.9,1.9,b), of=mix(-.22,.22,b);
      float cab=0.; for(int i=0;i<3;i++) cab=max(cab,band(p,1.57+(a-.5)*.25,-.52+float(i)*.42+(b-.5)*.2,.010+.006*c,fw)); col=mix(col,st*.55,cab*.9);
      float m2=band(p,a2,(c-.5)*.5,.055+.04*a,fw); col=mix(col,st*.62,m2); col=mix(col,st*.95,band(p,a2,(c-.5)*.5+.028,.012,fw)*m2);
      float w1=.10+.07*b, m1=band(p,a1,of,w1,fw); vec2 e=vec2(dot(p,vec2(cos(a1),sin(a1))),dot(p,vec2(-sin(a1),cos(a1)))-of); vec3 s1=st*(.80+.30*smoothstep(-w1,w1,e.y))*(.90+.2*noise(vec3(e*vec2(6.,14.),clip+7.))); vec2 we=e+.055*(vec2(noise(vec3(e*11.,clip)),noise(vec3(e*11.,clip+8.)))-.5); float ru=.46*noise(vec3(we*vec2(4.5,7.),clip+3.))+.26*noise(vec3(we*vec2(13.,16.),clip+5.)); if(fw<.012) ru+=.17*noise(vec3(we*41.,clip+1.))+.11*noise(vec3(we*103.,clip+2.)); else ru+=.14; float rk=smoothstep(.535,.585,ru); s1=mix(s1,mix(vec3(.50,.30,.17),vec3(.25,.12,.065),smoothstep(.56,.68,ru))*(fw<.012?.72+.56*noise(vec3(we*150.,clip+6.)):1.),.80*rk); float fl=smoothstep(fw,-fw,abs(abs(e.y)-w1+.014)-.008); s1*=1.-.45*fl; vec2 rv=vec2(fract(e.x*13.)-.5,(abs(e.y)-w1+.045)*13.); s1*=1.-.35*smoothstep(.22+fw*13.,.12,length(rv)); col=mix(col,s1,m1); return col; }
    // the second that counts: a tie beam, broken from the top edge almost to the bottom, with rust that has had years
    vec3 broken(vec2 uv,float fw){ vec2 p=(uv-.5)*vec2(1.5,1.); fw=fw/2.4+.0015; float tilt=p.x*.10; float y=p.y-tilt; vec3 col=mix(vec3(.47,.41,.32),vec3(.38,.37,.33),uv.y)*(.90+.2*noise(vec3(p*vec2(7.,30.),1.)))*(.93+.14*noise(vec3(p*vec2(31.,120.),2.))); for(int i=0;i<2;i++) col=mix(col,vec3(.24,.26,.28),band(p,1.50,-.52+float(i)*1.03,.018,fw)); 
      float w=.255, m=smoothstep(fw,-fw,abs(y+.02)-w); float g=(y+.02)/w; vec3 st=vec3(.56,.585,.60)*(.80+.22*sat(g*.5+.5)); st*=.88+.24*noise(vec3(p*vec2(5.,16.),4.)); st*=.94+.12*noise(vec3(p*vec2(60.,90.),9.)); st=mix(st,vec3(.75,.77,.78),smoothstep(fw,-fw,abs(g-.93)*w-.012)); st*=1.-.5*smoothstep(fw,-fw,abs(abs(g)-.84)*w-.004); vec2 rv=vec2(fract(p.x*15.)-.5,(abs(g)-.70)*w*15.); st*=1.-.4*smoothstep(.24+fw*15.,.14,length(rv)); st=mix(st,st*1.35,smoothstep(.12,.05,length(rv-vec2(-.06,.06))));
      float path=.115+.030*(noise(vec3(y*9.,3.,1.))-.5)*2.+.016*(noise(vec3(y*31.,5.,1.))-.5)*2.+.05*(g+1.)*.5; float top=sat((g+.78)/1.78); float open=.0015+.026*pow(top,1.4); float d=abs(p.x-path)-open; float in_=step(-.80,g); float rust=smoothstep(.17,.0,abs(p.x-path)-.012)*(.45+.55*noise(vec3(p*vec2(16.,9.),6.)))+.5*smoothstep(.10,0.,abs(p.x-path-.02))*smoothstep(.2,-.9,g); st=mix(st,mix(vec3(.33,.135,.055),vec3(.55,.28,.12),noise(vec3(p*38.,3.))),sat(rust)*.88); st=mix(st,vec3(.010),smoothstep(fw,-fw,d)*in_); st=mix(st,vec3(.80,.62,.48),smoothstep(fw*1.5,0.,abs(d+.0)-.003)*in_*.5*step(p.x,path)); return mix(col,st,m); }
    const float PY=${PY.toFixed(1)}, NY=${PER.toFixed(1)};
    uniform float uGlow; uniform vec3 uEye;
    // the air of the hall: a lamp at the end of the aisle and the mist it lights, dark towards the ceiling
    vec3 mist(vec3 d){ vec3 l=normalize(vec3(-10.,175.,-${FAR.toFixed(1)})-uEye); float a=max(0.,1.-dot(d,l)); float up=max(0.,d.y-l.y); return uGlow*(vec3(1.,.93,.80)*(5.*exp(-a*9000.)+.75*exp(-a*420.))+vec3(.40,.47,.58)*.36*exp(-a*30.)+vec3(.20,.25,.34)*.16*exp(-a*7.))*exp(-up*5.)+vec3(.0022,.0026,.0034); }
    // light that comes through a strip. q: cm from its middle and down from its first picture; w: 1 where a hole of the edge is
    vec4 film(vec2 q,float f0,float fw,float mark){ float row=floor(q.y/PY), live=step(0.,q.y)*step(q.y,NY*PY); vec2 im=vec2(q.x,q.y-(row+.5)*PY); float f=f0+row, wash=smoothstep(1.6,4.5,fw);
      float pic=smoothstep(fw,-fw,max(abs(im.x)-4.9,abs(im.y)-3.3))*live; vec2 uv=vec2(im.x/9.8+.5,.5-im.y/6.6); pic=mix(pic,.80*live,wash); uv=mix(uv,vec2(.5,.60+.2*sin(floor(row/5.)*2.1+f0)),wash);
      vec3 c=mix(vec3(.020,.016,.015),pow(row==mark?broken(uv,fw*.36):shot(uv,f,fw*.36),vec3(1.9)),pic); vec2 e=vec2(abs(q.x)-5.72,mod(q.y,PY*.25)-PY*.125); float hole=smoothstep(fw,-fw,max(abs(e.x)-.36,abs(e.y)-.50))*sat(1.1/fw);
      // the corners and the red dot of a camera that records: this film comes from a machine that looks
      vec2 k=abs(im); float br=max(smoothstep(fw,-fw,abs(k.x-4.35)-.035)*step(2.0,k.y)*step(k.y,2.835),smoothstep(fw,-fw,abs(k.y-2.80)-.035)*step(3.45,k.x)*step(k.x,4.385)); float near=live*(1.-smoothstep(.04,.13,fw)); c=mix(c,vec3(.93),br*.85*near); c=mix(c,vec3(.85,.035,.02),smoothstep(fw,-fw,length(im-vec2(-3.72,-2.18))-.15)*near); return vec4(c,hole); }`;
  const lamp = { uGlow: { value: 0 }, uEye: { value: new THREE.Vector3() }, uDim: { value: 1 }, uOn: { value: -1 }, uRun: { value: 0 }, uSpot: { value: new THREE.Vector3(...AT) }, uNear: { value: 0 } };
  const strips = mirror => kit.shader(S, PICTURES + `
    uniform float uDim,uOn,uRun,uNear; uniform vec3 uSpot;
    void main(){ float id=floor(suv.x); vec2 q=vec2(((fract(suv.x)-.05)/.9-.5)*${W.toFixed(1)},suv.y); vec3 v=uEye-wp; float d=length(v); v/=d; vec3 n=normalize(wn); float nv=abs(dot(n,v)); vec2 dx=dFdx(q),dy=dFdy(q); float fw=max(length(dx),length(dy))*.6; bool one=id==HIT_;
      if(id==0.) q.y+=uRun*PY; float mark=one?${ROW.toFixed(1)}:-9.;
      // the light behind the ranks: it flickers twice and stays. Behind the first strip it was on from the start
      float s0=uOn-(floor(-wp.z/${GZ.toFixed(1)}+.5)+.7*hh(id+4.)), on=id==0.?1.:s0<=0.?0.:s0<.26?.55:s0<.50?.06:s0<.72?.8:s0<.95?.25:1.; on=max(on,.065);
      ${mirror ? 'if(suv.y<0.||suv.y>NY*PY) discard; float hy=-wp.y; fw+=8.; q.y=NY*PY-(NY*PY-q.y)*.35;' : ''}
      vec4 t=film(q,id*NY+5797.,fw,mark); vec3 lit=vec3(1.,.965,.90)*(1.22+.30*sin(suv.y*.011+hh(id)*6.)), c=t.rgb*lit; float g=dot(c,vec3(.3,.59,.11)), afar=smoothstep(60.,320.,d); c=max(vec3(0.),mix(vec3(g),c,mix(.94,1.22,afar)))*mix(1.25,1.5,afar)*(.45+.55*nv);
      vec3 back=mist(-v); float power=on; bool mine=one&&abs(suv.y-${((ROW + .5) * PY).toFixed(2)})<3.32&&abs(q.x)<4.92; float spill=exp(-max(length(wp-uSpot)-7.,0.)*mix(.035,.055,uNear));
      power*=mine?1.+mix(7.,.25,uNear)*(1.-uDim):uDim+(1.-uDim)*(.014+mix(.9,.20,uNear)*spill); c=c*power+back*t.w*.9; c+=vec3(.5,.6,.75)*.05*pow(1.-nv,3.)*(uGlow+.12);
      float air=1.-exp(-pow(d/1700.,1.6)); c=c*mix(1.,exp(-d/2600.),1.-float(mine))+back*air*.8;
      ${mirror ? 'float e=1.-pow(abs(fract(suv.x)*2.-1.),3.); c*=.34*smoothstep(12.,60.,hy)*exp(-hy/130.)*(.35+.65*pow(1.-abs(v.y),3.))*(.55+.45*noise(vec3(wp.x*.06,hy*.35,wp.z*.06))); c=mix(back*vec3(.30,.33,.38),c,e*.85);' : ''}
      o=vec4(c,1.); }`.replace('HIT_', hit.toFixed(1)), { ...lamp }, { side: THREE.DoubleSide });
  { const N = 18, pos = [], uv = [], idx = []; hang.forEach((h, i) => { const y0 = -10, y1 = PER * PY + 4; for (let k = 0; k <= N; k++) { const q = y0 + (y1 - y0) * k / N, s = (q - 170) / 190, free = Math.min(1, (q - y0) / 70), a = (h.turn + h.twist * s * s * s) * free, sway = 3 * h.twist * Math.sin(q * .017 + i), end = Math.max(0, q - PER * PY + 30) / 44, b = pos.length / 3;
        for (const e of [-.5, .5]) { pos.push(h.x + e * W * Math.cos(a) + sway * .5, TOP - h.drop * free - q, h.rail + (h.z - h.rail) * free + e * W * Math.sin(a) + sway * free + (i ? end * end * 9 * Math.sign(h.twist || 1) : 0)); uv.push(i + (e < 0 ? .05 : .95), q); }
        if (k) idx.push(b - 2, b, b - 1, b - 1, b, b + 1); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    for (const m of [false, true]) { const mesh = new THREE.Mesh(geo, strips(m)); mesh.frustumCulled = false; mesh.userData.noCast = true; if (m) mesh.scale.y = -1; S.world.add(mesh); } }
  // the hall behind them, and the polished floor that mirrors its light
  const hall = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 24), kit.shader(S, PICTURES + `   // kit-made: the air of the hall
    void main(){ vec3 d=normalize(wp-uEye); vec3 c; if(d.y>=0.) c=mist(d); else { vec2 p=uEye.xz+d.xz*(uEye.y/-d.y); float n=noise(vec3(p*.03,1.)), m=noise(vec3(p*vec2(.35,.09),3.)); vec3 r=normalize(vec3(d.x+(m-.5)*.02,-d.y*(.75+.5*n),d.z)); vec2 g=abs(fract(p/90.)-.5)*90.; float joint=smoothstep(1.2,.2,45.-max(g.x,g.y))*exp(-length(p-uEye.xz)*.0016); c=mist(r)*(.16+.55*pow(1.+d.y,6.))*(.75+.5*n)*(1.-.6*joint)+vec3(.0016,.0019,.0025)*(.6+.8*n); c=mix(c,mist(vec3(d.x,abs(d.y),d.z)),smoothstep(-.05,0.,d.y)); } o=vec4(c,1.); }`, { ...lamp }, { side: THREE.BackSide, depthWrite: false }));
  hall.renderOrder = -9; hall.frustumCulled = false; hall.userData.noCast = true; S.world.add(hall);
  // somebody who is supposed to look through all this, seen against the lamp
  // A dark closed shape: the light of the lamp runs along hair, shoulders and arms as a soft rim at least two pixels wide, and gets dull towards the feet
  const FIGURE = kit.shader(S, PICTURES + `   // kit-made: light along an edge
    void main(){ vec3 v=uEye-wp; float d=length(v); v/=d; vec3 n=normalize(wn); float f=1.-abs(dot(n,v)), soft=max(.42,2.5*fwidth(f)), up=smoothstep(55.,150.,abs(wp.y)); vec3 l=normalize(vec3(-10.,175.,-${FAR.toFixed(1)})-wp);
      vec3 c=vec3(.0030,.0034,.0042)+sqrt(uGlow)*vec3(1.,.93,.80)*smoothstep(1.-soft,1.,f)*smoothstep(-.35,.6,dot(n,l))*mix(.006,.20,up)*(wp.y<0.?.12:1.); c+=mist(-v)*(1.-exp(-pow(d/1700.,1.6)))*.10; o=vec4(c,1.); }`, { ...lamp }, { side: THREE.DoubleSide });
  const man = kit.model(S, 'man', { height: 178, at: [-14, 0, -800], rotY: Math.PI - .3 }); man.traverse(m => { if (m.isMesh) { m.material = FIGURE; m.userData.noCast = true; } }); S.world.add(man);
  const twin = man.clone(); twin.scale.y *= -1; S.world.add(twin);   // the mirror image in the floor
  // what the film hangs on: one bar over every rank, on each side its own, wires up to a ceiling nobody sees, a clip on every strip
  { const bars = [], rank = z => hang.filter(h => h.rail === z); for (const z of new Set(hang.map(h => h.rail))) for (const side of [-1, 1]) { const row = rank(z).filter(h => h.x * side > 0).map(h => h.x); if (!row.length) continue; const a = Math.min(...row) - 10, b = Math.max(...row) + 10; bars.push([(a + b) / 2, 392, z, b - a, 2, 2]); for (let x = a + 30; x < b; x += 200) bars.push([x, 646, z, .8, 506, .8]); }
    for (const h of hang) bars.push([h.x, 389.5, h.rail, 3, 7, 2.4]);
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), kit.shader(S, PICTURES + `   // kit-made: plain bars
    void main(){ vec3 v=uEye-wp; float d=length(v); v/=d; float lit=.5+.5*normalize(wn).y; vec3 c=vec3(.0045,.0055,.0075)*(1.+lit)*(.4+.6*uGlow); o=vec4(mix(c,mist(-v),1.-exp(-pow(d/1500.,1.5))),1.); }`, { ...lamp }), bars.length), M = new THREE.Matrix4();
    bars.forEach(([x, y, z, w, h, t], i) => mesh.setMatrixAt(i, M.makeScale(w, h, t).setPosition(x, y, z))); mesh.frustumCulled = false; mesh.userData.noCast = true; S.world.add(mesh); }
  // the magnifier: a disc that draws the same strip larger, inside a scanned ring with a handle
  const BIG = 2.75, R = 5.2 * BIG, glass = new THREE.Group(), turn = new THREE.Group(), body = kit.model(S, 'magnifier', { size: 22, at: [0, 0, 0] }); S.world.add(glass); glass.add(turn); turn.add(body); glass.rotation.x = Math.PI / 2; glass.scale.setScalar(BIG); body.rotation.x = -Math.PI / 2; body.position.set(0, 0, 16.65); body.traverse(m => { if (m.isMesh && (m.material?.transparent || /lens/.test(m.name + m.material?.name))) m.visible = false; });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(R, 72), kit.shader(S, PICTURES + `
    uniform vec2 uAt; uniform float uZoom; void main(){ vec2 e=(suv-.5)*2.; float r=length(e); vec2 q=uAt+vec2(e.x,-e.y)*${R.toFixed(2)}/uZoom*(1.+.10*r*r); vec2 dx=dFdx(q),dy=dFdy(q); float fw=max(length(dx),length(dy))*.6; vec4 t=film(q,${hit.toFixed(1)}*NY+5797.,fw,${ROW.toFixed(1)}); vec3 lamp=vec3(1.,.975,.93)*1.12, c=mix(t.rgb*lamp*1.18,lamp,t.w); c=mix(c,vec3(.010,.012,.016),smoothstep(fw,-fw,6.5-abs(q.x)));
      c*=1.-.55*smoothstep(.80,1.,r); c+=vec3(1.,.98,.94)*.16*smoothstep(.10,0.,abs(length(e-vec2(.10,-.14))-.92))*smoothstep(0.,-.8,e.x-e.y*.6)*smoothstep(1.,.9,r); o=vec4(c,1.); }`, { ...lamp, uAt: { value: new THREE.Vector2() }, uZoom: { value: 2 } })); lens.userData.noCast = true; S.world.add(lens);
  const V3 = (...a) => new THREE.Vector3(...a), box = (a, b) => new THREE.Box3(V3(...a), V3(...b)), first = box([HERO - 7, 180, -1], [HERO + 7, 226, 1]), all = box([HERO - 20, 60, -700], [HERO + 420, 300, 0]), one = box([AT[0] - 13, AT[1] - 13, AT[2] - 1], [AT[0] + 13, AT[1] + 13, AT[2] + 1]); let beat = 0; kit.hero(S, () => [first, all, one][beat]);
  // the pose in the aisle and the pose before one picture; between them the flight keeps the lit picture in the frame
  const P0 = [-16, 150, 172], L0 = [-26, 246, -720], A3 = V3(...AT), rel = (p, l) => { const a = V3(...p).sub(A3), b = V3(...l).sub(A3), d = a.length(); return { d, a: a.divideScalar(d), b: b.divideScalar(d) }; };
  const P1 = [AT[0] - 6.7 * BIG, AT[1] - 5 * BIG, AT[2] + 28.5 * BIG], L1 = [AT[0] - 6.7 * BIG, AT[1] - .2 * BIG, AT[2]], ahead = (() => { const p = V3(...P0), l = V3(...L0).sub(p).normalize(); return l.multiplyScalar(p.distanceTo(A3)).add(p).toArray(); })(), from = rel(P0, ahead), to = rel(P1, L1), v = V3();
  const rig = kit.shots(S, [
    { pos: [46, 201, 25], look: [51.4, 204, 0], fov: 34, aperture: .30 }, { pos: [46.6, 201, 24], look: [51.8, 204, 0], fov: 34, aperture: .30 },
    { pos: P0, look: L0, fov: 40, ease: 'glide', hold: .30, aperture: .02, focus: 300 },
    { pos: P1, look: L1, fov: 32, log: true, ease: 'glide', start: .20, hold: .12, aperture: .10 }]);
  // the cut into this scene: the last picture of the scene before shrinks onto one picture of the film
  const SLOT = 24, slot = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 6.6), kit.shader(S, 'void main(){ o=vec4(0.,0.,0.,1.); }')); slot.position.set(HERO, TOP - (SLOT + .5) * PY, .3); slot.visible = false; S.world.add(slot);
  const caps = kit.captions(S, spec.beats, { maxWidth: 960 }), cue = kit.cues(), KEY = S.shared.keyC.value.clone(), FILL = S.shared.fillC.value.clone(), RANKS = Math.ceil(-hang.at(-1).z / GZ);
  return { enter() { cue.reset(); },
    update(state) { const p0 = state.p[0] ?? 0, p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0; beat = state.beat; rig.pose(state);
      if (p2 > 0) { // the flight holds on to the lit picture: everything is measured from it, in units of the distance that is left
        const k = kit.EASE.glide(clamp((p2 - .20) / .62)), d = Math.exp(Math.log(from.d) + (Math.log(to.d) - Math.log(from.d)) * k), c = S.camera;
        c.position.copy(from.a).lerp(to.a, k).multiplyScalar(d).add(A3); c.fov = 40 - 8 * k; c.updateProjectionMatrix(); c.lookAt(v.copy(from.b).lerp(to.b, k).multiplyScalar(d).add(A3)); c.updateMatrixWorld(); }
      // the film is pulled down, six pictures, each one stops for a moment
      { const k = clamp((p0 - .42) / .46) * RUN, n = Math.min(RUN, Math.floor(k)); lamp.uRun.value = -(n + smooth(clamp((k - n) / .45)) * (n < RUN ? 1 : 0)); }
      lamp.uEye.value.copy(S.camera.position); lamp.uNear.value = smooth(clamp((kit.EASE.glide(clamp((p2 - .20) / .62)) - .35) / .40)); lamp.uDim.value = 1 - .955 * smooth(clamp((p2 - .02) / .10)) - .025 * lamp.uNear.value; lamp.uOn.value = p2 > 0 ? 99 : -.3 + (RANKS + 1.5) * smooth(clamp((p1 - .20) / .58)) ; lamp.uGlow.value = (.26 + .74 * smooth(clamp((p1 - .34) / .42))) * (1 - .985 * smooth(clamp((p2 - .02) / .10)));
      S.shared.keyC.value.copy(KEY).multiplyScalar(lamp.uGlow.value + .35 * lamp.uNear.value); S.shared.fillC.value.copy(FILL).multiplyScalar(.15 + .85 * lamp.uGlow.value + .5 * lamp.uNear.value); twin.visible = man.visible = p2 < .46;   // passes the lens in the flight and is behind it by then
      const go = clamp((p2 * (spec.beats[2]?.seconds ?? 7) - 4.4) / 2), on = 1 - (1 - go) * (1 - go), dx = (1 - on) * 52, dy = (1 - on) * 42; glass.visible = lens.visible = go > 0;   // held by a hand that stays outside: in from the lower right, fast at first
      glass.position.set(AT[0] + dx, AT[1] - dy, AT[2] + 6); turn.rotation.y = .55 - .15 * on; lens.position.set(AT[0] + dx, AT[1] - dy, AT[2] + 4); lens.material.uniforms.uAt.value.set(dx, (ROW + .5) * PY + dy); lens.material.uniforms.uZoom.value = 1.5 + 1.0 * on; caps.update(state);
      cue.update(state, [...Array.from({ length: RUN }, (_, j) => [p0 > .42 + .46 * (j + .2) / RUN, 'tick', { gain: .5, pitch: .9 }]), [p1 > .06, 'whoosh', { gain: .3, pitch: .7 }], ...Array.from({ length: 7 }, (_, j) => [p1 > .26 + .062 * j, 'switch', { gain: .55 - .05 * j, pitch: 1.1 - .04 * j }]), [p2 > .02, 'switch', { gain: .8 }], [p2 > .9, 'tap', { gain: .5 }]]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); }, portal: kit.portal(S, slot) };
}
