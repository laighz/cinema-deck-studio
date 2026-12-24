// Flat print. Sheet 1: the whole U.S. as one field of ground, quiet, then three quarters of it shake. Sheet 2: fifty squares, thirty-seven jolt.
// The field is not a map; the sheet says so.
(ctx, spec) => {
  const { kit } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'swiss' });
  const land = F.shader(`vec3 sheet(vec2 p){ vec3 c=vec3(.93,.89,.80);
    float x0=0., x1=1920., y0=590., y1=1080.; float cut=x0+(x1-x0)*.75*ease(sat(uFront));
    float hit=step(p.x,cut)*step(.001,uFront);
    float amp=hit*(14.+10.*sin(p.x*.021))*uShake;
    vec2 q=p; q.y+=amp*sin(p.x*.09+T*26.)+hit*6.*sin(p.x*.033+2.);
    /* the jolt: for a moment the shaken ground throws itself up over the whole sheet, then settles */
    float up=hit*uSurge*(430.+110.*sin(p.x*.014+T*9.)+60.*sin(p.x*.047-T*17.));
    q.y+=up*sat((1080.-p.y)/300.);
    float d=rect(q-vec2(960.,900.),vec2(990.,310.),0.);
    float k=floor((q.y-y0)/68.+.02*sin(q.x*.01));
    vec3 quiet=mix(vec3(.16,.17,.19),vec3(.34,.33,.33),step(.5,fract(k*.5)));
    vec3 loud=mix(vec3(.80,.19,.10),vec3(.94,.42,.14),step(.5,fract(k*.5)));
    c=mix(c,vec3(.98,.70,.45),step(p.x,cut)*step(.001,uFront)); put(c,ink(d),hit>.5?loud:quiet);
    /* seismograph line over the ground: flat, then wild over the shaken part */
    float w=(2.5+hit*70.*uShake*(.4+.6*noise(vec2(p.x*.012,3.))))*sin(p.x*.085+T*14.)*(.35+.65*noise(vec2(p.x*.031,T*3.)));
    float ly=535.-w*.9; put(c,ink(abs(p.y-ly)-4.)*step(x0,p.x)*step(p.x,x1),INK);
    put(c,ink(rect(p-vec2(cut,815.),vec2(7.,330.),0.))*step(.001,uFront),INK);
    return c; }`, { uniforms: { uFront: 0, uShake: 0, uSurge: 0 } });
  const states = F.shader(`vec3 sheet(vec2 p){ vec3 c=vec3(.12,.13,.16);
    vec2 g=vec2(154.,116.); vec2 id=floor((p-vec2(190.,460.))/g); 
    if(id.x>=0.&&id.x<10.&&id.y>=0.&&id.y<5.){ float n=id.y*10.+id.x; float order=mod(n*23.+7.,50.); float on=step(order,36.5);
      float k=ease(sat((uOn*46.-order)/6.))*on; vec2 ctr=vec2(190.,460.)+(id+.5)*g+vec2(sin(T*30.+n)*9.,cos(T*27.+n*2.)*7.)*k*(1.-sat((uOn-.85)*8.))-vec2(0.,0.);
      float d=rect(p-ctr,vec2(66.,48.),6.); put(c,ink(d),mix(vec3(.30,.31,.34),vec3(.93,.36,.13),k)); }
    return c; }`, { uniforms: { uOn: 0 } });
  const label = F.print(land, 'THE WHOLE U.S. AS ONE FIELD  ·  NOT A MAP', { x: 120, y: 975, size: 40, c: 'white' });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 1], fly: 1.2 }), cue = kit.cues(), box = new ctx.THREE.Box3(new ctx.THREE.Vector3(-1, -1, 0), new ctx.THREE.Vector3(1, 1, 0));
  return {
    enter() { cue.reset(); },
    update(state) {
      const p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, front = kit.clamp((p1 - .08) / .4), t2 = flight.clock(state, 2);
      land.u.uFront.value = front; land.u.uShake.value = p1 > .08 ? 1 - .45 * kit.smooth(kit.clamp((p1 - .6) / .4)) : 0;
      land.u.uSurge.value = p1 > .2 && p1 < .72 ? Math.pow(Math.sin(Math.PI * (p1 - .2) / .52), 2) : 0;
      states.u.uOn.value = state.beat >= 2 ? kit.clamp((t2 - .1) / 2.4) : 0;
      label.show(1);
      flight.update(state); kit.tick(S, state, 0); cue.update(state, [[p1 > .1, 'rocks', { gain: .6 }], [p1 > .35, 'thud', { gain: .7 }], [state.beat >= 2 && t2 > .4, 'tick', { gain: .6 }], [state.beat >= 2 && t2 > 1.2, 'tick', { gain: .7, pitch: 1.2 }], [state.beat >= 2 && t2 > 2.2, 'thud', { gain: .6 }]]);
    },
    render(target, state) { kit.finish(S, target, state); },
  };
}
