// Template "breakout": a chart that does not fit on its page (references/flat.md). The chart is a printed sheet on a wall. The
// line is drawn to scale; when a value is higher than the page, the line runs over the edge and up the wall, and the camera has
// to follow it. The last beat steps back: the page is small at the foot of its own line, and sheet after sheet is laid on top of it
// until the line has paper behind it again: so many pages high.
// The scale never changes on the way: the marks on the wall count on in the steps of the printed axis.
// Use it only when the last value is at least three times the axis; below that a plain chart says it better.
// options: points [[label, value], ...] every value from the ledger ("@id") · axis: value at the top of the printed axis ·
//          inside: how many points fit on the page (drawn in beat 1) · title: headline of the printed chart · unit: text after the
//          last value · illustration: true prints "Illustration" on the page (needed when the line is not data) · field, ink of the line
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: o.palette || 'bauhaus' });
  const pts = (o.points || [['1', 2], ['2', 4], ['3', 9], ['4', 21], ['5', 48], ['6', 110]]).slice(0, 16).map(([l, v]) => [String(l), +v]), vals = pts.map(p => p[1]), top = Math.max(...vals);
  const inside = o.inside || Math.max(1, pts.length - 2), nice = v => { const e = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map(k => k * e).find(k => k >= v); }, axis = o.axis || nice(Math.max(...vals.slice(0, inside)) * 1.05);
  const page = { x: 330, y: 372, w: 1290, h: 640 }, base = 916, high = 420, x0 = 470, x1 = 1500, years = pts.map(p => parseFloat(p[0])), real = years.every((v, i) => Number.isFinite(v) && (!i || v > years[i - 1]));
  const X = i => x0 + 40 + (x1 - x0 - 80) * (real && years.length > 1 ? (years[i] - years[0]) / (years.at(-1) - years[0]) : i / Math.max(1, pts.length - 1)), Y = v => base - v / axis * high, P = pts.map((p, i) => ({ x: X(i), y: Y(p[1]) }));
  const steps = Math.min(40, Math.ceil(top / axis)), say = v => v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  const sheet = F.shader(`vec3 sheet(vec2 p){ vec3 c=FIELD; vec2 m=vec2(${page.x + page.w / 2}.,${page.y + page.h / 2}.), b=vec2(${page.w / 2}.,${page.h / 2}.);
      // sheets of the same page, one above the other, as many as the line needs
      { float k=floor((${page.y}.-p.y)/${high}.), f=clamp(uPages-k,0.,1.); if(k>=0.&&f>0.){ vec2 m2=vec2(${page.x + page.w / 2}.,${page.y}.-(k+.5)*${high}.-(1.-f)*160.), h2=vec2(${page.w / 2}.,${high / 2}.-7.); float s=rect(p-m2,h2,0.); put(c,.16*f*(1.-smoothstep(-8.,16.,rect(p-m2-vec2(12.,14.),h2,0.))),INK); put(c,f*ink(s),mix(WHITE,FIELD,.12+.1*mod(k,2.))); } }
      // the marks on the wall go on where the printed axis ends
      float v=(${base}.-p.y)/${high}., k=floor(v+.5); if(k>1.5&&k<=${steps}.5) put(c,line((v-k)*${high}.,max(3.,1.6*U))*.55*dash(p.x,26.*max(1.,U),.55)*step(uFrom,p.x)*step(p.x,${page.x + page.w}.),INK);
      put(c,.22*(1.-smoothstep(-10.,10.,rect(p-m-vec2(14.,18.),b,0.))),INK); float d=rect(p-m,b,0.); put(c,ink(d),WHITE);
      if(d<0.){ for(int i=0;i<5;i++) put(c,line(p.y-${base}.+float(i)*${high / 4}.,i==0?5.:2.)*(i==0?1.:.3)*step(${x0}.,p.x)*step(p.x,${x1}.),INK); }
      // the line: straight from value to value, drawn up to uTip
      float w=max(7.,3.4*U), e=1e6; vec2 tip=uP[0].xy; for(int i=1;i<uP.length();i++){ float f=clamp(uTip-float(i-1),0.,1.); if(f<=0.) break; vec2 q=mix(uP[i-1].xy,uP[i].xy,f); e=min(e,seg(p,uP[i-1].xy,q,w)); tip=q; }
      put(c,ink(e),LINE); for(int i=0;i<uP.length();i++) if(uTip>=float(i)-.001) put(c,ink(length(p-uP[i].xy)-w*1.7),LINE);
      put(c,ink(length(p-tip)-w*2.3),LINE); put(c,ink(length(p-tip)-w*1.05),WHITE); return c; }`.replace(/\bFIELD\b/g, (o.field || 'mint').toUpperCase()).replace(/\bLINE\b/g, (o.ink || 'red').toUpperCase()),
    { uniforms: { uTip: 0, uFrom: 0, uPages: 0, uP: P.map(p => new ctx.THREE.Vector2(p.x, p.y)) } });
  if (o.title) F.print(sheet, o.title, { x: page.x + 46, y: page.y + 34, size: 34, font: 'textBold' });
  if (o.illustration) F.print(sheet, 'Illustration', { x: page.x + page.w - 46, y: page.y + 40, size: 28, align: 'right' });
  F.print(sheet, say(axis), { x: x0 - 22, y: base - high, size: 28, align: 'right', valign: 'middle' }); F.print(sheet, '0', { x: x0 - 22, y: base, size: 28, align: 'right', valign: 'middle' });
  pts.forEach((p, i) => { if (pts.length < 9 || i % 2 === 0 || i === pts.length - 1) F.print(sheet, p[0], { x: P[i].x, y: base + 24, size: 28, align: 'center' }); });
  const marks = []; for (let k = 2; k <= steps; k++) marks.push([F.print(sheet, say(axis * k), { x: page.x + page.w + 26, y: base - k * high, size: 34, valign: 'middle' }), k]);
  const end = P.at(-1), all = Math.max(1.25, (page.y + page.h + 90 - end.y) / 720),   // the tip stands under the headline
     wide = { x: end.x - 1920 * all * .22, y: page.y + page.h + 90 - 540 * all, k: all };
  const views = [undefined, { x: 960, y: Math.min(540, end.y + 170), k: 1 }, wide].map(v => v || { x: 960, y: 540, k: 1 });
  const tag = F.print(sheet, say(vals.at(-1)) + (o.unit ? ' ' + o.unit : ''), { x: end.x - 46, y: end.y, size: 92, font: 'displayBold', align: 'right', valign: 'middle', c: o.ink || 'red' });
  const sec = i => spec.beats[i]?.seconds ?? 4, tipAt = (state, back) => { const t0 = flight.time(state, 0) - back, t1 = spec.beats.length > 1 ? flight.time(state, 1) - back : 0;
    const flat = (inside - 1) * kit.ease((t0 - .5) / (sec(0) * .6)), rise = kit.ease((t1 - .15) / (sec(1) * .72)); if (rise <= 0) return flat;   // the second part runs evenly along the wall, not along the axis
    const from = P[inside - 1].y, y = from + (end.y - from) * rise; for (let i = inside; i < P.length; i++) if (y >= P[i].y || i === P.length - 1) return i - 1 + (P[i - 1].y - y) / Math.max(1e-6, P[i - 1].y - P[i].y); return flat; };
  const tipY = u => { const i = Math.min(P.length - 2, Math.floor(u)); return P[i].y + (P[i + 1].y - P[i].y) * (u - i); };
  const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0), views: spec.beats.map((b, i) => views[Math.min(i, 2)]), move: 3.6, maxWidth: 1100, camera: (state, back) => {
    const v = { x: 960, y: Math.min(540, tipY(tipAt(state, back)) + 170 + 240 * (1 - kit.ease((spec.beats.length > 1 ? flight.time(state, 1) - back : 0) / 1.4))), k: 1 }; if (spec.beats.length < 3) return v; const u = kit.ease((flight.time(state, 2) - back) / Math.min(3.4, sec(2) * .66));
    return { x: v.x + (wide.x - v.x) * u, y: v.y + 540 + (wide.y + 540 * wide.k - v.y - 540) * u - 540 * wide.k ** u, k: wide.k ** u }; } });
  const cue = kit.cues(), frame = kit.card(S); kit.hero(S, () => ({ x: page.x, y: page.y, w: page.w, h: page.h })); let mood = 0;
  return {
    enter() { cue.reset(); },
    update(state) { const u = tipAt(state, 0); sheet.u.uTip.value = u; if (spec.beats.length > 2) { const t2 = flight.time(state, 2), n = Math.max(1, Math.round((page.y - end.y) / high)); sheet.u.uPages.value = state.beat >= 2 ? n * kit.clamp((t2 - 2.2) / Math.max(1.2, sec(2) - 3.4)) : 0; } flight.update(state); const K = F.pan[0].k; sheet.u.uFrom.value = Math.max(page.x, page.x + page.w - 170 * K); mood = u > P.length - 1.02 ? 1 : 0;
      tag.scale = Math.max(1, K * .85); { const beside = kit.ease(sheet.u.uPages.value * 1.2), at = end.x - 46 * Math.max(1, K); tag.x = at + (page.x - 40 * K - at) * beside; }   // the stack of pages pushes the number out to its side
      tag.show(kit.ease((u - (P.length - 1.25)) / .25), { style: 'fade' }); const every = K > 3 ? Math.max(1, Math.round(steps / 6)) : 1;
      marks.forEach(([t, k]) => { t.scale = Math.max(1, K * .8); t.x = page.x + page.w + 26 * K; t.alpha = every === 1 || k % every === 0 ? 1 : Math.max(0, 1 - (K - 1) * 2); if (t.alpha > 0) t.show(1, { style: 'fade' }); });
      kit.tick(S, state, 0); cue.update(state, [[u > inside - .9, 'whoosh', { gain: .5 }], [mood > .5, 'thud', { gain: .5 }], ...[1, 2, 3, 4].map(i => [sheet.u.uPages.value > i, 'rustle', { gain: .4, pitch: .9 + i * .06 }])]); },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
