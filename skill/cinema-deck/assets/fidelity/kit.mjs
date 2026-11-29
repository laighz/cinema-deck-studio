// Scene kit for new scenes in the reference renderer, available as ctx.kit.
// It carries the reference look (palette, key/fill/rim light, height fog, atmosphere, dust,
// slow camera, caption grammar, post settings), so a new scene starts from good defaults
// instead of flat boxes on black. Serialized into the deck with toString(): no imports.
export function cinemaKit(ctx) {
  const { THREE, gfx, view } = ctx;
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const color = h => new THREE.Color(h);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  // Value structure: dark or bright ground, one warm key, one cool fill, one accent. Text colours included.
  const PALETTES = {
    night: { sky: ['#02050b', '#0a1424', '#1d3049'], sun: '#ffd7a1', key: '#ffcf8a', fill: '#4f6f96', ground: '#0a0f15', fog: '#14243a', bg: 0x04070c,
      ink: '#eef2f4', muted: '#a9b6be', accent: '#e8b06a', post: { exposure: 1.05, bloom: .6, threshold: .85, radius: 1.1, vignette: .42, grain: .028, halation: .12 } },
    dusk: { sky: ['#0d1430', '#463b63', '#f08f5f'], sun: '#ffd29a', key: '#ffb27a', fill: '#6c76b4', ground: '#141119', fog: '#c77a68', bg: 0x0d1430,
      ink: '#fff6ec', muted: '#e9d6c7', accent: '#ffcf8a', post: { exposure: 1, bloom: .7, threshold: .8, radius: 1.2, vignette: .36, grain: .03, halation: .3 } },
    dawn: { sky: ['#2c4b7c', '#9fb3cf', '#f6d2a8'], sun: '#fff1d6', key: '#ffe3b8', fill: '#9db7d6', ground: '#6f746f', fog: '#e7d9c6', bg: 0x9fb3cf,
      ink: '#10182a', muted: '#3a4456', accent: '#d4331a', post: { exposure: 1, bloom: .35, threshold: 1, radius: 1, vignette: .2, grain: .02, halation: .1 } },
    sunset: { sky: ['#101a36', '#5b4a6e', '#ffa25e'], sun: '#fff0cc', key: '#ffbf80', fill: '#5a6a9a', ground: '#1a1420', fog: '#d9886a', bg: 0x101a36,
      ink: '#fff7ee', muted: '#f1dccb', accent: '#ffc778', water: ['#06121f', '#2a6470'], post: { exposure: .95, bloom: .45, threshold: 1.1, radius: 1.15, vignette: .38, grain: .03, halation: .2, contrast: 1.06, saturation: 1.08 } },
    gold: { sky: ['#2a5896', '#86acd8', '#f7dcb4'], sun: '#fff3d8', key: '#ffe2b4', fill: '#86a6d2', ground: '#4f5b3f', fog: '#b9c6d4', bg: 0x86acd8,
      ink: '#ffffff', muted: '#f4f1ea', accent: '#ffb347', water: ['#0d2a3d', '#3f8a92'], post: { exposure: .92, bloom: .45, threshold: 1.05, radius: 1.1, vignette: .34, grain: .025, halation: .15, contrast: 1.08, saturation: 1.12 } },
    studio: { sky: ['#e9e4da', '#e9e4da', '#e9e4da'], sun: '#fff8ee', key: '#fff4e6', fill: '#c9d3dc', ground: '#ddd7cb', fog: '#e9e4da', bg: 0xe9e4da,
      ink: '#15181d', muted: '#5d6670', accent: '#d4331a', post: { exposure: 1, bloom: .15, threshold: 1.1, radius: .9, vignette: .18, grain: .02, halation: 0 } },
  };

  const VERT = `precision highp float; in vec3 position, normal; in vec2 uv;
    uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 wp, wn; out vec2 suv;
    void main(){ vec4 w=modelMatrix*vec4(position,1.); wp=w.xyz; wn=normalize(mat3(modelMatrix)*normal); suv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const VERT_INST = `precision highp float; in vec3 position, normal; in mat4 instanceMatrix; in vec3 aTint; in float aGlow;
    uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 wp, wn; out vec3 tint; out float glowAmt;
    void main(){ mat4 m=modelMatrix*instanceMatrix; vec4 w=m*vec4(position,1.); wp=w.xyz; wn=normalize(mat3(m)*normal); tint=aTint; glowAmt=aGlow; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const LIGHT = `uniform vec3 keyC, fillC, fogC, camPos, sunDir, keyDir, accent, sunC, sky0, sky1, sky2, groundC; uniform float fogDensity, seconds, light;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(91.13,67.73)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=.5; } return s; }
    vec3 fogged(vec3 c, vec3 p){ float f=1.-exp(-fogDensity*length(camPos-p)); return mix(c,fogC,f); }
    vec3 skyBase(vec3 d){ float h=d.y; vec3 c=mix(sky2,sky1,smoothstep(0.,.22,h)); c=mix(c,sky0,smoothstep(.2,.75,h));
      float s=max(dot(d,sunDir),0.); c+=sunC*(pow(s,60.)*.35+pow(s,8.)*.1+pow(s,2.5)*.07*exp(-abs(h)*5.));
      if(h<0.) c=mix(c,fogC*.9,smoothstep(0.,-.12,h)); return c; }
    vec3 shade(vec3 base, vec3 n, vec3 p, float glow){ vec3 v=normalize(camPos-p); float d=max(dot(n,keyDir),0.);
      vec3 L=keyC*d*.95+fillC*(.5+.5*n.y)*.32+keyC*.12*(.5+.5*n.y)+.025; float l=dot(L,vec3(.3,.59,.11));
      vec3 c=base*mix(vec3(l),L,.5)*1.12;   // light keeps most of the object's own hue, so tints stay readable at dusk
      float rim=pow(1.-max(dot(n,v),0.),3.); c+=keyC*rim*(.08+.3*max(dot(-v,keyDir),0.));
      c*=1.-.32*exp(-max(p.y,0.)*2.6); c+=mix(accent,base*1.5,.6)*glow*(.45+.55*light)*(.92+.08*sin(seconds*2.));   // glow in the object's own colour, warmed by the accent
      return fogged(c,p); }`;

  function stage({ palette = 'night', fov = 40, near = .1, far = 600, fog = .02, sun = [-35, 28], key = sun } = {}) {
    const pal = PALETTES[palette] || PALETTES.night;
    const S = { pal, palette, world: new THREE.Scene(), camera: new THREE.PerspectiveCamera(fov, 16 / 9, near, far), frame: gfx.target({ depth: true }),
      overlay: ctx.overlay(), ready: false, baseFov: fov };
    const dir = ([a, e]) => { const az = THREE.MathUtils.degToRad(a), el = THREE.MathUtils.degToRad(e); return V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize(); };
    S.shared = { seconds: { value: 0 }, light: { value: 0 }, camPos: { value: V() }, keyC: { value: color(pal.key) }, fillC: { value: color(pal.fill) },
      fogC: { value: color(pal.fog) }, fogDensity: { value: fog }, accent: { value: color(pal.accent) },
      sunDir: { value: dir(sun) }, keyDir: { value: dir(key) },   // sun = the disc in the sky; key = the light on objects (defaults to the sun)
      sunC: { value: color(pal.sun) }, sky0: { value: color(pal.sky[0]) }, sky1: { value: color(pal.sky[1]) }, sky2: { value: color(pal.sky[2]) },
      groundC: { value: color(pal.ground) } };
    return S;
  }
  const raw = (S, fragment, uniforms = {}, extra = {}, vertex = VERT) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vertex,
    fragmentShader: 'precision highp float;\n' + LIGHT + '\n' + fragment, uniforms: { ...S.shared, ...uniforms }, ...extra });
  const add = (S, geometry, material, at) => { const m = new THREE.Mesh(geometry, material); if (at) m.position.set(...at); S.world.add(m); return m; };

  // A lit solid. glow lights it in the accent colour as `light` rises.
  function material(S, { tint = '#8a949a', glow = 0 } = {}) {
    return raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 base; uniform float glow;
      void main(){ vec3 n=normalize(wn); float g=.94+.06*noise(wp.xz*9.+wp.y*7.); o=vec4(shade(base*g,n,wp,glow),1.); }`,
    { base: { value: color(tint) }, glow: { value: glow } });
  }

  // Interior: floor and back wall with seams, grain, a warm key pool and a cool fill.
  function room(S, { pool = [-.6, 1], wall = -6 } = {}) {
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec2 pool;
      void main(){ float isWall=step(.01,wp.y); vec2 t=mix(wp.xz,wp.xy,isWall); vec2 g=abs(fract(t*.8)-.5);
        float seam=smoothstep(.476,.498,max(g.x,g.y)); float grain=hash(floor(t*240.))*.02+hash(floor(t*61.))*.012;
        vec3 k=wp-vec3(pool.x,0.,pool.y); float key=exp(-dot(k*vec3(.3,.36,.3),k*vec3(.3,.36,.3)));
        float fill=exp(-length((wp-vec3(4.,2.4,-4.))*vec3(.4,.5,.6))); float fall=exp(-length(wp-camPos)*.035);
        vec3 c=groundC*.35+accent*key*(.14+.2*light)+fillC*.16*fill; c*=fall*(1.-seam*.6); c+=grain*fillC*.5; o=vec4(c,1.); }`,
    { pool: { value: new THREE.Vector2(...pool) } });
    const floor = add(S, new THREE.PlaneGeometry(80, 60), m); floor.rotation.x = -Math.PI / 2;
    add(S, new THREE.PlaneGeometry(80, 24), m, [0, 12, wall]);
    return { floor };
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
  function sky(S, { cirrus = .35 } = {}) {
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float cirrus;
      void main(){ vec3 d=normalize(wp-camPos); vec3 c=skyBase(d); float s=max(dot(d,sunDir),0.);
        c+=sunC*(smoothstep(.99955,.9999,s)*10.+pow(s,900.)*2.5);
        if(d.y>0.){ vec2 q=d.xz/(d.y+.12); float w=fbm(vec2(q.x*1.1,q.y*4.2)+seconds*.004+3.); float k=smoothstep(.56,.86,w)*cirrus*smoothstep(0.,.2,d.y);
          c=mix(c,mix(sky1*.9,sunC*1.2,.35+.65*pow(s,3.)),k*.55); }
        c+=(hash(gl_FragCoord.xy+fract(seconds))-.5)*.004; o=vec4(c,1.); }`,
    { cirrus: { value: cirrus } }, { side: THREE.BackSide, depthWrite: false });
    const dome = add(S, new THREE.SphereGeometry(S.camera.far * .9, 64, 32), m); dome.renderOrder = -10; dome.frustumCulled = false;
    S.follow = [...(S.follow || []), { mesh: dome, y: true }];
    return { dome };
  }

  // A cloud layer at one height. From below it is a ceiling, from above a sea of clouds; objects pierce it.
  function clouds(S, { height = 40, coverage = .5, scale = .012, thickness = 8, wind = [1, .35], fade = .55 } = {}) {
    const u = { cH: { value: height }, cover: { value: coverage }, cScale: { value: scale }, cThick: { value: thickness },
      wind: { value: new THREE.Vector2(...wind) }, cFade: { value: S.camera.far * fade } };
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float cH, cover, cScale, cThick, cFade; uniform vec2 wind;
      float cd(vec2 x){ vec2 q=x*cScale+wind*seconds*.006; float w=fbm(q*.45+3.1); float n=fbm(q+vec2(w*1.8,w*1.2));
        return smoothstep(1.-cover,1.-cover+.3,n); }
      void main(){ vec3 v=wp-camPos; float dist=length(v); vec3 d=v/dist; float above=step(cH,camPos.y);
        vec2 par=d.xz/max(abs(d.y),.05)*cThick*.5; par*=min(1.,40./length(par)+.0001);
        float a1=cd(wp.xz), a2=cd(wp.xz+par*.6), a3=cd(wp.xz+par*1.25); float dens=clamp(a1*.55+a2*.35+a3*.3,0.,1.);
        if(dens<.003&&camPos.y<cH) discard;
        float occ=cd(wp.xz+sunDir.xz/max(sunDir.y,.12)*cThick*.7);
        float puff=fbm(wp.xz*cScale*7.+wind*seconds*.01)*.6+fbm(wp.xz*cScale*19.)*.4;
        float s=max(dot(d,sunDir),0.); vec3 lightC=sunC*(1.+.7*pow(s,6.)); vec3 shadowC=mix(sky1,sky0,.35)*.7+fogC*.12;
        float lit=clamp(.12+.7*pow(dens,.6)+.75*(puff-.5)-occ*.5+(a1-a3)*.6,0.,1.);
        vec3 top=mix(shadowC,lightC,lit), under=mix(shadowC*.75,mix(fogC,sunC,.4)*.9,clamp(.2+.6*(1.-dens)+pow(s,4.)*.5-occ*.2,0.,1.));
        vec3 c=mix(under,top,above);
        c+=sunC*(pow(s,9.)*(1.-dens)*1.6*(1.-above)+pow(s,5.)*.35*above*lit);
        float f=exp(-pow(dist/cFade,2.)*2.2); c=mix(skyBase(d),c,f);
        float alpha=mix(smoothstep(0.,.55,dens),mix(.97,1.,pow(dens,.5)),above)*clamp(f*1.6,0.,1.);   // from above, the gaps are haze, not a window to the ground
        o=vec4(c,alpha); }`, u, { side: THREE.DoubleSide, transparent: true, depthWrite: false });
    const size = S.camera.far * 2.2, mesh = add(S, new THREE.PlaneGeometry(size, size, 1, 1), m, [0, height, 0]);
    mesh.rotation.x = -Math.PI / 2; mesh.frustumCulled = false; mesh.renderOrder = 5;
    S.follow = [...(S.follow || []), { mesh }];
    return { mesh, uniforms: u, height };
  }

  // Open water with sharp crests, sky reflection, a sun glitter path and light through the waves. level can rise.
  function ocean(S, { level = 0, amp = 1, size, segments = 320, deep, shallow, speed = 1 } = {}) {
    const W = S.pal.water || ['#06121f', '#2a6470'];
    const WAVES = `uniform float amp, wspeed;
      float waveH(vec2 p, out vec2 g){ float h=0.; g=vec2(0); float a=.32*amp, w=.16, ang=.7;
        for(int i=0;i<10;i++){ vec2 dir=vec2(cos(ang),sin(ang)); float ph=dot(dir,p)*w+seconds*sqrt(9.8*w)*wspeed; float e=exp(sin(ph)-1.);
          h+=a*e; g+=a*e*cos(ph)*w*dir; a*=.7; w*=1.36; ang+=2.4; } return h; }`;
    const u = { amp: { value: amp }, wspeed: { value: speed }, deepC: { value: color(deep || W[0]) }, shallowC: { value: color(shallow || W[1]) } };
    const vertex = `precision highp float; in vec3 position, normal; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float seconds;
      ${WAVES} out vec3 wp, wn; out vec2 suv;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 g; w.y+=waveH(w.xz,g); wp=w.xyz; wn=vec3(0,1,0); suv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;
    const m = raw(S, `${WAVES} in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 deepC, shallowC;
      void main(){ vec2 g; float h=waveH(wp.xz,g); vec3 n=normalize(vec3(-g.x,1.,-g.y)); float dist=length(camPos-wp); float det=exp(-dist*.015);
        vec2 q=wp.xz*1.1+vec2(seconds*.22,seconds*.09); float f0=fbm(q), fx=fbm(q+vec2(.07,0.)), fz=fbm(q+vec2(0.,.07));
        n=normalize(n+vec3(f0-fx,0.,f0-fz)*5.*det);
        vec3 v=normalize(camPos-wp), r=reflect(-v,n); r.y=abs(r.y); float fres=.02+.98*pow(1.-max(dot(n,v),0.),5.);
        float s=max(dot(r,sunDir),0.); vec3 spec=sunC*(pow(s,1200.)*70.+pow(s,160.)*2.4*(.4+.6*det)+pow(s,14.)*.12);
        float sss=pow(max(dot(-v,sunDir),0.),3.)*clamp(h/(amp+.001),0.,1.);
        vec3 body=deepC*(.55+.45*max(dot(n,keyDir),0.))+shallowC*(sss*.9+clamp(h/(amp*1.4+.001),0.,1.)*.22);
        vec3 c=mix(body,skyBase(r),fres)+spec;
        vec3 hz=normalize(vec3(-v.x,.001,-v.z)); c=mix(c,skyBase(hz),1.-exp(-dist*fogDensity*.9));
        o=vec4(c,1.); }`, u, {}, vertex);
    const span = size || S.camera.far * 2, mesh = add(S, new THREE.PlaneGeometry(span, span, segments, segments).rotateX(-Math.PI / 2), m, [0, level, 0]);
    mesh.frustumCulled = false; S.follow = [...(S.follow || []), { mesh, snap: span / segments }];
    return { mesh, uniforms: u, set level(y) { mesh.position.y = y; }, get level() { return mesh.position.y; } };
  }

  // Land: a valley floor of fields ringed by hills and mountains. heightAt(x, z) places things on it.
  // Fields can change colour (share, shareMix) and light up (rise, riseMix): field ranks are random, so share is a fraction of all fields.
  function terrain(S, { size = 1400, segments = 300, height = 90, valley = 120, seed = 1, fieldSize = 7, lake = null,
    grass = '#56693a', rock = '#6d6253', fieldA = '#6f8a3a', fieldB = '#c2a457', share = .5, shareTint, rise = .2, riseTint } = {}) {
    const hs = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
    const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, a = xf * xf * (3 - 2 * xf), b = yf * yf * (3 - 2 * yf);
      const p = hs(xi, yi), q = hs(xi + 1, yi), r = hs(xi, yi + 1), t = hs(xi + 1, yi + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b; };
    const fb = (x, y, o = 5) => { let v = 0, a = .5; for (let i = 0; i < o; i++) { v += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return v; };
    const rd = (x, y) => { let v = 0, a = .55; for (let i = 0; i < 6; i++) { const n = 1 - Math.abs(vn(x, y) * 2 - 1); v += a * n * n; x = x * 2.07 + 5; y = y * 2.07 + 3; a *= .5; } return v; };
    const heightAt = (x, z) => {
      const r = Math.hypot(x, z * 1.25) / valley, m = smooth((r - .75) / 1.1);
      let h = 1.6 + 1.4 * fb(x * .012, z * .012, 3) + m * (height * .25 * fb(x * .004, z * .004, 3) + height * rd(x * .0035, z * .0035) * m);
      if (lake) { const d = Math.hypot(x - lake[0], z - lake[1]) / (lake[2] * (.75 + .5 * fb(x * .03 + 7, z * .03, 3))); h -= 4.5 * Math.exp(-d * d * 1.6); }
      return h;
    };
    const geo = new THREE.PlaneGeometry(size, size, segments, segments).rotateX(-Math.PI / 2), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();
    const u = { grassC: { value: color(grass) }, rockC: { value: color(rock) }, fieldA: { value: color(fieldA) }, fieldB: { value: color(fieldB) },
      shareC: { value: color(shareTint || '#c46a2c') }, riseC: { value: color(riseTint || S.pal.accent) }, fieldSize: { value: fieldSize },
      share: { value: share }, shareMix: { value: 0 }, rise: { value: rise }, riseMix: { value: 0 }, valleyR: { value: valley } };
    const m = raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform vec3 grassC, rockC, fieldA, fieldB, shareC, riseC;
      uniform float fieldSize, share, shareMix, rise, riseMix, valleyR;
      void main(){ vec3 n=normalize(wn); float g=fbm(wp.xz*.06), slope=1.-n.y;
        vec3 base=mix(grassC*(.75+.5*g),rockC*(.7+.6*fbm(wp.xz*.21+4.)),smoothstep(.16,.38,slope+(g-.5)*.25));
        base=mix(base,vec3(.93,.94,.96),smoothstep(.62,.8,wp.y/${(height * 1.15).toFixed(1)}+fbm(wp.xz*.05)*.25)*(1.-smoothstep(.5,.75,slope)));
        float flatK=smoothstep(.1,.03,slope)*(1.-smoothstep(valleyR*.72,valleyR*1.02,length(wp.xz*vec2(1.,1.25))));
        vec2 P=mat2(.94,-.34,.34,.94)*wp.xz/(fieldSize*2.6); P+=(vec2(fbm(wp.xz*.012),fbm(wp.xz*.012+5.))-.5)*.7;
        vec2 pc=floor(P), pf=fract(P); float r1=hash(pc), ns=1.+floor(hash(pc+1.3)*3.), along=step(.5,r1);
        float cs=mix(pf.x,pf.y,along), ot=mix(pf.y,pf.x,along), st=floor(cs*ns), fc=fract(cs*ns);
        vec2 cell=pc*4.+vec2(st,along); float id=hash(cell), rank=hash(cell+3.17);
        vec3 crop=id<.34?fieldA:id<.58?fieldB:id<.8?mix(fieldA,grassC,.5)*1.15:vec3(.36,.25,.16);
        crop*=(.84+.3*hash(cell+7.))*(.9+.1*sin(ot*140.))*(.82+.36*fbm(wp.xz*.35+id*9.));
        float dist=length(camPos-wp); crop=mix(crop,mix(fieldA,fieldB,.45)*.95,smoothstep(300.,900.,dist));
        float edge=smoothstep(0.,.05,min(min(fc,1.-fc)/ns,min(ot,1.-ot)));
        float inShare=step(rank,share), inRise=step(rank,rise);
        crop=mix(crop,shareC*(.78+.34*hash(cell+5.)),inShare*shareMix);
        base=mix(base,mix(grassC*.38,crop,edge),flatK);
        vec3 c=shade(base,n,wp,0.)+riseC*inRise*riseMix*flatK*edge*(1.1+.25*sin(seconds*2.+id*6.));
        c=mix(c,skyBase(normalize(wp-camPos))*.92,(1.-exp(-dist*.0007))*.8);
        o=vec4(c,1.); }`, u);
    const mesh = add(S, geo, m);
    return { mesh, uniforms: u, heightAt, set(k, v) { u[k].value = v; } };
  }

  // Scatter instanced objects (trees, rocks, people) over a terrain: where(x, z, h) decides, return false to skip.
  function scatter(S, land, { count = 600, area = [-300, 300, -300, 300], shape = 'cone', size = [1.6, 4.5, 1.6], tint = '#2d3b22', where = () => true, seed = 3 } = {}) {
    const pts = []; let k = 0;
    while (pts.length < count && k < count * 30) { k++; const a = Math.sin(k * 12.9898 + seed) * 43758.5453, b = Math.sin(k * 78.233 + seed * 2.1) * 12345.6789;
      const x = lerp(area[0], area[1], a - Math.floor(a)), z = lerp(area[2], area[3], b - Math.floor(b)), h = land.heightAt(x, z);
      if (where(x, z, h)) pts.push([x, h - .2, z]); }
    const f = field(S, { layout: pts, shape, size, tint });
    f.apply(i => { const v = Math.sin(i * 7.31) * .5 + .5; return { s: .7 + .6 * v, h: .7 + .7 * v }; });
    return f;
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

  // Many objects with one material: one to many, accumulation, shares of a whole.
  // layout: [x,y,z] per item. apply((i) => ({ h, s, tint, glow })) every frame.
  function field(S, { layout, shape = 'box', size = [.4, 1, .4], tint = '#8a949a' }) {
    const geo = shape === 'sphere' ? new THREE.SphereGeometry(.5, 24, 16) : shape === 'cylinder' ? new THREE.CylinderGeometry(.5, .5, 1, 24)
      : shape === 'cone' ? new THREE.ConeGeometry(.5, 1, 24) : new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, .5, 0);
    const n = layout.length, tints = new Float32Array(n * 3), glows = new Float32Array(n);
    geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tints, 3)); geo.setAttribute('aGlow', new THREE.InstancedBufferAttribute(glows, 1));
    const m = raw(S, `in vec3 wp, wn; in vec3 tint; in float glowAmt; out vec4 o; void main(){ o=vec4(shade(tint,normalize(wn),wp,glowAmt),1.); }`, {}, {}, VERT_INST);
    const mesh = new THREE.InstancedMesh(geo, m, n); mesh.frustumCulled = false; S.world.add(mesh);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), Sc = V(), base = color(tint), cache = new Map();
    const col = h => { let v = cache.get(h); if (!v) cache.set(h, v = color(h)); return v; };
    const apply = fn => {
      for (let i = 0; i < n; i++) {
        const r = fn ? fn(i) || {} : {}, h = r.h ?? 1, s = r.s ?? 1;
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
    const u = { seconds: S.shared.seconds, px: { value: 900 }, tint: { value: color(tint) } };
    const p = new THREE.Points(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `precision highp float; in vec3 position; in float seed; uniform mat4 modelViewMatrix, projectionMatrix; uniform float seconds, px; out float k;
        void main(){ vec3 p=position+vec3(cos(seconds*.17+seed*40.)*.09,sin(seconds*.11+seed*31.)*.13,sin(seconds*.2+seed*9.)*.07);
          vec4 e=modelViewMatrix*vec4(p,1.); k=(.06+.14*seed)*smoothstep(80.,2.,-e.z); gl_PointSize=clamp(px*(.008+seed*.02)/max(1.,-e.z),.8,3.6); gl_Position=projectionMatrix*e; }`,
      fragmentShader: `precision highp float; in float k; uniform vec3 tint; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; o=vec4(tint,max(0.,1.-d)*k); }` }));
    S.world.add(p); S.dust = u; return p;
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

  // Camera: one shot per beat ({ pos, look, fov }); moves blend with beat progress, breathe, follow the mouse a little.
  function shots(S, keys) {
    const pos = V(), look = V(), a = V(), b = V();
    const rig = {
      pose(state) {
        const k = keys.map(s => ({ p: V(...s.pos), l: V(...s.look), f: s.fov ?? S.baseFov }));
        pos.copy(k[0].p); look.copy(k[0].l); let fov = k[0].f;
        for (let i = 1; i < k.length; i++) { const t = smooth(state.p?.[i] ?? 0); pos.lerp(k[i].p, t); look.lerp(k[i].l, t); fov = lerp(fov, k[i].f, t); }
        const aspect = gfx.W / gfx.H; S.camera.aspect = aspect; S.camera.fov = fov * (aspect < 1.58 ? 1.15 : 1);
        a.subVectors(pos, look); a.multiplyScalar(Math.max(1, Math.pow(1.6 / aspect, .8)) * (1 + .12 * (1 - smooth((state.enter ?? 1) * 1.35))));
        b.copy(look).add(a); b.x += Math.sin((state.t || 0) * .21) * .08 * a.length() * .1 + (ctx.mouse?.x ?? 0) * .02 * a.length();
        b.y += Math.sin((state.t || 0) * .17) * .03 * a.length() * .1 + (ctx.mouse?.y ?? 0) * .01 * a.length();
        S.camera.position.copy(b); S.camera.lookAt(look); S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld(); S.ready = true;
      },
    };
    S.rig = rig; return rig;
  }

  // Caption grammar of the reference: one statement top left in the display face, a source line under it.
  // A beat with `figure` leads with the number itself, very large, then its `unit`, then the caption smaller.
  function captions(S, beats, { x = 110, y = 104, size = 76, maxWidth = 1200, figureSize = 210 } = {}) {
    const rows = beats.map(({ caption, source, figure, unit }) => {
      const items = []; let top = y;
      const put = (text, opts, style) => { if (!text) return null; const t = ctx.text(text, { x, y: top, maxWidth, ...opts }); S.overlay.add(t); items.push([t, style]); top += (t.height ?? 0); return t; };
      if (figure) { put(String(figure), { font: 'display', color: S.pal.ink, size: figureSize, leading: .95 }, 'rise'); top += 4;
        put(unit, { font: 'display', color: S.pal.ink, size: Math.round(size * .62), leading: 1.1 }, 'rise'); top += 18;
        put(caption, { font: 'textMed', color: S.pal.muted, size: Math.round(size * .5), leading: 1.2, maxWidth: Math.min(maxWidth, 1000) }, 'fade'); }
      else put(caption, { font: 'display', color: S.pal.ink, size, leading: 1.12 }, 'rise');
      top += 22; put(source, { font: 'text', color: S.pal.muted, size: 28, x: x + 4, maxWidth: 1000 }, 'fade');
      items.box = [x - 24, y - 24, x + Math.max(0, ...items.map(([t]) => t.width ?? maxWidth)) + 24, top + 8];
      return items;
    });
    return { update(state) { S.captionBox = null; rows.forEach((items, i) => { const t = i === state.beat ? smooth(Math.min(1, (state.p[i] ?? 0) * 2.7)) : 0;
      if (t > .02 && items.length) S.captionBox = items.box;
      items.forEach(([text, style], k) => text.show(smooth(Math.min(1, t * 1.4 - k * .12)), { style })); }); } };
  }

  // A label pinned to a point in 3D. It slides below the visible caption block instead of running into it.
  function label(S, text, { size = 28, tint, font = 'textMed' } = {}) {
    if (typeof text !== 'string' || !text.trim()) return { place() {} };
    const t = ctx.text(text, { font, size, color: tint || S.pal.muted, align: 'center', valign: 'middle' }); S.overlay.add(t); const p = V();
    return { text: t, place(at, show) {
      p.set(...at).project(S.camera); let [x, y] = view.fromClip(p.x, p.y); const b = S.captionBox, w = (t.width ?? 200) / 2, h = (t.height ?? size) / 2;
      if (b && x + w > b[0] && x - w < b[2] && y + h > b[1] && y - h < b[3]) y = b[3] + h + 14;
      t.x = x; t.y = y; t.show(p.z < 1 ? show : 0, { style: 'fade' }); } };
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
  function tick(S, state, light = 0) {
    S.shared.seconds.value = state.t; S.shared.light.value = light; S.shared.camPos.value.copy(S.camera.position); if (S.dust) S.dust.px.value = S.frame.height;
    const c = S.camera.position;
    (S.follow || []).forEach(({ mesh, y, snap }) => { const q = snap || 1; mesh.position.x = Math.round(c.x / q) * q; mesh.position.z = Math.round(c.z / q) * q; if (y) mesh.position.y = c.y; });
  }
  function finish(S, target, state, post = {}) {
    if (S.rays) {
      const R = S.rays; S.camera.getWorldDirection(R.dir); const facing = R.dir.dot(S.shared.sunDir.value);
      R.sun.copy(S.shared.sunDir.value).multiplyScalar(S.camera.far * .5).add(S.camera.position).project(S.camera);
      const vis = facing > 0 ? smooth((facing - .1) / .5) * smooth(1.5 - Math.max(Math.abs(R.sun.x), Math.abs(R.sun.y)) * .75) : 0;
      gfx.draw(S.world, S.camera, S.frame, { color: S.pal.bg });
      R.pass.u.tA.value = S.frame.texture; R.pass.u.uSun.value.set(R.sun.x * .5 + .5, R.sun.y * .5 + .5); R.pass.u.uVis.value = vis * R.strength; R.pass.render(R.half);
      R.mix.u.tA.value = S.frame.texture; R.mix.u.tR.value = R.half.texture; R.mix.render(R.full);
      gfx.post(R.full, target, { ...S.pal.post, ...post, time: state.t }); S.overlay.render(target); return;
    }
    gfx.draw(S.world, S.camera, S.frame, { color: S.pal.bg }); gfx.post(S.frame, target, { ...S.pal.post, ...post, time: state.t }); S.overlay.render(target);
  }

  // Your own surface shader with the scene's light: the fragment gets `in vec3 wp, wn; in vec2 suv;`, writes `out vec4 o`,
  // and can call shade(base, normal, wp, glow), fogged(colour, wp), noise(), fbm() and the shared uniforms.
  const shader = (S, fragment, uniforms = {}, extra = {}) => raw(S, fragment, uniforms, extra);
  return { THREE, clamp, smooth, lerp, PALETTES, stage, material, shader, room, horizon, sky, clouds, ocean, terrain, scatter, rays, card, field, grid, dust, line, screen, shots, captions, label, cues, tick, finish };
}
