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
    // the bright day of a better future: a low soft sun in the picture, deep blue above it, warm haze at the horizon, olive greens, white walls. The light on things
    // comes from the side (key), the glow from ahead (sun), and a warm shimmer lies on everything that faces the lens (face), so nothing against the light turns black.
    // rise: how high the haze of the horizon and the pale blue reach (sine of the height), and how narrow the warm part around the sun is. disc: radius of the sun in degrees and its brightness.
    solar: { sky: ['#2a5a94', '#6ca0d4', '#f6ead8'], far: '#9fbcd8', sun: '#ffd6a0', key: '#ffe2bc', keyI: 3.1, fill: '#b3d1ff', fillI: 1.5, face: '#786a50', ground: '#6b7569', fog: '#b4cbe0', bg: 0x6ca0d4, rise: [.10, .36, 12], disc: [1.15, 3.4],
      ink: '#ffffff', muted: '#f6f1e6', accent: '#ffb347', water: ['#0b4356', '#2fa7a0'], cool: 1.32, bounce: 1, stage: { near: .08, far: 2600, fog: .0011, fogFall: .011, haze: 'sky', sun: [188, 8], key: [112, 34] }, post: { tone: 'aces', exposure: .92, bloom: .34, threshold: 1.02, radius: 1.05, vignette: .16, grain: .016, halation: .16, contrast: 1.05, saturation: 1.05 } },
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
  // the swell of kit.ocean: three long waves with crests a little sharper than the troughs. direction x, z, length and share of the height; heightAt() in ocean() is the same sum
  const SWELLS = [[.35, .937, 1, .56], [-.24, .971, .62, .16], [.72, .694, 1.6, .28]], SWELL = `float swellAt(vec2 p, float foot, out vec2 g){ g=vec2(0); if(seaH<=0.) return 0.; float h=0.; vec4 w; for(int i=0;i<3;i++){ w=i==0?vec4(${SWELLS[0]}):i==1?vec4(${SWELLS[1]}):vec4(${SWELLS[2].map(v => Number.isInteger(v) ? v + '.' : v)}); float k=6.2831853/(seaL*w.z), a=dot(w.xy,p)*k+seconds*sqrt(9.8*k)+seaP[i], f=exp(-k*k*foot*foot*.22)*seaH*.5*w.w; h+=f*(cos(a)+.17*cos(2.*a)); g-=w.xy*k*f*(sin(a)+.34*sin(2.*a)); } return h; }`;
  const LIGHT = `uniform vec3 keyC, fillC, fogC, camPos, camAhead, sunDir, keyDir, accent, sunC, sky0, sky1, sky2, farC, groundC, faceC, sunDisc; uniform vec3 skyRise;
    uniform float fogDensity, fogFall, fogSky, seconds, light, snowAll, lod, waterOn, waterLvl, waterClear, waterSplit, seaH, seaL; uniform vec3 seaP; uniform vec3 waterC;
    ${SWELL}
    float seaY(vec2 p){ vec2 g; return waterLvl+swellAt(p,0.,g); }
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
    vec3 horizonC(vec3 d){ if(skyOn>.5) return skyT(vec3(d.x,length(d.xz)*.035,d.z)); vec2 a=normalize(d.xz+1e-5), b=normalize(sunDir.xz+1e-5); float t=.5+.5*dot(a,b); return mix(farC,sky2,pow(t,skyRise.z)); }
    vec3 skyBase(vec3 d){ float h=d.y; vec3 c; if(skyOn>.5) c=skyT(vec3(d.x,max(h,.003),d.z)); else { c=mix(horizonC(d),sky1,smoothstep(0.,skyRise.x,h)); c=mix(c,sky0,smoothstep(skyRise.x*.92,skyRise.y,h));
      float s=max(dot(d,sunDir),0.); if(sunDisc.z<9.) c+=vec3(1.,.93,.83)*(pow(s,60.)*.34+pow(s,9.)*.10+pow(s,2.5)*.05*exp(-abs(h)*7.)); else c+=sunC*(pow(s,60.)*.35+pow(s,8.)*.12+pow(s,2.5)*.08*exp(-abs(h)*5.)); }
      if(h<0.) c=mix(c,mix(fogC,horizonC(d),fogSky)*.9,smoothstep(0.,-.12,h)); return c; }
    // What shiny surfaces reflect: the sky outdoors (ground below the horizon), a room with a bright window indoors.
    vec3 envC(vec3 r){ if(fogSky>.5) return r.y>0.?skyBase(r):mix(groundC*.5+fillC*.08,skyBase(vec3(r.x,-r.y,r.z))*.35,.3);
      vec3 room=mix(groundC*.9+keyC*.05,mix(sky1,sky0,clamp(r.y,0.,1.))*.9,smoothstep(-.15,.15,r.y));
      float w=smoothstep(.82,.9,dot(r,keyDir)); return room+keyC*w*3.; }
    // Under water. soak: what is left of white light after so many metres, red goes first. murk: the light that comes from all round, brighter from above.
    // bent: how far the refracted sun moves sideways per metre of depth.
    vec3 soak(float m){ vec3 w=waterC/max(max(waterC.r,max(waterC.g,waterC.b)),1e-3); return exp(-(1.06-pow(w,vec3(.3)))*m*1.5/waterClear); }
    vec3 murk(vec3 d, float depth){ float up=d.y*.5+.5; vec3 L=normalize(vec3(sunDir.x,max(sunDir.y,.7),sunDir.z)); return mix(waterC,vec3(dot(waterC,vec3(.2,.6,.2))),.14)*(.30+.85*smoothstep(.12,.88,up)+.6*smoothstep(.6,1.,up)+.45*pow(max(dot(d,L),0.),5.))*soak(depth*.6)*(.55+.2*keyC.r); }
    vec3 dayC(){ return mix(keyC,vec3(dot(keyC,vec3(.25,.6,.15))),.75); }   // the water has mixed the colour of a low sun with the blue of the sky
    vec2 bent(){ return sunDir.xz/sqrt(max(1.77-dot(sunDir.xz,sunDir.xz),.1)); }
    // Light shafts: four sheets of light at growing distance, long along the way the sun comes from. Sheets instead of steps along the ray: no grain, no bands.
    vec3 shafts(vec3 d, float len){ vec3 from=vec3(camPos.x,min(camPos.y,waterLvl-.02),camPos.z); vec2 bn=bent(), al=normalize(bn+1e-5), ac=vec2(-al.y,al.x); float sh=0., z=waterClear*.10, away=1./max(dot(d,camAhead),.3);   // flat sheets: on round ones the beams bend
      for(int k=0;k<4;k++){ float far=z*away; vec3 q=from+d*far; float dep=max(waterLvl-q.y,0.); vec2 sp=q.xz+bn*dep, u=vec2(dot(sp,ac),dot(sp,al)*.05)*min(1.,24./waterClear);   // a few broad beams with thin ones inside, wherever the waves let more light through; they fade on the way down
        float n1=noise(u*.55+vec2(float(k)*7.,seconds*.06)), n2=noise(u*2.6+vec2(seconds*.09,float(k)*3.)); sh+=smoothstep(.38,.98,n1*.72+n2*.34)*(.3+1.2*n2*n2)*exp(-dep*3.2/waterClear)*smoothstep(far*.75,far*1.15,len); z*=1.9; } return dayC()*mix(waterC,vec3(.6,.9,.85),.10)*sh*.16; }
    // Height fog: thick low down, thin with altitude (fogFall), coloured by the sky in that direction (fogSky).
    vec3 fogged(vec3 c, vec3 p){ vec3 v=p-camPos; float d=length(v); vec3 dir=v/max(d,1e-4); float dens=fogDensity*d;
      if(fogFall>0.){ float dy=v.y*fogFall; dens*=exp(-fogFall*max(camPos.y,0.))*(abs(dy)>1e-3?(1.-exp(-dy))/dy:1.); }
      float f=1.-exp(-dens); kDir=mix(kDir,1.,f); vec3 hd=normalize(vec3(dir.x,max(dir.y,0.)*.35+.015,dir.z)); vec3 hz=mix(horizonC(hd),sky1,.25)+sunC*pow(max(dot(dir,sunDir),0.),12.)*(sunDisc.z<9.?.12:.25);
      c=mix(c,mix(fogC,hz,fogSky),f);
      if(waterOn>.5&&min(camPos.y,p.y)<waterLvl+seaH*.6){   // light travelling through water: absorbed to the water colour, darker with depth
        float a=camPos.y-seaY(camPos.xz), b=p.y-seaY(p.xz); if(min(a,b)<0.){ float under=(a<0.&&b<0.)?1.:(a<0.?a/(a-b):b/(b-a)); float wd=d*clamp(under,0.,1.);
        vec3 T=soak(wd)*exp(-wd*.95/waterClear); c=c*T+murk(dir,max(-a,0.))*(1.-T);
        c+=shafts(dir,wd); } }
      return c; }
    // Caustics: the bright net that waves focus onto the ground under shallow water.
    float caustic(vec2 p){ float t=seconds*.32, r=0.; vec2 q=p*1.6;
      for(int i=0;i<2;i++){ vec2 w=(vec2(noise(q*.6+t),noise(q*.6+9.-t))-.5)*1.5; float a=noise(q+w+vec2(t*.7,0.)), b=noise(q*1.07+w+vec2(5.3,-t*.6)); r+=pow(max(1.-abs(a-b)*2.1,0.),2.2)*.62; q=mat2(.8,.6,-.6,.8)*q*1.73+3.7; }
      return pow(r,2.1)*(.5+smoothstep(.25,.75,noise(p*.33-t*.3)))*.62; }
    ${LX.CLOUD}
${LX.BODY}`;

  // fogFall: how fast the haze thins with height (0 = even fog, use .01-.05 outdoors); haze: 'sky' takes the sky colour, 'flat' the palette fog.
  // probe: { at: [x, y, z], near } where shiny things look from (default: just above the hero), box: [[x, y, z], [x, y, z]] the walls of the room (two corners),
  // so tables and floors mirror the right spot; window: false when the room has a real one.
  // pattern: what the sun has to pass on its way: { kind: 'window', at, facing, size, bars }, { kind: 'leaves', height, scale, density } or your own GLSL (light.mjs).
  // painted: true makes the whole place a painted model instead of a photograph: ground, rock and water without photographs, in flat dabs and strokes. Things for it: library models with simple shapes and few colours.
  function stage({ palette = 'night', painted = false, still = false, ...opts } = {}) {
    // palette: a name, or your own mood on top of one: { base: 'hall', key: '#dfe8ff', keyI: 1.8, fill: …, sky: [top, middle, horizon], post: { exposure: .8 } }
    const own = typeof palette === 'object' ? palette : null, root = PALETTES[own ? own.base : palette] || PALETTES.night, pal = own ? { ...root, ...own, post: { ...root.post, ...own.post } } : root;
    const { fov = 40, near = .1, far = 600, fog = .02, fogFall = 0, haze, sun = [-35, 28], key = sun, msaa = 4, probe, window, pattern } = { ...pal.stage, ...(opts.sun && !opts.key ? { key: opts.sun } : {}), ...opts }; if (typeof pal.post.lift === 'number') pal.post.lift = [pal.post.lift, pal.post.lift, pal.post.lift];
    const S = { pal, palette, painted, world: new THREE.Scene(), camera: new THREE.PerspectiveCamera(fov, 16 / 9, near, far), frame: gfx.target({ depthTexture: true, samples: msaa }),
      overlay: ctx.overlay(), ready: false, still, baseFov: fov, sunLit: key === sun };
    const dir = ([a, e]) => { const az = THREE.MathUtils.degToRad(a), el = THREE.MathUtils.degToRad(e); return V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize(); };
    S.shared = { seconds: { value: 0 }, light: { value: 0 }, camPos: { value: V() }, camAhead: { value: V(0, 0, -1) }, keyC: { value: color(pal.key).multiplyScalar(pal.keyI || 1) }, fillC: { value: color(pal.fill) },
      fogC: { value: color(pal.fog) }, fogDensity: { value: fog }, accent: { value: color(pal.accent) },
      sunDir: { value: dir(sun) }, keyDir: { value: dir(key) },   // sun = the disc in the sky; key = the light on objects (defaults to the sun)
      sunC: { value: color(pal.sun) }, sky0: { value: color(pal.sky[0]) }, sky1: { value: color(pal.sky[1]) }, sky2: { value: color(pal.sky[2]) },
      groundC: { value: color(pal.ground) }, farC: { value: color(pal.far || pal.fog) }, fogFall: { value: fogFall },
      faceC: { value: pal.face ? color(pal.face) : new THREE.Color(0, 0, 0) }, skyRise: { value: V(...(pal.rise || [.24, .8, 2.2])) }, sunDisc: { value: new THREE.Vector3(...(pal.disc ? [Math.cos(pal.disc[0] * 1.35 / 57.29578), Math.cos(pal.disc[0] * .85 / 57.29578), pal.disc[1]] : [.99955, .9999, 10])) },
      fogSky: { value: (haze ?? (far > 1000 ? 'sky' : 'flat')) === 'sky' ? 1 : 0 },
      snowAll: { value: 0 }, lod: { value: 1 }, waterOn: { value: 0 }, waterLvl: { value: -1e5 }, waterC: { value: new THREE.Color('#1f5964') }, waterClear: { value: 14 }, waterSplit: { value: -2 }, seaH: { value: 0 }, seaL: { value: 110 }, seaP: { value: V(0, 1.7, 3.4) }, cloudOn: { value: 0 }, cH: { value: 1e5 }, cCover: { value: 0 }, cScale: { value: .01 }, cWind: { value: new THREE.Vector2(1, .35) },
      ...detailMaps(), shadowMap: { value: blankDepth }, shadowMat: { value: new THREE.Matrix4() }, shadowOn: { value: 0 }, shadowSoft: { value: 1.6 }, ...LX.uniforms() };
    S.shared.coolMax.value = pal.cool ?? 1.3; S.shared.skyI.value = pal.fillI ?? 1; S.shared.groundI.value = pal.bounce ?? 1; S.pattern = { ...LX.pattern(pattern, S.shared.keyDir.value), on: !!pattern }; Object.assign(S.shared, S.pattern.uniforms);
    ctx.cinema?.clocks?.push(S.shared.seconds); Object.assign(LX.env(S), probe, { window: window ?? null }); if (ctx.headless || globalThis.__cinemaCost) { S.maker = gfx.owner; (globalThis.__stages ||= []).push(S); } if (!ctx.headless) (gfx.fresh ||= []).push({ scene: S.world, camera: S.camera });   // test tools turn the light live
    if (painted) glare(S, { amount: .15 });   // the sky has its own glow; more than this bleached the sky and the mountains, and two strangers called it cheap
    // S.seen('#73430e'): the light that shows as this colour, as THREE.Color; S.seen.glsl('#73430e'): the same as vec3(…) for a shader. For what gives off light by itself: sky, haze, lamps, a picture computed per pixel.
    // grade: what you hand to S.present, if it is not the grade of the palette. kit.world has its own; write SEEN(#73430e) in its GLSL.
    S.seen = (hex, grade = pal.post) => new THREE.Color(...seenLight(hex, grade)); S.seen.glsl = (hex, grade = pal.post) => 'vec3(' + seenLight(hex, grade).map(v => v.toFixed(5)).join(',') + ')';
    S.present = (img, target, grade) => present(S, img, target, grade); S.gauge = (texture, world) => gauge(S, texture, world);
    // library objects inside a computed world (world.mjs): what stands in S.world, with nothing behind it; the world puts it in front of or behind what it traced
    S.things = state => { if (!S.world.children.length) return null; const c = S.camera; c.near = S.thingsNear ?? .05; c.far = S.thingsFar ?? 400; c.updateProjectionMatrix(); tick(S, state); if (S.shadow && (!S.cut || !S.shadowDone)) { shadowPass(S); S.shadowDone = true; } LX.capture(S, state);
      S.shared.shareOn.value = 0; gfx.draw(S.world, c, S.frame, { color: 0, alpha: 0 }); S.shared.shareOn.value = 1; return S.frame; };   // here alpha is coverage: a thing full of lamplight must not turn see-through
    return S;
  }
  // A script names colours as they look on the screen; a shader needs the light that the grade turns into them. This walks the way of gfx.post backwards:
  // lift and gain, saturation, contrast, sRGB, tone curve, exposure. Bloom, vignette, haze and grain come on top and are not in it.
  function seenLight(hex, { tone = 'agx', exposure = 1, contrast = 1, saturation = 1, gain = [1, 1, 1], lift = [0, 0, 0] } = {}) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('S.seen wants a colour as #rrggbb, not ' + JSON.stringify(hex));
    if (tone === 'agx') throw new Error("S.seen knows the way back for tone 'aces' and 'none' only");
    let c = [1, 3, 5].map((i, k) => (parseInt(hex.slice(i, i + 2), 16) / 255 - lift[k]) / (gain[k] - lift[k])); const l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
    return c.map(v => Math.max(0, Math.min(1, (l + (v - l) / saturation - .5) / contrast + .5))).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).map(y => {
      if (tone !== 'aces') return y / exposure;
      y = Math.min(y, .97); const a = 2.51 - 2.43 * y, b = .03 - .59 * y, d = -.14 * y; return (Math.sqrt(Math.max(0, b * b - 4 * a * d)) - b) / (2 * a) / exposure; });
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
  function material(S, { tint = '#8a949a', glow = 0, kind = 'matte', thin } = {}) {   // thin 0..1 for paper: how much light from behind comes through (default .32)
    const body = (KINDS[kind] || KINDS.matte).replace('thin=.32', 'thin=' + clamp(Number(thin ?? .32)).toFixed(3));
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
  // The whole sky as one function: the gradient of the mood, the sun, high streaks (cirrus) and a ceiling of cloud that stops above the horizon and is
  // lit from below on the side of the sun. The dome draws it sharp; water mirrors a picture of it, blurred as far as its waves are rough.
  const SKY = `uniform float cirrus, puffs; uniform vec4 deck; float veiled=0.;
    // white clouds in loose rows above the horizon, flat below and round on top, bright on the side of the sun
    // every cloud is a heap of balls on a flat foot; each ball has a light and a dark side of its own. at: middle of the foot, size: half its width and its height, sun: where the light comes from; adds to D how much cloud there is and to L how much light is on it
    void heap(vec2 p, vec2 at, vec2 size, float id, vec2 sun, inout float D, inout float L){ float up=(p.y-at.y)/size.y, edge=smoothstep(-.05,.10,up), lean=(hash(vec2(id,67.))-.5)*.9; if(abs(p.x-at.x)>size.x*1.3||edge<=0.||up>2.7) return;
      vec3 body[5]; for(int k=0;k<20;k++){ float a=hash(vec2(id,71.+float(k))), b=fract(a*17.31); vec2 o; float r;   // five large balls on the foot, fifteen small ones sit on their upper side
        if(k<5){ float u=(float(k)+.5)/5.*2.-1.; r=size.y*(.34+.62*max(0.,1.-(u-lean)*(u-lean)*1.1))*(.75+.4*a); o=vec2(at.x+u*(size.x-r*.55),at.y+r*.22); body[k]=vec3(o,r); }
        else { vec3 B=body[k-(k/5)*5]; float t=.25+2.64*b; r=B.z*(.34+.30*a); o=B.xy+B.z*.80*vec2(cos(t),sin(t)); }
        vec2 v=(p-o)/r; float m=1.-dot(v,v); if(m<=0.) continue; m*=m*edge*(k<5?1.:1.6); D+=m; L+=m*(.5+.46*dot(v,sun)+.24*min(up-.75,1.)); } }
    vec2 heaps(vec2 q, vec2 e, float cells, float row, float foot, float share, vec2 sun){ float c=floor(q.x), D=0., L=0.;
      for(int j=-1;j<=1;j++){ float id=mod(c+float(j),cells)+row*113.; if(hash(vec2(id,3.))>share) continue; float wide=.30+.36*hash(vec2(id,17.)); heap(q+e,vec2(c+float(j)+.5+(hash(vec2(id,41.))-.5)*.5,foot+(hash(vec2(id,53.))-.5)*.16),vec2(wide,wide*(.24+.26*hash(vec2(id,29.)))),id,sun,D,L); }
      return vec2(D,L/max(D,1e-4)); }
    uniform vec4 bankAt[8]; uniform float bankN;   // clouds the author has put somewhere: angle, height of the foot, half the width, height, all in radians
    vec2 banked(vec2 q, vec2 e, vec2 sun){ float D=0., L=0.; for(int i=0;i<8;i++){ if(float(i)>=bankN) break; vec4 b=bankAt[i]; float x=q.x-b.x; x-=6.2831853*floor(x/6.2831853+.5); heap(vec2(x,q.y)+e*b.z*2.6,vec2(0.,b.y),vec2(b.z,b.w*.62),float(i)*7.+311.,sun,D,L); } return vec2(D,L/max(D,1e-4)); }
    vec2 frays(vec2 q){ return (vec2(noise(q*9.+3.),noise(q*9.+57.))-.5)*vec2(.07,.045)+(vec2(noise(q*23.+9.),noise(q*23.+71.))-.5)*.042+(vec2(noise(q*57.+5.),noise(q*57.+31.))-.5)*.022; }
    float ceilN(vec2 q){ float w=fbm(q*.31+11.); q+=vec2(w*1.5,w*.8); return fbm(q*vec2(.5,1.05)+seconds*.005)*.66+fbm(q*vec2(1.6,3.1)+w*2.)*.34; }
    vec3 skyFull(vec3 d, float disc){ vec3 c=skyBase(d); float s=max(dot(d,sunDir),0.), k=0.; c+=sunC*(smoothstep(sunDisc.x,sunDisc.y,s)*sunDisc.z*disc+pow(s,900.)*2.5*min(sunDisc.z*.1,1.)+(sunDisc.z<9.?pow(s,420.)*.75:0.));
      if(d.y>0.&&cirrus>0.){ vec2 q=d.xz/(d.y+.12); float w=fbm(vec2(q.x*1.1,q.y*4.2)+seconds*.004+3.); vec2 cq=vec2(q.x*.55+q.y*.12,q.y*2.1)+w*.35; float fl=.5*textureLod(dMetal,cq*.21,0.).g+.3*textureLod(dMetal,vec2(q.y*.5+w*.2,q.x*.35)*.8,1.).r+.2*textureLod(dMetal,cq*.9,1.).r; k=smoothstep(.5,.86,w*.72+fl*.36)*cirrus*smoothstep(0.,.2,d.y);
        c=mix(c,mix(sky1*.9,sunC*1.2,.35+.65*pow(s,3.)),k*.55); }
      if((puffs>0.||bankN>0.)&&d.y>0.&&d.y<.46){ float dir=atan(d.x,-d.z), back=.5*smoothstep(2.7,3.14159,abs(dir)), toSun=atan(sunDir.x,-sunDir.z)-dir; vec2 sun=normalize(vec2(clamp(sin(toSun)*2.5,-1.,1.),.75)), h=vec2(length(d.xz),d.y);
        for(int i=0;i<3;i++){ if(i<2?puffs<=0.:bankN<=0.) continue; float cells=i==0?17.:29., w=cells/6.2831853; vec2 q=vec2(dir*w+seconds*(i==0?.0016:.0011),d.y*w), e=frays(q+float(i)*37.); if(back>0.) e=mix(e,frays(q-vec2(sign(dir)*cells,0.)+float(i)*37.),back);   // the angle jumps behind the camera: there both ends are mixed
          vec2 a=i<2?heaps(q,e,cells,float(i),i==0?.60:.24,i==0?.42:.85,sun):banked(vec2(dir,d.y),e,sun); float cov=smoothstep(.015,.34,a.x)*(i<2?min(puffs,1.):1.); if(cov<=0.) continue; veiled=max(veiled,cov);
          float lit=smoothstep(.26,.84,a.y+(e.x*sun.x+e.y*sun.y)*2.4), glow=pow(s,5.); vec3 dark=mix(mix(sky1,vec3(.56,.65,.79),.55)*.80,horizonC(d),.22), cl=mix(dark,vec3(1.,.985,.955)*1.22,lit)+sunC*(.22+.45*(1.-smoothstep(.1,.9,a.x)))*glow;
          c=mix(c,mix(horizonC(d),cl,.35+.65*smoothstep(0.,.10,d.y)),cov*(1.-.5*smoothstep(.985,1.,s))); } }
      if(d.y>0.&&deck.x>0.){ vec2 b=normalize(sunDir.xz+1e-5); vec2 q=d.xz/(d.y+.055)*deck.z; float n=ceilN(q), m=ceilN(q+b*.4);   // a second look one step towards the sun: the difference is light on the flank
        float dir=atan(d.x,-d.z), edge=deck.y*(.45+1.1*mix(fbm(vec2(dir*2.3,d.y*4.+3.)),fbm(vec2((dir-sign(dir)*6.2831853)*2.3,d.y*4.+3.)),.5*smoothstep(2.4,3.14159,abs(dir)))), cover=smoothstep(edge*.4,edge*1.7,d.y)*smoothstep(1.-deck.x,1.30-deck.x,n+.34), lit=clamp(.42+(n-m)*3.4,0.,1.), low=exp(-max(d.y-edge,0.)*6.5), rim=0.;
        if(deck.w>0.){ float gone=deck.w*1.15-(acos(clamp(dot(d,sunDir),-1.,1.))+(n-.5)*.75+(fbm(q*1.9+3.)-.5)*.30); cover*=1.-smoothstep(0.,.14,gone); rim=exp(-abs(gone+.05)*11.)*min(1.,deck.w*3.); }   // open: the ceiling tears round the sun, the torn edge catches its light
        vec2 a2=normalize(d.xz+1e-5); float close=pow(.5+.5*dot(a2,b),16.), fold=clamp(.06+.80*n*(.35+1.05*lit),0.,1.25);   // the two upper colours of the sky are the dark and the light side of its clouds
        vec3 body=mix(sky0*.85,sky1*1.12,fold); body=mix(body,vec3(.92,1.,1.1)*dot(body,vec3(.3,.55,.15)),.35);
        vec3 under=body+mix(sky1*.30,sky2*.8+sunC*.20,close)*low*(.06+lit*lit*.85)*mix(.55,1.,close)+(sky2*.8+sunC*.55)*rim*(.15+.85*lit); c=mix(c,under,cover*.97); veiled=max(veiled,cover*.97); }
      return c; }`;
  function sky(S, { cirrus = S.pal.rise ? .25 : .35, puffs = S.pal.rise ? .9 : 0, banks = [], real = false, ceiling = 0 } = {}) {
    if (!Array.isArray(banks) || banks.length > 8 || banks.some(b => !Array.isArray(b) || b.length !== 4 || !b.every(Number.isFinite) || !(b[2] > 0 && b[3] > 0))) throw new Error('kit.sky: banks are up to 8 clouds as [direction, foot, width, height] in degrees; direction 0 is -z, positive to the right, foot is the height above the horizon.');
    if (real) LX.realSky(S, real === true ? {} : real);
    const D = typeof ceiling === 'object' ? ceiling : { cover: ceiling }, u = { cirrus: { value: cirrus }, puffs: { value: real ? 0 : puffs }, bankN: { value: banks.length }, bankAt: { value: Array.from({ length: 8 }, (_, i) => { const [a = 0, y = 0, w = 1, h = 1] = (banks[i] || []).map(v => v * Math.PI / 180); return new THREE.Vector4(a, y, w / 2, h); }) }, deck: { value: new THREE.Vector4(D.cover ?? .8, D.edge ?? .16, D.scale ?? 1.5, D.open ?? 0) } };
    u.uCut = S.skyCut ||= { value: 0 };   // for kit.godrays: see finish()
    const m = raw(S, `${SKY} uniform float uCut; in vec3 wp, wn; in vec2 suv; out vec4 o;
      void main(){ vec3 d=normalize(wp-camPos); vec3 c=skyFull(d,1.);
        float sl=waterOn>.5?seaY(camPos.xz):0.; if(waterOn>.5&&(camPos.y<sl||(waterSplit>-1.5&&d.y<0.))) { c=murk(d,max(sl-camPos.y,0.)); if(d.y<.35) c+=shafts(d,1e3)*(1.-smoothstep(.1,.35,d.y)); }   // from under water the world fades into the water colour
        c+=(hash(gl_FragCoord.xy+fract(seconds))-.5)*.004; o=vec4(c,1.); if(uCut>.5) kDir=veiled; }`,
    u, { side: THREE.BackSide, depthWrite: false });
    const dome = add(S, new THREE.SphereGeometry(S.camera.far * .9, 64, 32), m); dome.renderOrder = -10; dome.frustumCulled = false; dome.userData.noCast = true; dome.userData.noReflect = true;
    S.follow = [...(S.follow || []), { mesh: dome, y: true }]; S.heaven = { u };
    // set({ cover, edge, scale, open }): in update, for a sky that closes or opens
    return { dome, uniforms: u, set(o) { const v = u.deck.value; v.set(o.cover ?? v.x, o.edge ?? v.y, o.scale ?? v.z, o.open ?? v.w); } };
  }
  // The sky as a picture for water: all round, the lines close to the horizon get most of the height. Drawn again when the clouds have moved or the light has changed.
  function panorama(S) { const H = S.heaven, q = S.shared; if (!H) return null;
    if (!H.t) { H.t = gfx.target({ w: 1024, h: 512, mips: true, wrap: THREE.RepeatWrapping }); H.t.texture.wrapT = THREE.ClampToEdgeWrapping; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      const m = raw(S, `${SKY} in vec2 suv; out vec4 o; void main(){ float a=(suv.x-.5)*6.2831853, y=suv.y*suv.y, c=sqrt(max(1.-y*y,0.)); o=vec4(min(skyFull(vec3(sin(a)*c,max(y,.0005),-cos(a)*c),0.),vec3(30.)),1.); }`, H.u, { depthTest: false, depthWrite: false }, 'precision highp float; in vec3 position; out vec2 suv; void main(){ suv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }');
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; H.s = new THREE.Scene(); H.s.add(mesh); H.c = new THREE.Camera(); }
    const key = [Math.round(q.seconds.value * (ctx.headless ? 1e3 : 2)), q.sunDir.value.y.toFixed(3), q.sunDir.value.x.toFixed(3), q.sky1.value.r.toFixed(3), q.sky2.value.r.toFixed(3), q.sunC.value.r.toFixed(3), H.u.deck.value.x.toFixed(2), H.u.deck.value.w.toFixed(3)].join();
    if (key !== H.key) { H.key = key; gfx.r.setRenderTarget(H.t); gfx.r.render(H.s, H.c); gfx.r.setRenderTarget(null); } return H.t.texture; }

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
  // through: true shows bed, rocks and chains through the surface when the lens looks at it from above (clear says how far): the water in front shines in its own colour.
  // glitter: 1 is the narrow path of a calm evening, 3 a field of sparks across half the picture; sparks: their colour (default: the sun).
  // In a painted world (kit.stage({ painted: true })) the water is laid down in flat strokes across the view, each one mirrors its own piece of sky; strokes: 0-1 sets how strongly, also elsewhere.
  function ocean(S, { level = 0, amp = 1, wind = Math.min(1.1, .18 + .77 * amp), grain = 1, swell = 0, length = 110, size, segments = 320, deep, shallow, speed = 1, reflect = false, through = false, clear = 14, body, shore = null, mist = .002, glitter = 1, sparks, strokes = S.painted ? 1 : 0 } = {}) {
    const W = S.pal.water || ['#06121f', '#2a6470'], span = size || S.camera.far * 2, sea = WX.waves({ size: [23 * grain, 5.3 * grain], slope: [.10, .21], dir: .8, spread: .95, fine: .45 });
    const WAVES = `uniform float amp, wspeed, cell;
      // swell: ten long waves with steep crests. foot: how much water one pixel (or one step of the mesh) covers; what is shorter fades out and is handed on as roughness v
      float waveH(vec2 p, float foot, out vec2 g, out float v){ float h=0.; g=vec2(0); v=0.; float a=.32*amp, w=.16, ang=.7;
        for(int i=0;i<10;i++){ vec2 dir=vec2(cos(ang),sin(ang)); float ph=dot(dir,p)*w+seconds*sqrt(9.8*w)*wspeed; float e=exp(sin(ph)-1.), k=exp(-w*w*foot*foot*.22);
          h+=a*mix(.47,e,k); g+=a*e*cos(ph)*w*k*dir; v+=(1.-k*k)*a*a*w*w*.13; a*=.7; w*=1.36; ang+=2.4; } return h; }`;
    const u = { amp: { value: amp }, wspeed: { value: speed }, cell: { value: span / segments }, wind: { value: wind }, deepC: { value: color(deep || W[0]) }, shallowC: { value: color(shallow || W[1]) }, pan: { value: blankDepth }, panOn: { value: 0 }, mist: { value: mist }, ...sea.uniforms,
      reflMap: { value: blankDepth }, reflMat: { value: new THREE.Matrix4() }, reflOn: { value: 0 }, bedMap: { value: blankDepth }, bedOn: { value: 0 }, spread: { value: Math.max(1, glitter) }, sparkC: { value: sparks ? color(sparks) : new THREE.Color(1, 1, 1) } };
    const sh = S.shared; sh.waterOn.value = 1; sh.waterLvl.value = level; sh.waterC.value.copy(body ? color(body) : u.shallowC.value); sh.waterClear.value = clear;
    // shore: { land, at: [x, z], r }: the depth over the land's bed, as a picture of 128 × 128 points round a lake or a stretch of coast
    u.bed = { value: blankDepth }; u.bedAt = { value: V(0, 0, 0) };
    if (shore) { const n = 128, R = shore.r * 1.9, d = new Float32Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[(j * n + i) * 4] = level - shore.land.heightAt(shore.at[0] + ((i + .5) / n * 2 - 1) * R, shore.at[1] + ((j + .5) / n * 2 - 1) * R);
      const half = new Uint16Array(d.length); d.forEach((v, i) => { half[i] = THREE.DataUtils.toHalfFloat(clamp(v, -60, 60)); }); const t = new THREE.DataTexture(half, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; u.bed.value = t; u.bedAt.value.set(shore.at[0], shore.at[1], R); }
    const vertex = `precision highp float; in vec3 position, normal; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float seconds, seaH, seaL, waterLvl; uniform vec3 seaP; uniform vec3 camPos;
      ${SWELL} ${WAVES} out vec3 wp, wn; out vec2 suv;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 g, q=abs(uv*2.-1.); float v, m=max(q.x,q.y), foot=1.4*cell*(.02+2.94*m*m);   // the grid is fine near the lens and coarse far off
        float low=smoothstep(2.6,.7,abs(camPos.y-w.y-swellAt(camPos.xz,0.,g))), calm=mix(1.,smoothstep(.4,6.5,length(w.xz-camPos.xz))*.92+.08,low);   // with the lens close to the surface no crest of a small wave may cover it
        w.y+=swellAt(w.xz,foot,g)+waveH(w.xz,foot,g,v)*calm; wp=w.xyz; wn=vec3(0,1,0); suv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;
    const m = raw(S, `${WAVES} ${sea.glsl} in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 deepC, shallowC, bedAt, sparkC; uniform float bedOn, spread; uniform sampler2D reflMap, pan, bed, bedMap; uniform mat4 reflMat; uniform float reflOn, panOn, wind, mist; uniform mat4 viewMatrix, projectionMatrix;
      vec3 above(vec3 d, float blur){ return panOn>.5?textureLod(pan,vec2(atan(d.x,-d.z)/6.2831853+.5,sqrt(clamp(d.y,0.,1.))),blur).rgb:skyBase(d); }
      ${strokes ? `float stroke(vec2 q, vec2 z){ q/=z; q.y+=1.6*noise(vec2(q.x*.23,q.y*.17)); float n=noise(q+vec2(seconds*.16,seconds*.11))*.7+noise(q*vec2(2.3,1.9)+vec2(5.,-seconds*.23))*.3; return smoothstep(.34,.68,n); }
      float strokesAt(vec2 p){ vec2 fw=normalize(camAhead.xz+1e-5), q=vec2(dot(p,vec2(-fw.y,fw.x)),dot(p,fw)); vec2 f=vec2(length(vec2(dFdx(q.x),dFdy(q.x))),length(vec2(dFdx(q.y),dFdy(q.y)))), l=log2(max(f*vec2(11.,2.4),vec2(.03,.012))), i=floor(l), k=smoothstep(.25,.75,l-i); vec2 a=exp2(i), b=a*2.;
        return mix(mix(stroke(q,a),stroke(q,vec2(b.x,a.y)),k.x),mix(stroke(q+9.,vec2(a.x,b.y)),stroke(q+9.,b),k.x),k.y); }` : ''}
      float men=0.; void main(){ vec2 dx=dFdx(wp.xz), dy=dFdy(wp.xz); if(waterSplit>-1.5&&camPos.y>waterLvl-.5){ vec4 cp=projectionMatrix*viewMatrix*vec4(wp,1.); vec2 sc=cp.xy/cp.w; float k=sc.y-waterSplit-.013*sin(sc.x*3.1+seconds*.9)-.007*sin(sc.x*7.3-seconds*1.4)-.003*sin(sc.x*17.+seconds*2.); if(k<0.) discard; men=1.-smoothstep(.004,.022,k); }   // split view: below the line the camera looks through the surface
        // swell and ripples, both filtered for this pixel; gusts leave smooth and ruffled water side by side
        vec2 g, gs; float va, vb, h=waveH(wp.xz,max(length(dx),length(dy)),g,va); float hl=swellAt(wp.xz,max(length(dx),length(dy)),gs); g+=gs; float gust=mix(.45,1.3,smoothstep(.34,.66,noise(wp.xz*.045/${grain.toFixed(3)}+seconds*.02)*.62+noise(wp.xz*.17/${grain.toFixed(3)}-seconds*.03)*.38)); vec2 s=g+ripple(wp.xz,dx,dy,vb)*wind*gust; va+=vb*wind*wind*gust*gust+.0002; ${strokes ? `float sk=strokesAt(wp.xz); s=s*${(1 - .75 * strokes).toFixed(3)}+normalize(camAhead.xz+1e-5)*(sk-.42)*${(-.30 * strokes).toFixed(3)}; va=mix(va,min(va,.0035),${(.85 * strokes).toFixed(3)});` : ''} vec2 jx=dFdx(s), jy=dFdy(s); float jump=max(dot(jx,jx),dot(jy,jy));   // how far the mirrored ray swings from this pixel to the next: the mirrored pictures are read that much coarser, or the edges of bright clouds fray and crackle in the waves
        float dist=length(camPos-wp), det=exp(-dist*.015), sg=sqrt(va); vec3 v=normalize(camPos-wp); vec2 s0=s;
        if(camPos.y>=seaY(camPos.xz)){ float s2=.054*wind*wind*gust*gust, k=min(s2*length(v.xz)/max(v.y,.02),.9*sqrt(s2)); s-=normalize(v.xz+1e-5)*k*.42; }   // seen at a low angle, the flanks that lean towards the lens hide the others: the sea mirrors the sky higher up and stands dark under a bright horizon
        vec3 n=normalize(vec3(-s.x,1.,-s.y));
        if(camPos.y<seaY(camPos.xz)){   // seen from below: Snell's window to the sky, total reflection of the water around it
          float cosT=dot(-v,vec3(0,1,0)); float ww=.04+.9*sg, win=smoothstep(.66-ww,.66+ww,cosT+(s.x+s.y)*.12);   /* what the pixel cannot resolve makes the edge of the window soft, not ragged */ vec3 rf=refract(-v,-n,1.33);
          float rip=noise(wp.xz*1.5+seconds*.3)*.5+noise(wp.xz*4.-seconds*.5)*.5;
          vec3 up=mix(skyBase(normalize(rf+vec3(0,.2,0)))*1.4+sunC*pow(max(dot(normalize(rf),sunDir),0.),40.)*3.,murk(normalize(vec3(-v.x,-abs(v.y)*.8+(s.x+s.y)*.9,-v.z)),0.)*(1.05+.9*rip*rip),1.-win);
          o=vec4(mix(up,murk(-v,max(waterLvl-camPos.y,0.)),1.-exp(-dist/(waterClear*2.)))+shafts(-v,dist)*(1.-smoothstep(.1,.35,-v.y)),1.); return; }   // far away it has the colour of the water behind it, so no edge shows
        float nv=dot(n,v), nw=sqrt(nv*nv+.0009); n=normalize(n+v*(nw-nv)); nv=max(dot(n,v),.02);   // a flank that leans away is mirrored to this side: it keeps its own ripples instead of turning into a flat grey island
        vec3 r=reflect(-v,n); r.y=abs(r.y)+.002; float fres=.02+.98*pow(1.-nv,5.*exp(-2.7*sg))/(1.+22.*pow(sg,1.5));   // rough water far away mirrors less than a flat sheet would
        float cs=cloudShadow(wp); vec3 hh=normalize(v+sunDir); vec2 off=s0+hh.xz/hh.y; { vec2 ac=normalize(vec2(-sunDir.z,sunDir.x)+1e-5); off-=ac*dot(off,ac)*(1.-1./spread); } float sig=va+.0005; vec3 spec=sunC*sparkC*min(exp(-dot(off,off)/(2.*sig))/(6.2832*sig)*(.02+.98*pow(1.-max(dot(v,hh),0.),5.))*.07/max(nv,.12),2.6)*cs*cs;   // glitter: how many facets inside this pixel throw the sun at the lens
        float ft=max(length(dx),1e-4)*3., lv=exp2(floor(log2(ft))), gl=noise(wp.xz/lv+vec2(seconds*2.1,-seconds*1.7))*noise(wp.xz/lv*1.7-seconds*1.3); spec*=mix(1.,min(gl*gl*22.,5.),smoothstep(.0006,.006,vb*wind*wind)); if(spread>1.) spec*=mix(1.,smoothstep(.10,.42,gl)*2.4,clamp((spread-1.)*.6,0.,1.));   // what the pixel cannot resolve still sparkles
        float crest=mix(clamp(h/(amp*1.2+.001),0.,1.),clamp(hl/(seaH+.001)+.5,0.,1.),seaH/(seaH+amp*2.+.001)), thru=pow(max(dot(-v,normalize(vec3(sunDir.x,0.,sunDir.z)+1e-5)),0.),3.)*(1.15-n.y)*(.2+crest)*(1.-fres)*(1.-fres)*pow(1.-clamp(sunDir.y,0.,1.),2.);   // a low sun behind the wave shines through it, most where it is steep and thin
        float face=clamp(-dot(s,normalize(v.xz+1e-5))*2.6,-.25,1.);   // a flank that leans towards the lens lets the light behind it through
        float day=clamp(dot(fillC,vec3(.3,.6,.1))*.5+max(sunDir.y,0.)*keyC.g*.5,.12,1.); vec3 body=(deepC*(.55+.45*max(dot(n,keyDir),0.))+shallowC*day*(face*.34*(1.-.6*fres)+clamp(h/(amp*1.4+.001),0.,1.)*.22+.10*(1.-nv)))*(.55+.45*cs)+mix(shallowC,vec3(dot(shallowC,vec3(.3,.6,.1))),.62)*keyC*thru*cs*1.6;
        if(bedAt.z>0.){ vec2 q=(wp.xz-bedAt.xy)/bedAt.z; if(max(abs(q.x),abs(q.y))<1.){ float dp=max(texture(bed,q*.5+.5).r+h,0.)/max(v.y,.25); vec3 pass=exp(-dp*vec3(1.5,.55,.62)*3.2/waterClear*2.4); body=mix(body,vec3(.30,.27,.18)*(keyC*.35*cs+fillC*.35)*(.75+.5*noise(wp.xz*.9)),pass); fres*=mix(1.,.55,pass.b*pass.b); } }   // where it is shallow the ground shows, red goes first
        if(bedOn>.5){ vec4 cp=projectionMatrix*viewMatrix*vec4(wp,1.); vec2 fw=normalize(v.xz+1e-5), su=cp.xy/cp.w*.5+.5, st=vec2(dot(s0,vec2(-fw.y,fw.x)),dot(s0,fw)); float bend=.42/(5.+dist); vec4 sd=textureLod(bedMap,su+st*vec2(-bend,bend),0.); if(sd.a<.5) sd=textureLod(bedMap,su,0.);   /* the waves bend the view; where they would look past the edge of a thing it is seen straight */
          vec3 wide=mix(murk(-v,0.),murk(refract(-v,n,.75),0.),.3)+dayC()*waterC*.05; body=(mix(wide,sd.rgb,sd.a*(1.-smoothstep(waterClear*.5,waterClear*2.2,dist)))*clamp(day*1.2,.12,1.)*(.72+.28*cs)*mix(1.,clamp(.62+1.5*face+.5*clamp(h/(amp*1.4+.001),0.,1.),.42,1.7),.85*det+.15)+shallowC*day*max(face,0.)*.12)+mix(shallowC,vec3(dot(shallowC,vec3(.3,.6,.1))),.62)*keyC*thru*cs*1.6; }   // beyond the last thing the water itself shines: no edge
        float foam=smoothstep(.62,.95,h/(amp*1.25+.001)+(fbm(wp.xz*.7+seconds*.1)-.5)*.5)*det;
        if(foam>.001){ vec2 fp=wp.xz*2.6+s*1.6; float w1=1.-abs(2.*noise(fp+seconds*.13)-1.), w2=1.-abs(2.*noise(fp*2.7-seconds*.17+5.)-1.), lace=w1*.62+w2*.38, px=max(length(dx),length(dy))*7., soft=.05+px;   // foam is a net with holes, not a haze: threads where two noises cross, thinner the less there is; far away it closes to its average
          foam=mix(smoothstep(1.-foam*.42-soft*.5,1.-foam*.42+soft,lace+.12),foam*.35,smoothstep(.25,1.2,px)); } body=mix(body,(keyC*.55+fillC*.35)*(.4+.6*cs),foam*.7);
        vec3 env=above(normalize(r),log2(1.+300.*sqrt(va+3.*jump))); if(reflOn>.5){ vec4 rq=reflMat*vec4(wp.x,waterLvl,wp.z,1.); vec2 vd=normalize(v.xz+1e-5); vec2 ru=rq.xy/rq.w+vec2(dot(s0,vec2(-vd.y,vd.x))*.12,dot(s0,vd)*.34)*(.3+.7*det); vec4 rc=textureLod(reflMap,ru,log2(1.+180.*sqrt(jump)*(.3+.7*det))); vec2 rim=min(ru,1.-ru); rc*=smoothstep(0.,.03,min(rim.x,rim.y)); rc.a=min(rc.a,1.); env=env*(1.-rc.a)+rc.rgb; spec*=1.-rc.a; }
        vec3 c=mix(body,env,fres)+spec;
        c=mix(c,c*.25+waterC*.3,men*.8);   // the meniscus: a dark line where the surface meets the lens
        vec3 hz=normalize(vec3(-v.x,.001,-v.z)); c=mix(c,skyBase(hz),1.-exp(-dist*fogDensity*.9)); float ms=1.-exp(-max(dist-18.,0.)*mist); c=mix(c,skyBase(hz),ms*ms*.92);   // the damp air over a sea takes the colour of the horizon
        o=vec4(c,1.); }`, u, { side: THREE.DoubleSide }, vertex);
    const grid = new THREE.PlaneGeometry(2, 2, segments, segments).rotateX(-Math.PI / 2), gp = grid.attributes.position; for (let i = 0; i < gp.count; i++) { const f = u => span / 2 * (.02 * u + .98 * u * u * u); gp.setXYZ(i, f(gp.getX(i)), 0, f(gp.getZ(i))); }
    const mesh = add(S, grid, m, [0, level, 0]);
    mesh.frustumCulled = false; mesh.userData.noCast = true; mesh.userData.noReflect = true; S.water = { mesh, u, reflect, level, sea, lift: .15 * amp + .01 }; if (through) S.below = { t: gfx.target({ scale: .5, depth: true }), cam: new THREE.PerspectiveCamera() };
    if (reflect) S.mirror = { t: gfx.target({ scale: .5, depth: true, mips: true }), cam: new THREE.PerspectiveCamera(), water: S.water }; S.follow = [...(S.follow || []), { mesh, snap: .5 }]; sh.seaH.value = swell; sh.seaL.value = length;
    // the surface at a place, for everything that floats: heightAt(x, z) in metres, slopeAt(x, z) = [rise per metre in x, in z]. small: how much of the short waves a body follows (0 a ship, 1 a cork)
    const surface = (x, z, small = .6) => { const t = sh.seconds.value, H = sh.seaH.value, L = sh.seaL.value; let h = mesh.position.y, gx = 0, gz = 0;
      if (H > 0) SWELLS.forEach(([a, b, l, share], i) => { const k = 6.2831853 / (L * l), p = (a * x + b * z) * k + t * Math.sqrt(9.8 * k) + sh.seaP.value.getComponent(i), f = H * .5 * share, s = -k * f * (Math.sin(p) + .34 * Math.sin(2 * p)); h += f * (Math.cos(p) + .17 * Math.cos(2 * p)); gx += a * s; gz += b * s; });
      let a = .32 * u.amp.value, w = .16, ang = .7; for (let i = 0; i < 10; i++) { const dx = Math.cos(ang), dz = Math.sin(ang), p = (dx * x + dz * z) * w + t * Math.sqrt(9.8 * w) * u.wspeed.value, e = Math.exp(Math.sin(p) - 1); h += a * (.47 + (e - .47) * small); const s = a * small * e * Math.cos(p) * w; gx += dx * s; gz += dz * s; a *= .7; w *= 1.36; ang += 2.4; } return [h, gx, gz]; };
    S.water.at = (x, z) => surface(x, z, 0)[0];
    return { mesh, uniforms: u, heightAt: (x, z, small) => surface(x, z, small)[0], slopeAt: (x, z, small) => surface(x, z, small).slice(1), // trough(x, z, after): the three long waves meet so that this place lies in the trough `after` seconds from now, with the next crest as a hill in front of it. Call it in every frame with the seconds that are left; once the moment has passed the waves run on.
      trough(x, z, after = 0) { const key = x + ' ' + z; if (after <= 0 && S.water.trough === key) return; S.water.trough = key; const at = sh.seconds.value + Math.max(after, 0); SWELLS.forEach(([a, b, l], i) => { const k = 6.2831853 / (sh.seaL.value * l); sh.seaP.value.setComponent(i, (Math.PI - (a * x + b * z) * k - at * Math.sqrt(9.8 * k)) % 6.2831853); }); },
      set swell(v) { sh.seaH.value = v; }, get swell() { return sh.seaH.value; }, set level(y) { mesh.position.y = y; sh.waterLvl.value = y; S.water.level = y; }, get level() { return mesh.position.y; },
      // split(y): put the camera half under water, the waterline at clip-space height y (-1 bottom … 1 top); split(null) ends it.
      split(y) { sh.waterSplit.value = y === null || y === undefined ? -2 : y; } };
  }

  // The land of a plan: hills and ridges in metres. Every shape is checked, a wrong number would only be seen in the picture.
  function shaped(plan, seed) {
    if (typeof plan === 'function') plan = { at: plan }; const { base = 0, hills = [], ridges = [], rough = .35, at = null } = plan, bad = (what, v) => { throw new Error('kit.terrain: plan.' + what + ' is ' + JSON.stringify(v) + '. Write { base: 0, hills: [[x, z, height, radius], …], ridges: [{ line: [[x, z, height], [x, z, height], …], foot: 20, top: 2 }, …], rough: 0-1, at: (x, z, h) => h }, all in metres.'); };
    for (const k of Object.keys(plan)) if (!['base', 'hills', 'ridges', 'rough', 'at', 'farms'].includes(k)) bad(k, plan[k]);
    const ok = (l, n) => Array.isArray(l) && l.length === n && l.every(Number.isFinite), parts = [];
    for (const l of hills) { if (!ok(l, 4) || !(l[3] > 0)) bad('hills', l); parts.push({ P: [[l[0], l[1], l[2]]], foot: l[3], top: 0 }); }
    for (const r of ridges) { if (!Array.isArray(r?.line) || r.line.length < 2 || !r.line.every(p => ok(p, 3))) bad('ridges', r); if (!((r.foot ?? 20) > (r.top ?? 0))) bad('ridges', r); parts.push({ P: r.line, foot: r.foot ?? 20, top: r.top ?? 0 }); }
    if (typeof base !== 'number' || !(rough >= 0 && rough <= 1)) bad(typeof base !== 'number' ? 'base' : 'rough', typeof base !== 'number' ? base : rough);
    const tall = Math.max(1, ...parts.flatMap(p => p.P.map(q => q[2])), base);
    // height of one part: the nearest point of its line gives the height of the crest, the distance to it the slope
    const part = ({ P, foot, top }, x, z) => { let d = 1e9, h = 0; if (P.length === 1) { d = Math.hypot(x - P[0][0], z - P[0][1]); h = P[0][2]; }
      for (let i = 1; i < P.length; i++) { const [ax, az, ah] = P[i - 1], [bx, bz, bh] = P[i], u = bx - ax, v = bz - az, t = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v || 1)), e = Math.hypot(x - ax - u * t, z - az - v * t); if (e < d) { d = e; h = ah + (bh - ah) * smooth(t); } }
      const q = clamp((d - top) / (foot - top)), s = q * q * (3 - 2 * q); return base + (h - base) * (1 - s); };
    for (const p of parts) p.low = p.P.every(q => q[2] < base);   // lower than the base: a hollow, a pit, a river bed
    return { tall, at(x, z, fb, eroded) { let h = base, k = 0; const wx = 7 * (fb(x * .06 + 40, z * .06, 3) - .45), wz = 7 * (fb(x * .06, z * .06 + 70, 3) - .45);   // the noise bends the outline, so that no foot is a circle
      for (const p of parts) { const b = rough * clamp(p.foot / 12), v = part(p, x + wx * b, z + wz * b); if (p.low) { h = Math.min(h, v); continue; }
        const m = clamp(Math.min(v, h) - base, 0, 1.5), e = m > .001 ? clamp(.5 + .5 * (v - h) / m) : 0; h = m > .001 ? lerp(h, v, e) + m * e * (1 - e) : Math.max(h, v); }   // where two slopes meet there is a hollow, not a crease
      const up = Math.max(h - base, 0); k = rough * up; if (k > .01) h += k * (.42 * (eroded(x * .9 / (6 + tall * .5), z * .9 / (6 + tall * .5)) - .42) + .10 * (fb(x * .5, z * .5, 3) - .45)); if (rough) h += rough * .12 * (fb(x * .3, z * .3, 3) - .45);
      if (at) { const v = at(x, z, h); if (!Number.isFinite(v)) bad('at', 'a function that returned ' + v + ' at x ' + x.toFixed(1) + ', z ' + z.toFixed(1)); h = v; } return h; } };
  }

  // Land: a valley floor of fields ringed by hills and mountains. heightAt(x, z) places things on it.
  // Fields can change colour (share, shareMix) and light up (rise, riseMix): field ranks are random, so share is a fraction of all fields.
  // They turn plot after plot, starting at `from`. riseGlow: 1 lights the plots up from inside (a mark), 0 lets riseTint grow on them (a crop in flower).
  // reach: how far the farmland goes (1 = the middle of the valley, 1.5 = up to the foot of the hills). Trees are a tenth of a field wide or the land looks like a board game.
  // pad: [x, z, radius] a level place at height 0, for things that stand next to each other. farms: false for open meadow without farmland; snow: 0-1 covers the land (1 = winter); snowline: 0-1 of the height where peaks turn white.
  // plan: land shaped on purpose, in metres, straight from the plan of a script. It replaces the ringed valley.
  //   { base: 0, hills: [[x, z, height, radius], …], ridges: [{ line: [[x, z, height], …], foot: 20, top: 2 }, …], rough: .35, at: (x, z, h) => h }
  //   base: the level between them; heights below it make a hollow or a river bed. A hill is a dome, a ridge runs through its points; foot: how far its slope reaches to each side, top: half the width of its level crest. Where two overlap the higher one counts.
  //   rough: 0 smooth like a model, 1 weathered. at: the last word, for a cliff, a terrace, a cutting. Give size (and segments) too: one cell of the mesh is size / segments, 60 cm for a hill in front of the lens.
  function terrain(S, { size = 1400, segments = 420, height = 90, valley = 120, seed = 1, fieldSize = 7, lake = null, pad = null, path = null, farms = true, snow = 0, snowline = .6, bare = 1, erosion = true,
    grass = '#56693a', rock = '#6d6253', fieldA = '#6f8a3a', fieldB = '#c2a457', share = .5, shareTint, rise = .2, riseTint, riseGlow = 1, reach = 1, from = [0, 0], plan = null } = {}) {
    const shape = plan ? shaped(plan, seed) : null; if (shape) { height = shape.tall; farms = farms === true && plan.farms === true; }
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
    const ringed = (x, z) => { const r = Math.hypot(x, z * 1.25) / valley, m = smooth((r - .75) / 1.1);
      const ridge = rd(x * .0035, z * .0035), peaks = erosion ? ridge * (.45 + 1.1 * eroded(x * .006 + 3, z * .006 + 1)) : ridge;   // ridged peaks, eroded flanks
      return 1.6 + 1.4 * fb(x * .012, z * .012, 3) + m * (height * .25 * fb(x * .004, z * .004, 3) + height * peaks * m); };
    const heightAt = (x, z) => {
      let h = shape ? shape.at(x, z, fb, eroded) : ringed(x, z);
      if (lake) { const r = lake[2], bend = lake[3] ? r * 1.7 : 0, d = Math.hypot(x - lake[0] + bend * (fb(x * 1.25 / r + 3, z * 1.25 / r, 4) - .5), z - lake[1] + bend * (fb(x * 1.25 / r + 31, z * 1.25 / r + 9, 4) - .5)) / (r * (lake[3] ? 1 : .75 + .5 * fb(x * .03 + 7, z * .03, 3))); h -= (lake[3] ?? 4.5) * Math.exp(-d * d * 1.6); }
      if (pad) h *= smooth((Math.hypot(x - pad[0], z - pad[1]) - pad[2]) / (pad[2] * .9 + 12));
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
      share: { value: share }, shareMix: { value: 0 }, rise: { value: rise }, riseMix: { value: 0 }, riseGlow: { value: riseGlow }, farmR: { value: reach }, waveAt: { value: new THREE.Vector2(...from) }, valleyR: { value: valley }, shoreK: { value: pad ? 0 : 1 }, bareK: { value: bare },
      hmap: { value: hmap }, tSeg: { value: segments }, tSize: { value: size }, tMax: { value: hMax }, farms: { value: farms ? 1 : 0 }, snowCover: { value: snow }, snowLine: { value: snowline } };
    // A trodden way: how far each point lies inside its edge, in metres, as a picture of the ground. The shader draws the edge from it, ragged and as sharp as a pixel allows.
    const lines = path ? (path.points || path) : null, trail = lines && lines.length ? (() => {
      const list = typeof lines[0][0] === 'number' ? [lines] : lines, half = (path.width ?? 1.4) / 2, P = [];
      for (const l of list) { if (l.length < 2 || l.some(q => q.length !== 2 || q.some(v => !Number.isFinite(v)))) throw new Error('kit.terrain: path needs a list of points [[x, z], [x, z], …], at least two, or several such lists.');
        const c = new THREE.CatmullRomCurve3(l.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.max(8, Math.min(160, Math.round(c.getLength() / 1.5))); let a = c.getPoint(0); for (let i = 1; i <= n; i++) { const b = c.getPoint(i / n); P.push([a.x, a.z, b.x - a.x, b.z - a.z]); a = b; } }
      const box = P.reduce((q, [x, z, u, v]) => [Math.min(q[0], x, x + u), Math.min(q[1], z, z + v), Math.max(q[2], x, x + u), Math.max(q[3], z, z + v)], [1e9, 1e9, -1e9, -1e9]), edge = half + 5, side = Math.max(box[2] - box[0], box[3] - box[1]) + edge * 2, x0 = (box[0] + box[2] - side) / 2, z0 = (box[1] + box[3] - side) / 2, n = 512, d = new Float32Array(n * n);
      const inside = (x, z) => { let m = 1e9; for (const [ax, az, u, v] of P) { const t = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v || 1)), p = x - ax - u * t, q = z - az - v * t, e = p * p + q * q; if (e < m) m = e; } return half - Math.sqrt(m); };
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = Math.max(inside(x0 + (i + .5) / n * side, z0 + (j + .5) / n * side), -5);
      const t = new THREE.DataTexture(Uint16Array.from(d, v => THREE.DataUtils.toHalfFloat(v)), n, n, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
      return { t, at: new THREE.Vector4(x0, z0, side, Math.min(1, half * 2 / 1.2)), depth: (x, z) => { const i = Math.floor((x - x0) / side * n), j = Math.floor((z - z0) / side * n); return i < 0 || j < 0 || i >= n || j >= n ? -5 : d[j * n + i]; } }; })() : null;
    Object.assign(u, { wayT: { value: trail ? trail.t : blankDepth }, wayAt: { value: trail ? trail.at : new THREE.Vector4(0, 0, 1, 0) }, wayC: { value: color(path?.tint || '#a59c88') }, turfK: { value: 0 }, turfNear: { value: 0 }, shoreY: { value: new THREE.Vector2(0, 1) } });   // shoreY: level of the water and how high its wet band reaches
    // Scanned grounds from the library: 0 meadow, 1 soil, 2 straw, 3 rock face, 4 snow. The palette tints them, the photo gives the rest.
    if (!S.painted) { const T = LIB.stack(['meadow', 'soil', 'crop', 'rock', 'snow', 'pasture']); ctx.cinema.pending.push(T.ready); Object.assign(u, LIB.scanUniforms(T)); }   // a painted world has no photographs in it
    const m = raw(S, (S.painted ? LIB.PAINT : LIB.SCAN.replace('LAYERS', '6')) + `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 grassC, rockC, fieldA, fieldB, shareC, riseC;
      uniform vec2 waveAt; uniform float riseGlow, farmR, bareK, shoreK, tSeg, fieldSize, share, shareMix, rise, riseMix, valleyR, tSize, tMax, farms, snowCover, snowLine; uniform sampler2D hmap, wayT; uniform vec4 wayAt; uniform vec3 wayC; uniform float turfK, turfNear; uniform vec2 shoreY;
      float tuft(vec2 p, float px){ return noise(p*.62)*.5+noise(p*1.45+4.)*.32*(1.-smoothstep(.25,.7,px))+noise(p*3.6+9.)*.18*(1.-smoothstep(.1,.3,px)); }   // the lumps of a meadow, without the ones a pixel cannot show
      float terrainShadow(vec3 p){ float t=1.5, sh=1., n=28.*lod, g=lod<.99?1.55:1.24; for(int i=0;i<28;i++){ if(float(i)>=n) break; vec3 q=p+keyDir*t; vec2 uv=q.xz/tSize+.5;
          if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.||q.y>tMax) break; float h=texture(hmap,(uv*(tSeg)+.5)/(tSeg+1.)).r; sh=min(sh,clamp((q.y-h)/(t*.06)+.35,0.,1.)); if(sh<.01) break; t*=g; }
        return sh; }
      // ridges across a field at distance w, spacing d: height and slope, gone before they get finer than two pixels
      vec2 ridge(float w, float d, float fw){ float a=w/d*6.2832, k=1.-smoothstep(.2,.5,fw/d); return vec2(.5+.5*sin(a),cos(a))*k; }
      void main(){ vec3 n0=normalize(wn), n=n0; float slope=1.-n.y, dist=length(camPos-wp); occl=terrainShadow(wp); micro=0.;
        vec2 G=wp.xz, dx=dFdx(G), dy=dFdy(G), sx=dFdx(wp.zy), sy=dFdy(wp.zy), fx=dFdx(wp.xy), fy=dFdy(wp.xy); float px=max(length(dx),length(dy));
        // meadow: lush in hollows, dry on ridges, photographed turf in between
        float g1=fbm(G*.012), g2=fbm(G*.07+3.); Scan md=scan2(0,2.6,5,16.,G,dx,dy); float ml=min(dot(md.c,vec3(.2126,.7152,.0722)),1.7); vec3 turf=pow(min(md.c,vec3(ml*1.12)),vec3(1.25));   // the photo has gravel in it: against its yellow mean that turned into pale blue patches
       
        vec3 meadow=mix(grassC*vec3(.82,.92,.78),grassC*vec3(1.22,1.12,.82),smoothstep(.35,.7,g1+md.h*.4))*(.78+.4*g2)*turf; vec2 slopeG=md.g*1.1;
        // far away nobody sees blades, but tufts: lumps with a bright side towards the light and a dark one behind. Close up, where real blades stand, the ground under them lies in shade.
        if(turfK>0.){ float pm=sqrt(length(dx)*length(dy)), k1=turfK*(1.-smoothstep(.5,2.2,pm)); vec2 L2=normalize(keyDir.xz+1e-4)*.55; if(k1>.01){ float h0=tuft(G,pm), h1=tuft(G+L2,pm); meadow*=1.+k1*((h0-.5)*.75+(h0-h1)*1.5); } meadow*=mix(1.,mix(mix(.52,.98,smoothstep(1.5,9.,turfNear)),1.08,smoothstep(8.,60.,dist)),turfK); }   // seen from high up the blades stand thinner, so the ground keeps its own brightness
        // rock: an aerial photo of real rock faces, projected from the side the face looks to, with a finer copy for close shots
        vec3 stone=rockC, rn=vec3(0.); float rh=0.;
        if(slope>.07||wp.y>tMax*.22){ vec3 w=pow(abs(n),vec3(5.)); w/=w.x+w.y+w.z; vec3 rc=vec3(0.); Scan r;
          if(w.y>.08){ r=scan(3,G,dx,dy,46.); rc+=r.c*w.y; rn+=vec3(r.g.x,0.,r.g.y)*w.y; rh+=r.h*w.y; }
          if(w.x>.08){ r=scan(3,wp.zy,sx,sy,46.); rc+=r.c*w.x; rn+=vec3(0.,r.g.y,r.g.x)*w.x; rh+=r.h*w.x; }
          if(w.z>.08){ r=scan(3,wp.xy,fx,fy,46.); rc+=r.c*w.z; rn+=vec3(r.g.x,r.g.y,0.)*w.z; rh+=r.h*w.z; }
          stone=mix(rockC,sMean[3]*1.5,.45)*rc*(.86+.2*sin(wp.y*.55+fbm(G*.05)*6.)); }
        float rocky=smoothstep(.2,.34,slope+(g2-.5)*.26+rh*.22-md.h*.08)*bareK;
        vec3 base=mix(meadow,stone,rocky);
        vec3 white=vec3(.93,.94,.97); if(wp.y>snowLine*HEIGHT*.7){ Scan sw=scan(4,G,dx,dy,6.); white*=mix(vec3(1.),sw.c,.8); slopeG=mix(slopeG,sw.g,.6); } base=mix(base,white,smoothstep(snowLine,snowLine+.14,wp.y/HEIGHT+(fbm(G*.05)-.5)*.3+rh*.3)*(1.-smoothstep(.46,.6,slope+rh*.4)));
        // farmland: follows the valley floor, with a ragged edge where meadow and hedges take over
        float rim=length(G*vec2(1.,1.25))/(valleyR*farmR)+(fbm(G*.02+9.)-.5)*.45;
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
        // the share does not fade in everywhere at once: plot after plot turns, starting at waveAt, and every plot keeps its rows and wheel tracks
        float turn=min(length(G-waveAt)/(valleyR*farmR*1.1),1.)*.62+hash(cell+4.)*.16, on1=inShare*smoothstep(0.,.2,shareMix*.98-turn), on2=inRise*smoothstep(0.,.2,riseMix*.98-turn);
        if(on1+on2>.001&&flatK>.001){ Scan cr=scan(2,G,dx,dy,1.8); float bb=ridge(across+.3*noise(G*.2),3.2,fw).x, tram=(1.-smoothstep(.1,.16,abs(fract(across/7.)-.5)*3.5))*(1.-smoothstep(.3,1.2,fw)); vec3 grain=pow(cr.c,vec3(1.2))*(.84+.28*bb)*(1.-.45*tram)*(.80+.34*hash(cell+5.));
          crop=mix(crop,shareC*grain,on1); // a crop in flower: blossoms in drifts over green stems, single ones only where a pixel can show them
          if(on2>.001){ float drift=fbm(G*.16+cell*3.), seen=1.-smoothstep(.12,.5,px*4.), dots=mix(.62,smoothstep(.34,.62,noise(G*4.)*.6+noise(G*9.+7.)*.4+.16*drift),seen), k=clamp(dots*(.55+.75*drift),0.,1.);
            crop=mix(crop,mix(fieldA*(.5+.5*turf)*.8,riseC*(.72+.5*drift),k),on2*(1.-riseGlow)); } rowS=mix(rowS,rowS*.4,max(on1,on2)); }
        vec3 farm=mix(mix(grassC*.62+vec3(.05,.035,.015),grassC*.2,hedge)*turf,crop,edge);
        base=mix(base,farm,flatK); slopeG=mix(slopeG,cg,flatK*edge);
        // wet shore around the water
        base=mix(base,base*.45+vec3(.05,.06,.05),shoreK*smoothstep(1.6,.6,(wp.y-shoreY.x)/shoreY.y)*(1.-flatK*.5));
        // the trodden way: pale earth with grit, worn deeper in the middle, its edge eaten by grass
        float way=0.; if(wayAt.w>0.){ vec2 wq=(G-wayAt.xy)/wayAt.z; if(min(wq.x,wq.y)>.002&&max(wq.x,wq.y)<.998){ float wd=texture(wayT,wq).r, ws=max(px*.6,.06); wd+=((noise(G*1.3)-.5)*.36+(noise(G*4.7+2.)-.5)*.22)*wayAt.w;   /* a path of 30 cm frays by a few centimetres, a road by a hand */ way=smoothstep(-ws,ws,wd)*(1.-rocky*.6);
          if(way>.001){ Scan so=scan(1,G*1.7,dx*1.7,dy*1.7,2.2); float worn=.5+.5*noise(G*.45+7.); base=mix(base,wayC*mix(vec3(1.),so.c,.55)*(.80+.26*worn)*(.9+.2*smoothstep(0.,.5,wd)),way); slopeG=mix(slopeG,so.g*1.1,way); } } }
        // snow cover: drifts settle on flat ground first, steep rock stays dark; a blue cast in shadow
        float sn=snowCover*smoothstep(.62,.3,slope+(fbm(G*.11)-.5)*.35); if(snowCover>0.){ Scan sw=scan(4,G,dx,dy,4.); sn=clamp(sn*1.15,0.,1.)*smoothstep(-.42,-.1,rh+.35*(1.-smoothstep(.1,.5,slope))); base=mix(base,vec3(.9,.92,.96)*(.84+.12*fbm(G*.03))*sw.c,sn); slopeG=mix(slopeG,sw.g*.7,sn); gloss=max(gloss,sn*.25); }
        n=normalize(n+vec3(slopeG.x,0.,slopeG.y)*(1.-rocky)*.8+rn*rocky*1.2*(1.-.7*sn)-rowDir*rowS*flatK*edge*(1.-sn)*.5);
        float blades=(1.-rocky)*(1.-sn)*(1.-.6*shoreK*step(.9,shoreY.y))*(1.-way); dull=blades; thin=.55*blades; thinC=vec3(1.25,1.1,.45);   // grass is no floor: against the light it glows yellow green and does not shine
        vec3 c=shade(mix(base,riseC*(.35+.65*dot(crop,vec3(1.4))),.6*on2*riseGlow*flatK*edge),n,wp,0.)+riseC*on2*riseGlow*flatK*edge*(.1+.05*sin(seconds*2.+id*6.)+1.1*pow(dot(crop,vec3(.6)),1.2));
        o=vec4(c,1.); }`.replace(/HEIGHT/g, (height * 1.15).toFixed(1)), u);
    S.shared.snowAll.value = snow;
    const mesh = add(S, geo, m); mesh.userData.noCast = true;
    return { mesh, uniforms: u, heightAt, path: trail, set(k, v) { u[k].value = v; } };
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

  // A place outdoors with a front, a middle and a back, in one call: a level lawn at y = 0 with real blades wherever the camera looks, woods that are thick on the slopes and
  // loose on the level, hills on the horizon. A thing on an endless flat plane under an empty sky looks like a paper model. 1 unit = 1 m. Made for kit.stage({ palette: 'solar' }).
  // room: radius of the level place, free of woods. hills: their height. trees: how many, kind: 'tree' | 'pine' | 'shrub', tall: metres, autumn: share of them in gold and rust.
  // grass: true, false or the options of kit.grass ({ height: .11, wild: .5, flowers: .2, where: (x, z) => … }). path: { points: [[x, z], …], width: 1.4, tint } trodden earth, no blades on it.
  // lake: [x, z, radius] or { at: [x, z], r, level: -.7, deep: 9 } open water with a shore; it lies lower than the lawn. open: the direction [x, z] that stays free of trees, for a view into the distance.
  function outside(S, { room = 18, hills = 62, trees = 2600, kind = 'tree', tall = { shrub: 1.7, wheat: .9, pine: 12 }[kind] || 9, grass: turf = true, path = null, lake = null, autumn = .05, seed = 2, open = null, sky: heaven = {}, ...land0 } = {}) {
    if (typeof turf === 'number' && turf !== 0) throw new Error(`kit.outside: grass is ${turf}. It is not a radius and not a number of blades: blades grow wherever the camera looks. Write true, false or { height: .11, wild: .5, flowers: .2, where: (x, z) => … }.`);
    if (heaven && !S.skyU?.real) sky(S, { real: !S.pal.rise, ...(S.pal.rise ? {} : { cirrus: .4 }), ...heaven });
    const L = lake ? { level: -.7, deep: 9, ...(Array.isArray(lake) ? { at: [lake[0], lake[1]], r: lake[2] } : lake) } : null; if (L && !(L.r > 0 && L.at?.length === 2)) throw new Error('kit.outside: lake needs a place and a radius in metres: [x, z, radius] or { at: [x, z], r: 60, level: -.7 }.');
    const cold = (land0.snow ?? 0) > .3, land = terrain(S, { farms: false, valley: 150, height: hills, seed, pad: land0.plan ? null : [0, 0, room], snowline: 9, bare: .25, grass: S.pal.rise ? '#666d39' : '#414c2b', rock: '#5a5a48', path, lake: L && [...L.at, L.r, L.deep], ...land0 });
    // woods: where a slow noise is high. On a slope the bar is low (thick wood), on the level it is high (loose groups); close to the bar stand young trees and shrubs, so a wood has an edge.
    const wild = i => { const v = Math.sin(i * 12.9898 + seed * 7.13) * 43758.5453; return v - Math.floor(v); }, cell = (x, z) => wild(x * 157.31 + z * 311.7), od = open && Math.hypot(...open);
    const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(cell(i, j), cell(i + 1, j), a), lerp(cell(i, j + 1), cell(i + 1, j + 1), a), b); };
    const cover = (x, z) => vn(x * .012, z * .012) * .56 + vn(x * .034 + 9, z * .034) * .29 + vn(x * .11, z * .11 + 5) * .15, at = [], low = [], taken = new Set(), step = tall * (kind === 'pine' ? .42 : .5);
    for (let i = 1; at.length < trees && i < trees * 26; i++) { const a = wild(i * 1.37) * Math.PI * 2, d = room * 1.15 + 430 * wild(i * 2.71) ** 1.25, gx = Math.round(Math.cos(a) * d / step), gz = Math.round(Math.sin(a) * d / step), x = (gx + .8 * (wild(gx * 3.7 + gz * 91.3) - .5)) * step, z = (gz + .8 * (wild(gx * 57.1 + gz * 5.9) - .5)) * step, key = gx + ',' + gz;
      if (taken.has(key)) continue; taken.add(key); const y = land.heightAt(x, z), up = clamp((y - 3) / 16), over = cover(x, z) - lerp(.60, .42, up); if (over < -.035 || y > hills * .92 || (L && y < L.level + 1)) continue;
      if (open && (x * open[0] + z * open[1]) / (Math.hypot(x, z) * od) > .93) continue; if (land.path && land.path.depth(x, z) > -2.2) continue; if (Math.hypot(x, z) < room * 1.1) continue;
      const rim = over < .03, w = wild(i * 5.3); if (rim && w < .55) { if (low.length < 420) low.push([x, y - .05, z, wild(i * 3.1) * 6.283, .6 + .8 * wild(i * 7.7)]); continue; }
      at.push([x, y - .15, z, wild(i * 3.1) * 6.283, rim ? .3 + .35 * w : w < .6 ? .85 + .4 * wild(i * 9.1) : w < .85 ? .6 + .25 * wild(i * 9.1) : 1.2 + .3 * wild(i * 9.1)]); }
    // every tree has its own green, a few have turned
    const greens = ['#38501f', '#446024', '#51682c', '#5f7032', '#3f5a30', '#4b6538'], turned = ['#8a6a22', '#94702a', '#7f4a20', '#8c5a24'], hue = i => cold ? {} : { tint: wild(i * 17.3) < autumn ? turned[Math.floor(wild(i * 2.3) * 4)] : greens[Math.floor(wild(i * 23.9) * 6)] };
    const wood = at.length ? models(S, kind, at, { height: tall, vary: 0, variants: true, sway: .02, ...(PLANTS[kind] || {}) }) : null; if (wood && kind !== 'pine') wood.apply(hue);
    const bush = low.length && kind !== 'shrub' && LIB.has?.('shrub') ? models(S, 'shrub', low, { height: 1.7, vary: .2, variants: true, sway: .02 }) : null; bush?.apply(hue);
    const water = L ? ocean(S, { level: L.level, amp: .10, wind: .55, grain: .5, clear: 5, shore: { land, at: L.at, r: L.r * 1.25 }, ...L.water }) : null; if (L) { land.uniforms.shoreY.value.set(L.level, .28); land.uniforms.shoreK.value = 1; }
    const own = turf && turf !== true ? turf : {}, on = land.path || L ? (x, z, y) => { const k = own.where ? own.where(x, z, y) : 1, d = land.path ? -land.path.depth(x, z) : 9, h = L ? land.heightAt(x, z) - L.level : 9; return (k === true ? 1 : Number(k) || 0) * smooth(clamp((d + .12) / .5)) * (1 + .35 * Math.exp(-((d - .7) ** 2) * 4)) * smooth(clamp((h - .12) / .3)) * (1 + 1.1 * Math.exp(-(((h - .34) / .16) ** 2))); } : own.where;   // none on the path, a little taller where nobody steps, none in the water, tall at the shore
    const lawn = turf && !cold ? grass(S, land, { seed, ...(S.pal.rise ? { tint: '#838d42', dry: '#a5985f' } : {}), ...own, where: on, ...(on ? { reach: own.reach ?? 110 } : {}) }) : null; if (lawn) { land.uniforms.turfK.value = 1; land.uniforms.turfNear = land.mesh.material.uniforms.turfNear = lawn.uniforms.gNear; }
    return { land, heightAt: land.heightAt, trees: wood, shrubs: bush, places: at, grass: lawn, water, path: land.path };
  }

  const { grass, crown } = __cinemaMeadow(ctx, { THREE, gfx, raw, color, LX, clamp, smooth });   // meadow.mjs: blades wherever the camera looks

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

  // God rays: light that falls between things and the shade behind them. Only what stands in the picture makes them (crowns, a house, a tower, a ridge): every direction round the sun is compared with the directions
  // beside it, it gets lighter where the light comes through and darker where a thing stops it. A sun that stands free makes no rays, a clear sky makes none, and nothing turns milky. So put the sun behind the edge of something.
  // amount: 0-1 how bright, shade: 0-1 how dark behind a thing, size: of the source (.3 thin rays of single branches, 1 broad ones of whole crowns), air: what stands closer than this many units stays out of it,
  // reach: how far a ray runs in heights of the picture (upward it stays faint: light falls), sky: how much of it shows on the sky itself, tint. It fades when the sun leaves the picture or sets. Change .amount and .shade with the hour.
  // Idea of the sky mask and of sparing the foreground: MengTo/Skills, 3d-sky-rays (MIT); the blur toward the sun: GPU Gems 3, chapter 13. Written anew; the comparison of directions is ours.
  function godrays(S, { amount = .7, shade = .3, size = 1, air = 40, reach = .6, sky = .75, tint } = {}) {
    if (!(amount >= 0 && amount <= 3) || !(shade >= 0 && shade <= 1) || !(size > 0) || !(air > 0) || !(reach > 0)) throw new Error('kit.godrays: amount 0 to 3 (default .7), shade 0 to 1, size, air (units) and reach above 0. You wrote ' + JSON.stringify({ amount, shade, size, air, reach }) + '.');
    const look = { amount, shade, size, air, reach, sky, tint: tint ? color(tint) : null };
    if (S.godrays) return Object.assign(S.godrays, look);
    const sun = () => ({ uSun: new THREE.Vector2(), uAsp: 1.7778 });
    const find = gfx.pass(`uniform sampler2D tA, tD; uniform vec2 uSun; uniform float uSize, uAsp, uVeil; void main(){ vec2 e=.5/vec2(textureSize(tD,0)); float sky=0.; for(int i=0;i<4;i++){ vec2 u=vUv+e*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.); sky+=step(.9999999,textureLod(tD,u,0.).r)*mix(1.,clamp(textureLod(tA,u,0.).a,0.,1.),uVeil)*.25; }
      float r=length((vUv-uSun)*vec2(uAsp,1.))/(.42*uSize), h=exp(-r*r); o=vec4(sky*h,h,0.,1.); }`, { tA: null, tD: null, uSize: 1, uVeil: 0, ...sun() });
    const run = gfx.pass(`uniform sampler2D tA; uniform vec2 uSun; uniform float uLen, uAsp; void main(){ vec2 d=(uSun-vUv)*uLen/8., a=vec2(0.); float w=0.; for(int i=0;i<8;i++){ vec2 u=vUv+d*float(i); float k=(1.-.05*float(i))*step(0.,min(min(u.x,u.y),1.-max(u.x,u.y))); a+=textureLod(tA,u,0.).rg*k; w+=1.-.05*float(i); } o=vec4(a/w,0.,1.); }`, { tA: null, uLen: 1, ...sun() });
    const comb = gfx.pass(`uniform sampler2D tA, tC, tD; uniform vec2 uSun; uniform float uAsp, uVeil; float q(vec2 u){ vec2 m=textureLod(tA,u,0.).rg; return m.r/max(m.g,2e-3); } float in1(vec2 u){ return smoothstep(-.001,.004,min(min(u.x,u.y),1.-max(u.x,u.y))); } vec2 at(vec2 v, float t){ float c=cos(t), s=sin(t); vec2 d=vec2(v.x*c-v.y*s,v.x*s+v.y*c)/vec2(uAsp,1.), far=mix(uSun,1.-uSun,step(0.,d))/max(abs(d),vec2(1e-4)); return uSun+d*clamp(min(far.x,far.y)*.97,.05,1.); }   // a neighbour that would lie outside the picture is asked nearer to the sun, in the same direction
      void main(){ vec2 v=(vUv-uSun)*vec2(uAsp,1.); float me=q(vUv)*.30+(q(at(v,.022))+q(at(v,-.022)))*.22+(q(at(v,.048))+q(at(v,-.048)))*.13, a=0., w=0., open=0.; for(int i=0;i<6;i++){ float t=(float(i)+.7)*.070; vec2 l=at(v,t), r=at(v,-t); float k=exp(-t*t*12.)*in1(l)*in1(r); a+=(q(l)+q(r))*.5*k; w+=k; }   // always both neighbours or none: one alone would paint light along the edge of the picture
        for(int i=0;i<16;i++){ float b=float(i)*2.39996, l=.045*sqrt((float(i)+.5)/16.); vec2 u=clamp(uSun+vec2(cos(b)/uAsp,sin(b))*l,.002,.998); open+=step(.9999999,textureLod(tD,u,0.).r)*mix(1.,clamp(textureLod(tC,u,0.).a,0.,1.),uVeil)/16.; }   // a sun deep behind a rock sends nothing past it, and a sun that stands free has nothing that cuts its light
        o=vec4(w>.05?(me-a/w)*smoothstep(0.,.35,w)*smoothstep(.02,.30,open)*(1.-smoothstep(.86,.99,open)):0.,0.,0.,1.); }`, { tA: null, tC: null, tD: null, uVeil: 0, ...sun() });
    const mix = gfx.pass(`uniform sampler2D tA, tR, tD; uniform vec3 uTint; uniform vec2 uSun; uniform vec4 uK; uniform vec3 uN; uniform float uAsp;
      void main(){ vec3 c=texture(tA,vUv).rgb; float r=length((vUv-uSun)*vec2(uAsp,1.)), d=textureLod(tD,vUv,0.).r, z=uN.x*uN.y/(uN.y-d*(uN.y-uN.x)), k=textureLod(tR,vUv,0.).r*3.2;
        float w=exp(-r*r/(uK.w*uK.w))*smoothstep(.02,.16,r)*(1.-.75*smoothstep(-.02,.16,vUv.y-uSun.y))*(d>.9999999?uK.z:1.-exp(-z*z/(uN.z*uN.z))); o=vec4(c*(1.-uK.y*clamp(-k,0.,1.)*w)+uTint*uK.x*max(k,0.)*w,1.); }`, { tA: null, tR: null, tD: null, uTint: new THREE.Color(), uK: new THREE.Vector4(), uN: new THREE.Vector3(), ...sun() });
    return S.godrays = { ...look, find, run, comb, mix, a: gfx.target({ scale: .5 }), b: gfx.target({ scale: .5 }), t: gfx.target({}), sun: V(), dir: V() };
  }
  function godraysPass(S, img) {
    const G = S.godrays, cam = S.camera, to = S.shared.sunDir.value; if (!(G.amount > 0) && !(G.shade > 0)) return img;
    cam.getWorldDirection(G.dir); const facing = G.dir.dot(to); if (facing < .1) return img; G.sun.copy(to).multiplyScalar(cam.far * .5).add(cam.position).project(cam);
    const seen = smooth(clamp((facing - .1) / .35)) * smooth(clamp(2 - Math.max(Math.abs(G.sun.x), Math.abs(G.sun.y)))) * smooth(clamp((to.y + .06) / .06)); if (seen < .002) return img;
    const f = G.find.u, r = G.run.u, c = G.comb.u, m = G.mix.u; for (const u of [f, r, c, m]) { u.uSun.value.set(G.sun.x * .5 + .5, G.sun.y * .5 + .5); u.uAsp.value = cam.aspect; } f.tD.value = c.tD.value = m.tD.value = S.frame.depthTexture; f.tA.value = c.tC.value = S.frame.texture; f.uSize.value = G.size; f.uVeil.value = c.uVeil.value = S.skyCut ? 1 : 0;   // a sky of your own says nothing about its clouds: then only things cut
   
    G.find.render(G.a); let from = G.a, into = G.b; for (let i = 0, L = 1; i < 3; i++, L /= 8) { r.tA.value = from.texture; r.uLen.value = L; G.run.render(into); [from, into] = [into, from]; }
    c.tA.value = from.texture; G.comb.render(into); m.tA.value = img.texture; m.tR.value = into.texture; if (G.tint) m.uTint.value.copy(G.tint); else { const t = m.uTint.value.copy(S.shared.sunC.value); t.multiplyScalar(1 / Math.max(t.r, t.g, t.b, 1e-4)); }   // the colour of the hour, without its strength
    m.uK.value.set(G.amount * seen, G.shade * seen, G.sky, G.reach); m.uN.value.set(cam.near, cam.far, G.air); G.mix.render(G.t); return G.t;
  }

  // A soft sun: its light scatters in the air and in the lens and lies over everything near it, so that crowns, ridges and houses melt into the glow.
  // amount: 0-1, size: 1 is about a third of the picture, tint: default the colour of the sun. It gets weaker when things stand in front of the sun. A painted world has it by itself.
  function glare(S, { amount = .5, size = 1, tint } = {}) {
    if (!(amount >= 0 && amount <= 2) || !(size > 0)) throw new Error('kit.glare: amount 0 to 1 (default .5), size 1 for a third of the picture. You wrote amount ' + amount + ', size ' + size + '.');
    if (S.glare) { S.glare.amount = amount; S.glare.size = size; S.glare.tint = tint ? color(tint) : null; return S.glare; }
    const pass = gfx.pass(`uniform sampler2D tA, tD; uniform vec3 uTint; uniform vec2 uSun; uniform float uK, uSize; void main(){ vec3 c=texture(tA,vUv).rgb; float open=0.;
      for(int i=0;i<16;i++){ float a=float(i)*2.39996, l=.05*sqrt((float(i)+.5)/16.); open+=step(.99999,texture(tD,clamp(uSun+vec2(cos(a)/1.7778,sin(a))*l,.002,.998)).r); }   // how much free sky stands round the sun
      float r=length((vUv-uSun)*vec2(1.7778,1.))/uSize, g=(2.2*exp(-r*r*90.)+.75*exp(-r*r*13.)+.16*exp(-r*r*2.2))*uK*mix(.3,1.,open/16.); o=vec4(c+uTint*g,1.); }`,
      { tA: null, tD: null, uTint: new THREE.Color(), uSun: new THREE.Vector2(), uK: 0, uSize: 1 });
    return S.glare = { pass, amount, size, tint: tint ? color(tint) : null, t: null, sun: V(), dir: V() };
  }
  function glarePass(S, img) {
    const G = S.glare, u = G.pass.u, cam = S.camera; cam.getWorldDirection(G.dir); const facing = G.dir.dot(S.shared.sunDir.value); if (facing < .15 || !G.amount) return img;
    G.sun.copy(S.shared.sunDir.value).multiplyScalar(cam.far * .5).add(cam.position).project(cam); u.uSun.value.set(G.sun.x * .5 + .5, G.sun.y * .5 + .5); u.uK.value = G.amount * smooth((facing - .15) / .4); u.uSize.value = G.size;
    u.uTint.value.copy(G.tint || S.shared.sunC.value); u.tA.value = img.texture; u.tD.value = S.frame.depthTexture; G.t ||= gfx.target({}); G.pass.render(G.t); return G.t;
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
  const { model, models, waterline, surface, ground, layers } = LIB;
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
  // A box with rounded edges (radius r): real objects catch a highlight on their edges, primitives do not. The grid of every face lies in the rounding, the face between stays flat: with an even grid the soft edge was as wide as a cell and every box a pillow.
  function roundedBox(w, h, d, r = .1, seg = 3) {
    const s = Math.max(1, seg - 1), m = s * 2 + 1, g = new THREE.BoxGeometry(w, h, d, m, m, m), p = g.attributes.position, nrm = g.attributes.normal, v = V(), c = V(), o = V();
    const lim = V(Math.max(0, w / 2 - r), Math.max(0, h / 2 - r), Math.max(0, d / 2 - r)), neg = lim.clone().negate();
    const line = (x, size, flat) => { const k = Math.round((x / size + .5) * m), j = k <= s ? s - k : k - s - 1; return (k <= s ? -1 : 1) * (flat + (size / 2 - flat) * Math.tan(Math.PI / 4 * j / s)); };
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.set(line(v.x, w, lim.x), line(v.y, h, lim.y), line(v.z, d, lim.z)); c.copy(v).clamp(neg, lim); o.subVectors(v, c); if (o.lengthSq() < 1e-12) { p.setXYZ(i, v.x, v.y, v.z); continue; }
      o.normalize(); v.copy(c).addScaledVector(o, r); p.setXYZ(i, v.x, v.y, v.z); nrm.setXYZ(i, o.x, o.y, o.z); }
    return g;
  }
  // The same box for thousands of copies: six faces, twelve slanted edges, eight corners, 44 triangles instead of 432.
  function slimBox(r = .035) {
    const P = [], N = [], I = [], at = (s, a) => { const i = P.length / 3; for (let k = 0; k < 3; k++) { P.push(s[k] * (k === a ? .5 : .5 - r)); N.push(k === a ? s[k] : 0); } return i; };
    const C = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), id = C.map(s => [0, 1, 2].map(a => at(s, a))), find = s => id[C.findIndex(c => c.every((v, k) => v === s[k]))], p = i => V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    const tri = (a, b, c) => { const n = p(b).sub(p(a)).cross(p(c).sub(p(a))), out = p(a).add(p(b)).add(p(c)); I.push(...(n.dot(out) > 0 ? [a, b, c] : [a, c, b])); }, quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3, s = (x, y, z) => { const o = []; o[a] = x; o[b] = y; o[c] = z; return find(o); };
      for (const x of [-1, 1]) quad(s(x, -1, -1)[a], s(x, 1, -1)[a], s(x, 1, 1)[a], s(x, -1, 1)[a]);
      for (const x of [-1, 1]) for (const y of [-1, 1]) quad(s(x, y, -1)[a], s(x, y, 1)[a], s(x, y, 1)[b], s(x, y, -1)[b]); }
    for (const q of id) tri(q[0], q[1], q[2]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g.translate(0, .5, 0);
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
    const geo = shape === 'box' && layout.length > 1200 ? slimBox() : (SHAPES[shape] || SHAPES.box)();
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

  // Falling flakes, rain or petals in a box: set(k) 0..1 turns it up. fall: units per second, wind: [x, z] units per second, so that they slant.
  // follow: true lets the box go with the lens (area then only gives its size); the flakes stay where they are in the world while the lens passes through them.
  function flakes(S, { count = 2500, area = [-40, 40, 0, 30, -40, 40], tint = '#ffffff', size = .09, fall = 3, drift = .8, seed = 5, wind = [0, 0], follow = false } = {}) {
    const pts = new Float32Array(count * 3), seeds = new Float32Array(count); for (let i = 0; i < count; i++) { const r = k => { const s = Math.sin(i * 12.9898 + k * 78.233 + seed) * 43758.5453; return s - Math.floor(s); }; pts.set([r(1), r(2), r(3)], i * 3); seeds[i] = r(4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pts, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seeds, 1)); const u = { ...LX.sunSet(S), keyC: S.shared.keyC, fillC: S.shared.fillC, px: S.pixels ||= { value: 1000 }, amount: { value: 1 }, tint: { value: color(tint) }, lo: { value: V(area[0], area[2], area[4]) }, ext: { value: V(area[1] - area[0], area[3] - area[2], area[5] - area[4]) }, k: { value: new THREE.Vector3(size, fall, drift) }, wind: { value: new THREE.Vector3(wind[0], wind[1], follow ? 1 : 0) }, camPos: S.shared.camPos };
    const p = new THREE.Points(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false,
      vertexShader: `precision highp float; in vec3 position; in float seed; uniform mat4 viewMatrix, projectionMatrix; uniform float px, amount; uniform vec3 lo, ext, k, wind, keyC, fillC, camPos; out float a; out vec3 lc; ${LX.sunCode(S)}
        void main(){ vec3 q=position-vec3(-wind.x,k.y,-wind.y)*seconds*(.7+.6*seed)/ext; if(wind.z>.5) q-=camPos/ext-.5; q=fract(q); vec3 w=(wind.z>.5?camPos-ext*.5:lo)+q*ext+vec3(sin(seconds*.7+seed*40.),0.,cos(seconds*.6+seed*30.))*k.z; vec4 e=viewMatrix*vec4(w,1.); float s=px*k.x*(.6+.8*seed)/max(.5,-e.z); lc=min(fillC*.55+keyC*.6*sunShade(w)+lampSum(w)*.7+.12,vec3(1.6));
          a=(1.-smoothstep(60.,160.,s))*smoothstep(0.,.08,q.y)*smoothstep(1.,.9,q.y)*(wind.z>.5?smoothstep(.5,.42,max(abs(q.x-.5),abs(q.z-.5))):1.)*step(seed,amount)*min(1.,s*.8); gl_PointSize=clamp(s,1.2,60.); gl_Position=projectionMatrix*e; }`,
      fragmentShader: `precision highp float; in float a; in vec3 lc; uniform vec3 tint; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; o=vec4(tint*lc,(1.-smoothstep(.45,1.,d))*a*.9); }` }));
    p.frustumCulled = false; p.userData.noCast = p.userData.noReflect = p.userData.noProbe = true; S.world.add(p); return { mesh: p, set: k => { u.amount.value = clamp(k); p.visible = k > .001; } };
  }

  // Water thrown up where something hits it or breaks out of it. set(t): seconds since the hit, nothing before 0 and after the last drop has fallen back. 1 unit = 1 m, so the drops fall like water.
  // size: how wide the thing is that hits, height: how high the highest drops fly, lean: [x, z] metres per second to one side, drop: size of a drop in metres.
  function splash(S, { at = [0, 0, 0], size = 1, height = size, count = 9000, lean = [0, 0], tint = '#ffffff', drop = Math.max(.01, size * .0048), seed = 3 } = {}) {
    if (!(size > 0 && height > 0)) throw new Error('kit.splash: size and height are metres above 0, got ' + size + ' and ' + height + '.');
    const pts = new Float32Array(count * 3), seeds = new Float32Array(count); for (let i = 0; i < count; i++) { const r = k => { const s = Math.sin(i * 12.9898 + k * 78.233 + seed) * 43758.5453; return s - Math.floor(s); }; pts.set([r(1), r(2), r(3)], i * 3); seeds[i] = r(4); }
    const g = new THREE.BufferGeometry(), last = 2 * Math.sqrt(2 * height / 9.8) + .5; g.setAttribute('position', new THREE.BufferAttribute(pts, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seeds, 1)); const u = { ...LX.sunSet(S), keyC: S.shared.keyC, fillC: S.shared.fillC, sunC: S.shared.sunC, sunDir: S.shared.sunDir, camPos: S.shared.camPos, px: S.pixels ||= { value: 1000 }, age: { value: -1 }, tint: { value: color(tint) }, from: { value: V(...at) }, k: { value: new THREE.Vector4(size, height, drop, last) }, lean: { value: new THREE.Vector2(...lean) } };
    const p = new THREE.Points(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false,
      vertexShader: `precision highp float; in vec3 position; in float seed; uniform mat4 viewMatrix, projectionMatrix; uniform float px, age; uniform vec3 from, keyC, fillC, sunC, camPos; uniform vec4 k; uniform vec2 lean; out float a; out vec3 lc; out vec2 run; ${LX.sunCode(S)}
        void main(){ float mist=step(.985,seed), t=max(age-.28*fract(seed*3.7),0.), w=position.x*6.2831853; vec2 d=vec2(cos(w),sin(w)); float up=sqrt(19.6*k.y)*mix(.18,1.,pow(position.z,1.25))*(1.-.5*mist);   // few drops fly high, most stay low
          vec3 v=vec3(d.x*k.x*(.15+.75*seed)+lean.x*(.5+position.y),up,d.y*k.x*(.15+.75*seed)+lean.y*(.5+position.y)), q=from+vec3(d.x,0.,d.y)*k.x*.5*(.35+.65*sqrt(position.y))+v*t*(1.-.10*t)-vec3(0.,4.9*t*t,0.);
          vec4 e=viewMatrix*vec4(q,1.); float s=px*mix(k.z*(.35+2.4*pow(fract(seed*7.3),3.)),k.x*.34*(1.+t),mist)/max(.3,-e.z), fwd=pow(max(dot(normalize(q-camPos),sunDir),0.),5.);
          lc=min(fillC*.65+keyC*.5*sunShade(q)+sunC*(.10+.55*fwd)+.06,vec3(3.)); a=step(1e-4,t)*smoothstep(from.y-.04,from.y+.02,q.y)*smoothstep(k.w,k.w*.7,age)*min(1.,s)*mix(1.,.05*exp(-t*2.),mist); vec3 now=v-vec3(0.,9.8*t,0.); run=(mat3(viewMatrix)*now).xy; float fast=(1.-mist)*clamp(length(run)*.35,0.,2.2); run=normalize(run+1e-4)*fast; gl_PointSize=clamp(s*(1.+fast),1.,220.); gl_Position=projectionMatrix*e; }`,
      fragmentShader: `precision highp float; in float a; in vec3 lc; in vec2 run; uniform vec3 tint; out vec4 o; void main(){ vec2 q=(gl_PointCoord-.5)*2.; q.y=-q.y; float f=length(run); vec2 d=f>1e-3?run/f:vec2(0,1); float along=dot(q,d), side=dot(q,vec2(-d.y,d.x))*(1.+f); o=vec4(tint*lc,(1.-smoothstep(.3,1.,length(vec2(along,side))))*a); }` }));
    p.frustumCulled = false; p.visible = false; p.userData.noCast = p.userData.noReflect = p.userData.noProbe = true; S.world.add(p); return { mesh: p, last, at(...q) { u.from.value.set(...q); }, set(t) { u.age.value = t; p.visible = t > 0 && t < last; } };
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

  // Light behind the windows of a model whose windows are only painted: kit.panes(house, [{ at, size, face, bars }]) hangs one pane in front of each. Behind it lies a
  // room with a lamp, a picture and curtains, computed from the direction of the eye, so it shifts when the camera moves. at: middle of the glass and size: [width, height],
  // both in shares of the height of the model, seen from its foot; face: 'x' | '-x' | 'z' | '-z'; bars: [columns, rows] of glass; who: true puts a person there.
  // panes.set(0..1) switches them on one after the other. The light on the lawn is a lamp: kit.lamps with `at` in front of the glass.
  function panes(S, model, list, { color: tint = '#ffb163', power = 1.5 } = {}) {
    const all = list.map(({ at, size, face = 'z', bars = [1, 2], who = false, seed }, i) => {
      const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec2 uSize; uniform vec4 uRoom; uniform vec3 uTint; uniform float uLit;
        float bx(vec2 p, vec2 b){ vec2 q=abs(p)-b; return max(q.x,q.y); }
        void main(){ if(uLit<.002) discard; vec3 n=normalize(wn), X=normalize(cross(vec3(0.,1.,0.),n)); vec3 v=normalize(wp-camPos); vec3 d=vec3(dot(v,X),v.y,max(-dot(v,n),.06)); vec2 h=uSize*.5, w=(suv-.5)*uSize; float r=uRoom.z, foot=max(length(fwidth(w)),1e-4);
          vec3 lo=vec3(-h.x-.7,-h.y-.85,0.), hi=vec3(h.x+.7,h.y+.35,3.4), q0=vec3(w,0.), e=(mix(lo,hi,step(0.,d))-q0)/(sign(d)*max(abs(d),vec3(1e-4))); float t=min(e.x,min(e.y,e.z)); vec3 q=q0+d*t, L=vec3((r-.5)*h.x,h.y*.2+.15,1.6);
          vec3 al=t==e.y?(d.y>0.?vec3(.95):vec3(.32,.22,.15)):vec3(t==e.x?.68:.82); if(t==e.z){ float pic=bx(q.xy-vec2(.5-r,.1),vec2(.30,.22)); al=mix(al,vec3(.22,.18,.16),smoothstep(.01,-.01,pic)); al=mix(al,vec3(.20,.14,.10),smoothstep(.02,-.02,bx(q.xy-vec2(r-.6,lo.y+.35),vec2(.7,.38)))); }
          vec3 c=al*uTint*1.25/(.45+dot(q-L,q-L)*.7); vec3 k=L-q0; float z=dot(k,d)/dot(d,d), D=max(dot(k,k)-z*z*dot(d,d),0.); c+=mix(uTint,vec3(1.),.4)*(.03/(D+.012)+.04/(D+.2));
          if(uRoom.w>.5){ vec2 u=w+d.xy/d.z*.3-vec2(h.x*.2,-h.y*.35); float who=min(length((u-vec2(0.,.30))*vec2(1.,.80))-.095,length(vec2(max(abs(u.x)-.10,0.),max(u.y+.02,0.)*1.15))-.13); who=min(who,bx(u-vec2(0.,.14),vec2(.045,.09))); c=mix(c,vec3(.03,.02,.015),smoothstep(.012,-.012,who)); }
          float cu=smoothstep(0.,.03+foot,abs(w.x)-h.x*(.62+.2*fract(r*7.))); c=mix(c,uTint*(.34+.10*sin(w.x*60.)*smoothstep(.05,.01,foot)),cu*.9);
          vec2 g=abs(fract(suv*uRoom.xy)-.5)/uRoom.xy*uSize, cell=uSize/uRoom.xy*.5; float edge=min(cell.x-g.x,cell.y-g.y), bar=smoothstep(.022-foot*.5,.022+foot*.5,edge); c*=mix(.05,1.,bar); float a=min(1.,uLit*1.6);
          o=vec4(fogged(c*uLit,wp)*a,a); }`,
      { uSize: { value: new THREE.Vector2() }, uRoom: { value: new THREE.Vector4(bars[0], bars[1], seed ?? (i * .618034 + .31) % 1, who ? 1 : 0) }, uTint: { value: color(tint).multiplyScalar(power) }, uLit: { value: 0 } }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
      const q = new THREE.Mesh(new THREE.PlaneGeometry(...size), m); q.position.set(...at); q.rotation.y = { z: 0, x: Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[face]; q.position.add(V(0, 0, .002).applyEuler(q.rotation)); q.userData.noCast = q.userData.noReflect = true; q.renderOrder = 2; model.add(q);
      model.updateWorldMatrix(true, false); const k = V().setFromMatrixScale(model.matrixWorld); m.uniforms.uSize.value.set(size[0] * k.x, size[1] * k.y); return m; });
    return { count: all.length, set: v => all.forEach((m, i) => { const on = clamp(v * all.length - i, 0, 1); m.uniforms.uLit.value = on * on * (3 - 2 * on); }) };
  }

  // Printed paper in 3D: tickets, pages, labels, maps, receipts. draw(g, w, h, font) paints a canvas (font(name, px) returns a deck
  // font: display, displayBold, text, textMed, mono, anton, serif); the material adds paper fibres, light and shadow. The print stays
  // sharp in close-ups because its resolution is set by `px`, the canvas width. redraw() paints again after a change.
  const printFont = (name, px) => { if (!FONTS[name]) throw new Error(`There is no font "${name}". Fonts for drawing: ${Object.keys(FONTS).join(', ')}.`); const [wt, fam] = FONTS[name]; return wt + ' ' + px + 'px "' + fam + '", Arial, sans-serif'; };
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
    const apply = fn => { for (let i = 0; i < n; i++) { const r = fn ? fn(i) || {} : {}, p = r.at || places[i], s = Math.max(1e-5, r.s ?? 1); Q.setFromAxisAngle(Y, r.rotY ?? places[i][3] ?? 0); if (r.lean) Q.multiply(L.setFromAxisAngle(X, r.lean)); P.set(p[0], p[1] + (r.y ?? 0), p[2]); M4.compose(P, Q, Sc.setScalar(s)); mesh.setMatrixAt(i, M4); const k = r.kind ?? places[i][4] ?? i % kinds; if (!(k >= 0 && k < kinds)) throw new Error('kit.prints: sheet ' + i + ' asks for kind ' + k + ', but there are ' + kinds + ' (0 to ' + (kinds - 1) + '). A place is [x, y, z, rotY, kind]; the size of one sheet is s in apply().'); kind[i] = k; glow[i] = r.glow ?? 0; }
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
  // One key per beat: beat 1 stands on the first key, beat i moves from key i-1 to key i. With one key more than there are beats the first
  // key is the entry shot and beat 1 already moves. pose(state) adds a short entry dolly, slow breathing, mouse parallax and aspect correction.
  const EASE = {
    inOut: t => smooth(t), linear: t => clamp(t), out: t => 1 - Math.pow(1 - clamp(t), 3), in: t => Math.pow(clamp(t), 3),
    glide: t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },
    expo: t => { t = clamp(t); return t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2; },
  };
  // the last step of every camera: the shape of the window, slow breathing, the mouse, roll, focus. enter: how much farther away the lens begins while the scene comes in
  const AIM = { a: V(), b: V() };
  function aim(S, state, pos, look, { fov, roll = 0, aperture = 0, focus, focusSet = false, enter = 0 }) {
    let t = S.still ? 0 : state.t || 0;   // the lens breathes a little, unless the script wants it to stand
    const H = globalThis.__cinemaHold; if (H) [pos, look, fov, roll, t] = H.on && H.lens || (H.lens = [V().copy(pos), V().copy(look), fov, roll, t]);   // motion.mjs stops the lens and lets the scene run on
    const { a, b } = AIM, aspect = gfx.W / gfx.H; S.camera.aspect = aspect; S.camera.fov = fov * (aspect < 1.58 ? 1.15 : 1);
    a.subVectors(pos, look); const dist = a.length(); a.multiplyScalar(Math.max(1, Math.pow(1.6 / aspect, .8)) * (1 + enter * (1 - smooth((state.enter ?? 1) * 1.35))));
    b.copy(look).add(a); b.x += Math.sin(t * .21) * .008 * dist + (ctx.mouse?.x ?? 0) * .02 * dist;
    b.y += Math.sin(t * .17) * .003 * dist + (ctx.mouse?.y ?? 0) * .01 * dist;
    S.camera.position.copy(b); const steep = smooth((Math.abs(a.y) / Math.max(1e-6, a.length()) - .94) / .05); S.camera.up.set(0, 1 - steep, -steep * Math.sign(a.y || 1)); S.camera.lookAt(look);   // straight down: north is up, no spinning
    if (roll) S.camera.rotateZ(THREE.MathUtils.degToRad(roll));
    S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld(); S.ready = true; S.focus = focus ?? dist; S.aperture = aperture; S.focusSet = focusSet;
  }
  // A curve through every row that never runs past one: the speed at a row lies between the speeds before and after it, 0 where the way turns back.
  // t: the seconds, cols: a list of numbers for each of them; gives (second, list to fill) => the numbers at that second.
  const through = (t, cols) => { const n = t.length;
    const speed = cols.map((row, k) => row.map((v, c) => { if (!k || k === n - 1) return 0; const h0 = t[k] - t[k - 1], h1 = t[k + 1] - t[k], d0 = (v - cols[k - 1][c]) / h0, d1 = (cols[k + 1][c] - v) / h1; return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); }));
    return (s, q = []) => { let k = 0; while (k < n - 2 && s > t[k + 1]) k++; const more = k + 1 < n, h = more ? t[k + 1] - t[k] : 1, x = more ? clamp((s - t[k]) / h) : 0;
      for (let c = 0; c < cols[k].length; c++) { const a = cols[k][c], d = x ? cols[k + 1][c] - a : 0, m0 = x ? speed[k][c] * h : 0, m1 = x ? speed[k + 1][c] * h : 0; q[c] = a + x * (m0 + x * (3 * d - 2 * m0 - m1 + x * (m0 + m1 - 2 * d))); }
      return q; }; };
  // Any other table of a script with seconds: the height of the sun, the share of a light, a level that sinks. kit.table(spec.beats, [beat 1, beat 2, ...]), a beat is a list of rows [second, number] or [second, [numbers]].
  // const sun = kit.table(...), then sun(state) in update gives the number, or the list. It leaves the camera alone; kit.track is for the lens.
  function table(beats, rows) {
    const bad = m => { throw new Error('kit.table: ' + m); }; if (!Array.isArray(rows) || rows.length !== beats.length) bad(`${rows?.length ?? 'no'} tables for ${beats.length} beats. Give one list of rows per beat.`);
    const one = !Array.isArray(rows[0]?.[0]?.[1]), wide = one ? 1 : rows[0][0][1].length, T = rows.map((list, i) => { const end = beats[i].seconds ?? 4, w = 'beat ' + (i + 1); if (!Array.isArray(list) || !list.length || !Array.isArray(list[0])) bad(w + ' has no rows.');
      const cols = list.map(([s, v], k) => { const q = [].concat(v); if (!Number.isFinite(s) || q.length !== wide || !q.every(Number.isFinite)) bad(`${w}, row ${k + 1}: write [second, ${one ? 'number' : `[${wide} numbers]`}].`); if (k && s <= list[k - 1][0]) bad(`${w}, row ${k + 1}: ${s} s does not come after ${list[k - 1][0]} s.`); if (s > end + .01) bad(`${w} lasts ${end} s, row ${k + 1} stands at ${s} s.`); return q; });
      return { at: through(list.map(r => r[0]), cols), end }; }), q = [];
    return state => { const i = Math.min(state.beat ?? 0, T.length - 1); T[i].at((state.p?.[i] ?? 0) * T[i].end, q); return one ? q[0] : q; };
  }
  // The camera table of a script, row for row: kit.track(S, spec.beats, [beat 1, beat 2, ...]), a beat is a list of rows [second, [x, y, z] of the lens, [x, y, z] it looks at, angle, { roll, focus, aperture }].
  // The lens is at every row at its second and does not stop on the way; it stands where two rows are equal, and it rests at the start and the end of a beat.
  // cam.pose(state) in update. In a computed world: const c = cam.at(state); W.camera(c.pos, c.look, c.fov).
  function track(S, beats, table) {
    const bad = m => { throw new Error('kit.track: ' + m); }, point = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
    if (!Array.isArray(table) || table.length !== beats.length) bad(`${table?.length ?? 'no'} tables for ${beats.length} beats. Give one list of rows per beat.`);
    const T = table.map((rows, i) => { const end = beats[i].seconds ?? 4, w = 'beat ' + (i + 1); if (!Array.isArray(rows) || !rows.length || !Array.isArray(rows[0])) bad(w + ' has no rows.');
      rows.forEach(([s, p, l, f], k) => { if (!Number.isFinite(s) || !point(p) || !point(l) || !(f === undefined || f > 0 && f < 170)) bad(`${w}, row ${k + 1}: write [second, [x, y, z], [x, y, z], angle].`);
        if (k && s <= rows[k - 1][0]) bad(`${w}, row ${k + 1}: ${s} s does not come after ${rows[k - 1][0]} s.`); if (s > end + .01) bad(`${w} lasts ${end} s, row ${k + 1} stands at ${s} s.`); });
      const cols = rows.map(([, p, l, f, o = {}]) => [...p, ...l, f ?? S.baseFov, o.roll ?? 0, o.aperture ?? 0, o.focus ?? Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2])]);
      return { way: through(rows.map(r => r[0]), cols), end, focusSet: rows.some(r => r[4]?.focus !== undefined) }; });
    const now = { pos: V(), look: V(), fov: S.baseFov, roll: 0, aperture: 0, focus: 1, focusSet: false }, q = [];
    const at = state => { const i = Math.min(state.beat ?? 0, T.length - 1), { way, end, focusSet } = T[i]; way((state.p?.[i] ?? 0) * end, q);
      now.pos.set(q[0], q[1], q[2]); now.look.set(q[3], q[4], q[5]); [now.fov, now.roll, now.aperture] = q.slice(6, 9); now.focusSet = focusSet; now.focus = focusSet ? q[9] : now.pos.distanceTo(now.look); return now; };
    return S.rig = { table: T, at, pose(state) { const c = at(state); aim(S, state, c.pos, c.look, c); } };
  }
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
    const pos = V(), look = V(), o0 = V(), o1 = V();
    const rig = {
      keys: K,
      /** Segment index and eased progress for a state: beat i moves from key i-1 to key i. */
      at(state) {
        const more = K.length - (state.p?.length ?? K.length) === 1 ? 1 : 0; let i = 0; for (let j = 1; j < K.length; j++) if ((state.p?.[j - more] ?? 0) > 0) i = j;
        if (!i) return { i, t: 1 };
        const k = K[i], raw = state.p[i - more] ?? 0; return { i, t: k.ease(clamp((raw - k.start) / Math.max(1e-3, 1 - k.hold - k.start))) };
      },
      pose(state) {
        const { i, t } = rig.at(state), k = K[i], prev = K[Math.max(0, i - 1)];
        let fov = k.f, roll = k.roll, ap = k.aperture;
        if (!i) { pos.copy(k.p); look.copy(k.l); }
        else {
          // a long zoom: what the camera looks at moves with the distance, not with the clock. Otherwise the target leaves the frame half way down and comes back
          const D0 = prev.p.distanceTo(prev.l), D1 = k.p.distanceTo(k.l), far = k.log && !curves[i] && Math.abs(D0 - D1) > .05 * Math.max(D0, D1), at = far ? (D0 - Math.exp(lerp(Math.log(Math.max(1e-4, D0)), Math.log(Math.max(1e-4, D1)), t))) / (D0 - D1) : t;
          look.lerpVectors(prev.l, k.l, at); fov = lerp(prev.f, k.f, t); roll = lerp(prev.roll, k.roll, t); ap = lerp(prev.aperture ?? 0, k.aperture ?? 0, t);
          if (curves[i]) pos.copy(curves[i].getPointAt(t));
          else if (k.log) { o0.subVectors(prev.p, prev.l); o1.subVectors(k.p, k.l); const d0 = Math.max(1e-4, o0.length()), d1 = Math.max(1e-4, o1.length());
            o0.normalize().lerp(o1.normalize(), t).normalize(); pos.copy(look).addScaledVector(o0, Math.exp(lerp(Math.log(d0), Math.log(d1), t))); }
          else pos.lerpVectors(prev.p, k.p, t);
        }
        const dist = pos.distanceTo(look); aim(S, state, pos, look, { fov, roll, aperture: ap ?? 0, focus: i ? lerp(prev.focus ?? prev.p.distanceTo(prev.l), k.focus ?? dist, t) : (k.focus ?? dist), focusSet: k.focus !== undefined, enter: .12 });
      },
    };
    S.rig = rig; return rig;
  }

  // Shadow map for the hero and everything near it: an orthographic light camera over a circle of `radius` around `center`.
  // Every kit surface receives it; meshes with userData.noCast (sky, clouds, water, terrain, dust) do not cast.
  // sun: width of the light as an angle in radians: .01 the bare sun, .03 hazy sun, .08 a window, .2 a softbox. Shadows are sharp at the foot of a thing and widen with it.
  // a body nobody sees, it only throws a shadow: leaves let half of the light through, and the shade under a tree comes out grey. Put it into the crown, a little smaller than it: kit.shade(S, { at, size: [w, h, d] })
  function shade(S, { at = [0, 0, 0], size = [1, 1, 1] } = {}) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 3), new THREE.MeshBasicMaterial()); m.position.set(...at); m.scale.set(...size); m.visible = false; m.userData.onlyCast = true; S.world.add(m); return m; }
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

  // Things right in front of the lens, far out of focus: leaves that hang into the picture, stems and seed heads at its lower edge. They are drawn by themselves at half size, every dot is spread over its own circle of blur, and the soft
  // layer is laid over the picture, so an edge melts into what lies behind it. kit.dof cannot do that: it blurs the leaf inside its hard outline. Costs three small draws and no more triangles; everything else stays as sharp as before.
  // kit.foreground(S, things, { … }): things: one or several of the scene's objects (what kit.model, kit.models, kit.crown().mesh or kit.living.copies gave back); they still throw their shadow and stand in the mirror.
  // The layer lies on top of everything: only for things that nothing else stands in front of. A circle wider than the thing itself turns it to fog: leaves of ten pixels take 4 to 5, stems and seed heads 3 to 4
  // blur: radius of the circle in pixels of 1080 lines for a thing `at` metres away; focus: the distance that is sharp; most: the largest circle. set({ blur, at, focus, most }) while the scene runs; blur 0 draws them sharp again
  function foreground(S, things, look = {}) {
    const F = S.front ||= { list: [], k: { blur: 7, at: 20, focus: 240, most: 16 }, t: gfx.target({ scale: .5, depthTexture: true, samples: 4, mips: true }), soft: gfx.target({ scale: .5 }), full: gfx.target({}),
      spread: gfx.pass(`uniform sampler2D tA, tD; uniform vec4 uLens; uniform vec2 uClip;   // uLens: blur per 1/metre, 1/focus, the largest circle, the circle where the depth is lost
      void main(){ float px=uRes.y/1080., R=uLens.z*px+.7; if(textureLod(tA,vUv,ceil(log2(R))+.5).a<.0004){ o=vec4(0.); return; } vec4 s=vec4(0.); float W=1e-5;
        for(int i=0;i<44;i++){ float a=float(i)*2.39996323, r=sqrt((float(i)+.5)/44.)*R; vec2 uv=vUv+vec2(cos(a),sin(a))*r/uRes; vec4 q=textureLod(tA,uv,0.); float z=textureLod(tD,uv,0.).r, d=uClip.x*uClip.y/(uClip.y-z*(uClip.y-uClip.x)), c=max(.7,(z>.99999?uLens.w:min(abs(1./d-uLens.y)*uLens.x,uLens.z))*px), w=(1.-smoothstep(c-.8,c+.8,r))/(c*c); s+=vec4(min(q.rgb,vec3(8.)),q.a)*w; W+=w; }
        o=s/W; }`, { tA: null, tD: null, uLens: new THREE.Vector4(), uClip: new THREE.Vector2() }), lay: gfx.pass('uniform sampler2D tA, tN; void main(){ vec4 n=texture(tN,vUv), c=texture(tA,vUv); o=vec4(c.rgb*(1.-n.a)+n.rgb,c.a); }', { tA: null, tN: null }) };
    for (const t of [].concat(things)) { const o = t.mesh || t; if (F.list.includes(o)) continue; F.list.push(o); }
    F.set = o => { for (const [k, v] of Object.entries(o)) { if (!(k in F.k)) throw new Error(`kit.foreground: '${k}' is not one of ${Object.keys(F.k).join(', ')}.`); F.k[k] = v; } }; F.set(look); return F;
  }
  function frontPass(S, img) { const F = S.front, { blur, at, focus, most } = F.k, u = F.spread.u, per = blur / Math.abs(1 / at - 1 / focus);
    u.tA.value = F.t.texture; u.tD.value = F.t.depthTexture; u.uLens.value.set(per, 1 / focus, most, Math.min(blur, most)); u.uClip.value.set(S.camera.near, S.camera.far); F.spread.render(F.soft); F.lay.u.tA.value = img.texture; F.lay.u.tN.value = F.soft.texture; F.lay.render(F.full); return F.full; }

  // the narrowest measure that needs no extra line: no lone word on the last line of a caption or a strip
  function balanced(text, opts, max) {
    const t = ctx.text(text, { ...opts, maxWidth: max }), n = t.lines.length; let lo = max / 4, hi = Math.min(max, t.width + 1);
    if (n > 1) for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; t.o.maxWidth = m; t.text = null; t.set(text); if (t.lines.length > n || t.width > m) lo = m; else hi = m; }
    t.dispose(); return n > 1 ? Math.min(max, hi + .02 * (opts.size || 60)) : max;   // a hair wider than exact: the same words measure a little differently at another size
  }

  // Caption grammar of the reference: one statement top left in the display face, a source line under it.
  // A beat with `figure` leads with the number itself, very large, then its `unit`, then the caption smaller.
  // scrim (0-1, default 1): bright or busy picture under light type is pulled down locally (dark type: lifted), only as far as needed.
  function captions(S, beats, { x = 110, y = 104, size = 76, maxWidth = 1200, figureSize = 210, scrim = 1, style = 'rise', delay = 0, ink: inkAll, places = [] } = {}) {
    // style: how the headline comes: 'rise' (up out of the line), 'blur' (letter by letter into focus: quiet scenes, night, water), 'track'
    // (closes up), 'fade'. delay: seconds before it starts, so the picture speaks first. Per beat: `entry` and `wait` overrule both,
    // places: [null, { x, y, size, maxWidth }, …]: another place for the words of single beats, as the script has it. ink ('dark', 'light' or a colour; also as an option for the whole scene) for type on a bright or dark picture, say (0-1) starts the caption at that share of the beat, until (seconds) lets it leave inside its beat.
    const INK = { dark: ['#15181d', '#2d343d'], light: ['#fbf7ef', '#e6dfd3'] };
    const lum = v => (c => .2126 * c.r + .7152 * c.g + .0722 * c.b)(color(v));
    const rows = beats.map(({ caption, source, figure, unit, ink: inkOf = inkAll, entry = style }, at) => { const own = places[at] || {}; for (const k of Object.keys(own)) if (!['x', 'y', 'size', 'maxWidth', 'figureSize'].includes(k) || !Number.isFinite(own[k])) throw new Error('kit.captions: places[' + at + '].' + k + ' is ' + own[k] + '. Known are x, y, size, maxWidth and figureSize, in pixels of 1920 × 1080.');
      return words({ caption, source, figure, unit, inkOf, entry }, { x, y, size, maxWidth, figureSize, ...own }); });
    function words({ caption, source, figure, unit, inkOf, entry }, { x, y, size, maxWidth, figureSize }) {
      const items = [], lines = []; let top = y; const [ink, soft] = inkOf ? INK[inkOf] || [inkOf, inkOf] : [S.pal.ink, S.pal.muted], muted = '#' + color(soft).clone().lerp(color(ink), lum(ink) < .18 ? .7 : .6).getHexString();   // a grey source line on a grey floor or on lit wood cannot be read: small type stays close to the ink, its size alone makes it quiet
      const put = (text, opts, style) => { if (!text) return null; opts = { maxWidth, ...opts }; const t = (S.flat?.plain || ctx.text)(text, { x, y: top, ...opts, maxWidth: balanced(String(text), opts, opts.maxWidth) }); S.overlay.add(t); items.push([t, style]); lines.push({ text: String(text), size: opts.size, rows: Math.max(1, Math.round((t.height ?? 0) / (opts.size * (opts.leading ?? 1.15)))), box: [opts.x ?? x, top + opts.size * .09, (opts.x ?? x) + (t.width ?? 0), top + (t.height ?? 0) - opts.size * .11] }); top += (t.height ?? 0); return t; };
      if (figure) { const deep = /[gjpqy,;]/.test(figure); put(String(figure), { font: 'display', color: ink, size: figureSize, leading: deep ? 1.16 : .95 }, entry); top += 4;
        put(unit, { font: 'display', color: ink, size: Math.round(size * .62), leading: 1.1 }, entry); top += 18;
        put(caption, { font: 'textMed', color: muted, size: Math.round(size * .5), leading: 1.2, maxWidth: Math.min(maxWidth, 1000) }, 'fade'); }
      else put(caption, { font: 'display', color: ink, size, leading: 1.12 }, entry);
      top += 22; put(source, { font: 'text', color: muted, size: 28, x: x + 4, maxWidth: 1000 }, 'fade');
      items.box = [x - 24, y - 24, x + Math.max(0, ...items.map(([t]) => t.width ?? maxWidth)) + 24, top + 8];
      items.ink = lum(ink); items.lines = lines.map((l, k) => ({ ...l, ink: k === 0 || (figure && unit && k === 1) ? items.ink : lum(muted) })); return items;
    }
    S.captionInk = rows[0]?.ink ?? 1; S.scrim = scrim;
    // Every caption has an exit, as in the reference: at the next step the old line leaves upwards within .7 s while the picture already moves, and the new one waits
    // for it. The shade behind the type belongs to the scene, not to the letters: it stands from the first frame and slides to the next block just before the new line comes.
    // Tied to the letters it made the whole picture a third brighter at every click. Only where no word stands for more than a second (a line that waits, a line that ends
    // inside its beat) it goes with the last one and comes back with the next: on white paper it was a brown stain without a reason.
    const QUIT = .7, has = i => i >= 0 && !!rows[i]?.length;
    return { update(state) { const b = state.beat, now = (state.p[b] ?? 0) * (beats[b]?.seconds ?? 4), begin = (i, dur) => clamp(Math.max(has(i - 1) ? QUIT * .6 / dur : 0, (beats[i].say ?? 0) + (beats[i].wait ?? delay) / dur + (i ? 0 : arriving(state) / dur)), 0, .9);
      const span = beats[b]?.seconds ?? 4, off = i => (Number.isFinite(beats[i]?.until) && has(i) ? beats[i].until : 1e9), gone = clamp((now - off(b)) / QUIT), left = off(b - 1) < 1e9, wait = has(b) ? begin(b, span) * span : 0, pause = b > 0 && has(b - 1) && !left && has(b) && wait > QUIT + 1.2;
      const u = pause ? +(now > QUIT) : b ? smooth(clamp((now - (has(b) ? Math.max(0, begin(b, beats[b].seconds ?? 4) * (beats[b].seconds ?? 4) - 1) : 0)) / 1.2)) : 1; let shown = 0;
      rows.forEach((items, i) => { const dur = beats[i].seconds ?? 4, say = begin(i, dur), soft = (beats[i].entry || style) === 'blur' ? 1.35 : 1, t = i === b ? smooth(clamp(((state.p[i] ?? 0) - say) / Math.min(.37 * soft, 1 - say))) : 0;
        if (i === b) { shown = t; globalThis.__cinemaCaption = items.length && t > .5 && gone < .5 ? { box: items.box, ink: items.ink, lines: items.lines } : null; }
        const q = i === b - 1 ? (left ? 1 : clamp(now / QUIT)) : i === b ? gone : 0, goes = q < 1 && (i === b - 1 || (i === b && q > 0)), stays = i === b ? (gone < 1 ? leaving(state) : 0) : 1;
        items.forEach(([text, style], k) => { text.alpha = stays; if (goes) text.show(1, { style, q }); else text.show(stays > .001 ? smooth(Math.min(1, t * 1.4 - k * .12)) : 0, { style }); }); });
      const A = rows[b - 1], B = rows[b], a = has(b - 1) && !left, c = has(b), same = a && c && (A.ink > .5) === (B.ink > .5), mix = (x, y, k) => x.map((v, n) => v + (y[n] - v) * k);
      const box = a && c ? mix(A.box, B.box, u) : c ? B.box : a && u < .98 ? A.box : null;
      S.captionBox = c && !a && shown <= .02 ? null : box; S.captionVis = !box ? 0 : a && c ? 1 : c ? shown : 1 - u; S.captionInk = c && (same || !a || u > .5) ? B.ink : a ? A.ink : 1;
      const stay = (pause ? Math.max(1 - smooth(now / QUIT), smooth((now - wait + .8) / .8)) : 1) * (1 - smooth(gone));
      S.captionVis *= stay; S.shade = box && { box, ink: S.captionInk, vis: (a && c ? (same ? 1 : Math.abs(1 - 2 * u)) : c ? u : 1 - u) * stay }; } };
  }

  // A label pinned to a point in 3D. It slides below the visible caption block instead of running into it.
  function label(S, text, { size = 34, tint, font = 'textMed' } = {}) {
    if (typeof text !== 'string' || !text.trim()) return { place() {} };
    const t = ctx.text(text, { font, size, color: tint || S.pal.muted, align: 'center', valign: 'middle' }); S.overlay.add(t); const p = V();
    const c = color(tint || S.pal.muted), ink = .2126 * c.r + .7152 * c.g + .0722 * c.b;   // linear light, for the contrast check of the review
    return { text: t, place(at, show) {
      p.set(...at).project(S.camera); let [x, y] = view.fromClip(p.x, p.y); const b = S.captionBox, w = (t.width ?? 200) / 2, h = (t.height ?? size) / 2;
      if (b && x + w > b[0] && x - w < b[2] && y + h > b[1] && y - h < b[3]) y = b[3] + h + 14;
      t.x = x; t.y = y; t.show(p.z < 1 ? show : 0, { style: 'fade' }); (globalThis.__cinemaLabels ||= {})[text] = p.z < 1 && show > .6 ? { box: [x - w, y - h, x + w, y + h], ink, size } : null; } };
  }

  // Sound cues that only fire while the deck plays forward (not when seeking or stepping back).
  function cues() {
    let was = {};
    return {
      reset() { was = {}; },
      update(state, list) {
        const live = state.dt > 0 && state.dir > 0 && !ctx.headless && !ctx.audio.quiet;
        list.forEach(([on, name, opts], i) => { if (on && !was[i]) { if (live) ctx.sfx(name, opts); globalThis.__cinemaCues?.push([state.beat, state.t, name, opts || {}]); } was[i] = on; });   // __cinemaCues: motion.mjs writes down what would sound
      },
    };
  }

  // Per-frame shared values, then draw, post and overlay with the palette's settings.
  // During a cut both scenes render; each then runs cheaper (half the cloud and shadow steps, shadow map and depth of
  // field kept from the last frame), so the transition holds 60 fps on a laptop GPU.
  function tick(S, state, light = 0) {
    S.cut = (state.enter ?? 1) < .999 || (state.exit ?? 0) > .001; S.shared.lod.value = S.cut ? .5 : (gfx.q ?? 1) < .95 ? .75 : 1;   // a slow frame first costs cloud and shadow steps, then a little resolution
    S.shared.seconds.value = state.t; if (!ctx.headless) S.shared.jig.value = (S.shared.jig.value + 1) % 64; S.shared.light.value = light; S.shared.camPos.value.copy(S.camera.position); S.camera.getWorldDirection(S.shared.camAhead.value); if (S.dust) S.dust.px.value = S.frame.height; if (S.pixels) S.pixels.value = S.frame.height / (2 * Math.tan(THREE.MathUtils.degToRad(S.camera.fov / 2)));
    if (S.air) { if (S.sunLit) S.shared.keyDir.value.copy(S.shared.sunDir.value); S.air.move(); }   // the sky follows the sun, and so do light and shadow unless the stage has a key of its own
    const c = S.camera.position; (S.lods || []).forEach(f => f(c));
    (S.follow || []).forEach(({ mesh, y, snap }) => { const q = snap || 1; mesh.position.x = Math.round(c.x / q) * q; mesh.position.z = Math.round(c.z / q) * q; if (y) mesh.position.y = c.y; });
  }
  function shadowPass(S) {
    const L = S.shadow; L.cam.position.copy(S.shared.keyDir.value).multiplyScalar(L.radius * 4).add(L.center); L.cam.lookAt(L.center); L.cam.updateMatrixWorld();
    const hidden = [], extra = []; S.world.traverse(o => { if (o.userData.onlyCast) { o.visible = !o.userData.off; extra.push(o); } else if (o.userData.noCast && o.visible) { o.visible = false; hidden.push(o); } });
    const worn = []; S.world.traverse(o => { if (!o.isMesh || !o.visible) return; const { cutout: c, posed: q, card, own } = o.material.userData || {}; worn.push([o, o.material]); o.material = own ? L.own(o.material) : card ? L.card(card) : q ? L.pose(q) : c ? L.cut(c) : L.mat; });
    gfx.draw(S.world, L.cam, L.t, { color: 0 }); worn.forEach(([o, m]) => { o.material = m; }); hidden.forEach(o => { o.visible = true; }); extra.forEach(o => { o.visible = false; });
    S.shared.shadowMat.value.multiplyMatrices(L.cam.projectionMatrix, L.cam.matrixWorldInverse);
  }
  // Planar reflection for kit.ocean({ reflect: true }) and polished floors (kit.mirror): a mirrored camera with an oblique near plane at the surface.
  // kit.mirror(S, { level }): every kit.surface(..., { mirror: true }) at that height shows the scene upside down, sharp at the foot of things.
  function mirror(S, { level = 0 } = {}) { S.mirror ||= { t: gfx.target({ scale: .5, depth: true, mips: true }), cam: new THREE.PerspectiveCamera(), level }; return S.mirror; }
  const RP = { n: V(0, 1, 0), down: V(0, -1, 0), p: V(), view: V(), look: V(), target: V(), rot: new THREE.Matrix4(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4() };
  // Moves the near plane of a camera onto a plane of the world: only what lies on the side of the normal is drawn.
  function cutAt(vc, normal, point) {
    RP.plane.setFromNormalAndCoplanarPoint(normal, point).applyMatrix4(vc.matrixWorldInverse); RP.clip.set(RP.plane.normal.x, RP.plane.normal.y, RP.plane.normal.z, RP.plane.constant);
    const e = vc.projectionMatrix.elements; RP.q.set((Math.sign(RP.clip.x) + e[8]) / e[0], (Math.sign(RP.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    RP.clip.multiplyScalar(2 / RP.clip.dot(RP.q)); e[2] = RP.clip.x; e[6] = RP.clip.y; e[10] = RP.clip.z + 1 - .003; e[14] = RP.clip.w;
  }
  function mirrorPass(S) {
    const M = S.mirror, cam = S.camera, vc = M.cam, W = M.water, q = S.shared, level = W ? W.level : M.level; if (W) W.u.reflOn.value = 0; else q.mirOn.value = 0;
    if ((W && !W.mesh.visible) || cam.position.y <= level + .01) return;
    RP.p.set(cam.position.x, level, cam.position.z); RP.view.subVectors(RP.p, cam.position).reflect(RP.n).negate().add(RP.p);
    RP.rot.extractRotation(cam.matrixWorld); RP.look.set(0, 0, -1).applyMatrix4(RP.rot).add(cam.position);
    RP.target.subVectors(RP.p, RP.look).reflect(RP.n).negate().add(RP.p);
    vc.position.copy(RP.view); vc.up.set(0, 1, 0).applyMatrix4(RP.rot).reflect(RP.n); vc.lookAt(RP.target); vc.near = cam.near; vc.far = cam.far;
    vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
    (W ? W.u.reflMat : q.mirMat).value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    cutAt(vc, RP.n, RP.p);
    const hidden = [], adds = []; S.world.traverse(o => { if (o.visible && (o.userData.noReflect || o.material?.userData?.mirror)) { o.visible = false; hidden.push(o); return; }
      const m = o.material; if (W && o.visible && m?.blending === THREE.AdditiveBlending) { adds.push([m, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha]); m.blending = THREE.CustomBlending; m.blendSrc = m.premultipliedAlpha ? THREE.OneFactor : THREE.SrcAlphaFactor; m.blendDst = THREE.OneFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; } });   // light that only adds is no body: it must not darken the sky in the water
    const lod = q.lod.value; q.lod.value = .5; q.shareOn.value = W ? 0 : -1;
    gfx.draw(S.world, vc, M.t, { color: 0, alpha: 0 }); q.lod.value = lod; q.shareOn.value = 1; hidden.forEach(o => { o.visible = true; }); adds.forEach(([m, a, b, c, d]) => { m.blending = THREE.AdditiveBlending; m.blendSrc = a; m.blendDst = b; m.blendSrcAlpha = c; m.blendDstAlpha = d; });
    if (W) { W.u.reflMap.value = M.t.texture; W.u.reflOn.value = 1; } else { const t = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2); q.mirMap.value = M.t.texture; q.mirLens.value.set(t * cam.aspect, t); q.mirY.value = level; q.mirOn.value = 1; }
  }
  // What lies under the surface, seen from above: the same lens, only what is below the level, drawn small and read by the water with its waves.
  function belowPass(S) {
    const { t, cam: vc } = S.below, cam = S.camera, W = S.water, q = S.shared; W.u.bedOn.value = 0; if (!W.mesh.visible || cam.position.y <= (W.at?.(cam.position.x, cam.position.z) ?? W.level) + .01) return;
    vc.position.copy(cam.position); vc.quaternion.copy(cam.quaternion); vc.up.copy(cam.up); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix); cutAt(vc, RP.down, RP.p.set(cam.position.x, W.level + W.lift, cam.position.z));
    const hidden = []; S.world.traverse(o => { if (o.visible && (o === W.mesh || o.userData.noReflect || o.material?.userData?.mirror)) { o.visible = false; hidden.push(o); } }); const lod = q.lod.value; q.lod.value = .5;
    gfx.draw(S.world, vc, t, { color: 0, alpha: 0 }); q.lod.value = lod; hidden.forEach(o => { o.visible = true; }); W.u.bedMap.value = t.texture; W.u.bedOn.value = 1;
  }
  // Contact shadows where things meet the ground and in creases: kit.ao(S, { radius, strength }). Light shafts in dusty or misty air
  // (needs kit.shadows): kit.beams(S, { density, low, reach }). Real lamps with cones in the air: kit.lamps(S, [{ at, to, power, reach, angle }], { air }).
  // All in light.mjs.
  const { ao, beams, lamps } = LX;
  // The hero: the one object the frame is about. Name it, and the camera focuses on it (unless a key sets focus) and the
  // review checks every beat's end frame: is it on screen, big enough, clear of the caption? target: a mesh or group,
  // or a function returning a THREE.Box3 (e.g. for one instance of a field), evaluated every frame.
  const HB = { box: new THREE.Box3(), c: V(), p: V(), v: V() };
  function hero(S, target) { S.hero = target?.isBox3 ? () => target : target; S.watch = () => heroFrame(S); return target; }   // watch: kit.world calls it, all other scenes pass through finish()
  function heroFrame(S) { S.focusRange = null;
    const out = { t: performance.now(), flat: !!S.flat, underwater: S.shared.waterOn.value > .5 && (S.camera.position.y < (S.water?.at?.(S.camera.position.x, S.camera.position.z) ?? S.shared.waterLvl.value) || S.shared.waterSplit.value > -1.5) };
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
  // Copies nobody can see are not drawn. A still set (kit.living.copies, bars) hands over only the copies that the lens, the mirror in the water or the map of shadows can meet, with room
  // for what the lens does until the next sorting: half a metre and one degree when it stands, up to four metres and four degrees in a flight (one of 75 m/s would sort in every frame otherwise). The picture stays the same to the last pixel. Outside a draw the arrays keep the order the scene knows; a scene that writes into them is noticed.
  // Steps (kit.living.steps): a copy that stands lower than so many pixels is handed to a coarser body at the same place, in the same colours. Which step it gets depends only on where the lens is, so a jump into a beat and a flight show the same wood.
  const SP = { c: V(), m: new THREE.Matrix4(), v: new THREE.Matrix4(), q: new THREE.Quaternion(), dir: V() };
  function spare(S) {
    if (globalThis.__cinemaWhole || S.spare === false || S.below) return;   // __cinemaWhole: everything, for the tests and the table of costs
    const T = S.thrift ||= { sets: [], many: -1, live: false, done: false, at: V(1e9), turn: new THREE.Quaternion(), key: V(), mid: V(), lens: 0, last: V(1e9), face: new THREE.Quaternion(), step: .5, bend: .02, rest: 0 }, cam = S.camera;
    if (T.many !== S.world.children.length) { T.many = S.world.children.length; const old = new Map(T.sets.map(e => [e.o, e])); T.sets = [];
      S.world.traverse(o => { const g = o.geometry; if (!o.isInstancedMesh || !o.userData.still || o.instanceMatrix.count < 8) return; const n = o.instanceMatrix.count, tris = (g.index ? g.index.count : g.attributes.position.count) / 3 * n; if (tris < 2000) return;
        T.sets.push(old.get(o) || { o, attrs: [o.instanceMatrix, ...(o.instanceColor ? [o.instanceColor] : []), ...Object.values(g.attributes).filter(x => x.isInstancedBufferAttribute)].map(x => ({ x, all: x.array, some: new x.array.constructor(x.array.length), v: -1 })), ball: new Float32Array(n * 4), k: n, now: '', tri: tris / n, steps: (o.userData.steps || []).map(s => ({ ...s, k: 0, tri: (s.o.geometry.index ? s.o.geometry.index.count : s.o.geometry.attributes.position.count) / 3, attrs: [s.o.instanceMatrix, ...Object.entries(g.attributes).filter(([, x]) => x.isInstancedBufferAttribute).map(([a]) => s.o.geometry.attributes[a])], like: [o.instanceMatrix, ...Object.values(g.attributes).filter(x => x.isInstancedBufferAttribute)] })) }); });
      if (!S.world.userData.thrift) { S.world.userData.thrift = true; S.world.onBeforeRender = (r, s, c) => { const T = S.thrift, use = T.live && (c === S.camera || c === S.mirror?.cam || c === S.shadow?.cam); for (const e of T.sets) hand(e, use && (e.far > 0 || e.k < e.n * .9)); };
        S.world.onAfterRender = () => { for (const e of S.thrift.sets) { e.o.count = e.n; for (const q of e.attrs) q.x.array = q.all; for (const s of e.steps) s.o.count = 0; } }; } }
    cam.updateMatrixWorld(); const wet = S.mirror ? (S.mirror.water ? S.mirror.water.level : S.mirror.level) : null, L = S.shadow, lens = Math.tan(cam.fov * Math.PI / 360), wide = Math.max(cam.aspect || 0, S.frame.width / S.frame.height); cam.getWorldPosition(SP.c); cam.getWorldQuaternion(SP.q); SP.dir.copy(S.shared.keyDir.value);
    const went = SP.c.distanceTo(T.last), veer = SP.q.angleTo(T.face); T.last.copy(SP.c); T.face.copy(SP.q); T.rest = went < .03 && veer < .002 ? T.rest + 1 : 0;
    const anew = !T.done || SP.c.distanceTo(T.at) > T.step || SP.q.angleTo(T.turn) > T.bend || lens > T.lens * 1.02 || lens < T.lens * .8 || wide !== T.wide || wet !== T.wet || L && (!T.lit || SP.dir.angleTo(T.key) > .01 || L.center.distanceTo(T.mid) > L.radius * .2) || T.rest === 12 && (T.step > .5 || T.bend > .02 || T.lit && !L);   // a map that is held for some frames comes back: its casters stay in until the lens rests
    if (anew) { T.at.copy(SP.c); T.turn.copy(SP.q); T.step = clamp(went * 3, .5, 4); T.bend = clamp(veer * 4, .02, .08); T.lens = lens; T.wide = wide; T.wet = wet; T.lit = !!L; T.key.copy(SP.dir); if (L) T.mid.copy(L.center); } T.live = T.done = true;
    for (const e of T.sets) { const moved = e.attrs.some(q => q.x.version !== q.v), n = e.o.count, bend = e.o.matrixWorld.elements.some((v, i) => v !== e.w?.[i]); if (moved || bend) weigh(e); if (anew || moved || bend || n !== e.n) sort(S, T, e, n); }
  }
  function weigh(e) { const g = e.o.geometry, m = e.o.instanceMatrix.array; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere; e.w = [...e.o.matrixWorld.elements]; if (e.steps.length) { if (!g.boundingBox) g.computeBoundingBox(); e.tall ||= new Float32Array(e.ball.length / 4); }
    for (let i = 0; i < e.ball.length / 4; i++) { SP.m.fromArray(m, i * 16).premultiply(e.o.matrixWorld); SP.dir.copy(b.center).applyMatrix4(SP.m); e.ball[i * 4] = SP.dir.x; e.ball[i * 4 + 1] = SP.dir.y; e.ball[i * 4 + 2] = SP.dir.z; e.ball[i * 4 + 3] = b.radius * SP.m.getMaxScaleOnAxis() * 1.3 + .2; if (e.tall) { const E = SP.m.elements; e.tall[i] = (g.boundingBox.max.y - g.boundingBox.min.y) * Math.sqrt(E[4] * E[4] + E[5] * E[5] + E[6] * E[6]) * (.9 + .2 * ((i * .618034) % 1)); } } }   // tall: height of the copy in metres; a tenth up or down, so that neighbours do not change their step together
  function sort(S, T, e, n, off = 0) {   // runs while the lens flies, so it is written for speed: no hypot, no call per copy, whole runs copied at once
    const E = SP.v.copy(S.camera.matrixWorld).invert().elements, y = Math.atan(T.lens) + T.bend + .015, x = Math.atan(T.lens * T.wide) + T.bend + .015, room = T.step, ty = Math.tan(y), tx = Math.tan(x), sy = 1 / Math.cos(y), sx = 1 / Math.cos(x), B = e.ball, L = S.shadow && !e.o.userData.noCast ? S.shadow : null, D = T.key, dx = D.x, dy = D.y, dz = D.z, reach = L ? L.radius * 1.5 : 0, lx = L ? L.center.x : 0, ly = L ? L.center.y : 0, lz = L ? L.center.z : 0;
    const e0 = E[0], e1 = E[1], e2 = E[2], e4 = E[4], e5 = E[5], e6 = E[6], e8 = E[8], e9 = E[9], e10 = E[10], e12 = E[12], e13 = E[13], e14 = E[14], X = T.at.x, Y = T.at.y, Z = T.at.z, times = T.wet !== null && !e.o.userData.noReflect ? 2 : 1, runs = e.runs ||= new Int32Array(e.ball.length / 2 + 2), st = e.steps, px = 540 / T.lens; let k = 0, r2 = 0, open = -1; e.far = 0; for (const s of st) s.k = 0;
    for (let i = 0, o = 0; i < n; i++, o += 4) { const a = B[o], b0 = B[o + 1], c = B[o + 2], r = B[o + 3] + room, p = a - X, q = b0 - Y, s0 = c - Z; let on = p * p + q * q + s0 * s0 < (12 + r) * (12 + r);
      for (let t = 0; !on && t < times; t++) { const b = t ? 2 * T.wet - b0 : b0, z = -(e2 * a + e6 * b + e10 * c + e14); if (z <= -r) continue; const f = z > 0 ? z : 0, u = e0 * a + e4 * b + e8 * c + e12; if ((u < 0 ? -u : u) > f * tx + r * sx) continue; const v = e1 * a + e5 * b + e9 * c + e13; on = (v < 0 ? -v : v) <= f * ty + r * sy; }
      if (!on && L) { const u = a - lx, v = b0 - ly, w = c - lz, s = u * dx + v * dy + w * dz, m = reach + (s < 0 ? -s : s) * .01 + r; on = u * u + v * v + w * w - s * s < m * m; }
      if (on && st.length) { const h = e.tall[i] * px / (Math.sqrt(p * p + q * q + s0 * s0) || 1); let l = st.length; while (l && (h >= st[l - 1].under || off >> l - 1 & 1)) l--; if (l) { const s = st[l - 1]; for (let j = 0; j < s.attrs.length; j++) { const z = s.attrs[j].itemSize, from = s.like[j].array, to = s.attrs[j].array; for (let c = 0, a = i * z, w = s.k * z; c < z; c++) to[w++] = from[a++]; } s.k++; e.far++; on = false; } }
      if (on) { k++; if (open < 0) open = i; } else if (open >= 0) { runs[r2++] = open; runs[r2++] = i; open = -1; } }
    if (open >= 0) { runs[r2++] = open; runs[r2++] = n; }
    for (let i = st.length - 1; i >= 0; i--) { let f = i - 1; while (f >= 0 && off >> f & 1) f--; if (st[i].k && st[i].k * ((f < 0 ? e.tri : st[f].tri) - st[i].tri) < 14000) return sort(S, T, e, n, off | 1 << i); }   // a step that saves next to nothing against the next finer one is not worth a draw call
    if (e.far || k < n * .9) for (const q of e.attrs) { const z = q.x.itemSize, from = q.all, to = q.some; let w = 0; for (let i = 0; i < r2; i += 2) { const a = runs[i] * z, b = runs[i + 1] * z; if (b - a > 96) { to.set(from.subarray(a, b), w); w += b - a; } else for (let j = a; j < b; j++) to[w++] = from[j]; } }
    e.n = n; e.k = k; e.now = '';
  }
  function hand(e, some) { const now = some ? 'some' : 'all'; for (const s of e.steps) s.o.count = some ? s.k : 0; if (some) { e.o.count = e.k; for (const q of e.attrs) q.x.array = q.some; }
    if (e.now !== now || e.attrs.some(q => q.x.version !== q.v)) { e.now = now; for (const q of e.attrs) { q.x.clearUpdateRanges(); if (some) q.x.addUpdateRange(0, Math.max(1, e.k) * q.x.itemSize); q.x.needsUpdate = true; q.v = q.x.version; } if (some) for (const s of e.steps) if (s.k) for (const x of s.attrs) { x.clearUpdateRanges(); x.addUpdateRange(0, s.k * x.itemSize); x.needsUpdate = true; } } }
  function finish(S, target, state, post = {}) {
    heroFrame(S);
    if (S.flat) { S.flat.render(target, state); S.overlay.render(target); return; }   // print keeps its colours: no film look, no scrim
    if (S.water?.mesh.visible) { const W = S.water, t = panorama(S); W.sea.update(state.t); W.u.panOn.value = t ? 1 : 0; if (t) W.u.pan.value = t; }   // here and not in tick(): a jump into a beat runs through many ticks but draws once
    spare(S);
    if (S.shadow && (!S.cut || !S.shadowDone)) { shadowPass(S); S.shadowDone = true; }
    LX.capture(S, state); if (S.mirror) mirrorPass(S); if (S.below) belowPass(S);
    const near = S.front && S.front.k.blur > 0 ? S.front.list.filter(o => o.visible) : []; for (const o of near) o.visible = false;
    if (S.skyCut) S.skyCut.value = S.godrays ? 1 : 0;   // the painted sky then says in alpha how open it is: its clouds stop the light for kit.godrays
    gfx.draw(S.world, S.camera, S.frame, { color: S.pal.bg }); if (S.skyCut) S.skyCut.value = 0;
    if (near.length) { for (const o of near) { o.visible = true; o.traverse(q => q.layers.enable(1)); } const on = S.shared.shareOn.value; S.shared.shareOn.value = 0; S.camera.layers.set(1); gfx.draw(S.world, S.camera, S.front.t, { color: 0, alpha: 0 }); S.camera.layers.set(0); S.shared.shareOn.value = on; }
    if (S.thrift) S.thrift.live = false; S.sight = { texture: S.frame.depthTexture, ray: false }; gauge(S, S.frame.depthTexture, false);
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
    if (S.godrays && !S.cut) img = godraysPass(S, img);
    const ap = (S.aperture ?? 0) * (S.dof?.aperture ?? 0), soft = S.dof && ap > .001 && !S.cut;
    if (near.length && !soft) img = frontPass(S, img);
    if (S.glare && !(near.length && soft)) img = glarePass(S, img);
    if (soft) {
      const D = S.dof.pass.u; D.tA.value = img.texture; D.tD.value = S.frame.depthTexture; D.uNear.value = S.camera.near; D.uFar.value = S.camera.far;
      const f = S.focus ?? 10, r = S.focusRange; D.uFocus.value.set(Math.min(f * .96, r ? r[0] : f), Math.max(f * 1.04, r ? r[1] : f)); D.uAp.value = ap; S.dof.pass.render(S.dof.t); img = S.dof.t;
      if (near.length) { img = frontPass(S, img); if (S.glare) img = glarePass(S, img); }   // kit.dof does not know the depth of the front layer: it comes on top of its result, and the glare lies over both
    }
    present(S, img, target, { ...S.pal.post, ...post, time: state.t });
  }
  // For the review only: a small map of how far away everything in the frame is (log2 of the distance), read back once per end frame.
  let far = null;
  function gauge(S, texture, world) {
    if (!globalThis.__cinemaGauge) return; const w = 160, h = 90;
    far ||= { t: gfx.target({ w, h, type: THREE.UnsignedByteType }), b: new Uint8Array(w * h * 4), p: gfx.pass(`uniform sampler2D tA; uniform vec3 uN;
      float q(ivec2 c){ vec4 s=texelFetch(tA,clamp(c,ivec2(0),textureSize(tA,0)-1),0); return 1./max(uN.z>.5?abs(s.a):uN.x*uN.y/(uN.y-s.r*(uN.y-uN.x)),1e-3); }
      // one over the distance runs straight over a plane, so a point between two texels can be read exactly; at an edge the texel itself counts
      void main(){ vec2 u=vUv*vec2(textureSize(tA,0)); ivec2 c=ivec2(u); vec2 d=u-vec2(c)-.5; float a=q(c), l=q(c-ivec2(1,0)), r=q(c+ivec2(1,0)), b=q(c-ivec2(0,1)), t=q(c+ivec2(0,1));
        if(abs(l-2.*a+r)<a*.004) a+=d.x*(r-l)*.5; if(abs(b-2.*q(c)+t)<q(c)*.004) a+=d.y*(t-b)*.5; float v=clamp((10.-log2(max(a,1e-6)))/27.,0.,1.)*255.; o=vec4(floor(v)/255.,fract(v),0.,1.); }`, { tA: null, uN: V() }) };
    far.p.u.tA.value = texture; far.p.u.uN.value.set(S.camera.near, S.camera.far, world ? 1 : 0); far.p.render(far.t); gfx.r.readRenderTargetPixels(far.t, 0, 0, w, h, far.b);
    S.camera.updateMatrixWorld(); globalThis.__cinemaView = { tan: Math.tan(S.camera.fov * Math.PI / 360), aspect: S.camera.aspect || 16 / 9, m: S.camera.matrixWorld.elements.map(v => +v.toFixed(5)), ray: !!world, water: S.shared.waterOn.value > .5 ? S.shared.waterLvl.value : null };
    globalThis.__cinemaDepth = Array.from({ length: w * h }, (_, i) => +((far.b[i * 4] + far.b[i * 4 + 1] / 255) / 255 * 27 - 10).toFixed(3));
  }
  // Two worlds in one picture, left of a line the one, right of it the other: before and after, with and without. Both stages stand for the same place, seen by the same camera
  // (copy its pose: B.camera.copy(A.camera)), and each one is drawn only where it can be seen. at: 0-1 from the left; line: its width in pixels of 1920, 0 for none; tint: its colour.
  // Captions and labels of both stages lie on top, uncut. Call it instead of finish(): kit.split(S, before, after, target, state, { at }).
  let pair = null;
  function split(A, B, target, state, { at = .5, line = 3, tint = '#ffffff', post = {}, postB = post } = {}) {
    if (!A?.frame || !B?.frame || A === B) throw new Error('kit.split(A, B, target, state, { at }): A and B are two stages, each one made with kit.stage().');
    pair ||= { a: gfx.target({}), b: gfx.target({}), both: gfx.target({}), p: gfx.pass(`uniform sampler2D tA, tB; uniform vec4 uL; uniform vec3 uC; void main(){ float x=(vUv.x-uL.x)*uL.z; vec3 c=mix(texture(tA,vUv).rgb,texture(tB,vUv).rgb,smoothstep(-.5,.5,x)); if(uL.y>0.) c=mix(uC,c,smoothstep(uL.y*.5-.5,uL.y*.5+.5,abs(x))); o=vec4(c,1.); }`, { tA: null, tB: null, uL: new THREE.Vector4(), uC: new THREE.Color() }) };
    const x = clamp(at), seen = [x > .0005, x < .9995], show = (S, t, from, to, grade) => { const f = S.frame, w = f.width, i = Math.max(0, Math.floor(from * w) - 8), n = Math.min(w, Math.ceil(to * w) + 8) - i;
      f.scissorTest = true; f.scissor.set(i, 0, n, f.height); S.bare = true; try { finish(S, t, state, grade); } finally { f.scissorTest = false; S.bare = false; } const out = { hero: globalThis.__cinemaHero, depth: globalThis.__cinemaDepth, view: globalThis.__cinemaView }; return out; };
    const a = seen[0] ? show(A, seen[1] ? pair.a : pair.both, 0, x, post) : null, b = seen[1] ? show(B, seen[0] ? pair.b : pair.both, x, 1, postB) : null;
    if (a && b) { const w = pair.both.width; pair.p.u.tA.value = pair.a.texture; pair.p.u.tB.value = pair.b.texture; pair.p.u.uL.value.set(x, line * w / 1920, w, 0); pair.p.u.uC.value.set(tint); pair.p.render(pair.both);
      const own = h => h && !h.none; globalThis.__cinemaHero = own(b.hero) ? b.hero : own(a.hero) ? a.hero : b.hero; if (a.depth && b.depth) globalThis.__cinemaDepth = b.depth.map((v, i) => (i % 160 + .5) / 160 < x ? a.depth[i] : v); }
    let img = pair.both; for (const S of [A, B]) { const shade = shadeOf(S); if (shade) { S.veilT ||= gfx.target({}); veil(S, img, S.veilT, shade); img = S.veilT; } } gfx.copy(img, target); A.overlay.render(target); B.overlay.render(target);
  }
  // The last step of every frame: the grade, the shade behind the caption (as far as the picture needs it), then type and labels.
  // A scene that computes its picture itself ends with S.present(img, target, { exposure, contrast, …, time: state.t }).
  function present(S, img, target, grade) {
    if (S.bare) { gfx.post(img, target, grade); return; }   // half of a split picture: words and shade come after both halves are joined
    const shade = shadeOf(S); if (!shade) { gfx.post(img, target, grade); S.overlay.render(target); return; }
    S.scrimT ||= gfx.target({}); gfx.post(img, S.scrimT, grade); veil(S, S.scrimT, target, shade); S.overlay.render(target);
  }
  function shadeOf(S) { const shade = S.shade || (S.captionBox && { box: S.captionBox, vis: S.captionVis, ink: S.captionInk }); return shade && shade.vis > 0 && (S.scrim ?? 1) > 0 ? shade : null; }
  // the shade behind a caption, on a picture that is already graded
  function veil(S, from, target, shade) {
      if (!S.scrimPass) { S.scrimLow = gfx.target({ scale: .25, mips: true });
        S.scrimPre = gfx.pass(`uniform sampler2D tA; void main(){ vec3 c=texture(tA,vUv).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); o=vec4(l,l*l,0.,1.); }`, { tA: null });
        S.scrimPass = gfx.pass(`uniform sampler2D tA, tL; uniform vec4 uBox; uniform float uK, uInk;
        void main(){ vec3 c=texture(tA,vUv).rgb; vec2 px=vec2(vUv.x*1920.,(1.-vUv.y)*1080.); vec2 d=max(max(uBox.xy-px,px-uBox.zw),0.); d*=vec2(.8,1.25); float m=exp(-pow(dot(d,d)/(uInk>.5?200000.:50000.),.8));   // wide and soft like a graduated filter: no visible block
          if(m<.003){ o=vec4(c,1.); return; }
          // brightness and spread of the whole block from the blurred copy, one value for all pixels: like a graduated filter in front of the lens. A value per place drew dark or milky clouds that followed the objects
          vec2 L=vec2(0.); float hi=0., lo=1., sd=0.; for(int y=0;y<2;y++)for(int x=0;x<4;x++){ vec2 q=mix(uBox.xy,uBox.zw,vec2((float(x)+.5)/4.,(float(y)+.5)/2.)); vec2 g=textureLod(tL,vec2(q.x/1920.,1.-q.y/1080.),5.).rg; float d=sqrt(max(g.y-g.x*g.x,0.)); L+=g/8.; sd+=d/8.; hi=max(hi,g.x+d*.9); lo=min(lo,g.x-d*.7); }
          if(uInk>.5){ hi=mix(L.x+sd*.9,hi,.5); float k=smoothstep(.3,.6,hi)*(1.-.46/max(hi,.46)); k=max(k,smoothstep(.05,.17,sd)*.28); float by=1.-k*m*uK, l=clamp(L.x,.08,.92); c=mix(c*by,pow(c,vec3(1.+log(by)/log(l))),.65); }   // deeper, not greyer
          else { // dark type: the picture is lifted along a curve that keeps its colour, and only until the type stands at about 4.5 : 1. Mixing in white, as before, laid a milky veil over a third of the frame
            lo=clamp(mix(L.x-sd*.7,lo,.75),.06,.94); float g=lo<.56?max(log(.56)/log(lo),.42):1.; vec3 up=pow(max(c,vec3(0.)),vec3(mix(1.,g,m*uK))); float lu=dot(up,vec3(.2126,.7152,.0722)); c=mix(vec3(lu),up,1.+.25*(1.-g)*m*uK); }
          o=vec4(c,1.); }`, { tA: null, tL: null, uBox: new THREE.Vector4(), uK: 1, uInk: 1 }); }
      S.scrimPre.u.tA.value = from.texture; S.scrimPre.render(S.scrimLow);
      const P = S.scrimPass.u; P.tA.value = from.texture; P.tL.value = S.scrimLow.texture; P.uBox.value.set(...shade.box); P.uK.value = S.scrim * shade.vis; P.uInk.value = shade.ink > .5 ? 1 : 0;
      S.scrimPass.render(target);
  }

  const FONTS = { display: [300, 'Unb'], displayBold: [800, 'Unb'], text: [400, 'Geist'], textMed: [500, 'Geist'], textBold: [650, 'Geist'],
    mono: [400, 'GeistMono'], monoMed: [500, 'GeistMono'], anton: [400, 'Anton'], serif: [400, 'Newsreader'], serifIt: ['italic 400', 'Newsreader'], pixel: [400, 'Pixel'] };
  // Your own surface shader with the scene's light: the fragment gets `in vec3 wp, wn; in vec2 suv;`, writes `out vec4 o`,
  // and can call shade(base, normal, wp, glow), fogged(colour, wp), noise(), fbm() and the shared uniforms.
  // your own surface; wp, wn, suv and o are declared for you when the fragment uses them without declaring them
  const shader = (S, fragment, uniforms = {}, extra = {}) => { const body = fragment.replace(/\/\*[\s\S]*?\*\//g, ' '), has = (dir, n) => new RegExp('\\b' + dir + '\\s+vec\\d\\s+[^;]*\\b' + n + '\\b').test(body), uses = n => new RegExp('\\b' + n + '\\b').test(body);
    // the same small helpers as in kit.world and kit.flat, unless the fragment brings its own
    const own = (type, n, arg) => new RegExp('\\b' + type + '\\s+' + n + '\\s*\\(\\s*' + arg).test(body) || new RegExp('#define\\s+' + n + '\\b').test(body), help = (uses('sat') && !own('\\w+', 'sat', '') ? '#define sat(x) clamp(x,0.,1.)\n' : '') +
      (uses('h1') && !own('float', 'h1', '') ? 'float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }\n' : '') + (uses('noise') && !own('float', 'noise', 'vec3') ? 'float noise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec4 a=vec4(i.x,i.x+1.,i.x,i.x+1.),b=vec4(i.y,i.y,i.y+1.,i.y+1.); vec4 r[2]; for(int k=0;k<2;k++){ vec4 u=fract(a*.1031),v=fract(b*.1030),w=vec4(fract((i.z+float(k))*.0973)); vec4 d=u*(v.xyzw+33.33)+v*(w+33.33)+w*(u+33.33); u+=d; v+=d; w+=d; r[k]=fract((u+v)*w); } vec4 m=mix(r[0],r[1],f.z); vec2 n=mix(m.xz,m.yw,f.x); return mix(n.x,n.y,f.y); }\n' : '');
    return raw(S, help + [['wp', 'vec3'], ['wn', 'vec3'], ['suv', 'vec2']].filter(([n]) => uses(n) && !has('in', n)).map(([n, t]) => 'in ' + t + ' ' + n + '; ').join('') + (has('out', 'o') ? '' : 'out vec4 o; ') + fragment, Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, v && typeof v === 'object' && 'value' in v ? v : { value: v }])), extra); };
  // A cut through something flat in the picture: a window, a poster, a page, a phone. portal: kit.portal(S, mesh) in the object the scene returns; then
  // "portal-out" on the next scene lets it grow out of the mesh, "portal-in" on this one lets the last picture shrink onto it.
  const portal = (S, mesh, { width, height } = {}) => { mesh.geometry.computeBoundingBox(); const b = mesh.geometry.boundingBox, w = width || b.max.x - b.min.x, h = height || b.max.y - b.min.y, quad = () => { if (!S.ready && S.rig) S.rig.pose({ p: [], t: 0, enter: 1 }); return ctx.cinema.projectQuad(mesh, S.camera, w, h); };
    return { in: state => { const p = state.enter ?? 1; return { c: ctx.cinema.portalQuad(quad(), smooth(p / .8)), a: 1 - smooth((p - .62) / .38), shade: .98 }; }, out: state => { const p = state.exit ?? 0; return { c: ctx.cinema.portalQuad(quad(), 1 - smooth((p - .14) / .86)), a: smooth(p / .24), shade: 1 }; } }; };
  // A cut that keeps a thing: "transition": "carry" on the next scene, and both scenes return carry: kit.carry(S, thing). The thing stands still while the next world grows
  // around it, from the ground at its foot to the horizon, the sky last. thing: a model or a mesh, or { at: [x, y, z] (middle of its foot), size: [width, height, depth], rotY }
  // in a computed world. Let it stand at the same place and in the same size in the last frame of one scene and the first of the next; small differences the cut evens out.
  // foot: metres of its lower edge that are sunk into the ground.
  function carry(S, thing, { foot = 0 } = {}) { const box = new THREE.Matrix4(), one = new THREE.Box3(), all = new THREE.Box3(), up = new THREE.Matrix4(), c = V(), h = V(), m = new THREE.Matrix4();
    if (!thing?.isObject3D && !(thing?.at && thing?.size)) throw new Error('kit.carry(S, thing): thing is one model or mesh of this scene (kit.model returns it), or { at: [x, y, z], size: [width, height, depth] } in a computed world. Many copies (kit.models) cannot be carried.');
    return { S, now() { if (thing.isObject3D) { thing.updateWorldMatrix(true, true); up.copy(thing.matrixWorld).invert(); all.makeEmpty(); thing.traverse(o => { if (!o.isMesh || !o.visible || o.userData.noCast) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); all.union(one.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(up, o.matrixWorld))); });
        if (all.isEmpty()) return null; all.getCenter(c); all.getSize(h).multiplyScalar(.5); const tall = c.set(0, 1, 0).transformDirection(thing.matrixWorld).y > .8; all.getCenter(c);
        const k = Math.hypot(...thing.matrixWorld.elements.slice(4, 7)); if (foot && tall) { h.y -= foot / k / 2; c.y += foot / k / 2; }
        box.copy(thing.matrixWorld).multiply(m.makeTranslation(c.x, c.y, c.z)).multiply(up.makeScale(Math.max(h.x, 1e-4), Math.max(h.y, 1e-4), Math.max(h.z, 1e-4)));
        one.setFromObject(thing); one.getCenter(c); return { box, foot: [c.x, one.min.y + foot, c.z], height: Math.max(one.max.y - one.min.y - foot, 1e-3) }; }
      const [x, y, z] = thing.at, [w, t, d] = thing.size; box.makeTranslation(x, y + t / 2, z).multiply(m.makeRotationY(thing.rotY || 0)).multiply(up.makeScale(w / 2, t / 2, d / 2)); return { box, foot: [x, y, z], height: t }; } }; }
  // 1 while a scene holds the screen; while it dissolves into the next one (a fade) its words go first, so that two headlines never lie on each other
  const leaving = state => { const cut = ctx.deck?.trans; return cut && (cut.name === 'fade' || cut.name === 'carry') && ctx.deck.R?.[cut.from]?.s === state ? 1 - smooth(clamp(cut.p / .35)) : 1; };
  const WX = __cinemaWorld(ctx, LIB);   // world.mjs: scenes computed per pixel
  // A cut that moves things across the frame has the stage to itself: the first headline of the new scene waits until it is through. Seconds to wait.
  const arriving = state => { const cut = ctx.deck?.trans; if (cut && cut.name !== 'fade' && !cut.reverse && cut.p < .85 && ctx.deck.R?.[cut.to]?.s === state) state.held = state.t; else if (state.t < (state.held || 0)) state.held = 0; return state.held || 0; };
  const FX = __cinemaFlat(ctx, { THREE, gfx, view, clamp, smooth, FONTS, balanced, leaving: state => leaving(state), arriving: state => arriving(state) });   // flat.mjs: printed sheets, one inside the next
  const TX = __cinemaType(ctx, { THREE, clamp, smooth, color });   // type.mjs: words as the picture
  const MX = __cinemaMarks(ctx, { THREE, view, clamp, smooth, color, V, raw, balanced });   // marks.mjs: flat layers that move with a 3D world
  const BX = __cinemaBodies(ctx, { THREE, models, clamp });   // bodies.mjs: things that fall, computed once
  // One drawing, two scenes: draw(d, t) paints with the calls of kit.flat on a sheet of 1920 x 1080. kit.print(S, { size: [1.92, 1.08] }, kit.drawing(draw))
  // hangs it as paper in a 3D world, F.poster(draw) lets the same drawing run as a flat scene. t: the moment that is printed (default: finished).
  const drawing = (draw, { palette, t = 99 } = {}) => { const F = FX.flat({ pal: {} }, { palette }); return (g, w, h) => { g.save(); g.scale(w / 1920, h / 1080); draw(F.pen(g, t), t); g.restore(); }; };
  // Every part knows what it is: xray.mjs and script.mjs compare read these names. A scene gives the names of its script: kit.name('boat', mesh, …) returns the first one.
  const name = (what, ...parts) => { if (typeof what !== 'string' || !what.trim() || !parts.length) throw new Error("kit.name('boat', mesh, …): the name of the thing in the script first, then its parts."); for (const p of parts) { const o = p?.isObject3D ? p : p?.mesh; if (!o?.isObject3D) throw new Error('kit.name(' + JSON.stringify(what) + ', …): that is no part of the scene.'); o.userData.thing = what; } return parts[0]; };
  const known = (kind, f) => (S, ...a) => { const n = S.world?.children.length ?? 0, r = f(S, ...a); for (const c of S.world?.children.slice(n) || []) c.userData.kind ??= typeof kind === 'function' ? kind(...a) : kind; return r; };
  sky = known('sky', sky); ocean = known('sea', ocean); terrain = known('ground', terrain); clouds = known('clouds', clouds); room = known('room', room); scatter = known((l, o) => o?.model || o?.shape || 'pine', scatter); dust = known('dust', dust); flakes = known('flakes', flakes); splash = known('splash', splash); line = known('line', line); print = known('print', print);
  const KIT = { name, foreground, splash, drawing, world: WX.world, waves: WX.waves, ease: WX.ease, canvas: canvasMap, THREE, clamp, smooth, lerp, EASE, roundedBox, glare, lathe, extrude, PALETTES, SHAPES, stage, material, shader, room, horizon, sky, clouds, ocean, terrain, outside, scatter, grass: known('grass', grass), crown: known('crown', crown), rays, godrays, card, portal, carry, field, grid, dust, flakes, line, screen, shots, track, table, shadows, dof, ao, beams, lamps, mirror, hero, panes, ...FX /* flat, POSTER */, ...TX /* type */, ...MX /* measure, note, frame, fly, pages */, ...BX /* tumble */, model: known(n => n, model), models, waterline, surface: known('surface', surface), ground: known('ground', ground), layers, print, prints, tape, captions, label, cues, tick, finish, split, merge, lumpy, shade };
  let alive = null; Object.defineProperty(KIT, 'living', { get: () => alive ||= __cinemaLiving(ctx, KIT) });   // living.mjs: what fills a place outdoors and moves in it
  return KIT;
}
