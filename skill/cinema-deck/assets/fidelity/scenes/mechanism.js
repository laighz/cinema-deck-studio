// Template "mechanism": a machine that proves a ratio (references/flat.md). Here a sewing machine seen from inside: one turn of
// the hand wheel makes as many stitches as its teeth say, and the stitches stay on the cloth, so the room can count them.
// Everything is geared for real: the wheels mesh, the rod keeps its length, the cloth only moves while the needle is up.
// Use it for "one of these causes n of those" and for anything that runs in step. Keep the rule, change the machine: cause on one
// side, effect on the other, one chain of parts between them, and a trace of the effect that can be counted.
// Two sheets: the machine has one beat, then the camera flies down to the cloth, and there the trace alone fills the frame. A machine that
// stands in the same picture for three beats is a still with changing words.
// options: teeth [hand wheel, small wheel] (their ratio is the claim) · turns [turns of the hand wheel made in each beat] ·
//          labels [[one cause, many causes], [one result, many results]] · field, machine, cloth (palette names) · palette
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: o.palette || 'bauhaus' });
  const [n1, n2] = o.teeth || [48, 12], ratio = n1 / n2, turns = spec.beats.map((b, i) => o.turns?.[i] ?? (i ? 2 : 1)), labels = o.labels || [['turn', 'turns'], ['stitch', 'stitches']], C = (name, or) => (name || or).toUpperCase();
  const r1 = 212, r2 = r1 / ratio, X = 1300, Y = 580;   // the needle's line; the small wheel sits on it
  const all = Math.ceil(turns.reduce((a, b) => a + b, 0)), tally = Number.isInteger(ratio) && ratio <= 8 && all <= 8, row = Math.min(40, 176 / all);   // the proof: one row per turn, the cause on the left, what it made on the right
  const sheet = F.shader(`
    float feed(float n){ float m=n+.5, i=floor(m); return i+ease(.28,.72,m-i)-.5; }   // the cloth moves on while the needle is up
    vec3 sheet(vec2 p){ vec3 c=FIELD; vec2 A=vec2(${(X - r1 - r2).toFixed(1)},${Y}.), B=vec2(${X}.,${Y}.); float a=uTurn*TAU, b=meshed(a,uN1,uN2,0.), n=uTurn*uN1/uN2, crankA=n*TAU-PI*.5;
      // bed and cloth: the seam is the count
      put(c,ink(960.-p.y),INK); float cloth=max(abs(p.y-930.-3.*sin(p.x*.011+feed(n)*.9))-31.,-1e4); put(c,ink(cloth),CLOTH); put(c,line(cloth+9.,3.)*.55*dash(p.x+feed(n)*uPitch,26.,.6),WHITE);
      float u=(p.x-${X}.)/uPitch+feed(n), k=floor(u+1.47), made=floor(n+.5+1e-4), y=924.+3.*sin(p.x*.011+feed(n)*.9);   // u: place on the cloth, one stitch per unit
      vec2 q=vec2((u-k+.97)*uPitch,p.y-y); if(k>=1.&&k<=made) put(c,ink(seg(q,vec2(-.33*uPitch,0.),vec2(.33*uPitch,0.),7.)),WHITE);
      // the needle bar in its guide, the needle, the thread to the last stitch
      float bar=${Y}.+crank(crankA-PI*.5,58.,170.), tip=bar+150.; vec2 e=p-vec2(${X}.,0.);
      put(c,ink(rect(p-vec2(${X}.,882.),vec2(70.,8.),8.)),INK); put(c,ink(rect(e-vec2(0.,tip-60.),vec2(4.5,40.),0.)),INK); put(c,ink(max(abs(e.x)-4.5+max(0.,(p.y-tip+26.)*.17),abs(p.y-tip+40.)-40.)),INK); put(c,ink(rect(e-vec2(0.,tip-44.),vec2(1.8,8.),1.8)),FIELD);
      float hx=${X}.-(feed(n)-made+.5)*uPitch; if(made>=1.) put(c,line(seg(p,vec2(${X}.,tip-44.),vec2(min(hx,${X}.),924.),0.),4.)*step(tip,924.),WHITE);
      put(c,ink(rect(e-vec2(0.,bar+16.),vec2(17.,46.),8.)),MACHINE); put(c,ink(rect(e-vec2(0.,792.),vec2(46.,22.),6.)),INK); put(c,ink(rect(e-vec2(0.,792.),vec2(17.,24.),0.)),MACHINE);
      // the hand wheel, one mark on it, and the ring that closes with every full turn
      vec2 d=p-A; float l=length(d); put(c,line(l-${r1 + 40}.,3.)*.5,INK); float at=mod(atan(d.y,d.x)+PI*.5,TAU)/TAU, now=uTurn<=0.?0.:uTurn-ceil(uTurn-1e-4)+1.; put(c,line(l-${r1 + 40}.,15.)*step(at,now),RED);
      put(c,ink(cog(d,uN1,${r1}.,a)),MACHINE); vec2 w=turn(d,a+PI*.2); float hole=1e4; for(int i=0;i<5;i++){ float g=(float(i)+.5)*TAU/5.; hole=min(hole,length(w-vec2(cos(g),sin(g))*122.)-42.); } put(c,ink(hole),FIELD);
      put(c,ink(l-48.),INK); vec2 h=turn(d,a-PI*.5); put(c,ink(seg(h,vec2(0.),vec2(174.,0.),17.)),INK); put(c,ink(circle(h-vec2(174.,0.),34.)),YELLOWISH); put(c,line(circle(h-vec2(174.,0.),34.),8.),INK); put(c,ink(l-16.),WHITE);
      // the small wheel, its pin and the rod that turns turning into up and down
      vec2 s=p-B; put(c,ink(cog(s,uN2,${r2.toFixed(3)},b)),RED); put(c,line(cog(s,uN2,${r2.toFixed(3)},b),4.),INK);
      vec2 pin=B+vec2(cos(crankA),sin(crankA))*58.; put(c,ink(seg(p,B,pin,17.)),INK); put(c,ink(seg(p,pin,vec2(${X}.,bar),11.)),WHITE); put(c,line(seg(p,pin,vec2(${X}.,bar),11.),5.),INK); put(c,ink(circle(p-pin,13.)),INK); put(c,ink(circle(p-vec2(${X}.,bar),13.)),INK); put(c,ink(length(s)-9.),WHITE);
      ${tally ? `for(int i=0;i<${all};i++){ float f=float(i), ty=${(716 + row / 2).toFixed(1)}+f*${row.toFixed(1)}; if(uTurn>f+.999) put(c,ink(length(p-vec2(352.,ty))-${(row * .3).toFixed(1)}),MACHINE); for(int j=0;j<${ratio};j++) if(made>f*${ratio}.+float(j)+.5) put(c,ink(seg(p,vec2(1512.+float(j)*46.,ty),vec2(1538.+float(j)*46.,ty),${(row * .16).toFixed(1)})),RED); }` : ''}
      return c; }`.replace(/\bFIELD\b/g, C(o.field, 'pink')).replace(/\bMACHINE\b/g, C(o.machine, 'blue')).replace(/\bCLOTH\b/g, C(o.cloth, 'green')).replace(/\bYELLOWISH\b/g, C(o.knob, 'yellow')),
    { uniforms: { uTurn: 0, uN1: n1, uN2: n2, uPitch: o.pitch || 118 }, ...(tally && spec.beats.length > 1 ? { slot: { x: 70, y: 846, w: 236, tilt: -.05 } } : {}) });
  // the second sheet: the cloth from above, one row per turn, one stitch per tooth of the ratio
  const line0 = 400, step = Math.min(250, 640 / all), dx = 1290 / ratio, seam = tally && spec.beats.length > 1 && F.shader(`
    vec3 sheet(vec2 p){ vec3 c=CLOTH; float edge=min(min(p.x-34.,1886.-p.x),min(p.y-34.,1046.-p.y)); put(c,.6*line(edge,4.)*dash(p.x+p.y,30.,.6),WHITE);
      float made=floor(uTurn*${ratio.toFixed(1)}+.5+1e-4);
      for(int i=0;i<${all};i++){ float f=float(i), y=${(line0 + step / 2).toFixed(1)}+f*${step.toFixed(1)}, r=${(step * .33).toFixed(1)}, g=clamp(uTurn-f,0.,1.); vec2 q=p-vec2(300.,y);
        put(c,.35*line(length(q)-r-13.,3.),INK); if(uTurn>f){ put(c,line(length(q)-r-13.,11.)*step(mod(atan(q.y,q.x)+PI*.5,TAU)/TAU,g>=1.?1.1:g),RED); put(c,ink(cog(q,24.,r-9.,g*TAU)),MACHINE); vec2 h=turn(q,g*TAU-PI*.5); put(c,ink(seg(h,vec2(0.),vec2(r-26.,0.),8.)),INK); put(c,ink(circle(h-vec2(r-26.,0.),15.)),YELLOWISH); }
        for(int j=0;j<${ratio};j++){ float x=520.+(float(j)+.5)*${dx.toFixed(1)}, up=f*${ratio}.+float(j)+.5; vec2 a=vec2(x-${(dx * .35).toFixed(1)},y), b=vec2(x+${(dx * .35).toFixed(1)},y); put(c,ink(length(p-a+vec2(16.,0.))-5.),INK); put(c,ink(length(p-b-vec2(16.,0.))-5.),INK);
          if(made>up){ put(c,.3*(1.-smoothstep(-6.,14.,seg(p-vec2(5.,9.),a,b,19.))),INK); put(c,ink(seg(p,a,b,19.)),WHITE); put(c,.22*line(mod(p.x+p.y*1.4,26.)-13.,5.)*ink(seg(p,a,b,15.)),INK); } } }
      return c; }`.replace(/\bMACHINE\b/g, C(o.machine, 'blue')).replace(/\bCLOTH\b/g, C(o.cloth, 'green')).replace(/\bYELLOWISH\b/g, C(o.knob, 'yellow')), { uniforms: { uTurn: 0 } });
  const count = (label, x, y, align) => { const n = F.print(sheet, '0', { x, y, size: 150, font: 'displayBold', align }), t = F.print(sheet, label[1], { x: x + 6, y: y + 160, size: 36, align }), put = (b, s) => { if (b.text !== s) { b.set(s); b.show(1, { style: 'fade' }); } }; return v => { put(n, String(v)); put(t, label[v === 1 ? 0 : 1]); }; };
  const cause = count(labels[0], 330, 500, 'left'), effect = count(labels[1], 1500, 500, 'left');
  const flight = F.flight(spec.beats, { sheets: spec.beats.map((b, i) => seam ? Math.min(i, 1) : 0), maxWidth: 1100 }), cue = kit.cues(), frame = kit.card(S); let onCloth = false; kit.hero(S, () => onCloth ? { x: 190, y: line0, w: 1620, h: step * all } : { x: X - 2 * r1 - r2 - 60, y: Y - r1 - 60, w: 2 * r1 + r2 + 160, h: 640 });
  const turned = state => turns.reduce((sum, n, i) => sum + (i <= state.beat ? n * kit.ease((flight.clock(state, i) - .5) / Math.max(1.6, (spec.beats[i].seconds ?? 4) - flight.landing(i) - 1.1)) : 0), 0);
  let last = 0;
  return {
    enter() { cue.reset(); last = 0; },
    update(state) { const at = turned(state); sheet.u.uTurn.value = seam ? Math.min(at, turns[0]) : at; if (seam) { seam.u.uTurn.value = Math.max(at, turns[0] * (state.beat ? 1 : Math.floor(at / turns[0]))); onCloth = state.beat > 0; } const made = Math.floor(at * ratio + .5 + 1e-4); cause(Math.floor(sheet.u.uTurn.value + 1e-3)); effect(seam ? Math.min(made, Math.round(turns[0] * ratio)) : made); flight.update(state); kit.tick(S, state, 0);
      if (made > last && state.dt > 0 && state.dir > 0 && !ctx.headless && !ctx.audio.quiet) ctx.sfx('click', { gain: .35, pitch: 1 + .06 * (made % 2) }); last = made; },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
