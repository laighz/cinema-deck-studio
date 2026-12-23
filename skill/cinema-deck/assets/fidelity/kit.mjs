// Scene kit for new scenes in the reference renderer, available as ctx.kit.
// It carries the reference look (palette, key/fill/rim light, height fog, atmosphere, dust,
// slow camera, caption grammar, post settings), so a new scene starts from good defaults
// instead of flat boxes on black. Serialized into the deck with toString(): no imports.
export function cinemaKit(ctx) {
  const { THREE, gfx, view } = ctx;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const color = h => new THREE.Color(h);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const LX = __cinemaLight(ctx, { THREE, gfx, V, color, raw: (...a) => raw(...a), noise3: () => cloudNoise(), blank: () => blankDepth });   // light.mjs: surfaces, surroundings, shadows, sky

  // Value structure: dark or bright ground, one warm key, one cool fill, one accent. Text colours included.
  // far: the haze colour away from the sun (distance turns blue-violet), sky[2]: the horizon toward the sun (warm).
  // post: ACES tone curve with a palette contrast, so blacks stay black and only real highlights bloom.
  // cool: how blue the light in the shade may be (blue : red on a white thing). keyI, fillI, bounce: strength of the key, of the light from the sky, of the light the ground sends back.
  const PALETTES = {
    night: { sky: ['#02050b', '#0a1424', '#1d3049'], far: '#101c30', sun: '#ffd7a1', key: '#ffcf8a', fill: '#4f6f96', ground: '#0a0f15', fog: '#14243a', bg: 0x04070c,
      ink: '#eef2f4', muted: '#a9b6be', accent: '#e8b06a', cool: 1.35, bounce: 1.4, post: { tone: 'aces', exposure: 1.1, bloom: .55, threshold: .9, radius: 1, vignette: .4, grain: .028, halation: .35, contrast: 1.08, saturation: 1.05, lift: [-.002, .0, .004] } },
    dusk: { sky: ['#0d1430', '#463b63', '#f08f5f'], far: '#5b5a86', sun: '#ffd29a', key: '#ffb27a', fill: '#6c76b4', ground: '#141119', fog: '#c77a68', bg: 0x0d1430,
      ink: '#fff6ec', muted: '#e9d6c7', accent: '#ffcf8a', cool: 1.35, bounce: 1.4, post: { tone: 'aces', exposure: 1.05, bloom: .5, threshold: .95, radius: 1.1, vignette: .34, grain: .03, halation: .35, contrast: 1.1, saturation: 1.08 } },
    dawn: { sky: ['#2c4b7c', '#9fb3cf', '#f6d2a8'], far: '#93a6c8', sun: '#fff1d6', key: '#ffe3b8', fill: '#9db7d6', ground: '#6f746f', fog: '#e7d9c6', bg: 0x9fb3cf,
      ink: '#10182a', muted: '#3a4456', accent: '#d4331a', cool: 1.18, post: { tone: 'aces', exposure: 1.05, bloom: .3, threshold: 1.1, radius: .9, vignette: .2, grain: .02, halation: .2, contrast: 1.06, saturation: 1.05 } },
    sunset: { sky: ['#0b1430', '#4a4470', '#ff9a52'], far: '#5d6596', sun: '#fff0cc', key: '#ffb46e', fill: '#4e5f94', ground: '#1a1420', fog: '#b97a72', bg: 0x101a36,
      ink: '#fff7ee', muted: '#f1dccb', accent: '#ffc778', water: ['#030b16', '#1f5964'], cool: 1.35, fillI: 1.4, bounce: 1.5, post: { tone: 'aces', exposure: 1.08, bloom: .42, threshold: 1.15, radius: 1.1, vignette: .36, grain: .03, halation: .45, contrast: 1.14, saturation: 1.12, lift: [-.004, -.001, .003] } },
    gold: { sky: ['#1f4f92', '#7fa6d6', '#f7d6a4'], far: '#7d93c4', sun: '#fff3d8', key: '#ffd9a0', fill: '#7d9ccc', ground: '#46523a', fog: '#a9b8d2', bg: 0x86acd8,
      ink: '#ffffff', muted: '#f4f1ea', accent: '#ffb347', water: ['#082234', '#357f8a'], cool: 1.12, fillI: 1.1, post: { tone: 'aces', exposure: 1.02, bloom: .38, threshold: 1.15, radius: 1, vignette: .3, grain: .025, halation: .35, contrast: 1.12, saturation: 1.12, lift: [-.003, -.001, .002] } },
    hall: { sky: ['#3b3530', '#8c7a66', '#f2cf9e'], far: '#6d6a72', sun: '#fff0d6', key: '#ffdcae', keyI: 2.6, fill: '#7088b4', ground: '#4a3a2c', fog: '#2b231d', bg: 0x1a1512,
      ink: '#fbf4ea', muted: '#e6d9c8', accent: '#f0a64e', cool: 1.2, fillI: 1.5, bounce: .7, post: { tone: 'aces', exposure: .88, bloom: .4, threshold: 1.1, radius: 1, vignette: .34, grain: .028, halation: .28, contrast: 1.1, saturation: 1.06, lift: [-.004, -.002, .002] } },
    studio: { sky: ['#e9e4da', '#e9e4da', '#e9e4da'], far: '#e9e4da', sun: '#fff8ee', key: '#fff4e6', fill: '#c9d3dc', ground: '#ddd7cb', fog: '#e9e4da', bg: 0xe9e4da,
      ink: '#15181d', muted: '#5d6670', accent: '#d4331a', cool: 1.06, post: { tone: 'aces', exposure: 1.1, bloom: .15, threshold: 1.2, radius: .9, vignette: .18, grain: .02, halation: .1, contrast: 1.04 } },
  };

  const VERT = `precision highp float; in vec3 position, normal; in vec2 uv;
    uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 wp, wn; out vec2 suv;
    out vec3 kP, kN; flat out vec3 kX, kY, kZ;   // object-space position (in world units), normal and axes: surface detail sticks to the object
    void main(){ vec4 w=modelMatrix*vec4(position,1.); wp=w.xyz; wn=normalize(mat3(modelMatrix)*normal); suv=uv; gl_Position=projectionMatrix*viewMatrix*w;
      vec3 sc=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz)); kP=position*sc; kN=normal; kX=modelMatrix[0].xyz/sc.x; kY=modelMatrix[1].xyz/sc.y; kZ=modelMatrix[2].xyz/sc.z; }`;
  const VERT_INST = `precision highp float; in vec3 position, normal; in mat4 instanceMatrix; in vec3 aTint; in float aGlow, aPart;
    uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float seconds, sway; out vec3 wp, wn; out vec3 tint; out float glowAmt, lh, part;
    out vec3 kP, kN; flat out vec3 kX, kY, kZ;
    void main(){ mat4 m=modelMatrix*instanceMatrix; vec3 sc=max(vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)),1e-5);
      kP=position*sc+vec3(float(gl_InstanceID%97)*.37,0.,float(gl_InstanceID%89)*.53); kN=normal; kX=m[0].xyz/sc.x; kY=m[1].xyz/sc.y; kZ=m[2].xyz/sc.z; vec4 w=m*vec4(position,1.); float ph=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21;
      w.xz+=vec2(sin(seconds*1.1+ph),cos(seconds*.8+ph*1.3))*sway*position.y*position.y; wp=w.xyz; wn=normalize(mat3(m)*normal);
      tint=aTint; glowAmt=aGlow; lh=position.y; part=aPart; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const LIGHT = `uniform vec3 keyC, fillC, fogC, camPos, sunDir, keyDir, accent, sunC, sky0, sky1, sky2, farC, groundC;
    uniform float fogDensity, fogFall, fogSky, seconds, light, snowAll, lod, waterOn, waterLvl, waterClear, waterSplit; uniform vec3 waterC;
    uniform float cloudOn, cH, cCover, cScale; uniform vec2 cWind;
    uniform sampler2D shadowMap; uniform mat4 shadowMat; uniform float shadowOn, shadowSoft;
${LX.HEAD}
    in vec3 kP, kN; flat in vec3 kX, kY, kZ;
    uniform sampler2D dMineral, dFibre, dMetal, dWood, dTurf, dWeave;
    // Surface detail that never runs out. Each map is baked once (1024 px, tileable, mipmaps, anisotropic) and holds height, slope and
    // blotches. It is laid on the surface at fixed sizes, five times finer each step; the size of a pixel on the surface picks the
    // steps, so there is structure two to six pixels wide in a close-up and in a wide shot, and nothing swims when the camera moves.
    // r: the finest tile and the natural tile of the material in world units (its grain is about 1/50 of a tile). Seen from so far
    // away that the natural grain is gone, coarser steps take over at falling strength: a hint of structure instead of a smooth blob.
    vec4 kLevels(sampler2D t, vec2 p, vec2 dx, vec2 dy, vec2 r){ float a=length(dx), b=length(dy), fp=max(min(a,b),max(a,b)*.125);
      float T=max(fp*900.,r.x), k=min(1.,pow(r.y/T,.6)), lv=log2(min(T,900.))/2.3219281, i=floor(lv), f=lv-i, s=exp2(-2.3219281*i);
      vec4 v=(textureGrad(t,p*s+i*.37,dx*s,dy*s)-.5)*(1.-f); s*=.2; v+=textureGrad(t,p*s+(i+1.)*.37,dx*s,dy*s)-.5;
      if(lod>.9){ s*=.2; v+=(textureGrad(t,p*s+(i+2.)*.37,dx*s,dy*s)-.5)*f; } return v*k; }
    struct Grain { float h, b; vec3 g; };   // height and blotches around 0, slope in object space
    Grain grainAt(sampler2D t, vec3 p, vec3 n, vec2 r){ vec3 px=dFdx(p), py=dFdy(p), w=pow(abs(n),vec3(6.)); w/=w.x+w.y+w.z; Grain s=Grain(0.,0.,vec3(0.)); vec4 a;
      if(w.x>.04){ a=kLevels(t,p.zy,px.zy,py.zy,r)*w.x; s.h+=a.x; s.b+=a.w; s.g+=vec3(0.,a.z,a.y); }
      if(w.y>.04){ a=kLevels(t,p.xz,px.xz,py.xz,r)*w.y; s.h+=a.x; s.b+=a.w; s.g+=vec3(a.y,0.,a.z); }
      if(w.z>.04){ a=kLevels(t,p.xy,px.xy,py.xy,r)*w.z; s.h+=a.x; s.b+=a.w; s.g+=vec3(a.y,a.z,0.); }
      return s; }
    Grain grain(sampler2D t, vec2 r){ return grainAt(t,kP,kN,r); }
    // Tilt a world-space normal by a slope measured in object space.
    vec3 bump(vec3 n, vec3 g, float k){ vec3 G=kX*g.x+kY*g.y+kZ*g.z; return normalize(n-(G-n*dot(n,G))*k); }
    // A line of half width w at distance d, as sharp as the pixels allow and never thinner than they can show. fw: fwidth of the coordinate.
    float seam(float d, float w, float fw){ float e=max(fw,1e-5)*.75; return (1.-smoothstep(max(w,e)-e,max(w,e)+e,abs(d)))*min(1.,w/e); }
    ${LX.NOISE}
    // Horizon colour: warm toward the sun, blue-violet away from it. Haze takes this colour, so distance reads as air, not as beige.
    vec3 horizonC(vec3 d){ if(skyOn>.5) return skyT(vec3(d.x,length(d.xz)*.035,d.z)); vec2 a=normalize(d.xz+1e-5), b=normalize(sunDir.xz+1e-5); float t=.5+.5*dot(a,b); return mix(farC,sky2,pow(t,2.2)); }
    vec3 skyBase(vec3 d){ float h=d.y; vec3 c; if(skyOn>.5) c=skyT(vec3(d.x,max(h,.003),d.z)); else { c=mix(horizonC(d),sky1,smoothstep(0.,.24,h)); c=mix(c,sky0,smoothstep(.22,.8,h));
      float s=max(dot(d,sunDir),0.); c+=sunC*(pow(s,60.)*.35+pow(s,8.)*.12+pow(s,2.5)*.08*exp(-abs(h)*5.)); }
      if(h<0.) c=mix(c,mix(fogC,horizonC(d),fogSky)*.9,smoothstep(0.,-.12,h)); return c; }
    // What shiny surfaces reflect: the sky outdoors (ground below the horizon), a room with a bright window indoors.
    vec3 envC(vec3 r){ if(fogSky>.5) return r.y>0.?skyBase(r):mix(groundC*.5+fillC*.08,skyBase(vec3(r.x,-r.y,r.z))*.35,.3);
      vec3 room=mix(groundC*.9+keyC*.05,mix(sky1,sky0,clamp(r.y,0.,1.))*.9,smoothstep(-.15,.15,r.y));
      float w=smoothstep(.82,.9,dot(r,keyDir)); return room+keyC*w*3.; }
    // Height fog: thick low down, thin with altitude (fogFall), coloured by the sky in that direction (fogSky).
    vec3 fogged(vec3 c, vec3 p){ vec3 v=p-camPos; float d=length(v); vec3 dir=v/max(d,1e-4); float dens=fogDensity*d;
      if(fogFall>0.){ float dy=v.y*fogFall; dens*=exp(-fogFall*max(camPos.y,0.))*(abs(dy)>1e-3?(1.-exp(-dy))/dy:1.); }
      float f=1.-exp(-dens); kDir=mix(kDir,1.,f); vec3 hd=normalize(vec3(dir.x,max(dir.y,0.)*.35+.015,dir.z)); vec3 hz=mix(horizonC(hd),sky1,.25)+sunC*pow(max(dot(dir,sunDir),0.),12.)*.25;
      c=mix(c,mix(fogC,hz,fogSky),f);
      if(waterOn>.5&&min(camPos.y,p.y)<waterLvl){   // light travelling through water: absorbed to the water colour, darker with depth
        float a=camPos.y-waterLvl, b=p.y-waterLvl; float under=(a<0.&&b<0.)?1.:(a<0.?a/(a-b):b/(b-a)); float wd=d*clamp(under,0.,1.);
        float depth=max(waterLvl-p.y,0.); vec3 deepTone=waterC*1.6*(.4+.6*exp(-depth*.06));
        c=mix(c*mix(vec3(1.),waterC*2.6,.4),deepTone*(.6+.4*keyC.r),1.-exp(-wd/waterClear));
        // light shafts: sunlight focused by the waves, seen in the water between the camera and the surface it hits
        vec3 s0=a<0.?camPos:camPos+v*clamp(a/(a-b),0.,1.), s1=b<0.?p:p-v*clamp(b/(b-a),0.,1.); float sh=0.;
        for(int k=0;k<6;k++){ vec3 q=mix(s0,s1,(float(k)+.5)/6.); vec2 sp=q.xz+sunDir.xz/max(sunDir.y,.25)*(waterLvl-q.y);
          float n1=noise(sp*.45+seconds*.06), n2=noise(sp*1.1-seconds*.09); sh+=pow(n1*n2*2.2,3.)*exp(-(waterLvl-q.y)*.09); }
        c+=keyC*mix(waterC,vec3(1.),.2)*1.7*sh/6.*(1.-exp(-wd*.12)); }
      return c; }
    // Caustics: the bright net that waves focus onto the ground under shallow water.
    float caustic(vec2 p){ vec2 q=p*.55; float t=seconds*.55, c=0.; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.3+t),cos(q.x*1.1-t*.8))*.45; c+=.06/max(abs(sin(q.x)*sin(q.y)),.02); } return clamp(c-.25,0.,2.); }
    ${LX.CLOUD}
${LX.BODY}`;

  // fogFall: how fast the haze thins with height (0 = even fog, use .01-.05 outdoors); haze: 'sky' takes the sky colour, 'flat' the palette fog.
  // probe: { at: [x, y, z], near } where shiny things look from (default: just above the hero), box: [[x, y, z], [x, y, z]] the walls of the room (two corners),
  // so tables and floors mirror the right spot; window: false when the room has a real one.
  // pattern: what the sun has to pass on its way: { kind: 'window', at, facing, size, bars }, { kind: 'leaves', height, scale, density } or your own GLSL (light.mjs).
  function stage({ palette = 'night', fov = 40, near = .1, far = 600, fog = .02, fogFall = 0, haze, sun = [-35, 28], key = sun, msaa = 4, probe, window, pattern } = {}) {
    // palette: a name, or your own mood on top of one: { base: 'hall', key: '#dfe8ff', keyI: 1.8, fill: …, sky: [top, middle, horizon], post: { exposure: .8 } }
    const own = typeof palette === 'object' ? palette : null, root = PALETTES[own ? own.base : palette] || PALETTES.night, pal = own ? { ...root, ...own, post: { ...root.post, ...own.post } } : root;
    const S = { pal, palette, world: new THREE.Scene(), camera: new THREE.PerspectiveCamera(fov, 16 / 9, near, far), frame: gfx.target({ depthTexture: true, samples: msaa }),
      overlay: ctx.overlay(), ready: false, baseFov: fov };
    const dir = ([a, e]) => { const az = THREE.MathUtils.degToRad(a), el = THREE.MathUtils.degToRad(e); return V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize(); };
    S.shared = { seconds: { value: 0 }, light: { value: 0 }, camPos: { value: V() }, keyC: { value: color(pal.key).multiplyScalar(pal.keyI || 1) }, fillC: { value: color(pal.fill) },
      fogC: { value: color(pal.fog) }, fogDensity: { value: fog }, accent: { value: color(pal.accent) },
      sunDir: { value: dir(sun) }, keyDir: { value: dir(key) },   // sun = the disc in the sky; key = the light on objects (defaults to the sun)
      sunC: { value: color(pal.sun) }, sky0: { value: color(pal.sky[0]) }, sky1: { value: color(pal.sky[1]) }, sky2: { value: color(pal.sky[2]) },
      groundC: { value: color(pal.ground) }, farC: { value: color(pal.far || pal.fog) }, fogFall: { value: fogFall },
      fogSky: { value: (haze ?? (far > 1000 ? 'sky' : 'flat')) === 'sky' ? 1 : 0 },
      snowAll: { value: 0 }, lod: { value: 1 }, waterOn: { value: 0 }, waterLvl: { value: -1e5 }, waterC: { value: new THREE.Color('#1f5964') }, waterClear: { value: 14 }, waterSplit: { value: -2 }, cloudOn: { value: 0 }, cH: { value: 1e5 }, cCover: { value: 0 }, cScale: { value: .01 }, cWind: { value: new THREE.Vector2(1, .35) },
      ...detailMaps(), shadowMap: { value: blankDepth }, shadowMat: { value: new THREE.Matrix4() }, shadowOn: { value: 0 }, shadowSoft: { value: 1.6 }, ...LX.uniforms() };
    S.shared.coolMax.value = pal.cool ?? 1.3; S.shared.skyI.value = pal.fillI ?? 1; S.shared.groundI.value = pal.bounce ?? 1; S.pattern = { ...LX.pattern(pattern, S.shared.keyDir.value), on: !!pattern }; Object.assign(S.shared, S.pattern.uniforms);
    Object.assign(LX.env(S), probe, { window: window ?? null }); if (ctx.headless) (globalThis.__stages ||= []).push(S);   // test tools turn the light live
    return S;
  }
  // The baked detail maps: strokes drawn on a canvas (fibres, brushed lines, wood grain, blades) or noise (stone, weave), then
  // one pass turns them into height, slope x, slope y and soft blotches. Made once per deck and shared by all scenes.
  function detailMaps() {
    if (gfx.cinemaDetail) return gfx.cinemaDetail;
    const N = 1024, maps = {};
    const draw = (seed, count, stroke) => {
      const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
      let r = seed; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < count; i++) { const s = stroke(rnd, i / count); g.strokeStyle = 'rgba(' + s.v + ',' + s.v + ',' + s.v + ',' + s.a.toFixed(3) + ')'; g.lineWidth = s.w;
        const x1 = s.x + s.dx, y1 = s.y + s.dy, m = s.w + 2 + Math.abs(s.cx || 0) + Math.abs(s.cy || 0);
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {   // wrapped copies keep the tile seamless
          const X = ox * N, Y = oy * N; if (Math.max(s.x, x1) + X < -m || Math.min(s.x, x1) + X > N + m || Math.max(s.y, y1) + Y < -m || Math.min(s.y, y1) + Y > N + m) continue;
          g.beginPath(); g.moveTo(s.x + X, s.y + Y); g.quadraticCurveTo((s.x + x1) / 2 + (s.cx || 0) + X, (s.y + y1) / 2 + (s.cy || 0) + Y, x1 + X, y1 + Y); g.stroke(); } }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
    };
    const bw = (r, k = .5) => r() < k ? 0 : 255;
    const sources = {
      dFibre: () => draw(27, 7000, r => { const a = r() * 6.283, l = 6 + r() * r() * 70; return { x: r() * N, y: r() * N, dx: Math.cos(a) * l, dy: Math.sin(a) * l, cx: (r() - .5) * l * .7, cy: (r() - .5) * l * .7, w: .7 + r() * 1.7, v: bw(r), a: .08 + r() * .2 }; }),
      dMetal: () => draw(41, 5200, (r, k) => k < .97 ? { x: r() * N, y: r() * N, dx: 120 + r() * 700, dy: (r() - .5) * 2, w: .6 + r() * 1.4, v: bw(r), a: .05 + r() * .16 }
        : { x: r() * N, y: r() * N, dx: (r() - .5) * 300, dy: (r() - .5) * 120, cx: r() * 20, w: .7 + r() * .6, v: bw(r, .3), a: .2 + r() * .25 }),
      dWood: () => draw(63, 6400, (r, k) => k < .5 ? { x: r() * N, y: r() * N, dx: 200 + r() * 700, dy: (r() - .5) * 10, cy: (r() - .5) * 14, w: 1 + r() * 5, v: bw(r, .55), a: .03 + r() * .1 }
        : k < .86 ? { x: r() * N, y: r() * N, dx: 10 + r() * 60, dy: (r() - .5) * 1.5, w: .7 + r() * 1.3, v: 0, a: .16 + r() * .32 } : { x: r() * N, y: r() * N, dx: 60 + r() * 300, dy: (r() - .5) * 4, w: .6 + r(), v: 255, a: .1 + r() * .16 }),
      dTurf: () => draw(85, 15000, (r, k) => { const l = 7 + r() * 26; return { x: r() * N, y: r() * N, dx: (r() - .5) * l * 1.3, dy: (r() - .5) * l * 1.3, cx: (r() - .5) * 6, w: .9 + r() * 2.2, v: Math.round(255 * Math.min(1, Math.max(0, .15 + .85 * k * r() + .3 * (r() - .5)))), a: .3 + r() * .5 }; }),
      dMineral: null, dWeave: null,
    };
    const pass = gfx.pass(`uniform sampler2D tA; uniform float uKind, uK;
      float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      vec2 h2(vec2 p){ return vec2(h1(p+.7),h1(p.yx+19.3)); }
      float vn(vec2 p,float n){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(mod(i,n)),h1(mod(i+vec2(1,0),n)),f.x),mix(h1(mod(i+vec2(0,1),n)),h1(mod(i+vec2(1,1),n)),f.x),f.y); }
      float cell(vec2 p,float n){ vec2 i=floor(p),f=fract(p); float d=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o=h2(mod(i+g,n)); d=min(d,length(g+o-f)); } return d; }
      float H(vec2 u){
        if(uKind>1.5){ vec2 q=u*64., i=floor(q), f=fract(q)-.5; float over=mod(i.x+i.y,2.); vec2 a=over>.5?f:f.yx; float th=sqrt(max(0.,1.-pow(abs(a.y)*2.05,2.)))*(.55+.45*cos(a.x*3.1416)); return .12+.62*th+.2*(vn(u*vec2(over>.5?128.:512.,over>.5?512.:128.),512.)-.5)+.12*(vn(u*32.,32.)-.5); }
        if(uKind>.5) return .5+.62*(vn(u*48.,48.)-.5)*.6+.5*(vn(u*112.+3.,112.)-.5)*.7+.5*(vn(u*256.+7.,256.)-.5)*.7+.36*(vn(u*512.+11.,512.)-.5)-.3*(1.-smoothstep(.08,.34,cell(u*40.,40.)))+.2*(smoothstep(.1,.5,cell(u*130.+5.,130.))-.6);
        return .5+(texture(tA,u).r-.5)*1.05+.1*(vn(u*256.,256.)-.5)+.1*(vn(u*512.+7.,512.)-.5); }
      void main(){ vec2 e=vec2(1./1024.,0.); float h=H(vUv); float dx=H(vUv+e)-H(vUv-e), dy=H(vUv+e.yx)-H(vUv-e.yx);
        float bl=.45*vn(vUv*6.,6.)+.3*vn(vUv*13.+3.,13.)+.25*vn(vUv*29.+9.,29.); o=vec4(clamp(h,0.,1.),clamp(.5+vec2(dx,dy)*uK,0.,1.),bl); }`, { tA: null, uKind: 0, uK: 1 });
    for (const [name, make] of Object.entries(sources)) {
      const src = make ? make() : null, t = gfx.target({ w: N, h: N, mips: true, wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType }); t.texture.anisotropy = ctx.headless ? 4 : 8;
      pass.u.tA.value = src; pass.u.uKind.value = { dMineral: 1, dWeave: 2 }[name] || 0; pass.u.uK.value = name === 'dWeave' ? .9 : 1.3; pass.render(t); if (src) src.dispose(); maps[name] = { value: t.texture };
    }
    gfx.r.setRenderTarget(null); return gfx.cinemaDetail = maps;
  }
  // Cloud noise in three dimensions (96 cubed, tileable, baked slice by slice): r billows, g wisps. Real volume, so clouds have
  // no direction in which they smear.
  function cloudNoise() {
    if (gfx.cinemaCloud) return gfx.cinemaCloud;
    const N = 96, t = new THREE.WebGL3DRenderTarget(N, N, N, { depthBuffer: false, type: THREE.UnsignedByteType, format: THREE.RGBAFormat }); t.texture.wrapS = t.texture.wrapT = t.texture.wrapR = THREE.RepeatWrapping; t.texture.minFilter = t.texture.magFilter = THREE.LinearFilter; t.texture.generateMipmaps = false;
    const pass = gfx.pass(`uniform float uZ; vec3 h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
      float vn(vec3 p,float n){ vec3 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); float s=0.; for(int k=0;k<8;k++){ vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1); vec3 w=mix(1.-f,f,o); s+=w.x*w.y*w.z*h3(mod(i+o,n)).x; } return s; }
      float wo(vec3 p,float n){ vec3 i=floor(p),f=fract(p); float d=9.; for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 g=vec3(x,y,z),r=g+h3(mod(i+g,n)+7.)-f; d=min(d,dot(r,r)); } return 1.-min(sqrt(d),1.); }
      void main(){ vec3 p=vec3(vUv,uZ); float w=wo(p*4.,4.)*.55+wo(p*9.,9.)*.28+wo(p*19.,19.)*.17; float v=vn(p*5.,5.)*.5+vn(p*11.,11.)*.3+vn(p*23.,23.)*.2; o=vec4(clamp((w-.28)*1.75,0.,1.),v,wo(p*29.,29.),1.); }`, { uZ: 0 });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const tri = new THREE.Mesh(geo, pass.material), scene = new THREE.Scene(), cam = new THREE.Camera(); tri.frustumCulled = false; scene.add(tri);
    for (let z = 0; z < N; z++) { pass.u.uZ.value = (z + .5) / N; gfx.r.setRenderTarget(t, z); gfx.r.render(scene, cam); } gfx.r.setRenderTarget(null); pass.dispose(); geo.dispose();
    return gfx.cinemaCloud = { value: t.texture };
  }
  const blankDepth = new THREE.DataTexture(new Float32Array([1, 1, 1, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType); blankDepth.needsUpdate = true;
  // Solid things write into alpha how much of their brightness is light from the surroundings: contact shadows take only that (0 for sky and
  // screens). While the floor mirrors the scene (shareOn -1) alpha is the distance instead.
  const share = f => f.replace(/void\s+main\s*\(\s*(void)?\s*\)/, 'void kMain()') + '\nvoid main(){ kMain(); ' + (/out\s+vec4\s+(\w+)\s*;/.exec(f)?.[1] || 'o') + '.a=shareOn>.5?1.-kDir:shareOn<-.5?1./gl_FragCoord.w:1.; }';
  const raw = (S, fragment, uniforms = {}, extra = {}, vertex = VERT) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3,
    vertexShader: /\bkP\b/.test(vertex) ? vertex : vertex.replace(/void\s+main\s*\(\s*\)\s*\{/, 'out vec3 kP, kN; flat out vec3 kX, kY, kZ; void main(){ kP=vec3(0.); kN=vec3(0.,1.,0.); kX=vec3(1.,0.,0.); kY=vec3(0.,1.,0.); kZ=vec3(0.,0.,1.);'),   // own vertex shaders carry no surface coordinates
    fragmentShader: 'precision highp float;\n' + LIGHT + '\n' + (S.pattern?.code || LX.EVEN) + (extra.transparent || extra.alphaToCoverage ? fragment : share(fragment)), uniforms: { ...S.shared, ...uniforms }, ...extra });
  const add = (S, geometry, material, at) => { const m = new THREE.Mesh(geometry, material); if (at) m.position.set(...at); S.world.add(m); return m; };

  // A lit solid. kind: matte (painted, soft grain) | paper (fibres, light through it) | plaster | stone | concrete | metal (brushed,
  // reflects the sky or room) | glass (transparent, fresnel) | wet (dark, glossy) | wood (grain along x) | fabric (woven) |
  // ceramic (glazed). glow lights it in its own colour as `light` rises. Every kind carries baked detail at all distances.
  const KINDS = {
    matte: `micro=0.; Grain s=grain(dMineral,vec2(.03,.7)); vec3 c=fogged(surf(base*(1.+.15*s.h+.12*s.b),.6-.25*s.h,0.,bump(n,s.g,.08),wp,glow),wp);`,
    paper: `micro=0.; thin=.32; Grain s=grain(dFibre,vec2(.05,1.2)); vec3 c=surf(base*(1.+.17*s.h+.07*s.b),.9,0.,bump(n,s.g,.26),wp,glow); c=fogged(c,wp);`,
    plaster: `micro=0.; Grain s=grain(dMineral,vec2(.05,1.2)), f=grain(dFibre,vec2(.8,3.)); vec3 c=fogged(surf(base*(1.+.18*s.h+.26*s.b+.1*f.h),.94,0.,bump(n,s.g+f.g*.7,.16),wp,glow),wp);`,
    stone: `micro=0.; Grain s=grain(dMineral,vec2(.04,8.)); float vein=smoothstep(.42,.5,fbm(kP.xy*1.7+kP.z*1.3)+s.h*.12)*smoothstep(.58,.5,fbm(kP.xy*1.7+kP.z*1.3)-s.h*.12);
      vec3 c=fogged(surf(base*(.94+.75*s.h+.42*s.b)*(1.-.22*vein),.78-.3*s.h,0.,bump(n,s.g,.6),wp,glow),wp);`,
    concrete: `micro=0.; Grain s=grain(dMineral,vec2(.06,2.5)); float form=fbm(vec2(kP.x*.6+kP.z*.6,kP.y*3.)); vec3 c=fogged(surf(base*(.86+.4*s.h+.3*s.b+.22*form),.86-.2*form,0.,bump(n,s.g,.3),wp,glow),wp);`,
    wood: `micro=0.; coat=.3; skin=n; Grain s=grain(dWood,vec2(.35,2.)); float ring=fbm(vec2(kP.x*.35,(kP.y+kP.z)*5.)); vec3 wd=base*mix(vec3(.72,.64,.56),vec3(1.16,1.12,1.06),ring); vec3 c=fogged(surf(wd*(1.+.62*s.h+.18*s.b),.55-.3*s.h,0.,bump(n,s.g,.4),wp,glow),wp);`,
    fabric: `micro=0.; Grain s=grain(dWeave,vec2(.12,.6)); vec3 c=surf(base*(1.+.55*s.h+.12*s.b),.97,0.,bump(n,s.g,.7),wp,glow); c+=base*(fillC*.35+keyC*.25*kSh)*pow(1.-max(dot(n,normalize(camPos-wp)),0.),3.); c=fogged(c,wp);`,
    ceramic: `micro=0.; coat=1.; skin=n; Grain s=grain(dMineral,vec2(.05,.5)); vec3 c=fogged(surf(base*(1.-.5*smoothstep(.2,.34,-s.h)+.05*s.b),.42,0.,bump(n,s.g,.015),wp,glow),wp);`,
    wet: `micro=0.; coat=1.; skin=n; Grain s=grain(dMineral,vec2(.05,2.)); vec3 c=fogged(surf(base*(.55+.2*s.h),.38,0.,bump(n,s.g,.1),wp,glow),wp);`,
    metal: `micro=0.; Grain s=grain(dMetal,vec2(.1,1.)); vec3 c=fogged(surf(base*(1.+.24*s.h+.1*s.b),clamp(.3-.35*s.h+.12*s.b,.12,.6),1.,bump(n,s.g,.2),wp,glow),wp);`,
    glass: `micro=0.; Grain s=grain(dFibre,vec2(.4,20.)); vec3 v=normalize(camPos-wp), r=reflect(-v,n); float fr=.04+.96*pow(1.-abs(dot(n,v)),5.), sh=shadowAt(wp,n);
      vec3 c=mix(base*(.08+.1*max(dot(n,keyDir),0.))+fillC*.03,envR(r,.03),fr)+keyC*glint(vec3(.04),.08,n,v,keyDir)*sh+keyC*.018*max(s.h,0.); c=fogged(c,wp); alpha=mix(.22,1.,fr);`,
  };
  function material(S, { tint = '#8a949a', glow = 0, kind = 'matte' } = {}) {
    const body = KINDS[kind] || KINDS.matte;
    return raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float glow;
      void main(){ vec3 n=normalize(wn); if(!gl_FrontFacing) n=-n; float alpha=1.; ${body} o=vec4(c,alpha); }`,
    { base: { value: color(tint) }, glow: { value: glow } }, kind === 'glass' ? { transparent: true, depthWrite: false, side: THREE.DoubleSide } : kind === 'paper' ? { side: THREE.DoubleSide } : {});
  }

  // Interior: a floor (wood planks or stone) and a plaster back wall, lit by sunlight through a window: the key light falls in a
  // patch of window panes (gobo) centred on `pool` [x, z], everything else gets bounce and fill. Receives kit.shadows().
  // window: [panes across, panes up, pane size]; floor: 'wood' | 'stone' | 'concrete'.
  function room(S, { pool = [-.6, 1], wall = -6, floor: floorKind = 'wood', window: win = [4, 3, 1.5], floorTint, wallTint = '#c2b39d' } = {}) {
    const FT = { wood: '#6a4b33', stone: '#77726a', concrete: '#6f6c66' };
    const kindId = { wood: 0, stone: 1, concrete: 2 }[floorKind] ?? 0;
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec2 pool; uniform vec3 win, floorC, wallC; uniform float fk;
      float gobo(vec3 p){ vec3 r=normalize(cross(keyDir,vec3(0,1,0))), u=cross(r,keyDir); vec3 c=vec3(pool.x,0.,pool.y);
        vec2 q=vec2(dot(p-c,r),dot(p-c,u))/win.z+vec2(win.x,win.y)*.5; vec2 f=fract(q); float bars=smoothstep(.0,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(.0,.06,f.y)*smoothstep(1.,.94,f.y);
        float inside=step(0.,q.x)*step(q.x,win.x)*step(0.,q.y)*step(q.y,win.y); return bars*inside; }
      void main(){ vec3 n=normalize(wn); float isWall=step(.5,abs(n.z)); vec3 base;
        micro=0.; vec3 tx=vec3(1.,0.,0.), tz=vec3(0.,0.,1.);
        if(isWall>.5){ Grain s=grain(dMineral,vec2(.05,1.2)), f=grain(dFibre,vec2(1.,3.)); float mot=fbm(wp.xy*.6)*.6+fbm(wp.xy*2.3)*.4;
          base=wallC*(.84+.22*mot)*(1.+.16*s.h+.1*f.h+.1*s.b); n=bump(n,s.g+f.g*.8,.13);
          float skirt=step(wp.y,.16), top=seam(wp.y-.16,.006,fwidth(wp.y)); base=mix(base,wallC*.9,skirt*.6)*(1.-.5*top); }
        else if(fk<.5){ float plank=floor(wp.x/.32); float off=hash(vec2(plank,3.))*4.; float along=(wp.z+off)/2.4, joint=floor(along);
          vec2 q=vec2(wp.z,wp.x), dx=dFdx(q), dy=dFdy(q); vec2 shift=vec2(hash(vec2(plank,joint))*9.,hash(vec2(joint,plank+5.))*5.); vec4 g=kLevels(dWood,q+shift,dx,dy,vec2(.6,2.5));
          float ring=fbm(vec2((wp.x+plank*3.7)*9.,(wp.z+joint*5.1)*.42)); base=floorC*(.72+.42*hash(vec2(plank,joint)))*mix(vec3(.74,.68,.62),vec3(1.14,1.1,1.04),ring)*(1.+.62*g.x+.16*g.w);
          float ex=(fract(wp.x/.32)-.5)*.32, ez=(fract(along)-.5)*2.4; ex=ex-sign(ex)*.16; ez=ez-sign(ez)*1.2;
          float j=max(seam(ex,.004,fwidth(wp.x)),seam(ez,.004,fwidth(wp.z))); base*=1.-.8*j;
          float bev=exp(-abs(ex)*90.)*sign(ex)*.22; n=normalize(n+tx*bev-(tx*g.z+tz*g.y)*.45); gloss=.32*(1.-.5*g.x)*(1.-j); }
        else { Grain s=grain(dMineral,vec2(.06,3.)); float f1=fbm(wp.xz*.8); base=floorC*(.8+.3*f1)*(1.+.36*s.h+.2*s.b); n=bump(n,s.g,.26); gloss=.2;
          if(fk<1.5){ vec2 t=fract(wp.xz*.5)-.5; t=(t-sign(t)*.5)*2.; vec2 fw=fwidth(wp.xz); float j=max(seam(t.x,.008,fw.x),seam(t.y,.008,fw.y)); vec2 id=floor(wp.xz*.5); base*=(.88+.24*hash(id))*(1.-.7*j); n=normalize(n+(tx*sign(t.x)*exp(-abs(t.x)*60.)+tz*sign(t.y)*exp(-abs(t.y)*60.))*.12); } }
        occl=.08+.92*gobo(wp);
        vec3 c=shade(base,n,wp,0.);
        vec3 k=wp-vec3(pool.x,0.,pool.y); c+=base*(keyC*.16*exp(-dot(k.xz,k.xz)*.03)+fillC*.06);   // bounce from the sunlit patch and the room
        o=vec4(c,1.); }`,
    { pool: { value: new THREE.Vector2(...pool) }, win: { value: V(...win) }, floorC: { value: color(floorTint || FT[floorKind] || FT.wood) }, wallC: { value: color(wallTint) }, fk: { value: kindId } });
    const floor = add(S, new THREE.PlaneGeometry(80, 60), m); floor.rotation.x = -Math.PI / 2; floor.userData.noCast = true;
    const back = add(S, new THREE.PlaneGeometry(80, 24), m, [0, 12, wall]); back.userData.noCast = true;
    return { floor, wall: back };
  }

  // Exterior: sky dome with sun, layered ridges with atmospheric perspective, ground with haze.
  function horizon(S, { ridges = 4, ridgeHeight = 1 } = {}) {
    const sky = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
      void main(){ vec3 d=normalize(wp-camPos); float h=d.y; vec3 c=mix(sky2,sky1,smoothstep(0.,.22,h)); c=mix(c,sky0,smoothstep(.2,.75,h));
        float s=max(dot(d,sunDir),0.); c+=sunC*(pow(s,900.)*14.+pow(s,60.)*.5+pow(s,8.)*.18);
        c+=(noise(d.xz*40./(h+.2)+seconds*.01)-.5)*.012; if(h<0.) c=mix(sky2,fogC,smoothstep(0.,-.08,h)); o=vec4(c,1.); }`,
    {}, { side: THREE.BackSide, depthWrite: false });
    const dome = add(S, new THREE.SphereGeometry(500, 48, 24), sky); dome.renderOrder = -10;
    for (let i = 0; i < ridges; i++) {
      const z = -40 - i * i * 18 - i * 25, height = (8 + i * 9) * ridgeHeight;
      const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float seed, h, depth;
        void main(){ float top=h*(.35+.65*fbm(vec2(wp.x*.012/(1.+depth)+seed,seed*3.)))+h*.18*fbm(vec2(wp.x*.07+seed*9.,1.));
          if(wp.y>top) discard; vec3 c=mix(groundC*.6,fogC,clamp(.25+depth*.22,0.,1.)); float rim=exp(-(top-wp.y)*.25);
          c+=sunC*rim*.05*max(sunDir.y,.2); c=mix(c,fogC,(1.-exp(-length(camPos-wp)*fogDensity*.35))*.7); o=vec4(c,1.); }`,
      { seed: { value: i * 4.7 + 1.3 }, h: { value: height }, depth: { value: i } }, { side: THREE.DoubleSide });
      add(S, new THREE.PlaneGeometry(1400, height * 1.6), m, [0, height * .8 - 1, z]);
    }
    const ground = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
      void main(){ float n=fbm(wp.xz*.15)*.6+fbm(wp.xz*1.3)*.25; vec3 c=groundC*(.65+.5*n);
        vec2 g=abs(fract(wp.xz*.5)-.5); c*=1.-.08*smoothstep(.47,.5,max(g.x,g.y))*exp(-length(wp.xz)*.04);
        vec3 v=normalize(camPos-wp); float glint=pow(max(dot(reflect(-v,vec3(0,1,0)),sunDir),0.),40.); c+=sunC*glint*.25;
        o=vec4(shade(c*1.6,vec3(0,1,0),wp,0.)*.9,1.); }`);
    const floor = add(S, new THREE.PlaneGeometry(1400, 1400), ground); floor.rotation.x = -Math.PI / 2;
    return { dome, floor };
  }

  // Open sky that follows the camera: gradient, sun disc and glow, thin high cirrus. Pair it with clouds, ocean or terrain.
  // real: true (or { haze, key, open }) computes the air itself: the height of the sun decides every colour of sky, light and haze.
  function sky(S, { cirrus = .35, real = false } = {}) {
    if (real) LX.realSky(S, real === true ? {} : real);
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float cirrus;
      void main(){ vec3 d=normalize(wp-camPos); vec3 c=skyBase(d); float s=max(dot(d,sunDir),0.);
        c+=sunC*(smoothstep(.99955,.9999,s)*10.+pow(s,900.)*2.5);
        if(d.y>0.){ vec2 q=d.xz/(d.y+.12); float w=fbm(vec2(q.x*1.1,q.y*4.2)+seconds*.004+3.); vec2 cq=vec2(q.x*.55+q.y*.12,q.y*2.1)+w*.35; float fl=.5*textureLod(dMetal,cq*.21,0.).g+.3*textureLod(dMetal,vec2(q.y*.5+w*.2,q.x*.35)*.8,1.).r+.2*textureLod(dMetal,cq*.9,1.).r; float k=smoothstep(.5,.86,w*.72+fl*.36)*cirrus*smoothstep(0.,.2,d.y);
          c=mix(c,mix(sky1*.9,sunC*1.2,.35+.65*pow(s,3.)),k*.55); }
        if(waterOn>.5&&(camPos.y<waterLvl||(waterSplit>-1.5&&d.y<0.))) c=waterC*1.5*(.3+.7*smoothstep(-.6,.6,d.y))*(.6+.4*keyC.r);   // from under water the world fades into the water colour
        c+=(hash(gl_FragCoord.xy+fract(seconds))-.5)*.004; o=vec4(c,1.); }`,
    { cirrus: { value: cirrus } }, { side: THREE.BackSide, depthWrite: false });
    const dome = add(S, new THREE.SphereGeometry(S.camera.far * .9, 64, 32), m); dome.renderOrder = -10; dome.frustumCulled = false; dome.userData.noCast = true; dome.userData.noReflect = true;
    S.follow = [...(S.follow || []), { mesh: dome, y: true }];
    return { dome };
  }

  // A cloud layer: a slab of raymarched cloud between height ± thickness/2, lit by the sun with self-shadow, silver edges and
  // forward scattering. From below it is a ceiling, from above a sea of clouds, from inside fog; objects pierce it.
  // Terrain, water and kit materials receive its shadows (cloudShadow). steps: quality (24-64).
  function clouds(S, { height = 40, coverage = .5, scale = .012, thickness = 8, wind = [1, .35], fade = .55, steps = 44 } = {}) {
    const sh = S.shared; sh.cloudOn.value = 1; sh.cH.value = height; sh.cCover.value = coverage; sh.cScale.value = scale; sh.cWind.value.set(...wind);
    const u = { cThick: { value: thickness }, cFade: { value: S.camera.far * fade }, top: { value: 0 }, cN: cloudNoise() };
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float cThick, cFade, top;
      uniform highp sampler3D cN;   // baked volume noise: r billows, g wisps, b fine billows
      float dens(vec3 p, float cov, float t){ float lo=cH-cThick*.5, h=clamp((p.y-lo)/cThick,0.,1.);
        float shape=smoothstep(0.,.14,h)*smoothstep(1.,.25+.5*cov,h);   // flat bases, rounded tops where the cover is dense
        vec3 q=p/(cThick*4.2)+vec3(cWind.x,0.,cWind.y)*seconds*.0014; vec4 n=textureLod(cN,q,0.); float d=cov*shape*1.45-(1.-n.r*.74-n.g*.26)*1.02; if(d<=0.) return 0.;
        if(lod>.6&&t<cThick*60.){ vec4 m=textureLod(cN,q*4.3+n.gbr*.12,0.); d-=(1.-min(d*1.6,1.))*mix(m.g,1.-m.r,.65)*.3*(1.-smoothstep(cThick*25.,cThick*60.,t)); }   // cauliflower edges, only where a pixel can show them
        return clamp(d*2.7,0.,1.); }
      void main(){ vec3 v=wp-camPos; float tHit=length(v); vec3 d=v/tHit; float lo=cH-cThick*.5, hi=cH+cThick*.5;
        bool inside=camPos.y>lo&&camPos.y<hi; float above=step(cH,camPos.y);
        if(!inside&&((top>.5)!=(camPos.y>hi))) discard;
        float ta=(lo-camPos.y)/d.y, tb=(hi-camPos.y)/d.y; float t0=inside?0.:min(ta,tb), t1=inside?tHit:max(ta,tb);
        t1=min(t1,t0+cThick*7.); float ns=max(8.,floor(${steps}.*lod)), dt=clamp((t1-t0)/ns,cThick*.035/lod,cThick*.4), tp=t0; float T=1.; vec3 acc=vec3(0.);
        float s=max(dot(d,sunDir),0.); float phase=.6+1.1*pow(s,10.)+.3*pow(s,2.);
        vec3 amb=mix(mix(sky1,farC,.5)*.42,sky0*.35+fillC*.22,.4);
        tp+=dt*hash(gl_FragCoord.xy);
        for(int i=0;i<${steps};i++){ if(float(i)>=ns||tp>t1) break; vec3 p=camPos+d*tp; tp+=dt; float cov=cloudDensity(p.xz); if(cov<.02){ tp+=dt*1.5; continue; }   // long strides through clear air
         
          float k=dens(p,cov,tp); if(k<.01) continue;
          float ls=dens(p+sunDir*cThick*.12,cov,tp)*.7+dens(p+sunDir*cThick*.42,cloudDensity(p.xz+sunDir.xz*cThick*.42),tp*2.);   // light march toward the sun
          float beer=mix(exp(-ls*2.6),.18,.12), powder=1.-exp(-k*4.);
          float hgt=clamp((p.y-lo)/cThick,0.,1.);
          vec3 col=sunC*beer*phase*(.3+.7*powder)*1.05+amb*(.35+.65*hgt);
          float a=1.-exp(-k*dt*4.4/cThick); acc+=T*a*col; T*=1.-a; if(T<.03) break; }
        float alpha=1.-T; vec3 c=alpha>0.?acc/alpha:amb;
        if(!inside&&above>.5){ vec3 hz=mix(amb*1.1,horizonC(d),.45); c=mix(hz,c,alpha); alpha=max(alpha,mix(.12,.62,smoothstep(.1,.6,t0/cFade))); }   // from above, the gaps show haze over the ground far below
        float f=exp(-pow(t0/cFade,2.)*2.2); c=mix(skyBase(d),c,f*.9+.1);
        alpha=mix(alpha,max(alpha,.97),above*(1.-step(.5,float(inside)))*smoothstep(.25,.8,t0/cFade))*clamp(f*1.6,0.,1.);   // from above, the gaps far away are haze, not a window to the ground
        if(alpha<.004) discard; o=vec4(c,alpha); }`, u, { side: THREE.DoubleSide, transparent: true, depthWrite: false });
    const size = S.camera.far * 2.2, mk = (y, isTop) => { const mm = m.clone(); mm.uniforms = { ...m.uniforms, top: { value: isTop ? 1 : 0 } };
      const mesh = add(S, new THREE.PlaneGeometry(size, size, 1, 1), mm, [0, y, 0]); mesh.rotation.x = -Math.PI / 2; mesh.frustumCulled = false; mesh.renderOrder = 5;
      mesh.userData.noCast = true; mesh.userData.noReflect = true; S.follow = [...(S.follow || []), { mesh }]; return mesh; };
    const lower = mk(height - thickness * .5, false), upper = mk(height + thickness * .5, true);
    return { mesh: lower, meshes: [lower, upper], uniforms: { ...u, cH: sh.cH, cover: sh.cCover, cScale: sh.cScale, wind: sh.cWind }, height };
  }

  // Open water with sharp crests, sky reflection, a sun glitter path and light through the waves. level can rise.
  // reflect: true mirrors the objects and land above the surface (a half-resolution planar reflection). From below the
  // surface it is a bright, rippled ceiling with Snell's window; everything below the level is tinted by the water and gets caustics.
  function ocean(S, { level = 0, amp = 1, size, segments = 320, deep, shallow, speed = 1, reflect = false, clear = 14 } = {}) {
    const W = S.pal.water || ['#06121f', '#2a6470'];
    const WAVES = `uniform float amp, wspeed;
      float waveH(vec2 p, out vec2 g){ float h=0.; g=vec2(0); float a=.32*amp, w=.16, ang=.7;
        for(int i=0;i<10;i++){ vec2 dir=vec2(cos(ang),sin(ang)); float ph=dot(dir,p)*w+seconds*sqrt(9.8*w)*wspeed; float e=exp(sin(ph)-1.);
          h+=a*e; g+=a*e*cos(ph)*w*dir; a*=.7; w*=1.36; ang+=2.4; } return h; }`;
    const u = { amp: { value: amp }, wspeed: { value: speed }, deepC: { value: color(deep || W[0]) }, shallowC: { value: color(shallow || W[1]) },
      reflMap: { value: blankDepth }, reflMat: { value: new THREE.Matrix4() }, reflOn: { value: 0 } };
    const sh = S.shared; sh.waterOn.value = 1; sh.waterLvl.value = level; sh.waterC.value.copy(u.shallowC.value); sh.waterClear.value = clear;
    const vertex = `precision highp float; in vec3 position, normal; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float seconds;
      ${WAVES} out vec3 wp, wn; out vec2 suv;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 g; w.y+=waveH(w.xz,g); wp=w.xyz; wn=vec3(0,1,0); suv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;
    const m = raw(S, `${WAVES} in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 deepC, shallowC; uniform sampler2D reflMap; uniform mat4 reflMat; uniform float reflOn; uniform mat4 viewMatrix, projectionMatrix;
      float men=0.; void main(){ if(waterSplit>-1.5&&camPos.y>waterLvl-.5){ vec4 cp=projectionMatrix*viewMatrix*vec4(wp,1.); float k=cp.y/cp.w-waterSplit; if(k<0.) discard; men=1.-smoothstep(0.,.012,k); }   // split view: below the line the camera looks through the surface
        vec2 g; float h=waveH(wp.xz,g); vec3 n=normalize(vec3(-g.x,1.,-g.y)); float dist=length(camPos-wp); float det=exp(-dist*.015);
        vec2 q=wp.xz*1.1+vec2(seconds*.22,seconds*.09); float f0=fbm(q), fx=fbm(q+vec2(.07,0.)), fz=fbm(q+vec2(0.,.07));
        n=normalize(n+vec3(f0-fx,0.,f0-fz)*5.*det);
        vec3 v=normalize(camPos-wp);
        if(camPos.y<wp.y){   // seen from below: Snell's window to the sky, total reflection of the water around it
          float cosT=dot(-v,vec3(0,1,0)); float win=smoothstep(.62,.7,cosT); vec3 rf=refract(-v,-n,1.33);
          float rip=noise(wp.xz*1.5+seconds*.3)*.5+noise(wp.xz*4.-seconds*.5)*.5;
          vec3 up=mix(skyBase(normalize(rf+vec3(0,.2,0)))*1.4+sunC*pow(max(dot(normalize(rf),sunDir),0.),40.)*3.,waterC*(1.3+.8*rip),1.-win);
          o=vec4(mix(up,waterC*.5,1.-exp(-dist/(waterClear*2.))),1.); return; }
        vec3 r=reflect(-v,n); r.y=abs(r.y); float fres=.02+.98*pow(1.-max(dot(n,v),0.),5.);
        float cs=cloudShadow(wp); float s=max(dot(r,sunDir),0.); vec3 spec=sunC*(pow(s,1200.)*70.+pow(s,160.)*2.4*(.4+.6*det)+pow(s,14.)*.12)*cs*cs;
        float sss=pow(max(dot(-v,sunDir),0.),3.)*clamp(h/(amp+.001),0.,1.);
        vec3 body=(deepC*(.55+.45*max(dot(n,keyDir),0.))+shallowC*(sss*.9+clamp(h/(amp*1.4+.001),0.,1.)*.22))*(.55+.45*cs);
        float foam=smoothstep(.62,.95,h/(amp*1.25+.001)+(fbm(wp.xz*.7+seconds*.1)-.5)*.5)*det; body=mix(body,(keyC*.55+fillC*.35)*(.4+.6*cs),foam*.55);
        vec3 env=skyBase(r); if(reflOn>.5){ vec4 rq=reflMat*vec4(wp.x,waterLvl,wp.z,1.); vec4 rc=texture(reflMap,rq.xy/rq.w+n.xz*.06*(.3+.7*det)); env=mix(env,rc.rgb,rc.a); }
        vec3 c=mix(body,env,fres)+spec;
        c=mix(c,c*.25+waterC*.3,men*.8);   // the meniscus: a dark line where the surface meets the lens
        vec3 hz=normalize(vec3(-v.x,.001,-v.z)); c=mix(c,skyBase(hz),1.-exp(-dist*fogDensity*.9));
        o=vec4(c,1.); }`, u, { side: THREE.DoubleSide }, vertex);
    const span = size || S.camera.far * 2, mesh = add(S, new THREE.PlaneGeometry(span, span, segments, segments).rotateX(-Math.PI / 2), m, [0, level, 0]);
    mesh.frustumCulled = false; mesh.userData.noCast = true; mesh.userData.noReflect = true; S.water = { mesh, u, reflect, level };
    if (reflect) S.mirror = { t: gfx.target({ scale: .5, depth: true }), cam: new THREE.PerspectiveCamera(), water: S.water }; S.follow = [...(S.follow || []), { mesh, snap: span / segments }];
    return { mesh, uniforms: u, set level(y) { mesh.position.y = y; sh.waterLvl.value = y; S.water.level = y; }, get level() { return mesh.position.y; },
      // split(y): put the camera half under water, the waterline at clip-space height y (-1 bottom … 1 top); split(null) ends it.
      split(y) { sh.waterSplit.value = y === null || y === undefined ? -2 : y; } };
  }

  // Land: a valley floor of fields ringed by hills and mountains. heightAt(x, z) places things on it.
  // Fields can change colour (share, shareMix) and light up (rise, riseMix): field ranks are random, so share is a fraction of all fields.
  // farms: false for open meadow without farmland; snow: 0-1 covers the land (1 = winter); snowline: 0-1 of the height where peaks turn white.
  function terrain(S, { size = 1400, segments = 420, height = 90, valley = 120, seed = 1, fieldSize = 7, lake = null, farms = true, snow = 0, snowline = .6, erosion = true,
    grass = '#56693a', rock = '#6d6253', fieldA = '#6f8a3a', fieldB = '#c2a457', share = .5, shareTint, rise = .2, riseTint } = {}) {
    const hs = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
    const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, a = xf * xf * (3 - 2 * xf), b = yf * yf * (3 - 2 * yf);
      const p = hs(xi, yi), q = hs(xi + 1, yi), r = hs(xi, yi + 1), t = hs(xi + 1, yi + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b; };
    const fb = (x, y, o = 5) => { let v = 0, a = .5; for (let i = 0; i < o; i++) { v += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return v; };
    const rd = (x, y) => { let v = 0, a = .55; for (let i = 0; i < 6; i++) { const n = 1 - Math.abs(vn(x, y) * 2 - 1); v += a * n * n; x = x * 2.07 + 5; y = y * 2.07 + 3; a *= .5; } return v; };
    // Value noise with its gradient, and an fbm whose octaves are damped where the slope is already steep: ridges stay
    // sharp, valleys and fans stay smooth, the way erosion leaves mountains.
    const vnd = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), du = 6 * xf * (1 - xf), dv = 6 * yf * (1 - yf);
      const a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1), k = a - b - c + d;
      return [a + (b - a) * u + (c - a) * v + k * u * v, du * ((b - a) + k * v), dv * ((c - a) + k * u)]; };
    const eroded = (x, y) => { let v = 0, a = .5, gx = 0, gy = 0;
      for (let i = 0; i < 8; i++) { const [n, nx, ny] = vnd(x, y); gx += nx * a; gy += ny * a; v += a * n / (1 + (gx * gx + gy * gy) * 1.6);
        const x2 = .8 * x - .6 * y, y2 = .6 * x + .8 * y; x = x2 * 2.03 + 11; y = y2 * 2.03 + 7; a *= .5; }
      return v; };
    const heightAt = (x, z) => {
      const r = Math.hypot(x, z * 1.25) / valley, m = smooth((r - .75) / 1.1);
      const ridge = rd(x * .0035, z * .0035), peaks = erosion ? ridge * (.45 + 1.1 * eroded(x * .006 + 3, z * .006 + 1)) : ridge;   // ridged peaks, eroded flanks
      let h = 1.6 + 1.4 * fb(x * .012, z * .012, 3) + m * (height * .25 * fb(x * .004, z * .004, 3) + height * peaks * m);
      if (lake) { const d = Math.hypot(x - lake[0], z - lake[1]) / (lake[2] * (.75 + .5 * fb(x * .03 + 7, z * .03, 3))); h -= 4.5 * Math.exp(-d * d * 1.6); }
      return h;
    };
    const geo = new THREE.PlaneGeometry(size, size, segments, segments).rotateX(-Math.PI / 2), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();
    // Height map for soft terrain self-shadows: mountains cast shadows into the valley and onto each other.
    // It is read straight from the mesh, so shadows are as fine as the land that casts them.
    const N = segments + 1, hm = new Float32Array(N * N * 4); let hMax = 0;
    for (let i = 0; i < N * N; i++) { const h = pos.getY(i); hm[i * 4] = h; hMax = Math.max(hMax, h); }
    const hmap = new THREE.DataTexture(hm, N, N, THREE.RGBAFormat, THREE.FloatType); hmap.magFilter = hmap.minFilter = THREE.LinearFilter; hmap.needsUpdate = true;
    const u = { grassC: { value: color(grass) }, rockC: { value: color(rock) }, fieldA: { value: color(fieldA) }, fieldB: { value: color(fieldB) },
      shareC: { value: color(shareTint || '#c46a2c') }, riseC: { value: color(riseTint || S.pal.accent) }, fieldSize: { value: fieldSize },
      share: { value: share }, shareMix: { value: 0 }, rise: { value: rise }, riseMix: { value: 0 }, valleyR: { value: valley },
      hmap: { value: hmap }, tSeg: { value: segments }, tSize: { value: size }, tMax: { value: hMax }, farms: { value: farms ? 1 : 0 }, snowCover: { value: snow }, snowLine: { value: snowline } };
    // Scanned grounds from the library: 0 meadow, 1 soil, 2 straw, 3 rock face, 4 snow. The palette tints them, the photo gives the rest.
    const T = LIB.stack(['meadow', 'soil', 'crop', 'rock', 'snow', 'pasture']); ctx.cinema.pending.push(T.ready); Object.assign(u, LIB.scanUniforms(T));
    const m = raw(S, LIB.SCAN.replace('LAYERS', '6') + `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 grassC, rockC, fieldA, fieldB, shareC, riseC;
      uniform float tSeg, fieldSize, share, shareMix, rise, riseMix, valleyR, tSize, tMax, farms, snowCover, snowLine; uniform sampler2D hmap;
      float terrainShadow(vec3 p){ float t=1.5, sh=1., n=28.*lod, g=lod<.99?1.55:1.24; for(int i=0;i<28;i++){ if(float(i)>=n) break; vec3 q=p+keyDir*t; vec2 uv=q.xz/tSize+.5;
          if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.||q.y>tMax) break; float h=texture(hmap,(uv*(tSeg)+.5)/(tSeg+1.)).r; sh=min(sh,clamp((q.y-h)/(t*.06)+.35,0.,1.)); if(sh<.01) break; t*=g; }
        return sh; }
      // ridges across a field at distance w, spacing d: height and slope, gone before they get finer than two pixels
      vec2 ridge(float w, float d, float fw){ float a=w/d*6.2832, k=1.-smoothstep(.2,.5,fw/d); return vec2(.5+.5*sin(a),cos(a))*k; }
      void main(){ vec3 n0=normalize(wn), n=n0; float slope=1.-n.y, dist=length(camPos-wp); occl=terrainShadow(wp); micro=0.;
        vec2 G=wp.xz, dx=dFdx(G), dy=dFdy(G), sx=dFdx(wp.zy), sy=dFdy(wp.zy), fx=dFdx(wp.xy), fy=dFdy(wp.xy); float px=max(length(dx),length(dy));
        // meadow: lush in hollows, dry on ridges, photographed turf in between
        float g1=fbm(G*.012), g2=fbm(G*.07+3.); Scan md=scan2(0,2.6,5,16.,G,dx,dy); vec3 turf=pow(md.c,vec3(1.25));
        vec3 meadow=mix(grassC*vec3(.82,.92,.78),grassC*vec3(1.22,1.12,.82),smoothstep(.35,.7,g1+md.h*.4))*(.78+.4*g2)*turf; vec2 slopeG=md.g*1.1;
        // rock: an aerial photo of real rock faces, projected from the side the face looks to, with a finer copy for close shots
        vec3 stone=rockC, rn=vec3(0.); float rh=0.;
        if(slope>.07||wp.y>tMax*.22){ vec3 w=pow(abs(n),vec3(5.)); w/=w.x+w.y+w.z; vec3 rc=vec3(0.); Scan r;
          if(w.y>.08){ r=scan(3,G,dx,dy,46.); rc+=r.c*w.y; rn+=vec3(r.g.x,0.,r.g.y)*w.y; rh+=r.h*w.y; }
          if(w.x>.08){ r=scan(3,wp.zy,sx,sy,46.); rc+=r.c*w.x; rn+=vec3(0.,r.g.y,r.g.x)*w.x; rh+=r.h*w.x; }
          if(w.z>.08){ r=scan(3,wp.xy,fx,fy,46.); rc+=r.c*w.z; rn+=vec3(r.g.x,r.g.y,0.)*w.z; rh+=r.h*w.z; }
          stone=mix(rockC,sMean[3]*1.5,.45)*rc*(.86+.2*sin(wp.y*.55+fbm(G*.05)*6.)); }
        float rocky=smoothstep(.2,.34,slope+(g2-.5)*.26+rh*.22-md.h*.08);
        vec3 base=mix(meadow,stone,rocky);
        vec3 white=vec3(.93,.94,.97); if(wp.y>snowLine*HEIGHT*.7){ Scan sw=scan(4,G,dx,dy,6.); white*=mix(vec3(1.),sw.c,.8); slopeG=mix(slopeG,sw.g,.6); } base=mix(base,white,smoothstep(snowLine,snowLine+.14,wp.y/HEIGHT+(fbm(G*.05)-.5)*.3+rh*.3)*(1.-smoothstep(.46,.6,slope+rh*.4)));
        // farmland: follows the valley floor, with a ragged edge where meadow and hedges take over
        float rim=length(G*vec2(1.,1.25))/valleyR+(fbm(G*.02+9.)-.5)*.45;
        float flatK=farms*smoothstep(.12,.04,slope)*(1.-smoothstep(.62,.8,rim)), U=fieldSize*2.6;
        vec2 P=mat2(.94,-.34,.34,.94)*G/U; P+=(vec2(fbm(G*.012),fbm(G*.012+5.))-.5)*.7;
        vec2 pc=floor(P), pf=fract(P); float r1=hash(pc), ns=1.+floor(hash(pc+1.3)*3.), along=step(.5,r1);
        float cs=mix(pf.x,pf.y,along), ot=mix(pf.y,pf.x,along), st=floor(cs*ns), fc=fract(cs*ns);
        vec2 cell=pc*4.+vec2(st,along); float id=hash(cell), rank=hash(cell+3.17);
        flatK*=step(.06,hash(cell+11.))*(1.-step(.75,rim+hash(cell+2.)*.12));   // a few plots left as meadow, the edge plot by plot
        float rf=fwidth(P.x)+fwidth(P.y), across=cs*U, fw=rf*U*.7; vec3 crop=vec3(0.); vec2 cg=vec2(0.); vec3 rowDir=normalize(mix(vec3(.94,0.,-.34),vec3(.34,0.,.94),along)); float rowS=0.;
        if(flatK>.001){ Scan so=scan(1,G,dx,dy,2.2); vec3 soil=mix(vec3(.36,.25,.16),sMean[1]*2.,.5)*pow(so.c,vec3(1.15)); vec2 a=ridge(across,.8,fw), b=ridge(across+.3*noise(G*.2),3.2,fw), c=ridge(across,9.6,fw);
          if(id<.34){ float plant=smoothstep(.42,.62,a.x+md.h*.7+(1.-smoothstep(.2,.5,fw/.8))*0.); float grown=mix(.72,plant,1.-smoothstep(.2,.5,fw/.8)); crop=mix(soil*.8,fieldA*turf*(.75+.5*a.x),grown); rowS=a.y*.5; cg=md.g; }   // row crop: plants on soil
          else if(id<.58){ Scan cr=scan(2,G,dx,dy,1.8); float tram=(1.-smoothstep(.1,.16,abs(fract(across/7.)-.5)*7.*.5))*(1.-smoothstep(.3,1.2,fw)); crop=mix(fieldB*pow(cr.c,vec3(1.3))*(.86+.24*b.x),soil*.7,tram*.7); rowS=b.y*.18; cg=cr.g*1.4; }   // ripe grain with wheel tracks
          else if(id<.8){ crop=mix(fieldA,grassC,.5)*1.15*turf*(.86+.26*smoothstep(.4,.6,c.x)); rowS=c.y*.06; cg=md.g; }   // mown grass in stripes
          else { crop=soil*(.72+.5*a.x); rowS=a.y*.9; cg=so.g*1.3; } }   // ploughed soil
        crop*=(.84+.3*hash(cell+7.))*(.84+.32*fbm(G*.35+id*9.));
        crop=mix(crop,mix(fieldA,fieldB,.45)*.95,smoothstep(400.,1100.,dist));
        float e=min(min(fc,1.-fc)/ns,min(ot,1.-ot))+md.h*.008, ew=max(rf*.8,.002), edge=smoothstep(.014-ew,.014+ew,e);
        float hedge=(1.-smoothstep(.016-ew,.016+ew,e))*step(.55,hash(pc+4.2));   // some field edges are hedgerows
        float inShare=step(rank,share), inRise=step(rank,rise);
        crop=mix(crop,shareC*(.78+.34*hash(cell+5.))*(.4+.6*turf),inShare*shareMix);
        vec3 farm=mix(mix(grassC*.62+vec3(.05,.035,.015),grassC*.2,hedge)*turf,crop,edge);
        base=mix(base,farm,flatK); slopeG=mix(slopeG,cg,flatK*edge);
        // wet shore around the water
        base=mix(base,base*.45+vec3(.05,.06,.05),smoothstep(1.6,.6,wp.y)*(1.-flatK*.5));
        // snow cover: drifts settle on flat ground first, steep rock stays dark; a blue cast in shadow
        float sn=snowCover*smoothstep(.62,.3,slope+(fbm(G*.11)-.5)*.35); if(snowCover>0.){ Scan sw=scan(4,G,dx,dy,4.); sn=clamp(sn*1.15,0.,1.)*smoothstep(-.42,-.1,rh+.35*(1.-smoothstep(.1,.5,slope))); base=mix(base,vec3(.9,.92,.96)*(.84+.12*fbm(G*.03))*sw.c,sn); slopeG=mix(slopeG,sw.g*.7,sn); gloss=max(gloss,sn*.25); }
        n=normalize(n+vec3(slopeG.x,0.,slopeG.y)*(1.-rocky)*.8+rn*rocky*1.2*(1.-.7*sn)-rowDir*rowS*flatK*edge*(1.-sn)*.5);
        vec3 c=shade(mix(base,riseC*(.35+.65*dot(crop,vec3(1.4))),.6*inRise*riseMix*flatK*edge),n,wp,0.)+riseC*inRise*riseMix*flatK*edge*(.1+.05*sin(seconds*2.+id*6.)+1.1*pow(dot(crop,vec3(.6)),1.2));
        o=vec4(c,1.); }`.replace(/HEIGHT/g, (height * 1.15).toFixed(1)), u);
    S.shared.snowAll.value = snow;
    const mesh = add(S, geo, m); mesh.userData.noCast = true;
    return { mesh, uniforms: u, heightAt, set(k, v) { u[k].value = v; } };
  }

  // Scatter instanced objects (trees, rocks, people) over a terrain: where(x, z, h) decides, return false to skip.
  function scatter(S, land, { count = 600, area = [-300, 300, -300, 300], shape = 'pine', size = [3.2, 7, 3.2], tint = '#2d3b22', where = () => true, seed = 3, sway = .04, model: name, variants } = {}) {
    const pts = []; let k = 0;
    while (pts.length < count && k < count * 30) { k++; const a = Math.sin(k * 12.9898 + seed) * 43758.5453, b = Math.sin(k * 78.233 + seed * 2.1) * 12345.6789;
      const x = lerp(area[0], area[1], a - Math.floor(a)), z = lerp(area[2], area[3], b - Math.floor(b)), h = land.heightAt(x, z);
      if (where(x, z, h)) pts.push([x, h - .2, z]); }
    const from = name || (LIB.has?.(shape) ? shape : null);   // plants and rocks come from the library; `model` names another one
    if (from) { const f = models(S, from, pts, { height: size[1], vary: 0, sway, variants: variants ?? (from === 'tree' || from === 'grass' || from === 'shrub'), ...(PLANTS[from] || {}) }), rnd = i => { const v = Math.sin(i * 7.31) * .5 + .5; return .7 + .55 * v; }; f.apply(i => ({ s: rnd(i) })); return f; }
    const f = field(S, { layout: pts, shape, size, tint, sway });
    const c0 = color(tint), hsl = {}; c0.getHSL(hsl);
    const tints = Array.from({ length: 6 }, (_, k) => '#' + new THREE.Color().setHSL(hsl.h + (k - 2.5) * .012, hsl.s * (.85 + k * .05), hsl.l * (.8 + k * .08)).getHexString());
    f.apply(i => { const v = Math.sin(i * 7.31) * .5 + .5; return { s: .7 + .6 * v, h: .7 + .7 * v, tint: tints[(i * 7) % 6] }; });
    return f;
  }

  // Grass: tens of thousands of curved blades around `center` (denser near it), bending in the wind, lit through when backlit.
  // land: a terrain (or null for flat ground at y = 0). Use it in the foreground of low shots; far away terrain colour is enough.
  function grass(S, land, { center = [0, 0], radius = 40, count = 60000, height = .6, width = .05, tint = '#6d8a3a', dry = '#b9a860', wind = .35, seed = 5, where = () => true } = {}) {
    if (LIB.has?.('grass')) {   // scanned tufts from the library; count stays in blades (a tuft carries about forty)
      let r = seed * 9973 + 1; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296), pts = [], N = Math.round(count / 14);
      for (let k = 0; k < N * 3 && pts.length < N; k++) { const a = rnd() * Math.PI * 2, d = radius * Math.pow(rnd(), .8), x = center[0] + Math.cos(a) * d, z = center[1] + Math.sin(a) * d, y = land ? land.heightAt(x, z) : 0; if (where(x, z, y)) pts.push([x, y - .03 * height, z, rnd() * 6.283, .6 + .9 * rnd()]); }
      const g = models(S, 'grass', pts, { height: height * 1.5, vary: 0, sway: wind * .5, variants: true, tint, mix: .55, lift: 1.25 }); g.mesh.traverse(o => { o.userData.noCast = true; });
      return { mesh: g.mesh, count: pts.length, set wind(v) { g.set({ sway: v * .5 }); } };
    }
    const seg = 4, P = [], N = [];
    for (let i = 0; i <= seg; i++) { const y = i / seg, w = (1 - y) * .5; P.push(-w, y, 0, w, y, 0); }
    const idx = []; for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const base = new THREE.InstancedBufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); base.setIndex(idx);
    const off = new Float32Array(count * 4), sc = new Float32Array(count * 4); let r = seed * 9973 + 1, n = 0;
    const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let k = 0; k < count * 3 && n < count; k++) {
      const a = rnd() * Math.PI * 2, d = radius * Math.pow(rnd(), 1.6), x = center[0] + Math.cos(a) * d, z = center[1] + Math.sin(a) * d;
      const y = land ? land.heightAt(x, z) : 0; if (!where(x, z, y)) continue;
      off.set([x, y - .02, z, rnd() * Math.PI * 2], n * 4); sc.set([height * (.55 + .9 * rnd()), width * (.7 + .6 * rnd()), rnd(), rnd()], n * 4); n++;
    }
    base.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); base.setAttribute('aSc', new THREE.InstancedBufferAttribute(sc, 4)); base.instanceCount = n;
    const vertex = `precision highp float; in vec3 position; in vec4 aOff, aSc; uniform mat4 viewMatrix, projectionMatrix; uniform float seconds, gWind;
      out vec3 wp, wn; out vec2 suv; out vec3 kP, kN; flat out vec3 kX, kY, kZ;
      void main(){ kP=vec3(0.); kN=vec3(0.,1.,0.); kX=vec3(1.,0.,0.); kY=vec3(0.,1.,0.); kZ=vec3(0.,0.,1.); float h=position.y; float c=cos(aOff.w), s=sin(aOff.w); vec3 p=vec3(position.x*aSc.y,h*aSc.x,0.);
        float gust=gWind*(.55+.45*sin(seconds*1.4+aOff.x*.23+aOff.z*.19))+.25*(aSc.z-.5);
        vec3 q=vec3(c*p.x,p.y,s*p.x); q.x+=gust*h*h*aSc.x*.8; q.y-=abs(gust)*h*h*aSc.x*.25;
        wp=aOff.xyz+q; wn=normalize(vec3(-s,.35,c)); suv=vec2(aSc.w,h); gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`;
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 gTint, gDry;
      void main(){ vec3 n=normalize(wn); vec3 v=normalize(camPos-wp); if(dot(n,v)<0.) n=-n; float t=suv.y;
        vec3 b=mix(gTint,gDry,smoothstep(.55,1.,suv.x)*.7)*(.35+.75*t); vec3 c=shade(b,normalize(n+vec3(0,.6,0)),wp,0.);
        c+=b*keyC*pow(max(dot(-v,keyDir),0.),3.)*.6*t*occl;   // light through the blades when backlit
        o=vec4(c,1.); }`, { gTint: { value: color(tint) }, gDry: { value: color(dry) }, gWind: { value: wind } }, { side: THREE.DoubleSide }, vertex);
    const mesh = new THREE.Mesh(base, m); mesh.frustumCulled = false; mesh.userData.noCast = true; S.world.add(mesh);
    return { mesh, count: n, set wind(v) { m.uniforms.gWind.value = v; } };
  }

  // Light shafts from the sun through gaps (clouds, columns, terrain). Applied in finish().
  function rays(S, { strength = .55, decay = .965 } = {}) {
    const pass = gfx.pass(`uniform sampler2D tA; uniform vec2 uSun; uniform float uVis, uDecay;
      void main(){ vec2 uv=vUv, dl=(uv-uSun)/48.; vec3 acc=vec3(0); float w=1.;
        for(int i=0;i<48;i++){ uv-=dl; vec3 c=texture(tA,clamp(uv,0.,1.)).rgb; float l=max(c.r,max(c.g,c.b)); acc+=c*smoothstep(1.5,4.,l)*w; w*=uDecay; }
        o=vec4(acc/48.*uVis,1.); }`, { tA: null, uSun: new THREE.Vector2(.5, .5), uVis: 0, uDecay: decay });
    const mix = gfx.pass(`uniform sampler2D tA, tR; void main(){ o=vec4(texture(tA,vUv).rgb+texture(tR,vUv).rgb*1.4,1.); }`, { tA: null, tR: null });
    S.rays = { pass, mix, strength, half: gfx.target({ scale: .5 }), full: gfx.target({}), sun: V(), dir: V() };
    return S.rays;
  }

  // Real objects from profiles, so heroes stop being boxes. lathe: a profile of [radius, height] pairs turned around the
  // y axis (cups, bottles, vases, lamps, buoys, columns). extrude: a 2D outline [[x, y], ...] pushed out by depth with
  // rounded edges (signs, slabs, arrows, building fronts, a map of a country).
  function lathe(profile, { segments = 64, close = true } = {}) {
    const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
    if (close && pts[0].x > 0) pts.unshift(new THREE.Vector2(0, pts[0].y));
    const g = new THREE.LatheGeometry(pts, segments); g.computeVertexNormals(); return g;
  }
  function extrude(outline, { depth = .2, bevel = .03, curve = 8 } = {}) {
    const sh = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: curve });
    g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g;
  }
  // The 3D library: real objects and scanned surfaces (library.mjs). kit.model, kit.models, kit.surface.
  const LIB = typeof __cinemaLibrary === 'function' ? __cinemaLibrary(ctx, { THREE, gfx, raw, V, color, clamp, mirror }) : {};
  const { model, models, surface, layers } = LIB;
  const PLANTS = { tree: { lift: .6, sat: 1.3 }, pine: { lift: .9 }, oak: { lift: 1.2 } };   // the built-in plants, matched to each other
  // Geometry helpers: merge simple geometries (non-indexed), lumpy crowns for trees. aPart marks the trunk (1).
  function merge(list) {
    const parts = list.map(([g, part]) => { const n = g.index ? g.toNonIndexed() : g; return [n, part]; });
    const count = parts.reduce((t, [g]) => t + g.attributes.position.count, 0);
    const P = new Float32Array(count * 3), N = new Float32Array(count * 3), A = new Float32Array(count); let o = 0;
    for (const [g, part] of parts) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); A.fill(part, o, o + g.attributes.position.count); o += g.attributes.position.count; }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('aPart', new THREE.BufferAttribute(A, 1));
    return out;
  }
  function lumpy(radius, seed, squash = 1) {
    const g = new THREE.SphereGeometry(radius, 9, 6), p = g.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 7.1 + seed) * Math.sin(v.y * 6.3 + seed * 1.7) * Math.sin(v.z * 5.9 + seed * .7);
      v.multiplyScalar(1 + .22 * n); v.y *= squash; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  }
  // A box with rounded edges (radius r): real objects catch a highlight on their edges, primitives do not.
  function roundedBox(w, h, d, r = .1, seg = 3) {
    const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, nrm = g.attributes.normal, v = V(), c = V(), o = V();
    const lim = V(Math.max(0, w / 2 - r), Math.max(0, h / 2 - r), Math.max(0, d / 2 - r)), neg = lim.clone().negate();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(v).clamp(neg, lim); o.subVectors(v, c); if (o.lengthSq() < 1e-12) continue;
      o.normalize(); v.copy(c).addScaledVector(o, r); p.setXYZ(i, v.x, v.y, v.z); nrm.setXYZ(i, o.x, o.y, o.z); }
    return g;
  }
  const SHAPES = {
    box: () => roundedBox(1, 1, 1, .04).translate(0, .5, 0),
    sphere: () => new THREE.SphereGeometry(.5, 24, 16).translate(0, .5, 0),
    cylinder: () => new THREE.CylinderGeometry(.5, .5, 1, 24).translate(0, .5, 0),
    cone: () => new THREE.ConeGeometry(.5, 1, 24).translate(0, .5, 0),
    // conifer: trunk and three stacked, slightly ragged cones
    pine: () => merge([[new THREE.CylinderGeometry(.05, .07, .3, 6).translate(0, .15, 0), 1],
      ...[[.5, .55, .22], [.4, .45, .45], [.28, .38, .66]].map(([r, h, y], k) => [new THREE.ConeGeometry(r, h, 9, 1).rotateY(k).translate(0, y + h / 2 - .02, 0), 0])]),
    // broadleaf: trunk and a lumpy crown of three blobs
    tree: () => merge([[new THREE.CylinderGeometry(.035, .07, .5, 6).translate(0, .25, 0), 1],
      ...[[0, .74, 0, .2], [.16, .62, .1, .16], [-.15, .64, -.08, .17], [.05, .58, -.17, .14], [-.06, .86, .07, .15], [.13, .8, -.1, .13], [-.17, .78, .1, .12]]
        .map(([x, y, z, r], k) => [lumpy(r, k + 1, .85).translate(x, y, z), 0])]),
    // a hero tree for close shots: trunk, five branches and a crown of 34 leaf clusters
    oak: () => { const parts = [[new THREE.CylinderGeometry(.028, .06, .6, 10).translate(0, .3, 0), 1]];
      for (let k = 0; k < 5; k++) { const a = k * 1.257 + .3, b = new THREE.CylinderGeometry(.012, .03, .34, 6); b.translate(0, .17, 0); b.rotateZ(.75); b.rotateY(a); b.translate(0, .46 + (k % 2) * .06, 0); parts.push([b, 1]); }
      for (let k = 0; k < 34; k++) { const u = (k + .5) / 34, phi = k * 2.39996, y = .58 + .42 * u, rr = Math.sin(Math.PI * Math.min(1, u * 1.15)) * .42 + .06;
        const g = new THREE.SphereGeometry(.105 + .05 * Math.sin(k * 1.7) ** 2, 12, 9), p = g.attributes.position, v = V();
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + .18 * Math.sin(v.x * 60 + k) * Math.sin(v.y * 55 + k * .7) * Math.sin(v.z * 50)); p.setXYZ(i, v.x, v.y * .8, v.z); }
        g.computeVertexNormals(); parts.push([g.translate(Math.cos(phi) * rr, y, Math.sin(phi) * rr), 0]); }
      return merge(parts); },
    // a house: walls, gable roof (aPart 1 = roof colour, set with trunk), lit windows with glow
    house: () => { const roof = new THREE.CylinderGeometry(.62, .62, 1.06, 3, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).scale(1, .5, 1).translate(0, .78, 0);
      return merge([[roundedBox(1, .62, .9, .015).translate(0, .31, 0), 0], [roof.rotateY(Math.PI / 2), 1]]); },
    rock: () => lumpy(.5, 4, .6).translate(0, .25, 0),
  };
  // Many objects with one material: one to many, accumulation, shares of a whole, forests.
  // shape: box | sphere | cylinder | cone | pine | tree | oak (hero tree for close shots) | rock | house (trunk = roof colour). layout: [x,y,z] per item. apply((i) => ({ h, s, y, tint, glow })) every frame.
  // ao darkens the base of each object (default .45 for trees and rocks), sway moves the tops in the wind.
  function field(S, { layout, shape = 'box', size = [.4, 1, .4], tint = '#8a949a', trunk: trunkTint = '#3b2c20', ao, sway = 0, rotate = shape === 'pine' || shape === 'tree' || shape === 'oak' || shape === 'rock', kind }) {
    if (LIB.has?.(shape)) { const m = models(S, shape, layout, { height: size[1], vary: rotate ? .1 : 0, sway, variants: shape === 'tree', ...(PLANTS[shape] || {}) });   // trees, rocks and houses are library objects
      return { mesh: m.mesh, count: m.count, apply: fn => m.apply(i => { const r = fn ? fn(i) || {} : {}, s = r.s ?? 1; return { ...r, s, h: (r.h ?? 1) / Math.max(s, 1e-4) }; }) }; }
    let trunk = trunkTint;
    const geo = (SHAPES[shape] || SHAPES.box)();
    const n = layout.length, tints = new Float32Array(n * 3), glows = new Float32Array(n);
    geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tints, 3)); geo.setAttribute('aGlow', new THREE.InstancedBufferAttribute(glows, 1));
    const organic = shape === 'pine' || shape === 'tree' || shape === 'oak';
    if (shape === 'house' && trunk === '#3b2c20') trunk = '#5a3f33';
    const m = raw(S, `in vec3 wp, wn; in vec3 tint; in float glowAmt, lh, part; out vec4 o; uniform vec3 trunkC; uniform float ao, leafy;
      void main(){ vec3 n=normalize(wn); float dist=length(camPos-wp);
        if(leafy>.5&&part<.5&&dist<90.){   // leaves up close: a ragged, see-through silhouette and dark gaps inside the crown
          float lf=noise(wp.xy*7.+wp.z*3.)*.5+noise(wp.zy*9.-wp.x*2.)*.3+noise(wp.xz*15.)*.2; float edge=1.-abs(dot(n,normalize(camPos-wp)));
          if(lf<.18+edge*.42*(1.-smoothstep(40.,90.,dist))) discard; n=normalize(n+(vec3(noise(wp.yz*11.),noise(wp.xz*11.),noise(wp.xy*11.))-.5)*1.4); }
        vec3 b=mix(tint,trunkC,part); float cl=leafy*(fbm(wp.xz*4.+wp.y*3.)-.5);
        b*=(1.-ao+ao*smoothstep(0.,1.,lh))*(1.+cl*.5); b=mix(b,vec3(.88,.9,.95),snowAll*smoothstep(.45,.95,n.y+cl*.8)*.6);
        float alpha=1.; vec3 base=b; float glow=glowAmt; ${KINDS[kind] ? KINDS[kind] : `if(leafy>.5){ micro=0.; Grain s=grain(dTurf,vec2(.3,60.)); base*=1.+(part<.5?.95:.5)*s.h; n=bump(n,s.g,part<.5?.9:.5); } vec3 c=shade(base,n,wp,glow);`}
        c+=leafy*(1.-part)*tint*keyC*pow(max(dot(normalize(wp-camPos),keyDir),0.),4.)*.45*lh;   // sun through the leaves when backlit
        o=vec4(c,1.); }`, { trunkC: { value: color(trunk) }, ao: { value: ao ?? (organic || shape === 'rock' ? .45 : 0) }, leafy: { value: organic ? 1 : 0 }, sway: { value: sway } }, {}, VERT_INST);
    const mesh = new THREE.InstancedMesh(geo, m, n); mesh.frustumCulled = false; S.world.add(mesh);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), Sc = V(), Y = V(0, 1, 0), base = color(tint), cache = new Map();
    const col = h => { let v = cache.get(h); if (!v) cache.set(h, v = color(h)); return v; };
    const apply = fn => {
      for (let i = 0; i < n; i++) {
        const r = fn ? fn(i) || {} : {}, h = r.h ?? 1, s = r.s ?? 1;
        if (rotate) Q.setFromAxisAngle(Y, i * 2.399);
        P.set(layout[i][0], layout[i][1] + (r.y ?? 0), layout[i][2]); Sc.set(size[0] * s, Math.max(1e-4, size[1] * h), size[2] * s); M.compose(P, Q, Sc); mesh.setMatrixAt(i, M);
        const c = r.tint ? col(r.tint) : base; tints[i * 3] = c.r; tints[i * 3 + 1] = c.g; tints[i * 3 + 2] = c.b; glows[i] = r.glow ?? 0;
      }
      mesh.instanceMatrix.needsUpdate = true; geo.attributes.aTint.needsUpdate = true; geo.attributes.aGlow.needsUpdate = true;
    };
    apply(); return { mesh, apply, count: n };
  }
  const grid = (cols, rows, spacing = 1, [ox, oy, oz] = [0, 0, 0]) => Array.from({ length: cols * rows }, (_, i) =>
    [ox + (i % cols - (cols - 1) / 2) * spacing, oy, oz + (Math.floor(i / cols) - (rows - 1) / 2) * spacing]);

  // Drifting dust in the light: depth and air in every shot.
  function dust(S, { count = 380, area = [-6, 6, .2, 4.8, -3, 4], tint = '#f2e6d4', seed = 17 } = {}) {
    const pts = new Float32Array(count * 3), seeds = new Float32Array(count); let r = seed;
    const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < count; i++) { pts.set([lerp(area[0], area[1], rnd()), lerp(area[2], area[3], rnd()), lerp(area[4], area[5], rnd())], i * 3); seeds[i] = rnd(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pts, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
    const u = { ...LX.sunSet(S), px: { value: 900 }, tint: { value: color(tint) } };
    const p = new THREE.Points(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `precision highp float; in vec3 position; in float seed; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float px; uniform vec3 tint; out float k; out vec3 lc; ${LX.sunCode(S)}
        void main(){ vec3 p=position+vec3(cos(seconds*.17+seed*40.)*.09,sin(seconds*.11+seed*31.)*.13,sin(seconds*.2+seed*9.)*.07);
          vec4 w=modelMatrix*vec4(p,1.), e=viewMatrix*w; k=(.06+.14*seed)*smoothstep(80.,2.,-e.z); lc=tint*mix(.22,1.5,sunShade(w.xyz))+min(lampSum(w.xyz)*1.5,vec3(4.)); gl_PointSize=clamp(px*(.008+seed*.02)/max(1.,-e.z),.8,3.6); gl_Position=projectionMatrix*e; }`,
      fragmentShader: `precision highp float; in float k; in vec3 lc; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; o=vec4(lc,max(0.,1.-d)*k); }` }));
    p.userData.noCast = p.userData.noReflect = p.userData.noProbe = true; S.world.add(p); S.dust = u; return p;
  }

  // Falling flakes, rain or petals in a box around the camera's view: set(k) 0..1 turns it up. fall: units per second.
  function flakes(S, { count = 2500, area = [-40, 40, 0, 30, -40, 40], tint = '#ffffff', size = .09, fall = 3, drift = .8, seed = 5 } = {}) {
    const pts = new Float32Array(count * 3), seeds = new Float32Array(count); for (let i = 0; i < count; i++) { const r = k => { const s = Math.sin(i * 12.9898 + k * 78.233 + seed) * 43758.5453; return s - Math.floor(s); }; pts.set([r(1), r(2), r(3)], i * 3); seeds[i] = r(4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pts, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seeds, 1)); const u = { ...LX.sunSet(S), keyC: S.shared.keyC, fillC: S.shared.fillC, px: S.pixels ||= { value: 1000 }, amount: { value: 1 }, tint: { value: color(tint) }, lo: { value: V(area[0], area[2], area[4]) }, ext: { value: V(area[1] - area[0], area[3] - area[2], area[5] - area[4]) }, k: { value: new THREE.Vector3(size, fall, drift) } };
    const p = new THREE.Points(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false,
      vertexShader: `precision highp float; in vec3 position; in float seed; uniform mat4 viewMatrix, projectionMatrix; uniform float px, amount; uniform vec3 lo, ext, k, keyC, fillC; out float a; out vec3 lc; ${LX.sunCode(S)}
        void main(){ vec3 q=position; q.y=fract(q.y-seconds*k.y*(.7+.6*seed)/ext.y); vec3 w=lo+q*ext+vec3(sin(seconds*.7+seed*40.),0.,cos(seconds*.6+seed*30.))*k.z; vec4 e=viewMatrix*vec4(w,1.); float s=px*k.x*(.6+.8*seed)/max(.5,-e.z); lc=min(fillC*.55+keyC*.6*sunShade(w)+lampSum(w)*.7+.12,vec3(1.6));
          a=(1.-smoothstep(60.,160.,s))*smoothstep(0.,.08,q.y)*smoothstep(1.,.9,q.y)*step(seed,amount)*min(1.,s*.8); gl_PointSize=clamp(s,1.2,60.); gl_Position=projectionMatrix*e; }`,
      fragmentShader: `precision highp float; in float a; in vec3 lc; uniform vec3 tint; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; o=vec4(tint*lc,(1.-smoothstep(.45,1.,d))*a*.9); }` }));
    p.frustumCulled = false; p.userData.noCast = p.userData.noReflect = p.userData.noProbe = true; S.world.add(p); return { mesh: p, set: k => { u.amount.value = clamp(k); p.visible = k > .001; } };
  }

  // A glowing line through points: paths, connections, trajectories. reveal 0..1 draws it.
  function line(S, points, { tint, width = .03 } = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => V(...p)));
    const geo = new THREE.TubeGeometry(curve, Math.max(32, points.length * 24), width, 8, false);
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 lineC; uniform float reveal;
      void main(){ if(suv.x>reveal) discard; float head=exp(-(reveal-suv.x)*40.); o=vec4(lineC*(2.2+3.*head),1.); }`,
    { lineC: { value: color(tint || S.pal.accent) }, reveal: { value: 0 } });
    const mesh = add(S, geo, m); return { mesh, set: k => { m.uniforms.reveal.value = clamp(k); } };
  }

  // A wall or desk screen that shows the previous slide on entry; portal-in lands on it and portal-out opens from it.
  function screen(S, { at = [3.7, 2.9, -2.2], turn = -.32, width = 4.2, tilt = 0 } = {}) {
    const placeholder = new THREE.DataTexture(new Uint8Array([8, 12, 16, 255]), 1, 1); placeholder.needsUpdate = true;
    const u = { prev: { value: placeholder }, has: { value: 0 }, open: { value: 0 } }, h = width * 9 / 16;
    const g = new THREE.Group(); g.position.set(...at); g.rotation.y = turn; g.rotateZ(THREE.MathUtils.degToRad(tilt)); S.world.add(g);
    const back = new THREE.Mesh(new THREE.BoxGeometry(width + .2, h + .2, .1), material(S, { tint: '#141d24' })); back.position.z = -.06; g.add(back);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, h), raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform sampler2D prev; uniform float has, open;
      vec3 lin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c)); }
      void main(){ vec2 e=min(suv,1.-suv); float inner=smoothstep(.018,.024,min(e.x,e.y)); vec3 img=lin(texture(prev,clamp((suv-.024)/.952,0.,1.)).rgb);
        vec3 idle=fillC*.05+accent*.16*exp(-abs(suv.y-.5)*6.)*(.6+.4*sin(seconds*.7));
        o=vec4(mix(fillC*.012,mix(idle,img*.7,has*(1.-smoothstep(.1,.8,open))),inner),1.); }`, u));
    g.add(mesh); g.updateMatrixWorld(true);
    const quad = () => { if (!S.ready && S.rig) S.rig.pose({ p: [], t: 0, enter: 1 }); return ctx.cinema.projectQuad(mesh, S.camera, width, h); };
    return {
      mesh, quad,
      update(state, open) { const prev = ctx.cinema.previousFrame(); u.prev.value = prev ?? placeholder; u.has.value = prev ? 1 : 0; u.open.value = open; },
      portal: {
        in(state) { const p = state.enter ?? 1; return { c: ctx.cinema.portalQuad(quad(), smooth(p / .8)), a: 1 - smooth((p - .62) / .38), shade: .98 }; },
        out(state) { const p = state.exit ?? 0; return { c: ctx.cinema.portalQuad(quad(), 1 - smooth((p - .14) / .86)), a: smooth(p / .24), shade: 1 }; },
      },
      anchor() {
        const c = (quad() || []).map(([x, y]) => view.fromClip(x, y)); if (c.length < 4) return null;
        const x = c.reduce((s, [a]) => s + a, 0) / 4, y = c.reduce((s, [, b]) => s + b, 0) / 4;
        return { x, y, size: Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]), angle: Math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]) };
      },
    };
  }

  // A floating card in the frame for portal cuts when the scene has no screen: the previous slide shrinks into it (portal-in)
  // or the next slide grows out of it (portal-out). at = card centre in clip space, size = half height in clip space.
  function card(S, { at = [0, .12], size = .3 } = {}) {
    const quad = () => { const a = gfx.H / gfx.W, w = size * (16 / 9) * a, h = size;
      return [[at[0] - w, at[1] + h], [at[0] + w, at[1] + h], [at[0] + w, at[1] - h], [at[0] - w, at[1] - h]]; };
    return { quad, portal: {
      in(state) { const p = state.enter ?? 1; return { c: ctx.cinema.portalQuad(quad(), smooth(p / .8)), a: 1 - smooth((p - .55) / .45), shade: .98 }; },
      out(state) { const p = state.exit ?? 0; return { c: ctx.cinema.portalQuad(quad(), 1 - smooth((p - .14) / .86)), a: smooth(p / .24), shade: 1 }; },
    } };
  }

  // Printed paper in 3D: tickets, pages, labels, maps, receipts. draw(g, w, h, font) paints a canvas (font(name, px) returns a deck
  // font: display, displayBold, text, textMed, mono, anton, serif); the material adds paper fibres, light and shadow. The print stays
  // sharp in close-ups because its resolution is set by `px`, the canvas width. redraw() paints again after a change.
  const printFont = (name, px) => { const [wt, fam] = FONTS[name] || FONTS.display; return wt + ' ' + px + 'px "' + fam + '", Arial, sans-serif'; };
  function canvasMap(w, h, draw) {
    const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ctx.headless ? 8 : 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const paint = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#17181a'; g.textBaseline = 'alphabetic'; draw(g, c.width, c.height, printFont); t.needsUpdate = true; };
    paint(); return { t, paint };
  }
  // thinC: light that shines through the sheet passes the ink once, light that comes back from it passes twice, hence the root.
  const PRINTED = `micro=0.; thin=.3; thinC=inversesqrt(max(ink,vec3(.006))); Grain s=grain(dFibre,vec2(.05,1.2)*grainK); vec3 c=surf(base*ink*(1.+.13*s.h+.06*s.b),.86,0.,bump(n,s.g,.2),wp,glow); c=fogged(c,wp);`;
  // size: [width, height] in world units; at, rotY, tilt (degrees backward); front print only, the back stays blank.
  function print(S, { size = [1, 1.4], px = 1024, tint = '#f3efe6', glow = 0, grain: grainK = Math.max(...size), at = [0, 0, 0], rotY = 0, tilt = 0, segments = 1, bend = 0 } = {}, draw = () => {}) {
    const [w, h] = size, map = canvasMap(px, px * h / w, draw);
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float glow, grainK; uniform sampler2D map;
      void main(){ vec3 n=normalize(wn); vec3 ink=gl_FrontFacing?texture(map,suv).rgb:vec3(1.); if(!gl_FrontFacing) n=-n; ${PRINTED} o=vec4(c,1.); }`, { base: { value: color(tint) }, glow: { value: glow }, grainK: { value: grainK }, map: { value: map.t } }, { side: THREE.DoubleSide });
    const geo = new THREE.PlaneGeometry(w, h, bend ? 24 : segments, bend ? 24 : segments);
    if (bend) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h + .5; p.setZ(i, bend * h * (1 - v) * (1 - v)); } geo.computeVertexNormals(); }   // a sheet that hangs from its top edge and curls forward
    const mesh = add(S, geo, m, at); mesh.rotation.order = 'YXZ'; mesh.rotation.y = rotY; mesh.rotation.x = -tilt * Math.PI / 180; return { mesh, redraw: map.paint, set: o => { if (o.glow !== undefined) m.uniforms.glow.value = o.glow; if (o.tint) m.uniforms.base.value.copy(color(o.tint)); } };
  }

  // Many hanging or lying printed sheets in one go: tickets on a rail, ballots, photos, letters, banknotes. kinds: how many different
  // drawings there are; draw(g, w, h, font, kind) paints one front, back(g, w, h, font, kind) the other side (blank without it).
  // places: [[x, y, z, rotY?, kind?], ...]; the point is the middle of the top edge. apply(i => ({ at, y, s, rotY, lean, glow, kind })).
  // turn(k): 0..1 turns all sheets over to their back, each one when its turn comes: late(i) 0..1 (default: in the order of places).
  // shade(i): light on each sheet, 1 is full (default: every sheet a little different). gust (0-1): draught that wanders through the rows. thin: light that comes through.
  function prints(S, places, { size = [1, 1.4], kinds = 1, px = 512, tint = '#f3efe6', sway = .02, bend = .06, segments = 6, late, shade, gust = 0, thin = .3 } = {}, draw = () => {}, back) {
    const [w, h] = size, n = places.length, ph = Math.round(px * h / w), map = canvasMap(px * kinds, ph * 2, (g, W, H, font) => { for (let k = 0; k < kinds; k++) for (const [side, fn] of [[0, draw], [1, back]]) if (fn) { g.save(); g.beginPath(); g.rect(k * px, side * ph, px, ph); g.clip(); g.translate(k * px, side * ph); fn(g, px, ph, font, k); g.restore(); } });
    const geo = new THREE.PlaneGeometry(w, h, 1, segments), kind = new Float32Array(n), glow = new Float32Array(n), aK = new THREE.InstancedBufferAttribute(kind, 1), aG = new THREE.InstancedBufferAttribute(glow, 1); geo.translate(0, -h / 2, 0); geo.setAttribute('aKind', aK); geo.setAttribute('aGlow', aG); geo.setAttribute('aLate', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => clamp(late ? late(i) : i / Math.max(1, n - 1))), 1)); geo.setAttribute('aShade', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return (shade ? shade(i) : 1) * (.86 + .2 * (v - Math.floor(v))); }), 1));
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; flat in float kd, gl, sh; out vec4 o; uniform vec3 base; uniform float grainK, kinds; uniform sampler2D map;
        void main(){ vec3 n=normalize(wn); float glow=gl, bk=gl_FrontFacing?0.:1.; vec2 q=vec2(mix(suv.x,1.-suv.x,bk),suv.y); q=clamp(q,.004,.996); q=vec2((kd+q.x)/kinds,(q.y+1.-bk)*.5); vec2 dx=dFdx(suv)*vec2(1./kinds,.5), dy=dFdy(suv)*vec2(1./kinds,.5); vec3 ink=textureGrad(map,q,dx,dy).rgb; ink*=sh; if(bk>.5) n=-n; ${PRINTED.replace('thin=.3;', 'thin=' + Number(thin).toFixed(3) + ';')} o=vec4(c,1.); }`,
      { base: { value: color(tint) }, map: { value: map.t }, grainK: { value: Math.max(w, h) }, kinds: { value: kinds }, sway: { value: sway }, gust: { value: gust }, turned: { value: 0 }, dim: { value: new THREE.Vector3(w, h, bend) } }, { side: THREE.DoubleSide },
      `precision highp float; in vec3 position; in vec2 uv; in mat4 instanceMatrix; in float aKind, aGlow, aLate, aShade; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float seconds, sway, gust, turned; uniform vec3 dim; out vec3 wp, wn, kP, kN; out vec2 suv; flat out vec3 kX, kY, kZ; flat out float kd, gl, sh;
        void main(){ mat4 m=modelMatrix*instanceMatrix; float ph=m[3].x*1.7+m[3].z*1.1+m[3].y, v=-position.y/dim.y, puff=1.+gust*5.*pow(.5+.5*sin(m[3].z*.09+seconds*.7+.9*sin(m[3].x*.06+seconds*.23)),6.), a=sway*puff*(sin(seconds*1.3+ph)+.5*sin(seconds*2.3+ph*2.))+gust*sway*.7*(puff-1.), z=dim.z*v*v+a*v; vec3 p=vec3(position.xy,z*dim.y); vec3 n=normalize(vec3(0.,2.*dim.z*v+a,1.)); float tk=smoothstep(aLate*.8,aLate*.8+.2,turned)*3.14159265, tc=cos(tk), ts=sin(tk); p.xz=vec2(p.x*tc+p.z*ts,p.z*tc-p.x*ts); n.xz=vec2(n.x*tc+n.z*ts,n.z*tc-n.x*ts);
          vec4 w=m*vec4(p,1.); wp=w.xyz; wn=normalize(mat3(m)*n); suv=uv; kd=aKind; gl=aGlow; sh=aShade; kP=p; kN=vec3(0.,0.,1.); kX=normalize(m[0].xyz); kY=normalize(m[1].xyz); kZ=normalize(m[2].xyz); gl_Position=projectionMatrix*viewMatrix*w; }`);
    m.userData.own = true; const mesh = new THREE.InstancedMesh(geo, m, n); mesh.frustumCulled = false; S.world.add(mesh); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), L = new THREE.Quaternion(), P = V(), Sc = V(), Y = V(0, 1, 0), X = V(1, 0, 0);
    const apply = fn => { for (let i = 0; i < n; i++) { const r = fn ? fn(i) || {} : {}, p = r.at || places[i], s = Math.max(1e-5, r.s ?? 1); Q.setFromAxisAngle(Y, r.rotY ?? places[i][3] ?? 0); if (r.lean) Q.multiply(L.setFromAxisAngle(X, r.lean)); P.set(p[0], p[1] + (r.y ?? 0), p[2]); M4.compose(P, Q, Sc.setScalar(s)); mesh.setMatrixAt(i, M4); kind[i] = r.kind ?? places[i][4] ?? i % kinds; glow[i] = r.glow ?? 0; }
      mesh.instanceMatrix.needsUpdate = true; aK.needsUpdate = true; aG.needsUpdate = true; };
    apply(); return { mesh, apply, count: n, redraw: map.paint, turn: k => { m.uniforms.turned.value = clamp(k); } };
  }

  // A long printed strip that runs along a path: a till receipt, a measuring tape, a film, a ticker, a chart recorder.
  // path: points in world units, the strip starts at the first one. side: direction of its width there. length: the whole strip in
  // world units. draw(g, w, unit, font, from, to) paints it from the free end (0) on, in a frame of `w` pixels width; `unit` is pixels
  // per world unit, from/to the part being painted (skip what lies outside). set(L, cut): length that lies there, the free end leads; cut: length torn off the free end.
  function tape(S, path, { width = .08, length = 1, side = [0, 0, 1], px = 384, tint = '#f6f3ea', steps = 40, curl = .5, lift = 0 } = {}, draw = () => {}) {
    const unit = px / width, col = 4096, cols = Math.ceil(length * unit / col), pad = 8, map = canvasMap(cols * px, col, (g, W, H, font) => { for (let k = 0; k < cols; k++) { g.save(); g.beginPath(); g.rect(k * px, 0, px, H); g.clip(); g.translate(k * px, -k * col); draw(g, px, unit, font, k * col / unit, (k + 1) * col / unit); g.restore(); } });
    const pts = path.map(p => V(...p)), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), total = curve.getLength(), n = Math.min(4000, Math.max(24, Math.round(total * steps)));
    const pos = [], nor = [], uv = [], idx = [], q = V(), t = V(), s = V(...side).normalize(), N = V(), rows = 6; curve.arcLengthDivisions = n * 2; curve.updateArcLengths();
    for (let i = 0; i <= n; i++) { const u = i / n; curve.getPointAt(u, q); curve.getTangentAt(u, t); s.addScaledVector(t, -s.dot(t)).normalize();
      const flat = smooth((Math.hypot(t.x, t.z) - .35) / .45); if (flat > 0) s.lerp(V(-t.z, 0, t.x).normalize(), flat * .5).normalize();   // paper that runs along lies level, print up
      N.crossVectors(s, t).normalize();
      for (let j = 0; j <= rows; j++) { const x = j / rows - .5; pos.push(q.x + s.x * x * width + N.x * lift, q.y + s.y * x * width + N.y * lift, q.z + s.z * x * width + N.z * lift); nor.push(N.x, N.y, N.z); uv.push(j / rows, u * total); }
      if (i) for (let j = 0; j < rows; j++) { const a = (i - 1) * (rows + 1) + j, b = a + rows + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float glow, grainK, uLen, uCut, uUnit, uCols, uPx; uniform sampler2D map;
      void main(){ float at=uLen+uCut-suv.y; vec2 p=vec2(suv.x*uPx,at*uUnit), dx=dFdx(p), dy=dFdy(p); if(at<uCut) discard; vec3 n=normalize(wn); float k=clamp(floor(p.y/4096.),0.,uCols-1.); vec2 sc=1./vec2(uCols*uPx,4096.);
        vec2 q=vec2(clamp(p.x,4.,uPx-4.)+k*uPx,4096.-clamp(p.y-k*4096.,1.,4095.)); vec3 ink=textureGrad(map,q*sc,vec2(dx.x,-dx.y)*sc,vec2(dy.x,-dy.y)*sc).rgb; if(!gl_FrontFacing){ n=-n; ink=mix(vec3(1.),ink,.12); } ${PRINTED} o=vec4(c,1.); }`,
    { base: { value: color(tint) }, glow: { value: 0 }, grainK: { value: width * 4 }, uLen: { value: 0 }, uCut: { value: 0 }, uUnit: { value: unit }, uCols: { value: cols }, uPx: { value: px }, map: { value: map.t } }, { side: THREE.DoubleSide });
    const mesh = add(S, geo, m), per = n > 0 ? rows * 6 : 0; mesh.frustumCulled = false; const P = V();
    return { mesh, total, redraw: map.paint, set(L, cut = 0) { m.uniforms.uLen.value = L; m.uniforms.uCut.value = cut; geo.setDrawRange(0, Math.max(0, Math.min(n, Math.ceil(L / total * n))) * per); mesh.visible = L > 1e-4; }, at: L => curve.getPointAt(clamp(L / total), P).clone(), side: s };
  }

  // Camera: one shot per beat. A key is { pos, look, fov } plus optional
  //   via: [[x,y,z], ...]  a spline path from the previous key through these points (centripetal Catmull-Rom, constant speed)
  //   ease: 'inOut' | 'out' | 'in' | 'glide' | 'expo' | 'linear'   velocity profile of the move (default inOut)
  //   log: true            distance to the look point changes on a log scale (rides from 1 m to 1 km stay readable)
  //   hold: 0..1           share of the beat that holds the composed end frame (default .15); start: share to wait first
  //   roll: degrees, focus: distance in world units (default: distance to look), aperture: depth-of-field strength (kit.dof)
  // The first key is the entry shot. pose(state) adds a short entry dolly, slow breathing, mouse parallax and aspect correction.
  const EASE = {
    inOut: t => smooth(t), linear: t => clamp(t), out: t => 1 - Math.pow(1 - clamp(t), 3), in: t => Math.pow(clamp(t), 3),
    glide: t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },
    expo: t => { t = clamp(t); return t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2; },
  };
  function shots(S, keys) {
    const K = keys.map(s => ({ p: V(...s.pos), l: V(...s.look), f: s.fov ?? S.baseFov, via: (s.via || []).map(v => V(...v)), ease: EASE[s.ease] || EASE.inOut,
      log: !!s.log, hold: s.hold ?? .15, start: s.start ?? 0, roll: s.roll ?? 0, focus: s.focus, aperture: s.aperture }));
    // Catmull-Rom through the points, resampled by arc length so the camera moves at the speed the ease gives it.
    const spline = pts => { const P = [pts[0].clone().multiplyScalar(2).sub(pts[1]), ...pts, pts[pts.length - 1].clone().multiplyScalar(2).sub(pts[pts.length - 2])];
      const samples = [], lens = [0], n = 96;
      for (let j = 0; j <= n; j++) { const u = j / n * (pts.length - 1), seg = Math.min(pts.length - 2, Math.floor(u)), f = u - seg; const [a0, a1, a2, a3] = [P[seg], P[seg + 1], P[seg + 2], P[seg + 3]];
        const q = V(); for (const ax of ['x', 'y', 'z']) q[ax] = .5 * ((2 * a1[ax]) + (-a0[ax] + a2[ax]) * f + (2 * a0[ax] - 5 * a1[ax] + 4 * a2[ax] - a3[ax]) * f * f + (-a0[ax] + 3 * a1[ax] - 3 * a2[ax] + a3[ax]) * f * f * f);
        if (j) lens.push(lens[j - 1] + q.distanceTo(samples[j - 1])); samples.push(q); }
      const total = lens[n] || 1;
      return { getPointAt(t) { const L = clamp(t) * total; let j = 1; while (j < n && lens[j] < L) j++; const f = (L - lens[j - 1]) / Math.max(1e-9, lens[j] - lens[j - 1]); return samples[j - 1].clone().lerp(samples[j], clamp(f)); } }; };
    const curves = K.map((k, i) => i && k.via.length ? spline([K[i - 1].p, ...k.via, k.p]) : null);
    const pos = V(), look = V(), a = V(), b = V(), o0 = V(), o1 = V();
    const rig = {
      keys: K,
      /** Segment index and eased progress for a state: beat i moves from key i-1 to key i. */
      at(state) {
        let i = 0; for (let j = 1; j < K.length; j++) if ((state.p?.[j] ?? 0) > 0) i = j;
        if (!i) return { i, t: 1 };
        const k = K[i], raw = state.p[i] ?? 0; return { i, t: k.ease(clamp((raw - k.start) / Math.max(1e-3, 1 - k.hold - k.start))) };
      },
      pose(state) {
        const { i, t } = rig.at(state), k = K[i], prev = K[Math.max(0, i - 1)];
        let fov = k.f, roll = k.roll, ap = k.aperture;
        if (!i) { pos.copy(k.p); look.copy(k.l); }
        else {
          look.lerpVectors(prev.l, k.l, t); fov = lerp(prev.f, k.f, t); roll = lerp(prev.roll, k.roll, t); ap = lerp(prev.aperture ?? 0, k.aperture ?? 0, t);
          if (curves[i]) pos.copy(curves[i].getPointAt(t));
          else if (k.log) { o0.subVectors(prev.p, prev.l); o1.subVectors(k.p, k.l); const d0 = Math.max(1e-4, o0.length()), d1 = Math.max(1e-4, o1.length());
            o0.normalize().lerp(o1.normalize(), t).normalize(); pos.copy(look).addScaledVector(o0, Math.exp(lerp(Math.log(d0), Math.log(d1), t))); }
          else pos.lerpVectors(prev.p, k.p, t);
        }
        const aspect = gfx.W / gfx.H; S.camera.aspect = aspect; S.camera.fov = fov * (aspect < 1.58 ? 1.15 : 1);
        a.subVectors(pos, look); const dist = a.length(); a.multiplyScalar(Math.max(1, Math.pow(1.6 / aspect, .8)) * (1 + .12 * (1 - smooth((state.enter ?? 1) * 1.35))));
        b.copy(look).add(a); b.x += Math.sin((state.t || 0) * .21) * .008 * dist + (ctx.mouse?.x ?? 0) * .02 * dist;
        b.y += Math.sin((state.t || 0) * .17) * .003 * dist + (ctx.mouse?.y ?? 0) * .01 * dist;
        S.camera.position.copy(b); const steep = smooth((Math.abs(a.y) / Math.max(1e-6, a.length()) - .94) / .05); S.camera.up.set(0, 1 - steep, -steep * Math.sign(a.y || 1)); S.camera.lookAt(look);   // straight down: north is up, no spinning
        if (roll) S.camera.rotateZ(THREE.MathUtils.degToRad(roll));
        S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld(); S.ready = true;
        S.focus = (i ? lerp(prev.focus ?? prev.p.distanceTo(prev.l), k.focus ?? dist, t) : (k.focus ?? dist)); S.aperture = ap ?? 0; S.focusSet = k.focus !== undefined;
      },
    };
    S.rig = rig; return rig;
  }

  // Shadow map for the hero and everything near it: an orthographic light camera over a circle of `radius` around `center`.
  // Every kit surface receives it; meshes with userData.noCast (sky, clouds, water, terrain, dust) do not cast.
  // sun: width of the light as an angle in radians: .01 the bare sun, .03 hazy sun, .08 a window, .2 a softbox. Shadows are sharp at the foot of a thing and widen with it.
  function shadows(S, { center = [0, 0, 0], radius = 20, size = 2048, soft = 1.6, sun = .03 } = {}) {
    const t = gfx.target({ w: size, h: size, depthTexture: true });
    const cam = new THREE.OrthographicCamera(-radius, radius, radius, -radius, .1, radius * 10);
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }',   // Chrome skips a draw whose shader writes no colour
     
      vertexShader: 'void main(){ vec3 transformed=position;\n#ifdef USE_INSTANCING\n transformed=(instanceMatrix*vec4(transformed,1.)).xyz;\n#endif\n gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }' });
    const cuts = new Map(), cut = c => { let m = cuts.get(c.map); if (!m) cuts.set(c.map, m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: c.map }, cut: { value: c.cut } }, fragmentShader: 'uniform sampler2D map; uniform float cut; varying vec2 vU; void main(){ if(texture2D(map,vU).a<cut*.8) discard; gl_FragColor=vec4(1.); }',
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; vec3 transformed=position;\n#ifdef USE_INSTANCING\n transformed=(instanceMatrix*vec4(transformed,1.)).xyz;\n#endif\n gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }' })); return m; };
    const pose = c => cuts.get(c) || cuts.set(c, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { gait: c.gait, body: c.body }, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }',
      vertexShader: c.glsl + 'void main(){ vec3 transformed=posed(position);\n#ifdef USE_INSTANCING\n transformed=(instanceMatrix*vec4(transformed,1.)).xyz;\n#endif\n gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }' })).get(c);
    // Distant plants are pictures of themselves: towards the light they turn too, so a far forest has depth.
    const card = c => cuts.get(c) || cuts.set(c, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: c.uniforms, vertexShader: c.vertex, fragmentShader: 'precision highp float; in vec2 suv; uniform sampler2D mBase; out vec4 o; void main(){ if(texture(mBase,suv).a<.4) discard; o=vec4(1.); }' })).get(c);
    // Sheets that bend, sway or turn in their own vertex program throw the shadow of that shape, not of the flat sheet (which would shade the bent one).
    const own = m => cuts.get(m) || cuts.set(m, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: 'precision highp float; out vec4 o; void main(){ o=vec4(1.); }' })).get(m);
    S.shadow = { t, cam, mat, cut, pose, card, own, center: V(...center), radius };
    S.shared.shadowMap.value = t.depthTexture; S.shared.shadowOn.value = 1; S.shared.shadowSoft.value = soft; S.shared.sunSize.value = sun;
    return S.shadow;
  }

  // Depth of field on the HDR frame before post: focus follows the camera key (focus, aperture), bokeh on highlights.
  function dof(S, { aperture = 1, maxBlur = 14 } = {}) {
    const pass = gfx.pass(`uniform sampler2D tA, tD; uniform float uNear, uFar, uAp, uMax; uniform vec2 uFocus;   // nearest and farthest distance that stay sharp
      float lin(float z){ return uNear*uFar/(uFar-z*(uFar-uNear)); }
      float coc(vec2 uv){ float d=lin(texture(tD,uv).r); return clamp(max(max(uFocus.x-d,d-uFocus.y),0.)/max(d,1e-3)*uAp,0.,1.)*uMax*uRes.y/1080.; }
      void main(){ float c0=coc(vUv); vec3 acc=texture(tA,vUv).rgb; float ws=1.;
        if(c0>.4){ for(int i=0;i<32;i++){ float a=float(i)*2.39996, r=sqrt((float(i)+.5)/32.)*c0; vec2 uv=vUv+vec2(cos(a),sin(a))*r/uRes;
          float cs=coc(uv); float w=smoothstep(r-1.5,r,max(cs,c0*.6)); vec3 s=texture(tA,uv).rgb; w*=1.+.6*smoothstep(1.,3.,dot(s,vec3(.3,.59,.11))); acc+=s*w; ws+=w; } }
        o=vec4(acc/ws,1.); }`, { tA: null, tD: null, uNear: .1, uFar: 100, uFocus: new THREE.Vector2(9, 11), uAp: 0, uMax: maxBlur });
    S.dof = { pass, t: gfx.target({}), aperture };
    return S.dof;
  }

  // Caption grammar of the reference: one statement top left in the display face, a source line under it.
  // A beat with `figure` leads with the number itself, very large, then its `unit`, then the caption smaller.
  // scrim (0-1, default 1): bright or busy picture under light type is pulled down locally (dark type: lifted), only as far as needed.
  function captions(S, beats, { x = 110, y = 104, size = 76, maxWidth = 1200, figureSize = 210, scrim = 1 } = {}) {
    // Per beat: ink ('dark', 'light' or a colour) for type on a bright or dark picture, say (0-1) starts the caption later in the beat.
    const INK = { dark: ['#15181d', '#4a525c'], light: ['#fbf7ef', '#e6dfd3'] };
    const rows = beats.map(({ caption, source, figure, unit, ink: inkOf }) => {
      const items = []; let top = y; const [ink, muted] = inkOf ? INK[inkOf] || [inkOf, inkOf] : [S.pal.ink, S.pal.muted];
      const put = (text, opts, style) => { if (!text) return null; const t = ctx.text(text, { x, y: top, maxWidth, ...opts }); S.overlay.add(t); items.push([t, style]); top += (t.height ?? 0); return t; };
      if (figure) { const deep = /[gjpqy,;]/.test(figure); put(String(figure), { font: 'display', color: ink, size: figureSize, leading: deep ? 1.16 : .95 }, 'rise'); top += 4;
        put(unit, { font: 'display', color: ink, size: Math.round(size * .62), leading: 1.1 }, 'rise'); top += 18;
        put(caption, { font: 'textMed', color: muted, size: Math.round(size * .5), leading: 1.2, maxWidth: Math.min(maxWidth, 1000) }, 'fade'); }
      else put(caption, { font: 'display', color: ink, size, leading: 1.12 }, 'rise');
      top += 22; put(source, { font: 'text', color: muted, size: 28, x: x + 4, maxWidth: 1000 }, 'fade');
      items.box = [x - 24, y - 24, x + Math.max(0, ...items.map(([t]) => t.width ?? maxWidth)) + 24, top + 8];
      items.ink = (c => .2126 * c.r + .7152 * c.g + .0722 * c.b)(color(ink)); return items;
    });
    S.captionInk = rows[0]?.ink ?? 1; S.scrim = scrim;
    return { update(state) { S.captionBox = null; S.captionVis = 0; rows.forEach((items, i) => { const say = clamp(beats[i].say ?? 0, 0, .9), t = i === state.beat ? smooth(clamp(((state.p[i] ?? 0) - say) / Math.min(.37, 1 - say))) : 0;
      if (t > .02 && items.length) { S.captionBox = items.box; S.captionVis = t; S.captionInk = items.ink; }
      if (i === state.beat) globalThis.__cinemaCaption = items.length && t > .5 ? { box: items.box, ink: items.ink } : null;
      items.forEach(([text, style], k) => text.show(smooth(Math.min(1, t * 1.4 - k * .12)), { style })); }); } };
  }

  // A label pinned to a point in 3D. It slides below the visible caption block instead of running into it.
  function label(S, text, { size = 28, tint, font = 'textMed' } = {}) {
    if (typeof text !== 'string' || !text.trim()) return { place() {} };
    const t = ctx.text(text, { font, size, color: tint || S.pal.muted, align: 'center', valign: 'middle' }); S.overlay.add(t); const p = V();
    const c = color(tint || S.pal.muted), ink = .2126 * c.r + .7152 * c.g + .0722 * c.b;   // linear light, for the contrast check of the review
    return { text: t, place(at, show) {
      p.set(...at).project(S.camera); let [x, y] = view.fromClip(p.x, p.y); const b = S.captionBox, w = (t.width ?? 200) / 2, h = (t.height ?? size) / 2;
      if (b && x + w > b[0] && x - w < b[2] && y + h > b[1] && y - h < b[3]) y = b[3] + h + 14;
      t.x = x; t.y = y; t.show(p.z < 1 ? show : 0, { style: 'fade' }); (globalThis.__cinemaLabels ||= {})[text] = p.z < 1 && show > .6 ? { box: [x - w, y - h, x + w, y + h], ink } : null; } };
  }

  // Sound cues that only fire while the deck plays forward (not when seeking or stepping back).
  function cues() {
    let was = {};
    return {
      reset() { was = {}; },
      update(state, list) {
        const live = state.dt > 0 && state.dir > 0 && !ctx.headless && !ctx.audio.quiet;
        list.forEach(([on, name, opts], i) => { if (on && !was[i] && live) ctx.sfx(name, opts); was[i] = on; });
      },
    };
  }

  // Per-frame shared values, then draw, post and overlay with the palette's settings.
  // During a cut both scenes render; each then runs cheaper (half the cloud and shadow steps, shadow map and depth of
  // field kept from the last frame), so the transition holds 60 fps on a laptop GPU.
  function tick(S, state, light = 0) {
    S.cut = (state.enter ?? 1) < .999 || (state.exit ?? 0) > .001; S.shared.lod.value = S.cut ? .5 : (gfx.q ?? 1) < .95 ? .75 : 1;   // a slow frame first costs cloud and shadow steps, then a little resolution
    S.shared.seconds.value = state.t; if (!ctx.headless) S.shared.jig.value = (S.shared.jig.value + 1) % 64; S.shared.light.value = light; S.shared.camPos.value.copy(S.camera.position); if (S.dust) S.dust.px.value = S.frame.height; if (S.pixels) S.pixels.value = S.frame.height / (2 * Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)));
    if (S.air) S.air.move();   // the sky follows the sun
    const c = S.camera.position; (S.lods || []).forEach(f => f(c));
    (S.follow || []).forEach(({ mesh, y, snap }) => { const q = snap || 1; mesh.position.x = Math.round(c.x / q) * q; mesh.position.z = Math.round(c.z / q) * q; if (y) mesh.position.y = c.y; });
  }
  function shadowPass(S) {
    const L = S.shadow; L.cam.position.copy(S.shared.keyDir.value).multiplyScalar(L.radius * 4).add(L.center); L.cam.lookAt(L.center); L.cam.updateMatrixWorld();
    const hidden = []; S.world.traverse(o => { if (o.userData.noCast && o.visible) { o.visible = false; hidden.push(o); } });
    const worn = []; S.world.traverse(o => { if (!o.isMesh || !o.visible) return; const { cutout: c, posed: q, card, own } = o.material.userData || {}; worn.push([o, o.material]); o.material = own ? L.own(o.material) : card ? L.card(card) : q ? L.pose(q) : c ? L.cut(c) : L.mat; });
    gfx.draw(S.world, L.cam, L.t, { color: 0 }); worn.forEach(([o, m]) => { o.material = m; }); hidden.forEach(o => { o.visible = true; });
    S.shared.shadowMat.value.multiplyMatrices(L.cam.projectionMatrix, L.cam.matrixWorldInverse);
  }
  // Planar reflection for kit.ocean({ reflect: true }) and polished floors (kit.mirror): a mirrored camera with an oblique near plane at the surface.
  // kit.mirror(S, { level }): every kit.surface(..., { mirror: true }) at that height shows the scene upside down, sharp at the foot of things.
  function mirror(S, { level = 0 } = {}) { S.mirror ||= { t: gfx.target({ scale: .5, depth: true, mips: true }), cam: new THREE.PerspectiveCamera(), level }; return S.mirror; }
  const RP = { n: V(0, 1, 0), p: V(), view: V(), look: V(), target: V(), rot: new THREE.Matrix4(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4() };
  function mirrorPass(S) {
    const M = S.mirror, cam = S.camera, vc = M.cam, W = M.water, q = S.shared, level = W ? W.level : M.level; if (W) W.u.reflOn.value = 0; else q.mirOn.value = 0;
    if ((W && !W.mesh.visible) || cam.position.y <= level + .01) return;
    RP.p.set(cam.position.x, level, cam.position.z); RP.view.subVectors(RP.p, cam.position).reflect(RP.n).negate().add(RP.p);
    RP.rot.extractRotation(cam.matrixWorld); RP.look.set(0, 0, -1).applyMatrix4(RP.rot).add(cam.position);
    RP.target.subVectors(RP.p, RP.look).reflect(RP.n).negate().add(RP.p);
    vc.position.copy(RP.view); vc.up.set(0, 1, 0).applyMatrix4(RP.rot).reflect(RP.n); vc.lookAt(RP.target); vc.near = cam.near; vc.far = cam.far;
    vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
    (W ? W.u.reflMat : q.mirMat).value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    RP.plane.setFromNormalAndCoplanarPoint(RP.n, RP.p).applyMatrix4(vc.matrixWorldInverse); RP.clip.set(RP.plane.normal.x, RP.plane.normal.y, RP.plane.normal.z, RP.plane.constant);
    const e = vc.projectionMatrix.elements; RP.q.set((Math.sign(RP.clip.x) + e[8]) / e[0], (Math.sign(RP.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    RP.clip.multiplyScalar(2 / RP.clip.dot(RP.q)); e[2] = RP.clip.x; e[6] = RP.clip.y; e[10] = RP.clip.z + 1 - .003; e[14] = RP.clip.w;
    const hidden = []; S.world.traverse(o => { if (o.visible && (o.userData.noReflect || o.material?.userData?.mirror)) { o.visible = false; hidden.push(o); } });
    const lod = q.lod.value; q.lod.value = .5; q.shareOn.value = W ? 0 : -1;
    gfx.draw(S.world, vc, M.t, { color: 0, alpha: 0 }); q.lod.value = lod; q.shareOn.value = 1; hidden.forEach(o => { o.visible = true; });
    if (W) { W.u.reflMap.value = M.t.texture; W.u.reflOn.value = 1; } else { const t = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2); q.mirMap.value = M.t.texture; q.mirLens.value.set(t * cam.aspect, t); q.mirY.value = level; q.mirOn.value = 1; }
  }
  // Contact shadows where things meet the ground and in creases: kit.ao(S, { radius, strength }). Light shafts in dusty or misty air
  // (needs kit.shadows): kit.beams(S, { density, low, reach }). Real lamps with cones in the air: kit.lamps(S, [{ at, to, power, reach, angle }], { air }).
  // All in light.mjs.
  const { ao, beams, lamps } = LX;
  // The hero: the one object the frame is about. Name it, and the camera focuses on it (unless a key sets focus) and the
  // review checks every beat's end frame: is it on screen, big enough, clear of the caption? target: a mesh or group,
  // or a function returning a THREE.Box3 (e.g. for one instance of a field), evaluated every frame.
  const HB = { box: new THREE.Box3(), c: V(), p: V(), v: V() };
  function hero(S, target) { S.hero = target; return target; }
  function heroFrame(S) { S.focusRange = null;
    const out = { t: performance.now(), flat: !!S.flat, underwater: S.shared.waterOn.value > .5 && (S.camera.position.y < S.shared.waterLvl.value || S.shared.waterSplit.value > -1.5) };
    if (!S.hero) { globalThis.__cinemaHero = { ...out, none: true }; return; }
    if (S.flat) { const r = typeof S.hero === 'function' ? S.hero() : S.hero; if (!r || r.w === undefined) { globalThis.__cinemaHero = { ...out, none: true }; return; }
      const a = Math.max(0, Math.min(1920, r.x + r.w) - Math.max(0, r.x)) * Math.max(0, Math.min(1080, r.y + r.h) - Math.max(0, r.y)) / (1920 * 1080);
      globalThis.__cinemaHero = { ...out, box: [r.x, r.y, r.x + r.w, r.y + r.h], area: +a.toFixed(4), onscreen: a > 0 }; return; }
    const b = typeof S.hero === 'function' ? S.hero() : HB.box.setFromObject(S.hero);
    if (!b || b.isEmpty()) { globalThis.__cinemaHero = { ...out, none: true }; return; }
    b.getCenter(HB.c); if (S.dof && !S.focusSet) S.focus = HB.c.distanceTo(S.camera.position);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, front = 0, d0 = 1e9, d1 = 0;
    for (let k = 0; k < 8; k++) { HB.p.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z);
      const vz = -HB.v.copy(HB.p).applyMatrix4(S.camera.matrixWorldInverse).z; if (vz <= 0) continue; front++; d0 = Math.min(d0, vz); d1 = Math.max(d1, vz);
      HB.p.project(S.camera); const [sx, sy] = view.fromClip(HB.p.x, HB.p.y); x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy); }
    // Focus covers the hero's depth (up to a deep scene: at most 2.2 times its near distance), unless a key sets another focus.
    S.focusRange = front && !S.focusSet ? [d0 * .98, Math.min(d1 * 1.02, d0 * 2.2)] : null;
    const cx0 = Math.max(0, x0), cy0 = Math.max(0, y0), cx1 = Math.min(1920, x1), cy1 = Math.min(1080, y1);
    const area = front && cx1 > cx0 && cy1 > cy0 ? (cx1 - cx0) * (cy1 - cy0) / (1920 * 1080) : 0;
    globalThis.__cinemaHero = { ...out, box: [x0, y0, x1, y1], area: +area.toFixed(4), onscreen: area > 0 };
  }
  function finish(S, target, state, post = {}) {
    heroFrame(S);
    if (S.shadow && (!S.cut || !S.shadowDone)) { shadowPass(S); S.shadowDone = true; }
    LX.capture(S, state); if (S.mirror) mirrorPass(S);
    if (S.flat) S.flat.render(S.frame, state.t); else gfx.draw(S.world, S.camera, S.frame, { color: S.pal.bg });
    let img = S.frame;
    if (S.ao && !S.cut) img = LX.occlude(S, img);
    if (S.beams && !S.cut) img = LX.shine(S, img, state);
    if (S.rays) {
      const R = S.rays; S.camera.getWorldDirection(R.dir); const facing = R.dir.dot(S.shared.sunDir.value);
      R.sun.copy(S.shared.sunDir.value).multiplyScalar(S.camera.far * .5).add(S.camera.position).project(S.camera);
      const vis = facing > 0 ? smooth((facing - .1) / .5) * smooth(1.5 - Math.max(Math.abs(R.sun.x), Math.abs(R.sun.y)) * .75) : 0;
      R.pass.u.tA.value = img.texture; R.pass.u.uSun.value.set(R.sun.x * .5 + .5, R.sun.y * .5 + .5); R.pass.u.uVis.value = vis * R.strength; R.pass.render(R.half);
      R.mix.u.tA.value = img.texture; R.mix.u.tR.value = R.half.texture; R.mix.render(R.full); img = R.full;
    }
    const ap = (S.aperture ?? 0) * (S.dof?.aperture ?? 0);
    if (S.dof && ap > .001 && !S.cut) {
      const D = S.dof.pass.u; D.tA.value = img.texture; D.tD.value = S.frame.depthTexture; D.uNear.value = S.camera.near; D.uFar.value = S.camera.far;
      const f = S.focus ?? 10, r = S.focusRange; D.uFocus.value.set(Math.min(f * .96, r ? r[0] : f), Math.max(f * 1.04, r ? r[1] : f)); D.uAp.value = ap; S.dof.pass.render(S.dof.t); img = S.dof.t;
    }
    if (S.captionBox && S.captionVis > 0 && (S.scrim ?? 1) > 0 && !S.flat) {   // posters keep a calm caption area by design
      if (!S.scrimPass) { S.scrimT = gfx.target({}); S.scrimLow = gfx.target({ scale: .25, mips: true });
        S.scrimPre = gfx.pass(`uniform sampler2D tA; void main(){ vec3 c=texture(tA,vUv).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); o=vec4(l,l*l,0.,1.); }`, { tA: null });
        S.scrimPass = gfx.pass(`uniform sampler2D tA, tL; uniform vec4 uBox; uniform float uK, uInk;
        void main(){ vec3 c=texture(tA,vUv).rgb; vec2 px=vec2(vUv.x*1920.,(1.-vUv.y)*1080.); vec2 d=max(max(uBox.xy-px,px-uBox.zw),0.); d*=vec2(.8,1.25); float m=exp(-pow(dot(d,d)/200000.,.8));   // wide and soft like a graduated filter: no visible block
          if(m<.003){ o=vec4(c,1.); return; }
          // brightness and spread of the neighbourhood from the blurred copy: they only steer how much to dim, the picture itself stays sharp
          vec2 e=vec2(60./1920.,60./1080.); vec2 L=vec2(0.); float W=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); L+=w*textureLod(tL,vUv+vec2(x,y)*e,4.).rg; W+=w; } L/=W;
          float sd=sqrt(max(L.y-L.x*L.x,0.));
          if(uInk>.5){ float hi=L.x+sd*.9; float k=smoothstep(.3,.6,hi)*(1.-.46/max(hi,.46)); k=max(k,smoothstep(.05,.17,sd)*.28); c*=1.-k*m*uK; }
          else { float lo=L.x-sd*.9; float k=smoothstep(.72,.3,lo)*.62; c=mix(c,vec3(1.),k*m*uK); }
          o=vec4(c,1.); }`, { tA: null, tL: null, uBox: new THREE.Vector4(), uK: 1, uInk: 1 }); }
      gfx.post(img, S.scrimT, { ...S.pal.post, ...post, time: state.t });
      S.scrimPre.u.tA.value = S.scrimT.texture; S.scrimPre.render(S.scrimLow);
      const P = S.scrimPass.u; P.tA.value = S.scrimT.texture; P.tL.value = S.scrimLow.texture; P.uBox.value.set(...S.captionBox); P.uK.value = S.scrim * S.captionVis; P.uInk.value = S.captionInk > .5 ? 1 : 0;
      S.scrimPass.render(target); S.overlay.render(target); return;
    }
    gfx.post(img, target, { ...S.pal.post, ...post, time: state.t }); S.overlay.render(target);
  }

  // ---------------------------------------------------------------------------------------------------------------
  // 2D: flat poster graphics in print quality. Posters are drawn with a small Canvas 2D API in a 1920 × 1080 frame,
  // printed on paper in a shader (paper tooth, fibres, ink that soaks in, slight misregistration) and can contain the
  // next poster in a slot, so the camera zooms from poster to poster without losing resolution.
  //   const F = kit.flat(S, { palette: 'bauhaus' });
  //   const a = F.poster((d, t) => { d.field('yellow'); d.block(240, 380, 520, 440, 'red'); d.slot(1180, 520, 560, 315); });
  //   const b = F.poster((d, t) => { d.field('pink'); d.fan(960, 900, 620, { n: 26, lit: 1 }); });
  //   update: F.zoom = kit.smooth(state.p[1]);  render: kit.finish(S, target, state) draws F instead of a 3D world.
  const POSTER = {
    bauhaus: { paper: '#f4efe2', ink: '#151412', red: '#ef4129', blue: '#292ba3', yellow: '#f9c41a', mint: '#9fe3c6', pink: '#f2b3a8', sky: '#2fa0dc', orange: '#f39a3c', green: '#1f8f5f', white: '#fbf7ee', grey: '#8e8b84' },
    swiss: { paper: '#f2f0eb', ink: '#111111', red: '#e3241b', blue: '#1d4fd8', yellow: '#ffd23f', mint: '#cfe8dc', pink: '#f6d6d0', sky: '#9cc3e6', orange: '#ff7a1a', green: '#0f8a5f', white: '#ffffff', grey: '#9a9a96' },
    editorial: { paper: '#efe8da', ink: '#1d1a16', red: '#b8432f', blue: '#2e4a6b', yellow: '#e2b14a', mint: '#b9cdb7', pink: '#e7c4b4', sky: '#9bb4c7', orange: '#d0773b', green: '#4f6b45', white: '#faf6ee', grey: '#8d867b' },
    night: { paper: '#14161c', ink: '#f2eee6', red: '#ff5a3c', blue: '#5b6cff', yellow: '#ffd23f', mint: '#5fd1b0', pink: '#ff9fb3', sky: '#4fb3ff', orange: '#ff9a3c', green: '#3fbf7f', white: '#f2eee6', grey: '#5d6270' },
  };
  const FONTS = { display: [300, 'Unb'], displayBold: [800, 'Unb'], text: [400, 'Geist'], textMed: [500, 'Geist'], textBold: [650, 'Geist'],
    mono: [400, 'GeistMono'], monoMed: [500, 'GeistMono'], anton: [400, 'Anton'], serif: [400, 'Newsreader'], pixel: [400, 'Pixel'] };
  function flat(S, { palette = 'bauhaus', paper = 1, w = 1920, h = 1080 } = {}) {
    const P = { ...(POSTER[palette] || POSTER.bauhaus) };
    S.pal = { ...S.pal, ink: P.ink, muted: P.ink, post: { tone: 'none', exposure: 1, bloom: .06, threshold: 1.4, radius: .8, vignette: .1, grain: .022, halation: 0, contrast: 1.02, saturation: 1.02 } };
    const col = c => P[c] || c;
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    // a streaky dry-brush texture and a halftone dot, made once
    const brush = mk(); { const g = brush.getContext('2d'); let r = 7; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
      g.fillStyle = '#000'; for (let i = 0; i < 2600; i++) { const y = rnd() * h, x = rnd() * w, len = 40 + rnd() * 420; g.globalAlpha = .025 + rnd() * .07; g.fillRect(x, y, len, 1 + rnd() * 3); } }
    const levels = [];
    const api = (g, lv, t) => {
      const font = (name, size) => { const [wt, fam] = FONTS[name] || FONTS.display; return wt + ' ' + size + 'px "' + fam + '", Arial, sans-serif'; };
      const fill = (c, a = 1) => { g.globalAlpha = a; g.fillStyle = col(c); };
      const d = {
        P, t, w, h,
        field(c) { fill(c); g.fillRect(0, 0, w, h); },
        rect(x, y, rw, rh, c, { r = 0, rot = 0, alpha = 1, outline, lw = 5 } = {}) { g.save(); g.translate(x + rw / 2, y + rh / 2); g.rotate(rot); g.beginPath(); g.roundRect(-rw / 2, -rh / 2, rw, rh, r); if (c) { fill(c, alpha); g.fill(); } g.globalAlpha = alpha;
          if (outline) { g.strokeStyle = col(outline === true ? 'ink' : outline); g.lineWidth = lw; g.stroke(); } g.restore(); },
        // a painted block: dry-brush strokes inside, slightly ragged edges
        block(x, y, bw, bh, c, { rot = 0 } = {}) { g.save(); g.translate(x + bw / 2, y + bh / 2); g.rotate(rot); g.beginPath();
          for (let i = 0; i <= 24; i++) { const k = i / 24; g.lineTo(-bw / 2 + bw * k, -bh / 2 + Math.sin(k * 31 + x) * 3); }
          for (let i = 0; i <= 24; i++) { const k = i / 24; g.lineTo(bw / 2 - bw * k, bh / 2 + Math.sin(k * 27 + y) * 3); }
          g.closePath(); fill(c); g.fill(); g.clip(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.drawImage(brush, -bw / 2 - x * .3 % 200, -bh / 2, w, h); g.restore(); },
        circle(x, y, r, c, { stroke, lw = 6, alpha = 1 } = {}) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (c) { fill(c, alpha); g.fill(); } if (stroke) { g.globalAlpha = alpha; g.strokeStyle = col(stroke); g.lineWidth = lw; g.stroke(); } },
        ring(x, y, r0, r1, c, { from = 0, to = Math.PI * 2 } = {}) { fill(c); g.beginPath(); g.arc(x, y, r1, from, to); g.arc(x, y, r0, to, from, true); g.closePath(); g.fill(); },
        // a disc with a share filled clockwise from 12 o'clock (pie charts that read at a glance)
        pie(x, y, r, share, c, { base, start = -Math.PI / 2 } = {}) { if (base) d.circle(x, y, r, base); fill(c); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, start, start + Math.PI * 2 * clamp(share)); g.closePath(); g.fill(); },
        // a fan of n blades; `lit` blades take the accent (shares, counts out of n)
        fan(x, y, r, { n = 12, lit = 0, c = 'blue', litC = 'yellow', spread = 120, rot = 0, open = 1 } = {}) {
          const a0 = -Math.PI / 2 - THREE.MathUtils.degToRad(spread) / 2 * open + rot, da = THREE.MathUtils.degToRad(spread) * open / n;
          for (let i = 0; i < n; i++) { fill(i < lit ? litC : c); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0 + da * i + da * .04, a0 + da * (i + 1) - da * .04); g.closePath(); g.fill(); }
          d.circle(x, y, r * .16, 'red'); d.circle(x, y, r * .07, 'white'); },
        gear(x, y, r, c, { teeth = 16, rot = 0, hole = .35, holeC = 'paper', depth = .12, outline } = {}) { g.save(); g.translate(x, y); g.rotate(rot); fill(c); g.beginPath();
          for (let i = 0; i < teeth * 4; i++) { const a = i / (teeth * 4) * Math.PI * 2, rr = (i % 4 < 2) ? r : r * (1 - depth); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          g.closePath(); g.fill(); if (outline) { g.globalAlpha = 1; g.strokeStyle = col(outline === true ? 'ink' : outline); g.lineWidth = Math.max(3, r * .02); g.lineJoin = 'round'; g.stroke(); } g.restore(); if (hole) d.circle(x, y, r * hole, holeC, outline ? { stroke: outline === true ? 'ink' : outline, lw: Math.max(3, r * .02) } : {}); },
        // a row of discs, each filled by a fraction (a progress, a count, a rhythm)
        dots(x, y, n, gap, r, { c = 'ink', share = .5, phase = 0, bg = 'yellow' } = {}) { for (let i = 0; i < n; i++) { const cx = x + i * gap; d.circle(cx, y, r, c); d.pie(cx, y, r * .82, clamp(share), bg, { start: phase + i * .5 }); } },
        line(x0, y0, x1, y1, c = 'ink', { lw = 6, dash = null, cap = 'round', alpha = 1 } = {}) { g.globalAlpha = alpha; g.strokeStyle = col(c); g.lineWidth = lw; g.lineCap = cap; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); },
        arc(x, y, r, a0, a1, c = 'ink', { lw = 6, dash = null } = {}) { g.globalAlpha = 1; g.strokeStyle = col(c); g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); g.setLineDash([]); },
        // woven blocks in palette colours; `cut` (0..1) flips a share of the cells to the accent
        weave(x, y, ww, wh, { cols = 18, rows = 10, colors = ['red', 'yellow', 'blue', 'pink', 'white'], seed = 1, cut = 0, accent = 'blue' } = {}) {
          const cw = ww / cols, ch = wh / rows;
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const hsh = Math.sin(i * 12.9898 + j * 78.233 + seed) * 43758.5453 % 1, k = Math.abs(hsh);
            const horiz = (i + j) % 2 === 0; fill(k < cut ? accent : colors[Math.floor(k * 997) % colors.length]);
            if (horiz) g.fillRect(x + i * cw + 1.5, y + j * ch + ch * .12, cw - 3, ch * .76); else g.fillRect(x + i * cw + cw * .12, y + j * ch + 1.5, cw * .76, ch - 3); } },
        stripes(x, y, sw, sh, { n = 12, colors = ['red', 'white'], vertical = true } = {}) { for (let i = 0; i < n; i++) { fill(colors[i % colors.length]);
          if (vertical) g.fillRect(x + sw / n * i, y, sw / n + .5, sh); else g.fillRect(x, y + sh / n * i, sw, sh / n + .5); } },
        // fanned paper cards behind a point (piles, versions, choices)
        cards(x, y, cw, ch, { n = 5, colors = ['red', 'yellow', 'white', 'sky', 'pink'], spread = .5 } = {}) {
          for (let i = n - 1; i >= 0; i--) { g.save(); g.translate(x, y); g.rotate(-spread / 2 + spread * i / Math.max(1, n - 1)); fill('ink', .18); g.fillRect(-cw / 2 + 6, -ch + 8, cw, ch); fill(colors[i % colors.length]); g.fillRect(-cw / 2, -ch, cw, ch); g.restore(); } },
        halftone(x, y, hw, hh, c = 'ink', { cell = 14, from = .1, to = .9, angle = .4 } = {}) { fill(c); for (let j = 0; j < hh / cell; j++) for (let i = 0; i < hw / cell; i++) {
          const k = from + (to - from) * (i / (hw / cell)); g.beginPath(); g.arc(x + i * cell + (j % 2) * cell / 2, y + j * cell, cell * .5 * Math.sqrt(k), 0, 7); g.fill(); } },
        // the printer's colour bar with registration marks, across the bottom of the sheet
        colorBar(y = h - 34, { hgt = 26, colors = ['ink', 'pink', 'blue', 'mint', 'orange', 'green', 'red', 'yellow', 'sky', 'grey'] } = {}) {
          const n = 48, cw = w / n; for (let i = 0; i < n; i++) { fill(colors[i % colors.length]); g.fillRect(i * cw, y, cw + .5, hgt); }
          for (const cx of [w * .14, w * .52, w * .9]) { d.circle(cx, y + hgt / 2, hgt * .6, 'white'); d.circle(cx, y + hgt / 2, hgt * .32, null, { stroke: 'ink', lw: 2 });
            d.line(cx - hgt * .55, y + hgt / 2, cx + hgt * .55, y + hgt / 2, 'ink', { lw: 2 }); d.line(cx, y, cx, y + hgt, 'ink', { lw: 2 }); } },
        text(str, x, y, { size = 72, font: f = 'display', c = 'ink', align = 'left', base = 'alphabetic', maxWidth, alpha = 1, leading = 1.1 } = {}) {
          g.font = font(f, size); fill(c, alpha); g.textAlign = align; g.textBaseline = base;
          String(str).split('\n').forEach((line, i) => g.fillText(line, x, y + i * size * leading, maxWidth)); },
        // a number whose digits roll like a mechanical counter; value can be fractional while it counts
        counter(value, x, y, { size = 190, font: f = 'displayBold', c = 'ink', digits = 0, align = 'left', suffix = '', prefix = '' } = {}) {
          const whole = Math.max(0, value), str = (prefix || '') + Math.floor(whole).toLocaleString('en-US'), frac = whole - Math.floor(whole);
          g.font = font(f, size); const full = g.measureText(str + suffix).width, room = align === 'left' ? w - x - 40 : align === 'center' ? Math.min(x, w - x) * 2 - 80 : x - 40;
          if (full > room) { size = Math.floor(size * room / full); g.font = font(f, size); }   // shrink to stay on the sheet
          fill(c); g.textBaseline = 'alphabetic'; const tw = g.measureText(str + suffix).width;
          let cx = align === 'left' ? x : x - tw * (align === 'center' ? .5 : 1);
          g.save(); g.beginPath(); g.rect(cx - 10, y - size * .95, tw + 40, size * 1.15); g.clip();
          [...str].forEach((ch, i) => { const last = i === str.length - 1 && /\d/.test(ch); g.textAlign = 'left';
            if (last && frac > .001) { const k = frac * frac * (3 - 2 * frac); g.fillText(ch, cx, y - k * size); g.fillText(String((+ch + 1) % 10), cx, y + (1 - k) * size); }
            else g.fillText(ch, cx, y); cx += g.measureText(ch).width; });
          if (suffix) g.fillText(suffix, cx, y); g.restore(); },
        // where the next poster sits; the kit prints it there and the zoom flies into it
        slot(x, y, sw, sh = sw * h / w, { tilt = 0, border = 14, shadow = .25 } = {}) { lv.slot = { x, y, w: sw, h: sh, tilt, border };
          g.save(); g.translate(x + sw / 2, y + sh / 2); g.rotate(tilt); fill('ink', shadow); g.fillRect(-sw / 2 - border + 10, -sh / 2 - border + 14, sw + border * 2, sh + border * 2);
          fill('white'); g.fillRect(-sw / 2 - border, -sh / 2 - border, sw + border * 2, sh + border * 2);
          const ch = levels[lv.index + 1]; if (ch && ch.drawn) g.drawImage(ch.canvas, -sw / 2, -sh / 2, sw, sh); g.restore(); },
        save() { g.save(); }, restore() { g.restore(); }, rotate(a, x, y) { g.translate(x, y); g.rotate(a); g.translate(-x, -y); }, ctx: g,
      };
      return d;
    };
    const F = {
      P, palette, levels, zoom: 0, cycle: false,
      poster(draw) { const lv = { canvas: mk(), draw, index: levels.length, slot: null, drawn: false }; lv.g = lv.canvas.getContext('2d'); lv.tex = new THREE.CanvasTexture(lv.canvas); lv.tex.colorSpace = THREE.NoColorSpace; levels.push(lv); return lv; },
      paint(lv, t) { lv.g.setTransform(1, 0, 0, 1, 0, 0); lv.g.globalAlpha = 1; lv.g.globalCompositeOperation = 'source-over'; lv.slot = null; lv.draw(api(lv.g, lv, t), t); lv.drawn = true; lv.tex.needsUpdate = true; },
    };
    // print shader: base poster, the child poster inside the slot at full resolution, paper and ink
    const pass = gfx.pass(`uniform sampler2D tBase, tChild; uniform float uHasChild, uPaper; uniform vec2 uC, uSize; uniform float uTilt, uZoom; uniform vec3 uPaperC;
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
      vec2 rot(vec2 v,float a){ float c=cos(a), s=sin(a); return vec2(c*v.x-s*v.y,s*v.x+c*v.y); }
      vec3 sheet(sampler2D t, vec2 uv, float px){ vec3 c=texture(t,uv).rgb; vec3 cr=texture(t,uv+vec2(px*1.2,0.)).rgb; c.r=mix(c.r,cr.r,.35);   // slight misregistration of the red plate
        return c; }
      void main(){ vec2 res=vec2(${w}.,${h}.);
        // the view: zooming from the base sheet into its slot (log scale, slot centre to screen centre, tilt undone)
        vec2 p=(vec2(vUv.x,1.-vUv.y)-.5)*res;   // screen position in sheet units, y down like the canvas
        float s=exp(uZoom*log(res.x/uSize.x)); vec2 bp=rot(p,uTilt*uZoom)/s+res*.5+(uC-res*.5)*uZoom;
        vec2 uv=vec2(bp.x/res.x,1.-bp.y/res.y); vec3 c=sheet(tBase,uv,1./res.x/s);
        if(uHasChild>.5){ vec2 lp=rot(bp-uC,-uTilt)/uSize+.5; if(lp.x>0.&&lp.x<1.&&lp.y>0.&&lp.y<1.){ vec2 cuv=vec2(lp.x,1.-lp.y); c=sheet(tChild,cuv,1./uSize.x/s); } }
        // paper: tooth, fibres and a little ink spread into the grain
        vec2 g=gl_FragCoord.xy; float tooth=n2(g*.55)*.6+n2(g*1.7)*.4, fib=n2(vec2(g.x*.05,g.y*1.3))*n2(g*.21);
        float ink=1.-max(c.r,max(c.g,c.b)); c*=1.-uPaper*(.05*tooth+.035*fib)*(1.-ink*.6); c=mix(c,c*uPaperC,uPaper*.08);
        o=vec4(lin(c),1.); }`, { tBase: null, tChild: null, uHasChild: 0, uPaper: paper, uTime: 0, uC: new THREE.Vector2(), uSize: new THREE.Vector2(w, h), uTilt: 0, uZoom: 0, uPaperC: color(P.paper) });
    F.render = (target, t) => {
      if (!levels.length) return;
      const n = levels.length, z = Math.max(0, F.zoom), wrap = i => F.cycle ? ((i % n) + n) % n : Math.min(i, n - 1);
      let base = Math.floor(z), f = z - base; if (!F.cycle && base >= n - 1) { base = n - 1; f = 0; }
      const ib = wrap(base), ic = wrap(base + 1), ig = wrap(base + 2), ig2 = wrap(base + 3);
      // paint deepest first so each slot shows the poster inside it (four levels deep)
      const order = [ig2, ig, ic, ib].filter((v, k, a) => a.indexOf(v) === k);
      for (const i of order) { const prevIdx = levels[i].index; levels[i].index = i; F.paint(levels[i], t); levels[i].index = prevIdx; }
      const B = levels[ib], C = ib !== ic ? levels[ic] : null, sl = B.slot;
      const u = pass.u; u.tBase.value = B.tex; u.tChild.value = C ? C.tex : B.tex; u.uHasChild.value = sl && C ? 1 : 0; u.uTime.value = t;
      if (sl) { u.uC.value.set(sl.x + sl.w / 2, sl.y + sl.h / 2); u.uSize.value.set(sl.w, sl.h); u.uTilt.value = sl.tilt; } else { u.uC.value.set(w / 2, h / 2); u.uSize.value.set(w, h); u.uTilt.value = 0; }
      u.uZoom.value = sl ? f : 0; pass.render(target);
    };
    S.flat = F; return F;
  }

  // Your own surface shader with the scene's light: the fragment gets `in vec3 wp, wn; in vec2 suv;`, writes `out vec4 o`,
  // and can call shade(base, normal, wp, glow), fogged(colour, wp), noise(), fbm() and the shared uniforms.
  const shader = (S, fragment, uniforms = {}, extra = {}) => raw(S, fragment, uniforms, extra);
  const WX = __cinemaWorld(ctx);   // world.mjs: scenes computed per pixel
  return { world: WX.world, ease: WX.ease, canvas: canvasMap, THREE, clamp, smooth, lerp, EASE, roundedBox, lathe, extrude, PALETTES, SHAPES, stage, material, shader, room, horizon, sky, clouds, ocean, terrain, scatter, grass, rays, card, field, grid, dust, flakes, line, screen, shots, shadows, dof, ao, beams, lamps, mirror, hero, flat, POSTER, model, models, surface, layers, print, prints, tape, captions, label, cues, tick, finish, merge, lumpy };
}
