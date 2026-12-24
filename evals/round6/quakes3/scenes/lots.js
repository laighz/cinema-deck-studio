// The survey map of an invented street, drawn to scale in feet: lots 60 ft wide, driveways 18 ft, houses with front steps. A fault runs through the front
// yards. Beat 1: the line draws itself. Beat 2: the sheet rips along it and the upper half jumps `feet` to the right; a driveway ends in the flower bed next
// door. Beat 3: from high above, the tear runs through the whole town and every cross street has a kink. One drawing, three distances; the headline stands
// in the title block of the map.
(ctx, spec) => {
  const { kit } = ctx, o = spec.options || {}, FEET = o.feet || 20, SC = 9, S = kit.stage({ palette: 'studio' });
  const F = kit.flat(S, { palette: { paper: '#f0e7d0', ink: '#26303a', red: '#c5301c', green: '#b9cc98', mint: '#d6dfb8', grey: '#cfc6b2', pink: '#e9b7a0', blue: '#9cc4cf', white: '#fbf7ec', yellow: '#e3b34a' } });
  const map = F.shader(`
    const float SC=${SC.toFixed(1)}, LOT=60., BLOCK=524., ROW=284.; float W;   /* W: width of a thin line in feet, never thinner than a pixel */
    float I(float d){ return ink(d*SC); }
    float Ln(float d,float w){ return I(abs(d)-max(w,W)*.5)*min(1.,w/W+.25); }
    float faultY(float x){ return -15.5+.055*(x-90.)+1.6*sin(x*.031)+.7*sin(x*.11+1.); }
    float tree(vec2 p,vec2 c,float r){ vec2 q=p-c; float a=atan(q.y,q.x); return length(q)-r*(1.+.09*cos(a*9.+c.x)); }
    /* one lot, x from 0 to 60, y from -120 (back) to 0 (street) */
    vec3 lot(vec2 q,vec2 id,vec3 c){ float r=h1(id.x*7.31+id.y*3.17+4.), s=h1(id.x*3.7+id.y*11.9+1.); bool key=id.y==0.&&abs(id.x-1.)<2.5; if(!key&&r>.5) q.x=LOT-q.x;
      c=mix(c,mix(MINT,GREEN,.35+.3*s),.75); float back=key?.0:6.*s;
      /* strokes of the wash */ c*=1.-.035*step(.5,noise(q*.35+id*9.));
      float drive=rect(q-vec2(49.,-17.),vec2(9.,17.),.2); put(c,I(drive),GREY); put(c,Ln(drive,.35),INK); put(c,I(abs(q.x-49.)-.12)*I(drive),INK*.0+vec3(.55,.52,.46));
      float path=rect(q-vec2(20.,-11.),vec2(2.4,11.),.0); put(c,I(path),WHITE); put(c,Ln(path,.25),INK);
      vec2 hs=vec2(17.5,16.); float hx=rect(q-vec2(20.,-42.-back*.0),hs,.0), ga=rect(q-vec2(49.,-45.),vec2(9.6,11.),.0), house=min(hx,ga);
      put(c,I(house-1.2)*.22,INK); vec3 wall=key&&id.x==1.?PINK:mix(PINK,WHITE,.25+.6*s); put(c,I(house),wall); float hatch=abs(fract((q.x+q.y)*.42)-.5)-.40; put(c,I(house)*step(0.,hatch)*.30*smoothstep(.30,.05,W),INK); put(c,Ln(house,.75),INK); put(c,Ln(q.y+42.,.3)*I(hx),INK); put(c,Ln(abs(q.x-20.)-max(0.,(-26.-0.)-q.y)*.0-17.5+abs(q.y+42.)*.0,.2)*0.,INK);
      /* the front steps: four lines in front of the door */
      float st=rect(q-vec2(20.,-24.),vec2(4.2,2.1),.0); put(c,I(st),WHITE); put(c,Ln(st,.35),INK); put(c,Ln(abs(q.y+24.)-.7,.22)*I(st),INK);
      /* the flower bed at the street, trees, a pool here and there */
      float bed=rect(q-vec2(9.5,-6.2),vec2(7.6,3.9),1.6); put(c,I(bed),vec3(.52,.40,.28)); vec2 g=q/1.9,gi=floor(g),gf=fract(g)-.5; float fl=length(gf-(h2(gi+id)-.5)*.4)-.30; put(c,I(bed+.8)*I(fl*1.9),mix(RED,mix(YELLOW,WHITE,step(.6,h1(gi.x*3.+gi.y*7.))),step(.4,h1(gi.x*5.+gi.y*13.+id.x)))); put(c,Ln(bed,.35),INK);
      float t1=tree(q,vec2(33.+3.*s,-8.-3.*r),4.6+1.5*r), t2=tree(q,vec2(12.+20.*r,-86.-14.*s),9.+4.*s), t3=tree(q,vec2(47.-6.*s,-74.-9.*r),6.+3.*r); float t=min(t1,min(t2,t3)); put(c,I(t-.9+.0)*.16,INK); put(c,I(t),mix(GREEN,vec3(.42,.55,.34),.65)); put(c,Ln(t,.4),INK); put(c,I(min(length(q-vec2(33.+3.*s,-8.-3.*r)),min(length(q-vec2(12.+20.*r,-86.-14.*s)),length(q-vec2(47.-6.*s,-74.-9.*r))))-.5),INK);
      if(!key&&s>.72){ float po=rect(q-vec2(30.,-104.),vec2(12.,6.),3.); put(c,I(po),BLUE); put(c,Ln(po,.4),INK); }
      float e=min(min(q.x,LOT-q.x),-q.y); put(c,Ln(min(q.x,LOT-q.x),.42)*step(.28,fract(q.y/7.)),INK); return c; }
    vec3 town(vec2 q){ vec3 c=PAPER; float bx=mod(q.x+22.,BLOCK)-22., cb=floor((q.x+22.)/BLOCK); float y=mod(q.y+120.,ROW)-120., rb=floor((q.y+120.)/ROW); bool up=y>22.; float ym=up?44.-y:y;
      bool street=ym>0.||bx<0.||bx>480.; if(bx<0.||bx>480.){ float ex=bx<0.?-bx:bx-480.; float cx=bx<0.?bx+22.:bx-502.; c=mix(PAPER,WHITE,.7); float side=min(ex,44.-ex); if(!(ym>0.)){ put(c,Ln(min(abs(cx+22.),abs(cx-22.)),.55),INK); put(c,Ln(abs(cx)-16.5,.28),INK); } return c; }
      if(ym>0.){ c=mix(PAPER,WHITE,.7); put(c,Ln(ym-.0,.55),INK); put(c,Ln(ym-5.5,.28),INK); put(c,Ln(y-22.,.35)*step(.45,fract(q.x/12.)),vec3(.6,.55,.45)); return c; }
      float li=floor(bx/LOT); c=lot(vec2(bx-li*LOT,ym),vec2(li+cb*8.,rb*2.+(up?1.:0.)),c); put(c,Ln(ym+120.,.42)*step(.28,fract(bx/7.)),INK); put(c,Ln(ym,.55),INK); return c; }
    float jump(float x){ return uJump*(1.-smoothstep(uReach-160.,uReach,abs(x-90.))); }
    vec3 sheet(vec2 p){ W=max(.16,U/SC*1.15); vec2 q=(p-vec2(150.,860.))/SC; q+=uShake*vec2(sin(T*61.),cos(T*47.))*.35;
      float x=q.x, rag=(noise(vec2(x*.9,3.))-.5)*1.5+(noise(vec2(x*4.1,8.))-.5)*.7, fy=faultY(x), J=jump(x), open=uRip*smoothstep(.0,3.,J+uRip*.2);
      float d=q.y-fy; /* under the line the sheet stays, over it the sheet has moved */
      vec3 low=town(q), top=town(vec2(q.x-J,q.y+(faultY(x-J)-fy)*0.)); float gap=.85*open;
      float eU=-(d+gap+rag*open), eL=d-gap*.55+rag*.8*open;   /* > 0: on the upper, on the lower sheet */
      vec3 c=mix(vec3(.17,.12,.09),vec3(.30,.21,.15),noise(q*.8)); float lw=I(-eL); c=mix(c,low,lw); c=mix(c,WHITE,lw*open*smoothstep(.95,.35,eL)*.9*smoothstep(1.2,.2,W)); c*=1.-.45*open*smoothstep(3.4,.0,abs(d-.3))*step(0.,-eU);
      float uw=I(-eU); c=mix(c,top,uw); c=mix(c,WHITE,uw*open*smoothstep(1.0,.3,eU)*.95*smoothstep(1.2,.2,W));
      /* the width of one lot */
      float dm=min(rect(q-vec2(90.,11.),vec2(30.,.16),0.),min(rect(q-vec2(60.,11.),vec2(.16,1.6),0.),rect(q-vec2(120.,11.),vec2(.16,1.6),0.))); dm=max(dm,-rect(q-vec2(90.,11.),vec2(6.5,2.),0.)); put(c,I(dm)*uDim,INK);
      /* the red line, before and after */
      float ln=I(abs(d)-max(.42,W*1.3)*.5)*step(abs(x-90.),uDraw)*(1.-open); put(c,ln,RED); if(uFar>.0){ put(c,I(abs(d)-max(1.6,W*2.2)*.5)*uFar*step(abs(x-90.),uReach),RED); }
      /* how far: an arrow between the two halves of the driveway */
      if(uArrow>.0){ float a=100.,b=100.+${FEET.toFixed(2)}*uArrow,yy=fy+5.2; float s=rect(q-vec2((a+b)*.5,yy),vec2(max((b-a)*.5-1.2,0.),.55),0.); vec2 h=vec2(b-q.x,abs(q.y-yy)); float hd=max(h.y-h.x*.62,h.x-3.2); s=min(s,max(hd,-h.x)); s=min(s,rect(q-vec2(a,yy),vec2(.45,2.4),0.)); put(c,I(s-.7),WHITE); put(c,I(s),RED); }
      /* the title block belongs to the frame: it stays where it is while the map moves under it */
      vec2 f=(p-uLook.xy)/uLook.z+vec2(960.,540.); float k=uLook.z; float pn=rect(f-vec2(48.+uPanel.x*.5,46.+uPanel.y*.5),uPanel*.5,0.); c=mix(c,c*.72,smoothstep(26.,0.,pn)*.55); put(c,ink(pn*k),WHITE); put(c,ink((abs(pn+13.)-1.6)*k),INK); put(c,ink((abs(pn+20.)-.8)*k),INK);
      return c*(.965+.05*noise(p*.11))*(1.-.03*step(.78,noise(p*vec2(.02,.9)))); }`, { uniforms: { uJump: 0, uReach: 420, uRip: 0, uDraw: 0, uArrow: 0, uFar: 0, uShake: 0, uDim: 1, uPanel: { value: new ctx.THREE.Vector2(1010, 400) }, uLook: { value: new ctx.THREE.Vector3(960, 540, 1) } } });
  const views = [{ x: 1130, y: 520, k: 1 }, { x: 1120, y: 640, k: .60 }, { x: 1500, y: 420, k: 3.9 }], at = [0, 1, 2].map(i => views[i] || views[2]);
  const flight = F.flight(spec.beats, { sheets: spec.beats.map(() => 0), views: at, maxWidth: 940 }), cue = kit.cues(), { clamp, ease } = kit, L = (a, b, k) => a + (b - a) * k;
  const sixty = F.print(map, '60 ft', { x: 960, y: 938, size: 34, font: 'textMed', c: 'ink', align: 'center' });
  const kick = t => t <= 0 ? 0 : t > 1.1 ? 1 : 1 - Math.exp(-t * 7) * Math.cos(t * 19) * (1 - t / 1.1);
  kit.hero(S, () => ({ x: 300, y: 560, w: 1300, h: 420 }));
  return { enter() { cue.reset(); }, update(state) { flight.update(state); kit.tick(S, state, 0); const u = map.u, t0 = flight.clock(state, 0), t1 = flight.clock(state, 1), t2 = flight.clock(state, 2), p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0, d1 = spec.beats[1]?.seconds || 7;
      const s1 = p1 * d1 - 2.1, q = kick(s1); u.uDraw.value = 200 * ease(clamp((t0 - .8) / 3.2)); u.uRip.value = clamp(s1 / .12); u.uJump.value = FEET * q; u.uShake.value = s1 > 0 ? Math.exp(-s1 * 2.6) : 0; u.uArrow.value = ease(clamp((s1 - 1.5) / .8)) * (1 - clamp(p2 * 8));
      u.uReach.value = 420 + 1500 * ease(clamp((p2 - .28) / .62)); u.uFar.value = ease(clamp((p2 - .12) / .2));
      const dim = 1 - clamp(p1 * 5); u.uDim.value = dim; sixty.show(dim, { style: 'fade' }); const v = F.pan?.[0] || at[0]; u.uLook.value.set(v.x, v.y, v.k); // the title block goes with its words: rolled up while the ground speaks, down again just before the next line
      const say = i => spec.beats[i]?.say ?? .5, roll = (i, t, p) => p < .17 ? 1 - ease(clamp((p - .10) / .07)) : ease(clamp((t - say(i) * (spec.beats[i]?.seconds || 7) + .45) / .5)), open = p2 > 0 ? roll(2, t2, p2) : p1 > 0 ? roll(1, t1, p1) : ease(clamp(((state.p[0] ?? 0) - say(0) + .13) / .12)), tall = p2 > .17 ? 400 : p2 > 0 || p1 > .17 ? 488 : 400;
      u.uPanel.value.set(1010, open < .02 ? -300 : tall * open);
      cue.update(state, [[t0 > .8, 'write', { gain: .4 }], [s1 > 0, 'rip', { gain: .9 }], [s1 > .02, 'sub', { gain: .6 }], [p2 > .3, 'rip', { gain: .5, pitch: .7 }]]); },
    render(target, state) { kit.finish(S, target, state); } };
}
