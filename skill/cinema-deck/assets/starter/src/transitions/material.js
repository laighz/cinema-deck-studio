import { GL } from '../engine/gfx.js';

function material(dur, fragment, { scale = .72, useAnchor = false } = {}) {
  return { dur, create({ gfx, view, THREE }) {
    const inside = gfx.target({ scale });
    const anchor = new THREE.Vector4(.53, .45, .27, 0);
    const pass = gfx.pass(GL.all + `
      uniform sampler2D tA,tB;
      uniform float p,asp;
      uniform vec4 anchor;
      vec2 bounds(vec2 uv) { return clamp(uv,vec2(.001),vec2(.999)); }
      float paper(vec2 uv) {
        vec2 edge=min(uv,1.-uv);
        return smoothstep(-.005,.005,min(edge.x,edge.y));
      }
      ` + fragment, { tA: null, tB: null, p: 0, asp: 1, anchor });
    return { render({ A, B, b, sb, p, out, time }) {
      if (p <= 0) return gfx.copy(A, out);
      if (p >= 1) return gfx.copy(B, out);
      if (useAnchor) {
        const loc = b.inst.anchor?.(sb) || { x: 1000, y: 555, size: 450, angle: 0 };
        anchor.set((loc.x - view.x0) / view.w, 1 - (loc.y - view.y0) / view.h, loc.size / view.w, loc.angle || 0);
      }
      const u = pass.u;
      u.tA.value = A.texture; u.tB.value = B.texture;
      u.p.value = p; u.asp.value = gfx.aspect; u.uTime.value = time;
      pass.render(inside);
      gfx.copy(inside, out);
    } };
  } };
}

export const fold = material(3.4, `
void main() {
  vec2 uv=vUv;
  float take=smoothstep(.01,.32,p), fold=smoothstep(.19,.77,p);
  float release=smoothstep(.75,.98,p);
  vec3 a=texture(tA,uv).rgb, b=texture(tB,uv).rgb;
  vec2 center=mix(vec2(.5),anchor.xy,fold);
  float width=mix(1.,max(.13,anchor.z),take*.53+fold*.47);
  float height=mix(1.,width*.68,take);
  float rotation=sin(p*3.14159)*.33+anchor.w*fold;
  mat2 rotate=mat2(cos(rotation),-sin(rotation),sin(rotation),cos(rotation));
  vec2 q=rotate*((uv-center)*vec2(asp,1.))/vec2(width*asp,height)+.5;
  float crease=abs(q.x-.5);
  float bevel=abs(q.y-(.23+crease*.96));
  float angle=crease*(.7+fold*.52), tip=.08*fold*(1.-abs(q.x*2.-1.));
  vec2 source=vec2(q.x+(q.x-.5)*angle*fold,q.y+tip-fold*abs(q.x-.5)*.17);
  float m=paper(q)*(1.-smoothstep(.04,.10,fold*(q.y-.92+abs(q.x-.5)*.61)));
  float light=.97-.45*fold*exp(-crease*13.)+.11*sin(q.x*15.)*fold;
  float upper=smoothstep(.01,.055,fold)*exp(-bevel*65.);
  vec3 printed=mix(texture(tA,bounds(source)).rgb,vec3(.94,.86,.72),fold*.64);
  vec3 sheet=printed*light + upper*.20 - (hash12(uv*1500.)-.5)*.025;
  vec3 background=mix(a,b,smoothstep(.0,.21,p));
  float shadow=paper(q+vec2(0.,.06))*(1.-m)*.20*(1.-release);
  o=vec4(mix(background*(1.-shadow),sheet,m*(1.-release)),1.);
}`, { useAnchor: true });

export const wash = material(2.6, `
void main() {
  vec2 uv=vUv;
  float wave=smoothstep(0.,.96,p)*1.55-.22;
  float noise=fbm(vec2(uv.x*7.-p*2.,uv.y*10.+p*4.));
  float front=(uv.y+.19*uv.x+.12*noise)-wave;
  float swept=1.-smoothstep(-.026,.025,front);
  float body=(1.-smoothstep(.035,.28,abs(front)))*smoothstep(.01,.16,p)*(1.-smoothstep(.75,1.,p));
  float lattice=fbm(vec2(uv.x*49.+p*10.,uv.y*27.-noise*2.8));
  vec2 wobble=vec2(sin(lattice*13.),cos(lattice*18.))*.018*body;
  vec3 a=texture(tA,bounds(uv-wobble)).rgb,b=texture(tB,bounds(uv+wobble)).rgb;
  vec3 water=mix(toLin(mix(a,b,swept)),vec3(.035,.32,.33),body*.57);
  float foam=smoothstep(.49,.72,lattice)*(1.-smoothstep(.01,.08,abs(front)))*(1.-smoothstep(.79,.98,p));
  float beads=pow(max(0.,sin(lattice*26.+noise*8.)),13.)*body;
  o=vec4(toSrgb(water + (foam*.71+beads*.08)*vec3(.77,.99,.92)),1.);
}`, { scale: .62 });

export const daybreak = material(3.4, `
void main(){
  vec2 uv=vUv, grid=vec2(27.*asp,27.), id=floor(uv*grid);
  vec2 phase=hash22(id), cell=(id+.22+phase*.56)/grid;
  vec2 drift=(phase-.5)*sin(p*3.14159)*.035;
  vec3 a=texture(tA,uv).rgb, b=texture(tB,uv).rgb, sampleA=texture(tA,bounds(cell)).rgb;
  float t=smoothstep(.08,.91,p), bloom=sin(p*3.14159);
  float size=.13+.42*bloom;
  float d=length((uv-cell-drift)*grid);
  float disk=(1.-smoothstep(size*.64,size,d))*smoothstep(.18,.85,luma(sampleA));
  float fog=exp(-length((uv-vec2(.63,.54))*vec2(asp,1.))*1.75)*bloom;
  vec3 haze=mix(toLin(a),toLin(b),t);
  haze=mix(haze,vec3(.66,.49,.45),fog*.61);
  haze+=toLin(sampleA)*disk*bloom*.37;
  o=vec4(toSrgb(haze),1.);
}`, { scale: .62 });

export const tear = material(2.8, `
void main() {
  vec2 uv=vUv;
  float travel=smoothstep(.03,.69,p);
  float open=smoothstep(.16,.93,p);
  float paperPull=(.20+.80*travel)*open;
  float course=.5+.055*sin(uv.y*5.3)+.017*sin(uv.y*77.)+.013*(fbm(vec2(uv.y*88.,2.1))-.5);
  float down=1.-uv.y;
  float motion=smoothstep(down-.14,down+.12,travel);
  float gap=abs(uv.x-course);
  float opened=motion*paperPull*.79;
  float left=uv.x<course ? -1. : 1.;
  float edge=gap-opened;
  float curl=exp(-abs(edge)*33.)*motion*sin(1.8*open);
  vec2 at=vec2(uv.x-left*(opened-.03*curl),uv.y+.025*curl*cos(down*12.));
  float m=smoothstep(-.003,.004,edge)*paper(at);
  float fiber=(hash12(uv*1800.)-.5)*.055;
  vec3 paperColor=texture(tA,bounds(at)).rgb*(1.-.30*curl)+.31*curl+fiber*curl;
  vec3 dest=texture(tB,uv).rgb*(1.-.2*motion*exp(-abs(edge)*20.));
  float fleck=step(.978,hash12(floor((uv+vec2(-left*open*.04,open*.32))*83.)))*curl;
  vec3 render=mix(dest,paperColor,m)+fleck*.53;
  float finish=smoothstep(.84,1.,p);
  o=vec4(mix(render,texture(tB,uv).rgb,finish),1.);
}`);
