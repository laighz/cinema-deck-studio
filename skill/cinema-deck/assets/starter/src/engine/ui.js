// Presenter chrome: only what the presenter asks for. Keys, notes, overview, help, toast, idle cursor, URL hash.
export const CSS = `
:root{--panel:rgba(16,18,24,.92);--text:#f2f4f8;--dim:#a4abb8;--sel:#2b5cff;color-scheme:dark}
html,body{height:100%;margin:0;overflow:hidden;background:#fff;font:15px/1.5 Geist,system-ui,sans-serif;color:var(--text)}
#stage{position:fixed;inset:0;width:100%;height:100%;display:block;outline:none;touch-action:none}
#ui{position:fixed;inset:0;pointer-events:none} #ui>*{pointer-events:auto} body.idle{cursor:none}
.notes{position:absolute;left:0;right:0;bottom:0;padding:18px 24px;background:var(--panel);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 32px}
.notes p{margin:0;max-width:70ch;font-size:18px;white-space:pre-line}.notes .meta{color:var(--dim);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.over{position:absolute;inset:0;background:rgba(12,13,17,.96);overflow:auto;padding:40px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:22px;align-content:start}
.over button{all:unset;cursor:pointer;display:grid;gap:8px}.over .th{aspect-ratio:16/9;background:#222 center/cover;outline:2px solid transparent;outline-offset:3px}
.over button:hover .th,.over button:focus-visible .th,.over button[aria-current=true] .th{outline-color:var(--sel)}.over span{color:var(--dim);font-size:14px}
.help{position:absolute;right:24px;bottom:24px;background:var(--panel);padding:18px 22px;display:grid;grid-template-columns:auto auto;gap:4px 20px}.help b{font-weight:500}.help span{color:var(--dim)}
.toast{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);background:var(--panel);padding:8px 16px;font-size:14px;transition:opacity .4s}
.load{position:absolute;inset:0;background:#fff;color:#404040;display:grid;place-content:center;gap:14px;font:18px Arial,sans-serif}.load p{margin:0;text-align:center}
.load div{width:min(320px,70vw);height:14px;border:1px solid #9a9a9a;background:#eee}.load i{display:block;height:100%;width:0;background:#3f6fb5}`;

function fragment() {
  const match = /^#([a-z][a-z0-9]*(?:-[a-z0-9]+)*?)(?:-(\d+))?$/.exec(location.hash);
  return match ? { id: match[1], beat: match[2] ? Number(match[2]) - 1 : 0 } : null;
}

export function mountUI(deck, scenes, thumbs = {}) {
  const ui = document.getElementById('ui'), el = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; return d; };
  let notes = null, over = null, help = null, win = null, t0 = 0;
  const clock = () => { if (!t0) return '0:00'; const s = Math.floor((performance.now() - t0) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const toast = m => { const d = el('toast', m); ui.append(d); setTimeout(() => (d.style.opacity = 0), 1300); setTimeout(() => d.remove(), 1800); };
  const refresh = () => { const i = deck.info(), meta = `${clock()}<br>${i.index + 1} / ${scenes.length} · ${i.beat + 1} / ${scenes[i.index].beats.length}`;
    if (notes) { notes.querySelector('p').textContent = i.notes; notes.querySelector('.meta').innerHTML = meta; }
    if (win && !win.closed) { const d = win.document; d.getElementById('s').textContent = i.title; d.getElementById('n').textContent = i.notes; d.getElementById('m').innerHTML = meta; } };
  deck.on('move', () => { t0 = t0 || performance.now(); refresh(); const i = deck.info(); try { history.replaceState(null, '', '#' + i.scene + (i.beat ? '-' + (i.beat + 1) : '')); } catch {} });
  setInterval(refresh, 1000);
  const toggleNotes = () => { if (notes) { notes.remove(); notes = null; } else { notes = el('notes', '<p></p><div class="meta"></div>'); ui.append(notes); refresh(); } };
  const toggleOver = () => { if (over) { over.remove(); over = null; return; } over = el('over');
    scenes.forEach((s, i) => { const b = document.createElement('button'); b.innerHTML = '<div class="th"></div><span></span>';
      b.querySelector('span').textContent = (i + 1) + '. ' + s.title;
      if (thumbs[s.id]) b.querySelector('.th').style.backgroundImage = `url(${thumbs[s.id]})`;
      b.setAttribute('aria-current', deck.info().index === i); b.onclick = () => { toggleOver(); deck.jump(s.id); }; over.append(b); });
    ui.append(over); over.querySelector('[aria-current=true]')?.focus(); };
  const KEYS = [['Next', '→ or space or click'], ['Back', '←'], ['Full screen', 'F'], ['Play by itself', 'A'], ['Sound on or off', 'M'], ['Speaker notes', 'N'], ['Notes in a second window', 'P'], ['All slides', 'O'], ['Split divider', '[ or ]'], ['Black screen', '.']];
  const toggleHelp = () => { if (help) { help.remove(); help = null; } else { help = el('help', KEYS.map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')); ui.append(help); } };
  const notesWindow = () => { try { win = open('', 'deck-notes', 'width=900,height=600'); if (!win) throw 0; win.document.title = 'Speaker notes';
      win.document.body.innerHTML = '<style>body{margin:0;background:#101218;color:#f2f4f8;font:28px/1.45 system-ui;padding:40px;display:grid;gap:24px}#n{white-space:pre-line}#m,#s{color:#a4abb8;font-size:20px}</style><div id="s"></div><div id="n"></div><div id="m"></div>';
      win.document.onkeydown = key; refresh(); } catch { notes || toggleNotes(); } };
  function key(e) { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; deck.ctx.audio.unlock();
    if (over && k !== 'Escape' && k.toLowerCase() !== 'o') return;
    if (deck.sceneKey(k)) { e.preventDefault(); return; }
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); e.repeat || deck.advance(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); e.repeat || deck.back(); }
    else if (k === 'Home') deck.jump(0); else if (k === 'End') deck.jump(scenes.length - 1);
    else switch (k.toLowerCase()) {
      case 'f': document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); break;
      case 'a': deck.setAuto(!deck.auto); toast(deck.auto ? 'Playing by itself' : 'Manual'); break;
      case 'm': deck.mute(); toast(deck.ctx.audio.muted ? 'Sound off' : 'Sound on'); break;
      case 'n': toggleNotes(); break; case 'p': notesWindow(); break; case 'o': toggleOver(); break;
      case '?': case 'h': toggleHelp(); break; case '.': case 'b': deck.toggleBlack(); break;
      case 'escape': over && toggleOver(); help && toggleHelp(); break; } }
  addEventListener('keydown', key);
  let idle; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 2200); };
  addEventListener('pointermove', wake); wake();
  addEventListener('hashchange', () => { const m = fragment(); if (m) deck.jump(m.id, m.beat); });
}

export async function boot({ createDeck, scenes, transitions, audio }) {
  const qs = new URLSearchParams(location.search), headless = qs.has('headless');
  let deck; try { deck = await createDeck({ canvas: document.getElementById('stage'), scenes, transitions, audio, headless }); }
  catch (e) { console.error(e); const d = document.createElement('div'); d.className = 'help'; d.textContent = 'This presentation needs WebGL 2. Open it in a current Chrome, Edge, Safari or Firefox on a computer.'; document.getElementById('ui').append(d); return; }
  window.__deck = deck; const thumbs = {};
  if (!headless && !qs.has('quick')) { const l = document.createElement('div'); l.className = 'load'; l.innerHTML = '<p>Opening presentation</p><div><i></i></div>'; document.getElementById('ui').append(l);
    const bar = l.querySelector('i'); await deck.warmAll(p => (bar.style.width = Math.round(p * 100) + '%'));
    for (let i = 0; i < scenes.length; i++) thumbs[scenes[i].id] = await deck.thumb(i); l.remove(); }
  const m = fragment(), id = m && scenes.some(s => s.id === m.id) ? m.id : scenes[0].id;
  await deck.start(id, m?.id === id ? m.beat : 0); if (!headless) mountUI(deck, scenes, thumbs); window.ready = true; return deck;
}
