// A hundred children and teenagers, one head each. All of them first, then the ones who are short-sighted.
// Beat 3 rings the share there was in 1990 and shows what has been added since, in yellow. options: now, then (of 100)
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });
  const N = Math.round(o.now ?? 36), T = Math.round(o.then ?? 24);
  const sheet = F.shader(`
    vec3 sheet(vec2 p){ vec3 c=PAPER;
      /* beat 3: the same hundred twice, 1990 on the left and 2023 on the right */
      for(int s=0;s<2;s++){ float then_=1.-float(s);
      vec2 o=mix(vec2(880.,86.),vec2(1060.-then_*940.,390.),uMark), cell=mix(vec2(96.,93.),vec2(74.,56.),uMark); if(s==0&&uMark<=0.) continue;
      o.x=mix(880.,o.x,uMark); vec2 g=floor((p-o)/cell);
      if(g.x>=0.&&g.x<10.&&g.y>=0.&&g.y<10.){
        float idx=g.y*10.+g.x, rank=mod(idx*37.+11.,100.);
        vec2 q=(p-o-(g+.5)*cell)/min(cell.x/96.,cell.y/93.);
        float born=ease((uIn*130.-rank*.9-(g.y)*3.)/14.);
        float count=then_>.5?uT0:uN; float red=ease((uRed*(uN+6.)-rank)/5.)*step(rank,count-.5);
        q/=max(born,.001);
        vec3 k=mix(BLUE,RED,red);
        float head=circle(q-vec2(0.,-14.),23.), body=max(length((q-vec2(0.,38.))*vec2(.82,1.))-31.,q.y-38.);
        float d=min(head,body);
        put(c,ink(d)*step(.01,born),k);
        float gl=min(abs(circle(q-vec2(-11.,-16.),9.5))-2.4, abs(circle(q-vec2(11.,-16.),9.5))-2.4); gl=min(gl,seg(q,vec2(-2.,-18.),vec2(2.,-18.),2.));
        put(c,ink(gl)*red*step(.6,red),WHITE);
      }
      }
      return c; }`, { uniforms: { uIn: 0, uRed: 0, uMark: 0, uN: N, uT0: T } });
  const y90 = F.print(sheet, '1990: 24', { x: 490, y: 975, size: 54, font: 'displayBold', align: 'center' }), y23 = F.print(sheet, '2023: 36', { x: 1430, y: 975, size: 54, font: 'displayBold', align: 'center' });
  const flight = F.flight(spec.beats, { sheets: [0, 0, 0], maxWidth: 700 }), cues = kit.cues(), card = kit.card(S);
  kit.hero(S, () => ({ x: 890, y: 90, w: 940, h: 920 }));
  return {
    portal: card.portal, enter() { cues.reset(); },
    update(s) {
      const c0 = flight.clock(s, 0), c1 = flight.clock(s, 1), c2 = flight.clock(s, 2);
      sheet.u.uIn.value = s.beat > 0 ? 1 : kit.clamp((c0 - .1) / 2);
      sheet.u.uRed.value = s.beat > 1 ? 1 : s.beat === 1 ? kit.clamp((c1 - .6) / 2.4) : 0;
      sheet.u.uMark.value = s.beat === 2 ? kit.smooth(kit.clamp((c2 - .5) / 1.2)) : 0;
      y90.show(s.beat === 2 && c2 > 1.4 ? 1 : 0); y23.show(s.beat === 2 && c2 > 1.4 ? 1 : 0);
      flight.update(s); kit.tick(S, s, 0);
      cues.update(s, [[s.beat === 1 && c1 > .7, 'tick', { gain: .5 }], [s.beat === 2 && c2 > .6, 'stamp', { gain: .5 }]]);
    },
    render(target, s) { kit.finish(S, target, s); },
  };
}
