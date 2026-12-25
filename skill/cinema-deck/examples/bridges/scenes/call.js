// The words from the emergency line, set in type. Beat 1: black on black, until one yellow light runs along the lines in the rhythm of the voice and leaves them lit.
// Beat 2, without a cut: the light lets go of the upper lines and gathers on the last word; the word comes up to the middle and grows; while it is said once more, syllable
// by syllable, the yellow turns red, fills the sheet, and the word keeps ringing. Every edge is a function of the seconds. The quote is real (facts: "call"), the rhythm is ours.
// Places are percent of the picture, as in the script: 1 % is 19.2 units across and 10.8 down.
(ctx, spec) => {
  const { kit, THREE } = ctx, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' }), { clamp, lerp } = kit, X = 19.2, Y = 10.8, FAR = -1e4;
  const up = (a, b, t) => clamp((t - a) / (b - a)), soft = k => k * k * (3 - 2 * k), softer = k => k * k * k * (k * (k * 6 - 15) + 10), out = k => 1 - (1 - k) ** 3;
  const RUNS = [['WE NEED TO', .5, 1.5], ['GET PEOPLE', 1.75, 2.75], ['OFF THE BRIDGE', 2.95, 4.35], ['IMMEDIATELY', 5.3, 6.2]], BLACK = '#0a090a', WHITE = '#fff6e6';
  // the four lines at second t of beat 2: q 0 is the wall of beat 1, q 1 the last word alone in the middle, as high as its letters are drawn
  const wall = t => { const q = softer(up(.2, 1.7, t)), h = lerp(17.8, 30, q), x = lerp(2.9, 2.2, q), last = lerp(73.9, 32.4, q), gap = lerp(22.96, 70, q);
    return { h, x, tops: [3, 2, 1, 0].map(k => last - gap * k), over: lerp(1.9, 1.4, q), under: lerp(1.8, 1.4, q) }; };

  const sheet = F.shader(`vec3 sheet(vec2 p){ vec3 c=vec3(.0118,.0104,.0122); float word=max(uTop.w-p.y,p.y-uTop.w-uHigh)/${Y};   // word: percent of the height above or below the last word
      for(int i=0;i<4;i++){ float h=uHead[i]; if(h<-150.) continue; float y0=uTop[i]-uRim.x, y1=uTop[i]+uHigh+uRim.y, r=(y1-y0)*.5, d=seg(p,vec2(-900.,y0+r),vec2(h,y0+r),r), back=h-p.x, a=ink(d);
        vec3 lit=mix(vec3(.929,.659,.047),vec3(1.,.796,.153),smoothstep(768.,0.,abs(back))*uLive[i]);
        put(c,.085*exp(-max(d,0.)/62.)*smoothstep(760.,60.,back)*uLive[i],lit);
        if(i<3) a*=smoothstep(uBlind-32.,uBlind+32.,p.y);                                                                      // the light leaves the upper lines from the top down
        else { lit=mix(lit,vec3(1.,.835,.243),uGather); float f=(p.x-uFront)/384.; vec3 red=vec3(.815,.080,.043), hot=vec3(.996,.431,.078);
          lit=f<.5?mix(red,hot,smoothstep(0.,.5,f)):mix(hot,lit,smoothstep(.5,1.,f)); put(c,.36*exp(-max(d,0.)/34.)*smoothstep(1.,0.,f),vec3(.89,.11,.043)); }
        put(c,a,lit); }
      vec3 field=word<1.4?mix(vec3(.824,.082,.043),vec3(.894,.110,.043),smoothstep(-.5,1.4,word)):mix(mix(vec3(.894,.110,.043),vec3(.655,.071,.039),smoothstep(1.4,16.,word)),vec3(.467,.043,.024),smoothstep(12.,32.5,word));
      put(c,smoothstep(uFlood,uFlood-8.,word),field);
      return c*(1.+.045*(h2(floor(p/1.4)+7.)-.5))*uBreath; }`, { uniforms: { uHead: new THREE.Vector4(FAR, FAR, FAR, FAR), uTop: new THREE.Vector4(), uLive: new THREE.Vector4(), uRim: new THREE.Vector2(), uHigh: 192, uBlind: FAR, uGather: 0, uFront: FAR, uFlood: -99, uBreath: 1 } }), U = sheet.u;

  // type(...) has its letters in the shape of the font; place(...) stretches the letters themselves until the line fills x0 to x1 and stands from top, h high (percent)
  const print = (text, size, color) => { const T = kit.type(S, text, { size, font: 'anton', color, x: 960, y: 540, on: sheet }); let box = null; return { hide: () => T.hide(), place(x, top, h, look) {
    if (!box) { box = { l: 1e9, r: -1e9, h: 0 }; T.each(g => { box.l = Math.min(box.l, g.x - g.w / 2); box.r = Math.max(box.r, g.x + g.w / 2); box.h = Math.max(box.h, g.h); return { alpha: 0 }; }); }
    const k = (100 - 2 * x) * X / (box.r - box.l), v = h * Y / box.h, y = (top + h / 2) * Y; T.each((g, i) => { const at = x * X + (g.x - box.l) * k, o = look ? look(i, at, g.w * k) : {}; return { dx: at - g.x + (o.dx || 0), dy: y - g.y, sx: k * (o.s || 1), sy: v * (o.s || 1), alpha: 1, color: o.color }; }); } }; };
  const echo = [-1, 1].map(() => print('IMMEDIATELY', 420, '#7d0a06')), rows = RUNS.map(([text], i) => print(text, i === 3 ? 420 : 240, BLACK));
  // the word is said: IM ME DI ATE LY. Each syllable turns from black over glowing red to white and swells as one group about its own middle
  const PART = [0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4], SAID = [.8, 1, 1.2, 1.4, 1.6], mixed = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString(), span = SAID.map(() => [0, 0]);
  const spoken = t => (i, at, w) => { const n = PART[i], a = t - SAID[n]; if (PART[i - 1] !== n) span[n][0] = at - w / 2; if (PART[i + 1] !== n) span[n][1] = at + w / 2; const s = 1 + .05 * (a < .08 ? soft(up(0, .08, a)) : 1 - soft(up(.08, .25, a))), mid = (span[n][0] + span[n][1]) / 2;
    return { s, dx: span[n][1] ? (at - mid) * (s - 1) : 0, color: a <= 0 ? BLACK : a < .04 ? mixed(BLACK, '#ff5a1e', a / .04) : mixed('#ff5a1e', WHITE, up(.04, .16, a)) }; };

  const cite = [0, 1].map(i => F.print(sheet, spec.beats[i]?.source || '', i ? { x: 42, y: 1047, size: 26, font: 'text', c: 'white' } : { x: 58, y: 1035, size: 26, font: 'text', c: 'paper' }));
  const flight = F.flight(spec.beats.map(b => ({ ...b, source: '' })), { sheets: [0, 0], captions: false }), cue = kit.cues(); let now = wall(0); kit.hero(S, () => ({ x: now.x * X, y: (now.h > 25 ? now.tops[3] : 3) * Y, w: (100 - 2 * now.x) * X, h: (now.h > 25 ? now.h : 90) * Y }));
  return { enter() { cue.reset(); },
    update(state) {
      flight.update(state); const t0 = (state.p[0] ?? 0) * (spec.beats[0].seconds ?? 9), t = (state.p[1] ?? 0) * (spec.beats[1]?.seconds ?? 5), second = t > 0; now = wall(t);
      // the light: one run per line, nearly even in speed, from outside the left edge to outside the right one
      RUNS.forEach(([, a, b], i) => { const k = up(a, b, t0); U.uHead.value.setComponent(i, t0 <= a ? FAR : (-7 + 122 * (.75 * k + .25 * soft(k))) * X); U.uLive.value.setComponent(i, up(a, a + .12, t0) * (1 - up(b, b + .3, t0))); U.uTop.value.setComponent(i, now.tops[i] * Y); });
      U.uHigh.value = now.h * Y; U.uRim.value.set(now.over * Y, now.under * Y);
      const edge = [[0, 0], [.2, 18], [.3, 37], [.4, 57], [.5, 74]]; let e = 0; for (let i = 1; i < 5; i++) e = t > edge[i - 1][0] ? lerp(edge[i - 1][1], edge[i][1], up(edge[i - 1][0], edge[i][0], t)) : e; U.uBlind.value = second ? e * Y : FAR;
      U.uGather.value = soft(up(0, .5, t)); U.uFront.value = second ? 110 * (t - .636) * X : FAR; const f = Math.max(t - 1.6, 0) / .4; U.uFlood.value = t < 1.6 ? -99 : 22 * f * f + 8 * up(1.6, 2, t);
      U.uBreath.value = 1 + .03 * soft(up(3, 4, t)) * Math.sin((state.t || 0) * Math.PI / 2);
      rows.forEach((T, i) => { if (now.tops[i] + now.h < -1) T.hide(); else T.place(now.x, now.tops[i], now.h, i === 3 && t > .7 ? spoken(t) : null); });
      echo.forEach((T, i) => { const k = out(up(2, 2.5, t)); if (k > 0) T.place(now.x, now.tops[3] + (i ? 31.4 : -31.4) * k, now.h); else T.hide(); });
      cite[0].show(second ? 1 - soft(up(0, .4, t)) : soft(up(6.6, 7.2, t0)), { style: 'fade' }); cite[1].show(soft(up(2.6, 3, t)), { style: 'fade' }); if (ctx.page) ctx.page.ink = t > 2 ? WHITE : '#f0b010';
      cue.update(state, [...RUNS.map(([, a], i) => [t0 > a, i < 3 ? 'switch' : 'rise', { gain: i < 3 ? .5 : .35, pitch: 1 + i * .05 }]), [t > .02, 'whoosh', { gain: .3, pitch: .8 }], ...SAID.map((a, i) => [t > a, 'thud', { gain: i ? .55 : .9, pitch: 1 + i * .04 }])]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); } };
}
