// Template "poster": flat print graphics, one sheet per beat, each sheet waiting as a card on the one before (references/flat.md).
// Use it when the claim is a share, a ratio, a count or a rhythm. Every picture here proves its number: count the segments, measure
// the arms, count the matches, compare the rings. Replace the motifs with the picture of your claim and keep the grammar: one field
// colour per sheet, one hero shape, two to four colours on top, the headline printed on its sheet, something left to do after landing.
// options: share (0..1) of parts (segments of the slice) · ratio (long arm : short arm, 1..3) · used of total (matches) ·
//          rings [one width per year, 1 = average] · labels [one short label per sheet] · fields [field colour per sheet] ·
//          endless (true: from the last beat on the flight speeds up and never stops; needs a claim that repeats) ·
//          palette "bauhaus" | "swiss" | "editorial" | "night"
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: o.palette || 'bauhaus' });
  const fields = o.fields || ['sky', 'yellow', 'red', 'mint'], lab = i => o.labels?.[i] || '', C = name => name.toUpperCase();
  const share = Number.isFinite(o.share) ? o.share : .25, parts = Math.min(24, o.parts || 12), ratio = Math.min(3, Math.max(1, o.ratio || 2)), total = Math.min(30, o.total || 14), used = Math.min(total, o.used ?? 9);
  const rings = (o.rings || [1, 1.1, .9, 1.2, 1, .45, .4, .6, 1.1, 1.3, 1]).slice(0, 24), edge = [0]; rings.forEach(v => edge.push(edge.at(-1) + v));

  // 1 a share of a whole: a slice of orange; the segments that count turn red one by one, then the piece is pulled out
  const slice = F.shader(`vec4 orange(vec2 q,float lit){ float l=length(q), s=TAU/uParts, i=floor(mod(atan(q.y,q.x)+PI*.5,TAU)/s), mid=(i+.5)*s-PI*.5; vec3 c=mix(ORANGE,RED,.12);
        put(c,ink(l-330.),WHITE); float d=max(sector(q,mid-s*.5,mid+s*.5)+7.,max(l-304.,46.-l));
        // the flesh: small drops that point to the middle
        vec2 g=vec2((atan(q.y,q.x)-mid)*l/15.,l/34.+h1(i)); g.y+=.5*mod(floor(g.x+.5),2.); vec2 f=vec2(g.x-floor(g.x+.5),fract(g.y)-.5);
        vec3 k=mix(mix(WHITE,ORANGE,.62),RED,i<lit?ease(.2+i*.14,.7+i*.14,T):0.); put(c,ink(d),k); put(c,ink(max(length(f*vec2(15.,20.))-5.2,d+7.))*.5*step(60.,l),mix(k,WHITE,.55)); return vec4(c,ink(l-352.)); }
      vec3 sheet(vec2 p){ vec3 c=${C(fields[0])}; float n=floor(uShare*uParts+.5), a=n/uParts*TAU, go=n<uParts?ease(.5+n*.14,1.5+n*.14,T):0.; vec2 q=p-vec2(570.,700.), out_=vec2(sin(a*.5),-cos(a*.5))*74.*go;
        float cut=n<.5?1.:n>uParts-.5?-1.:sector(q,-PI*.5,a-PI*.5); vec4 k=orange(q,n); put(c,k.a*ink(-cut),k.rgb);   // the slice without its piece
        k=orange(q-out_,n); put(c,k.a*ink(n<.5?1e3:n>uParts-.5?-1e3:sector(q-out_,-PI*.5,a-PI*.5)),k.rgb); return c; }`, { uniforms: { uShare: share, uParts: parts }, slot: { x: 1150, y: 480, w: 640, tilt: -.035 } });
  if (lab(0)) F.print(slice, lab(0), { x: 1132, y: 940, size: 40 });

  // 2 a ratio: a lever. The small weight walks out until the beam is level: only then the arms stand at the ratio
  F.poster((d, t) => { d.field(fields[1]); const g = d.ctx, arm = 330, long = arm * ratio, walk = d.k(.2, 1.9), out = long * (.42 + .58 * walk), tilt = -.17 * (1 - out / long) / .58, x = 640, y = 812, small = 118, big = small * Math.sqrt(ratio);
    d.rect(0, 960, 1920, 120, 'ink'); d.line(x, y, x - 92, 960, 'ink', { lw: 26 }); d.line(x, y, x + 92, 960, 'ink', { lw: 26 });
    d.save(); g.translate(x, y); g.rotate(tilt); d.rect(-arm - 110, -15, arm + long + 220, 30, 'blue', { r: 15 });
    for (let k = -1; k <= ratio + .001; k++) if (k) d.rect(k * arm - 4, -15, 8, 30, 'white');   // one mark per short arm: the ratio can be counted
    d.rect(-arm - big / 2, -15 - big, big, big, 'red'); d.rect(out - small / 2, -15 - small, small, small, 'ink'); d.restore();
    d.circle(x, y, 34, 'white', { stroke: 'ink', lw: 12 }); d.text(lab(1), x, 1036, { size: 40, font: 'textMed', c: 'white', align: 'center' });
  }, { slot: { x: 1270, y: 330, w: 520, tilt: .03 } });

  // 3 a count: matches in a row, the flame walks along and stops at the number
  F.poster((d, t) => { d.field(fields[2]); const g = d.ctx, gap = 1080 / total, at = used * d.k(.2, .2 + .14 * used + .5), hot = at < used - .01 && t > 0;
    for (let i = 0; i < total; i++) { const x = 150 + gap * (i + .5), burnt = clampTo(at - i), top = 470 + 210 * burnt, lean = burnt * (.42 + .16 * Math.sin(i * 2.3)) * gap;
      g.globalAlpha = 1; g.lineCap = 'round'; g.lineWidth = Math.min(20, gap * .3); g.strokeStyle = d.P.white; g.beginPath(); g.moveTo(x, 960); g.lineTo(x, top + 40); g.stroke();
      if (burnt > 0) { g.strokeStyle = d.P.ink; g.beginPath(); g.moveTo(x, top + 70); g.quadraticCurveTo(x, top + 10, x + lean, top - 24); g.stroke(); }
      if (burnt < 1) d.ctx.beginPath(), g.fillStyle = d.P.ink, g.ellipse(x, 486 + 210 * burnt, Math.min(21, gap * .33), 32 * (1 - burnt) + .01, 0, 0, 7), g.fill();
      if (hot && i === Math.floor(at)) { const f = 1 + .12 * Math.sin(t * 19); g.fillStyle = d.P.yellow; g.beginPath(); g.moveTo(x - 26, top + 6); g.quadraticCurveTo(x - 30, top - 50, x, top - 118 * f); g.quadraticCurveTo(x + 30, top - 50, x + 26, top + 6); g.quadraticCurveTo(x, top + 34, x - 26, top + 6); g.fill(); } }
    d.rect(0, 960, 1920, 120, 'ink'); d.text(lab(2), 150, 1036, { size: 40, font: 'textMed', c: 'white' });
  }, { slot: { x: 1330, y: 560, w: 460, tilt: -.04 } });
  function clampTo(v) { return Math.max(0, Math.min(1, v)); }

  // 4 years: rings of a trunk grow one by one, each as wide as its value; thin rings are lean years
  const trunk = F.shader(`vec3 sheet(vec2 p){ vec3 c=${C(fields[3])}; vec2 q=p-vec2(1180.,690.); float a=atan(q.y,q.x), l=length(q)*(1.+.035*(noise(vec2(cos(a),sin(a))*1.7+4.)-.5)+.012*(noise(vec2(cos(a),sin(a))*7.+9.)-.5));
      float grown=ease(.15,2.4,T), R=330.*(.16+.84*grown); put(c,ink(l-R-22.),INK); put(c,ink(l-R),mix(WHITE,ORANGE,.34));
      for(int i=1;i<uEdge_.length();i++){ float e=uEdge_[i]*330.; if(e>R+1.) break; float w=(uEdge_[i]-uEdge_[i-1])*330.; put(c,line(l-e+5.,10.)*.95,mix(RED,INK,.35)); }
      put(c,ink(l-9.),INK); put(c,ink(max(abs(turn(q,2.5).y)-1.5-3.*l/330.,max(l-300.*grown,-turn(q,2.5).x)))*.9,INK); return c; }`, { uniforms: { uEdge_: edge.map(v => v / edge.at(-1)) }, slot: o.endless ? { x: 170, y: 520, w: 520, tilt: .035 } : null });
  if (lab(3) && !o.endless) F.print(trunk, lab(3), { x: 130, y: 980, size: 40 });

  const heroes = [{ x: 215, y: 345, w: 710, h: 710 }, { x: 200, y: 600, w: 1300, h: 380 }, { x: 150, y: 400, w: 1080, h: 560 }, { x: 830, y: 340, w: 700, h: 700 }];
  const flight = F.flight(spec.beats, { endless: o.endless ? { speed: .55, ramp: 3 } : null }), cue = kit.cues(), frame = kit.card(S); let now = 0; kit.hero(S, () => heroes[Math.min(3, now)]);
  return {
    enter() { cue.reset(); },
    update(state) { now = state.beat; flight.update(state); kit.tick(S, state, 0);
      cue.update(state, spec.beats.map((b, i) => [i > 0 && state.beat === i && flight.time(state, i) > .3, 'whoosh', { gain: .4 }])); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
