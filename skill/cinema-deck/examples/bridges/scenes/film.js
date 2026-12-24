// Five hours of drone film on a light table, one picture for every second: 200 pictures in a strip, 90 strips, 18,000 in all. 1 unit = 1 cm.
// Beat 1: the first strips, a hand away. Beat 2: the whole table, eight metres long, glowing in a dark hall. Beat 3: the light goes out under every picture but one; the magnifier shows what is on it.
// All pictures are drawn. From the facts: the length of the film (hours x 3,600 pictures) and that only one second shows the crack.
(ctx, spec) => {
  const { kit, THREE } = ctx, { clamp } = kit, o = spec.options || {}, S = kit.stage({ fov: 34, near: .5, far: 9000, fog: 0, window: false, palette: { base: 'studio', key: '#fff3e2', keyI: 1.2, fill: '#cfdcec', fillI: .7, ink: '#17191c', muted: '#454a50', post: { exposure: 1, contrast: 1.06, vignette: .22, bloom: .35 } } });
  const COLS = 200, ROWS = Math.round((o.frames || 18000) / COLS), PX = 3.8, PZ = 3.85, HIT = [62, 46], AT = [HIT[0] * PX + 1.9, HIT[1] * PZ + 1.75];
  kit.dof(S, { aperture: 1 });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), kit.shader(S, `
    uniform float uDim,uHall,uQuiet; uniform vec4 uLens; uniform vec2 uHit;
    float hh(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
    float band(vec2 p,float a,float off,float w,float fw){ float d=abs(dot(p,vec2(-sin(a),cos(a)))-off)-w; return smoothstep(fw,-fw,d)*sat(w*1.4/fw+.1); }
    vec3 st0(float ch){ float a=hh(ch*9.1+3.); return a<.5?vec3(.50,.56,.62):a<.8?vec3(.60,.62,.58):vec3(.44,.54,.58); }
    // one second of the flight: steel against sky and brown water. Seconds of the same shot look alike and move on a little
    vec3 shot(vec2 uv,float f,float fw){ float clip=floor(f/31.), k=fract(f/31.); float a=hh(clip*1.7+.3),b=hh(clip*3.1+2.),c=hh(clip*5.3+4.); vec2 p=(uv-.5)*vec2(1.5,1.); fw=fw/2.4+.003; p+=vec2((k-.5)*(b-.5)*1.1,(k-.5)*(c-.5)*.8);
      float ch=floor(clip/11.), h=hh(ch*2.3+.7); float hz=mix(-.75,.55,hh(ch*4.1+5.))+(c-.5)*.35+.10*sin(k*3.); vec3 top=h<.42?vec3(.30,.52,.80):h<.62?vec3(.62,.70,.76):h<.82?vec3(.20,.42,.60):vec3(.94,.56,.36), low=h<.42?vec3(.74,.86,.95):h<.62?vec3(.86,.88,.88):h<.82?vec3(.60,.76,.84):vec3(1.,.80,.56); vec3 sky=mix(low,top,sat((p.y-hz)*1.1+.1)); vec3 wat=mix(h<.42?vec3(.56,.43,.28):h<.62?vec3(.42,.40,.34):h<.82?vec3(.42,.40,.27):vec3(.62,.38,.26),vec3(.30,.38,.24),step(.80,hh(ch*7.7)))*(.86+.28*noise(vec3(p*vec2(9.,34.),clip))); vec3 col=mix(wat,sky,smoothstep(-fw-.01,fw+.01,p.y-hz)); vec3 rail=st0(ch);
      vec3 st=rail*mix(.8,1.1,c); float a1=mix(-.5,.5,a), a2=a1+mix(.9,1.9,b), of=mix(-.22,.22,b);
      float cab=0.; for(int i=0;i<3;i++) cab=max(cab,band(p,1.57+(a-.5)*.25,-.52+float(i)*.42+(b-.5)*.2,.010+.006*c,fw)); col=mix(col,st*.55,cab*.9);
      float m2=band(p,a2,(c-.5)*.5,.055+.04*a,fw); col=mix(col,st*.62,m2); col=mix(col,st*.95,band(p,a2,(c-.5)*.5+.028,.012,fw)*m2);
      float w1=.10+.07*b, m1=band(p,a1,of,w1,fw); vec2 e=vec2(dot(p,vec2(cos(a1),sin(a1))),dot(p,vec2(-sin(a1),cos(a1)))-of); vec3 s1=st*(.80+.30*smoothstep(-w1,w1,e.y))*(.90+.2*noise(vec3(e*vec2(6.,14.),clip+7.))); s1=mix(s1,vec3(.40,.22,.11),.55*smoothstep(.58,.8,noise(vec3(e*vec2(4.,11.),clip+3.)))); float fl=smoothstep(fw,-fw,abs(abs(e.y)-w1+.014)-.008); s1*=1.-.45*fl; vec2 rv=vec2(fract(e.x*13.)-.5,(abs(e.y)-w1+.045)*13.); s1*=1.-.35*smoothstep(.22+fw*13.,.12,length(rv)); col=mix(col,s1,m1); return col; }
    // the second that counts: a tie beam, broken from the top edge almost to the bottom, with rust that has had years
    vec3 broken(vec2 uv,float fw){ vec2 p=(uv-.5)*vec2(1.5,1.); fw=fw/2.4+.0015; float tilt=p.x*.10; float y=p.y-tilt; vec3 col=mix(vec3(.47,.41,.32),vec3(.38,.37,.33),uv.y)*(.90+.2*noise(vec3(p*vec2(7.,30.),1.)))*(.93+.14*noise(vec3(p*vec2(31.,120.),2.))); for(int i=0;i<2;i++) col=mix(col,vec3(.24,.26,.28),band(p,1.50,-.52+float(i)*1.03,.018,fw)); 
      float w=.255, m=smoothstep(fw,-fw,abs(y+.02)-w); float g=(y+.02)/w; vec3 st=vec3(.56,.585,.60)*(.80+.22*sat(g*.5+.5)); st*=.88+.24*noise(vec3(p*vec2(5.,16.),4.)); st*=.94+.12*noise(vec3(p*vec2(60.,90.),9.)); st=mix(st,vec3(.75,.77,.78),smoothstep(fw,-fw,abs(g-.93)*w-.012)); st*=1.-.5*smoothstep(fw,-fw,abs(abs(g)-.84)*w-.004); vec2 rv=vec2(fract(p.x*15.)-.5,(abs(g)-.70)*w*15.); st*=1.-.4*smoothstep(.24+fw*15.,.14,length(rv)); st=mix(st,st*1.35,smoothstep(.12,.05,length(rv-vec2(-.06,.06))));
      float path=.115+.030*(noise(vec3(y*9.,3.,1.))-.5)*2.+.016*(noise(vec3(y*31.,5.,1.))-.5)*2.+.05*(g+1.)*.5; float top=sat((g+.78)/1.78); float open=.0015+.026*pow(top,1.4); float d=abs(p.x-path)-open; float in_=step(-.80,g); float rust=smoothstep(.17,.0,abs(p.x-path)-.012)*(.45+.55*noise(vec3(p*vec2(16.,9.),6.)))+.5*smoothstep(.10,0.,abs(p.x-path-.02))*smoothstep(.2,-.9,g); st=mix(st,mix(vec3(.33,.135,.055),vec3(.55,.28,.12),noise(vec3(p*38.,3.))),sat(rust)*.88); st=mix(st,vec3(.010),smoothstep(fw,-fw,d)*in_); st=mix(st,vec3(.80,.62,.48),smoothstep(fw*1.5,0.,abs(d+.0)-.003)*in_*.5*step(p.x,path)); return mix(col,st,m); }
    void main(){ vec2 q=wp.xz; float lens=length(q-uLens.xy); vec2 dx=dFdx(q),dy=dFdy(q); float fw=max(length(dx),length(dy))*.6; bool in_=lens<uLens.z; if(in_){ vec2 e=(q-uLens.xy)/uLens.w; float r=lens/uLens.z; q=uHit+e*(1.+.10*r*r); fw/=uLens.w; }
      // the table: milky glass, tubes behind it, a little uneven
      vec3 lamp=vec3(1.,.975,.93)*(.93+.05*sin(q.y*.11)+.03*noise(vec3(q*.05,1.))); vec3 c=lamp; vec2 id=floor(vec2(q.x/${PX}.,q.y/PZZ)); 
      if(id.x>=0.&&id.x<COLSS&&id.y>=0.&&id.y<ROWSS){ vec2 u=q-id*vec2(${PX}.,PZZ); float f=id.y*COLSS+id.x; vec3 base=vec3(.030,.024,.022); float strip=smoothstep(fw,-fw,abs(u.y-1.75)-1.75); vec2 im=u-vec2(1.9,1.75); float pic=smoothstep(fw,-fw,max(abs(im.x)-1.8,abs(im.y)-1.2)); vec2 uv=vec2(im.x/3.6+.5,.5-im.y/2.4); vec3 s=base; float gm=2.; bool hit=abs(id.x-HITX)<.5&&abs(id.y-HITY)<.5;
        s=mix(s,pow(hit?broken(uv,fw):shot(uv,f,fw),vec3(1.9)),pic); float hx=mod(q.x,.475)-.2375, hy=abs(abs(u.y-1.75)-1.48); float hole=smoothstep(fw,-fw,max(abs(hx)-.13,hy-.095)); s=mix(s,vec3(1.),hole*sat(.35/fw)); float grain=noise(vec3(q*9.,2.)); s*=.97+.06*grain; c=mix(c,lamp*s,strip); }
      float lit=(id.x==HITX&&id.y==HITY&&abs(q.x-(HITX+.5)*3.8)<1.81&&abs(q.y-HITY*PZZ-1.75)<1.21)?1.:0.; if(!in_) c*=max(lit,uDim+(1.-uDim)*(.012+.09*exp(-max(length(wp.xz-(vec2(HITX,HITY)+.5)*vec2(3.8,PZZ))-3.,0.)*.10)));
      if(in_){ float r=lens/uLens.z; vec2 e=(wp.xz-uLens.xy)/uLens.z; c*=1.-.55*smoothstep(.80,1.,r); c+=vec3(1.,.98,.94)*.16*smoothstep(.10,.0,abs(length(e-vec2(.10,.14))-.92))*smoothstep(.0,-.8,e.x+e.y*.6)*smoothstep(1.,.9,r); } else c*=1.-.45*sat(uDim)*exp(-max(lens-uLens.z-.5,0.)*1.1)*step(0.,uLens.x);
      // the table ends a hand's breadth beyond the film; behind that a dark hall with a stone floor that takes its light
      vec2 far=max(max(vec2(-9.)-wp.xz,wp.xz-vec2(COLSS*3.8+9.,ROWSS*PZZ+9.)),0.); float off=length(far); if(off>0.&&!in_){ float rim=smoothstep(3.2,2.8,off); vec3 fl=vec3(.020,.024,.031)*(.75+.5*noise(vec3(wp.xz*.035,3.)))*(.85+.3*noise(vec3(wp.xz*.4,5.))); vec2 tile=abs(fract(wp.xz/90.)-.5)*90.; fl*=1.-.35*smoothstep(1.2+fw,.4,45.-max(tile.x,tile.y)); fl+=vec3(1.,.96,.88)*uDim*(.16*exp(-off*.045)+.035*exp(-off*.008)); vec3 room=mix(fl,vec3(.055,.058,.064)*(.6+.8*uDim),rim); c=mix(c,room,smoothstep(16.,60.,uHall)); }
      c*=1.-.62*uQuiet*smoothstep(-5.,-10.,wp.x-uHit.x);   /* a calm field for the words */
      c*=mix(1.06,.66,smoothstep(20.,110.,uHall)); o=vec4(c,1.); }`.replace(/PX}\./g, 'PX}').replace(/PZZ/g, PZ.toFixed(3)).replace(/COLSS/g, COLS.toFixed(1)).replace(/ROWSS/g, ROWS.toFixed(1)).replace(/HITX/g, HIT[0].toFixed(1)).replace(/HITY/g, HIT[1].toFixed(1)).replace(/3\.8\./g, '3.8'),
    { uDim: 1, uHall: 0, uQuiet: 0, uLens: new THREE.Vector4(-900, -900, 5.2, 2), uHit: new THREE.Vector2(...AT) }));
  table.rotation.x = -Math.PI / 2; table.position.set(COLS * PX / 2 - 15, 0, ROWS * PZ / 2 - 15); table.userData.noCast = true; S.world.add(table);
  // the magnifier lies flat; the group's origin is the middle of its lens. The lens itself is clear: the table's shader bends the picture under it
  const glass = new THREE.Group(), body = kit.model(S, 'magnifier', { size: 22, at: [0, 0, 0] }); S.world.add(glass); glass.add(body); body.rotation.x = -Math.PI / 2; body.position.set(0, 0, 16.65); body.traverse(m => { if (m.isMesh && (m.material?.transparent || /lens/.test(m.name + m.material?.name))) m.visible = false; });
  const REST = [27.5, 6.2], box = (a, b) => new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(...b)), few = box([REST[0] - 6, 0, REST[1] - 6], [REST[0] + 6, .5, REST[1] + 6]), all = box([0, 0, 0], [COLS * PX, .1, ROWS * PZ]), one = box([AT[0] - 5, 0, AT[1] - 5], [AT[0] + 5, .5, AT[1] + 5]); let beat = 0; kit.hero(S, () => [few, all, one][beat]);
  // the pose over the whole table and the pose over one picture; between them the dive keeps the lit picture in the frame
  const P0 = [330, 184, 440], L0 = [38, 0, 176], A3 = new THREE.Vector3(AT[0], 0, AT[1]), rel = (p, l) => { const a = new THREE.Vector3(...p).sub(A3), b = new THREE.Vector3(...l).sub(A3), d = a.length(); return { d, a: a.divideScalar(d), b: b.divideScalar(d) }; };
  const P1 = [AT[0] - 6.3, 26, AT[1] + 7], L1 = [AT[0] - 6.3, 0, AT[1] + .2], from = rel(P0, L0), to = rel(P1, L1), v = new THREE.Vector3();
  const rig = kit.shots(S, [
    { pos: [13.5, 25, 20], look: [20.5, 0, 2.2], fov: 34, aperture: .4 }, { pos: [16.5, 23.5, 19], look: [21.5, 0, 2.2], fov: 34, aperture: .4 },
    { pos: P0, look: L0, fov: 40, log: true, ease: 'glide', hold: .25, aperture: 0 },
    { pos: P1, look: L1, fov: 32, log: true, ease: 'glide', start: .20, hold: .12, aperture: .12 }]);
  // the cut into this scene: the last picture of the scene before shrinks onto one picture of the film
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), table.material); slot.rotation.x = -Math.PI / 2; slot.position.set(4 * PX + 1.9, .01, 1 * PZ + 1.75); slot.visible = false; S.world.add(slot);
  const caps = kit.captions(S, spec.beats), cue = kit.cues(), U = table.material.uniforms;
  return { enter() { cue.reset(); },
    update(state) { const p1 = state.p[1] ?? 0, p2 = state.p[2] ?? 0; beat = state.beat; rig.pose(state);
      if (p2 > 0) { // the dive holds on to the lit picture: everything is measured from it, in units of the distance that is left
        const k = kit.EASE.glide(clamp((p2 - .20) / .62)), d = Math.exp(Math.log(from.d) + (Math.log(to.d) - Math.log(from.d)) * k), c = S.camera;
        c.position.copy(from.a).lerp(to.a, k).multiplyScalar(d).add(A3); c.fov = 40 - 8 * k; c.updateProjectionMatrix(); c.lookAt(v.copy(from.b).lerp(to.b, k).multiplyScalar(d).add(A3)); c.updateMatrixWorld(); }
      U.uHall.value = S.camera.position.y; U.uQuiet.value = kit.smooth(clamp((p2 - .55) / .2)); const off = kit.smooth(kit.clamp((p2 - .02) / .10)); U.uDim.value = 1 - .925 * off - .062 * kit.smooth(clamp((p2 - .55) / .25)); const on = kit.ease(kit.clamp((p2 - .62) / .30));
      const at = p2 > 0 ? [AT[0] + (1 - on) * 15, AT[1] + (1 - on) * 7] : REST; U.uLens.value.set(at[0], at[1], 5.2, p2 > 0 ? 1.5 + 1.1 * on : 1.7); U.uHit.value.set(...(p2 > 0 ? [AT[0] + (at[0] - AT[0]), at[1]] : [at[0] - .6, at[1] + .4])); glass.position.set(at[0], .75, at[1]); glass.rotation.y = p2 > 0 ? .55 - .15 * on : .62; caps.update(state);
      cue.update(state, [[p1 > .06, 'whoosh', { gain: .3, pitch: .7 }], [p2 > .02, 'switch', { gain: .8 }], [p2 > .9, 'tap', { gain: .5 }]]); kit.tick(S, state, 0); },
    render(target, state) { kit.finish(S, target, state); }, portal: kit.portal(S, slot) };
}
