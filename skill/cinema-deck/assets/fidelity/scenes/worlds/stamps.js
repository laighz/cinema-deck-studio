// World "stamps": many parts of one whole, and how unevenly something spreads over them. For claims about days, countries, products or
// departments: every stamp of the sheet is one of them, and it swells as far as its value.
// Technique: printed paper with relief. The print is stored as tone and engraved in the shader, so its lines stay sharp from the macro shot
// to the whole sheet; perforations are cut out of the paper; the swelling pads throw soft shadows; sunlight falls through window bars.
// Figure and label stand in a band at the head of each stamp (the part a neighbour in front hides last). A swollen stamp is a cushion with a
// level face at exactly its value's height, so the print on it is never stretched; keep figures short (about 6 characters).
// Beat 1 one stamp under the lens (the sheet beyond it in the window frame's shadow, so the caption reads), beat 2 the whole sheet, beat 3 the stamps swell by value and the marked ones turn red.
// options: cells [{ label, value, text? }] (value is the height, text the printed figure, default the value), cols, highlight [index, …],
// first (index of the stamp in beat 1, default the first marked one), name (small print on every stamp), inks ['#…' x3], accent '#…',
// height (of the highest stamp in stamp widths, 0.8), sun [azimuth, elevation]
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'dusk' }), caps = kit.captions(S, spec.beats);
  const cells = o.cells || Array.from({ length: 24 }, (_, i) => ({ label: 'No. ' + (i + 1), value: 1 + ((i * 7) % 11) * (i % 5 === 2 ? 1.6 : .5) })), cols = o.cols || Math.ceil(Math.sqrt(cells.length * 1.5)), rows = Math.ceil(cells.length / cols), N = cols * rows;
  const cw = Math.min(7.2 / cols, 5.2 / (rows * 1.2)), ch = cw * 1.2, big = Math.max(...cells.map(c => c.value || 0), 1e-9), Hm = cw * (o.height || .8), hi = o.highlight || [cells.findIndex(c => c.value === big)], first = o.first ?? hi[0] ?? 0;
  const lin = c => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); }, inks = (o.inks || ['#1f4f6e', '#2f6a4a', '#6b4a7c']).map(lin);
  // the sheet as tone: red = motif to engrave, green = solid ink (frame, type)
  const px = Math.min(512, Math.floor(4096 / Math.max(cols, rows * 1.2))), sheet = kit.canvas(cols * px, rows * px * 1.2, (g, w, h, font) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    cells.forEach((c, i) => { const x = (i % cols) * px, y = Math.floor(i / cols) * px * 1.2, u = v => v * px, r = k => { const s = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s); };
      const X = x + u(.12), Y = y + u(.12), iw = u(.76), ih = u(.96), AY = Y + u(.31), ah = Y + ih - AY; g.save(); g.beginPath(); g.rect(X, AY, iw, ah); g.clip();
      const sky = g.createLinearGradient(0, AY, 0, Y + ih); sky.addColorStop(0, 'rgb(190,0,0)'); sky.addColorStop(1, 'rgb(40,0,0)'); g.fillStyle = sky; g.fillRect(X, AY, iw, ah);
      g.globalCompositeOperation = 'source-over'; const sx = X + iw * (.3 + .4 * r(1)), sy = AY + ah * (.30 + .18 * r(2)), sr = u(.09 + .05 * r(3)); g.fillStyle = 'rgb(20,0,0)'; g.beginPath(); g.arc(sx, sy, sr * 1.5, 0, 7); g.fill(); g.fillStyle = 'rgb(0,0,0)'; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
      for (let k = 0; k < 4; k++) { const a = u(.05 + .05 * r(k + 5)), b = AY + ah * (.56 + .13 * k), t = [90, 140, 185, 235][k]; g.fillStyle = `rgb(${t},0,0)`; g.beginPath(); g.moveTo(X, Y + ih); for (let q = 0; q <= 40; q++) { const f = q / 40; const peak = k < 2 ? Math.abs(((f * (2 + k) + r(k + 9)) % 1) - .5) * 2.4 - .6 : Math.sin(f * 6.3 * (.6 + r(k + 13)) + r(k + 17) * 6); g.lineTo(X + iw * f, b - a * peak); } g.lineTo(X + iw, Y + ih); g.fill(); }
      g.restore(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#0f0'; g.lineWidth = u(.010); g.strokeRect(X, Y, iw, ih); g.lineWidth = u(.004); g.strokeRect(X - u(.018), Y - u(.018), iw + u(.036), ih + u(.036)); g.beginPath(); g.moveTo(X, AY); g.lineTo(X + iw, AY); g.stroke();
      // the figure is heavy solid type (fill plus stroke) so that it reads from the back of a room
      g.fillStyle = '#0f0'; g.textAlign = 'left'; g.lineJoin = 'round'; const fit = (s, f, z, m) => { g.font = font(f, z); const k = g.measureText(s).width; if (k > m) g.font = font(f, z * m / k); }; const v = c.text ?? (c.value == null ? '' : String(+Number(c.value).toPrecision(12))); fit(v, 'display', u(.235), iw - u(.13)); g.lineWidth = u(.008); g.strokeText(v, X + u(.065), Y + u(.208)); g.fillText(v, X + u(.065), Y + u(.208)); fit(c.label || '', 'textMed', u(.072), iw * (o.name ? .5 : .9)); g.fillText(c.label || '', X + u(.065), Y + u(.29));
      if (o.name) { fit(o.name, 'textMed', u(.036), iw * .36); g.textAlign = 'right'; g.fillText(o.name, X + iw - u(.05), Y + u(.29)); } });
    g.globalCompositeOperation = 'source-over'; });
  sheet.t.colorSpace = THREE.NoColorSpace; sheet.t.needsUpdate = true;
  const heights = new Float32Array(N), marks = new Float32Array(N); hi.forEach(i => { if (i >= 0 && i < N) marks[i] = 1; });
  const U = { uH: { value: heights }, uMark: { value: marks }, uRed: { value: 0 }, tP: { value: sheet.t }, uTop: { value: .1 }, uInk: { value: inks }, uAcc: { value: lin(o.accent || '#c8321f') }, uShade: { value: 1 }, uEdge: { value: new THREE.Vector3() } };
  const W = kit.world(S, { dof: true, quality: .6, uniforms: U, glsl: { map: `
    const vec2 C=vec2(${cw.toFixed(5)},${ch.toFixed(5)}); const vec2 K=vec2(${cols}.,${rows}.); uniform float uH[${N}],uMark[${N}],uRed,uTop; uniform sampler2D tP; uniform vec3 uInk[3],uAcc; uniform float uShade; uniform vec3 uEdge; float gM,gI; vec2 gL;
    int cell(vec2 x,out vec2 l){ vec2 g=x/C+K*.5; vec2 i=clamp(floor(g),vec2(0.),K-1.); l=(g-i-.5)*C; return int(i.x+i.y*K.x+.5); }
    // the paper outline of one stamp: a rectangle with half holes along the tear line
    float perf(vec2 l){ vec2 h=C*.5; float n=11.,e=C.x/n; vec2 q=vec2(mod(l.x+h.x,e)-e*.5,mod(l.y+h.y,C.y/13.)-C.y/26.); float r=e*.27; float a=length(vec2(q.x,abs(l.y)-h.y))-r,b=length(vec2(abs(l.x)-h.x,q.y))-r; return max(max(abs(l.x)-h.x,abs(l.y)-h.y),-min(a,b)); }
    float map(vec3 p,float px,bool fine){ gM=0.; float d=p.y+.012; vec2 half_=C*K*.5; vec2 a=abs(p.xz)-half_; float out_=length(max(a,0.)); 
      if(p.y>uTop+.25&&out_<.6) return p.y-uTop-.1;
      { vec2 b=abs(p.xz)-half_-C.x*.34; float m=max(max(b.x,b.y),-max(a.x,a.y)); float w=nz(vec3(p.xz*.7,3.)).x*.012; float e=max(m,abs(p.y-w*.4)-.006)*.8; if(e<d){ d=e; gM=1.; } }
      vec2 l; int i=cell(p.xz,l); gL=l; gI=float(i); float H=uH[i]; float e2=perf(l); float plate=max(e2,abs(p.y)-.006); float pad=1e3;
      /* a cushion: level face at exactly H (the print lies on it), round shoulder and soft corners, sides that belly out and gather in pleats; the face stays smooth */
      vec2 h=C*.5-C.x*.045; if(H>.004){ vec2 q=l/h; vec4 n=nz(vec3(p.xz*5./C.x,gI*3.)); float s=sat(p.y/H); float side_=1.-smoothstep(.62,.92,s); float ed=smoothstep(.62,1.,max(abs(q.x),abs(q.y)))*side_; float rr=min(.08*C.x,H*.45),pc=.11*C.x; float full=sat(H/(.25*C.x)); float bow=sin(3.1416*s); float belly=C.x*(.055*bow-.032)*full;
        vec2 bx=h+belly-(n.x-.5)*.035*C.x*side_; vec2 w=vec2(box2(l,bx-pc)-pc+rr,abs(p.y-H*.5)-H*.5+rr); pad=min(max(w.x,w.y),0.)+length(max(w,0.))-rr; pad-=(n.y-.5)*.035*C.x*ed*smoothstep(0.,.15*C.x,H); if(fine) pad+=(.008*C.x*sin((abs(q.x)>abs(q.y)?l.y:l.x)*44./C.x+n.z*5.)*bow*full+.006*C.x*sin((l.x*q.y+l.y*q.x)*30./C.x+n.z*5.))*ed*(1.-smoothstep(.004,.02,px)); }
      float t=min(plate,pad); vec2 bd=C*.5-abs(l); float side=out_>0.?1e3:min(bd.x,bd.y)+min(.05*C.x,.02*C.x+px*2.); if(t<d){ d=t; gM=2.; } d=min(d,max(side,0.)); 
      if(p.x>half_.x-.2||p.z>half_.y-.2||p.x<-half_.x+.2){ vec3 q=p-vec3(half_.x+C.x*.34+.95,.0,.5); if(length(q)<2.4){ q.xz=rot(-.35)*q.xz; float s=sat((q.z+1.6)/3.2); q.x=abs(q.x)-mix(.16,.012,s*s)-.05*sin(s*3.1); float w=mix(.10,.030,smoothstep(.3,1.,s)); float k=box(q-vec3(0.,.05+.05*(1.-s),0.),vec3(.022,w,1.6),.012); if(k<d){ d=k; gM=3.; } } else d=min(d,length(q)-2.2); }
      return d*.82; }`,
  world: `
    const vec3 SUN=vec3(1.,.80,.56)*8.5;
    float gobo(vec3 p){ vec2 q=p.xz-uSun.xz/uSun.y*(p.y-5.); q=rot(.10)*q; q-=vec2(7.7,-6.0); vec2 s=vec2(2.35,2.9); vec2 g=abs(fract(q/s)-.5)*s; float w=.055; float a=smoothstep(.13-w,.13+w,s.x*.5-g.x)*smoothstep(.13-w,.13+w,s.y*.5-g.y); a*=smoothstep(.25,-.05,box2(q,s*vec2(2.,1.98))); float leaf=nz(vec3(q*.9+vec2(uT*.05,sin(uT*.4)*.1),2.)).x*.6+nz(vec3(q*2.6+uT*.07,5.)).y*.4; return a*mix(1.,smoothstep(.34,.60,leaf),.42); }
    vec3 env(vec3 r){ vec2 q=r.xz/max(r.y,.05); vec3 c=mix(vec3(.10,.09,.085),vec3(.20,.21,.24),sat(r.y)); float a=smoothstep(.1,-.1,box2(q-vec2(.9,-.8),vec2(.7,.9))); return c+a*vec3(1.6,1.75,2.); }
    vec3 paper(vec3 p,vec3 n,vec2 l,float id,float px,out float gl){ vec3 base=vec3(.86,.82,.72)*(.93+.14*nz(p*vec3(9.,9.,23.)).x); gl=.03; vec2 f=(p.xz/C+K*.5)/K; vec2 dx=vec2(px)/(C*K); vec2 g=l/C; int i=int(id+.5); vec4 a=textureGrad(tP,vec2(f.x,1.-f.y),vec2(dx.x,0.),vec2(0.,dx.y));
      float m=uMark[i]*uRed; int k=int(mod(id*2.+floor(id/K.x),3.)); vec3 ink=mix(uInk[k],uAcc,m); ink=mix(ink,vec3(dot(ink,vec3(.3,.6,.1)))*vec3(.95,1.,1.05),.55*uRed*(1.-uMark[i]));
      // the engraver's lines: their width carries the tone, far away they melt into it
      float tone=a.r; float fr=92.; vec2 u=g*fr; float wv=sin(g.x*19.+id)*1.6+sin(g.x*7.-id*2.)*2.2; float ln=abs(fract(u.y+wv)-.5)*2.; float ln2=abs(fract((u.x*.8+u.y*.8)+wv*.4)-.5)*2.; float aa=px/C.x*fr*2.; float c1=smoothstep(-aa,aa,sat(tone*1.25)-ln),c2=smoothstep(-aa,aa,(tone-.55)*1.7-ln2); float eng=mix(max(c1,c2),sat(tone*1.1),smoothstep(.5,1.4,aa)); if(tone<.02) eng=0.;
      float cov=sat(eng*.92+a.g*step(.25,a.g)*1.2); gl=.03+.05*cov; return mix(base,ink*mix(.72,mix(.42,.30,m),a.g),cov*(.92+.08*nz(vec3(p.xz*40.,1.)).x)); }
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float far=40.; float t=march(ro,rd,.05,far,px,120,.95); if(t>=far) return vec4(.010,.020,.021,far); vec3 p=ro+rd*t; vec3 n=normal(p,max(px*t*.8,.0014)); map(p,px*t,true); float m=gM,id=gI; vec2 l=gL; float gl; vec3 a;
      if(m<.5){ float s=nz(vec3(p.xz*34.,1.)).x,b=nz(vec3(p.xz*1.1,7.)).x; a=mix(vec3(.018,.050,.052),vec3(.034,.082,.080),b*.6+s*.4); n=normalize(n+vec3(s-.5,0.,nz(vec3(p.xz*34.,9.)).y-.5)*.22); gl=.02; }
      else if(m<1.5){ a=vec3(.86,.82,.72)*(.93+.14*nz(p*vec3(9.,9.,23.)).x); vec2 h=C*K*.5; float y=p.z-h.y-C.x*.17; for(int i=0;i<3;i++){ float r=length(vec2(p.x+h.x-.3-float(i)*.30*C.x,y))-.085*C.x; a=mix(uInk[i],a,smoothstep(-px*t,px*t,r)); } gl=.03; }
      else if(m<2.5){ a=paper(p,n,l,id,px*t,gl); 
        /* the side of a pad is one material picked by height, not by slope: paper white at the rim, below it plain paper, or on a marked stamp a soft run into red down to the sheet */
        int k=int(id+.5); float H=uH[k]; float rim=max(mix(1.,smoothstep(.62,.93,p.y/max(H,1e-3)),smoothstep(.02,.08,H)),1.-smoothstep(.008,.014,p.y));
        vec3 side=vec3(.80,.75,.65)*(.95+.1*nz(vec3(p.x*30.,p.y*8.,p.z*30.)).x); if(uMark[k]>.5) side=mix(side,uAcc*.9,uRed); a=mix(side,a,rim); } else { a=vec3(.62,.63,.66); gl=.6; }
      float fib=(nz(vec3(p.xz*60.,p.y*60.)).x-.5); if(m>.5&&m<2.5) n=normalize(n+vec3(fib,0.,nz(vec3(p.xz*60.,4.)).y-.5)*.16*(1.-smoothstep(.004,.02,px*t)));
      float ao=occlusion(p,n,.34*C.x+.08); float shade=uShade*(1.-smoothstep(-.07*C.x,.015*C.x,p.z-uEdge.z+.03*(p.x-uEdge.x))); float g=gobo(p)*(1.-shade),nl=dot(n,uSun); float sh=nl>0.&&g>.01?g*shadow(p+n*.012,uSun,.012,6.,13.,j):0.; if(m>1.5&&m<2.5){ float face=smoothstep(.75,.97,n.y)*uRed*smoothstep(.02,.12,p.y); sh*=1.-.38*face; gl*=1.-face; }   /* the raised faces take less sun and no glare once the values show, so the figures stay dark on light paper */
      vec3 am=mix(vec3(.30,.21,.15),vec3(.33,.42,.60),n.y*.5+.5)*.85+vec3(.55,.36,.20)*.24*max(dot(n,normalize(vec3(uSun.x,.2,uSun.z))),0.);
      if(m<.5) a*=mix(1.,.25,smoothstep(7.,16.,length(p.xz))); vec3 r=reflect(rd,n); float F=fresnel(dot(-rd,n),.04); vec3 c=m>2.5?a*(env(r)*ao*1.5+SUN*sh*(pow(max(dot(r,uSun),0.),60.)*4.+.10*max(nl,0.)))+vec3(.02):a*(max(nl,0.)*sh*SUN*.55+am*ao)+env(r)*F*ao*.35+SUN*sh*gl*pow(max(dot(normalize(uSun-rd),n),0.),40.)*1.2;
      if(m>1.5&&m<2.5) c+=a*SUN*.05*sat(.4-nl)*g*ao;                                                                                           // light that comes through the paper pads
      float L=0.; for(int i=0;i<10;i++){ vec3 q=ro+rd*t*(float(i)+j)/10.; L+=gobo(q)*(.5+nz(q*1.3+uT*.03).x); } c*=1.-.62*shade; c+=SUN*L*t/10.*.0018*(1.-.8*uShade); return vec4(c,t); }` } });
  W.sun(o.sun?.[0] ?? 58, o.sun?.[1] ?? 27); W.lens.max = .016;
  const cue = kit.cues(), at = i => [((i % cols) + .5 - cols / 2) * cw, 0, (Math.floor(i / cols) + .5 - rows / 2) * ch], f = at(first), order = cells.map((c, i) => [c.value || 0, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), rank = []; order.forEach((i, k) => rank[i] = k / Math.max(1, N - 1));
  U.uEdge.value.set(f[0], 0, f[2] - .5 * ch);   // in beat 1 the sheet beyond the first stamp's upper edge lies in shadow, behind the caption
  return { enter() { cue.reset(); }, resize() { W.reset(); },
    update(state) { const p = state.p[2] ?? 0; let top = 0; for (let i = 0; i < N; i++) { const k = kit.ease((p - .12 - .48 * (rank[i] ?? 0)) / .34), h = Hm * Math.max(0, (cells[i]?.value || 0) / big) * k * (1 + .10 * Math.sin(k * Math.PI)); heights[i] = h; top = Math.max(top, h); } U.uTop.value = top + .02; U.uRed.value = kit.ease((p - .55) / .4); U.uShade.value = 1 - kit.ease(((state.p[1] ?? 0) - .35) / .45);
      const e1 = kit.ease(state.p[1] ?? 0), e2 = kit.ease(p);
      W.shots(state, [{ pos: [f[0] - .62 * cw, 1.55 * cw, f[2] + 1.75 * cw], look: [f[0] - .42 * cw, 0, f[2] - .06 * cw], fov: 34 }, { pos: [-1.5, 6.3, 5.6], look: [-.75, 0, .1], fov: 45 }, { pos: [-1.9, 5.9, 4.2], look: [-.75, .35, -.1], fov: 46 }]); caps.update(state);
      const d0 = Math.hypot(.2, 1.55, 1.8) * cw; W.lens.focus = d0 + (8.6 - d0) * e1 - 1.5 * e2; W.lens.aperture = .045 * cw * (1 - e1) + .045 * e1 * (1 - .65 * e2);
      cue.update(state, [[(state.p[1] ?? 0) > .05, 'paper', { gain: .5 }], [p > .15, 'rise', { gain: .4 }], [p > .9, 'tick', { gain: .6 }]]); if (state.dt > 0) ctx.audio.param('room', .15); },
    render(target, state) { W.render(target, state, { post: { exposure: .66, contrast: 1.12, saturation: 1.16, bloom: .3, vignette: .32 } }); } };
}
