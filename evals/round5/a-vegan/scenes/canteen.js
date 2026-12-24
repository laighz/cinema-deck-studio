// The canteen: one place, three scenes. 1 unit = 10 cm. part: 'tray' (the blank slide is a tray), 'receipt' (the till prints
// kilograms of CO2e, 5 cm of paper for peas, 113 times as much for beef), 'lunch' (the tray again, and the slide goes blank).
(ctx, spec) => {
  const { kit } = ctx, { THREE, clamp, smooth, lerp } = kit, part = spec.options.part, V3 = THREE.Vector3;
  const morning = part === 'lunch', TOP = 9;
  const S = kit.stage({ fov: 34, near: .2, far: 260, fog: .0007, window: false, probe: { box: [[-34, 0, -66], [52, 31, 60]] }, sun: morning ? [-72, 27] : [-58, 27], palette: morning
    ? { base: 'hall', key: '#ffe9c8', keyI: 2.8, fill: '#c3d2e4', fillI: .85, bounce: 1, sky: ['#6d7782', '#b4bec6', '#f3e6cf'], ground: '#6f6152', fog: '#9a9c9c', post: { exposure: 1.15, vignette: .24, saturation: 1.06 } }
    : { base: 'hall', key: '#ffe4c0', keyI: 2.7, fill: '#b9c8dc', fillI: .8, bounce: 1, sky: ['#59626e', '#9aa5ad', '#e2d3b8'], ground: '#6a5d50', fog: '#777b80', post: { exposure: 1.12, vignette: .24, saturation: 1.04 } } });
  const plane = (w, h, mat, at, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...at); m.rotation.set(rx, ry, 0); m.userData.noCast = true; S.world.add(m); return m; };
  // room: terrazzo floor, tiled wall, ceiling, and a window wall on the left whose openings let the low sun in
  plane(200, 200, kit.surface(S, 'terrazzo', { size: 20, tint: '#b9b2a6', mix: .55, rough: .3, mirror: true }), [0, 0, 0], -Math.PI / 2);
  plane(200, 17, kit.surface(S, 'tiles', { size: 19, tint: '#2f5a4d', mix: .85, rough: .3 }), [0, 8.5, -66]);
  plane(200, 26, kit.material(S, { kind: 'plaster', tint: '#56786a' }), [0, 30, -66.1]); plane(200, 200, kit.material(S, { kind: 'plaster', tint: '#d6d1c6', glow: .12 }), [0, 31, 0], Math.PI / 2);
  plane(200, 32, kit.material(S, { kind: 'plaster', tint: '#56786a' }), [52, 16, 0], 0, -Math.PI / 2);
  const wall = new THREE.Shape([[-80, 0], [50, 0], [50, 31], [-80, 31]].map(p => new THREE.Vector2(...p)));
  for (let k = -6; k < 4; k++) for (const [a, b] of [[0, 5.6], [6.1, 11.7]]) for (const [c, d] of [[10, 18.6], [19.1, 27]]) { const x = k * 12.4 + a, h = new THREE.Path(); h.moveTo(x, c); h.lineTo(x, d); h.lineTo(x + b - a, d); h.lineTo(x + b - a, c); h.closePath(); wall.holes.push(h); }
  const win = new THREE.Mesh(new THREE.ShapeGeometry(wall), kit.material(S, { kind: 'plaster', tint: '#56786a' })); win.rotation.y = Math.PI / 2; win.scale.x = -1; win.material.side = THREE.DoubleSide; win.position.x = -34; plane(260, 60, kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; void main(){ o=vec4(mix(vec3(.95,.9,.78),vec3(.72,.84,1.),smoothstep(.2,.8,suv.y))*1.5,1.); }`), [-46, 20, 0], 0, Math.PI / 2); S.world.add(win);
  // furniture: four long tables, chairs a little out of line, globe lamps
  const tables = [], chairs = [], lamps = [], rnd = i => { const s = Math.sin(i * 91.7 + 13.1) * 43758.5; return s - Math.floor(s); };
  for (const x of [-15, 16]) for (const z of [-21, -37, -53]) { tables.push([x, 0, z, 0]); lamps.push([x, 18.4, z, 0]); for (let i = 0; i < 6; i++) { const back = i > 2, r = i + tables.length * 7; chairs.push([x + (i % 3 - 1) * 7.6 + (rnd(r) - .5) * 1.4, 0, z + (back ? -6.4 : 6.4) + (rnd(r + 5) - .5), (back ? 0 : Math.PI) + (rnd(r + 9) - .5) * .7]); } }
  kit.models(S, 'table', tables, { height: 7.4, vary: 0 }); kit.models(S, 'chair', chairs, { height: 8.4, vary: 0 });
  const globes = kit.models(S, 'lamp', lamps, { height: 11, vary: 0 });
  kit.model(S, 'counter', { height: TOP, at: [0, 0, -2], tint: '#9a8a76', mix: .25, sat: .8, detail: 'wood', coat: .35 });
  const tray = kit.model(S, 'tray', { size: 4.8, at: [-3.4, TOP, -1.1], tint: '#c8ccce', mix: 1, rough: .55 }), inside = TOP + .074, tx = -3.4, tz = -1.1;
  const till = kit.model(S, 'register', { height: 5.2, at: [4.4, TOP, -2.6], rotY: -.12, split: true }), drawer = till.part('drawer'), d0 = drawer.position.clone();
  kit.shadows(S, { center: [0, 6, -4], radius: 38, size: 4096, soft: 2.2 }); kit.ao(S, { radius: 1.6 }); kit.beams(S, { density: .0007 }); kit.dof(S, { aperture: 1 });
  const captions = kit.captions(S, spec.beats), cues = kit.cues();

  // the blank slide: a flat sheet of light that lies exactly on the tray's bottom until the lamps come on
  const blank = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float show, walked, pace; uniform vec4 way;
    void main(){ vec3 c=vec3(1.02,1.02,1.); vec2 q=wp.xz-way.xy, p=vec2(q.x*way.z+q.y*way.w,q.y*way.z-q.x*way.w);   // p.x runs along her way, her tracks stay behind her
      if(walked>0.){ vec2 h=(p-vec2(walked+.05,.1))*vec2(3.4,6.5); c*=1.-.3*exp(-dot(h,h)); if(abs(p.y)<.4){ float n0=floor(p.x/pace); for(float k=-1.;k<=2.;k++){ float n=n0+k; if(n<0.||n*pace>walked) continue; float sd=mod(n,2.)*2.-1.; vec2 e=p-vec2(n*pace,sd*.055);
        float d=1e3; for(int j=0;j<4;j++){ float a=j==0?0.:j==1?.62:j==2?-.62:3.1416, len=j==3?.04:.095; vec2 v=vec2(cos(a+sd*.1),sin(a+sd*.1))*len; float g=clamp(dot(e,v)/dot(v,v),0.,1.); d=min(d,length(e-v*g)-.0105*(1.2-g*.6)); }
        c=mix(c,vec3(.56,.60,.67),1.-smoothstep(-.001,.004,d)); } } } o=vec4(c,show); }`, { show: { value: 1 }, walked: { value: 0 }, pace: { value: .18 }, way: { value: new THREE.Vector4(0, 0, 1, 0) } }, { transparent: true, depthWrite: false });
  const slide = plane(morning ? 90 : 9, morning ? 90 : 7, blank, [tx, TOP + .62, tz], -Math.PI / 2); slide.visible = false; let plain = 0;   // plain: how much of the frame is the empty slide
  const mono = (c, font, size, str, x, y, align = 'left') => { c.font = font('mono', size); c.textAlign = align; c.fillText(str, x, y); };
  let rig, scene = {};

  if (part === 'tray') {
    const burger = kit.model(S, 'burger', { height: 1.25, soft: .45, at: [tx + .3, inside, tz + .1], rotY: .5 }), apple = kit.model(S, 'apple', { height: .78, soft: .2, coat: .8, at: [tx - 1.55, inside, tz - .5], rotY: 1 });
    kit.hero(S, tray);
    rig = kit.shots(S, [{ pos: [tx, TOP + 4.45, tz + .02], look: [tx, TOP, tz], fov: 32 },
      { pos: [-8.6, 13.2, 8.4], look: [.2, 10.3, -3.4], fov: 34, ease: 'glide', start: .22, hold: .12, via: [[-4.6, 14.4, 3.6]], aperture: .35 }, { pos: [-7.6, 11.9, 5.6], look: [-1.6, 10, -2.2], fov: 31, ease: 'glide', aperture: .5 }]);
    scene.update = s => { const p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0, k = p1 * 20;   // the lamps flicker on before the camera leaves the slide
      const on = p1 <= 0 ? 0 : k < .5 ? .75 : k < 1 ? .1 : k < 1.6 ? .6 : k < 2 ? .25 : smooth(.6 + (k - 2) * .3); blank.uniforms.show.value = plain = 1 - on; slide.visible = on < .999; globes.apply(() => ({ glow: 2.2 * on }));
      const drop = (m, a, h) => { const t = clamp((p2 - a) / .16), y = (1 - t * t) * h, b = p2 > a + .16 ? Math.exp(-(p2 - a - .16) * 26) * Math.abs(Math.sin((p2 - a - .16) * 34)) * .35 : 0; m.visible = p2 > a; m.position.y = inside + y + b; };
      drop(burger, .06, 8); drop(apple, .3, 8); const jolt = p2 > .22 ? Math.exp(-(p2 - .22) * 30) * Math.sin((p2 - .22) * 90) : 0; tray.rotation.z = jolt * .02;
      cues.update(s, [[p1 > 0, 'switch', { gain: 1.2 }], [p1 > .1, 'switch', { gain: .8, pitch: 1.2, pan: .4 }], [p1 > .16, 'swell', { gain: .3 }], [p2 > .22, 'plate', { gain: 1 }], [p2 > .235, 'tray', { gain: .5 }], [p2 > .46, 'thud', { gain: .5, pitch: 1.5 }]]); };
  }

  if (part === 'receipt') {
    // 5 cm of paper per 0.44 kg: the beef receipt is 113 times as long as the one for peas. A mark for every kilogram.
    const PEA = .5, RATIO = spec.options.beef / spec.options.peas, LONG = PEA * RATIO, perKg = LONG / spec.options.beef, W = .8;
    const at = (x, y, z) => new V3(x, y, z).applyAxisAngle(new V3(0, 1, 0), -.12).add(till.position).toArray();
    const burger = kit.model(S, 'burger', { height: 1.25, soft: .45, at: [tx + .1, inside, tz + .1], rotY: .5 });
    kit.model(S, 'peas', { size: 2.5, soft: .5, softTint: '#c8ff6a', coat: .3, at: [.55, TOP, -.1], rotY: -.3, tint: '#6f9c3e', mix: .3, sat: .85 });
    const slip = kit.print(S, { size: [W, PEA], px: 512, at: [2.55, TOP + .03, .35], grain: 3 }, (c, w, h, font) => { c.fillStyle = '#1d1c1a'; c.font = font('monoMed', 84); c.fillText('PEAS', 34, 104); c.font = font('monoMed', 118); c.textAlign = 'right'; c.fillText('0.4 kg', w - 30, 262); }); slip.mesh.rotation.set(-Math.PI / 2 + .05, 0, .16);
    const path = [at(1.2, 4.3, .02), at(1.75, 4.32, .02), at(2.35, 4.02, .1), at(2.8, 2.9, .25), [7.55, TOP + 1.2, -2.0], [8.2, TOP + .06, -1.6], [9.3, TOP + .05, -1.2], [9.95, TOP - .25, -1], [10.2, 7.2, -.9], [10.25, 3.6, -.8], [10.35, .6, -.5], [10.9, .06, .5], [12, .05, 3], [10.4, .05, 6.4], [5.6, .05, 7.6], [0, .05, 7.4], [-4.6, .05, 9.2], [-5.4, .05, 12.8], [-2.4, .05, 15.4], [1.6, .05, 17.4], [3.4, .05, 21], [3.5, .05, 26], [3.5, .05, 32]];
    const beef = kit.tape(S, path, { width: W, length: LONG + 1, side: [0, 0, 1], px: 512, tint: '#fbf8f1' }, (c, w, u, font, a, b) => {
// big marks that read along the strip: a bar for every kilogram, the number beside it. The near run reads towards the free end, the far run away from it.
      const word = (y, str, px, turn, col) => { if (y < a - 3 || y > b + 3) return; c.save(); c.translate(w * .5, y * u); c.rotate(turn * Math.PI / 2); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font('monoMed', px); c.fillText(str, 0, 14); c.restore(); };
      c.fillStyle = '#c23a22'; c.fillRect(0, 0, w, PEA * RATIO * .005 * u);
      for (let k = 1; k <= Math.floor(spec.options.beef); k++) { const y = k * perKg; if (y < a - 3 || y > b + 3) continue; c.fillStyle = '#1d1c1a'; c.fillRect(0, y * u - 14, w, 28); word(y - perKg / 2, String(k), 330, k < 17 ? -1 : 1, k % 10 ? '#1d1c1a' : '#c23a22'); } });
    const hen = kit.model(S, 'hen', { height: 4.2, at: [0, 0, 0], life: { face: 'x', hinge: .36, legs: .32 } }), bite = kit.print(S, { size: [W, LONG * .005], px: 384, tint: '#f6f3ea', grain: 3 }, (c, w, h, font) => { c.fillStyle = '#c23a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e6'; c.font = font('monoMed', 60); c.textAlign = 'center'; c.fillText('TRANSPORT', w / 2, h * .62); });
    const end = beef.at(LONG);
    let look = tray; kit.hero(S, () => new THREE.Box3().setFromPoints(look === 'peas' ? [new V3(.2, TOP, -.6), new V3(3, TOP + 1.2, .7)] : look === 'hen' ? [new V3(end.x, 0, end.z - 1.4), new V3(end.x + 4.6, 4.2, end.z + 1.4)] : [new V3(-5.6, 0, 7), new V3(6, 1, end.z)]));
    rig = kit.shots(S, [{ pos: [-1.6, 11.3, 6.4], look: [1, 10.35, -.7], fov: 28, aperture: .7 },
      { pos: [end.x - 1.2, 6.2, end.z + 9], look: [end.x - 1.6, 3.6, 5], fov: 34, ease: 'inOut', hold: .1, start: .05, via: [[6, 12.4, 7], [14.5, 9, 14], [12, 4.4, 24]], aperture: .12 },
      { pos: [end.x - 3.3, 2.5, end.z + 11], look: [end.x - 1.1, 2.2, end.z - .2], fov: 32, ease: 'glide', hold: .3, aperture: .5 }]);
    scene.update = s => { const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; look = s.beat === 0 ? 'peas' : s.beat === 2 ? 'hen' : 'paper';
      slip.mesh.visible = p0 > .35; slip.mesh.position.y = TOP + .03 + (1 - smooth((p0 - .35) / .2)) * 2.4; const ping = smooth(clamp((p0 - .12) / .08)); drawer.position.z = d0.z - (1 - ping) * .28;
      // the printer starts slowly, hurries, and slows down only when the paper has crossed the floor
      const t = clamp((p1 - .03) / .8), L = LONG * (t < .16 ? 1.2 * t * t : 1.2 * .0256 + (1 - 1.2 * .0256) * smooth((t - .16) / .84)); const gone = p2 > .5; gone ? beef.set(LONG - LONG * .005, LONG * .005) : beef.set(L);
      // the hen walks in, pecks, and takes the transport off the bill
      const walk = clamp(p2 / .4), hx = end.x + 2.35, step = Math.sin(walk * 9 * Math.PI), bow = p2 < .4 || p2 > .62 ? 0 : p2 < .5 ? smooth((p2 - .4) / .1) : 1 - smooth((p2 - .52) / .1);
      hen.visible = p2 > 0; hen.position.set(lerp(end.x + 12, hx, walk), Math.abs(step) * .07 * (walk < 1 ? 1 : 0), end.z - .1); hen.rotation.y = Math.PI + step * .05; hen.pose({ stride: walk < 1 ? step * .16 : 0, bow: bow * 1.42 + (walk < 1 ? Math.max(0, Math.cos(walk * 18 * Math.PI)) * .12 : 0) });
      const w = bow * 1.42, beak = hen.mouth(); bite.mesh.visible = gone; bite.mesh.position.set(beak.x - .1, Math.max(.07, beak.y - .1), beak.z + .06 + .1 * (1 - bow)); bite.mesh.rotation.set(-Math.PI / 2 * bow, 0, .25 * (1 - bow));
      globes.apply(() => ({ glow: 2.2 }));
      cues.update(s, [[p0 > .1, 'register', { gain: .8 }], [p0 > .3, 'print', { gain: .7 }], ...Array.from({ length: 11 }, (_, i) => [p1 > .05 + i * .07, 'print', { gain: .5 + i * .02, pitch: 1 + i * .012 }]), [p1 > .3, 'paper', { gain: .7, pitch: .8 }], [p1 > .5, 'paper', { gain: .7, pitch: .9 }], ...Array.from({ length: 8 }, (_, i) => [p2 > .03 + i * .045, 'tap', { gain: .5, pitch: .8 + (i % 2) * .1 }]), [p2 > .3, 'cluck', { gain: .55 }], [p2 > .5, 'rip', { gain: .7 }]]); };
  }

  if (part === 'lunch') {
    const plate = kit.model(S, 'falafel', { size: 2.5, soft: .25, at: [tx + .7, inside, tz], rotY: .2 }), apple = kit.model(S, 'apple', { height: .78, soft: .2, coat: .8, at: [tx - 1.5, inside, tz - .55], rotY: 1 }), pod = kit.model(S, 'peas', { size: 1.7, soft: .5, softTint: '#c8ff6a', coat: .3, at: [tx - 1.25, inside, tz + .62], rotY: -.6, tint: '#6f9c3e', mix: .3, sat: .85 }), hen = kit.model(S, 'hen', { height: 4.2, at: [0, TOP, 0], life: { face: 'x', hinge: .36, legs: .32 } });
    const slip = kit.print(S, { size: [.8, .5], px: 512, at: [2.2, TOP + .03, .2], grain: 3 }, (c, w, h, font) => { c.fillStyle = '#1d1c1a'; c.font = font('monoMed', 62); c.fillText('DAY 1', 34, 92); mono(c, font, 40, 'of 30', 34, 152); }); slip.mesh.rotation.set(-Math.PI / 2 + .05, 0, .2);
    kit.hero(S, tray);
    rig = kit.shots(S, [{ pos: [-7.4, 12.2, 6.4], look: [-2.2, 9.9, -1.8], fov: 31, aperture: .5 }, { pos: [-6.4, 11.4, 4.4], look: [-2.7, 9.7, -1.4], fov: 30, ease: 'glide', aperture: .6 }, { pos: [tx, TOP + 4.45, tz + .02], look: [tx, TOP, tz], fov: 32, ease: 'glide', hold: .42, via: [[-4.8, 14.2, 2.6]] }]);
    let empty = false, away = [];
    scene.update = s => { const p0 = s.p[0] ?? 0, p1 = s.p[1] ?? 0, p2 = s.p[2] ?? 0; const drop = (m, a, h = 8) => { const t = clamp((p0 - a) / .14); m.visible = p0 > a && p2 < .5; m.position.y = inside + (1 - t * t) * h; };
      drop(plate, .12); drop(apple, .32); drop(pod, .46); slip.mesh.visible = p1 > .2 && p2 < .57; slip.mesh.position.y = TOP + .03 + (1 - smooth((p1 - .2) / .3)) * 2;
      const off = smooth((p2 - .46) / .1); blank.uniforms.show.value = plain = off; slide.visible = off > .001; globes.apply(() => ({ glow: 1.2 * (1 - off) }));
      // The slide fills the frame, so nobody sees the camera drop to the floor of it. Then the hen crosses the empty page.
      const w = clamp((p2 - .6) / .34), n = 16, go = (Math.floor(w * n) + smooth(w * n % 1)) / n * 2.88, st = Math.sin(w * n * Math.PI), dir = [-.96, -.28], y0 = TOP + .62;
      hen.visible = p2 > .6 || (p1 > .3 && p2 < .3); hen.pose({ stride: w > 0 && w < 1 ? st * .13 : 0, bow: w >= 1 ? smooth((p2 - .94) / .05) * .2 : Math.max(0, Math.cos(w * n * 2 * Math.PI)) * .08 * (w > 0 ? 1 : 0) }); blank.uniforms.way.value.set(tx + 2.35, tz + .75, ...dir); blank.uniforms.walked.value = p2 > .6 ? Math.max(.001, go) : 0;
      const alone = p2 > .57; if (alone !== empty) { empty = alone; if (alone) { away = S.world.children.filter(o => o.visible && o !== hen && o !== slide); away.forEach(o => { o.visible = false; }); } else { away.forEach(o => { o.visible = true; }); away = []; } }   // behind the page there is no canteen any more
      if (p2 > .57) { S.camera.position.set(tx + .1 + Math.sin(s.t * .21) * .02, y0 + 1.5, tz + 3.2); S.camera.up.set(0, 1, 0); S.camera.lookAt(tx, y0 + .32, tz); S.camera.updateMatrixWorld(); S.aperture = 0; hen.scale.setScalar(.66); hen.position.set(tx + 2.35 + dir[0] * go, y0, tz + .75 + dir[1] * go); hen.rotation.set(0, Math.atan2(-dir[1], dir[0]) + st * .05, 0); }
      else { hen.scale.setScalar(4.2); hen.position.set(9.4 - 2 * smooth((p1 - .3) / .5), 0, 5); hen.rotation.set(0, Math.PI, 0); }
      cues.update(s, [[p0 > .26, 'plate', { gain: .9 }], [p0 > .46, 'thud', { gain: .5, pitch: 1.5 }], [p1 > .2, 'register', { gain: .7 }], [p2 > .46, 'switch', { gain: 1.1 }], ...Array.from({ length: 10 }, (_, i) => [p2 > .64 + i * .033, 'snowstep', { gain: .3, pitch: 1.3 + (i % 2) * .1, pan: .6 - i * .12 }]), [p2 > .985, 'cluck', { gain: .5, pan: -.8 }]]); };
  }
  return { update(state) { rig.pose(state); scene.update(state); captions.update(state); kit.tick(S, state, 1); }, resize() {}, render(target, state) { kit.finish(S, target, state, plain > .5 ? { vignette: 0, bloom: 0, halation: 0 } : {}); } };
}
