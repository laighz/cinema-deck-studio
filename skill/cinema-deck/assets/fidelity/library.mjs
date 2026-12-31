// The browser side of the 3D library (models.mjs, glb.mjs): reads the embedded GLB files and scanned surfaces and shows them in the
// kit's light. Serialized into the deck next to the kit with toString(), so no imports and no closures over module scope.
export function cinemaLibrary(ctx, K) {
  const { THREE, gfx, raw, V, color, clamp } = K, assets = ctx.cinema, store = gfx.cinemaModels || (gfx.cinemaModels = new Map());
  const once = (key, make) => { if (!store.has(key)) store.set(key, make()); return store.get(key); };
  const bytesOf = url => { const bin = atob(url.slice(url.indexOf(',') + 1)), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; };
  const ANISO = ctx.headless ? 4 : 8;
  // A leaf is cut out of its photo by the alpha channel, and the half covered pixels at its edge still hold the paper it was photographed on: up to six times
  // brighter than the leaf. From near they were a zip of light dots along every blade, from afar speckled crowns. So everything that is not clearly
  // leaf takes the colour of the nearest leaf: averages of 2 x 2 up to one pixel, then every empty place filled from the level above.
  const spread = img => { const w = img.width, h = img.height, g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h).data, L = [{ w, h, c: new Float32Array(w * h * 4) }];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] >= 200) { const c = L[0].c; c[i] = d[i]; c[i + 1] = d[i + 1]; c[i + 2] = d[i + 2]; c[i + 3] = 1; }
    while (L[0].w > 1 || L[0].h > 1) { const a = L[0], W = a.w + 1 >> 1, H = a.h + 1 >> 1, c = new Float32Array(W * H * 4); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 4, k = ((y >> 1) * W + (x >> 1)) * 4; if (a.c[i + 3]) { c[k] += a.c[i]; c[k + 1] += a.c[i + 1]; c[k + 2] += a.c[i + 2]; c[k + 3]++; } }
      for (let k = 0; k < c.length; k += 4) if (c[k + 3]) { const n = c[k + 3]; c[k] /= n; c[k + 1] /= n; c[k + 2] /= n; c[k + 3] = 1; } L.unshift({ w: W, h: H, c }); }
    for (let l = 1; l < L.length; l++) { const a = L[l], b = L[l - 1]; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 4, k = ((y >> 1) * b.w + (x >> 1)) * 4; if (!a.c[i + 3]) { a.c[i] = b.c[k]; a.c[i + 1] = b.c[k + 1]; a.c[i + 2] = b.c[k + 2]; } } }
    const c = L.at(-1).c; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 200) { d[i] = c[i]; d[i + 1] = c[i + 1]; d[i + 2] = c[i + 2]; } return { data: new Uint8Array(d.buffer), width: w, height: h }; };
  // Pictures decode in the background; the deck waits for them before the scene is shown (assets.pending).
  const picture = (key, bytes, mime, srgb, cut) => once(key + (srgb ? ':c' : ':d') + (cut ? ':cut' : ''), () => {
    const t = new THREE.Texture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = ANISO; t.generateMipmaps = true;
    t.cinemaReady = createImageBitmap(new Blob([bytes], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(img => { if (cut) { t.isDataTexture = true; t.image = spread(img); } else t.image = img; t.needsUpdate = true; }); return t; });
  const solid = (r, g, b, a = 255, srgb = false) => once('solid' + [r, g, b, a, srgb], () => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; });

  // GLB -> { nodes: [{ name, matrix, parts: [{ geometry, material index }] }], materials }. Cached per file for the whole deck.
  function read(name) {
    const url = assets.asset(name), key = assets.assetKey ? assets.assetKey(name) : url;
    return once('glb:' + key, () => {
      const file = bytesOf(url), dv = new DataView(file.buffer), jl = dv.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(file.subarray(20, 20 + jl))), bin = 20 + jl + 8;
      const TYPES = { 5126: [4, 'getFloat32', 1], 5125: [4, 'getUint32', 4294967295], 5123: [2, 'getUint16', 65535], 5121: [1, 'getUint8', 255], 5122: [2, 'getInt16', 32767], 5120: [1, 'getInt8', 127] };
      const acc = ai => { const a = J.accessors[ai], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], [bytes, get, full] = TYPES[a.componentType], out = new Float32Array(a.count * n); if (a.bufferView === undefined) return { v: out, n };
        const bv = J.bufferViews[a.bufferView], step = bv.byteStride || bytes * n, off = bin + (bv.byteOffset || 0) + (a.byteOffset || 0), k = a.normalized ? 1 / full : 1;
        for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) out[i * n + c] = dv[get](off + i * step + c * bytes, true) * k; return { v: out, n }; };
      const image = (ti, srgb, cut) => { if (ti === undefined) return null; const t = J.textures[ti], si = t.extensions?.EXT_texture_webp?.source ?? t.source, im = J.images[si], bv = J.bufferViews[im.bufferView], o = bin + (bv.byteOffset || 0);
        return picture(key.slice(-64) + key.length + ':' + si, file.subarray(o, o + bv.byteLength), im.mimeType, srgb, cut); };
      const materials = (J.materials || [{}]).map(m => { const p = m.pbrMetallicRoughness || {}, em = m.emissiveFactor || [0, 0, 0];
        return { name: m.name || '', base: image(p.baseColorTexture?.index, true, m.alphaMode === 'MASK'), col: p.baseColorFactor || [1, 1, 1, 1], arm: image(p.metallicRoughnessTexture?.index, false), rough: p.roughnessFactor ?? 1, metal: p.metallicFactor ?? 1,
          occ: m.occlusionTexture && m.occlusionTexture.index === p.metallicRoughnessTexture?.index ? 1 : 0, nor: image(m.normalTexture?.index, false), nk: m.normalTexture?.scale ?? 1, emi: image(m.emissiveTexture?.index, true), glow: em,
          cut: m.alphaMode === 'MASK' ? m.alphaCutoff ?? .5 : 0, glass: m.alphaMode === 'BLEND', shift: p.baseColorTexture?.extensions?.KHR_texture_transform }; });
      const nodes = []; const visit = (ni, parent) => { const n = J.nodes[ni], m = new THREE.Matrix4(); if (n.matrix) m.fromArray(n.matrix); else m.compose(V(...(n.translation || [0, 0, 0])), new THREE.Quaternion(...(n.rotation || [0, 0, 0, 1])), V(...(n.scale || [1, 1, 1]))); m.premultiply(parent);
        if (n.mesh !== undefined) nodes.push({ name: n.name || J.meshes[n.mesh].name || 'part' + nodes.length, matrix: m, parts: J.meshes[n.mesh].primitives.filter(p => (p.mode ?? 4) === 4).map(p => { const at = p.attributes, pos = acc(at.POSITION).v, cnt = pos.length / 3, c = at.COLOR_0 !== undefined ? acc(at.COLOR_0) : null, mat = materials[p.material ?? 0], uv = at.TEXCOORD_0 !== undefined ? acc(at.TEXCOORD_0).v : new Float32Array(cnt * 2);
          if (mat?.shift) { const { offset = [0, 0], scale = [1, 1], rotation = 0 } = mat.shift, co = Math.cos(rotation), si = Math.sin(rotation); for (let i = 0; i < uv.length; i += 2) { const x = uv[i] * scale[0], y = uv[i + 1] * scale[1]; uv[i] = co * x + si * y + offset[0]; uv[i + 1] = -si * x + co * y + offset[1]; } }
          const rgb = new Float32Array(cnt * 3).fill(1); if (c) for (let i = 0; i < cnt; i++) for (let k = 0; k < 3; k++) rgb[i * 3 + k] = c.v[i * c.n + k];
          return { mat: p.material ?? 0, pos, nor: at.NORMAL !== undefined ? acc(at.NORMAL).v : null, uv, rgb, idx: p.indices !== undefined ? acc(p.indices).v : null, vertexColour: !!c }; }) });
        for (const c of n.children || []) visit(c, m); };
      for (const r of J.scenes[J.scene || 0].nodes) visit(r, new THREE.Matrix4());
      return { nodes, materials, names: nodes.map(n => n.name) };
    });
  }

  const toneOf = M => Math.max(.2, .2126 * M.col[0] + .7152 * M.col[1] + .0722 * M.col[2]);
  const isLeaf = M => !!M && (M.cut > 0 || (/lea[fv]|needle|foliage|grass|shrub|bush|fern|frond|hedge/i.test(M.name) && !/bark|trunk|branch|stem/i.test(M.name)));
  // Geometry of the chosen parts, one per material, standing on y = 0, centred, scaled so that its height is 1 (`by: 'size'`: longest side 1).
  function build(name, { part, turn = [0, 0, 0], by = 'height', together = true, stretch = [1, 1, 1] } = {}) {
    if (!(Array.isArray(stretch) && stretch.length === 3 && stretch.every(v => v > 0))) throw new Error('stretch of ' + name + ': three factors above 0 for x, y, z of the file, e.g. [1, 1, .5] for half as thick, got ' + JSON.stringify(stretch) + '.');
    const R = read(name), re = part && new RegExp(part, 'i');
    return once('geo:' + [name, assets.assetKey ? assets.assetKey(name) : '', part, turn, by, together, stretch], () => {
      const spin = new THREE.Matrix4().makeScale(...stretch).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn))), groups = new Map(), box = new THREE.Box3(), v = V();
      const use = R.nodes.filter(n => !re || re.test(n.name)); if (!use.length) throw new Error('Model ' + name + ' has no part "' + part + '". Parts: ' + R.names.join(', '));
      for (const n of use) for (const p of n.parts) { const m = new THREE.Matrix4().multiplyMatrices(spin, n.matrix), nm = new THREE.Matrix3().getNormalMatrix(m), id = together ? String(p.mat) : n.name + '|' + p.mat; let g = groups.get(id); if (!g) groups.set(id, g = { mat: p.mat, node: n.name, pivot: V().applyMatrix4(m), P: [], N: [], U: [], C: [], I: [], lacks: false }); const at = g.P.length / 3, flip = m.determinant() < 0;
        for (let i = 0; i < p.pos.length; i += 3) { v.set(p.pos[i], p.pos[i + 1], p.pos[i + 2]).applyMatrix4(m); g.P.push(v.x, v.y, v.z); box.expandByPoint(v); if (p.nor) { v.set(p.nor[i], p.nor[i + 1], p.nor[i + 2]).applyMatrix3(nm).normalize(); g.N.push(v.x, v.y, v.z); } else { g.N.push(0, 0, 0); g.lacks = true; } }
        for (const x of p.uv) g.U.push(x); for (const x of p.rgb) g.C.push(x); const cnt = p.pos.length / 3, L = p.idx ? p.idx.length : cnt;
        for (let i = 0; i < L; i += 3) { const a = p.idx ? p.idx[i] : i, b = p.idx ? p.idx[i + 1] : i + 1, c = p.idx ? p.idx[i + 2] : i + 2; g.I.push(at + a, at + (flip ? c : b), at + (flip ? b : c)); } }
      const s = V(); box.getSize(s); const k = 1 / ((by === 'size' ? Math.max(s.x, s.y, s.z) : s.y) || 1), cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, out = [];
      for (const g of groups.values()) { for (let i = 0; i < g.P.length; i += 3) { g.P[i] = (g.P[i] - cx) * k; g.P[i + 1] = (g.P[i + 1] - box.min.y) * k; g.P[i + 2] = (g.P[i + 2] - cz) * k; }
        const geo = new THREE.BufferGeometry(); for (const [a, d, n] of [['position', g.P, 3], ['normal', g.N, 3], ['uv', g.U, 2], ['aColor', g.C, 3]]) geo.setAttribute(a, new THREE.Float32BufferAttribute(d, n)); geo.setIndex(g.I); if (g.lacks) geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
        out.push({ geo, mat: g.mat, node: g.node, pivot: V((g.pivot.x - cx) * k, (g.pivot.y - box.min.y) * k, (g.pivot.z - cz) * k) }); }
      // Plants: the crown as an ellipsoid (middle, radii), so that light loses strength on its way through the leaves. Low tufts have none.
      const leaves = out.filter(g => isLeaf(R.materials[g.mat])), hull = new THREE.Box3(); let sum = 0, cnt = 0; for (const g of leaves) { hull.union(g.geo.boundingBox); const p = g.geo.attributes.position; for (let i = 0; i < p.count; i += 7) { sum += p.getY(i); cnt++; } }
      return { parts: out, size: s.multiplyScalar(k), crown: cnt && sum / cnt > .42 ? { at: hull.getCenter(V()), r: hull.getSize(V()).multiplyScalar(.5).max(V(.05, .05, .05)) } : null };
    });
  }

  // Living things: gait = bow angle, stride, facing (x, z of the file); body = hinge height, leg length, 1 for four legs. Heights are shares of the model's height.
  const POSE = `uniform vec4 gait; uniform vec3 body;
    vec3 bowed(vec3 p, vec3 q, float dir){ float w=gait.x*smoothstep(body.x-.12,body.x+.22,q.y), c=cos(w), s=sin(w), a=dot(p.xz,gait.zw), y=p.y-body.x*dir; vec2 side=p.xz-gait.zw*a; return vec3(side+gait.zw*(a*c+y*s),y*c-a*s+body.x*dir).xzy; }
    vec3 posed(vec3 q){ if(abs(gait.x)+abs(gait.y)<1e-4) return q; float legs=1.-smoothstep(0.,body.y,q.y), sd=sign(dot(q.xz,vec2(gait.w,-gait.z)))*(body.z>.5?sign(dot(q.xz,gait.zw)):1.); vec3 p=bowed(q,q,1.); p.xz+=gait.zw*sd*gait.y*legs; p.y+=max(sd*gait.y,0.)*legs*.25; return p; }`;
  // way of the light through the crown (an ellipsoid) down to a point, and how far inside it the point lies
  const CROWN = `uniform vec3 crownAt, crownR; uniform float crownK; void crown(vec3 p, vec3 l, out float way, out float heart){ vec3 q=(p-crownAt)/crownR, d=normalize(l/crownR); float b=dot(q,d), c=dot(q,q), s=sqrt(max(b*b-c+1.,0.)); way=crownK*(max(s-b,0.)-max(-b-s,0.)); heart=crownK*(1.-sqrt(min(c,1.))); }`;
  const VERT = `precision highp float; in vec3 position, normal; in vec2 uv; in vec3 aColor;
    #ifdef MANY
      in mat4 instanceMatrix; in vec3 aTint; in float aGlow;
    #endif
    uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float seconds, sway; out vec3 wp, wn, vc, tint, puff; out vec2 suv; out float glowAmt, up, vary, deep, inner; out vec3 kP, kN; flat out vec3 kX, kY, kZ; uniform vec3 keyDir;
    ${POSE} ${CROWN}
    void main(){ vec3 P=posed(position), Nn=abs(gait.x)>1e-4?bowed(normal,position,0.):normal;
      mat4 m=modelMatrix; tint=vec3(-1.); glowAmt=0.; vary=1.; up=clamp(position.y,0.,1.);
    #ifdef MANY
      m=modelMatrix*instanceMatrix; tint=aTint; glowAmt=aGlow; vary=.8+.4*fract(sin(dot(m[3].xz,vec2(12.9898,78.233)))*43758.5453);
    #endif
      vec3 sc=max(vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)),1e-5); kX=m[0].xyz/sc.x; kY=m[1].xyz/sc.y; kZ=m[2].xyz/sc.z; kP=position*sc; kN=normal; vec4 w=m*vec4(P,1.);
      crown(position,vec3(dot(kX,keyDir),dot(kY,keyDir),dot(kZ,keyDir))/sc,deep,inner);
      float ph=m[3].x*.37+m[3].z*.21, h=max(position.y,0.); w.xz+=(vec2(sin(seconds*1.1+ph),cos(seconds*.8+ph*1.3))+.35*vec2(sin(seconds*3.1+ph*3.+position.x*4.),cos(seconds*2.7+ph*2.+position.z*4.)))*sway*h*h*sc.y;
      wp=w.xyz; wn=normalize(mat3(m)*(Nn/(sc*sc))); puff=normalize(mat3(m)*(position-vec3(0.,.45,0.))+vec3(0.,sc.y*.12,0.)); suv=uv; vc=aColor; gl_Position=projectionMatrix*viewMatrix*w; }`;
  // the sheet of pictures of a distant plant: 12 sides x 3 heights on 6 x 6 tiles. Axes of a picture in the plant's own space, and its place on the sheet.
  const SHEET = `uniform float cR; void cardAxes(float az, float row, out vec3 r, out vec3 u, out vec3 f){ float a=az/12.*6.2831853, e=(row<.5?8.:row<1.5?34.:70.)/57.29578; r=vec3(cos(a),0.,-sin(a)); f=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e)); u=cross(f,r); }
    vec2 cardTile(vec2 q, float az, float row){ float k=row*12.+az; return (vec2(mod(k,6.),floor(k/6.+.01))+clamp(q*.5+.5,.003,.997))/6.; }`;
  const FRAG = `uniform float mBark; in vec3 wp, wn, vc, tint, puff; in vec2 suv; in float glowAmt, up, vary, deep, inner; out vec4 o; uniform float mLeaf; uniform sampler2D mBase, mNor, mArm, mEmi; uniform vec4 mCol; uniform vec3 mEmiC, mTint; uniform float mCut, mRough, mMetal, mNk, mOcc, mMix, mSat, mLift, mGlow, mTex, mTone, mShow, mSoft, mCoat, mThin, mAiry; uniform vec3 mSoftC; uniform sampler2D mDet; uniform vec4 mDetR;
    #ifdef CARD
      flat in vec3 cMid, cSc; ${CROWN} ${SHEET}
      // one picture, looked through along the ray: the depth in the picture puts each leaf where the ray really meets it. t: colour, m: normal, d: place (all times coverage), gap: how far a leaf lies behind its neighbours
      void look(float az, float row, float w, vec3 ro, vec3 rd, vec2 gx, vec2 gy, inout vec4 t, inout vec3 m, inout vec3 d, inout float gap){ if(w<.01) return; vec3 r, u, f; cardAxes(mod(az,12.),row,r,u,f); az=mod(az,12.); float fr=min(dot(rd,f),-.05), fo=dot(ro,f); vec3 at=ro-rd*(fo/fr); vec4 q=textureGrad(mNor,cardTile(vec2(dot(at,r),dot(at,u))/cR,az,row),gx,gy);
        if(q.a>.2) at=ro+rd*(((q.b/q.a*2.-1.)*cR-fo)/fr); vec2 c=vec2(dot(at,r),dot(at,u))/cR; if(max(abs(c.x),abs(c.y))>1.) return; vec2 s=cardTile(c,az,row); q=textureGrad(mNor,s,gx,gy); t+=textureGrad(mBase,s,gx,gy)*w; w*=q.a; q.xyz=q.xyz/max(q.a,.02)*2.-1.; vec4 b=textureGrad(mNor,s,gx*7.+vec2(.0016,0.),gy*7.+vec2(0.,.0016)); gap+=clamp(((b.b/max(b.a,.02))*2.-1.-q.z)*7.,-.25,1.)*w;
        m+=(r*q.x+u*q.y+f*sqrt(max(1.-dot(q.xy,q.xy),0.)))*w; d+=(r*c.x+u*c.y+f*q.z)*cR*w; }
    #endif
    void main(){ if(mShow<.999&&hash(gl_FragCoord.xy+3.)>mShow) discard; vec3 P=wp; float tall=up;
    #ifdef CARD
      // the ray through this pixel in the plant's own space; halfway between two pictures one fades into the other
      vec3 ro=camPos-cMid, rd=wp-camPos; ro=vec3(dot(ro,kX),dot(ro,kY),dot(ro,kZ))/cSc; rd=normalize(vec3(dot(rd,kX),dot(rd,kY),dot(rd,kZ))/cSc);
      vec3 d0=normalize(ro), qn=vec3(0.), pm=vec3(0.); float gap=0., A=fract(atan(d0.x,d0.z)/6.2831853)*12., az=floor(A), el=asin(clamp(d0.y,-1.,1.))*57.29578, ka=smoothstep(.3,.7,A-az), row=el<34.?0.:1., ke=el<34.?smoothstep(14.,28.,el):smoothstep(44.,60.,el); vec2 gx=dFdx(suv)/12., gy=dFdy(suv)/12., px=vec2(textureSize(mBase,0)); vec4 t=vec4(0.);
      for(int i=0;i<4;i++){ float s=float(i&1), h=float(i>>1); look(az+s,row+h,mix(1.-ka,ka,s)*mix(1.-ke,ke,h),ro,rd,gx,gy,t,qn,pm,gap); }
      float lv=.5*log2(max(max(dot(gx*px,gx*px),dot(gy*px,gy*px)),1e-8)), a=(t.a*(1.+max(0.,lv)*.12)-.42)/max(fwidth(t.a),.08)+.5; if(a<.1) discard; a=min(a,1.); pm/=max(t.a,.02);
      vec3 v=normalize(camPos-wp), n=normalize(kX*qn.x+kY*qn.y+kZ*qn.z+1e-5); float leaf=1., rough=.95, metal=0., ao=1., way, heart; vec3 base=t.rgb/max(t.a,.02);
      P=cMid+kX*(pm.x*cSc.x)+kY*(pm.y*cSc.y)+kZ*(pm.z*cSc.z); tall=clamp(pm.y+.5,0.,1.); crown(pm+vec3(0.,.5,0.),vec3(dot(kX,keyDir),dot(kY,keyDir),dot(kZ,keyDir))/cSc,way,heart); gap/=max(t.a,.02); way=max(way+gap*1.1,0.); heart=clamp(heart+gap*.6,0.,1.);
    #else
      vec4 t=texture(mBase,suv)*mCol; vec2 px=suv*vec2(textureSize(mBase,0)); float lv=.5*log2(max(max(dot(dFdx(px),dFdx(px)),dot(dFdy(px),dFdy(px))),1e-8)); float a=1.;
      if(mCut>0.){ a=(t.a*(1.+max(0.,lv)*.3)-mCut)/max(fwidth(t.a),1e-3)+.5; if(a<.1) discard; a=min(a,1.); }
      vec3 n=normalize(wn), v=normalize(camPos-wp); if(!gl_FrontFacing) n=-n; float leaf=mLeaf, way=max(deep,0.), heart=clamp(inner,0.,1.);   // at the edge of a sliver the value is extended past the triangle: below 0 the light grew without end and left white dots
     
      vec3 q0=dFdx(wp), q1=dFdy(wp); vec2 u0=dFdx(suv), u1=dFdy(suv); vec3 T=cross(q1,n)*u0.x+cross(n,q0)*u1.x, B=cross(q1,n)*u0.y+cross(n,q0)*u1.y; float len=max(dot(T,T),dot(B,B));
      if(mNk>0.&&len>0.){ vec3 nm=texture(mNor,suv).xyz*2.-1.; nm.xy*=mNk; n=normalize(mat3(T/sqrt(len),-B/sqrt(len),n)*vec3(nm.xy,max(nm.z,.15))); }
      n=normalize(mix(n,puff,leaf*.55)); vec3 arm=texture(mArm,suv).rgb; float rough=clamp(mRough*arm.g,.04,1.), metal=mMetal*arm.b; float ao=mix(1.,arm.r,mOcc);
      vec3 base=t.rgb*vc;
    #endif
      way*=1.-.88*mAiry; heart*=1.-.75*mAiry; base*=mix(1.,vary*(.5+.5*smoothstep(0.,.7,tall)),leaf*(1.-.6*mAiry)); rimK=1.-.9*leaf;   // foliage: darker inside and below, every plant a little different
      float l=dot(base,vec3(.2126,.7152,.0722)); base=mix(vec3(l),base,mSat); vec3 tn=tint.x<0.?mTint:tint; base=mix(base,tn*(l/(.22*mTone)),(tint.x<0.?mMix:max(mMix,.55))*(1.-mBark))*mLift; base=mix(base,vec3(.86,.89,.95),snowAll*smoothstep(.35,.9,n.y)*.8);
      micro=mTex>.5?clamp(-lv*.3,0.,.5):.5; if(micro>0.){ Grain gs=grain(mDet,mDetR.xy); base*=1.+micro*(mDetR.z*gs.h+.24*gs.b); n=bump(n,gs.g,micro*mDetR.w); rough=clamp(rough-micro*mDetR.w*gs.h,.04,1.); }   // where the photo runs out of pixels, drawn grain takes over
      occl=mix(1.,ao,.35)*exp(-way*(shadowOn>.5?1.1:1.7)); cavity=ao*(1.-.75*heart)*(1.-.3*min(way,1.)); soft=mSoft; softC=mSoftC; coat=mCoat; skin=gl_FrontFacing?normalize(wn):-normalize(wn); thin=mix(mThin,mix(.62,.42,smoothstep(.3,1.,mTone))*(.35+.65*tall)*(1.+.7*mAiry),leaf); if(leaf>.5) thinC=vec3(1.05,1.1,.6);
      vec3 shine=vec3(0.);
      //PAINT
      vec3 c=surf(base,rough,metal,n,P,max(glowAmt,mGlow))+shine;
      c+=texture(mEmi,suv).rgb*mEmiC*(1.+2.*light); o=vec4(fogged(c,P),a); }`;
  // One material per material of the file. kind or a full tint can replace the look; by default the object keeps its own textures.
  const FACE = { x: [1, 0], '-x': [-1, 0], z: [0, 1], '-z': [0, -1] };
  // soft (0-1): light sinks in and comes out again reddish or in softTint: fruit, bread, cheese, skin, wax, snow. coat (0-1): varnish, glaze, a wet film.
  // thin (0-1): light that comes through when it is lit from behind: a paper bag .3, a sail .25, a lampshade .4 (leaves do it by themselves).
  // airy (0-1): how easily light gets through a crown. 0 is a dense wood, dark against the sun; .8 an open tree whose leaves glow in it.
  // detail: what takes over in a close-up when the file's photo runs out of pixels: 'wood' | 'metal' | 'fibre' | 'weave' | 'turf' | 'mineral' (default: metal on metal, else mineral).
  const DETAIL = { mineral: ['dMineral', .03, .7, .3, .14], wood: ['dWood', .2, 1.6, 1.3, .5], metal: ['dMetal', .1, 1, .5, .25], fibre: ['dFibre', .05, 1.2, .4, .3], weave: ['dWeave', .1, .5, .9, .7], turf: ['dTurf', .3, 6, 1.1, .7] };
  function dress(S, M, { life = {}, tint, mix, sat = 1, lift = 1, glow = 0, sway = 0, rough, metal, soft = 0, softTint = '#ff8a5c', coat = 0, thin = 0, airy = 0, detail, plant, crown, paint, closed = false } = {}, many = false) {
    const [det, ...detR] = DETAIL[detail] || DETAIL[(metal ?? M.metal) > .5 && !M.arm ? 'metal' : 'mineral'];
    const white = solid(255, 255, 255, 255, true), u = { mBase: { value: M.base || white }, mCol: { value: new THREE.Vector4(...M.col) }, mArm: { value: M.arm || solid(255, 255, 255) }, mNor: { value: M.nor || solid(128, 128, 255) }, mEmi: { value: M.emi || white }, mEmiC: { value: V(...M.glow) },
      mAiry: { value: clamp(airy) }, mLeaf: { value: plant ?? isLeaf(M) ? 1 : 0 }, mBark: { value: crown && !(plant ?? isLeaf(M)) ? 1 : 0 }, crownK: { value: crown ? 1 : 0 }, crownAt: { value: crown ? crown.at : V() }, crownR: { value: crown ? crown.r : V(1, 1, 1) }, mTint: { value: color(tint || '#ffffff') }, mCut: { value: M.cut }, mRough: { value: rough ?? M.rough }, mMetal: { value: metal ?? M.metal }, mNk: { value: M.nor ? M.nk : 0 }, mOcc: { value: M.occ }, mMix: { value: mix ?? (tint ? 1 : 0) }, mSat: { value: sat }, mLift: { value: lift }, mGlow: { value: glow }, mSoft: { value: soft }, mSoftC: { value: color(softTint) }, mCoat: { value: coat }, mThin: { value: thin }, mDet: S.shared[det], mDetR: { value: new THREE.Vector4(...detR) }, mTex: { value: M.base ? 1 : 0 }, mTone: { value: M.base && isLeaf(M) ? toneOf(M) : 1 },   // a tint keeps its strength on leaves whose picture was darkened when the file was read
       mShow: { value: 1 }, sway: { value: sway }, gait: { value: new THREE.Vector4(0, 0, ...FACE[life.face || 'x']) }, body: { value: V(life.hinge ?? .35, life.legs ?? .3, life.four ? 1 : 0) } };
    // closed: true for a solid body without holes (a boulder, a coin): its back faces are never drawn. Lit from behind they leave a dashed white line along the outline.
    // paint: the shape of the file in another substance, a boulder of ice, a car of chocolate: { glsl, head, uniforms }. glsl runs after the photo was read and before the light falls on it.
    const P = typeof paint === 'string' ? { glsl: paint } : paint, skin = P ? FRAG.replace('//PAINT', () => '{ ' + P.glsl + '\n }').replace('void main(){', () => Object.entries(P.uniforms || {}).map(([k, v]) => 'uniform ' + (v?.isColor || v?.isVector3 ? 'vec3 ' : v?.isVector2 ? 'vec2 ' : v?.isVector4 ? 'vec4 ' : 'float ') + k + ';').join(' ') + (P.head || '') + '\n    void main(){') : FRAG;
    if (P) for (const k in P.uniforms) u[k] = { value: P.uniforms[k] };
    const mat = raw(S, skin, u, { side: closed ? THREE.FrontSide : THREE.DoubleSide, ...(many ? { defines: { MANY: 1 } } : {}), ...(M.cut ? { alphaToCoverage: true } : {}), ...(M.glass ? { transparent: true, depthWrite: false } : {}) }, VERT);
    if (M.glass) { const solid = mat.fragmentShader; mat.fragmentShader = solid.replace('o=vec4(fogged(c,P),a);', 'vec3 toEye=normalize(camPos-P); o=vec4(fogged(c,P),clamp(' + (/glass|window|lens|crystal/i.test(M.name || '') ? '(t.a>.5?.05:t.a)' : 't.a') + '+(.04+.96*pow(1.-abs(dot(n,toEye)),5.))*1.5,0.,1.));'); if (mat.fragmentShader === solid) throw new Error('glass: the line to replace is not in the shader'); }
    for (const t of [M.base, M.arm, M.nor, M.emi]) if (t) assets.pending.push(t.cinemaReady);
    if (Object.keys(life).length) mat.userData.posed = { gait: mat.uniforms.gait, body: mat.uniforms.body, glsl: POSE };   // the shadow bows and walks along
    if (M.cut && M.base) mat.userData.cutout = { map: M.base, cut: M.cut };   // leaves cast the shadow of leaves
    return mat;
  }

  // One object from the library. kit.model(S, 'tractor', { height: 2.4, at: [0, 0, 0], rotY: .6 }). size: longest side instead of
  // height. turn: [x, y, z] turns the file first (objects that lie down). part: only the nodes whose name matches. split: true
  // keeps every node as its own object, `m.part('door')` returns it (positions as in the file). tint recolours it, mix (0-1) how far.
  // hide: /glass|dust/i leaves out every part whose material name matches, with split: true also by the name of the node.
  function model(S, name, opts = {}) {
    const { height, size, at = [0, 0, 0], rotY = 0, part, turn, stretch, split = false, life = {} } = opts, R = read(name), B = build(name, { part, turn, stretch, by: size ? 'size' : 'height', together: !split });
    const g = new THREE.Group(), mats = [], left = []; for (const p of B.parts) { const M = R.materials[p.mat] || R.materials[0], called = M.name + ' ' + p.node; if (opts.hide?.test(called)) continue; left.push(called.trim()); const mat = dress(S, M, { ...opts, crown: B.crown }); mats.push(mat); const mesh = new THREE.Mesh(p.geo, mat); mesh.name = p.node; mesh.userData.library = name; mesh.userData.mat = p.mat; mesh.userData.pivot = p.pivot; if (M.glass) mesh.userData.noCast = true; g.add(mesh); }
    if (opts.hide && left.length === B.parts.length) throw new Error(`kit.model: hide ${opts.hide} matches nothing in "${name}", so nothing is hidden. It has: ${[...new Set(left)].join(', ') || 'one part without a name'}.${split ? '' : ' Single nodes have names only with split: true.'}`);
    g.scale.setScalar(size || height || 1); g.position.set(...at); g.rotation.y = rotY; S.world.add(g);
    g.part = re => { const found = g.children.filter(c => new RegExp(re, 'i').test(c.name)); if (!found.length) throw new Error('No part "' + re + '" in ' + name + ': ' + [...new Set(g.children.map(c => c.name))].join(', ')); if (found.length === 1) return found[0]; const h = new THREE.Group(); g.add(h); found.forEach(f => h.add(f)); return h; };
    // A part that turns about its own axis: a clock hand, a lid, a door, a wheel (needs split: true). The pivot is the one stored in the file, or `at`, a point
    // in shares of the model's height ([x from the middle, y from the ground, z]). Returns a group: turn it with .rotation; .point(degrees) sets a hand of a
    // clock that faces the camera (z), clockwise from twelve, whatever angle it has in the file.
    g.hinge = (re, { at } = {}) => { const found = g.children.filter(c => new RegExp(re, 'i').test(c.name)); if (!found.length) throw new Error('No part "' + re + '" in ' + name + ': ' + [...new Set(g.children.map(c => c.name))].join(', ')); const h = new THREE.Group(), p = at ? V(...at) : found[0].userData.pivot.clone(), bb = new THREE.Box3(); found.forEach(f => bb.union(f.geometry.boundingBox)); const wide = bb.getSize(V()).length() * .03 + .004;
      if (!at && !bb.clone().expandByScalar(wide).containsPoint(p)) throw new Error(name + ': the file stores no pivot for "' + re + '". Pass at: [x, y, z], in shares of the height of the model; the part reaches from ' + bb.min.toArray().map(v => +v.toFixed(3)).join(', ') + ' to ' + bb.max.toArray().map(v => +v.toFixed(3)).join(', ') + '.'); h.position.copy(p); g.add(h);
      let far = -1, rest = 0; for (const f of found) { h.add(f); f.position.sub(p); const a = f.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) - p.x, y = a.getY(i) - p.y, d = x * x + y * y; if (d > far) { far = d; rest = Math.atan2(x, y); } } }
      h.point = deg => { h.rotation.z = rest - deg * Math.PI / 180; }; return h; };
    g.set = o => { for (const m of mats) { const u = m.uniforms; if (o.show !== undefined) u.mShow.value = clamp(o.show); if (o.glow !== undefined) u.mGlow.value = o.glow; if (o.mix !== undefined) u.mMix.value = o.mix; if (o.tint) u.mTint.value.copy(color(o.tint)); if (o.lift !== undefined) u.mLift.value = o.lift; if (o.sat !== undefined) u.mSat.value = o.sat; } };
    // Animals and people: life: { face: 'x' | '-x' | 'z' | '-z' (where the file looks), hinge, legs (heights as shares), four }. pose({ bow: radians, stride: -.2 … .2 }) lets them peck, graze, nod and walk.
    g.pose = ({ bow, stride }) => { for (const m of mats) { const v = m.uniforms.gait.value; if (bow !== undefined) v.x = bow; if (stride !== undefined) v.y = stride; } };
    // The tip of the beak, muzzle or outstretched hand as a world point, wherever the pose has moved it: something held there follows.
    const lead = () => once('tip:' + [name, part, turn, size ? 's' : 'h', life.face], () => { const f = FACE[life.face || 'x'], top = V(-1e9, 0, 0); let far = -1e9; for (const p of B.parts) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > (life.hinge ?? .35)) { const d = a.getX(i) * f[0] + a.getZ(i) * f[1]; if (d > far) { far = d; top.set(a.getX(i), a.getY(i), a.getZ(i)); } } } return top; });
    g.mouth = () => { const q = lead(), k = mats[0].uniforms.gait.value, h = life.hinge ?? .35, t = clamp((q.y - h + .12) / .34), w = k.x * t * t * (3 - 2 * t), c = Math.cos(w), s = Math.sin(w), a = q.x * k.z + q.z * k.w, y = q.y - h, f = a * c + y * s - a; g.updateMatrixWorld(); return g.localToWorld(V(q.x + k.z * f, y * c - a * s + h, q.z + k.w * f)); };
    // Lamps, lanterns, candles: where the light sits and where the shade opens. The bulb is the part or material called light, bulb, flame … (or `re`);
    // the opening is the mean of all directions that leave the file from there, the angle how much of the sphere is free.
    g.bulb = re => { const q = once('bulb:' + [name, assets.assetKey ? assets.assetKey(name) : '', part, turn, size ? 's' : 'h', split, re], () => {
        const want = re ? new RegExp(re, 'i') : /bulb|light(?!house)|flame|filament|wick|emissi|glow|\bled\b/i, named = f => B.parts.filter(p => want.test(f(p))), some = l => l.length && l.length < B.parts.length ? l : null, M = p => R.materials[p.mat] || {};
        const lit = some(named(p => M(p).name || '')) || some(named(p => p.node)) || some(B.parts.filter(p => M(p).emi || Math.max(...(M(p).glow || [0])) > 0));
        if (!lit) throw new Error('No bulb found in ' + name + '. Name its part or material (bulb: "regex"): ' + [...new Set(B.parts.map(p => p.node + ' / ' + (M(p).name || '?')))].join(', ') + '. Or place the lamp by hand with "at".');
        const box = new THREE.Box3(), c = V(), free = V(), A = V(), e1 = V(), e2 = V(), h = V(), s = V(), qv = V(), d = V(); lit.forEach(p => box.union(p.geo.boundingBox)); box.getCenter(c); const N = 160, open = new Float64Array(N).fill(Infinity), dirs = Array.from({ length: N }, (_, i) => { const y = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; });
        for (const p of B.parts) { if (lit.includes(p) || M(p).glass) continue; const P = p.geo.attributes.position, I = p.geo.index;
          for (let t = 0; t < I.count; t += 3) { A.fromBufferAttribute(P, I.getX(t)); e1.fromBufferAttribute(P, I.getX(t + 1)).sub(A); e2.fromBufferAttribute(P, I.getX(t + 2)).sub(A); s.copy(c).sub(A); qv.crossVectors(s, e1); const far = e2.dot(qv);
            for (let i = 0; i < N; i++) { d.set(...dirs[i]); h.crossVectors(d, e2); const det = e1.dot(h); if (Math.abs(det) < 1e-12) continue; const u = s.dot(h) / det; if (u < 0 || u > 1) continue; const v = d.dot(qv) / det; if (v < 0 || u + v > 1 || far / det < 1e-5) continue; if (far / det < open[i]) open[i] = far / det; } } }
        let n = 0; dirs.forEach((k, i) => { if (open[i] === Infinity) { free.x += k[0]; free.y += k[1]; free.z += k[2]; n++; } }); const lean = free.length() / Math.max(1, n), walls = [...open].filter(isFinite).sort((a, b) => a - b);   // rim: how far the shade is from the bulb
        return { c, rim: n < N * .85 && walls.length ? walls[Math.floor(walls.length * .85)] : 0, dir: n && lean > .3 ? free.normalize() : null, angle: Math.max(20, Math.min(80, Math.acos(1 - 2 * n / N) * 180 / Math.PI)), mats: lit.map(p => p.mat) }; });
      g.updateWorldMatrix(true, false); const at = g.localToWorld(q.c.clone()), dir = q.dir && q.dir.clone().transformDirection(g.matrixWorld);
      return { at: at.toArray(), dir: dir && dir.toArray(), angle: q.angle, rim: q.rim * g.scale.y, glow: v => g.children.forEach(m => { if (m.isMesh && q.mats.includes(m.userData.mat)) m.material.uniforms.mGlow.value = v; }) }; };
    g.box = B.size.clone().multiplyScalar(size || height || 1);   // width, height, depth; min and max as in a Box3, seen from the foot of the thing
    g.box.min = V(-g.box.x / 2, 0, -g.box.z / 2); g.box.max = V(g.box.x / 2, g.box.y, g.box.z / 2); g.names = R.names; return g;
  }

  // Names that differ only in their material suffix belong to one version ('tree4_bark_0', 'tree4_leaves_0' -> 'tree4').
  const splitNames = names => { const stem = n => n.replace(/[_ .-]*(bark|leaves|leaf|trunk|branch(es)?|stem|needles?|crown|foliage)?[_ .-]*(LOD)?\d*$/i, ''); return [...new Set(names.map(stem))].map(s => '^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); };
  const rawHeight = (name, k) => { const re = new RegExp(k, 'i'), box = new THREE.Box3(), v = V(); for (const n of read(name).nodes) if (re.test(n.name)) for (const p of n.parts) for (let i = 0; i < p.pos.length; i += 3) box.expandByPoint(v.set(p.pos[i], p.pos[i + 1], p.pos[i + 2]).applyMatrix4(n.matrix)); return Math.max(1e-6, box.max.y - box.min.y); };
  // The versions in a file. A part without leaves that stands inside a part with leaves is its trunk and no version of its own: a file that calls
  // them 'Leavs' and 'Trank' used to plant bare poles between the crowns.
  const versions = name => once('versions:' + (assets.assetKey ? assets.assetKey(name) : name), () => { const R = read(name), v = V(), c = V();
    const kinds = splitNames(R.names).map(k => { const re = new RegExp(k, 'i'), box = new THREE.Box3(); let leaf = false; for (const n of R.nodes) if (re.test(n.name)) for (const p of n.parts) { leaf = leaf || isLeaf(R.materials[p.mat] || R.materials[0]); for (let i = 0; i < p.pos.length; i += 3) box.expandByPoint(v.set(p.pos[i], p.pos[i + 1], p.pos[i + 2]).applyMatrix4(n.matrix)); } return { k, box, leaf }; });
    const green = kinds.filter(q => q.leaf), rest = kinds.filter(q => { if (q.leaf) return false; q.box.getCenter(c); const home = green.find(g => c.x > g.box.min.x && c.x < g.box.max.x && c.z > g.box.min.z && c.z < g.box.max.z); if (home) home.k += '|' + q.k; return !home; });
    return [...green, ...rest].map(q => q.k); });
  const has = name => (assets.assetKey ? assets.assetKey(name) !== name : false);

  // Many of the same object, drawn in one go. places: [[x, y, z, rotY?, scale?], ...]. apply(i => ({ s, h, y, at, rotY, lean, quat, tint, glow }))
  // changes single ones (s: scale, h: extra height, 0 hides). far: distance from which copies are drawn as pictures (default for more
  // than 120 copies: 7 heights; 0 = never). vary: random spread of size and turn so no two look copied.
  function models(S, name, places, opts = {}) {
    const { height, size, part, turn, stretch, vary = .15, variants } = opts;
    if (variants) {   // a file with several versions side by side (three grasses, two trees): every place gets one of them
      const kinds = Array.isArray(variants) ? variants : versions(name), tall = kinds.map(k => rawHeight(name, k)), top = Math.max(...tall), sets = kinds.map(() => []); places.forEach((p, i) => sets[(i * 7 + (i >> 3)) % kinds.length].push(i));
      const all = kinds.map((k, j) => models(S, name, sets[j].map(i => places[i]), { ...opts, part: k, variants: null, height: (height || 1) * tall[j] / top, size: undefined })), g = new THREE.Group(); all.forEach(a => g.add(a.mesh)); S.world.add(g);
      return { mesh: g, count: places.length, box: all[tall.indexOf(top)].box, apply: fn => all.forEach((a, j) => a.apply(fn && (n => fn(sets[j][n])))), set: o => all.forEach(a => a.set(o)) };
    }
    const R = read(name), B = build(name, { part, turn, stretch, by: size ? 'size' : 'height' }), n = places.length, unit = size || height || 1;
    const tints = new Float32Array(n * 3).fill(-1), glows = new Float32Array(n), aT = new THREE.InstancedBufferAttribute(tints, 3), aG = new THREE.InstancedBufferAttribute(glows, 1), g = new THREE.Group(), meshes = []; let shared = null;
    for (const p of B.parts) { const M = R.materials[p.mat] || R.materials[0]; if (opts.hide?.test(M.name + ' ' + p.node)) continue; const geo = new THREE.BufferGeometry(); for (const k in p.geo.attributes) geo.setAttribute(k, p.geo.attributes[k]); geo.setIndex(p.geo.index); geo.setAttribute('aTint', aT); geo.setAttribute('aGlow', aG);
      const mesh = new THREE.InstancedMesh(geo, dress(S, M, { ...opts, crown: B.crown, mix: opts.mix ?? (opts.tint ? 1 : 0) }, true), n); mesh.frustumCulled = false; mesh.userData.library = name; if (M.glass) mesh.userData.noCast = true; if (shared) mesh.instanceMatrix = shared; else shared = mesh.instanceMatrix; g.add(mesh); meshes.push(mesh); }
    S.world.add(g); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), L = new THREE.Quaternion(), P = V(), Sc = V(), Y = V(0, 1, 0), X = V(1, 0, 0), cols = new Map(), rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const far = size ? 0 : opts.far === undefined ? (n > 120 ? unit * 7 : 0) : opts.far, D = far ? distance(S, name, part, meshes, [shared, aT, aG], n, far, { ...opts, height: unit, crown: B.crown }) : null; if (D) g.add(D.cards);
    const apply = fn => { for (let i = 0; i < n; i++) { const r = fn ? fn(i) || {} : {}, p = r.at || places[i], s = (r.s ?? 1) * (places[i][4] ?? 1) * unit * (1 + (rnd(i) - .5) * 2 * vary);
        if (r.quat) Q.set(...r.quat); else Q.setFromAxisAngle(Y, r.rotY ?? places[i][3] ?? (vary > 0 ? rnd(i + .5) * 6.283 : 0)); if (r.lean) Q.multiply(L.setFromAxisAngle(X, r.lean)); P.set(p[0], p[1] + (r.y ?? 0), p[2]); Sc.set(s, Math.max(1e-5, s * (r.h ?? 1)), s); if (s < 1e-5) Sc.setScalar(1e-5); M4.compose(P, Q, Sc); meshes[0].setMatrixAt(i, M4);
        if (r.tint) { let c = cols.get(r.tint); if (!c) cols.set(r.tint, c = color(r.tint)); tints[i * 3] = c.r; tints[i * 3 + 1] = c.g; tints[i * 3 + 2] = c.b; } else tints[i * 3] = -1; glows[i] = r.glow ?? 0; }
      shared.needsUpdate = true; aT.needsUpdate = true; aG.needsUpdate = true; if (D) D.changed(); };
    apply(); return { mesh: g, apply, count: n, box: B.size.clone().multiplyScalar(unit), set: o => [...meshes, ...(D ? [D.cards] : [])].forEach(m => { const u = m.material.uniforms; if (o.mix !== undefined) u.mMix.value = o.mix; if (o.show !== undefined) u.mShow.value = o.show; if (o.sway !== undefined) u.sway.value = o.sway; if (u.gait && o.bow !== undefined) u.gait.value.x = o.bow; if (u.gait && o.stride !== undefined) u.gait.value.y = o.stride; }) };
  }

  // Far away, a plant is a picture of itself: the model is photographed once from 12 sides and 3 heights (colour, normals and depth), and
  // every distant copy looks through the picture that fits the view. The depth puts each leaf back in its place, so crowns stay round, shade
  // themselves and glide past each other. A forest of ten thousand trees costs two triangles each.
  const CARD_AT = `precision highp float; in vec3 position; in mat4 instanceMatrix; uniform mat4 viewMatrix, projectionMatrix;`;
  const CARD_VERT = CARD_AT + `in vec3 aTint; in float aGlow; uniform vec3 camPos; uniform float cR; out vec3 wp, wn, vc, tint, puff; out vec2 suv; out float glowAmt, up, vary, deep, inner; out vec3 kP, kN; flat out vec3 kX, kY, kZ, cMid, cSc;
    void main(){ mat4 m=instanceMatrix; cSc=max(vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)),1e-6); kX=m[0].xyz/cSc.x; kY=m[1].xyz/cSc.y; kZ=m[2].xyz/cSc.z; cMid=(m*vec4(0.,.5,0.,1.)).xyz;
      vec3 d=camPos-cMid; float D=max(length(d),1e-4), R=cR*max(cSc.x,cSc.y); d/=D; vec3 r=cross(vec3(0.,1.,0.),d); r=dot(r,r)>1e-8?normalize(r):vec3(1.,0.,0.); float wide=1./sqrt(max(1.-R*R/(D*D),.2)); wp=cMid+(r*position.x+cross(d,r)*position.y)*R*wide;
      suv=position.xy*wide; deep=inner=0.; up=.5; wn=puff=d; vc=vec3(1.); tint=aTint; glowAmt=aGlow; vary=.8+.4*fract(sin(dot(m[3].xz,vec2(12.9898,78.233)))*43758.5453); kP=wp; kN=vec3(0.,1.,0.); gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`;
  // what the sun sees of it: the picture that looks towards the light
  const CARD_SHADE = CARD_AT + `uniform vec3 keyDir; ${SHEET} out vec2 suv; void main(){ mat4 m=instanceMatrix; vec3 sc=max(vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)),1e-6), o=normalize(vec3(dot(m[0].xyz,keyDir)/sc.x,dot(m[1].xyz,keyDir)/sc.y,dot(m[2].xyz,keyDir)/sc.z)), r, u, f; float az=mod(floor(atan(o.x,o.z)/6.2831853*12.+.5),12.), el=asin(clamp(o.y,-1.,1.))*57.29578, row=el<21.?0.:el<52.?1.:2.;
      cardAxes(az,row,r,u,f); suv=cardTile(position.xy,az,row); gl_Position=projectionMatrix*viewMatrix*m*vec4((r*position.x+u*position.y)*cR+vec3(0.,.5,0.),1.); }`;
  // near: at how many heights of distance the picture takes over; the closer that is, the finer it has to be
  function photograph(name, part, turn, near, stretch) {
    const R = read(name), B = build(name, { part, turn, stretch }), s = B.size, r = Math.hypot(Math.max(s.x, s.z) / 2, .5) * 1.02, T = Math.min(384, Math.max(192, Math.ceil(1080 * 2 * r / (near * .57) / 64) * 64)), key = 'card:' + [assets.assetKey ? assets.assetKey(name) : name, part, turn, T, stretch];
    return once(key, () => { const mk = () => { const t = gfx.target({ w: T * 6, h: T * 6, depth: true, mips: true, type: THREE.UnsignedByteType }); t.texture.anisotropy = 2; return t; }, col = mk(), nor = mk(), shoot = () => {
        const cam = new THREE.OrthographicCamera(-r, r, r, -r, .01, r * 4 + 2), scene = new THREE.Scene(), front = V(), one = (M, normals) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { t: { value: M.base || solid(255, 255, 255, 255, true) }, c: { value: new THREE.Vector4(...M.col) }, cut: { value: M.cut }, leaf: { value: isLeaf(M) ? .55 : 0 }, w: { value: normals ? 1 : 0 }, F: { value: front }, R: { value: r } },
          vertexShader: 'precision highp float; in vec3 position,normal,aColor; in vec2 uv; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform vec3 F; uniform float R; out vec3 n,k,q; out vec2 u; out float d; void main(){ n=normal; k=aColor; u=uv; d=dot(position-vec3(0.,.5,0.),F)/R; q=normalize(position-vec3(0.,.45,0.)+vec3(0.,.12,0.)); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }',
          fragmentShader: 'precision highp float; in vec3 n,k,q; in vec2 u; in float d; out vec4 o; uniform sampler2D t; uniform vec4 c; uniform mat4 viewMatrix; uniform float cut,w,leaf; void main(){ vec4 a=texture(t,u)*c; if(cut>0.&&a.a<cut) discard; vec3 m=normalize(n); if(!gl_FrontFacing) m=-m; m=mat3(viewMatrix)*normalize(mix(m,q,leaf)); m.xy/=max(length(vec3(m.xy,max(m.z,0.))),1e-4); o=w>.5?vec4(vec3(m.xy,d)*.5+.5,1.):vec4(a.rgb*k,1.); }' });
        const list = B.parts.map(p => { const M = R.materials[p.mat] || R.materials[0], mesh = new THREE.Mesh(p.geo, one(M, false)); mesh.userData.pair = [mesh.material, one(M, true)]; scene.add(mesh); return mesh; });
        [col, nor].forEach((t, pass) => { list.forEach(m => { m.material = m.userData.pair[pass]; }); t.viewport.set(0, 0, T * 6, T * 6); t.scissorTest = false; gfx.r.setRenderTarget(t); gfx.r.setClearColor(0, 0); gfx.r.clear(); t.scissorTest = true; const pics = t.texture.generateMipmaps;
          for (let k = 0; k < 36; k++) { const az = k % 12 / 12 * Math.PI * 2, e = [8, 34, 70][Math.floor(k / 12)] / 57.29578; front.set(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)); cam.position.copy(front).multiplyScalar(r * 2 + 1).add(V(0, .5, 0)); cam.lookAt(0, .5, 0); cam.updateMatrixWorld();
            const x = k % 6 * T, y = Math.floor(k / 6) * T; t.texture.generateMipmaps = pics && k === 35; t.viewport.set(x, y, T, T); t.scissor.set(x, y, T, T); gfx.r.setRenderTarget(t); gfx.r.render(scene, cam); }
          t.viewport.set(0, 0, T * 6, T * 6); t.scissorTest = false; });
        gfx.r.setRenderTarget(null); list.forEach(m => m.userData.pair.forEach(x => x.dispose())); };
      return { col, nor, r, shoot, done: false }; });
  }
  // Shows copies nearer than `far` as models and the others as pictures. Runs once per frame from kit.tick.
  function distance(S, name, part, meshes, attrs, n, far, opts) {
    const P = photograph(name, part, opts.turn, far / (opts.height || 1), opts.stretch), quad = new THREE.PlaneGeometry(2, 2), iM = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16), iT = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3), iG = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); quad.setAttribute('aTint', iT); quad.setAttribute('aGlow', iG);
    const M = dress(S, { base: null, col: [1, 1, 1, 1], arm: null, rough: 1, metal: 0, occ: 0, nor: null, nk: 0, emi: null, glow: [0, 0, 0], cut: .4, glass: false }, opts, true); M.defines = { MANY: 1, CARD: 1 }; M.vertexShader = CARD_VERT; M.uniforms.mBase.value = P.col.texture; M.uniforms.mNor.value = P.nor.texture; M.uniforms.cR = { value: P.r }; M.uniforms.mLeaf.value = 1; M.userData.cutout = null; M.uniforms.mTex.value = 1; M.uniforms.mTone.value = Math.min(1, ...read(name).materials.filter(q => q.base && isLeaf(q)).map(toneOf)); M.userData.card = { vertex: CARD_SHADE, uniforms: M.uniforms }; M.side = THREE.DoubleSide;
    const cards = new THREE.InstancedMesh(quad, M, n); cards.instanceMatrix = iM; cards.frustumCulled = false; cards.userData.library = name;
    if (!P.queued) { P.queued = true; assets.after.push(P.shoot); }
    const all = attrs.map(a => a.array.slice()), at = V(), was = V(1e9, 0, 0); let stale = true;
    const sort = () => { let a = 0, b = 0; const [m, t, g] = all, f2 = far * far; for (let i = 0; i < n; i++) { const o = i * 16, dx = m[o + 12] - at.x, dy = m[o + 13] - at.y, dz = m[o + 14] - at.z, near = dx * dx + dy * dy + dz * dz < f2, k = near ? a++ : b++, to = near ? attrs : [iM, iT, iG];
        for (let j = 0; j < 16; j++) to[0].array[k * 16 + j] = m[o + j]; for (let j = 0; j < 3; j++) to[1].array[k * 3 + j] = t[i * 3 + j]; to[2].array[k] = g[i]; }
      meshes.forEach(q => { q.count = a; q.visible = a > 0; }); cards.count = b; cards.visible = b > 0; for (const [l, c] of [[attrs, a], [[iM, iT, iG], b]]) l.forEach(x => { x.clearUpdateRanges(); x.addUpdateRange(0, c * x.itemSize); x.needsUpdate = true; }); };
    (S.lods || (S.lods = [])).push(cam => { at.copy(cam); if (!stale && at.distanceToSquared(was) < (far * .02) ** 2) return; was.copy(at); stale = false; sort(); });
    return { cards, changed() { attrs.forEach((x, i) => { all[i].set(x.array); }); stale = true; }, before() { attrs.forEach((x, i) => { x.array.set(all[i]); }); } };
  }

  // Scanned surfaces (get-surface): colour and slope/height pictures. stack() packs several into one texture array for the terrain.
  const pixels = async (url, N) => { const b = bytesOf(url), img = await createImageBitmap(new Blob([b], { type: url.slice(5, url.indexOf(';')) }), { colorSpaceConversion: 'none' }), c = new OffscreenCanvas(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, N, N); return g.getImageData(0, 0, N, N).data; };
  function stack(names, N = 1024) {
    return once('stack:' + names.map(n => n && (assets.assetKey ? assets.assetKey(n) : n)).join(), () => {
      const make = srgb => { const t = new THREE.DataArrayTexture(new Uint8Array(N * N * 4 * names.length).fill(128), N, N, names.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = ANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const col = make(true), nor = make(false), mean = names.map(() => V(.2, .2, .2));
      const ready = Promise.all(names.map(async (n, i) => { const [a, b] = await Promise.all([pixels(assets.asset(n), N), pixels(assets.asset(n + '-n'), N)]); col.image.data.set(a, i * N * N * 4); nor.image.data.set(b, i * N * N * 4);
        const m = V(), lin = x => Math.pow(x / 255, 2.2); let k = 0; for (let p = 0; p < a.length; p += 4 * 97) { m.x += lin(a[p]); m.y += lin(a[p + 1]); m.z += lin(a[p + 2]); k++; } mean[i].copy(m.multiplyScalar(1 / k)); })).then(() => { col.needsUpdate = true; nor.needsUpdate = true; });
      return { col, nor, mean, ready };
    });
  }
  // GLSL for a scanned surface: scan(layer, position in metres, its derivatives, metres per tile) gives colour relative to its mean, slope and height.
  // Two tiles with shifting offsets hide the repeat; from far away larger steps take over at falling strength (see kLevels).
  const SCAN = `uniform highp sampler2DArray sCol, sNor; uniform vec3 sMean[LAYERS];
    struct Scan { vec3 c; vec2 g; float h; };
    void scanStep(int L, vec2 p, vec2 dx, vec2 dy, float w, inout Scan s){ float k=noise(p*.31+float(L)*7.)*6., i=floor(k), f=k-i; vec2 oa=sin(vec2(3.,7.)*i+1.3), ob=sin(vec2(3.,7.)*(i+1.)+1.3);
      vec4 a=textureGrad(sNor,vec3(p+oa,L),dx,dy), b=textureGrad(sNor,vec3(p+ob,L),dx,dy); f=smoothstep(.2,.8,f+(b.b-a.b)*.35); vec4 n=mix(a,b,f); vec3 c=mix(textureGrad(sCol,vec3(p+oa,L),dx,dy).rgb,textureGrad(sCol,vec3(p+ob,L),dx,dy).rgb,f);
      s.c+=(c/sMean[L]-1.)*w; s.g+=vec2(n.x*2.-1.,1.-n.y*2.)*w;   // pictures run downwards
      s.h+=(n.z-.5)*w; }
    // F: the layer that takes over from far away (an aerial photo, sizeF metres wide); the same as L if there is none
    Scan scan2(int L, float size, int F, float sizeF, vec2 p, vec2 dx, vec2 dy){ float x=length(dx), y=length(dy), fp=max(min(x,y),max(x,y)*.125), T=max(fp*520.,size)/size, lv=log2(T)/1.8, i=floor(lv), f=smoothstep(0.,1.,lv-i), k=pow(1./T,.2);
      Scan s=Scan(vec3(1.),vec2(0.),0.); for(int j=0;j<2;j++){ float w=k*(j==0?1.-f:f); if(w<.02) continue; float st=i+float(j); bool far=st>.5&&F!=L; float z=far?exp2(-1.8*(st-1.))/sizeF:exp2(-1.8*st)/size; scanStep(far?F:L,p*z+st*.37,dx*z,dy*z,far?min(w*1.5,1.):w,s); }
      s.c=max(s.c,0.); return s; }
    Scan scan(int L, vec2 p, vec2 dx, vec2 dy, float size){ return scan2(L,size,L,size,p,dx,dy); }
`;
  // The same functions without a photograph, for a painted world (kit.stage({ painted: true })): broad flat dabs of colour. Their size follows the picture, so that the ground
  // at your feet and a slope far away are painted with the same brush. Lighter dabs are warmer, darker ones cooler; rock is painted in strata.
  const PAINT = `struct Scan { vec3 c; vec2 g; float h; };
    const vec3 sMean[6]=vec3[6](vec3(.19,.21,.09),vec3(.22,.15,.09),vec3(.45,.35,.18),vec3(.27,.25,.22),vec3(.80,.83,.88),vec3(.20,.22,.10));
    float dabs(vec2 q){ q+=.45*vec2(noise(q*1.3+3.),noise(q*1.3+8.)); float a=(noise(q)*.62+noise(q*2.3+5.)*.38-.5)*1.7+.5, i=floor(a*4.), f=a*4.-i; return clamp((i+smoothstep(.30,.70,f))/4.,0.,1.); }
    Scan scan2(int L, float size, int F, float sizeF, vec2 p, vec2 dx, vec2 dy){ float x=length(dx), y=length(dy), fp=max(min(x,y),max(x,y)*.2), lv=log2(max(fp*24.,size*.10)), i=floor(lv), f=smoothstep(.2,.8,lv-i); vec2 k=L==3?vec2(.34,1.25):vec2(1.); float o=float(L)*17.;
      float a=mix(dabs(p*k*exp2(-i)+o),dabs(p*k*exp2(-i-1.)+o+3.),f); return Scan(mix(vec3(.74,.82,.92),vec3(1.26,1.18,1.02),a),vec2(0.),(a-.5)*.7); }
    Scan scan(int L, vec2 p, vec2 dx, vec2 dy, float size){ return scan2(L,size,L,size,p,dx,dy); }
`;
  const scanUniforms = K2 => ({ sCol: { value: K2.col }, sNor: { value: K2.nor }, sMean: { value: K2.mean } });
  // A material from one scanned surface for floors, walls, tables and paths. size: metres (world units) per tile.
  // mirror: true for a polished floor (terrazzo, stone, wet asphalt, varnished wood): it shows the scene, the smaller `rough` the clearer. coat (0-1): varnish.
  function surface(S, name, { size = 2, tint, mix = 0, lift = 1, rough = .8, relief = 1, turn = 0, coat: varnish = 0, mirror = false, level = 0 } = {}) {
    if (mirror) K.mirror(S, { level });
    const T = stack([name]); assets.pending.push(T.ready); const co = Math.cos(turn), si = Math.sin(turn);
    const m = raw(S, SCAN.replace('LAYERS', '1') + `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 tintC; uniform float sSize, tintK, liftK, roughK, reliefK, coatK; uniform vec4 spin;
      void main(){ vec3 n=normalize(wn), w=pow(abs(kN),vec3(6.)); if(!gl_FrontFacing) n=-n; bool X=w.x>w.y&&w.x>w.z, Y=w.y>=w.x&&w.y>w.z; vec2 p=X?kP.zy:Y?kP.xz:kP.xy; p=mat2(spin.x,spin.y,spin.z,spin.w)*p; Scan s=scan(0,p,dFdx(p),dFdy(p),sSize); vec2 g=s.g*mat2(spin.x,spin.y,spin.z,spin.w);
        vec3 G=X?vec3(0.,g.y,g.x):Y?vec3(g.x,0.,g.y):vec3(g.x,g.y,0.); micro=0.; n=normalize(n+(kX*G.x+kY*G.y+kZ*G.z)*reliefK*vec3(1.,1.,1.)); vec3 b=mix(sMean[0],tintC,tintK)*s.c*liftK; occl=1.-.25*clamp(-s.h*2.,0.,1.);
        coat=coatK; skin=normalize(wn); if(!gl_FrontFacing) skin=-skin; cavity=1.-.35*clamp(-s.h*2.,0.,1.); float rg=clamp(roughK*(1.-.35*s.h),.05,1.); ${mirror ? 'if(n.y>.5) seen=mirrored(wp,n,coat>.05?.12:rg);' : ''} vec3 c=surf(b,rg,0.,n,wp,0.); o=vec4(fogged(c,wp),1.); }`,
      { ...scanUniforms(T), sSize: { value: size }, tintC: { value: color(tint || '#888888') }, tintK: { value: tint ? mix || 1 : 0 }, liftK: { value: lift }, roughK: { value: rough }, reliefK: { value: relief }, coatK: { value: varnish }, spin: { value: new THREE.Vector4(co, si, -si, co) } }); m.userData.mirror = mirror; return m;
  }
  // Open ground that reaches the horizon: asphalt, concrete, soil, sand, a car park, an apron, a market square. One scanned surface, but never one flat
  // colour: large stains, damp patches, puddles that mirror sky and things, painted lines that are worn. wet: 0 dry, .3 after a shower, .6 after the rain.
  // pool: size of the puddles. marks: painted lines [x0, z0, x1, z1, width, colour]. Adds the mesh to the scene and returns it.
  function ground(S, name, { size = 4, tint, mix = 1, lift = 1, rough = .9, relief = 1, stain = 1, wet = 0, pool = 8, seed = 1, marks = [], paint = '#e9e4d6', wear = .5, level = 0, span = 3000 } = {}) {
    if (typeof name !== 'string') throw new Error('kit.ground: name a scanned surface, for example kit.ground(S, "concrete", { wet: .4 }).');
    if (wet > 0) K.mirror(S, { level });
    const T = stack([name]), M = marks.slice(0, 16); assets.pending.push(T.ready);
    const m = raw(S, SCAN.replace('LAYERS', '1') + `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 tintC; uniform float gSize, tintK, liftK, roughK, reliefK, stainK, wetK, poolK, seedK, wearK, markN; uniform vec4 markA[16], markB[16];
      void main(){ vec2 p=wp.xz, dx=dFdx(p), dy=dFdy(p); float px=max(length(dx),length(dy)); Scan s=scan(0,p,dx,dy,gSize); micro=0.; occl=1.; float far=clamp(px/(poolK*.35),0.,1.);
        float big=fbm(p/41.+seedK*3.1)*.62+fbm(p/9.7+seedK*7.3)*.38; vec3 b=mix(sMean[0],tintC,tintK)*s.c*liftK*mix(1.,mix(.58,1.34,smoothstep(.3,.68,big)),stainK); vec2 g=s.g*reliefK; float rg=clamp(roughK*(1.-.35*s.h),.08,1.);
        for(int i=0;i<16;i++){ if(float(i)>=markN) break; vec4 a=markA[i], c=markB[i]; vec2 q=p-a.xy, d=a.zw-a.xy; float L=max(length(d),1e-3); d/=L; vec2 e=vec2(abs(dot(q,d)-L*.5)-L*.5,abs(dot(q,vec2(-d.y,d.x)))-c.x*.5); float on=1.-smoothstep(-px*.5,px*.5,max(e.x,e.y)); if(on<.004) continue;
          float gone=smoothstep(.62-.5*wearK,.95-.5*wearK,fbm(p*1.7+seedK)*.7+.3*fbm(p*11.)-s.h*.35); b=mix(b,c.yzw*(.8+.2*s.c),on*(1.-gone*.85)); }
        float w=0., damp=0.; if(wetK>0.){ float lay=fbm(p/poolK+seedK*5.7)*.86+fbm(p/(poolK*.21)+seedK)*.14+s.h*.05, lim=mix(.3,.62,wetK), soft=max(.007,length(vec2(dFdx(lay),dFdy(lay)))*1.1)+far*.1; w=1.-smoothstep(lim-soft,lim+soft,lay); damp=1.-smoothstep(lim,lim+.13,lay); }
        b*=1.-.5*damp; b=mix(b,b*.3+vec3(.004,.006,.007),w); g*=(1.-w)*(1.-.45*damp); rg=mix(mix(rg,.42,damp),.045,w); if(w>.01){ vec2 r=p*1.6+seconds*vec2(.21,.13); g+=w*(1.-far)*.012*vec2(noise(r)-.5,noise(r+7.)-.5); }
        vec3 n=normalize(vec3(g.x,1.,g.y)); cavity=1.-.35*clamp(-s.h*2.,0.,1.)*(1.-w); if(damp>.02) { seen=mirrored(wp,n,rg); seen.a*=smoothstep(.02,.4,damp); }
        o=vec4(fogged(surf(b,rg,0.,n,wp,0.),wp),1.); }`,
      { ...scanUniforms(T), gSize: { value: size }, tintC: { value: color(tint || '#888888') }, tintK: { value: tint ? mix : 0 }, liftK: { value: lift }, roughK: { value: rough }, reliefK: { value: relief }, stainK: { value: stain }, wetK: { value: wet }, poolK: { value: pool }, seedK: { value: seed }, wearK: { value: wear }, markN: { value: M.length },
        markA: { value: Array.from({ length: 16 }, (_, i) => new THREE.Vector4(...(M[i] || [0, 0, 0, 0]).slice(0, 4))) }, markB: { value: Array.from({ length: 16 }, (_, i) => { const c = color(M[i]?.[5] || paint); return new THREE.Vector4(M[i]?.[4] ?? .15, c.r, c.g, c.b); }) } });
    m.userData.mirror = wet > 0; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(span, span), m); mesh.rotation.x = -Math.PI / 2; mesh.position.y = level; mesh.userData.noCast = true; S.world.add(mesh); return mesh;
  }
  // Several scanned surfaces on one ground, mixed by your own rule. body is GLSL: it reads wp, p (wp.xz), dx, dy, calls
  // scan(layer, p, dx, dy, tileSize) -> { c: colour relative to the mean, g: slope, h: height } with sMean[layer] and sets b (colour), g (slope), rough.
  function layers(S, names, body, uniforms = {}) {
    const T = stack(names); assets.pending.push(T.ready);
    return raw(S, SCAN.replace('LAYERS', String(names.length)) + `in vec3 wp, wn; in vec2 suv; out vec4 o; ${uniforms.glsl || ''}
      void main(){ vec3 n=normalize(wn); vec2 p=wp.xz, dx=dFdx(p), dy=dFdy(p), g=vec2(0.); vec3 b=vec3(.4); float rough=.95, glow=0.; ${body}
        micro=0.; n=normalize(n+vec3(g.x,0.,g.y)); o=vec4(fogged(surf(b,rough,0.,n,wp,glow),wp),1.); }`,
      { ...scanUniforms(T), ...(uniforms.values || {}) });
  }
  // waterline(obj, share): the height at which `share` of the volume of a closed body lies above. Put this height on the water and the picture is right by itself: ice .105, wood .4.
  function waterline(obj, share) {
    const T = [], v = V(); obj.updateMatrixWorld(true);
    obj.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position, ix = m.geometry.index; for (let i = 0, n = ix ? ix.count : p.count; i < n; i++) { v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld); T.push(v.x, v.y, v.z); } });
    let lo = Infinity, hi = -Infinity; for (let i = 1; i < T.length; i += 3) { lo = Math.min(lo, T[i]); hi = Math.max(hi, T[i]); }
    // each triangle stands on a column down to the level; columns of the lower side count against those of the upper side
    const above = h => { let s = 0; for (let i = 0; i < T.length; i += 9) s += ((T[i + 5] - T[i + 2]) * (T[i + 6] - T[i]) - (T[i + 3] - T[i]) * (T[i + 8] - T[i + 2])) * (Math.max(T[i + 1] - h, 0) + Math.max(T[i + 4] - h, 0) + Math.max(T[i + 7] - h, 0)) / 6; return s; };
    const all = above(lo - 1); let a = lo, b = hi; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (above(m) / all > share) a = m; else b = m; } return (a + b) / 2;
  }
  return { model, models, waterline, surface, ground, layers, stack, has, SCAN, PAINT, scanUniforms, readModel: read };
}
