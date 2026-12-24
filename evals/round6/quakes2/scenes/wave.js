// A seismograph sheet: one pen, three magnitudes, one baseline, drawn to the same scale. Each step up in magnitude is ten times
// the amplitude on paper (USGS), so the wiggles are 6, 60 and 600 units tall. The shape of the wiggle itself is invented.
(ctx, spec) => {
  const { kit } = ctx, { clamp, smooth } = kit;
  const S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: { paper: '#efe6d2', ink: '#17202c', red: '#c8361d', grey: '#8d8a80' } });
  const sheet = F.shader(`
    float wig(float x){ return sin(x*.21)*.55+sin(x*.093+1.3)*.3+sin(x*.47+.6)*.22; }
    float tr(float x){ float a=0.; a=max(a,6.*smoothstep(170.,250.,x)*smoothstep(560.,330.,x)); a=max(a,60.*smoothstep(650.,730.,x)*smoothstep(1100.,830.,x)); a=max(a,600.*smoothstep(1190.,1330.,x)*smoothstep(1800.,1450.,x)); return 720.-a*wig(x)/.98; }
    vec3 sheet(vec2 p){ vec3 c=PAPER;
      vec2 g=abs(fract(p/60.-.5)-.5)*60.; c=mix(c,GREY,max(ink(g.x-.6),ink(g.y-.6))*.22);
      vec2 G=abs(fract(p/600.-.5)-.5)*600.; c=mix(c,GREY,max(ink(G.x-1.4),ink(G.y-1.4))*.3);
      put(c,ink(abs(p.y-720.)-1.),GREY);
      if(p.x<uPen+40.){ float d=1e5; float w=max(U*1.3,3.2);
        for(int i=-7;i<=7;i++){ float x0=p.x+float(i)*w*.5, x1=x0+w*.5; if(x0>uPen) break; x1=min(x1,uPen); d=min(d,seg(p,vec2(x0,tr(x0)),vec2(x1,tr(x1)),0.)); }
        vec3 col=p.x>1150.?RED:INK; put(c,ink(d-2.2-U*.6),col); }
      vec2 tip=vec2(uPen,tr(uPen)); put(c,ink(circle(p-tip,9.)),RED); put(c,ink(seg(p,tip,tip+vec2(190.,-70.),3.)),INK);
      return c; }`, { uniforms: { uPen: 100 } });
  const five = F.print(sheet, 'magnitude 5', { x: 250, y: 745, size: 44, font: 'textBold', c: 'ink' }), six = F.print(sheet, 'magnitude 6', { x: 770, y: 800, size: 44, font: 'textBold', c: 'ink' }), seven = F.print(sheet, 'magnitude 7', { x: 1160, y: 980, size: 58, font: 'textBold', c: 'red', align: 'right' });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 0], views: [{ x: 420, y: 640, k: .42 }, { x: 890, y: 700, k: .38 }, { x: 860, y: 560, k: 1.25 }] });
  const cues = kit.cues(); let beat = 0;
  const frame = (v, x0, y0, x1, y1) => { const s = 1 / v[2]; return { x: 960 + (x0 - v[0]) * s, y: 540 + (y0 - v[1]) * s, w: (x1 - x0) * s, h: (y1 - y0) * s }; };
  kit.hero(S, () => beat === 0 ? frame([420, 640, .42], 200, 700, 620, 740) : beat === 1 ? frame([890, 700, .38], 650, 650, 1120, 790) : frame([860, 560, 1.25], 1190, 140, 1780, 1180));
  return {
    enter() { cues.reset(); },
    update(state) {
      const p = i => state.p[i] ?? 0, run = (i, a, b) => a + (b - a) * clamp((p(i) - .08) / .66);
      sheet.u.uPen.value = state.beat === 0 ? run(0, 100, 620) : state.beat === 1 ? run(1, 620, 1140) : run(2, 1140, 1850);
      five.show(smooth(clamp(p(0) * 3 - 1.4)), { style: 'fade' }); six.show(smooth(clamp(p(1) * 3 - 1.4)), { style: 'fade' }); seven.show(smooth(clamp(p(2) * 3 - 2)), { style: 'fade' });
      beat = state.beat; flight.update(state);
      cues.update(state, [[p(0) > .2, 'write', { gain: .4 }], [p(1) > .25, 'write', { gain: .6 }], [p(2) > .2, 'write', { gain: .8 }], [p(2) > .45, 'sub', { gain: .7 }]]);
    },
    render(target, state) { kit.tick(S, state); kit.finish(S, target, state); },
  };
}
