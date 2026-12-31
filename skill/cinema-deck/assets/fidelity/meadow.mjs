// Grass that stands wherever the camera looks. Every blade is geometry with a fixed place in the world. The blades lie in square tiles that repeat without end;
// of each blade the copy next to the middle of the picture is drawn, so a camera can walk for kilometres and the same number of blades is always in front of it.
// Several rings share the work: thin blades in a small tile at the feet, fewer and wider ones in larger tiles farther out. Where a finer ring stands, the coarser
// one leaves the place free, blade by blade, so no edge shows.
// Serialized into the deck next to the kit with toString(), so no imports and no closures over module scope.
export function cinemaMeadow(ctx, K) {
  const { THREE, gfx, raw, color, LX, clamp, smooth } = K, once = (key, make) => (gfx.cinemaMeadow ||= {})[key] ||= make();
  const TUFT = 7, SIDES = [2.4, 5.3, 11.6, 25.5, 56, 123], ROWS = [5, 4, 3, 2, 2, 1], MANY = [4600, 6600, 12000, 13000, 9000, 4600], TUFTS = Math.max(...MANY);   // per ring: tile in metres, segments of a blade, tufts of seven blades; for grass of 11 cm, taller grass takes larger tiles

  // ------------------------------------------------------------------------------------------------ the random numbers and the strip a blade is made of
  const dice = seed => { let r = seed * 9973 + 1; return () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const places = () => once('places', () => { const rnd = dice(11), side = Math.ceil(Math.sqrt(TUFTS)), cells = Array.from({ length: side * side }, (_, i) => i);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }   // in no order, so that a smaller number of blades is an even thinning
    const n = TUFTS * TUFT, C = new Float32Array(n * 4), B = new Float32Array(n * 4);
    for (let k = 0; k < TUFTS; k++) { const c = cells[k], u = ((c % side) + rnd()) / side, v = (Math.floor(c / side) + rnd()) / side, a = rnd(), b = rnd();
      for (let j = 0; j < TUFT; j++) { const i = k * TUFT + j, t = rnd() * 6.2832, d = Math.sqrt(rnd()); C.set([u, v, a, b], i * 4); B.set([Math.cos(t) * d, Math.sin(t) * d, rnd(), rnd()], i * 4); } }
    return { C: new THREE.InstancedBufferAttribute(C, 4), B: new THREE.InstancedBufferAttribute(B, 4), n }; });
  const strip = (rows, many) => once('strip' + rows + ':' + many, () => { const P = [], I = [], g = new THREE.InstancedBufferGeometry(), d = places();
    for (let i = 0; i < rows; i++) { const t = Math.pow(i / rows, .85); P.push(-1, t, 0, 1, t, 0); if (i) { const a = i * 2 - 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    P.push(0, 1, 0); I.push(rows * 2 - 2, rows * 2 - 1, rows * 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.setAttribute('aC', d.C); g.setAttribute('aB', d.B); g.instanceCount = many * TUFT; return g; });
  // a flower: a stem and a head of five petals. x: side of the stem or place on the head, y: 0-1 along the stem, 1 on the head; aPart: 0 stem, 1 petal, 2 middle
  const bloom = () => once('bloom', () => { const P = [], A = [], I = [], rnd = dice(23), n = 900, g = new THREE.InstancedBufferGeometry(), C = new Float32Array(n * 4), B = new Float32Array(n * 4);
    P.push(-1, 0, 0, 1, 0, 0, -.7, 1, 0, .7, 1, 0); A.push(0, 0, 0, 0); I.push(0, 1, 2, 1, 3, 2);
    P.push(0, 1, 0); A.push(1.5); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, r = i % 2 ? .42 : 1; P.push(Math.cos(a) * r, 1, Math.sin(a) * r); A.push(1); } for (let i = 0; i < 10; i++) I.push(4, 5 + (i + 1) % 10, 5 + i);
    P.push(0, 1, 0); A.push(2); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; P.push(Math.cos(a) * .26, 1, Math.sin(a) * .26); A.push(2); } for (let i = 0; i < 6; i++) I.push(15, 16 + (i + 1) % 6, 16 + i);
    for (let i = 0; i < n; i++) { C.set([rnd(), rnd(), rnd(), rnd()], i * 4); B.set([rnd() * 2 - 1, rnd() * 2 - 1, rnd(), rnd()], i * 4); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); g.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n; return g; });

  // ------------------------------------------------------------------------------------------------ where the ground is
  // a terrain of the kit is read from its own height map with its own triangles, so no blade floats and none is buried
  const ON_TERRAIN = `uniform sampler2D hmap; uniform float tSeg, tSize, tMax;
    float landY(vec2 p, out vec2 g){ float c=tSize/tSeg; vec2 q=clamp((p/tSize+.5)*tSeg,vec2(0.),vec2(tSeg-.001)), i=floor(q), f=q-i; ivec2 a=ivec2(i);
      float A=texelFetch(hmap,a,0).r, B=texelFetch(hmap,a+ivec2(0,1),0).r, C=texelFetch(hmap,a+ivec2(1,1),0).r, D=texelFetch(hmap,a+ivec2(1,0),0).r;
      if(f.x+f.y<1.){ g=vec2(D-A,B-A)/c; return A+(D-A)*f.x+(B-A)*f.y; } g=vec2(C-B,C-D)/c; return C+(B-C)*(1.-f.x)+(D-C)*(1.-f.y); }
    float hills(vec3 p){ float t=2., s=1.; for(int i=0;i<9;i++){ vec3 q=p+keyDir*t; vec2 uv=q.xz/tSize+.5; if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.||q.y>tMax) break; s=min(s,clamp((q.y-textureLod(hmap,(uv*tSeg+.5)/(tSeg+1.),0.).r)/(t*.06)+.35,0.,1.)); t*=1.9; } return s; }
    vec2 patches(vec2 p){ return vec2(fbm(p*.012),fbm(p*.07+3.)); }`;   // the same two numbers colour the ground
  const ON_BAKED = `uniform sampler2D gLand; uniform vec4 gLandAt; float landY(vec2 p, out vec2 g){ vec2 u=(p-gLandAt.xy)/gLandAt.z; float e=gLandAt.w, h=textureLod(gLand,u,0.).r; g=vec2(textureLod(gLand,u+vec2(e,0.),0.).r-textureLod(gLand,u-vec2(e,0.),0.).r,textureLod(gLand,u+vec2(0.,e),0.).r-textureLod(gLand,u-vec2(0.,e),0.).r)/(2.*e*gLandAt.z); return h; }
    float hills(vec3 p){ return 1.; } vec2 patches(vec2 p){ return vec2(fbm(p*.012),fbm(p*.07+3.)); }`;
  const ON_LEVEL = `uniform float gLevel; float landY(vec2 p, out vec2 g){ g=vec2(0.); return gLevel; } float hills(vec3 p){ return 1.; } vec2 patches(vec2 p){ return vec2(fbm(p*.012),fbm(p*.07+3.)); }`;

  // How far away along the view is the nearest ground in the picture? Five rays through the lower edge: on a slope one corner is much nearer than the middle.
  // e: the matrix of the camera, tan: of half its angle, yAt: the height of the ground. Negative when the lens looks straight down, 1e4 when there is no ground.
  const nearest = (e, tan, aspect, yAt) => { let fx = -e[8], fz = -e[10], near = 1e4; if (Math.hypot(fx, fz) < .25) { const s = e[9] > 0 ? 1 : -1; fx += e[4] * s; fz += e[6] * s; } const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    for (const k of [-1, -.5, 0, .5, 1]) { const ray = i => -e[8 + i] + e[i] * k * tan * aspect - e[4 + i] * tan * 1.04, x = ray(0), y = ray(1), z = ray(2), n = Math.hypot(x, y, z), under = t => yAt(e[12] + x / n * t, e[14] + z / n * t) >= e[13] + y / n * t;
      for (let t = .12; t < 420; t *= 1.16) if (under(t)) { let a = t / 1.16, b = t; for (let i = 0; i < 5; i++) { const m = (a + b) / 2; if (under(m)) b = m; else a = m; } near = Math.min(near, (x * fx + z * fz) / n * a); break; } }
    return near; };

  // what blades and flowers share: the ring, the mask of the author, the wind, the light that reaches a point
  const HEAD = (S, ground) => `precision highp float; in vec3 position; in vec4 aC, aB; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 camPos;
    ${LX.sunCode(S)}
    uniform vec4 gRing, gFine, gForm, gWind, gMaskAt, gDisc; uniform float gPx, gMasked; uniform vec3 gTint, gDry; uniform sampler2D gMask;
    ${ground}
    const vec4 GONE=vec4(2.,2.,2.,1.);
    // how much of this ring stands at a place: full in its middle, nothing at its rim and where the finer ring stands
    vec2 copyOf(vec2 u){ vec2 b=u*gRing.z; return b+gRing.z*floor((gRing.xy-b)/gRing.z+.5); }
    float standing(vec2 at){ vec2 a=abs(at-gRing.xy), b=abs(at-gFine.xy); return gRing.w*smoothstep(0.,.18*gRing.z,.5*gRing.z-max(a.x,a.y))*(1.-gFine.w*smoothstep(0.,.18*gFine.z,.5*gFine.z-max(b.x,b.y))); }
    float allowed(vec2 p){ float k=gDisc.z>0.?1.-smoothstep(gDisc.z*.7,gDisc.z,length(p-gDisc.xy)):1.; if(gMasked>.5) k*=textureLod(gMask,(p-gMaskAt.xy)/gMaskAt.z,0.).r*2.55; return k; }
    // gusts run over the meadow as waves; x: how far the blades lie down, y: the wave itself, 0-1
    vec2 gust(vec2 p){ vec2 q=p-gWind.xy*seconds*2.6; float a=noise(q*.085)*.62+noise(q*.27+5.)*.38, w=smoothstep(.34,.74,a), f=.5+.5*sin(seconds*(3.1+aB.z*2.2)+aB.w*40.); return vec2(gWind.z*(.16+1.05*w+.12*f*(.4+w)),w); }
    float reach(vec3 p){ float l=cloudShadow(p)*hills(p); if(shadowOn>.5){ vec3 s=(shadowMat*vec4(p,1.)).xyz*.5+.5; vec2 e=min(s.xy,1.-s.xy); if(min(e.x,e.y)>0.&&s.z<1.){ float r=1.6/float(textureSize(shadowMap,0).x)+sunSize*.004, k=0.; for(int i=0;i<4;i++){ vec2 d=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*r; k+=step(s.z-.0012,textureLod(shadowMap,s.xy+d,0.).r); } l*=mix(1.,k*.25,smoothstep(0.,.05,min(e.x,e.y))); } } return l; }
    bool unseen(vec3 p, float h){ vec4 c=projectionMatrix*viewMatrix*vec4(p,1.); float r=h*projectionMatrix[1][1]; return c.w<-h||abs(c.x)>c.w+r||abs(c.y)>c.w+r; }`;

  // the blades ask for cloud and shadow once per corner under names of their own; for the surface shader both are switched off, so that it does not ask again in every pixel
  const own = code => code.replace(/cloudOn/g, 'gCloud').replace(/shadowOn/g, 'gCast').replace(/highp sampler2D/g, 'sampler2D');

  // A lawn, a meadow, a field of tall grass. Everything in metres.
  // height: of a blade in the middle; wild: 0 a mown lawn, 1 a meadow nobody looks after (tall and short patches, dry stems, seed heads, broad leaves);
  // dense: 1 as in nature, less for a poor soil; flowers: 0-1; blooms: their colours, each group has one; tint, dry: colours; wind: 0-1; toward: [x, z] where it blows;
  // where(x, z, y): how tall the grass is there as a factor: 0 or false none, 1 as it is, 2 twice as tall (at a wall, round a post);
  // center, radius: only inside this circle (default: everywhere the camera looks). hug(thing, …) afterwards: none inside the thing, taller blades at its foot.
  // land: a terrain, null for flat ground at y = 0, a number for flat ground at another height, or (x, z) => y. In a computed world (kit.world) blades on such a ground take
  // light, shadow and colour from the picture below them; on a ground that is a mesh of your own ({ heightAt }) they are lit like any other thing.
  function grass(S, land, o = {}) {
    if (o === true) o = {};
    const { height = .11, wild = .5, dense = 1, flowers = 0, blooms = ['#f3efe2', '#e6b93a', '#8f7bc4', '#cf4a3a'], tint = '#56672f', dry = '#857a4c', wind = .5, toward = [.8, .6], where = null, center = [0, 0], radius = Infinity, width = .0042, seed = 5, foot = .3, reach: laid } = o;
    const bad = [['height', height, .01, 6], ['dense', dense, 0, 4], ['wild', wild, 0, 1], ['flowers', flowers, 0, 1], ['wind', wind, 0, 2], ['width', width, .0005, .2]].find(([, v, lo, hi]) => !(v >= lo && v <= hi));
    if (bad) throw new Error(`kit.grass: ${bad[0]} is ${bad[1]}, but it has to lie between ${bad[2]} and ${bad[3]}. Lengths are in metres; dense 1 is a normal meadow, there is no number of blades to set.`);
    if (o.count !== undefined || o.blade !== undefined) throw new Error('kit.grass: ' + (o.count !== undefined ? 'count' : 'blade') + ' does not exist. Blades stand wherever the camera looks, so there is no number to set. Use height (metres), wild 0-1, dense (1 is a normal meadow), radius (only for a lawn with an edge) and where: (x, z) => 0-2.');
    if (!(radius > 0) || (radius > 2000 && radius !== Infinity)) throw new Error(`kit.grass: radius is ${radius}. It is the radius of the lawn in metres, not a number of blades. Leave it out and grass grows wherever the camera looks.`);
    const terrain = land && land.uniforms?.hmap, yAt = terrain ? land.heightAt : typeof land === 'function' ? land : typeof land === 'number' ? () => land : land?.heightAt || (() => 0), bounded = radius !== Infinity, painted = land === null || land === undefined || typeof land === 'number' || typeof land === 'function', reach = laid ?? (bounded ? radius : 60);
    const u = { gForm: { value: new THREE.Vector4(height, height * .42, wild, dense) }, gWidth: { value: width }, gFoot: { value: foot }, gWind: { value: new THREE.Vector4(...(([x, z]) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; })(toward), wind * .62, 0) }, gPx: { value: .001 }, gTint: { value: color(tint) }, gDry: { value: color(dry) },
      gDisc: { value: new THREE.Vector4(center[0], center[1], bounded ? radius : 0, 0) }, gMasked: { value: 0 }, gMask: { value: null }, gMaskAt: { value: new THREE.Vector4(0, 0, 1, 0) }, gPic: { value: null }, gPicOn: { value: 0 }, gNear: { value: 0 }, shadowOn: { value: 0 }, cloudOn: { value: 0 } };
    // the author's rule for where grass may stand, laid down as a picture of the ground
    let mask = null; const lay = (rule, ax = -1e9, az = -1e9, bx = 1e9, bz = 1e9) => { const n = bounded && radius < 25 ? 512 : 1024, side = reach * 2.1, x0 = center[0] - side / 2, z0 = center[1] - side / 2;
      if (!mask) { mask = new THREE.DataTexture(new Uint8Array(n * n).fill(100), n, n, THREE.RedFormat, THREE.UnsignedByteType); mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.unpackAlignment = 1; u.gMask.value = mask; u.gMaskAt.value.set(x0, z0, side, 0); u.gMasked.value = 1; }
      const d = mask.image.data, at = v => Math.floor(v / side * n), i0 = Math.max(0, at(ax - x0)), i1 = Math.min(n - 1, at(bx - x0)), j0 = Math.max(0, at(az - z0)), j1 = Math.min(n - 1, at(bz - z0));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const v = rule(x0 + (i + .5) / n * side, z0 + (j + .5) / n * side, d[j * n + i] / 100); d[j * n + i] = v === true ? 100 : Math.round(clamp(Number(v) || 0, 0, 2.55) * 100); }
      mask.needsUpdate = true; };
    if (where) lay((x, z) => where(x, z, terrain ? 0 : yAt(x, z)));
    // things that stand on the lawn: none grows inside them, and at their foot, where no mower and no shoe comes, it grows taller. hug(house, bench) or hug([x, z, radius])
    const hug = (...things) => { for (const it of things) { let test, box; const rim = .16 + height * 1.2, over = 1.75;
        if (Array.isArray(it)) { const [x, z, r] = it; if (!(r > 0)) throw new Error('kit.grass: hug([x, z, radius]) needs a radius in metres.'); test = (a, b) => Math.hypot(a - x, b - z) - r; box = [x - r, z - r, x + r, z + r]; }
        else if (it?.isObject3D || it?.mesh?.isObject3D) { const o = it.isObject3D ? it : it.mesh; o.updateWorldMatrix(true, true); const inv = o.matrixWorld.clone().invert(), b = new THREE.Box3(), p = new THREE.Vector3(), foot = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), s = new THREE.Vector3().setFromMatrixScale(o.matrixWorld);
          o.traverse(q => { const P = q.isMesh && q.geometry.attributes.position; if (!P) return; for (let i = 0; i < P.count; i += Math.max(1, Math.floor(P.count / 4000))) { p.fromBufferAttribute(P, i).applyMatrix4(q.matrixWorld); if (p.y - yAt(p.x, p.z) < .35) b.expandByPoint(p.applyMatrix4(inv)); } });   // only what stands on the ground counts, not the roof or the crown
          if (b.isEmpty()) continue; const c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(.5), r = Math.hypot(h.x * s.x, h.z * s.z), w = c.clone().applyMatrix4(o.matrixWorld);
          test = (x, z) => { p.set(x, foot.y, z).applyMatrix4(inv); const dx = (Math.abs(p.x - c.x) - h.x) * s.x, dz = (Math.abs(p.z - c.z) - h.z) * s.z; return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0); }; box = [w.x - r, w.z - r, w.x + r, w.z + r]; }
        else throw new Error('kit.grass: hug() takes the things that stand on the lawn, as kit.model returns them, or [x, z, radius].');
        lay((x, z, k) => { const e = test(x, z); return e < 0 ? 0 : k * (1 + (over - 1) * Math.exp(-((e / rim) ** 2))); }, box[0] - rim * 3, box[1] - rim * 3, box[2] + rim * 3, box[3] + rim * 3); } };
    let ground = ON_LEVEL;
    if (terrain) { ground = ON_TERRAIN; for (const k of ['hmap', 'tSeg', 'tSize', 'tMax']) u[k] = land.uniforms[k]; }
    else if (typeof land === 'function' || land?.heightAt) { ground = ON_BAKED; const n = 256, side = reach * 2.2, x0 = center[0] - side / 2, z0 = center[1] - side / 2, d = new Float32Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[(j * n + i) * 4] = yAt(x0 + (i + .5) / n * side, z0 + (j + .5) / n * side);
      const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; u.gLand = { value: t }; u.gLandAt = { value: new THREE.Vector4(x0, z0, side, 1 / n) }; }
    else u.gLevel = { value: yAt(0, 0) };

    const BLADE = HEAD(S, ground) + `
    uniform float gWidth, gFoot, gPicOn; uniform sampler2D gPic; out vec3 wp, wn, tone; out vec3 leaf;
    void main(){ wp=vec3(0.); wn=vec3(0.,1.,0.); tone=vec3(0.); leaf=vec3(0.); gl_Position=GONE; float t=position.y, wild=gForm.z;
      vec2 at=copyOf(aC.xy), p=at+aB.xy*gForm.y*(.6+.9*aC.w); float r=fract(aC.z*7.13+aB.z*.31), k=standing(at)*min(gForm.w,1.)*1.2; if(k<r) return; float m=allowed(p); if(m<.04) return;
      vec2 g; float y=landY(p,g); vec3 root=vec3(p.x,y,p.y); if(unseen(root,gForm.x*3.2*max(m,1.))) return;
      vec2 big=patches(p); float n1=noise(p*.23+3.7), n2=noise(p*.95+11.), kind=fract(aC.w*13.7+aC.z*5.1), far=length(root-camPos), px=gPx*far;
      float stem=step(kind,.055*wild*(1.-.9*smoothstep(6.,18.,far)))*step(aB.z,.4), broad=step(1.-.11*wild,kind)*(1.-smoothstep(12.,20.,far));   // stems with a seed head, broad leaves close to the ground
      float tall=mix(1.,mix(.42,1.85,smoothstep(.30,.72,n1*.62+n2*.38)),wild), H=gForm.x*tall*m*(.72+.5*aC.w)*mix(.8+.3*aB.z,.55+.8*aB.z,wild)*smoothstep(r,r+.16,k); H*=1.+stem*.95-broad*.55; float dot2=H/px; H*=smoothstep(1.4,3.4,dot2+aB.w*1.2); if(H<.004) return;   // a blade that is no more than a dot in the picture is left to the ground
      float a=aB.w*6.2832; vec2 dir=normalize(aB.xy+.5*vec2(cos(a),sin(a))+1e-4), gu=gust(p); float lean=(.10+.62*aB.z*aB.w)*mix(.8,1.25,wild)*(1.-.6*stem)+broad*.75;
      vec3 bow=vec3(dir.x,0.,dir.y)*lean+vec3(gWind.x,0.,gWind.y)*gu.x*(1.-.7*broad)-vec3(g.x,0.,g.y)*.12; float bb=dot(bow,bow), arc=1./(1.+.55*bb);   // a blade keeps its length: what bends over loses height
      vec3 q=root+H*arc*(vec3(0.,t*(1.-.30*bb*t),0.)+bow*t*t)-vec3(0.,.03*H,0.), T=normalize(vec3(0.,1.-.6*bb*t,0.)+2.*t*bow+1e-4), view=normalize(camPos-q), across=normalize(cross(T,view));
      float tw=(aB.w-.5)*2.2; vec3 X=normalize(vec3(-dir.y,0.,dir.x)*cos(tw)+vec3(dir.x,0.,dir.y)*sin(tw)); X=normalize(X-T*dot(X,T)); X=normalize(X+across*(dot(X,across)<0.?-.7:.7));   // seen from its edge a blade is thinner than a pixel, so it turns a little
      float shape=mix(pow(1.-t,.62)*(.7+.3*min(t*5.,1.)),.26+1.15*smoothstep(.66,.82,t)*(1.-smoothstep(.88,1.,t)),stem); shape=mix(shape,sin(3.1416*pow(t,.8)*.97)+.08,broad); if(t>.999) shape=0.;
      float wide=gWidth*sqrt(gForm.x/.11)*(.7+.7*aC.z)*(1.+broad*3.6); wide=max(wide,px*mix(1.05,1.6,smoothstep(8.,45.,far)));
      q+=X*position.x*.5*wide*shape; vec3 N=normalize(cross(X,T)); if(dot(N,view)<0.) N=-N; vec3 up=normalize(vec3(-g.x,1.,-g.y));
      // colour: lush in hollows, yellow on dry spots, the same patches as on the ground below; the foot stands in the shade of its neighbours
      vec3 lush=mix(gTint*vec3(.80,.95,.74),gTint*vec3(1.24,1.12,.80),smoothstep(.32,.72,big.x*.7+n1*.3))*(.80+.42*big.y); float dead=clamp(smoothstep(.56,.80,big.y*.5+n1*.5)*.8*wild+step(.90,aB.w)*(.25+.5*wild)+stem*.6,0.,1.)*(1.-broad);
      vec3 c=mix(lush,gDry*(.8+.35*big.x),dead)*(.76+.5*aB.z)*mix(vec3(1.),vec3(.86,1.06,.72),aC.z*.8); float dark=mix(gFoot,.66,smoothstep(5.,30.,far)); c*=mix(dark,mix(1.2,1.02,smoothstep(10.,40.,far))+.1*stem,pow(t,.85))*(1.+(gu.y-.45)*.34*t*min(gWind.z*2.,1.));
      if(gPicOn>.5){ vec4 z=projectionMatrix*viewMatrix*vec4(root+vec3(0.,.01,0.),1.); vec2 uv=z.xy/z.w*.5+.5; vec3 s=vec3(0.); float w=0.; for(int i=0;i<5;i++){ vec2 d=i==0?vec2(0.):vec2(i==1?-.012:i==2?.012:i==3?-.035:.035,i<3?-.006:-.02); vec4 v=textureLod(gPic,clamp(uv+d,.004,.996),0.); if(v.a>far*.93-.25){ s=v.rgb; w=1.; break; } } if(w<.5) return;   // a computed world: the blade takes light, shadow and colour from the ground it stands on
        c=s*c/max(gTint*.95,vec3(.02))*mix(1.45,1.,smoothstep(6.,40.,far)); c*=1.+1.1*t*pow(max(dot(-view,sunDir),0.),4.); }   // its ground is not in the shade of the blades, so the blades carry the mean of the ground themselves: dark at the foot, bright at the tip
      wp=q; wn=normalize(N*.55+up*.85+X*position.x*.35); tone=c; leaf=vec3(t,gPicOn>.5?1.:reach(root+vec3(0.,H*(.25+.6*t),0.)),mix(gFoot+.1,1.,t)); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`;
    u.gCast = S.shared.shadowOn; u.gCloud = S.shared.cloudOn;
    const bladeOf = () => raw(S, `in vec3 wp, wn, tone, leaf; out vec4 o; uniform float gPicOn;
      void main(){ if(gPicOn>.5){ o=vec4(tone,1.); return; } micro=0.; occl=leaf.y; cavity=leaf.z; dull=.72; gloss=.22; thin=.55*leaf.x; thinC=vec3(1.2,1.08,.42); o=vec4(shade(tone,normalize(wn),wp,0.),1.); }`, { ...u, gRing: { value: new THREE.Vector4() }, gFine: { value: new THREE.Vector4(0, 0, 1, 0) } }, { side: THREE.DoubleSide }, own(BLADE));

    const scale = Math.pow(height / .11, .72), rings = [], group = new THREE.Group(); S.world.add(group);
    SIDES.forEach((side, i) => { const L = side * scale; if (bounded && i && SIDES[i - 1] * scale > radius * 2.6) return;
      const m = bladeOf(), mesh = new THREE.Mesh(strip(ROWS[i], MANY[i]), m); mesh.frustumCulled = false; mesh.userData.noCast = mesh.userData.noReflect = true; group.add(mesh); rings.push({ L, mesh, n: MANY[i] * TUFT, at: m.uniforms.gRing.value, fine: m.uniforms.gFine.value }); });

    // flowers stand in groups of one colour, on stems above the grass
    const heads = [];
    if (flowers > 0) { const FLOWER = HEAD(S, ground) + `
      in float aPart; uniform float gMany; uniform vec3 gBloom[4]; uniform float gPicOn; uniform sampler2D gPic; out vec3 wp, wn, tone; out vec3 leaf;
      void main(){ wp=vec3(0.); wn=vec3(0.,1.,0.); tone=vec3(0.); leaf=vec3(0.); gl_Position=GONE; vec2 at=copyOf(aC.xy); float grp=noise(at*.17+21.), kin=noise(at*.09+47.)*.7+noise(at*.31+3.)*.3; if(standing(at)*gMany*(.25+2.2*smoothstep(.46,.74,grp))<aC.z) return; float m=allowed(at); if(m<.3) return;
        vec2 g; float y=landY(at,g); vec3 root=vec3(at.x,y,at.y); float H=gForm.x*(1.1+.9*aB.z)*min(m,1.4)*mix(.8,1.35,gForm.z); if(unseen(root,H*2.)) return; float far=length(root-camPos), px=gPx*far, t=min(position.y,1.); if(px>.017+.010*aB.w) return;   // a head smaller than a pixel would be a speck
        vec2 gu=gust(at); vec3 bow=vec3(gWind.x,0.,gWind.y)*gu.x*.55+vec3(aB.x,0.,aB.y)*.22; vec3 q=root+H*(vec3(0.,t,0.)+bow*t*t), up=normalize(vec3(0.,1.,0.)+bow*1.3+vec3(aB.x,0.,aB.y)*.35+.35*keyDir);
        if(aPart<.5){ vec3 X=normalize(cross(vec3(0.,1.,0.),camPos-q)); q+=X*position.x*max(.0011,px*.4); wn=normalize(vec3(-g.x,1.,-g.y)); tone=gTint*mix(.4,1.,t); }
        else { vec3 X=normalize(cross(up,vec3(.3,0.,1.))), Z=cross(up,X); float R=max(.0135*(.75+.6*aC.w),px*.9); float a=aB.z*6.2832; vec2 d=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xz; q+=(X*d.x+Z*d.y)*R+up*(aPart>1.9?.12:-.18*dot(d,d)+.05)*R; wn=normalize(up+(X*d.x+Z*d.y)*.5);
          int c=int(clamp(floor((kin-.22)/.14),0.,3.)); tone=aPart>1.9?mix(gBloom[1]*.8,vec3(.12,.09,.03),step(.5,float(c==1))):gBloom[c]*(.86+.2*aB.z)*(aPart>1.2?.72:1.); }
        wp=q; leaf=vec3(aPart<.5?.4:1.,reach(root+vec3(0.,H,0.)),1.);
        if(gPicOn>.5){ vec4 z=projectionMatrix*viewMatrix*vec4(root,1.); vec4 v=textureLod(gPic,clamp(z.xy/z.w*.5+.5,.004,.996),0.); if(v.a<far*.93-.25) return; tone*=dot(v.rgb,vec3(.3,.6,.1))/max(dot(gTint,vec3(.3,.6,.1))*.95,.02); }
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`;
      const col = Array.from({ length: 4 }, (_, i) => { const c = color(blooms[i % blooms.length]); return new THREE.Vector3(c.r, c.g, c.b); });
      [2, 3, 4].forEach(i => { if (i >= rings.length) return; const m = raw(S, `in vec3 wp, wn, tone, leaf; out vec4 o; uniform float gPicOn; void main(){ if(gPicOn>.5){ o=vec4(tone,1.); return; } micro=0.; occl=leaf.y; dull=.8; thin=.45*leaf.x; thinC=vec3(1.1,1.02,.8); o=vec4(shade(tone,normalize(wn),wp,0.),1.); }`, { ...u, gRing: { value: rings[i].at }, gFine: { value: rings[i].fine }, gMany: { value: flowers * [.8, .7, .5][i - 2] }, gBloom: { value: col } }, { side: THREE.DoubleSide }, own(FLOWER));
        const mesh = new THREE.Mesh(bloom(), m); mesh.frustumCulled = false; mesh.userData.noCast = mesh.userData.noReflect = true; group.add(mesh); heads.push([mesh, i]); }); }

    // before every frame: how far away is the ground at the lower edge of the picture? There the rings begin.
    const dir = new THREE.Vector3(), up = new THREE.Vector3();
    (S.lods ||= []).push(c => { const cam = S.camera; cam.updateMatrixWorld(); dir.setFromMatrixColumn(cam.matrixWorld, 2).negate(); up.setFromMatrixColumn(cam.matrixWorld, 1); const h = Math.hypot(dir.x, dir.z), half = cam.fov * Math.PI / 360;
      let fx = dir.x, fz = dir.z; if (h < .25) { const s = dir.y < 0 ? 1 : -1; fx += up.x * s; fz += up.z * s; } const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
      const near = nearest(cam.matrixWorld.elements, Math.tan(half), cam.aspect || 1.78, yAt);
      u.gPx.value = 2 * Math.tan(half) / 1080; u.gNear.value = near; u.gPicOn.value = S.traced && painted ? 1 : 0; u.gPic.value = S.traced || null;
      let last = null; const wide = Math.tan(half) * (cam.aspect || 1.78);
      for (const r of rings) { const start = near - .15 * r.L, mid = start + r.L * .5, on = 1 - smooth(clamp((near * wide * 1.9 / r.L - .62) / .5)); r.at.set(c.x + fx * mid, c.z + fz * mid, r.L, on); r.fine.copy(last ? last.at : r.at); if (!last) r.fine.w = 0; r.mesh.visible = on > .004; if (on > .004) last = r; r.mesh.geometry.instanceCount = Math.round(r.n * (.4 + .6 * clamp(S.shared.lod.value))); }   // a slow computer draws fewer
      heads.forEach(([m, i]) => { m.visible = rings[i].mesh.visible; }); });
    return { mesh: group, count: rings.reduce((t, r) => t + r.n, 0), uniforms: u, hug, set wind(v) { u.gWind.value.z = v * .62; }, set(k, v) { if (k === 'height') u.gForm.value.x = v; else if (k === 'wild') u.gForm.value.z = v; else if (k === 'dense') u.gForm.value.w = v; else if (k === 'tint') u.gTint.value.copy(color(v)); else if (k === 'dry') u.gDry.value.copy(color(v)); else if (k === 'wind') u.gWind.value.z = v * .62; else throw new Error(`kit.grass: set('${k}') is not possible. height, wild, dense, tint, dry and wind can change while the scene runs.`); } };
  }

  // ------------------------------------------------------------------------------------------------ leaves on the wood of a tree
  // The leaves of a library tree are photographs on cards: a wood from thirty metres, cardboard from eight. This grows small real leaves on its twigs, in soft puffs with sky between them, lit through by the sun.
  // tree: what kit.model returned, its own leaves left out (hide: /lea(f|ves)|foliage/i). leaves: how many; size: length of one as a share of the height of the tree; puffs: how many clouds of leaves the crown is made of;
  // from: below this share of the height the wood stays bare; full: width of the puffs (1 closes the crown, .7 leaves gaps); flat: height of a puff to its width; airy 0-1: how easily the sun comes through;
  // tint: [in the shade, in the middle, in the light]; grow 0-1: bare to full leaf; wind 0-2.
  // each 0-1: every leaf has its own hue, its own tilt and its own light: the sun meets single leaves whole and leaves others out, instead of lying thin over all of them. For a crown whose leaves are ten pixels long and more
  const LEAF = `precision highp float; in vec3 position, normal, aC; in vec4 aK; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 camPos, keyDir, sunDir, lfAt, lfR; uniform vec4 lfForm; uniform float seconds, lfPx, lfGrow, lfWind, lfAiry; out vec3 wp, wn; out vec4 leaf; out float edge;
    float way(vec3 o, vec3 d){ d=transpose(mat3(modelMatrix))*d; d=d/max(length(d),1e-6)/lfR; float a=dot(d,d), b=dot(o,d), c=dot(o,o)-1.; return max((-b+sqrt(max(b*b-a*c,0.)))/a,0.)*3./(lfR.x+lfR.y+lfR.z); }   // how much crown lies between this leaf and the light, 1: half of it
    void main(){ vec3 root=(modelMatrix*vec4(aC,1.)).xyz; float unit=length(modelMatrix[0].xyz), far=length(root-camPos), k=max(1.,lfPx*far*1.25/(lfForm.y*unit)), rank=fract(aK.w*61.7), born=smoothstep(aK.w*.78,aK.w*.78+.22,lfGrow)*smoothstep(rank*.9-.02,rank*.9+.1,1./(k*k));   // leaves smaller than a pixel would glitter: fewer and larger ones stand for them
      if(born<.02){ gl_Position=vec4(2.,2.,2.,1.); wp=wn=vec3(0.,1.,0.); leaf=vec4(0.); edge=0.; return; }
      vec3 arm=mat3(modelMatrix)*(position-aC)*k*born, q=root; float up=clamp((aC.y-lfForm.z)/lfForm.x,0.,1.), t=aK.z;
      float a=sin(seconds*.9+root.x*.55+root.z*.35)*.6+sin(seconds*1.7+root.z*.9-root.y*.6)*.4, f=sin(seconds*(3.4+3.*rank)+aK.w*47.); q.xz+=vec2(.8,.6)*a*lfWind*.0065*lfForm.x*unit*up; vec3 nn=normalize(mat3(modelMatrix)*normal); arm+=nn*f*t*lfForm.y*unit*.35*lfWind*k*born;
      vec3 o=(aC-lfAt)/lfR; o*=min(1.,.98/max(length(o),1e-4)); float deep=mix(2.5,.75,lfAiry); wp=q+arm; wn=nn; edge=t; leaf=vec4(aK.x,aK.y,exp(-way(o,keyDir)*deep),exp(-way(o,sunDir)*deep*.8)); gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`;
  function crown(S, tree, o = {}) {
    const { leaves = 60000, size = .012, puffs = 60, from = .3, full = .92, flat = .7, airy = .7, tint = ['#26391a', '#5a7029', '#a3a94c'], grow = 1, wind = 1, seed = 3, each = 0 } = o;
    if (!tree?.isObject3D) throw new Error('kit.crown: the second argument is the tree, as kit.model returns it.');
    const bad = [['leaves', leaves, 200, 160000], ['size', size, .002, .12], ['puffs', puffs, 3, 400], ['from', from, 0, .95], ['full', full, .2, 3], ['flat', flat, .2, 2], ['airy', airy, 0, 1], ['grow', grow, 0, 1], ['wind', wind, 0, 3]].find(([, v, lo, hi]) => !(v >= lo && v <= hi));
    if (bad) throw new Error(`kit.crown: ${bad[0]} is ${bad[1]}, but it has to lie between ${bad[2]} and ${bad[3]}. size is the length of a leaf as a share of the height of the tree.`);
    // the wood, in the space of the tree
    const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), tall = V3();
    tree.updateWorldMatrix(true, true); const inv = tree.matrixWorld.clone().invert(), rnd = dice(seed), wood = [], box = new THREE.Box3(), p = V3(), M = new THREE.Matrix4();
    tree.traverse(q => { const at = q.isMesh && q.visible && q.geometry.attributes.position; if (!at) return; M.multiplyMatrices(inv, q.matrixWorld); for (let i = 0, step = Math.max(1, Math.floor(at.count / 24000)); i < at.count; i += step) { p.fromBufferAttribute(at, i).applyMatrix4(M); wood.push([p.x, p.y, p.z]); box.expandByPoint(p); } });
    if (wood.length < 60) throw new Error('kit.crown: this tree has no wood to grow leaves on. Is all of it hidden?');
    box.getSize(tall); const y0 = box.min.y, H = tall.y, foot = wood.filter(w => w[1] < y0 + H * .14), mid = i => foot.length ? foot.reduce((t, w) => t + w[i], 0) / foot.length : 0, ax = mid(0), az = mid(2), out = w => Math.hypot(w[0] - ax, w[2] - az), reach = Math.max(...wood.map(out));
    const twigs = wood.filter(w => w[1] > y0 + H * from && (out(w) > reach * .2 || w[1] > y0 + H * .66)); if (twigs.length < puffs) throw new Error(`kit.crown: only ${twigs.length} points of the wood lie above from: ${from}. Lower it, or take fewer puffs.`);
    // the puffs sit where the twigs lie farthest apart: first the ends, then the middle
    const pool = Array.from({ length: Math.min(3000, twigs.length) }, () => twigs[Math.floor(rnd() * twigs.length)]), gap = pool.map(() => 1e9), at = []; let next = pool.reduce((b, w, i) => w[1] > pool[b][1] ? i : b, 0), last = H;
    for (let n = 0; n < puffs; n++) { const c = pool[next]; at.push(c); let far = -1; pool.forEach((w, i) => { const d = Math.hypot(w[0] - c[0], (w[1] - c[1]) / flat, w[2] - c[2]); if (d < gap[i]) gap[i] = d; if (gap[i] > far) { far = gap[i]; next = i; } }); last = Math.max(far, H * .02); }
    const balls = at.map(([x, y, z]) => ({ x, y, z, r: last * full * (.72 + .5 * rnd()), hue: rnd() - .5 })), sum = balls.reduce((t, b) => t + b.r * b.r, 0), whole = new THREE.Box3(); balls.forEach(b => { whole.expandByPoint(p.set(b.x - b.r, b.y - b.r * flat, b.z - b.r)); whole.expandByPoint(p.set(b.x + b.r, b.y + b.r * flat, b.z + b.r)); });
    const mean = whole.getCenter(V3()), half = whole.getSize(V3()).multiplyScalar(.5), L = size * H, P = [], N = [], C = [], K = [], I = [], d = V3(), e = V3(), side = V3(), n0 = V3(), n1 = V3(), b0 = V3(), c0 = V3(), ball = v => { do v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); while (v.lengthSq() > 1 || v.lengthSq() < .01); return v; };
    for (const b of balls) for (let left = Math.round(leaves * b.r * b.r / sum); left > 0;) { ball(d).normalize(); if (d.y < -.35 && rnd() < .6) d.y = -d.y;   // a puff is fuller above than below
        const rag = .86 + .20 * Math.sin(d.x * 5.1 + b.hue * 40) * Math.sin(d.z * 4.3 + b.hue * 23) + .12 * Math.sin(d.y * 6.7 + b.hue * 31), rho = b.r * rag * (.5 + .5 * Math.cbrt(rnd())); c0.set(b.x + d.x * rho, b.y + d.y * rho * flat, b.z + d.z * rho);
        for (let i = 0, many = Math.min(left, 5 + Math.floor(rnd() * 5)); i < many; i++, left--) { b0.copy(c0).addScaledVector(ball(e), L * 1.7);
          e.copy(ball(n0)).multiplyScalar(.95).addScaledVector(d, .8); e.y -= .22; e.normalize(); side.crossVectors(e, ball(n0)).normalize(); n1.crossVectors(side, e); if (n1.dot(d) < 0) n1.negate(); const l = L * (.7 + .6 * rnd()), w = l * .27;
          const rel = Math.hypot((b0.x - mean.x) / half.x, (b0.y - mean.y) / half.y, (b0.z - mean.z) / half.z), rim = rho / b.r, ao = clamp(.08 + .52 * smooth(clamp((rel - .3) / .7)) * (.35 + .65 * rim) + .24 * rim * (d.y * .5 + .5) + .22 * Math.max(d.y, 0)), tone = clamp(.40 + .26 * d.y + .34 * (rel - .7) + .24 * b.hue + (rnd() - .5) * .5), born = rnd(), j = P.length / 3;
          n0.copy(n1).multiplyScalar(.42).addScaledVector(d, .72); n0.y += .22; n0.normalize();
          const put = (along, wide, fold, t) => { P.push(b0.x + e.x * l * along + side.x * w * wide + n1.x * l * fold, b0.y + e.y * l * along + side.y * w * wide + n1.y * l * fold, b0.z + e.z * l * along + side.z * w * wide + n1.z * l * fold); N.push(n0.x + side.x * wide * .3, n0.y + side.y * wide * .3, n0.z + side.z * wide * .3); C.push(b0.x, b0.y, b0.z); K.push(tone, ao, t, born); };
          put(0, 0, 0, 0); put(.44, -1, .09, .5); put(1, 0, -.05, 1); put(.44, 1, .09, .5); I.push(j, j + 1, j + 2, j, j + 2, j + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I);
    const u = { shadowOn: { value: 0 }, lfAt: { value: mean }, lfR: { value: half }, lfForm: { value: new THREE.Vector4(H, L * .54, y0, 0) }, lfPx: { value: .001 }, lfGrow: { value: grow }, lfWind: { value: wind }, lfAiry: { value: airy }, lfDark: { value: color(tint[0]) }, lfMid: { value: color(tint[1] ?? tint[0]) }, lfLit: { value: color(tint[2] ?? tint[1] ?? tint[0]) } };
    const m = raw(S, `in vec3 wp, wn; in vec4 leaf; in float edge; out vec4 o; uniform vec3 lfDark, lfMid, lfLit; uniform float lfAiry;
      void main(){ vec3 n=normalize(wn), v=normalize(camPos-wp), c=mix(mix(lfDark,lfMid,smoothstep(0.,.5,leaf.x)),lfLit,smoothstep(.45,1.,leaf.x)); c*=(.9+.2*edge)*mix(.34,1.12,smoothstep(.12,.85,leaf.y)); float f=dot(n,v); if(f<.3) n=normalize(n+v*(.3-f)); micro=0.; occl=leaf.z*cloudShadow(wp); cavity=leaf.y; dull=.9; gloss=.1;   // the normals follow the puff, not the leaf: one that points away from the lens would mirror the whole sky
         thin=(.45+.4*lfAiry)*(.18+.82*smoothstep(.15,.8,leaf.y)*(.3+.7*leaf.w)); thinC=vec3(1.1,1.06,.44);
        vec3 q=shade(c,n,wp,0.); float back=pow(max(dot(-v,sunDir),0.),7.); q+=c*sunC*vec3(1.2,1.1,.42)*back*leaf.w*(.35+.65*leaf.y)*lfAiry*exp(-fogDensity*length(camPos-wp)); o=vec4(q,1.); }`, u, { side: THREE.DoubleSide }, LEAF);
    if (each > 0) { const put = (t, a, b) => { if (!t.includes(a)) throw new Error('kit.crown: each finds no place in this shader.'); return t.replace(a, () => b); }; m.uniforms.lfEach = { value: clamp(each) };
      m.vertexShader = put(put(m.vertexShader, 'out float edge;', 'out float edge; flat out vec3 own;'), 'wp=q+arm;', 'own=fract(aK.w*vec3(61.7,137.31,223.7)+vec3(0.,.37,.71)); wp=q+arm;').replace('leaf=vec4(0.); edge=0.;', 'leaf=vec4(0.); edge=0.; own=vec3(0.);');
      let f = put(m.fragmentShader, 'in float edge;', 'in float edge; flat in vec3 own; uniform float lfEach;');
      f = put(f, 'float f=dot(n,v);', 'c*=mix(vec3(1.),mix(mix(vec3(.72,.92,1.20),vec3(1.),smoothstep(0.,.35,own.y)),vec3(1.28,1.08,.60),smoothstep(.66,1.,own.y))*(.66+.72*own.x),lfEach); n=normalize(n+(fract(own.zxy*7.3+.2)-.5)*1.5*lfEach); float f=dot(n,v);');
      f = put(f, 'occl=leaf.z*cloudShadow(wp); cavity=leaf.y;', 'vec2 met=mix(leaf.zw,smoothstep(own.zz-.10,own.zz+.10,.05+leaf.zw*1.05),lfEach); occl=met.x*cloudShadow(wp); cavity=mix(leaf.y,max(leaf.y,.30),lfEach);');
      m.fragmentShader = put(put(put(f, '(.3+.7*leaf.w)', '(.3+.7*met.y)'), 'back*leaf.w*', 'back*met.y*'), ' o=vec4(q,1.);', ' q+=c*ambient(vec3(0.,1.,0.))*vec3(1.05,1.30,.55)*lfEach*(.35+.9*own.x)*(.5+.5*leaf.y); o=vec4(q,1.);'); }   // from below one sees the sky through the leaf
    m.userData.own = true; const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.matrix.copy(tree.matrixWorld); S.world.add(mesh);
    (S.lods ||= []).push(() => { tree.updateWorldMatrix(true, false); mesh.matrix.copy(tree.matrixWorld); mesh.matrixWorldNeedsUpdate = true; mesh.visible = tree.visible && u.lfGrow.value > .001; u.lfPx.value = 2 * Math.tan(S.camera.fov * Math.PI / 360) / 1080; });   // the crown goes where the tree goes
    return { mesh, count: P.length / 12, set(k, v) { if (k === 'grow') u.lfGrow.value = clamp(v); else if (k === 'wind') u.lfWind.value = v; else if (k === 'airy') u.lfAiry.value = clamp(v); else if (k === 'tint') [u.lfDark, u.lfMid, u.lfLit].forEach((c, i) => c.value.copy(color(v[i] ?? v[v.length - 1]))); else throw new Error(`kit.crown: set('${k}') is not possible. grow, wind, airy and tint can change while the scene runs.`); } };
  }
  return { grass, crown, nearest };
}
