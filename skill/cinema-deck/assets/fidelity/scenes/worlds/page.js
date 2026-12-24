// World "page": the calm end of a talk. One white sheet with the closing question printed on it; its corner lifts, and the last
// picture of the talk lies underneath. Fits: "over to you", a question to the room, thanks, one closing sentence.
// Technique: the sheet is one bent plane (flat, then a roll, then straight again) whose print, light and shadow follow the bend.
// Sun shines through the raised corner, the corner shades the picture, leaves move in the light.
// Beat 1 the sheet and its question, beat 2 the corner lifts, beat 3 it settles lower and breathes while people talk.
// options: text (print of beat 1; default: its caption), small [print that joins in beat 2, in beat 3] (default: their captions),
// from (scene id whose picture lies underneath; default: the scene before this one), tint (paper colour), leaves (0..1),
// sun [azimuth, elevation]. All captions are printed on the sheet, none floats above it. Needs no earlier scene: without a
// picture a plain coloured sheet lies below.
(ctx, spec) => {
  const { kit, THREE } = ctx, o = spec.options || {}, S = kit.stage({ palette: 'studio' });
  const cap = i => spec.beats?.[i]?.caption || '', words = [o.text ?? cap(0), o.small?.[0] ?? cap(1), o.small?.[1] ?? cap(2)];
  const wrap = (g, t, max) => t.split('\n').flatMap(par => { const out = ['']; for (const w of par.split(' ')) { const n = out.at(-1) ? out.at(-1) + ' ' + w : w; if (g.measureText(n).width > max && out.at(-1)) out.push(w); else out[out.length - 1] = n; } return out; });
  // three prints in one picture: red beat 1, green beat 2, blue beat 3
  const print = kit.canvas(2304, 1440, (g, w, h, font) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'alphabetic';
    const X = 480; let size = 190, L; do { size -= 6; g.font = font('display', size); L = wrap(g, words[0], 1180); } while (size > 70 && (L.length * size > 420 || L.some(l => g.measureText(l).width > 1180)));
    let y = 345 + size * .8; g.fillStyle = '#f00'; for (const l of L) { g.fillText(l, X, y); y += size * 1.16; }
    y += 6; g.font = font('text', 46); for (const [i, c] of [[1, '#0f0'], [2, '#00f']]) { g.fillStyle = c; for (const l of wrap(g, words[i] || '', 760)) { if (l) { g.fillText(l, X + 4, y); y += 64; } } y += 8; } });
  const blank = new THREE.DataTexture(new Uint8Array([54, 92, 120, 255]), 1, 1); blank.needsUpdate = true;
  const U = { tInk: { value: print.t }, tPrev: { value: blank }, uInk: { value: new THREE.Vector3() }, uCurl: { value: new THREE.Vector3(0, .3, 0) }, uTint: { value: new THREE.Color(o.tint || '#f4f1ea') }, uLeaf: { value: o.leaves ?? .7 } };
  const W = kit.world(S, { uniforms: U, quality: .7, glsl: { map: `
    uniform sampler2D tInk,tPrev; uniform vec3 uInk,uCurl,uTint; uniform float uLeaf; vec2 gQ; float gM,gBack,gPx;
    const vec2 H=vec2(2.30,1.44), D=vec2(.819,-.574);
    // the sheet: flat up to the fold line, a roll of radius uCurl.y and angle uCurl.z, straight again. gQ: where on the flat sheet we are
    float sheet(vec3 p){ float c=dot(H,abs(D)),u0=c-uCurl.x,R=uCurl.y,A=uCurl.z,v=dot(p.xy,vec2(-D.y,D.x)); R*=1.+.22*v; float u=dot(p.xy,D)-u0; float best=1e3; vec2 q; vec3 r;
      r=vec3(length(vec2(max(u,0.),p.z)),min(u,0.),p.z); q=p.xy+D*(r.y-u); r.x=length(vec2(r.x,max(box2(q,H),0.))); best=r.x; gQ=q; gBack=-sign(p.z);
      if(A>.001){ float a=atan(u,R-p.z); if(a<-1.) a+=6.28318; float l=length(vec2(u,p.z-R)); a=clamp(a,0.,A); vec2 e=vec2(sin(a),-cos(a))*R+vec2(0.,R); float d=length(vec2(u,p.z)-e); q=p.xy+D*(a*R-u); d=length(vec2(d,max(box2(q,H),0.))); if(d<best){ best=d; gQ=q; gBack=l-R; }
        vec2 P=vec2(sin(A),1.-cos(A))*R,T=vec2(cos(A),sin(A)),w=vec2(u,p.z)-P; float t=max(dot(w,T),0.); d=length(w-T*t); q=p.xy+D*(A*R+t-u); d=length(vec2(d,max(box2(q,H),0.))); if(d<best){ best=d; gQ=q; gBack=w.x*T.y-w.y*T.x; } }
      return best-.0028; }
    float map(vec3 p,float px,bool fine){ float d=sheet(p); gM=1.; float b=p.z+.020; if(b<d){ d=b; gM=0.; } return d; }`,
  world: `
    const vec3 SUN=vec3(1.,.85,.64)*2.95, SKY=vec3(.40,.50,.68)*.52;
    // a branch in front of the window: every leaf an ellipse with a soft edge, two layers that sway against each other
    float leaf(vec2 p){ float s=0.; for(int k=0;k<18;k++){ float L=floor(float(k)/9.); int m=k%9; vec2 g=rot(.5+L*.9)*p*(1.75+L*.95)+vec2(sin(uT*(.37+L*.2)),cos(uT*.29+L))*.07+L*7.3, i=floor(g)+vec2(float(m%3-1),float(m/3-1)); vec2 h=h2(i+L*31.); vec2 d=rot(h.x*5.+.12*sin(uT*.6+h.y*9.))*(g-i-.15-.7*h); d.y+=d.x*d.x*.35; float e=length(d/vec2(.62,.215)); float on=smoothstep(.44,.56,nz(vec3(i*.31+L*5.,2.)).x); s=max(s,smoothstep(1.45,.55,e)*on*(1.-.3*L)); } return 1.-s*uLeaf*.95; }
    float ink(vec2 q){ vec3 t=pow(textureLod(tInk,q/(2.*H)+.5,max(log2(gPx*2304./(2.*H.x)),0.)).rgb,vec3(.4545)); return sat(dot(t,uInk)); }
    vec3 undo(vec3 y){ y=min(y,.97); vec3 a=2.51-2.43*y,b=.03-.59*y,c=-.14*y; return (-b+sqrt(b*b-4.*a*c))/(2.*a); }     // the film curve backwards, so the picture is not graded twice
    vec3 below(vec2 p,float l){ vec2 u=(p-vec2(.62,-.42))/(2.*vec2(1.42,.80))+.5; vec3 c=undo(toLin(textureLod(tPrev,clamp(u,.002,.998),l).rgb)); float e=box2(p-vec2(.62,-.42),vec2(1.42,.80)); return mix(c,vec3(.80,.79,.76),smoothstep(-.002,.002,e)); }
    // one call each of map, shadow and occlusion for paper and picture alike: a long inlined shader does not compile everywhere
    vec4 world(vec3 ro,vec3 rd,float px,float j){ float t=max((ro.z-1.9)/-rd.z*.98,.1); vec3 p; for(int i=0;i<130;i++){ float d=map(ro+rd*t,px*t,false); if(d<px*t*.28||t>9.) break; t+=d*.92; } p=ro+rd*t; vec3 n=vec3(0.); vec2 q; float m,back;
      for(int i=0;i<5;i++){ vec3 k=i>3?vec3(0.):i<1?vec3(1,-1,-1):i<2?vec3(-1,-1,1):i<3?vec3(-1,1,-1):vec3(1,1,1); float d=map(p+k*.0012,.001,false); n+=k*d; if(i>3){ q=gQ; m=gM; back=gBack; } } n=m<.5?vec3(0.,0.,1.):normalize(n); if(dot(n,rd)>0.) n=-n; gPx=px*t*.7;
      vec3 l=uSun,c; float nl=dot(n,l),g=leaf(p.xy-l.xy/l.z*p.z),sh=shadow(p+(nl>0.?n:-n)*(m<.5?.004:.012),l,.011,1.8,8.,j)*g,ao=occlusion(p,n,.26);
      if(m<.5){ vec3 a=below(p.xy,0.)*(.97+.06*nz(vec3(q*180.,1.)).x); c=a*(mix(vec3(sh),vec3(1.,.80,.56)*g,.42*(1.-sh))*max(l.z,0.)*SUN*.95+SKY*(.30+.70*ao)*1.15); c+=SUN*pow(max(dot(normalize(l-rd),n),0.),90.)*.06*sh; }
      else { float f=1.-smoothstep(.0004,.0030,px*t); vec4 a=nz(vec3(q*95.,1.)),b=nz(vec3(q*31.,2.)); n=normalize(n+vec3(a.xy-.5,0.)*.10*f+vec3(b.xy-.5,0.)*.045); bool under=back>0.; nl=dot(n,l);
        float k=ink(q); vec3 alb=uTint*(.955+.05*a.z+.03*b.z); vec3 lit=max(nl,0.)*sh*SUN+max(-nl,0.)*sh*SUN*vec3(1.,.70,.40)*.78*(under?1.-.55*k:1.-.25*k);
        vec3 e=SKY*(.45+.55*ao)*(.8+.2*n.z); vec3 pic=below(p.xy+D*.10,6.); if(under) e+=pic*.13*(1.-n.z*.5)*exp(-p.z*1.3);
        c=alb*(lit+e); if(!under) c*=mix(vec3(1.),vec3(.055,.058,.070),k*(.94+.06*a.w)); else c*=1.-.10*k; }
      return vec4(c,t); }` } });
  W.sun(o.sun?.[0] ?? -122, o.sun?.[1] ?? 30);
  const cue = kit.cues(), pos = new THREE.Vector3(), look = new THREE.Vector3();
  const under = () => { const s = o.from && ctx.snapshots?.[o.from]; U.tPrev.value = s?.texture || ctx.cinema?.previousFrame?.() || blank; };
  return { enter() { cue.reset(); under(); }, resize() { W.reset(); },
    update(state) { under(); const a = state.p[0] ?? 0, b = kit.ease(state.p[1] ?? 0), c = kit.ease(state.p[2] ?? 0), t = state.t, air = b * (.5 * Math.sin(t * .53) + .35 * Math.sin(t * .91 + 1) + .15 * Math.sin(t * 1.7));
      U.uInk.value.set(kit.smooth(kit.clamp(a * 2.2)), kit.smooth(kit.clamp(((state.p[1] ?? 0) - .55) / .4)), kit.smooth(kit.clamp(((state.p[2] ?? 0) - .5) / .4)));
      U.uCurl.value.set(1.84 * b - .24 * c + .022 * air, .27 - .02 * c, 2.12 * b - .16 * c + .05 * air);
      pos.set(.10 * b, -.55 * b + .20 * c, 3.62 - .10 * b + .06 * c); look.set(.06 * b, -.05 * b + .02 * c, 0); W.camera(pos, look, 28);
      cue.update(state, [[(state.p[1] ?? 0) > .08, 'paper', { gain: .5 }], [(state.p[2] ?? 0) > .2, 'paper', { gain: .25 }]]); if (state.dt > 0) ctx.audio.param('room', .12); },
    render(target, state) { W.render(target, state, { post: { exposure: 1, contrast: 1.1, saturation: 1.1, bloom: .12, threshold: 1.6, vignette: .16, grain: .016, halation: .1 } }); } };
}
