// Scene "cycle": the heat pump cut open. Left of a cut wall: snow and the outdoor unit (evaporator fins, compressor,
// expansion valve). Right: the house floor and a glass tank of heating water with the condenser coil inside.
// The refrigerant is drawn as light inside copper pipes: blue where it is cold, orange where it is hot.
// Beat 1: blue flow through the fins. Beat 2: orange from the compressor through the wall. Beat 3: the coil in the tank
// glows and the water warms. Beat 4: the return through the valve turns blue again and the camera pulls back to the whole loop.
// options: labels [evaporator, compressor, tank, valve]
(ctx, spec) => {
  const { THREE, kit } = ctx;
  const o = spec.options || {};
  const S = kit.stage({ palette: 'night', fov: 38, near: .05, far: 120, fog: .025, sun: [-35, 42], key: [-35, 42] });
  kit.room(S, { pool: [2.2, -.6], floor: 'wood', wall: -2.6, window: [3, 3, 1.1] });
  kit.shadows(S, { center: [-.8, .8, 0], radius: 5.5, soft: 2.2 });
  kit.dof(S, { aperture: 1 });
  kit.dust(S, { count: 600, area: [-5.5, -.4, .1, 3, -2.2, 2.5], tint: '#f4f8ff' });   // snowflakes on the outside half
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const add = (geo, mat, at, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); if (rot) m.rotation.set(...rot); S.world.add(m); return m; };

  // Outside: a snow drift over the left half, its edge where the wall is cut.
  const snowM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 n=normalize(wn); float f=fbm(wp.xz*1.3)*.6+noise(wp.xz*14.)*.4; gloss=.25; vec3 b=vec3(.86,.9,.96)*(.86+.18*f);
      vec3 c=shade(b,n,wp,0.)+vec3(.35,.5,.75)*.06; float spark=step(.985,hash(floor(wp.xz*160.)))*pow(max(dot(reflect(normalize(wp-camPos),n),keyDir),0.),4.);
      o=vec4(c+keyC*spark*1.5,1.); }`);
  const snowGeo = new THREE.BoxGeometry(9, .12, 7, 90, 1, 70), sp = snowGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) if (sp.getY(i) > 0) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, .06 + .05 * Math.sin(x * 1.7 + z * .9) * Math.sin(z * 2.1 - x * .4)); }
  snowGeo.computeVertexNormals();
  add(snowGeo, snowM, [-4.95, 0, .9]);

  // The cut wall: plaster on both faces, the section showing brick and insulation.
  const wallM = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o;
    void main(){ vec3 n=normalize(wn); vec3 b; if(abs(n.x)>.5){ float mot=fbm(wp.zy*.9)*.6+fbm(wp.zy*4.)*.4; b=vec3(.78,.73,.66)*(.84+.22*mot); }
      else { float layer=wp.x; vec2 t=vec2(wp.z/.24,wp.y/.075); t.x+=step(1.,mod(floor(t.y),2.))*.5; vec2 f=abs(fract(t)-.5); float mort=smoothstep(.42,.48,max(f.x,f.y));
        vec3 brick=mix(vec3(.5,.24,.16)*(.8+.3*hash(floor(t))),vec3(.6,.58,.54),mort); vec3 ins=vec3(.8,.72,.38)*(.8+.3*fbm(wp.zy*9.));
        b=abs(layer)<.09?brick:ins; if(abs(layer)>.15) b=vec3(.78,.73,.66); }
      vec3 c=shade(b,n,wp,0.); o=vec4(c,1.); }`);
  add(new THREE.BoxGeometry(.36, 3.2, 5.2), wallM, [-.2, 1.6, -.0]);
  // Outdoor unit casing (open on the front), fins, fan.
  const steel = kit.material(S, { tint: '#c9ccd0', kind: 'metal' }), dark = kit.material(S, { tint: '#2a2e33', kind: 'matte' });
  const copper = kit.material(S, { tint: '#b87a4b', kind: 'metal' }), brass = kit.material(S, { tint: '#c9a046', kind: 'metal' });
  add(kit.roundedBox(2.0, .08, 1.0, .03), steel, [-3.4, 1.52, -.25]);   // lid
  add(kit.roundedBox(2.0, .1, 1.0, .03), steel, [-3.4, .17, -.25]);     // base
  add(kit.roundedBox(.08, 1.4, 1.0, .03), steel, [-4.38, .85, -.25]);   // left side
  add(kit.roundedBox(2.0, 1.4, .06, .03), steel, [-3.4, .85, -.75]);    // back plate
  add(new THREE.CylinderGeometry(.08, .08, .06, 6), dark, [-4.0, .1, .1]); add(new THREE.CylinderGeometry(.08, .08, .06, 6), dark, [-2.8, .1, .1]);
  const fins = kit.field(S, { layout: Array.from({ length: 44 }, (_, i) => [-4.25 + i * (1.6 / 43), .24, -.42]), size: [.012, 1.22, .55], tint: '#b9c0c6' });
  fins.apply(() => ({}));
  const fan = new THREE.Group(); fan.position.set(-3.4, .85, -.7); S.world.add(fan);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(kit.roundedBox(.12, .5, .02, .01).translate(0, .25, 0), dark); b.rotation.z = i * Math.PI / 2; fan.add(b); }
  // Compressor (out of its case, on the snow in front), expansion valve on the return line.
  add(new THREE.CylinderGeometry(.24, .24, .62, 40), steel, [-2.05, .43, .62]);
  add(new THREE.SphereGeometry(.24, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), steel, [-2.05, .74, .62]);
  add(new THREE.CylinderGeometry(.09, .09, .22, 20), brass, [-1.15, .3, -.4], [0, 0, Math.PI / 2]);
  add(kit.roundedBox(.12, .12, .12, .02), brass, [-1.15, .42, -.4]);
  // Indoors: glass tank of water on a plinth.
  const tankX = 2.2;
  add(new THREE.CylinderGeometry(.5, .5, .08, 48), steel, [tankX, .04, 0]);
  add(new THREE.CylinderGeometry(.5, .5, .08, 48), steel, [tankX, 1.88, 0]);
  const water = kit.shader(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; uniform float warm;
    void main(){ vec3 n=normalize(wn); vec3 v=normalize(camPos-wp); float fr=pow(1.-abs(dot(n,v)),2.);
      float y=(wp.y-.08)/1.76; float fill=clamp((warm*1.35-(1.-y))*2.5,0.,1.);   // warm water collects at the top and grows down
      float sw=fbm(vec2(atan(wp.x-${tankX.toFixed(1)},wp.z)*2.,wp.y*3.-seconds*.4));
      vec3 cold=vec3(.03,.09,.12)*(.8+.4*sw), hot=vec3(1.,.46,.14)*(.55+.5*sw);
      vec3 c=mix(cold,hot,fill*warm); c+=fillC*fr*.08; o=vec4(c,.35+.4*fr+.25*fill*warm); }`, { warm: { value: 0 } }, { transparent: true, depthWrite: false });
  add(new THREE.CylinderGeometry(.44, .44, 1.76, 48), water, [tankX, .96, 0]).renderOrder = 2;
  add(new THREE.CylinderGeometry(.5, .5, 1.8, 48, 1, true), kit.material(S, { tint: '#bfd8e0', kind: 'glass' }), [tankX, .96, 0]);

  // The loop. Each segment is a copper pipe with a glowing core that reveals in its beat.
  const seg = (pts, tint) => {
    const P = pts.map(p => V(...p)), curve = new THREE.CatmullRomCurve3(P, false, 'catmullrom', .2);
    add(new THREE.TubeGeometry(curve, Math.max(48, pts.length * 20), .035, 10, false), copper, [0, 0, 0]);
    return kit.line(S, pts, { tint, width: .045 });
  };
  const evap = [[-2.55, .36, -.12]];   // inlet bottom right, serpentine up through the fins to the top left
  for (let r = 0; r < 5; r++) { const y = .42 + r * .24, x0 = r % 2 ? -4.3 : -2.55, x1 = r % 2 ? -2.55 : -4.3; evap.push([x0, y, -.12], [x1, y, -.12]); }
  const A = seg(evap.concat([[-4.42, 1.4, -.12], [-4.42, 1.66, .2], [-2.4, 1.66, .55], [-2.05, 1.1, .62], [-2.05, .8, .62]]), '#5aa8ff');
  const B = seg([[-2.05, .55, .62], [-1.75, .55, .62], [-1.3, 1.5, .5], [-.6, 1.62, .4], [.2, 1.62, .4], [1.2, 1.62, .35], [tankX - .2, 1.62, .1], [tankX, 1.5, 0]], '#ff8a3a');
  const helix = []; for (let i = 0; i <= 90; i++) { const a = i * .42, y = 1.48 - i * (1.2 / 90); helix.push([tankX + .3 * Math.cos(a), y, .3 * Math.sin(a)]); }
  const C = seg(helix, '#ffb066');
  const D = seg([[tankX + .3, .28, 0], [tankX + .1, .18, .4], [1.2, .2, -.35], [.2, .25, -.4], [-.6, .3, -.4], [-1.05, .3, -.4]], '#d9905a');
  const E = seg([[-1.25, .3, -.4], [-1.8, .3, -.35], [-2.3, .33, -.2], [-2.55, .36, -.12]], '#5aa8ff');

  const L = [0, 1, 2, 3].map(i => kit.label(S, o.labels?.[i], { size: 28, tint: S.pal.ink }));
  const rig = kit.shots(S, [
    { pos: [-1.6, 1.25, 2.9], look: [-4.3, .85, -.3], fov: 38, aperture: .55, focus: 3.3 },
    { pos: [-.75, 2.05, 3.7], look: [-2.35, .95, .1], fov: 40, via: [[-1.3, 1.6, 3.4]], ease: 'glide', aperture: .35, focus: 3.6 },
    { pos: [3.3, 1.85, 4.6], look: [.85, .95, -.2], fov: 38, via: [[.9, 2.3, 4.6]], ease: 'glide', aperture: .35, focus: 4.4 },
    { pos: [1.6, 4.2, 9.6], look: [-.7, .65, -.1], fov: 38, via: [[3.0, 2.8, 6.5]], ease: 'glide', aperture: .1, hold: .25 },
  ].slice(0, Math.max(1, spec.beats.length)));
  const caps = kit.captions(S, spec.beats), cue = kit.cues();

  return {
    enter() { cue.reset(); },
    update(state) {
      rig.pose(state);
      const p = i => state.p[i] ?? 0;
      const a = kit.smooth((p(0) - .15) / .7), b = kit.smooth((p(1) - .1) / .6), c = kit.smooth((p(2) - .1) / .6);
      const d = kit.smooth((p(3) - .05) / .4), e = kit.smooth((p(3) - .4) / .3);
      kit.tick(S, state, Math.max(b, c));
      A.set(a); B.set(b); C.set(c); D.set(d); E.set(e);
      water.uniforms.warm.value = kit.smooth((p(2) - .3) / .6);
      fan.rotation.z = state.t * (1.5 + 6 * a);
      const last = kit.smooth(p(3) * 2);
      const only = (k, nxt) => Math.max(k * (1 - kit.smooth(nxt * 3)), last);
      L[0].place([-3.4, 1.85, -.25], only(a, p(1)));
      L[1].place([-2.05, 1.08, .9], only(b, p(2)));
      L[2].place([tankX, 2.15, 0], only(c, p(3)));
      L[3].place([-1.0, .05, -.1], last);
      cue.update(state, [[a > .1, 'whoosh', { gain: .2 }], [b > .1, 'rise', { gain: .3 }], [c > .3, 'shimmer', { gain: .35 }], [e > .8, 'bell', { gain: .3 }]]);
      if (state.dt > 0) { ctx.audio.param('hum', .15 + .35 * b); ctx.audio.param('speed', .2 + .4 * e); }
      caps.update(state);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
