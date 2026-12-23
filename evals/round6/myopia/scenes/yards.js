// Two school yards of a hundred children each, from above. Left: the usual school day. Right: forty more minutes outside.
// After three years the dots that became short-sighted turn red. Beat 3 rings the difference. options: usual, outdoor (percent)
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });
  const A = o.usual ?? 39.5, B = o.outdoor ?? 30.4;
  const sheet = F.shader(`
    vec3 sheet(vec2 p){ vec3 c=MINT;
      /* beat 3: the two yards step back and the nine children step forward */
      vec2 all=p; p.y-=uDiff*700.;
      for(int s=0;s<2;s++){ float right=float(s); vec2 o=vec2(140.+right*930.,430.), size=vec2(710.,520.);
        float yard=rect(p-o-size*.5,size*.5+26.,40.); put(c,ink(yard),mix(mix(PAPER,WHITE,.4),YELLOW,right*.55)); put(c,line(yard,9.),INK);
        vec2 cell=size/vec2(10.,10.), g=floor((p-o)/cell);
        if(g.x>=0.&&g.x<10.&&g.y>=0.&&g.y<10.){ float idx=g.y*10.+g.x, rank=mod(idx*37.+11.,100.); vec2 q=p-o-(g+.5)*cell;
          float share=right<.5?uA:uB, fill=clamp(share*uRed-rank,0.,1.);
          float d=circle(q,20.);
          put(c,ink(d),BLUE); put(c,ink(max(d,q.x-(-20.+40.*fill)))*step(.001,fill),RED);
        } }
      vec2 b=p-vec2(1755.,985.); put(c,ink(circle(b,52.)),WHITE); put(c,line(circle(b,52.),8.),INK); put(c,ink(ngon(b,5.,21.)),INK);
      for(int i=0;i<5;i++){ float a=float(i)*TAU/5.; put(c,ink(seg(b,vec2(sin(a),-cos(a))*19.,vec2(sin(a),-cos(a))*50.,3.5)),INK); }
      for(int i=0;i<9;i++){ float f=float(i); float in_=ease((uDiff*13.-f)/4.); vec2 q=all-vec2(176.+f*196.,720.+(1.-in_)*600.);
        float head=circle(q-vec2(0.,-62.),70.), body=max(length((q-vec2(0.,110.))*vec2(.82,1.))-76.,q.y-112.);
        put(c,ink(min(head,body))*step(.01,in_),BLUE); put(c,line(min(head,body),9.)*step(.01,in_),INK); }
      return c; }`, { uniforms: { uA: A, uB: B, uRed: 0, uDiff: 0 } });
  const nine = F.print(sheet, 'nine children in every hundred', { x: 960, y: 970, size: 56, font: 'textMed', align: 'center' });
  const la = F.print(sheet, 'usual school day', { x: 140, y: 1020, size: 46, font: 'textMed' });
  const lb = F.print(sheet, '40 more minutes outside', { x: 1070, y: 1020, size: 46, font: 'textMed' });
  const a = F.print(sheet, '39.5 %', { x: 850, y: 320, size: 92, font: 'displayBold', align: 'right' }), b = F.print(sheet, '30.4 %', { x: 1780, y: 320, size: 92, font: 'displayBold', align: 'right' });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 0], maxWidth: 1400, size: 70 }), cues = kit.cues(), card = kit.card(S);
  kit.hero(S, () => ({ x: 120, y: 400, w: 1680, h: 580 }));
  return {
    portal: card.portal, enter() { cues.reset(); },
    update(s) {
      const c1 = flight.clock(s, 1), c2 = flight.clock(s, 2);
      const red = s.beat > 1 ? 1 : s.beat === 1 ? kit.clamp((c1 - .5) / 3) : 0;
      sheet.u.uRed.value = red; sheet.u.uDiff.value = s.beat === 2 ? kit.ease((c2 - .5) / 1.2) : 0;
      const stay = s.beat === 2 ? kit.clamp(1 - c2 * 3) : 1; a.show(red > .95 ? stay : 0); b.show(red > .95 ? stay : 0); la.show(stay); lb.show(stay); nine.show(s.beat === 2 && c2 > 1.8 ? 1 : 0);
      flight.update(s); kit.tick(S, s, 0);
      cues.update(s, [[s.beat === 1 && c1 > .6, 'tick', { gain: .5 }], [s.beat === 2 && c2 > .7, 'stamp', { gain: .5 }]]);
    },
    render(target, s) { kit.finish(S, target, s); },
  };
}
