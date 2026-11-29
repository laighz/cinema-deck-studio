(ctx, spec) => {
  const { THREE, gfx, view } = ctx;
  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(41, 16 / 9, 0.1, 75);
  const prepass = gfx.target({ scale: 0.6, depth: true });
  const frame = gfx.target({ depth: true });
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const cue = (name, values) => ctx.sfx(name, values);

  const vertex = `
    precision highp float;
    in vec3 position, normal;
    in vec2 uv;
    uniform mat4 modelMatrix, modelViewMatrix, projectionMatrix;
    uniform mat3 normalMatrix;
    out vec3 worldPoint, eyePosition, eyeNormal;
    out vec2 surfaceUv;
    void main() {
      worldPoint = (modelMatrix * vec4(position,1.)).xyz;
      vec4 eye = modelViewMatrix * vec4(position,1.);
      eyePosition = eye.xyz;
      eyeNormal = normalize(normalMatrix * normal);
      surfaceUv = uv;
      gl_Position = projectionMatrix * eye;
    }`;
  const shader = (fragment, uniforms = {}, parameters = {}) => new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: vertex, fragmentShader: fragment, uniforms, ...parameters,
  });
  const mesh = (geometry, material) => {
    const result = new THREE.Mesh(geometry, material);
    world.add(result);
    return result;
  };
  const backdropMaterial = shader(`
    precision highp float;
    in vec3 worldPoint, eyePosition, eyeNormal;
    in vec2 surfaceUv;
    uniform float lightUp, seconds;
    out vec4 color;
    float hash(vec2 seed) {
      return fract(sin(dot(seed,vec2(91.13,67.73)))*43758.5453);
    }
    void main() {
      vec3 p = worldPoint;
      float isWall = step(.01,p.y);
      vec2 tile = mix(p.xz,p.xy,isWall);
      vec2 grid = abs(fract(tile*vec2(1.2,1.2))-.5);
      float seam = smoothstep(.475,.498,max(grid.x,grid.y));
      float grain = hash(floor(tile*235.))*.018 + hash(floor(tile*66.))*.014;
      float silk = sin(tile.x*180.+hash(floor(tile*11.))*5.)*.005;
      float key = exp(-dot((p-vec3(-1.5,.0,1.8))*vec3(.34,.35,.32),
                           (p-vec3(-1.5,.0,1.8))*vec3(.34,.35,.32)));
      float farPool = exp(-length((p-vec3(3.,2.1,-3.6))*vec3(.42,.54,.7)));
      float falloff = exp(-length(eyePosition)*.046);
      float contact = exp(-length((p.xz-vec2(-.45,.42))*vec2(.91,1.4)))*(.72-.35*isWall);
      float rainbow = (1.-isWall)*exp(-abs(p.z-.3)*.92)
        *smoothstep(-.1,3.8,p.x)*exp(-abs(p.x-2.4)*.29);
      vec3 spectrum = mix(vec3(.1,.29,.40),vec3(.49,.21,.13),smoothstep(-1.1,1.9,p.z));
      vec3 c = vec3(.010,.018,.026) + vec3(.09,.16,.21)*key*(1.-contact)
        + vec3(.105,.06,.032)*farPool + spectrum*rainbow*lightUp*.21;
      c *= falloff*(1.-seam*.64);
      c += max(0.,grain+silk)*vec3(.18,.22,.25);
      color = vec4(c,1.);
    }`, { lightUp: { value: 0 }, seconds: { value: 0 } });

  const floor = mesh(new THREE.PlaneGeometry(48, 44), backdropMaterial);
  floor.rotation.x = -Math.PI / 2;
  const wall = mesh(new THREE.PlaneGeometry(48, 18), backdropMaterial);
  wall.position.set(0, 8, -5.65);

  const flat = (color, power = 1) => new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(power), toneMapped: false,
  });
  const housing = flat('#192b36');
  const shadowMetal = flat('#243841');
  const bronze = flat('#c6a276', .77);
  const rim = flat('#83bdc5', 1.15);
  const frameAccent = flat('#3c5458');
  const box = (w, h, d, material, x, y, z) => {
    const result = mesh(new THREE.BoxGeometry(w,h,d), material);
    result.position.set(x,y,z);
    return result;
  };

  for (let i = -5; i <= 6; i++) {
    const x = i * 1.37;
    box(.07, 11, .21, shadowMetal, x, 4.35, -5.49);
    box(.025, 6.3, .016, frameAccent, x + .061, 3.65, -5.374);
  }
  for (const y of [0.42, 4.84, 5.14]) box(17, .035, .06, housing, .2, y, -5.35);
  for (let j = 0; j < 11; j++) box(.18, .024, .009, bronze, -4.8 + .124 * j, 2.98, -5.28);

  const plinth = box(3.87, .26, 3.14, housing, -.55, .15, .5);
  box(3.79, .033, 3.05, shadowMetal, -.55, .295, .5);
  box(3.51, .025, .019, rim, -.55, .295, 2.023);
  for (const dx of [-1.72, 1.72]) {
    for (const dz of [-1.35, 1.35]) box(.09, .014, .09, bronze, -.55 + dx, .32, .5 + dz);
  }
  const mount = box(2.72, .12, 2.05, flat('#263743'), -.55, .36, .5);
  mount.rotation.y = .22;
  const lightHousing = mesh(new THREE.CylinderGeometry(.43,.46,.86,32), housing);
  lightHousing.rotation.z = -Math.PI / 2;
  lightHousing.position.set(-5.15, 1.63, .68);
  const aperture = mesh(new THREE.TorusGeometry(.28, .037, 10, 52), rim);
  aperture.rotation.y = Math.PI / 2;
  aperture.position.set(-4.70, 1.63, .68);
  const pilot = mesh(new THREE.CircleGeometry(.265, 48), flat('#f9dba1', 3.4));
  pilot.rotation.y = Math.PI / 2;
  pilot.position.set(-4.68, 1.63, .68);
  box(.75, .99, .83, housing, -5.15, .56, .68);

  const pigments = ['#ff6851', '#ffc76e', '#e5f8ad', '#75e9d1', '#7baaff', '#b997ff'];
  const sourceVector = new THREE.Vector3(-4.68, 1.63, .68);
  const centerVector = new THREE.Vector3(-.53, 1.63, .56);
  const yAxis = new THREE.Vector3(0, 1, 0);
  const axis = new THREE.Vector3();
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 10, 1, false);
  function beam(pigment) {
    const coreMaterial = flat(pigment, 2.9);
    const hazeMaterial = flat(pigment, .86);
    hazeMaterial.transparent = true;
    hazeMaterial.opacity = .052;
    hazeMaterial.depthWrite = false;
    hazeMaterial.blending = THREE.AdditiveBlending;
    return { core: mesh(cylinder, coreMaterial), haze: mesh(cylinder, hazeMaterial) };
  }
  function trace(pair, a, b, strength, width) {
    axis.subVectors(b, a);
    const visible = strength > .002 && axis.lengthSq() > 1e-4;
    for (const part of [pair.core, pair.haze]) {
      part.visible = visible;
      if (!visible) continue;
      part.position.copy(a).lerp(b, .5);
      part.quaternion.setFromUnitVectors(yAxis, axis.clone().normalize());
      const radius = width * (part === pair.core ? 1 : 6.5);
      part.scale.set(radius, axis.length(), radius);
    }
    pair.haze.material.opacity = strength * .067;
  }

  const screenWidth = 3.98;
  const screenHeight = 2.25;
  const stand = new THREE.Group();
  stand.position.set(3.10, 2.73, -.98);
  stand.rotation.y = .28;
  // The lit lower rim plants the same one-degree rise used in the closing frame.
  const entranceTilt = typeof spec.options?.tilt === 'number' ? spec.options.tilt : 1;
  stand.rotateZ(THREE.MathUtils.degToRad(entranceTilt));
  world.add(stand);
  const screenBack = new THREE.Mesh(new THREE.BoxGeometry(4.18, 2.44, .12), housing);
  screenBack.position.z = -.073;
  stand.add(screenBack);
  const screenLip = new THREE.Mesh(new THREE.BoxGeometry(4.12, .028, .026), rim);
  screenLip.position.set(0, -1.2, -.002);
  stand.add(screenLip);
  for (const x of [-1.76,1.76]) {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(.034, 1.65, .055), shadowMetal);
    upright.position.set(x,-1.88,-.055);
    stand.add(upright);
  }

  const placeholder = new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);
  placeholder.needsUpdate = true;
  const screenState = {
    previous: { value: placeholder },
    hasPrevious: { value: 0 },
    opened: { value: 0 },
    seconds: { value: 0 },
  };
  const screenMaterial = shader(`
    precision highp float;
    in vec2 surfaceUv;
    uniform sampler2D previous;
    uniform float hasPrevious, seconds, opened;
    out vec4 color;
    vec3 linear(vec3 c) {
      return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
    }
    float hash(vec2 seed) {
      return fract(sin(dot(seed,vec2(121.87,43.24)))*43758.5453);
    }
    void main() {
      vec2 uv = surfaceUv;
      vec2 edge = min(uv,1.-uv);
      float inner = smoothstep(.021,.026,min(edge.x,edge.y));
      float scan = exp(-abs(uv.y-fract(seconds*.16))*42.)*.065;
      vec3 printed = vec3(.038,.065,.079) + hash(floor(uv*710.))*.016;
      float line = pow(.5+.5*sin(uv.x*628.3),24.)*.10;
      float focusY = .27+.40*uv.x+.033*sin(uv.x*8.5);
      float beamWidth = smoothstep(.0,.9,opened)*.23;
      vec3 separated = vec3(0.);
      for(int k=0;k<6;k++){
        float h = float(k)/5.;
        float streak = exp(-abs(uv.y-focusY-(h-.5)*beamWidth)*186.);
        vec3 pigment = .53+.47*cos(6.28318*(vec3(0.,.67,.33)-h*.83));
        separated += pigment*streak*opened;
      }
      vec3 image = linear(texture(previous,clamp((uv-.029)/.942,0.,1.)).rgb);
      float receipt = hasPrevious*(1.-smoothstep(.12,.85,opened));
      vec3 screen = mix(printed+line+separated*.78,image*.67,receipt);
      vec3 plated = mix(vec3(.014,.026,.034),screen+scan,inner);
      color = vec4(plated,1.);
    }`, screenState);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(screenWidth, screenHeight), screenMaterial);
  stand.add(screen);
  stand.updateMatrixWorld(true);
  const sensors = pigments.map((pigment, line) => {
    const dot = mesh(new THREE.SphereGeometry(.045, 10, 8), flat(pigment, 2.8));
    const location = new THREE.Vector3(-.82 + line*.328, -.65 + line*.213, .04);
    stand.localToWorld(location);
    dot.position.copy(location);
    return dot;
  });

  const carrier = beam('#f9e3b5');
  const channels = pigments.map(beam);

  const prismShape = new THREE.Shape()
    .moveTo(-1.23, .82).lineTo(0.06,-1.30).lineTo(1.25,.79).closePath();
  const glassGeometry = new THREE.ExtrudeGeometry(prismShape, {
    depth: 2.91, bevelEnabled: true, bevelSegments: 2, bevelSize: .038, bevelThickness: .047,
  });
  glassGeometry.rotateX(-Math.PI / 2);
  const initialTint = typeof spec.options?.tint === 'string' &&
    /^#[0-9a-f]{6}$/i.test(spec.options.tint) ? spec.options.tint : '#9acee5';
  const glassState = {
    background: { value: prepass.texture },
    pixelSize: { value: new THREE.Vector2(1, 1) },
    prismTint: { value: new THREE.Color(initialTint) },
    spread: { value: 0 },
    seconds: { value: 0 },
  };
  const glassMaterial = shader(`
    precision highp float;
    in vec3 worldPoint, eyePosition, eyeNormal;
    in vec2 surfaceUv;
    uniform sampler2D background;
    uniform vec2 pixelSize;
    uniform vec3 prismTint;
    uniform float spread, seconds;
    out vec4 color;
    vec2 safeUv(vec2 p) { return clamp(p, vec2(.001), vec2(.999)); }
    void main() {
      vec3 direction = normalize(-eyePosition);
      vec3 normal = normalize(eyeNormal);
      float facing = clamp(dot(direction,normal),0.,1.);
      vec3 refracted = refract(-direction,normal,1./1.48);
      vec2 uv = gl_FragCoord.xy*pixelSize;
      vec2 bend = (refracted.xy+direction.xy)*(.112+spread*.018);
      vec2 uvBlue = safeUv(uv+bend*(1.24+spread*.2));
      vec2 uvRed = safeUv(uv+bend*(.84-spread*.12));
      vec3 translated = vec3(texture(background,uvRed).r,
        texture(background,safeUv(uv+bend)).g,texture(background,uvBlue).b);
      float fresnel = .06+.94*pow(1.-facing,4.);
      float rim = smoothstep(.38,.98,1.-facing);
      float glint = pow(max(dot(reflect(-direction,normal),normalize(vec3(-.47,.68,.38))),0.),20.);
      float scan = exp(-abs(worldPoint.y-1.64)*37.)*(.18+.03*sin(seconds*3.1));
      vec3 interior = translated*prismTint + vec3(.019,.034,.043);
      vec3 lit = mix(interior,vec3(.17,.26,.35),fresnel*.78);
      color = vec4(lit + prismTint*(rim*.17+glint*.55+scan),1.);
    }`, glassState);
  const glass = mesh(glassGeometry, glassMaterial);
  glass.position.set(-.55, .429, .50);
  const glassEdges = new THREE.LineSegments(new THREE.EdgesGeometry(glassGeometry, 26),
    new THREE.LineBasicMaterial({ color: '#bde9ef', transparent: true, opacity: .65, toneMapped: false }));
  glass.add(glassEdges);
  box(.029, .022, .027, bronze, plinth.position.x-1.82, .33, 2.005);

  const dustPoints = new Float32Array(420*3);
  const dustSeeds = new Float32Array(420);
  let randomSeed = 39;
  function sample() {
    randomSeed = (Math.imul(randomSeed,1664525)+1013904223) >>> 0;
    return randomSeed / 4294967296;
  }
  for (let i = 0; i < 420; i++) {
    dustPoints[3*i] = sample()*11-5.5;
    dustPoints[3*i+1] = sample()*4.7+.12;
    dustPoints[3*i+2] = sample()*5.8-2.5;
    dustSeeds[i] = sample();
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position',new THREE.BufferAttribute(dustPoints,3));
  dustGeometry.setAttribute('seed',new THREE.BufferAttribute(dustSeeds,1));
  const dustState = { seconds: { value: 0 }, pixelHeight: { value: 900 } };
  const dustMaterial = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: dustState, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      precision highp float;
      in vec3 position;
      in float seed;
      uniform mat4 modelViewMatrix, projectionMatrix;
      uniform float seconds, pixelHeight;
      out float intensity;
      void main(){
        vec3 p = position+vec3(cos(seconds*.18+seed*42.)*.08,
          sin(seconds*.12+seed*34.)*.12,sin(seconds*.21+seed*11.)*.07);
        vec4 eye = modelViewMatrix*vec4(p,1.);
        float lite = exp(-1.4*abs(p.y-1.65)) * exp(-.4*abs(p.z-.52));
        intensity = lite * (.08 + .14*seed);
        gl_PointSize = clamp(pixelHeight*(.008+seed*.021)/max(1.,-eye.z), .8, 3.8);
        gl_Position = projectionMatrix*eye;
      }`,
    fragmentShader: `
      precision highp float;
      in float intensity;
      out vec4 color;
      void main(){
        float radial = length(gl_PointCoord-.5)*2.;
        color = vec4(.81,.94,1.,max(0.,1.-radial)*intensity);
      }`,
  });
  world.add(new THREE.Points(dustGeometry,dustMaterial));

  const overlay = ctx.overlay();
  const captions = spec.beats.map(({ caption, source }) => {
    const headline = caption ? ctx.text(caption, {
      font: 'display', color: '#ecf1ee', size: 78, x: 106, y: 105, maxWidth: 1180, leading: 1.12,
    }) : null;
    const sourceLine = source ? ctx.text(source, {
      font: 'textMed', color: '#b4c7c7', size: 30, x: 110, y: 126 + (headline?.height ?? 0), maxWidth: 950,
    }) : null;
    if (headline) overlay.add(headline);
    if (sourceLine) overlay.add(sourceLine);
    return { headline, sourceLine };
  });

  const cameraStart = new THREE.Vector3(5.00,3.44,13.08);
  const cameraMid = new THREE.Vector3(2.04,3.43,11.24);
  const cameraClose = new THREE.Vector3(3.65,2.98,9.56);
  const look = new THREE.Vector3();
  const intermediate = new THREE.Vector3();
  const tip = new THREE.Vector3();
  const link = new THREE.Vector3();
  let cueFlags = [false, false, false];
  let cameraReady = false;
  function resize() {
    const aspect = gfx.W/gfx.H;
    camera.aspect = aspect;
    camera.fov = aspect < 1.58 ? 47 : 41;
    camera.updateProjectionMatrix();
  }

  function update(state) {
    const progress = spec.beats.map((_, i) => state.p[i] ?? 0);
    const initial = smooth(progress[0] ?? 0);
    const separate = smooth(((progress[1] ?? 0)-.06)/.66);
    const focus = smooth(progress[2] ?? 0);
    const settle = smooth((state.enter ?? 1)*1.38);
    const leave = smooth(state.exit ?? 0);
    const reveal = Math.max(separate,focus);
    const width = Math.min(1.4, Math.max(.3, Number(spec.options?.spread) || 1));
    const time = state.t;
    resize();
    camera.position.copy(cameraStart).lerp(cameraMid, separate)
      .lerp(cameraClose, focus*.87).lerp(cameraStart, leave*.29);
    camera.position.z *= Math.max(1, 1.42 / camera.aspect);
    camera.position.z += (.85-.85*settle) + Math.sin(time*.22)*.11;
    camera.position.x += (ctx.mouse?.x ?? 0)*.26;
    look.set(.07+focus*1.26, 1.82+focus*.30, -.17);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    cameraReady = true;

    glass.rotation.y = .22 + separate*.40 - focus*.12 + Math.sin(time*.41)*.021;
    glassState.spread.value = reveal;
    glassState.seconds.value = time;
    backdropMaterial.uniforms.lightUp.value = reveal;
    backdropMaterial.uniforms.seconds.value = time;
    screenState.opened.value = reveal;
    screenState.seconds.value = time;
    const previous = ctx.cinema.previousFrame();
    screenState.previous.value = previous ?? placeholder;
    screenState.hasPrevious.value = previous ? 1 : 0;
    dustState.seconds.value = time;
    trace(carrier,sourceVector,centerVector,initial,.029);
    const introCenter = intermediate.set(-.27,1.64,.48);
    for (let j = 0; j < channels.length; j++) {
      link.copy(sensors[j].position);
      link.y = 1.68 + (link.y-1.68)*Math.min(1,width);
      tip.copy(introCenter).lerp(link, .20+reveal*.80);
      const strength = reveal*(.57+.43*focus);
      trace(channels[j], introCenter, tip, strength, .024+focus*.005);
      sensors[j].visible = reveal > .67;
    }

    if (state.dt > 0 && state.dir > 0 && !ctx.headless && !ctx.audio.quiet) {
      const milestones = [initial>.36, separate>.32, focus>.58];
      for (let i = 0; i < milestones.length; i++) {
        if (milestones[i] && !cueFlags[i] && state.beat === i) {
          if (i === 0) cue('click', { gain:.45, pan:-.28 });
          if (i === 1) cue('shimmer', { gain:.44, pitch:1.06 });
          if (i === 2) cue('bell', { gain:.30, pan:.2 });
        }
      }
      cueFlags = milestones;
    }
    if (state.dt > 0) {
      ctx.audio.param('tension', .09 + separate*.36);
      ctx.audio.param('hum', .16 + focus*.39);
    }
    for (let i = 0; i < captions.length; i++) {
      const { headline, sourceLine } = captions[i];
      const t = i === state.beat ? smooth(Math.min(1, progress[i]*2.7)) : 0;
      headline?.show(t, { style:'rise' });
      sourceLine?.show(t, { style:'fade' });
    }
  }

  function quad() {
    if (!cameraReady) {
      resize();
      camera.position.copy(cameraStart);
      camera.lookAt(.07,1.82,-.17);
      camera.updateMatrixWorld();
    }
    return ctx.cinema.projectQuad(screen,camera,screenWidth,screenHeight);
  }

  return {
    resize,
    update,
    enter() { cueFlags = [false,false,false]; },
    render(target, state) {
      glass.visible = false;
      gfx.draw(world,camera,prepass,{color:0x071018});
      glass.visible = true;
      glassState.pixelSize.value.set(1/frame.width,1/frame.height);
      dustState.pixelHeight.value = frame.height;
      gfx.draw(world,camera,frame,{color:0x071018});
      gfx.post(frame,target,{exposure:1.05,bloom:.68,threshold:.83,radius:1.18,
        vignette:.42,grain:.027,halation:.10,ca:.105,time:state.t});
      overlay.render(target);
    },
    portal: {
      in(state) {
        const p = state.enter ?? 1;
        return { c:ctx.cinema.portalQuad(quad(),smooth(p/.80)),
          a:1-smooth((p-.63)/.37), shade:.98 };
      },
      out(state) {
        const p = state.exit ?? 0;
        return { c:ctx.cinema.portalQuad(quad(),1-smooth((p-.14)/.86)),
          a:smooth(p/.24),shade:1 };
      },
    },
    anchor() {
      const corners = quad().map(([x,y]) => view.fromClip(x,y));
      const x = corners.reduce((sum,[left])=>sum+left,0)/4;
      const y = corners.reduce((sum,[,top])=>sum+top,0)/4;
      const dx = corners[1][0]-corners[0][0], dy = corners[1][1]-corners[0][1];
      return { x,y,size:Math.hypot(dx,dy),angle:Math.atan2(dy,dx) };
    },
  };
}
