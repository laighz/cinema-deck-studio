// The light of the kit: what a surface receives from the sun and from the place it stands in, soft shadows, contact shadows,
// light shafts, polished floors and a real sky. Written for WebGL 2; formulas and sources are in references/shaders.md.
// Serialized into the deck next to the kit with toString(), so no imports and no closures over module scope.
export function cinemaLight(ctx, K) {
  const { THREE, gfx, V, color } = K, once = (key, make) => (gfx.cinemaLight ||= {})[key] ||= make();
  const SIZE = 128, LEVELS = 5;   // surroundings: a cube of 6 x 128 px; level 4 (6 x 8 px) is what a matt surface receives

  // ------------------------------------------------------------------------------------------------ in every surface shader
  // Set before shade(), lit() or surf(): occl extra shadow of the key, gloss 0-1 for lit() (0 matt), rimK strength of rim light and mirroring, micro fine
  // grain, soft 0-1 light under the skin (fruit, bread, wax, snow) in the colour softC, coat 0-1 varnish or glaze, thin 0-1: how much light passes through a
  // sheet that is lit from behind (paper .3, leaf .45, cloth .2) in the colour thinC (kSh then counts for the lit side), cavity: baked occlusion.
  // Read after them: kSh share of the key light that reached the point, kDir share of the brightness that contact shadows must leave alone.
  // A lamp slot can stand for a whole grid of lamps (lampR: steps in x and z, counts in x and z). Every slot looks up the one lamp of the grid that lies on its side of
  // the point (lampO.xy), so a street or a hall with hundreds of lamps costs as much as four. lampO.z: how far the wave of switching on has come, in rows.
  const LAMP = `vec3 lampAt(int i, vec3 p, out vec3 l){ vec3 at=lampP[i].xyz; float on=1.; l=vec3(0.,1.,0.);
      if(lampR[i].z>.5){ vec2 c=floor((p.xz-at.xz)/lampR[i].xy)+lampO[i].xy; if(lampR[i].z<1.5) c.x=0.; if(lampR[i].w<1.5) c.y=0.; if(c.x<0.||c.y<0.||c.x>lampR[i].z-.5||c.y>lampR[i].w-.5) return vec3(0.); at.xz+=c*lampR[i].xy; on=clamp((lampO[i].z-c.y-abs(c.x-.5*(lampR[i].z-1.))*lampO[i].w)*3.,0.,1.); if(on<=0.) return vec3(0.); }
      vec3 d=at-p; float q=dot(d,d), w=q*lampP[i].w; l=d*inversesqrt(max(q,1e-8)); if(w>=1.) return vec3(0.); w=1.-w*w;
      vec3 e=on*lampC[i].rgb*w*w/(q+lampC[i].w)*(lampD[i].w<-1.?1.:smoothstep(lampD[i].w,mix(lampD[i].w,1.,.5),-dot(l,lampD[i].xyz))); return max(e.r,max(e.g,e.b))>1e-4?e*lampGap(p,at):vec3(0.); }`;
  const HEAD = `uniform samplerCube envMap; uniform sampler2D dfgMap, skyMap; uniform vec3 envAt, envLo, envHi; uniform float envOn, skyOn, skyK, coolMax, skyI, groundI, sunSize, shareOn, jig, lampN; uniform vec4 lampP[16], lampC[16], lampD[16], lampR[16], lampO[16];
    const float PI=3.14159265; const vec3 LUM=vec3(.2126,.7152,.0722);
    float occl=1., gloss=0., rimK=1., micro=.5, soft=0., coat=0., thin=0., cavity=1., dull=0., kSh=1., kDir=1.; vec3 softC=vec3(1.,.45,.25), thinC=vec3(1.), skin=vec3(0.); vec4 seen=vec4(0.);   // dull: how much of the mirror light a loose thing like grass swallows; skin: normal of the varnish (smooth over a rough body); seen: picture and share of what a mirroring plane shows
    float pattern(vec3 p); float sunAt(vec3 p); float lampGap(vec3 p, vec3 at);   // the light pattern of the scene: written once per scene, asked by surfaces, dust, flakes, mist and shafts
    float ign(vec2 p){ p+=5.588238*jig; return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }   // interleaved gradient noise: even in every small neighbourhood, another pattern each frame (jig), so the eye sees none
    vec2 vogel(int i, float n, float a){ float t=float(i)*2.39996323+a; return sqrt((float(i)+.5)/n)*vec2(cos(t),sin(t)); }
    // Lamp i (kit.lamps): its light on a point and the direction it comes from. Falls with the square of the distance and ends softly at its range.
    ${LAMP}
    // the real sky of kit.sky({ real: true }): azimuth from the sun and height, finer towards the horizon
    vec3 skyT(vec3 d){ float az=acos(clamp(dot(normalize(d.xz+1e-5),normalize(sunDir.xz+1e-5)),-1.,1.))/PI, el=asin(clamp(d.y,-1.,1.))/(PI*.5); return textureLod(skyMap,vec2(az,.5+.5*sign(el)*sqrt(abs(el))),0.).rgb*skyK; }`;
  const BODY = `
    // Soft shadows that are sharp where the object touches the ground and widen with distance: first find how far away the caster is, then
    // soften over the width a light of that size gives. The depth of the receiving plane is followed, so slopes do not shade themselves. The search looks
    // straight up first and then sixteen times around: with eight tries single pixels missed a pen or a strap and stood as bright dots in its shadow.
    float shadowAt(vec3 p, vec3 n){ if(shadowOn<.5) return 1.; vec3 X=vec3(shadowMat[0][0],shadowMat[1][0],shadowMat[2][0]), Y=vec3(shadowMat[0][1],shadowMat[1][1],shadowMat[2][1]);
      float inv=length(X), range=2./length(vec3(shadowMat[0][2],shadowMat[1][2],shadowMat[2][2])), px=1./float(textureSize(shadowMap,0).x), tx=2.*px/inv;
      vec2 tilt=clamp(vec2(dot(n,X),dot(n,Y))/inv/max(dot(n,keyDir),.15),-3.,3.); vec3 s=(shadowMat*vec4(p+n*tx*1.6,1.)).xyz*.5+.5; vec2 e=min(s.xy,1.-s.xy); if(min(e.x,e.y)<=0.||s.z>1.) return 1.;
      vec2 g=tilt*2./inv/range; float eps=tx*(1.+length(tilt))/range, a=ign(gl_FragCoord.xy)*6.2832, reach=max(sunSize*.14,px*3.), zb=0., nb=0., least=px*shadowSoft;
      float M=lod>.9?16.:lod>.6?12.:8.; for(int i=0;i<16;i++){ if(float(i)>=M) break; vec2 d=i==0?vec2(0.):vogel(i,M,a)*reach; float z=textureLod(shadowMap,s.xy+d,0.).r; if(z<s.z+dot(g,d)-eps){ zb+=z; nb+=1.; } }
      if(nb<.5) return 1.; float w=clamp((s.z-zb/nb)*range*sunSize*inv*.25,least,reach), N=min(lod>.9?32.:lod>.6?16.:8.,8.+w/px*1.6), sum=0.;   // wide edges get more samples, sharp ones need few
      for(int i=0;i<32;i++){ if(float(i)>=N) break; vec2 d=vogel(i,N,a+1.7)*w; sum+=step(s.z+dot(g,d)-eps,textureLod(shadowMap,s.xy+d,0.).r); }
      return mix(1.,sum/N,smoothstep(0.,.05,min(e.x,e.y))); }
    // What a surface of this roughness mirrors in direction r: the captured surroundings, blurred ahead of time.
    // In a room with known walls (envOn 2) the direction is bent to where the ray from p really meets them, so flat things mirror the right spot.
    vec3 envR(vec3 r, float rough, vec3 p){ if(envOn>1.5){ vec3 q=clamp(p,envLo+.01,envHi-.01), a=(envHi-q)/r, b=(envLo-q)/r, m=max(a,b); r=q+r*min(min(m.x,m.y),m.z)-envAt; } if(envOn>.5) return textureLod(envMap,r,4.*rough*(2.-rough)).rgb; vec3 calm=mix(groundC*.35+fillC*.08,sky1*.45+fillC*.25,.5+.5*r.y); return mix(envC(r),calm,smoothstep(.08,.7,rough)); }
    vec3 envR(vec3 r, float rough){ return envR(r,rough,envAt); }
    float sunAt(vec3 p){ return cloudShadow(p)*pattern(p); }
    // Light that is not the key has a direction: the colour of the sky from above, from below what the ground sends back of the sun that lies on it. No grey
    // constant. Where the scene has photographed its surroundings, they add the walls: a white cup in a green room gets a green side.
    vec3 bounce(){ return groundC*(keyC*max(keyDir.y,.2)*.42+fillC*.3)*groundI; }
    // White things must stay white in the shade: the blue of this light may be at most coolMax times its red. Every palette sets its own limit.
    vec3 tame(vec3 c){ float l=dot(c,LUM), d=(c.b-l)-coolMax*(c.r-l), m=(coolMax-1.)*l; return d>m?mix(vec3(l),c,m/max(d,1e-6)):c; }
    // The photograph decides mostly how bright each side is and only partly its colour: a room full of lamp light would else fill its own shadows with orange.
    vec3 ambient(vec3 n){ vec3 g=bounce(), s=fillC*.36*skyI, a=mix(g,s,.5+.5*n.y); if(envOn>.5){ vec4 e=textureLod(envMap,n,4.); vec3 q=e.rgb*e.a; float la=max(dot(a,LUM),1e-5), lq=max(dot(q,LUM),1e-5); a=mix(a/la,q/lq,.22)*mix(la,lq*dot(mix(g,s,.6),LUM),.75); } return tame(a)+faceC*clamp(.4-.6*dot(n,camAhead),0.,1.); }   // faceC: a shimmer on what faces the lens
    // Highlight of the key: GGX with height-correlated masking, as a multiple of the light on a white wall.
    vec3 glint(vec3 F0, float rough, vec3 n, vec3 v, vec3 l){ vec3 h=normalize(v+l); float nl=max(dot(n,l),0.), nv=max(dot(n,v),.02), nh=max(dot(n,h),0.), a=max(rough*rough,.006), a2=a*a, d=(nh*a2-nh)*nh+1.;
      return (F0+(1.-F0)*pow(1.-clamp(dot(v,h),0.,1.),5.))*min(a2/(d*d)*.5/mix(2.*nl*nv,nl+nv,a),36.)*nl; }
    float eonE(float mu, float r){ float m=1.-mu; return (1.+r*m*(.0571085289+m*(.491881867+m*(-.332181442+m*.0714429953))))/(1.+.2877934*r); }
    // One surface: colour, roughness 0-1, metal 0-1, normal, place, glow. Rough diffuse (EON), GGX highlight, mirrored surroundings with the energy that
    // single scattering loses, varnish, light under the skin. Without surroundings (envOn 0) it falls back to the palette.
    vec3 surf(vec3 base, float rough, float metal, vec3 n, vec3 p, float glow){ vec3 v=normalize(camPos-p), ng=cross(dFdx(p),dFdy(p)), dn=max(abs(dFdx(n)),abs(dFdy(n)));
      float ga=dot(ng,ng); ng=ga>0.?ng*inversesqrt(ga):n; if(dot(ng,v)<0.) ng=-ng; rough=clamp(rough+min(.5*max(max(dn.x,dn.y),dn.z),.25),.045,1.);   // a normal that turns within one pixel widens the highlight instead of sparkling
      float t=dot(n,keyDir), nl=max(t,0.), nv=clamp(abs(dot(n,v)),.02,1.); kSh=occl*sunAt(p); if(t>0.||soft+thin>0.) kSh*=shadowAt(p,t<0.&&thin>0.?-n:n); else kSh=0.;
      vec3 wrap=soft*softC*.55, dl=max(vec3(t)+wrap,0.)/((1.+wrap)*(1.+wrap)), sun=keyC*dl*1.05*mix(vec3(kSh),vec3(occl),wrap*(1.-smoothstep(-.2,.5,t))), sky=ambient(n)*cavity;
      float wet=0.; if(waterOn>.5&&p.y<waterLvl+seaH*.6){ float dep=max(seaY(p.xz)-p.y,0.); wet=smoothstep(0.,.3,dep); vec2 bn=bent(); vec3 lw=normalize(vec3(bn.x,1.,bn.y)); vec2 cq=p.xz+bn*dep; float cf=max(0.,log2(length(fwidth(cq))*5.+1e-4)), ci=exp2(floor(cf)), cs=caustic(cq/ci); if(cf>0.) cs=mix(cs,caustic(cq/ci*.5),fract(cf)); /* the net of light never gets finer than the pixels: far off the broad waves draw it */ sun=mix(sun,dayC()*soak(dep*1.1)*max(dot(n,lw),0.)*occl*(.24+5.5*cs),wet); sky=mix(sky,murk(n,dep)*1.5*cavity,wet); kSh*=1.-.85*wet; }
      float s=dot(keyDir,v)-t*nv, st=s>0.?s/max(max(nl,nv),.02):s, AF=1./(1.+.2877934*rough), av=AF*(1.+.0724882*rough), rest=(1.-eonE(nv,rough))*(1.-eonE(nl,rough))/max(1.-av,1e-4); vec3 rho=base*(1.-metal);
      vec3 F0=mix(vec3(.04),base,metal), r=reflect(-v,n), glow2=vec3(0.), spark=vec3(0.), varn=vec3(0.), through=vec3(0.);
      for(int i=0;i<16;i++){ if(float(i)>=lampN) break; vec3 a, e=lampAt(i,p,a); if(e.r+e.g+e.b<=1e-5) continue; float q=dot(n,a); if(q>0.){ spark+=e*glint(F0,rough,n,v,a); if(coat>0.) varn+=e*glint(vec3(.04),.12,dot(skin,skin)>0.?skin:n,v,a)*coat; } else if(thin>0.) through-=e*q; glow2+=e*max(vec3(q)+wrap,0.)/((1.+wrap)*(1.+wrap)); }
      vec3 L=(sun*(1.+rough*st)+glow2*1.05)*AF+sky, many=rho*rho*av/(1.-rho*(1.-av))*rest*sun;
      // light through paper, leaves, cloth
      if(thin>0.) through=(through+keyC*kSh*(max(-t,0.)+.5*pow(max(dot(-v,keyDir),0.),5.)))*thin*thinC*base*1.12; vec2 ab=texture(dfgMap,vec2(nv,rough)).xy; vec3 Fe=F0*ab.x+ab.y; Fe*=1.+F0*(1./max(ab.x+ab.y,.05)-1.); float hz=min(1.+dot(r,ng),1.);
      vec3 c=rho*L*(1.-dot(Fe,LUM))*1.12+many*1.12+through;   // the light keeps its full colour: warm where the sun lies, cool in the shade
      float so=clamp(pow(nv+cavity,exp2(-16.*rough-1.))-1.+cavity,0.,1.)*hz*hz; vec3 key=keyC*kSh, hot=(key*glint(F0,rough,n,v,keyDir)+spark)*(1.-dull), back=(1.-dull)*mix(envR(normalize(mix(r,n,rough*rough*.5)),rough,p),seen.rgb,seen.a)*Fe*so*rimK;
      back*=1.-.85*wet; hot*=1.-.95*wet; float rim=(1.-wet)*pow(1.-clamp(dot(n,v),0.,1.),3.)*(1.-.92*smoothstep(.45,.9,ng.y));   // a rim lifts a thing off its background; on the ground it was a grey veil against the light
      back+=keyC*rim*rimK*(.02+.26*max(dot(-v,keyDir),0.))*(.4+.6*nl*kSh)*(1.-metal);
      if(coat>0.){ vec3 nk=dot(skin,skin)>0.?skin:n; float Fc=coat*(.04+.96*pow(1.-clamp(abs(dot(nk,v)),0.,1.),5.)); c*=1.-Fc; hot=hot*(1.-Fc)+key*glint(vec3(.04),.12,nk,v,keyDir)*coat+varn; back=back*(1.-Fc)+mix(envR(reflect(-v,nk),.16,p),seen.rgb,seen.a)*Fc*hz*hz*cavity; }
      vec3 lamp=mix(accent,base*1.5,.6)*glow*(.45+.55*light)*(.92+.08*sin(seconds*2.)), straight=(rho*(sun*(1.+rough*st)+glow2)*AF*1.12+many+through+hot)+lamp;   // glow in the object's own colour, warmed by the accent
      c+=hot+back+lamp; kDir=clamp(dot(straight,LUM)/max(dot(c,LUM),1e-4),0.,1.); return c; }
    vec3 lit(vec3 base, vec3 n, vec3 p, float glow){ if(micro>0.){ Grain s=grain(dMineral,vec2(.03,.7)); base*=1.+micro*(.3*s.h+.24*s.b); n=bump(n,s.g,micro*.14); } return surf(base,clamp(.95-gloss*.8,.12,.95),0.,n,p,glow); }
    vec3 shade(vec3 base, vec3 n, vec3 p, float glow){ return fogged(lit(base,n,p,glow),p); }
    // A polished floor: the scene as the plane mirrors it, sharp at the foot of things and softer the farther the light travels.
    uniform sampler2D mirMap; uniform mat4 mirMat; uniform vec2 mirLens; uniform float mirOn, mirY;
    vec4 mirrored(vec3 p, vec3 n, float rough){ if(mirOn<.5) return vec4(0.); vec4 q=mirMat*vec4(p.x,mirY,p.z,1.); vec2 uv=q.xy/q.w+n.xz*.05, size=vec2(textureSize(mirMap,0)); float d0=q.w, a=ign(gl_FragCoord.xy)*6.2832, d1=0., k=0.;
      for(int i=0;i<4;i++){ float z=textureLod(mirMap,uv+vogel(i,4.,a)*.02*rough,0.).a; if(z>0.){ d1+=z; k+=1.; } } float way=k>0.?max(d1/k-d0,0.):d0, wide=max(2.*rough*rough*way/(d0+way)/mirLens.y,1.6/size.y), lv=max(log2(wide*size.y*.55),0.);
      float nv=max(dot(normalize(camPos-p),n),.05); vec4 s=vec4(0.); for(int i=0;i<12;i++){ vec2 d=vogel(i,12.,a)*wide*vec2(nv*mirLens.y/mirLens.x,1.); vec4 c=textureLod(mirMap,clamp(uv+d,.002,.998),lv); float w=step(1e-3,c.a); s+=vec4(min(c.rgb,vec3(20.)),1.)*w; } return vec4(s.rgb/max(s.a,1.),s.a/12.); }`;

  // ------------------------------------------------------------------------------------------------ the pattern of the light
  // Large surfaces are rarely lit evenly: window bars, leaves, blinds, clouds. One function per scene answers "how much of the sun reaches this point?", and
  // surfaces, dust, flakes, mist and shafts all ask it, so they always agree. Edges get softer the farther the light travels, as wide as the sun is (shadows: sun).
  // kit.stage({ pattern: one or a list of
  //   { kind: 'window', at: [x, y, z] middle of the opening, facing: [x, y, z] into the room, size: [w, h], bars: [columns, rows], bar: thickness, repeat: [count, step],
  //     aim: [x, y, z] a point that has to stand in the light: the opening then sits in the wall (through `at`) exactly where the sun reaches that point }
  //   { kind: 'leaves', height: of the crown above y = 0, scale: size of the gaps, density: 0-1, sway }   { kind: 'glsl', code: 'float mine(vec3 p){ … }', call: 'mine', uniforms } })
  // lamps: 'name' in a glsl pattern names a function of the same code that answers the question for kit.lamps(): float name(vec3 p, vec3 lamp), 0-1, how much gets through.
  const NOISE = `float hash(vec2 p){ return fract(sin(dot(p,vec2(91.13,67.73)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=.5; } return s; }`;
  const CLOUD = `float cloudDensity(vec2 x){ vec2 q=x*cScale+cWind*seconds*.006; float w=fbm(q*.45+3.1); float n=fbm(q+vec2(w*1.8,w*1.2)); return smoothstep(1.-cCover,1.-cCover+.3,n); }
    float cloudShadow(vec3 p){ if(cloudOn<.5||p.y>cH) return 1.; vec2 q=p.xz+sunDir.xz/max(sunDir.y,.1)*(cH-p.y); return 1.-.7*cloudDensity(q); }`;
  const EVEN = 'float pattern(vec3 p){ return 1.; }\nfloat lampGap(vec3 p, vec3 at){ return 1.; }\n';
  function pattern(spec, sun) {
    const list = [].concat(spec || []), uniforms = {}, code = [], calls = [], gaps = [];
    list.forEach((o, i) => {
      if (o.kind === 'window') { const n = V(...(o.facing || [1, 0, 0])).normalize(), [w, h] = o.size || [4, 6], [c, r] = o.bars || [2, 3], [count, step] = o.repeat || [1, 1], at = V(...(o.at || [0, 0, 0])); if (o.aim) { const a = V(...o.aim), c = sun.dot(n); if (Math.abs(c) < .05) throw new Error('Light pattern: the sun runs along the window wall. Turn the sun or the wall.'); const k = at.sub(a).dot(n) / c; at.copy(a).addScaledVector(sun, k); } uniforms['pwA' + i] = { value: at }; uniforms['pwN' + i] = { value: n }; uniforms['pwS' + i] = { value: new THREE.Vector4(w, h, step, count) }; uniforms['pwB' + i] = { value: V(c, r, o.bar ?? w * .04) };
        code.push(`uniform vec3 pwA${i}, pwN${i}, pwB${i}; uniform vec4 pwS${i};
    float pat${i}(vec3 p){ float c=dot(keyDir,pwN${i}); if(abs(c)<.02) return 0.; float t=dot(pwA${i}-p,pwN${i})/c; if(t<0.) return 1.; vec3 q=p+keyDir*t-pwA${i}; float x=dot(q,normalize(cross(vec3(0.,1.,0.),pwN${i}))), e=max(t*sunSize*.5,1e-3), h=pwB${i}.z*.5;
      x-=clamp(floor(x/pwS${i}.z+.5+.5*mod(pwS${i}.w+1.,2.)),-floor((pwS${i}.w-1.)*.5),ceil((pwS${i}.w-1.)*.5))*pwS${i}.z-.5*mod(pwS${i}.w+1.,2.)*pwS${i}.z; vec2 a=vec2(x,q.y), s=pwS${i}.xy, d=abs(a)-s*.5, z=s/pwB${i}.xy, g=abs(fract((a/s+.5)*pwB${i}.xy+.5)-.5)*z;
      vec2 m=1.-smoothstep(-e,e,d), b=1.-(1.-smoothstep(h-e,h+e,g))*min(1.,h/e); return m.x*m.y*b.x*b.y; }`); }
      else if (o.kind === 'leaves') { uniforms['plA' + i] = { value: new THREE.Vector4(o.height ?? 8, o.scale ?? 1, o.density ?? .5, o.sway ?? .06) };
        code.push(`uniform vec4 plA${i}; float pat${i}(vec3 p){ float t=max(plA${i}.x-p.y,0.)/max(keyDir.y,.12), e=clamp(t*sunSize*.6/plA${i}.y,.05,.45), k=.35+.65*smoothstep(0.,plA${i}.x*.3+.01,t); vec2 q=(p+keyDir*t).xz/plA${i}.y; q+=plA${i}.w*vec2(sin(seconds*.7+q.y*.8)+.5*sin(seconds*1.9+q.x*2.1),cos(seconds*.6+q.x*.9)); float n=noise(q)*.55+noise(q*2.17+vec2(3.1,7.7))*.3+noise(q*4.6+1.3)*.15; return 1.-k*(1.-smoothstep(plA${i}.z-e,plA${i}.z+e*.6,n)); }`); }
      else if (o.kind === 'glsl') { Object.assign(uniforms, o.uniforms || {}); code.push(o.code); if (o.lamps) gaps.push(`${o.lamps}(p,at)`); if (!o.call) return; code.push(`float pat${i}(vec3 p){ return ${o.call}(p); }`); }
      else throw new Error('Light pattern "' + o.kind + '" does not exist. Use window, leaves or glsl.');
      calls.push(`pat${i}(p)`); });
    return { uniforms, lamps: gaps.length > 0, code: code.join('\n') + `\n    float pattern(vec3 p){ return ${calls.join('*') || '1.'}; }\n    float lampGap(vec3 p, vec3 at){ return ${gaps.join('*') || '1.'}; }\n` };
  }
  // The same question for programs that are not surfaces (dust, flakes, shafts): sunAt(p), and sunShade(p) with the shadow map on top.
  const sunCode = S => `uniform vec3 keyDir, sunDir; uniform float seconds, sunSize, cloudOn, cH, cCover, cScale, shadowOn; uniform vec2 cWind; uniform highp sampler2D shadowMap; uniform mat4 shadowMat; uniform float lampN; uniform vec4 lampP[16], lampC[16], lampD[16], lampR[16], lampO[16]; ${NOISE} ${CLOUD} ${S.pattern?.code || EVEN} ${LAMP}
    vec3 lampSum(vec3 p){ vec3 s=vec3(0.), l; for(int i=0;i<16;i++){ if(float(i)>=lampN) break; float a=lampR[i].z>.5?1.:lampO[i].x; if(a>0.) s+=lampAt(i,p,l)*a; } return s; }
    float sunAt(vec3 p){ return cloudShadow(p)*pattern(p); }
    float sunShade(vec3 p){ float l=sunAt(p); if(shadowOn>.5){ vec3 s=(shadowMat*vec4(p,1.)).xyz*.5+.5; if(s.x>0.&&s.y>0.&&s.x<1.&&s.y<1.&&s.z<1.) l*=step(s.z-.0015,textureLod(shadowMap,s.xy,0.).r); } return l; }`;
  const sunSet = S => ({ ...Object.fromEntries(['keyDir', 'sunDir', 'seconds', 'sunSize', 'cloudOn', 'cH', 'cCover', 'cScale', 'cWind', 'shadowOn', 'shadowMap', 'shadowMat', 'lampN', 'lampP', 'lampC', 'lampD', 'lampR', 'lampO'].map(k => [k, S.shared[k]])), ...(S.pattern?.uniforms || {}) });

  // ------------------------------------------------------------------------------------------------ shared pictures
  // How much a surface mirrors at a view angle (x) and roughness (y): exact integral over the highlight, computed once. r: share of its own colour, g: white part.
  const table = () => once('dfg', () => { const t = gfx.target({ w: 64, h: 64 }), p = gfx.pass(`float V(float a2,float nl,float nv){ return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)); }
      void main(){ float nv=max(vUv.x,.004), r=vUv.y, a=max(r*r,.002), a2=a*a; vec3 v=vec3(sqrt(1.-nv*nv),0.,nv); vec2 s=vec2(0.);
        for(int i=0;i<256;i++){ uint b=uint(i); b=(b<<16u)|(b>>16u); b=((b&0x55555555u)<<1u)|((b&0xAAAAAAAAu)>>1u); b=((b&0x33333333u)<<2u)|((b&0xCCCCCCCCu)>>2u); b=((b&0x0F0F0F0Fu)<<4u)|((b&0xF0F0F0F0u)>>4u); b=((b&0x00FF00FFu)<<8u)|((b&0xFF00FF00u)>>8u);
          float x=(float(i)+.5)/256.*6.2831853, y=float(b)*2.3283064365386963e-10, c=sqrt((1.-y)/(1.+(a2-1.)*y)), q=sqrt(max(0.,1.-c*c)); vec3 h=vec3(cos(x)*q,sin(x)*q,c); float vh=dot(v,h), nl=2.*vh*c-nv;
          if(nl>0.&&vh>0.){ float g=4.*V(a2,nl,nv)*nl*vh/c, f=pow(1.-vh,5.); s+=vec2(1.-f,f)*g; } }
        o=vec4(s/256.,0.,1.); }`); p.render(t); p.dispose(); gfx.r.setRenderTarget(null); return { value: t.texture }; });
  const nothing = () => once('dark', () => { const f = new THREE.WebGLCubeRenderTarget(1, { type: THREE.HalfFloatType, depthBuffer: false }); for (let i = 0; i < 6; i++) { gfx.r.setRenderTarget(f, i); gfx.r.setClearColor(0, 1); gfx.r.clear(); } gfx.r.setRenderTarget(null); return f; });
  const uniforms = () => ({ envMap: { value: nothing().texture }, dfgMap: table(), skyMap: { value: K.blank() }, envOn: { value: 0 }, skyOn: { value: 0 }, skyK: { value: 1 }, coolMax: { value: 1.3 }, skyI: { value: 1 }, groundI: { value: 1 }, sunSize: { value: .03 }, shareOn: { value: 1 }, jig: { value: 0 }, lampN: { value: 0 }, ...Object.fromEntries(['lampP', 'lampC', 'lampD', 'lampR', 'lampO'].map(k => [k, { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, k === 'lampR' ? 0 : 1)) }])),
    envAt: { value: V() }, envLo: { value: V() }, envHi: { value: V() }, mirMap: { value: K.blank() }, mirMat: { value: new THREE.Matrix4() }, mirLens: { value: new THREE.Vector2(1, 1) }, mirOn: { value: 0 }, mirY: { value: 0 } });

  // ------------------------------------------------------------------------------------------------ surroundings
  // The scene photographs itself from the middle of the stage in six directions and blurs the pictures for every roughness.
  // Plates mirror the window, chrome mirrors the room, a white wall takes on the colour of the meadow in front of it.
  const FACE = `uniform float uF; vec3 dirOf(vec2 u){ vec2 q=u*2.-1.; int f=int(uF+.5); return normalize(f==0?vec3(1.,-q.y,-q.x):f==1?vec3(-1.,-q.y,q.x):f==2?vec3(q.x,1.,q.y):f==3?vec3(q.x,-1.,-q.y):f==4?vec3(q.x,-q.y,1.):vec3(-q.x,-q.y,-1.)); }`;
  const tools = () => once('env', () => { const src = new THREE.WebGLCubeRenderTarget(SIZE, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    const blur = gfx.pass(`uniform samplerCube tC; uniform float uRough; ${FACE}
      void main(){ vec3 n=dirOf(vUv); float mean=0.; for(int i=0;i<6;i++){ vec3 a=vec3(0.); a[i/2]=(i&1)==0?1.:-1.; mean+=dot(textureLod(tC,a,9.).rgb,vec3(.2126,.7152,.0722))/6.; }
        if(uRough<.001){ o=vec4(min(textureLod(tC,n,0.).rgb,vec3(60.)),1./max(mean,1e-3)); return; }
        vec3 up=abs(n.z)<.99?vec3(0.,0.,1.):vec3(1.,0.,0.), x=normalize(cross(up,n)), y=cross(n,x), acc=vec3(0.); float w=0., a=uRough*uRough, a2=a*a;
        for(int i=0;i<64;i++){ float u=(float(i)+.5)/64., ph=float(i)*2.39996323, c=sqrt((1.-u)/(1.+(a2-1.)*u)), s=sqrt(max(0.,1.-c*c)); vec3 h=x*(cos(ph)*s)+y*(sin(ph)*s)+n*c, l=2.*c*h-n; float nl=dot(n,l); if(nl<=0.) continue;
          float d=(c*a2-c)*c+1., pdf=a2/(3.14159265*d*d)*.25, lv=max(.5*log2(1./(64.*pdf)/(4.*3.14159265/(6.*${SIZE}.*${SIZE}.)))+1.,0.); acc+=min(textureLod(tC,l,lv).rgb,vec3(60.))*nl; w+=nl; }
        o=vec4(acc/max(w,1e-4),1./max(mean,1e-3)); }`, { tC: src.texture, uF: 0, uRough: 0 });
    return { src, blur, cube: new THREE.CubeCamera(.1, 100, src), busy: null }; });
  function env(S) {   // made with the stage, photographed before the first picture
    const own = new THREE.WebGLCubeRenderTarget(SIZE, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    own.texture.mipmaps = Array.from({ length: Math.log2(SIZE) + 1 }, (_, i) => ({ width: SIZE >> i, height: SIZE >> i, data: null }));
    // behind everything: the palette's sky or room; in rooms also the window the key light comes through, so that shiny things have something to mirror
    const back = (code, extra) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), K.raw(S, `in vec3 wp, wn; in vec2 suv; out vec4 o; void main(){ vec3 d=normalize(wp-camPos); ${code} }`, {}, { side: THREE.BackSide, depthTest: false, depthWrite: false, ...extra })), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); return { m, s }; };
    const shell = back(`vec3 low=groundC*(keyC*max(keyDir.y,0.)+fillC*.3); o=vec4(fogSky>.5?mix(low,skyBase(vec3(d.x,max(d.y,0.),d.z)),smoothstep(-.04,.01,d.y)):mix(groundC*.5+keyC*.04,mix(sky1,sky0,clamp(d.y,0.,1.))*.6,smoothstep(-.2,.2,d.y)),1.);`);
    const pane = back(`float f=dot(d,keyDir); if(f<=0.05) discard; vec3 r=normalize(cross(keyDir,vec3(0.,1.,.001))), u=cross(r,keyDir); vec2 q=vec2(dot(d,r),dot(d,u))/f/vec2(.66,.5); if(max(abs(q.x),abs(q.y))>1.) discard;
      vec2 c=(q*.5+.5)*vec2(3.,2.), e=min(fract(c),1.-fract(c)); float m=smoothstep(.02,.06,e.x)*smoothstep(.02,.06,e.y); o=vec4((keyC*.9+sky1*1.4+fillC*.6)*m,1.);`);
    return S.env = { own, shell, pane, key: '', step: -1, at: null, near: 0, box: null, world: null, window: null, off: false, done: false };
  }
  const box = new THREE.Box3(), mid = V(), size = V();
  // Where the six pictures are taken from: just above the hero, or the middle of kit.shadows(). Things closer than `near` stay out of them.
  function spot(S) { const E = S.env; if (E.at) return { at: V(...E.at), near: E.near || .1 };
    const b = S.hero && (typeof S.hero === 'function' ? S.hero() : box.setFromObject(S.hero)); if (b && b.getCenter && !b.isEmpty()) { b.getCenter(mid); b.getSize(size); const r = Math.min(size.length() * .5, S.shadow ? S.shadow.radius * .5 : 1e9); return { at: mid.clone().add(V(0, Math.min(size.y, r) * .5, 0)), near: Math.max(.05, r * .9) }; }
    if (S.shadow) return { at: S.shadow.center.clone().add(V(0, S.shadow.radius * .12, 0)), near: S.shadow.radius * .03 }; return { at: S.camera.position.clone(), near: S.camera.near }; }
  // The first time all at once, later one picture per frame, whenever a beat has moved on or the light has changed. Outdoors the sky and the ground are enough.
  function capture(S, state) {
    const E = S.env; if (!E || E.off || S.flat) return; const q = S.shared, c = q.keyC.value, f = q.fillC.value, s = q.sky1.value, beat = state.beat ?? 0, r = x => Math.round(x * 12), world = E.world ?? q.fogSky.value < .5;
    const key = [world ? beat + ':' + Math.floor((state.p?.[beat] ?? 0) * (ctx.headless ? 1 : 4) + 1e-4) : '', r(c.r), r(c.g), r(c.b), r(f.r), r(f.b), r(s.r), r(s.g), r(s.b), Math.round(q.keyDir.value.y * 30), Math.round((S.lamps?.sum() || 0) * 4)].join();
    if (key !== E.key && (E.step < 0 || E.step > 6)) { E.key = key; E.step = 0; } if (E.step < 0 || E.step > 6 || (S.cut && E.done)) return;
    const T = tools(), R = gfx.r, { src, blur, cube } = T, all = ctx.headless || !E.done; if (T.busy !== S) { T.busy = S; E.step = 0; }   // the shared pictures belong to one scene at a time
    if (E.step === 0) { const { at, near } = spot(S); E.pos = at; E.clip = near; }
    cube.position.copy(E.pos); cube.children.forEach(k => { k.near = E.clip; k.far = Math.min(S.camera.far, 4000); k.updateProjectionMatrix(); }); if (cube.coordinateSystem !== R.coordinateSystem) { cube.coordinateSystem = R.coordinateSystem; cube.updateCoordinateSystem(); } cube.updateMatrixWorld(true);
    const shot = i => { const hidden = [], was = q.camPos.value.clone(), lod = q.lod.value, mir = q.mirOn.value, cam = cube.children[i]; S.world.traverse(o => { if (o.userData.noProbe && o.visible) { o.visible = false; hidden.push(o); } });
      q.camPos.value.copy(E.pos); q.lod.value = .5; q.shareOn.value = 0; q.mirOn.value = 0; for (const b of [E.shell, E.pane]) { b.m.position.copy(E.pos); b.m.scale.setScalar(E.clip * 4); }
      const list = [E.shell.s, world && S.world, world && (E.window ?? true) && E.pane.s].filter(Boolean); src.texture.generateMipmaps = false; R.setRenderTarget(src, i); R.setClearColor(0, 1); R.clear();
      list.forEach((w, k) => { src.texture.generateMipmaps = i === 5 && k === list.length - 1; R.render(w, cam); });   // small copies once, after the last picture
      q.camPos.value.copy(was); q.lod.value = lod; q.shareOn.value = 1; q.mirOn.value = mir; hidden.forEach(o => { o.visible = true; }); };
    const levels = () => { for (let l = 0; l < LEVELS; l++) { const w = SIZE >> l; E.own.viewport.set(0, 0, w, w); E.own.scissorTest = false; blur.u.uRough.value = l ? 1 - Math.sqrt(1 - l / (LEVELS - 1)) : 0; for (let i = 0; i < 6; i++) { blur.u.uF.value = i; R.setRenderTarget(E.own, i, l); one(blur); } } };
    if (all) { for (let i = 0; i < 6; i++) shot(i); levels(); E.step = 7; } else if (E.step < 6) shot(E.step++); else { levels(); E.step = 7; }
    R.setRenderTarget(null); if (E.step > 6) { E.done = true; q.envMap.value = E.own.texture; q.envAt.value.copy(E.pos); q.envOn.value = E.box ? 2 : 1; if (E.box) { q.envLo.value.set(...E.box[0]); q.envHi.value.set(...E.box[1]); } T.busy = null; }
  }
  // a full-screen pass into whatever target is bound (one face and level of a cube)
  const one = p => { const G = once('tri', () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.Mesh(g), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); return { m, s, c: new THREE.Camera() }; }); G.m.material = p.material; gfx.r.render(G.s, G.c); };

  // ------------------------------------------------------------------------------------------------ contact shadows
  // Ground-truth ambient occlusion: for every pixel, how much of the sky above the surface the neighbourhood covers, solved per slice.
  // Half resolution, two slices of ten steps, then widened to full size along equal depth. It only takes light that came from the surroundings.
  const DEPTH = `uniform highp sampler2D tD; uniform vec4 uCam; float lin(float z){ return uCam.x*uCam.y/(uCam.y-z*(uCam.y-uCam.x)); }`;
  function ao(S, { radius = 1, strength = .85 } = {}) {
    S.ao = { radius, strength, half: gfx.target({ scale: .5 }), t: gfx.target({}),
      find: gfx.pass(`${DEPTH} uniform float uR; const float PI=3.14159265; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
        // place and depth come from the same cell: a half-size pixel lies between two of them, and rounding to one or the other drew stripes across every slanted plain face
        vec3 at(vec2 u){ vec2 n=vec2(textureSize(tD,0)); u=(floor(u*n)+.5)/n; float z=lin(textureLod(tD,u,0.).r); return vec3((u*2.-1.)*uCam.zw*z,-z); }
        void main(){ vec2 px=1./vec2(textureSize(tD,0)), uv=(floor(vUv/px-.25)+.5)*px; float zb=textureLod(tD,uv,0.).r; if(zb>=1.){ o=vec4(1.,1e4,0.,1.); return; } vec3 P=at(uv), l=at(uv-vec2(px.x,0.)), r=at(uv+vec2(px.x,0.)), b=at(uv-vec2(0.,px.y)), t=at(uv+vec2(0.,px.y));
          vec3 N=cross(abs(r.z-P.z)<abs(P.z-l.z)?r-P:P-l,abs(t.z-P.z)<abs(P.z-b.z)?t-P:P-b), E=normalize(-P); float nn=dot(N,N), rad=min(uR/(-P.z*uCam.w*2.),.22); if(nn<=0.||rad*uRes.y<1.){ o=vec4(1.,-P.z,0.,1.); return; } N*=inversesqrt(nn);
          float n1=ign(gl_FragCoord.xy), n2=ign(gl_FragCoord.yx+vec2(31.7,11.3)), vis=0.;
          for(int s=0;s<2;s++){ float ph=(float(s)+n1)*PI*.5; vec2 w=vec2(cos(ph),sin(ph)); vec3 D=vec3(w,0.), F=D-dot(D,E)*E, A=normalize(cross(F,E)), M=N-A*dot(N,A); float len=max(length(M),1e-4), g=sign(dot(F,M))*acos(clamp(dot(M,E)/len,-1.,1.));
            vec2 low=vec2(cos(g+PI*.5),cos(g-PI*.5)), h=low;
            for(int j=0;j<5;j++){ float k=(float(j)+n2)/5.; k=k*k+1.3/(rad*uRes.y); vec2 d=w*vec2(uRes.y/uRes.x,1.)*rad*k; vec3 a=at(uv+d)-P, c=at(uv-d)-P; float la=max(length(a),1e-6), lc=max(length(c),1e-6);
              h.x=max(h.x,mix(low.x,dot(a,E)/la,clamp(2.-la/uR*1.6,0.,1.))); h.y=max(h.y,mix(low.y,dot(c,E)/lc,clamp(2.-lc/uR*1.6,0.,1.))); }
            float h0=-acos(clamp(h.y,-1.,1.)), h1=acos(clamp(h.x,-1.,1.)), cg=cos(g), sg=sin(g); vis+=len*((cg+2.*h0*sg-cos(2.*h0-g))+(cg+2.*h1*sg-cos(2.*h1-g)))*.25; }
          o=vec4(clamp(vis*.5,0.,1.),-P.z,0.,1.); }`, { tD: null, uCam: new THREE.Vector4(), uR: radius }),
      // widen, then darken: bright surfaces pass light on into the corner, so their shadows stay coloured (fit from the paper on ground-truth ambient occlusion, references/shaders.md)
      apply: gfx.pass(`${DEPTH} uniform sampler2D tA, tO; uniform float uK, uShow; void main(){ vec4 c=texture(tA,vUv); float zb=textureLod(tD,vUv,0.).r; if(zb>=1.){ o=vec4(c.rgb,1.); return; } float z=lin(zb); vec2 e=1./vec2(textureSize(tO,0)), f=floor(vUv/e-.5)+.5; float s=0., w=0.;
        for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){ vec2 u=(f+vec2(x,y))*e, v=textureLod(tO,u,0.).rg, d=(u-vUv)/e; float k=exp(-abs(v.y-z)/(z*.012+.002)*2.-dot(d,d)*.16)+1e-5; s+=v.x*k; w+=k; }
        float a=mix(1.,s/w,uK*clamp(c.a,0.,1.)); vec3 al=clamp(c.rgb/max(max(c.r,max(c.g,c.b)),.3),0.,1.)*.75; vec3 b=max(vec3(a),((a*(2.0404*al-.3324)+(-4.7951*al+.6417))*a+(2.7552*al+.6903))*a); o=vec4(uShow>.5?vec3(a):c.rgb*b,1.); }`, { tA: null, tO: null, tD: null, uCam: new THREE.Vector4(), uK: strength, uShow: 0 }) };
    return S.ao;
  }
  const lens = (S, v) => { const t = Math.tan(THREE.MathUtils.degToRad(S.camera.fov) / 2); v.set(S.camera.near, S.camera.far, t * S.camera.aspect, t); };
  function occlude(S, img) { const A = S.ao, f = A.find.u, a = A.apply.u; lens(S, f.uCam.value); a.uCam.value.copy(f.uCam.value); f.tD.value = a.tD.value = S.frame.depthTexture; f.uR.value = A.radius; a.uK.value = A.strength;
    A.find.render(A.half); a.tA.value = img.texture; a.tO.value = A.half.texture; A.apply.render(A.t); return A.t; }

  // ------------------------------------------------------------------------------------------------ light shafts
  // Sunlight that shows in the air: marched through the shadow map, so shafts start at real windows, trunks and clouds and move with them.
  // density: how much dust or mist hangs in the air (per world unit), reach: how far the march looks, glow: how strongly the air shines towards the sun,
  // low: how fast the mist thins with height (0 = even). lamps: how strongly the cones of kit.lamps() show in it. even: the fog of the scene already holds the
  // average light in the air, so shafts add what is brighter than that and the shade between them loses it (0: a plain veil on top, which greys the picture).
  function beams(S, { density = .006, reach, steps = 22, glow = .72, tint, low = 0, even = .4, lamps: cones = 0, walk = 28 } = {}) {
    S.beams = { half: gfx.target({ scale: .5 }), t: gfx.target({}), density, reach, cones,
      march: gfx.pass(`${sunCode(S)} uniform highp sampler2D tD; uniform highp sampler3D tN; uniform mat4 uInv; uniform vec3 uEye, uCol; uniform float uDen, uReach, uFar, uFog, uG, uLow, uT, uCones, uEven, uWalk; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
        void main(){ float zb=textureLod(tD,vUv,0.).r; vec4 q=uInv*vec4(vUv*2.-1.,zb*2.-1.,1.); vec3 v=q.xyz/q.w-uEye; float L=length(v), far=min(L,uReach); v/=L; float dt=far/${steps}., x=dt*ign(gl_FragCoord.xy), T=1., acc=0.; vec3 cone=vec3(0.);
          if(uDen>0.) for(int i=0;i<${steps};i++){ vec3 p=uEye+v*x; x+=dt; float lit=sunShade(p), d=uDen*exp(-max(p.y,0.)*uLow)*(.45+1.1*textureLod(tN,p/(uReach*.55)+vec3(uT*.004,uT*.0025,0.),0.).g), a=1.-exp(-d*dt); acc+=T*a*(lit-uEven); T*=1.-a; }
          // lamps with things in their way (pattern: lamps): step by step, more steps near the eye
          if(uWalk>.5){ float t0=0.; x=0.; for(int i=0;i<${walk};i++){ float f=(float(i)+1.)/${walk}., t1=min(L,uFar)*f*f, m=mix(t0,t1,ign(gl_FragCoord.xy+float(i)*3.1)); vec3 p=uEye+v*m; cone+=lampSum(p)*exp(-uFog*m)*(t1-t0)*(.4+1.2*textureLod(tN,p*.045+vec3(uT*.004,uT*.0025,0.),0.).g); t0=t1; } cone*=.32; }
          // lamps: the piece of the ray inside the cone, and on it the light that the air sends back, solved exactly (no steps, no noise)
          if(uCones>0.&&uWalk<.5) for(int i=0;i<16;i++){ if(float(i)>=lampN) break; vec3 D=lampD[i].xyz, e=uEye-lampP[i].xyz; float c=lampD[i].w, tm=-dot(e,v), t0=0., t1=min(L,max(tm,0.)+inversesqrt(lampP[i].w)); if((lampC[i].r+lampC[i].g+lampC[i].b)*lampO[i].x<=0.) continue;
            if(c>-1.){ float vd=dot(v,D), od=dot(e,D), a=vd*vd-c*c, b=vd*od+tm*c*c, k=od*od-dot(e,e)*c*c, q=b*b-a*k; if(q<=0.||abs(a)<1e-6) continue; q=sqrt(q); float r0=(-b-q)/a, r1=(-b+q)/a; if(r0>r1){ float s=r0; r0=r1; r1=s; } if(a<0.){ if(od+.5*(r0+r1)*vd<0.) continue; t0=max(t0,r0); t1=min(t1,r1); } else if(vd>0.) t0=max(t0,r1); else t1=min(t1,r0); }
            if(t1<=t0) continue; float H=sqrt(max(dot(e,e)-tm*tm,0.)+lampC[i].w+1e-4); vec3 g=e+v*clamp(tm,t0,t1); float w=max(1.-dot(g,g)*lampP[i].w,0.);
            cone+=lampO[i].x*lampC[i].rgb*(atan((t1-tm)/H)-atan((t0-tm)/H))/H*w*(c>-1.?smoothstep(c,mix(c,1.,.7),dot(normalize(g+D*1e-3),D)):1.)*(.5+textureLod(tN,(uEye+v*clamp(tm,t0,t1))*.045+vec3(uT*.004,uT*.0025,0.),0.).g); }
          float c=dot(v,keyDir), ph=(1.-uG*uG)/pow(1.+uG*uG-2.*uG*c,1.5); o=vec4(uCol*acc*(.35+.65*min(ph,6.))+cone*uCones,min(L,6e4)); }`, { ...sunSet(S), tD: null, tN: K.noise3(), uInv: new THREE.Matrix4(), uEye: S.shared.camPos, uCol: tint ? color(tint) : S.shared.keyC, uDen: density, uReach: 100, uFar: 100, uFog: 0, uG: glow, uLow: low, uT: 0, uCones: cones, uEven: even, uWalk: S.pattern?.lamps ? 1 : 0 }),
      add: gfx.pass(`${DEPTH} uniform sampler2D tA, tB; void main(){ vec3 c=texture(tA,vUv).rgb; float z=lin(textureLod(tD,vUv,0.).r)*length(vec3((vUv*2.-1.)*uCam.zw,1.)); vec2 e=1./vec2(textureSize(tB,0)), f=floor(vUv/e-.5)+.5; vec3 s=vec3(0.); float w=0.;
        for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){ vec2 u=(f+vec2(x,y))*e, d=(u-vUv)/e; vec4 b=textureLod(tB,u,0.); float k=exp(-abs(b.a-z)/(z*.06+.01)-dot(d,d)*.2)+1e-5; s+=b.rgb*k; w+=k; } o=vec4(max(c+s/w,c*.55),1.); }`, { tA: null, tB: null, tD: null, uCam: new THREE.Vector4() }) };
    return S.beams;
  }
  function shine(S, img, state) { const B = S.beams, m = B.march.u, a = B.add.u; const map = S.shadow || S.held?.map, sun = (map || S.pattern?.on) && B.density > 0, cones = B.cones > 0 && S.shared.lampN.value > 0; if (!sun && !cones) return img; lens(S, a.uCam.value); m.uInv.value.multiplyMatrices(S.camera.matrixWorld, S.camera.projectionMatrixInverse); m.tD.value = a.tD.value = S.frame.depthTexture;
    m.uDen.value = sun ? B.density : 0; m.uCones.value = B.cones; m.uReach.value = B.reach || (map ? map.radius * 2.6 : 60); m.uFar.value = B.far || m.uReach.value; m.uFog.value = S.shared.fogDensity.value; m.uT.value = state.t || 0; B.march.render(B.half); a.tA.value = img.texture; a.tB.value = B.half.texture; B.add.render(B.t); return B.t; }

  // ------------------------------------------------------------------------------------------------ lamps
  // Real lamps: pendant lamps, candles, headlights, a glowing screen. They light every surface with the square of the distance, show in mirrors, and with
  // air > 0 their light stands in the haze. One lamp: { at: [x, y, z], to: [x, y, z] (left out: shines all around), color, power: light on a white wall `reach`
  // away (like keyI), reach, angle: half the opening in degrees, range: where it ends, size: of the bulb, air: 0-1 how much of it shows in the haze (0 for a lamp outside the frame),
  // repeat: { x: [count, step], z: [count, step] } turns it into a street or a hall of lamps, spread: how much later the outer columns come on }.
  // in: a lamp model (kit.model) instead of `at`: the light sits in its bulb, leaves through its shade and makes the bulb glow; with `to` the model turns until the
  // shade faces that point (turn: false keeps it as placed). bulb: 'regex' names the part when it has another name.
  // Up to 16 slots; a lamp takes one, a row of lamps two, a grid four. Lamps cast no shadows by themselves: say what stands in their way in the light pattern
  // (`lamps`, see pattern above). Returns set(i, { power, at, to, color }) for switching and swinging, wave(i, rows) and lit(i, column, row) for a grid that comes on row by row.
  function lamps(S, list, { air = 0, walk, reach: far } = {}) {
    const q = S.shared, all = list.map(o => ({ color: '#ffd6a0', power: 1.5, reach: 5, angle: o.in ? undefined : 45, size: .25, air: 1, front: 1e4, spread: 0, ...o })), slots = [];
    all.forEach((o, i) => { const [nx] = o.repeat?.x || [1], [nz] = o.repeat?.z || [1]; for (let a = 0; a < (nx > 1 ? 2 : 1); a++) for (let b = 0; b < (nz > 1 ? 2 : 1); b++) slots.push([i, a, b]); });
    all.forEach((o, i) => { if (o.in && slots.length < 16 && o.in.bulb(o.bulb).rim > 0) slots.push([i, 0, 0, 1]); });   // a second, short light makes the inside of the shade bright
    if (slots.length > 16) throw new Error('kit.lamps: at most 16 slots, this scene asks for ' + slots.length + '. A row of equal lamps takes two: use repeat.');
    // the light of a lamp model: out of its bulb, through its shade
    const house = o => { let b = o.in.bulb(o.bulb); const to = o.to && V(...o.to);
      if (to && b.dir && o.turn !== false) for (let n = 0; n < 5; n++) { if (Math.hypot(b.dir[0], b.dir[2]) < .12) break; o.in.rotation.y += Math.atan2(to.x - b.at[0], to.z - b.at[2]) - Math.atan2(b.dir[0], b.dir[2]); b = o.in.bulb(o.bulb); }
      o.at = b.at; o.rim = b.rim; b.glow(Math.min(9, o.power * 3)); const wide = o.angle ?? (b.dir ? b.angle * .92 : 45), out = b.dir && V(...b.dir); let d = to ? to.sub(V(...b.at)).normalize() : out;
      if (d && out) { const off = out.angleTo(d), most = Math.PI / 5; if (off > most) d = out.clone().lerp(d, most / off).normalize(); }   // no light through the back of the shade
      o.head = d ? [d, wide] : null; };
    for (const o of all) if (!o.in && !o.at) throw new Error('kit.lamps: every lamp needs a place: in: lampModel (the light sits in its bulb) or at: [x, y, z].');
    const put = k => { const [i, ox, oz, inside] = slots[k], o = all[i]; if (o.in) house(o); const c = color(o.color);
      if (inside) { const R = o.rim, e = Math.min(16, o.power * 6) * R * R; q.lampP.value[k].set(...o.at, 1 / (9 * R * R)); q.lampC.value[k].set(c.r * e, c.g * e, c.b * e, R * R * .2); q.lampR.value[k].set(1e6, 1e6, 0, 1); q.lampO.value[k].set(0, 0, 1e4, 0); q.lampD.value[k].set(0, -1, 0, -2); return; }
      const p = o.power * (o.reach * o.reach + o.size * o.size), r = o.range || o.reach * 5, [nx, dx] = o.repeat?.x || [1, 1e6], [nz, dz] = o.repeat?.z || [1, 1e6];
      q.lampP.value[k].set(...o.at, 1 / (r * r)); q.lampC.value[k].set(c.r * p, c.g * p, c.b * p, o.size * o.size); q.lampR.value[k].set(dx, dz, o.repeat ? nx : 0, nz); q.lampO.value[k].set(o.repeat ? ox : o.air, oz, o.front, o.spread);
      if (o.in) { if (o.head) { const [d, a] = o.head; q.lampD.value[k].set(d.x, d.y, d.z, Math.cos(a * Math.PI / 180)); } else q.lampD.value[k].set(0, -1, 0, -2); }
      else if (o.to) { const d = V(o.to[0] - o.at[0], o.to[1] - o.at[1], o.to[2] - o.at[2]).normalize(); q.lampD.value[k].set(d.x, d.y, d.z, Math.cos(o.angle * Math.PI / 180)); } else q.lampD.value[k].set(0, -1, 0, -2); };
    slots.forEach((_, k) => put(k)); q.lampN.value = slots.length; const march = S.pattern?.lamps || all.some(o => o.repeat);
    if (air > 0) { if (S.beams) S.beams.cones = air; else beams(S, { density: 0, lamps: air, walk }); S.beams.far = far; S.beams.march.u.uWalk.value = march ? 1 : 0; }
    const set = (i, o) => { Object.assign(all[i], o); slots.forEach((s, k) => { if (s[0] === i) put(k); }); };
    return S.lamps = { count: slots.length, sum: () => all.reduce((t, o) => t + o.power, 0), set, wave: (i, rows) => { if (all[i].front !== rows) set(i, { front: rows }); }, lit: (i, cx, cz) => { const o = all[i], x = (o.front - cz - Math.abs(cx - .5 * ((o.repeat?.x?.[0] || 1) - 1)) * o.spread) * 3; return Math.min(1, Math.max(0, x)); } };
  }

  // ------------------------------------------------------------------------------------------------ a real sky
  // Clear-day atmosphere after Hillaire 2020 (constants from his table 1): sunlight scattered by air and haze and filtered by ozone, computed into a
  // 192 x 108 picture whenever the sun moves. The height of the sun alone decides the colours, from noon blue to the band of light after sunset.
  const AIR = `const float RG=6360., RT=6460.; uniform float uHaze; const float PI=3.14159265;
    vec3 scatterR(float h){ return vec3(5.802,13.558,33.1)*1e-3*exp(-h/8.); } float scatterM(float h){ return 3.996e-3*uHaze*exp(-h/1.2); }
    vec3 fade(float h){ return scatterR(h)+(3.996e-3+4.40e-3)*uHaze*exp(-h/1.2)+vec3(.650,1.881,.085)*1e-3*max(0.,1.-abs(h-25.)/15.); }
    float hit(vec3 p, vec3 d, float R){ float b=dot(p,d), c=dot(p,p)-R*R, q=b*b-c; if(q<0.) return -1.; q=sqrt(q); return -b-q>0.?-b-q:-b+q; }
    vec2 tUv(float r, float mu){ float H=sqrt(RT*RT-RG*RG), rho=sqrt(max(r*r-RG*RG,0.)), d=max(0.,-r*mu+sqrt(max(r*r*(mu*mu-1.)+RT*RT,0.))), a=RT-r, b=rho+H; return vec2((d-a)/(b-a),rho/H); }`;
  const air = () => once('air', () => { const T = gfx.target({ w: 256, h: 64 }), M = gfx.target({ w: 32, h: 32 });
    return { T, M, haze: -1, ask: gfx.target({ w: 6, h: 1, type: THREE.FloatType, filter: THREE.NearestFilter }), got: new Float32Array(24),
      through: gfx.pass(`${AIR} void main(){ float H=sqrt(RT*RT-RG*RG), rho=H*vUv.y, r=sqrt(rho*rho+RG*RG), a=RT-r, b=rho+H, d=a+vUv.x*(b-a), mu=d<=0.?1.:clamp((H*H-rho*rho-d*d)/(2.*r*d),-1.,1.); vec3 p=vec3(0.,r,0.), v=vec3(sqrt(max(0.,1.-mu*mu)),mu,0.), s=vec3(0.); float dt=d/40.;
        for(int i=0;i<40;i++) s+=fade(length(p+v*(float(i)+.5)*dt)-RG)*dt; o=vec4(exp(-s),1.); }`, { uHaze: 1 }),
      many: gfx.pass(`${AIR} uniform sampler2D tT; void main(){ float ms=vUv.x*2.-1., r=RG+.01+vUv.y*(RT-RG-.02); vec3 p=vec3(0.,r,0.), sun=vec3(sqrt(max(0.,1.-ms*ms)),ms,0.), L=vec3(0.), F=vec3(0.);
        for(int k=0;k<64;k++){ float z=1.-(2.*float(k)+1.)/64., q=sqrt(1.-z*z), a=float(k)*2.39996323; vec3 v=vec3(cos(a)*q,z,sin(a)*q), T=vec3(1.); float g=hit(p,v,RG), d=g>0.?g:hit(p,v,RT), dt=d/20.;
          for(int i=0;i<20;i++){ vec3 x=p+v*(float(i)+.3)*dt; float h=length(x)-RG; vec3 e=fade(h), sc=scatterR(h)+scatterM(h), st=exp(-e*dt), in1=(sc-sc*st)/e; vec3 u=normalize(x); float c=dot(u,sun); vec3 S=hit(x,sun,RG)>0.?vec3(0.):texture(tT,tUv(length(x),c)).rgb; L+=T*in1*S/(4.*PI); F+=T*in1; T*=st; }
          if(g>0.){ vec3 x=p+v*g, u=normalize(x); float c=max(dot(u,sun),0.); L+=T*texture(tT,tUv(RG,c)).rgb*c*.3/PI; } }
        L/=64.; F/=64.; o=vec4(L/(1.-F),1.); }`, { tT: T.texture, uHaze: 1 }),
      view: gfx.pass(`${AIR} uniform sampler2D tT, tM; uniform float uMu, uDusk; void main(){ float az=vUv.x*PI, l=vUv.y*2.-1., el=sign(l)*l*l*PI*.5; vec3 p=vec3(0.,RG+.3,0.), sun=vec3(sqrt(max(0.,1.-uMu*uMu)),uMu,0.), v=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az)), L=vec3(0.), T=vec3(1.);
        float g=hit(p,v,RG), d=g>0.?g:hit(p,v,RT), c=dot(v,sun), k=.8, pr=3./(16.*PI)*(1.+c*c), pm=3./(8.*PI)*(1.-k*k)*(1.+c*c)/((2.+k*k)*pow(1.+k*k-2.*k*c,1.5)), was=0.;
        for(int i=0;i<30;i++){ float q=(float(i)+1.)/30., e=d*q*q, dt=e-was, m=was+dt*.3; was=e; vec3 x=p+v*m; float h=max(length(x)-RG,0.); vec3 u=normalize(x), ex=fade(h), sr=scatterR(h), st=exp(-ex*dt); float sm=scatterM(h), cs=dot(u,sun); vec3 S=hit(x,sun,RG)>0.?vec3(0.):texture(tT,tUv(length(x),cs)).rgb, M=texture(tM,vec2(cs*.5+.5,clamp(h/(RT-RG),0.,1.))).rgb;
          vec3 s=S*(sr*pr+sm*pm)+M*(sr+sm); L+=T*(s-s*st)/ex; T*=st; }
        if(g>0.){ vec3 x=normalize(p+v*g); float cs=max(dot(x,sun),0.); L+=T*texture(tT,tUv(RG,cs)).rgb*cs*.12/PI; } o=vec4(L*mix(vec3(1.),vec3(.58,1.,1.42),uDusk),1.); }`, { tT: T.texture, tM: M.texture, uMu: .5, uHaze: 1, uDusk: 0 }),
      // six colours for the palette: high, middle, horizon at the sun, horizon away from it, average of the dome, the sun itself
      pick: gfx.pass(`${AIR} uniform sampler2D tS, tT; uniform float uMu; vec3 at(float az, float el){ float e=el/90.; return texture(tS,vec2(az,.5+.5*sqrt(e))).rgb; } void main(){ int i=int(gl_FragCoord.x); vec3 c=i==0?at(.5,62.):i==1?at(.5,17.):i==2?at(.08,2.5):i==3?at(.86,2.5):vec3(0.);
        if(i==4){ for(int k=0;k<48;k++){ float u=(float(k)+.5)/48.; c+=at(fract(float(k)*.618034),degrees(asin(sqrt(u))))/48.; } } if(i==5) c=texture(tT,tUv(RG+.3,max(uMu,-.012))).rgb; o=vec4(c,1.); }`, { tS: null, tT: T.texture, uMu: .5, uHaze: 1 }) }; });
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // Takes over sky, key, fill and haze colour of the stage. haze 0.3 (after rain) to 4 (dust), key: strength of the sun on a white wall, open 0-1: how far the eye adapts to dusk.
  function realSky(S, { haze = 1.2, key = 2.4, open = .62 } = {}) {
    const A = air(), t = gfx.target({ w: 192, h: 108 }), q = S.shared, a = S.air = { t, haze, key, el: null }; q.skyMap.value = t.texture;
    a.move = () => { const el = Math.asin(Math.max(-1, Math.min(1, q.sunDir.value.y))); if (a.el !== null && Math.abs(a.el - el) < 2e-4) return; a.el = el;
      if (A.haze !== haze) { A.haze = haze; for (const p of [A.through, A.many, A.view, A.pick]) p.u.uHaze.value = haze; A.through.render(A.T); A.many.render(A.M); } A.view.u.uMu.value = A.pick.u.uMu.value = Math.sin(el); A.view.u.uDusk.value = ease((.012 - el) / .055);   // the blue hour: two orders of scattering leave the sky after sunset too red
      A.view.render(t); A.pick.u.tS.value = t.texture; A.pick.render(A.ask);
      gfx.r.readRenderTargetPixels(A.ask, 0, 0, 6, 1, A.got); gfx.r.setRenderTarget(null); const g = i => [A.got[i * 4], A.got[i * 4 + 1], A.got[i * 4 + 2]], sun = g(5), l = .2126 * sun[0] + .7152 * sun[1] + .0722 * sun[2], up = ease((el + .02) / .07), dome = Math.max(.2126 * g(4)[0] + .7152 * g(4)[1] + .0722 * g(4)[2], 2e-5), eye = Math.pow(Math.max(l * up, .045), -open) * Math.pow(1 + (.00275 / dome) ** 2, .5);   // the eye opens as the sun sinks, and goes on opening after sunset: .00275 is the sky at sunset
      const k = key * Math.PI * eye, put = (c, [r, gr, b], m) => c.value.setRGB(r * m, gr * m, b * m); q.skyK.value = k; q.skyOn.value = 1; put(q.sky0, g(0), k); put(q.sky1, g(1), k); put(q.sky2, g(2), k); put(q.farC, g(3), k); put(q.fogC, g(3), k); put(q.fillC, g(4), k / .3);
      put(q.keyC, sun, key * eye * up); put(q.sunC, sun, eye * 1.05 * Math.max(up, .15)); };
    a.move(); return a;
  }

  return { HEAD, BODY, NOISE, CLOUD, EVEN, pattern, sunCode, sunSet, uniforms, env, capture, ao, occlude, beams, shine, lamps, realSky };
}
