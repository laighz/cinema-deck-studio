// Builds the sound board: one offline page to hear every scheme, place, song and effect, and the reference's own beds beside them.
import * as BOOK from './soundbook.mjs';
import { cinemaSound } from './sound.mjs';
import { BEDS, TABLES, engine, levels } from './sounds.mjs';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const card = (kind, name, head, text) => `<button class="card" data-kind="${kind}" data-name="${name}"><b>${name}</b><span>${esc(head)}</span>${text ? `<small>${esc(text)}</small>` : ''}</button>`;

export async function board() {
  const { trims = {} } = await levels();
  const schemes = Object.entries(BOOK.SCHEMES).map(([n, s]) => card('scheme', n, s.says, s.beats)).join(''), songs = Object.entries(BOOK.SONGS).map(([n, s]) => card('song', n, s)).join('');
  const places = Object.entries(BOOK.PLACES).map(([n, s]) => `<button class="chip" data-kind="place" data-name="${n}" title="${esc(s)}">${n}</button>`).join('');
  const effects = Object.entries(BOOK.EFFECTS).map(([g, l]) => `<h3>${esc(g)}</h3><div class="chips">${l.map(n => `<button class="chip" data-kind="effect" data-name="${n}">${n}</button>`).join('')}</div>`).join('');
  const beds = Object.keys(BEDS).map(n => `<button class="chip" data-kind="bed" data-name="${n}">${n}</button>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sound board</title><style>
:root{color-scheme:dark;--bg:#101317;--panel:#181d23;--line:#2b333c;--ink:#eef1f3;--soft:#9ba7b1;--hot:#f0b35c}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,sans-serif;padding:32px 20px 220px}main{max-width:1080px;margin:auto}
h1{font-size:30px;font-weight:600;letter-spacing:-.01em;margin:0 0 6px}h2{font-size:19px;font-weight:600;margin:44px 0 4px}h3{font-size:14px;font-weight:500;color:var(--soft);margin:18px 0 8px}p{color:var(--soft);margin:0 0 16px;max-width:66ch}
button,input{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible{outline:2px solid var(--hot);outline-offset:2px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.card{text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:5px}.card b{font-weight:600}.card small{color:var(--soft);font-size:13.5px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{background:var(--panel);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:8px 14px}.on{border-color:var(--hot);background:#2a2418}.chip:active,.card:active{background:#2a2418}
.theme{display:flex;flex-wrap:wrap;gap:14px;align-items:end;margin:20px 0 0}label{display:grid;gap:6px;font-size:14px;color:var(--soft)}input{background:var(--panel);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:8px 12px;color:var(--ink);width:min(320px,80vw)}
#steps{display:flex;gap:4px;align-items:end;height:44px}#steps i{width:12px;background:var(--line);border-radius:3px 3px 0 0}#steps i.n{background:var(--hot)}
footer{position:fixed;inset:auto 0 0;background:#12161b;border-top:1px solid var(--line);padding:12px 20px calc(12px + env(safe-area-inset-bottom))}footer>div{max-width:1080px;margin:auto;display:grid;gap:10px}
#now{font-weight:600}.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.row button{background:var(--panel);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:8px 14px}.row button.on{border-color:var(--hot);background:#2a2418}
#meter{height:4px;border-radius:2px;background:var(--line);overflow:hidden}#meter i{display:block;height:100%;width:0;background:var(--hot)}code{font:13.5px/1.4 ui-monospace,monospace;color:var(--soft);overflow-wrap:anywhere;flex:1 1 260px}
</style></head><body><main>
<h1>Sound board</h1><p>Pick a scheme or a song, add a place, step through the beats. The line at the bottom goes into the scene's entry in the topic JSON.</p>
<div class="theme"><label>Title of the talk<input id="title" value="Eat Vegan" autocomplete="off"></label><div id="steps" aria-hidden="true"></div><button class="chip" data-kind="theme" data-name="theme">Play its tune</button></div>
<h2>Schemes</h2><p>How the sound of a scene behaves from its first beat to its last. One per scene.</p><div class="grid">${schemes}</div>
<h2>Songs</h2><p>For scenes that need music instead. Every song plays the talk's own tune.</p><div class="grid">${songs}</div>
<h2>Places</h2><p>What the room sounds like. Runs under a scheme or a song, or alone. Click again to remove it.</p><div class="chips">${places}</div>
<h2>Effects</h2><p>One-shots for the moment something happens in the picture.</p>${effects}
<h2>The reference's beds</h2><p>To compare. Decks for other topics use the schemes above.</p><div class="chips">${beds}</div></main>
<footer><div><div id="now" role="status">Nothing is playing</div><div id="meter"><i></i></div><div class="row"><button id="back">Previous beat</button><button id="next">Next beat</button><button id="stop">Stop</button><span id="moods" class="row"></span></div><div class="row"><code id="json"></code><button id="copy">Copy line</button></div></div></footer>
<script>(()=>{${await engine()}
const MOODS=${JSON.stringify(Object.keys(BOOK.MOODS))}, BEDS=${JSON.stringify(BEDS)}, TRIMS=${JSON.stringify(trims)}, $=id=>document.getElementById(id), T=${TABLES}, make=${cinemaSound.toString()};
let conf, sound, makers, bank, ctx, audio, meter, run=0, pick={place:null,scheme:null,song:null,bed:null}, key='', beat=0, beats=3, mood=null, cue='';
const build=()=>{ conf={title:$('title').value||'Talk',trim:TRIMS,scenes:{}}; sound=make(T,conf); const add=sound.install(); if(!makers){ makers=add(k3()); bank=D3(makers); } const top=Math.max(...sound.theme); $('steps').innerHTML=sound.theme.map(v=>v?'<i class="n" style="height:'+(8+36*v/top)+'px"></i>':'<i style="height:4px"></i>').join(''); };
const start=()=>{ if(!ctx){ ctx=new (window.AudioContext||window.webkitAudioContext)(); audio=G3({context:ctx,bank}); meter=ctx.createAnalyser(); meter.fftSize=2048; audio._.E.master.connect(meter); let last=performance.now(); setInterval(()=>{ const n=performance.now(), dt=(n-last)/1000; last=n; if(key) audio.update(dt,{scene:key,beat}); bank.run?.(); const b=new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(b); let s=0; for(const v of b) s+=v*v; $('meter').firstChild.style.width=Math.min(100,Math.max(0,(10*Math.log10(s/b.length+1e-9)+60)*1.9))+'%'; },40); } ctx.resume(); };
const ready=async names=>{ const list=Object.keys(makers).filter(k=>k.startsWith('pad.')||names.some(n=>k.startsWith('hit.'+n+'.')||k.startsWith('ins.'+n+'.')||k.startsWith(n+'.'))).filter(k=>!bank.has(k)); let i=0; for(const k of list){ bank.sync(k); if(!(++i%4)){ $('now').textContent='Calculating sounds, '+Math.round(i/list.length*100)+' %'; await new Promise(r=>setTimeout(r)); } } };
const show=()=>{ document.querySelectorAll('[data-kind]').forEach(b=>b.classList.toggle('on',pick[b.dataset.kind]===b.dataset.name)); const what=[pick.scheme||pick.song||pick.bed,pick.place].filter(Boolean).join(' in '); $('now').textContent=key?what+(beats>1?', beat '+(beat+1)+' of '+beats:''):'Nothing is playing'; const s={}; for(const k of ['scheme','song','place']) if(pick[k]) s[k]=pick[k]; $('json').textContent=pick.bed?'"soundBed": "'+pick.bed+'"':Object.keys(s).length?'"sound": '+JSON.stringify(s).replace(/([:,])/g,'$1 ').replace('{','{ ').replace('}',' }'):cue?"ctx.sfx('"+cue+"')":''; $('moods').innerHTML=pick.song?MOODS.map(m=>'<button data-mood="'+m+'"'+(m===mood?' class="on"':'')+'>'+m+'</button>').join(''):''; };
const play=async()=>{ start(); const id=++run; if(pick.bed){ await ready(Object.keys(T.fx).slice(0,30).concat(Object.keys(T.ins))); if(id!==run) return; beats=BEDS[pick.bed]; beat=Math.min(beat,beats-1); key=pick.bed; return show(); }
  if(!pick.place&&!pick.scheme&&!pick.song){ key=''; stop(); return; } const scene={place:pick.place||undefined,scheme:pick.scheme||undefined,song:pick.song||undefined,beats:pick.song?1:3,moods:pick.song?[mood||'full']:undefined,share:1}; await ready([...sound.needs(scene),'pluck','marimba','glass','voice','dot','rglass','rmarimba','rpluck',...Object.keys(T.fx).slice(0,30)]); if(id!==run) return; beats=pick.scheme?3:1; beat=Math.min(beat,beats-1); key=sound.define('n'+id,scene); show(); };
const stop=()=>{ run++; key=''; beat=0; pick={place:null,scheme:null,song:null,bed:null}; if(audio&&audio._.bed){ audio._.bed.stop(.6); audio._.bed=null; audio._.scene=''; } show(); };
document.addEventListener('click',async e=>{ const b=e.target.closest('[data-kind]'), m=e.target.closest('[data-mood]'); if(m){ mood=m.dataset.mood; conf.scenes[key.slice(6)].moods=[mood]; audio._.bed.onBeat(0,true,false); return show(); } if(!b) return; const {kind,name}=b.dataset; start();
  if(kind==='effect'){ await ready([name]); cue=name; audio.hit(name,{}); return show(); } if(kind==='theme'){ await ready(['keys']); const E=audio._.E, t=E.now+.1; sound.theme.forEach((v,i)=>{ if(v) E.note('keys',T.H(v*2),t+i*.3,{g:.5,to:E.hall}); }); return; }
  if(kind==='place'){ pick.place=pick.place===name?null:name; pick.bed=null; } else { pick={place:kind==='bed'?null:pick.place,scheme:null,song:null,bed:null,[kind]:name}; beat=0; mood='full'; if(kind==='scheme'&&!pick.place) pick.place=(${JSON.stringify(Object.fromEntries(Object.entries(BOOK.SCHEMES).map(([n, s]) => [n, s.place])))})[name]; } play(); });
$('next').onclick=()=>{ if(key&&beat<beats-1){ beat++; show(); } }; $('back').onclick=()=>{ if(key&&beat){ beat--; show(); } }; $('stop').onclick=stop; $('copy').onclick=async()=>{ try{ await navigator.clipboard.writeText($('json').textContent); $('copy').textContent='Copied'; setTimeout(()=>$('copy').textContent='Copy line',1400); }catch{ getSelection().selectAllChildren($('json')); } };
$('title').oninput=()=>{ build(); if(key&&!pick.bed) play(); }; build(); show();
})();</script></body></html>`;
}
