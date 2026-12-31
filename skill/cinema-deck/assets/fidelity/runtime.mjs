import { createHash } from 'node:crypto';
import { cinemaKit } from './kit.mjs';
import { cinemaLibrary } from './library.mjs';
import { cinemaLight } from './light.mjs';
import { cinemaWorld } from './world.mjs';
import { cinemaFlat } from './flat.mjs';
import { cinemaType } from './type.mjs';
import { cinemaMarks } from './marks.mjs';
import { cinemaTumble, cinemaBodies } from './bodies.mjs';
import { cinemaMeadow } from './meadow.mjs';
import { cinemaLiving } from './living.mjs';
import { cinemaOutdoor } from './outdoor.mjs';
import { cinemaCarry } from './cuts.mjs';
import { customScene } from './custom.mjs';

const refs = Object.freeze({
  office: '$3', tower: 'My', boat: 'Ky', loop: 'n5', swarm: 'g5', dominoes: 'X5',
  calendar: 'ib', lamp: 'lb', selectall: 'yb', aim: 'Pb', futures: 'Bb', pile: 'Gb', questions: 'qb',
});
export const beatCounts = Object.freeze({
  office: 3, tower: 4, boat: 3, loop: 4, swarm: 4, dominoes: 3, calendar: 4,
  lamp: 3, selectall: 3, aim: 4, futures: 3, pile: 2, questions: 3,
});
export const transitions = ['fade', 'portal-in', 'portal-out', 'carry', 'wash', 'flaps',
  'slam', 'daybreak', 'line', 'tear'];

const FOCUS = `uniform sampler2D tA,tB; uniform float p;
  vec4 lens(sampler2D t, float r, float turn, float zoom){ vec2 px=1./vec2(textureSize(t,0)), at=(vUv-.5)*zoom+.5; r*=float(textureSize(t,0).y)/1080.; vec4 s=vec4(0.); float w=0.;
    for(int i=0;i<26;i++){ float q=sqrt((float(i)+.5)/26.), g=float(i)*2.399963+turn; vec4 c=texture(t,at+vec2(cos(g),sin(g))*q*r*px); float k=1.+1.6*max(max(c.r,c.g),c.b); s+=c*k; w+=k; } return s/w; }
  void main(){ float turn=6.28318*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), m=smoothstep(.35,.65,p);
    vec4 a=m<1.?(p<.02?texture(tA,vUv):lens(tA,64.*smoothstep(0.,.6,p),turn,1.-.03*p)):vec4(0.), b=m>0.?(p>.98?texture(tB,vUv):lens(tB,64.*smoothstep(1.,.4,p),turn,1.+.02*(p-1.))):vec4(0.); o=mix(a,b,m); }`;
export function occurrence(source, old, replace, location) {
  const at = source.indexOf(old);
  if (at < 0 || source.indexOf(old, at + old.length) >= 0) {
    throw new Error('Expected exactly one reference site for ' + location + '.');
  }
  return source.slice(0, at) + replace + source.slice(at + old.length);
}

export function script(value) {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,
    char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
}

export function escapeMarkup(value) {
  return String(value).replace(/[<>&"']/g,
    char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[char]);
}

function readLiteral(source, offset) {
  let depth = 0, quoted = false, escape = false;
  for (let i = offset; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (escape) escape = false;
      else if (c === '\\') escape = true;
      else if (c === '"') quoted = false;
      continue;
    }
    if (c === '"') quoted = true;
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return source.slice(offset, i + 1);
  }
  throw new Error('The original embedded asset map is malformed.');
}

function card(title) {
  const words = title.trim().split(/\s+/);
  const rows = [''];
  for (const word of words) {
    const index = rows.length - 1;
    if ((rows[index] + ' ' + word).length > 31 && rows[index] && rows.length < 3) rows.push(word);
    else rows[index] = (rows[index] + ' ' + word).trim();
  }
  const copy = rows.map((line, i) =>
    '<text x="73" y="' + (178 + i * 43) + '" fill="#151e2b" font-family="sans-serif" font-size="35">' +
    escapeMarkup(line.length > 40 ? line.slice(0, 38) + '…' : line) + '</text>').join('');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
    '<rect width="640" height="360" fill="#ece9dc"/><rect x="74" y="96" width="88" height="7" fill="#395a75"/>' +
    copy + '<path d="M430 309h131" stroke="#92a2ad" stroke-width="2"/></svg>';
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}

function updateAssets(source, content) {
  const anchor = 'window.__ASSETS=';
  const begin = source.indexOf(anchor);
  if (begin < 0) throw new Error('The original embedded asset map is missing.');
  const old = readLiteral(source, begin + anchor.length);
  const assets = JSON.parse(old);
  for (const key of Object.keys(assets)) if (key.startsWith('thumb-')) delete assets[key];
  if (!content.sequence.includes('selectall')) delete assets['selectall-earth.jpg'];
  for (const id of content.sequence) assets['thumb-' + id + '.jpg'] = card(content.scenes[id].title);
  return source.slice(0, begin) + anchor + script(assets) + source.slice(begin + anchor.length + old.length);
}

const previewHelper = `function cinemaPreview(deck, scene) {
  const fallback = deck.ctx.asset("thumb-" + scene + ".jpg");
  const target = deck.ctx.snapshots[scene];
  if (!target) return fallback;
  try {
    const { width, height } = target;
    const buffer = new Uint8Array(width * height * 4);
    deck.ctx.gfx.r.readRenderTargetPixels(target, 0, 0, width, height, buffer);
    if (!buffer.some((value, index) => index % 4 !== 3 && value > 15)) return fallback;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const frame = context.createImageData(width, height);
    const stride = width * 4;
    for (let y = 0; y < height; y++) {
      frame.data.set(buffer.subarray(y * stride, (y + 1) * stride), (height - 1 - y) * stride);
    }
    context.putImageData(frame, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.77);
  } catch { return fallback; }
}`;

function customBindings(content, files) {
  const declarations = [];
  const variables = new Map(Object.entries(refs));
  const sound = [], shared = {};   // every embedded file once, also when several scenes use it
  const embed = assets => Object.fromEntries(Object.entries(assets).map(([name, url]) => { const key = createHash('sha256').update(url).digest('hex').slice(0, 20); shared[key] = url; return [name, key]; }));
  content.sequence.forEach((id, index) => {
    if (variables.has(id)) return;
    const scene = content.scenes[id];
    const file = files.get(id);
    if (!file) throw new Error('Load the custom scene module for ' + id + ' before building.');
    const variable = '__cinemaCustomScene' + index;
    const spec = {
      ...scene, id, locale: content.locale || 'en', transition: scene.transition ?? 'fade',
      options: scene.options || {}, assets: embed(file.assets || {}), ...(file.script ? { script: file.script } : {}),
    };
    declarations.push('const ' + variable + '=__cinemaCreateCustom(JSON.parse(' + script(JSON.stringify(spec)) + '),(' +
      file.expression + '\n),' + script(content.sequence[index - 1] ?? null) + ');');
    variables.set(id, variable);
    // The unknown key falls through to the reference's generic bed class.
    sound.push([id, scene.soundBed ?? '__cinema_generic_scene__']);
  });
  const custom = declarations.length
    ? 'const __cinemaAssets=' + script(shared) + ';\nconst __cinemaLight=' + cinemaLight.toString() + ';\nconst __cinemaWorld=' + cinemaWorld.toString() + ';\nconst __cinemaFlat=' + cinemaFlat.toString() + ';\nconst __cinemaType=' + cinemaType.toString() + ';\nconst __cinemaMarks=' + cinemaMarks.toString() + ';\nconst __cinemaTumble=' + cinemaTumble.toString() + ';\nconst __cinemaBodies=' + cinemaBodies.toString() + ';\nconst __cinemaLibrary=' + cinemaLibrary.toString() + ';\nconst __cinemaMeadow=' + cinemaMeadow.toString() + ';\nconst __cinemaOutdoor=' + cinemaOutdoor.toString() + ';\nconst __cinemaLiving=' + cinemaLiving.toString() + ';\nconst __cinemaKit=' + cinemaKit.toString() + ';\nconst __cinemaCarry=' + cinemaCarry.toString() + ';\nconst __cinemaCreateCustom=' + customScene.toString() + ';const __cinemaSoundBeds=new Map(' + script(sound) + ');\n' +
      declarations.join('\n') + '\n'
    : '';
  const transitionOverrides = content.sequence.filter(id => Object.hasOwn(refs, id) && content.scenes[id].transition)
    .map(id => refs[id] + '.enterWith=' + script(content.scenes[id].transition) + ';').join('');
  return { variables, custom, transitionOverrides };
}

function patchCustomHooks(source) {
  const old = '/^#([a-z]+)(?:-(\\d+))?$/';
  const next = '/^#([a-z][a-z0-9]*(?:-[a-z0-9]+)*?)(?:-(\\d+))?$/';
  let html = occurrence(source, 'let y=' + old + '.exec(location.hash)',
    'let y=' + next + '.exec(location.hash)', 'custom scene position changes');
  html = occurrence(html, 'let l=' + old + '.exec(location.hash||"")',
    'let l=' + next + '.exec(location.hash||"")', 'custom scene start position');
  html = occurrence(html, 'snapshots:{},deck:null}',
    'snapshots:Object.create(null),cinemaIncoming:Object.create(null),deck:null}', 'custom scene frame records');
  html = occurrence(html, 'ht.park(!1),ht.reset(pt,z),!z&&pt)',
    'ht.park(!1),ht.reset(pt,z),__cinemaSoundBeds.has(ht.def.id)&&(ht.s.dir=z?-1:1),!z&&pt)',
    'custom scene entry direction');
  html = occurrence(html, 'if(z===g&&!b){m[z].reset(D);',
    'if(z===g&&!b){m[z].reset(D);if(__cinemaSoundBeds.has(t[z].id))m[z].s.dir=1;',
    'custom scene direct jump direction');
  html = occurrence(html, 'try{nt(g)}catch{}b={from:g,to:W',
    'try{nt(g)}catch{}if(!z)h.cinemaIncoming[t[W].id]=t[g].id;b={from:g,to:W', 'custom live incoming frame');
  html = occurrence(html, 'g=z-1;try{nt(g)}catch{}let gt=t[z].enterWith',
    'g=z-1;try{nt(g)}catch{}h.cinemaIncoming[t[z].id]=t[g].id;let gt=t[z].enterWith', 'custom test incoming frame');
  // The plain cut is a pull of focus: the old picture goes soft while the new one comes into focus. A cross dissolve would lay two readable pictures on each other.
  html = occurrence(html, 'P3={dur:.7,create(i){let t=i.gfx.pass("uniform sampler2D tA,tB; uniform float p; void main(){ o=mix(texture(tA,vUv),texture(tB,vUv),smoothstep(0.,1.,p)); }"',
    'P3={dur:.85,create(i){let t=i.gfx.pass(' + JSON.stringify(FOCUS.replace(/\s*\n\s*/g, ' ')) , 'plain cut');
  // the cut that keeps a thing (cuts.mjs) opens like a morning, so it takes that sound
  html = occurrence(html, 'h.audio.emit("transition",{name:D,', 'h.audio.emit("transition",{name:D==="carry"?"daybreak":D,', 'sound of the carry cut');
  html = occurrence(html, 'transitions:{fade:P3,', 'transitions:{fade:P3,carry:__cinemaCarry(),', 'carry cut');
  return occurrence(html, 'O3(M,y,S,T?w&&w.name==="slam"||R?E*.9:Math.max(1.2,E*1.1):.8)',
    'O3(M,__cinemaSoundBeds.get(y)??y,S,T?w&&w.name==="slam"||R?E*.9:Math.max(1.2,E*1.1):.8)', 'custom audio bed');
}

export function patchRuntime(source, content, files = new Map()) {
  const all = Object.values(refs).join(',');
  const beforePile = content.sequence.slice(0, content.sequence.indexOf('pile'));
  const { variables, custom, transitionOverrides } = customBindings(content, files);
  let next = updateAssets(source, content);
  next = occurrence(next, 'var Eh=' + JSON.stringify(Object.keys(refs).slice(0, 11)) + ',_h=16',
    'var Eh=' + script(content.sequence.includes('pile') ? beforePile : ['office']) + ',_h=16', 'recap scene order');
  next = occurrence(next, 'function R3(i,t){', previewHelper + '\nfunction R3(i,t){', 'overview helper');
  next = occurrence(next,
    'M.innerHTML=`<div class="th"></div><span>${y.title}</span>`,M.querySelector(".th").style.backgroundImage=`url(${i.ctx.asset("thumb-"+y.id+".jpg")})`',
    'M.innerHTML=\'<div class="th"></div><span></span>\',M.querySelector("span").textContent=y.title,M.querySelector(".th").style.backgroundImage="url(\\""+cinemaPreview(i,y.id)+"\\")"',
    'overview labels and images');
  // Steady maths. In GLSL pow(x, y) has no value for x < 0. Most cards return the square of a negative number, Apple's return "not a number", and that is a black hole
  // in the picture. So every shader of the deck, however it was written, raises the size of the number (test: metal.mjs).
  next = occurrence(next, 'function b3(i,{headless:t=!1}={}){', 'function b3(i,{headless:t=!1}={}){const P=WebGL2RenderingContext.prototype;if(!P.cinemaMaths){P.cinemaMaths=!0;const old=P.shaderSource;P.shaderSource=function(s,c){return old.call(this,s,/\\bpow\\s*\\(/.test(c)?c.replace(/^\\s*#version 300 es[^\\n]*\\n/,m=>m.trimStart()+"#define pow(x,y) pow(abs(x),y)\\n#line 2\\n"):c)}}', 'steady maths');
  // Getting the next two scenes ready while somebody is speaking: one scene after the other, one picture at a time, never during a cut, and each picture only when the
  // graphics card has finished the last one. The shaders are compiled by the browser in the background first. A scene that goes live meanwhile is left alone.
  next = occurrence(next, 'setTimeout(()=>ft(z),300*D)', 'setTimeout(()=>{cinemaLine=cinemaLine.then(()=>ft(z))},300*D)', 'warm-up queue');
  next = occurrence(next, 'async function ft(W){if(!(W._warm||R)){W._warm=!0,u.quiet=!0;try{await W.init(),W.park(!1);let D=W.s;for(let pt=0;pt<D.n;pt++)for(let ht of[!0,!1])W.reset(pt,!0),',
    `let cinemaLine=Promise.resolve();const cinemaLive=W=>g===W.i||b&&(b.from===W.i||b.to===W.i),cinemaFrame=()=>new Promise(k=>requestAnimationFrame(k)),cinemaLog=(k,id)=>{globalThis.__cinemaLog&&__cinemaLog.push([performance.now(),k,id])};
async function cinemaRest(W){if(n)return!0;const G=a.gl,s=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);G.flush();const t0=performance.now();do await cinemaFrame();while(b||performance.now()-t0<4e3&&G.clientWaitSync(s,0,0)===G.TIMEOUT_EXPIRED);G.deleteSync(s);await cinemaFrame();return!cinemaLive(W)&&!R}
async function cinemaCompile(){if(n)return;for(const S of(a.fresh||[]).splice(0)){try{let s=S.scene,c=S.camera;if(S.material){s=new a.THREE.Scene;s.add(new a.THREE.Mesh(new a.THREE.PlaneGeometry(1,1),S.material));c=new a.THREE.Camera}await Promise.race([a.r.compileAsync(s,c),new Promise(k=>setTimeout(k,2e4))])}catch{}}}
async function ft(W){if(!(W._warm||R||!n&&cinemaLive(W))){W._warm=!0,a.busy=!0,cinemaLog("load",W.def.id);try{u.quiet=!0,await W.init(),u.quiet=!1,await cinemaCompile(),cinemaLog("compiled",W.def.id),W.park(!1);let D=W.s;for(let pt=0;pt<D.n;pt++)for(let ht of[!0,!1]){if(!await cinemaRest(W))return;cinemaBar&&cinemaBar(.15+.6*(pt+(ht?0:.5))/D.n);u.quiet=!0,W.reset(pt,!0),`, 'gentle warm-up');
  next = occurrence(next, 'W.step(1e-4),W.render(p);let z=A(W.def.enterWith||"fade");',
    'W.step(1e-4),W.render(p),u.quiet=!1}if(!await cinemaRest(W))return;nt(W.i);if(!await cinemaRest(W))return;u.quiet=!0;let z=A(W.def.enterWith||"fade");', 'warm-up thumbnail capture');
  next = occurrence(next, 'catch(D){console.warn("warm",W.def.id,D&&D.message)}W.reset(0),u.quiet=!1}}', 'catch(D){console.warn("warm",W.def.id,D&&D.message)}finally{u.quiet=!1,a.busy=!1}(n||!cinemaLive(W))&&W.reset(0),cinemaLog("ready",W.def.id)}}', 'warm-up end');
  // The resolution steps down when frames take too long. It used to ignore every frame over 200 ms as a hitch, so a computer at three frames a second kept the full
  // resolution for ever. Now one long frame is a hitch, and long frames for most of a second are not (four seconds while the next scenes are being prepared).
  // Every scene has its own step. The old rule gave up after three drops for the rest of the talk, so one heavy scene made all later ones soft. And while a
  // computed world can still do with fewer rays (gfx.spare, world.mjs), the frame keeps its pixels: type and objects stay sharp.
  next = occurrence(next, 'function $(W){if(n||document.hidden||W>200)return;', 'let cinemaStall=0,cinemaScene=-1;const cinemaStep=[];function $(W){if(n||document.hidden)return;if(W<=200)cinemaStall=0;else{if((cinemaStall+=W)<(a.busy?4e3:800))return;W=Math.min(W,600)}if(!b&&g>=0&&g!==cinemaScene){cinemaScene=g;Pt.fill(st.pace.length?3:0);rt=14;U=j=0;const q=J[cinemaStep[g]||0];if(q!==_){_=q;Mt();return}}', 'resolution of slow computers');
  next = occurrence(next, 'rt>21&&U>1200?D<J.length-1&&(Pt[D]++,_=J[D+1],U=j=0,rt=14,Mt())', 'rt>21&&U>1200?D<J.length-1&&!(performance.now()<a.spare)&&(Pt[D]++,_=J[D+1],b||(cinemaStep[g]=D+1),U=j=0,rt=14,Mt())', 'resolution step of one scene');
  next = occurrence(next, 'Pt[D-1]<3&&!b&&(_=J[D-1],', 'Pt[D-1]<3&&!b&&(_=J[D-1],cinemaStep[g]=D-1,', 'resolution step back up');
  next = occurrence(next, 'm[W].render(d),a.copy(d,z)', 'a.still=!0,m[W].render(d),a.still=!1,a.copy(d,z)', 'thumbnail quality');
  // Everything gets ready before the first picture: behind a bar every scene, beat and cut is drawn, so nothing is compiled or loaded while somebody speaks. Then every
  // beat is timed. A scene too slow for this computer gets the resolution it can hold, before the audience sees it; where fewer pixels do not help, it keeps them.
  // Not with ?quick, not with a link to a scene (#kitchen-3): those open at once and load the next scenes in the background. Enter, Space, Escape or → end it early.
  next = occurrence(next, 'await ft(m[z]),a.gl.finish(),z>1&&m[z].park(!0),', 'cinemaStop||(cinemaBar=k=>W&&W((z+k)/m.length),await ft(m[z]),cinemaStop||await cinemaPace(z),cinemaBar=null,m[z].stages=(globalThis.__stages||[]).filter(S=>!S.of&&(S.of=!0)),z>1&&m[z].park(!0)),', 'preparation of every scene');
  next = occurrence(next, 'st.warmAll=async W=>{Mt();', `let cinemaStop=!1,cinemaDot,cinemaBar=null;st.pace=[];st.hurry=()=>{cinemaStop=!0};
st.probe=(z,k,n=5,q=0)=>{const W=m[z],px=new Uint8Array(4);cinemaDot||=a.target({w:1,h:1,type:$e});const see=()=>{a.copy(p,cinemaDot);a.r.readRenderTargetPixels(cinemaDot,0,0,1,1,px)};if(q&&q!==_){_=q;Mt()}
W.park(!1);u.quiet=!0;W.reset(k,!0);W.inst.enter&&W.inst.enter(W.s);W.step(1);W.render(p);see();let own=0;const t0=performance.now();for(let i=0;i<n;i++){const c0=performance.now();W.step(1/60);W.render(p);own+=performance.now()-c0;see()}u.quiet=!1;return[(performance.now()-t0)/n,own/n]};
async function cinemaPace(z){const W=m[z],n0=W.s.n,px=new Uint8Array(4);if(!W.ready)return;cinemaDot||=a.target({w:1,h:1,type:$e});
const shot=()=>{const t0=performance.now();W.step(1/60);W.render(p);a.copy(p,cinemaDot);a.r.readRenderTargetPixels(cinemaDot,0,0,1,1,px);return performance.now()-t0};
const all=async()=>{const list=[];for(let k=0;k<n0;k++){u.quiet=!0;W.reset(k,!0);W.step(1e-4);let best=1/0;for(let i=0;i<6;i++){const ms=shot();best=Math.min(best,ms);if(ms>200)break}u.quiet=!1;list.push(best);cinemaBar&&cinemaBar(.75+.25*(k+1)/n0);await cinemaFrame()}return list};
let step=0,list=await all();while(Math.max(...list)>20&&step<J.length-1&&!cinemaStop){_=J[step+1];Mt();const less=await all();if(Math.max(...less)>Math.max(...list)*.92)break;step++;list=less}
if(_!==J[0]){_=J[0];Mt()}cinemaStep[z]=step;list.forEach((ms,k)=>st.pace.push({scene:W.def.id,beat:k+1,ms:+ms.toFixed(1),step:J[step]}));u.quiet=!0;W.reset(0);u.quiet=!1}
st.warmAll=async W=>{Mt();`, 'timing of every beat');
  next = occurrence(next, 'if(requestAnimationFrame(tt),R)return;', 'if(requestAnimationFrame(tt),R||st.hold)return;', 'pause for the cost table');
  next = occurrence(next, 'if(window.__deck=r,!o&&!s.has("quick"))', 'if(window.__deck=r,!o&&!s.has("quick")&&!location.hash)', 'preparation before the talk');
  next = occurrence(next, 'u.className="load",u.innerHTML="<p>Opening presentation</p><div><i></i></div>",document.getElementById("ui").append(u);',
    'u.className="load",u.style.cssText="background:#0b0c0f;color:#c9ced6;font:16px/1.4 system-ui,sans-serif;gap:18px",u.innerHTML=\'<p style="max-width:70vw"></p><div style="height:2px;border:0;background:#2a2d34"><i style="background:#e6e9ee;transition:width .3s"></i></div>\',u.querySelector("p").textContent=document.title,document.getElementById("ui").append(u);const cinemaKey=k=>{["Enter"," ","Escape","ArrowRight"].includes(k.key)&&(k.preventDefault(),r.hurry())},cinemaT=performance.now();addEventListener("keydown",cinemaKey);', 'loading bar');
  next = occurrence(next, 'f.style.width=Math.round(h*100)+"%"}),u.remove()}', 'f.style.width=Math.round(h*100)+"%"}),r.prepared=(performance.now()-cinemaT)/1e3,removeEventListener("keydown",cinemaKey),u.remove()}', 'end of the preparation');
  next = occurrence(next, 'r.start(c,l&&l[2]?+l[2]-1:0)',
    'r.start(c,l&&l[1]===c&&l[2]?Math.max(0,Math.min(e.find(k=>k.id===c).beats.length-1,+l[2]-1)):0)',
    'bounded start position');
  next = occurrence(next,
    '(y[1]!==S.scene||(y[2]?+y[2]-1:0)!==S.beat)&&i.jump(y[1],y[2]?+y[2]-1:0)',
    't.some(k=>k.id===y[1])&&(y[1]!==S.scene||(y[2]?+y[2]-1:0)!==S.beat)&&i.jump(y[1],y[2]?Math.max(0,Math.min(t.find(k=>k.id===y[1]).beats.length-1,+y[2]-1)):0)',
    'bounded scene links');
  next = occurrence(next, '<!doctype html><html><head>',
    '<!doctype html><html lang="' + escapeMarkup(content.locale || 'en') + '"><head>' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src \'none\'">',
    'local HTML wrapper');
  // how each scene is rendered, for the review tool (which look targets fit)
  if (content.board) next = occurrence(next, '</title>', '</title><meta name="cinema-render" content="' + escapeMarkup(JSON.stringify(Object.fromEntries(content.sequence.filter(id => content.board[id]?.render?.how).map(id => [id, content.board[id].render.how])))) + '">', 'render choices');
  if (custom) next = patchCustomHooks(next);
  return occurrence(next, 'C3({createDeck:A3,scenes:[' + all + '],transitions:',
    custom + transitionOverrides + 'C3({createDeck:A3,scenes:[' +
    content.sequence.map(id => variables.get(id)).join(',') + '],transitions:', 'scene order');
}
