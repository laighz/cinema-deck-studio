// One day as one dial of 24 hours, midnight at the top: the machine that shows why school nights come out short.
// Beat 1 the body clock: a hand travels round to 11 pm, the earliest an average teenager falls asleep easily. Beat 2 the alarm stops
// the night at 6:30: the arc between them is 7.5 hours, shorter than the outer arc of 8. Beat 3 the hand keeps going: awake since
// 6:30, at 11:30 pm it is 17 hours, where the striped zone begins. All angles are computed from the hours.
// options: asleep (hour, 23), alarm (hour, 6.5), need (hours, 8), awake (hours awake where the zone begins, 17), zone (its end, 19)
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' }), F = kit.flat(S, { palette: 'bauhaus' });
  const asleep = o.asleep ?? 23, alarm = o.alarm ?? 6.5, need = o.need ?? 8, up = o.awake ?? 17, top = o.zone ?? 19, CX = 1225, CY = 570, R = 350;
  const slept = (alarm - asleep + 24) % 24, from = (alarm - need + 24) % 24;
  const sheet = F.shader(`
    float within(float h,float a,float len){ return step(mod(h-a,24.),len)*step(.001,len); }
    float ringd(float l,float a,float b){ return max(a-l,l-b); }
    float hand(vec2 d,float h,float r0,float r1,float w){ float a=h/24.*TAU; vec2 u=vec2(sin(a),-cos(a)); return seg(d,u*r0,u*r1,w); }
    vec3 sheet(vec2 p){ vec3 c=INK; vec2 d=p-vec2(${CX}.,${CY}.); float l=length(d), h=mod(atan(d.x,-d.y),TAU)/TAU*24.;
      put(c,ink(l-${R}.),PAPER);
      for(int i=0;i<24;i++){ float big=mod(float(i),6.)<.5?1.:0.; put(c,ink(hand(d,float(i),${R}.-28.-22.*big,${R}.-10.,3.+3.*big)),INK); }
      float ring=ringd(l,${R - 130}.,${R - 62}.);
      /* asleep */
      float len=uSleep*${slept.toFixed(3)}; put(c,ink(ring)*within(h,${asleep.toFixed(2)},len),BLUE);
      /* what is needed: an arc outside the dial, and the part of it nobody sleeps */
      float outer=ringd(l,${R + 22}.,${R + 62}.); put(c,ink(outer)*within(h,${from.toFixed(2)},uNeed*${need.toFixed(2)}),SKY);
      put(c,ink(ring)*within(h,${from.toFixed(2)},${(need - slept).toFixed(3)})*uGap,RED);
      /* awake since the alarm */
      float day=ringd(l,${R - 200}.,${R - 146}.); float go=uDay*${up.toFixed(2)}; put(c,ink(day)*within(h,${alarm.toFixed(2)},go),YELLOW);
      float z=ringd(l,${R - 205}.,${R - 141}.); put(c,ink(z)*within(h,${((alarm + up) % 24).toFixed(2)},uZone*${(top - up).toFixed(2)})*(.35+.65*dash(p.x+p.y,26.,.5)),RED);
      /* body clock hand, alarm hand, the hand of the day */
      put(c,ink(hand(d,uBody,0.,${R - 56}.,11.))*step(.001,uBodyOn),BLUE);
      put(c,ink(hand(d,${alarm.toFixed(2)},0.,${R + 80}.,9.))*uAlarm,RED); vec2 bell=d-vec2(sin(${(alarm / 24).toFixed(5)}*TAU),-cos(${(alarm / 24).toFixed(5)}*TAU))*${R + 104}.; put(c,ink(circle(bell,30.))*uAlarm,RED);
      put(c,ink(hand(d,${alarm.toFixed(2)}+go,0.,${R - 146}.,8.))*step(.001,uDay),INK);
      put(c,ink(l-22.),INK); put(c,ink(l-9.),PAPER);
      return c; }`, { uniforms: { uBody: 12, uBodyOn: 0, uSleep: 0, uNeed: 0, uGap: 0, uAlarm: 0, uDay: 0, uZone: 0 } });
  const at = (h, r) => [CX + Math.sin(h / 24 * Math.PI * 2) * r, CY - Math.cos(h / 24 * Math.PI * 2) * r];
  const label = (text, h, r, size, c = 'white', font = 'displayBold') => { const [x, y] = at(h, r); return F.print(sheet, text, { x, y: y - size * .6, size, font, c, align: 'center' }); };
  const hours = [label('noon', 12, R + 56, 34, 'white', 'text'), label('6 pm', 18, R + 90, 34, 'white', 'text'), label('12 am', 0.9, R + 100, 34, 'white', 'text')];
  const body = label('11 pm', 22.4, R + 120, 54), bell = label('6:30', alarm, R + 200, 54), got = label(slept + ' h asleep', 4.5, R + 185, 42, 'white'), want = label(need + ' h needed', 3.2, R + 150, 42, 'white'), late = label(up + ' h awake', 15.6, R + 170, 50, 'yellow');
  const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0), maxWidth: 720, size: 66, x: 100, y: 110 }), cue = kit.cues(), frame = kit.card(S);
  kit.hero(S, () => ({ x: CX - R - 60, y: CY - R - 60, w: 2 * R + 120, h: 2 * R + 120 }));
  const show = (t, k) => { t.alpha = k > .001 ? 1 : 0; t.show(k, { style: 'fade' }); };
  return {
    enter() { cue.reset(); },
    update(state) {
      const c0 = flight.time(state, 0), c1 = state.beat >= 1 ? flight.time(state, 1) : 0, c2 = state.beat >= 2 ? flight.time(state, 2) : 0, e = (t, a, b) => kit.smooth(kit.clamp((t - a) / (b - a)));
      const u = sheet.u, sweep = e(c0, .6, 4);
      u.uBodyOn.value = 1; u.uBody.value = 12 + sweep * ((asleep - 12 + 24) % 24);
      u.uAlarm.value = e(c1, .2, .6); u.uSleep.value = e(c1, .8, 3.6); u.uNeed.value = e(c1, 3.8, 5.6); u.uGap.value = e(c1, 5.6, 6.2);
      u.uDay.value = e(c2, .4, 5.6); u.uZone.value = e(c2, 5.4, 7);
      show(body, e(c0, 3.6, 4.2)); show(bell, e(c1, .3, .9)); show(got, e(c1, 3.4, 4)); show(want, e(c1, 5.2, 5.8)); show(late, e(c2, 5.2, 5.9)); for (const h of hours) show(h, 1);
      flight.update(state); kit.tick(S, state, 0);
      cue.update(state, [[c0 > 3.9, 'click', { gain: .6 }], [c1 > .3, 'bell', { gain: .5 }], [c1 > 5.7, 'wrong', { gain: .3 }], [c2 > 5.4, 'sub', { gain: .5 }]]);
    },
    render(target, state) { kit.finish(S, target, state); },
    portal: frame.portal,
  };
}
