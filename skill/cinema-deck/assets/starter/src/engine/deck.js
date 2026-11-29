// Deck runtime: scenes made of beats, transitions between rendered scenes,
// autoplay, warm-up, adaptive resolution, pointer/swipe, page HUD, test hooks.
import * as THREE from 'three';
import { createGfx } from './gfx.js';
import { loadFonts, createView, createType, Overlay, Rect, SelectBox, SELECT } from './draw2d.js';
import { clamp, E } from './ease.js';

export async function createDeck({ canvas, scenes, transitions, audio, headless = false }) {
  await loadFonts();
  const gfx = createGfx(canvas, { headless }), view = createView();
  const snapshots = new Map(), previousByScene = new Map();
  let ppu = 1; const type = createType(() => ppu);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: 960, py: 540, down: false };
  const ctx = { THREE, gfx, view, audio, mouse, headless, Rect, SelectBox, SELECT, snapshots,
    text: (s, o) => type.block(s, o), overlay: () => new Overlay(gfx, view),
    sfx: (n, o) => { if (!audio.quiet) audio.hit(n, o); }, deck: null };
  const A = gfx.target(), B = gfx.target(), OUT = gfx.target();
  const listeners = {}, emit = (e, d) => (listeners[e] || []).forEach(f => f(d));

  function capture(run, target) {
    if (!run.inst) return;
    let snapshot = snapshots.get(run.def.id);
    if (!snapshot) {
      snapshot = gfx.target({ w: 480, h: 270, type: THREE.UnsignedByteType });
      snapshots.set(run.def.id, snapshot);
    }
    gfx.copy(target, snapshot);
  }

  class Run {
    constructor(def, i) {
      this.def = def; this.i = i; this.inst = null; const n = def.beats.length;
      this.s = { t: 0, dt: 0, beat: 0, n, p: new Array(n).fill(0), since: new Array(n).fill(0), enter: 1, exit: 0, dir: 1, mouse, view,
        at: b => this.s.p[b] * def.beats[b].dur,                                           // seconds into beat b
        k: (b, t0, t1, ease = E.io3) => ease(clamp((this.s.p[b] * def.beats[b].dur - t0) / Math.max(1e-4, t1 - t0))) };
    }
    async init() {
      if (this.initializing) return this.initializing;
      this.initializing = (async () => {
        const local = { ...ctx, previousSnapshot: () => {
          const id = previousByScene.get(this.def.id) || scenes[this.i - 1]?.id;
          return snapshots.get(id)?.texture || null;
        } };
        this.inst = this.def.create(local);
        await this.inst.init?.();
      })();
      return this.initializing;
    }
    reset(beat = 0, full = false) { const s = this.s; s.t = 0; s.dt = 0; s.dir = 1; s.beat = beat; s.enter = 1; s.exit = 0;
      for (let b = 0; b < s.n; b++) { s.p[b] = full && b <= beat ? 1 : 0; s.since[b] = full && b <= beat ? 30 : 0; } }
    step(dt) { const s = this.s, beats = this.def.beats; s.dt = dt; s.t += dt;
      for (let b = 0; b < s.n; b++) {
        if (b <= s.beat) { s.since[b] += dt; if (s.since[b] >= (beats[b].delay || 0)) s.p[b] = Math.min(1, s.p[b] + dt / beats[b].dur * (b < s.beat ? 3 : 1)); }
        else { s.since[b] = 0; s.p[b] = Math.max(0, s.p[b] - dt / beats[b].dur * 2.4); }   // going back rewinds fast
      }
      audio.scope(this.def.id); this.inst.update(s); }
    render(target) { this.inst.render(target, this.s); }
  }
  const R = scenes.map((d, i) => new Run(d, i));
  const T = {}; for (const k in transitions) T[k] = { def: transitions[k], inst: null };
  const tr = name => { const t = T[name] || T.fade; if (!t.inst) t.inst = t.def.create(ctx); return t; };

  let cur = -1, trans = null, auto = false, black = 0, blackT = 0, time = 0, queued = 0, frozen = false, q = 1, navVersion = 0;
  const beatIndex = (i, beat) => Math.max(0, Math.min(scenes[i].beats.length - 1,
    Number.isFinite(beat) ? Math.trunc(beat) : 0));
  const hud = new Overlay(gfx, view), page = type.block('1', { size: 22, font: 'monoMed', align: 'right', valign: 'middle', color: '#7f7f7f' }); hud.add(page);
  function drawHud(target) {
    const r = trans && trans.p > 0.5 ? R[trans.to] : R[cur]; if (!r || !r.inst) return;
    const h = r.def.hud || {}, f = v => (typeof v === 'function' ? v(r.s) : v);
    const txt = String((r.inst.page && r.inst.page(r.s)) ?? r.def.beats[r.s.beat].page ?? r.i + 1);
    const col = f(h.color) || '#7f7f7f', fn = f(h.font) || 'monoMed';
    if (page.o.color !== col || page.o.font !== fn) page.style({ color: col, font: fn });
    page.set(txt); page.x = view.x1 - 60; page.y = view.y1 - 54; page.alpha = h.alpha ?? 0.8; page.animate(); hud.render(target);
  }

  const deck = {
    ctx, gfx, view, R, scenes, get cur() { return cur; }, get trans() { return trans; }, get auto() { return auto; },
    on(e, f) { (listeners[e] = listeners[e] || []).push(f); return deck; },
    advance() { if (trans) { trans.speed = 3.5; queued = 1; return; } const r = R[cur];
      if (r.s.beat < r.s.n - 1) { r.s.beat++; r.s.dir = 1; audio.emit('beat', { scene: r.def.id, beat: r.s.beat }); emit('move'); }
      else if (cur < R.length - 1) deck.go(cur + 1, { with: scenes[cur + 1].enterWith || 'fade' }); },
    back() { if (trans) { trans.speed = 3.5; return; } const r = R[cur]; r.s.dir = -1;
      if (r.s.beat > 0) { r.s.beat--; audio.emit('back', {}); emit('move'); }
      else if (cur > 0) deck.go(cur - 1, { with: scenes[cur].enterWith || 'fade', reverse: true, beat: scenes[cur - 1].beats.length - 1 }); },
    async go(i, { with: name = 'fade', reverse = false, beat = 0 } = {}) {
      if (i === cur || i < 0 || i >= R.length) return;
      const ticket = ++navVersion, r = R[i];
      await r.init();
      if (ticket !== navVersion) return;
      const selected = beatIndex(i, beat);
      r.reset(selected, reverse || selected > 0);
      if (reverse) r.s.dir = -1;
      if (cur >= 0) {
        previousByScene.set(r.def.id, R[cur].def.id);
        R[cur].render(A);
        capture(R[cur], A);
      }
      r.inst.enter?.(r.s);
      if (cur < 0) { cur = i; emit('move'); return; }
      const t = tr(name); trans = { from: cur, to: i, t: 0, p: 0, T: t, name, dur: t.def.dur * (reverse ? 0.55 : 1), speed: 1, reverse };
      t.inst.start && t.inst.start(); audio.emit('transition', { name, dur: trans.dur, reverse, from: scenes[cur].id, to: r.def.id }); emit('move');
    },
    jump(id, beat = 0) { const i = typeof id === 'number' ? id : scenes.findIndex(s => s.id === id); if (i < 0 || i >= R.length) return; trans = null; navVersion++;
      if (i === cur) { R[i].reset(beatIndex(i, beat), true); R[i].inst.enter && R[i].inst.enter(R[i].s); emit('move'); return; } deck.go(i, { with: 'fade', beat }); },
    sceneKey(key) { return !trans && cur >= 0 && R[cur].inst.key?.(key); },
    setAuto(v) { auto = v; emit('auto'); }, toggleBlack() { black = black ? 0 : 1; }, mute(v) { audio.mute(v); emit('mute'); },
    info() { const r = R[trans ? trans.to : cur]; return { scene: r.def.id, index: r.i, beat: r.s.beat, title: r.def.title, notes: (r.def.notes || [])[r.s.beat] || '' }; },
  };
  ctx.deck = deck;

  function finish() { const { from, to } = trans;
    R[from].inst.exit?.(R[from].s);
    R[to].s.enter = 1;
    cur = to; trans = null; emit('move'); if (queued) { queued = 0; deck.advance(); } }
  function step(dt) {
    time += dt; const k = 1 - Math.exp(-5 * dt); mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
    blackT += (black - blackT) * (1 - Math.exp(-6 * dt));
    if (trans) { trans.t += dt * trans.speed; trans.p = clamp(trans.t / trans.dur); const a = R[trans.from], b = R[trans.to], p = trans.reverse ? 1 - trans.p : trans.p;
      (trans.reverse ? b : a).s.exit = p; (trans.reverse ? a : b).s.enter = p; a.step(dt); b.step(dt); if (trans.p >= 1) finish(); }
    else if (cur >= 0) { const r = R[cur]; r.step(dt);
      if (auto) { const bt = r.def.beats[r.s.beat]; if (r.s.since[r.s.beat] > (bt.delay || 0) + bt.dur + (bt.hold ?? 3)) { if (cur === R.length - 1 && r.s.beat === r.s.n - 1) deck.setAuto(false); else deck.advance(); } } }
    audio.update(dt, { scene: cur >= 0 ? scenes[trans ? trans.to : cur].id : '', beat: cur >= 0 ? R[trans ? trans.to : cur].s.beat : 0 });
  }
  function draw() {
    let out = A;
    if (trans) { const rev = trans.reverse, a = rev ? R[trans.to] : R[trans.from], b = rev ? R[trans.from] : R[trans.to];
      a.render(A); b.render(B); trans.T.inst.render({ A, B, p: rev ? 1 - trans.p : trans.p, out: OUT, a, b, sa: a.s, sb: b.s, time }); out = OUT; }
    else R[cur].render(A);
    drawHud(out); gfx.present(out, time, blackT);
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = (canvas.clientWidth || innerWidth) * dpr, h = (canvas.clientHeight || innerHeight) * dpr;
    const cap = Math.min(1, Math.sqrt(2560 * 1600 / (w * h))), W = Math.round(w * cap * q), H = Math.round(h * cap * q);
    view.resize(W, H); ppu = view.scale; gfx.resize(Math.max(2, W), Math.max(2, H)); type.refresh();
    for (const r of R) r.inst && r.inst.resize && r.inst.resize();
  }
  // adaptive quality: drop resolution when frames are slow, recover when fast
  const Q = [1, 0.84, 0.7, 0.58]; let avg = 16, acc = 0, fast = 0;
  function quality(ms) { if (headless || document.hidden || ms > 200) return; avg = avg * 0.94 + ms * 0.06; acc += ms; fast = ms < 18.5 ? fast + ms : Math.max(0, fast - ms * 12);
    const i = Q.indexOf(q); if (avg > 21 && acc > 1200 && i < Q.length - 1) { q = Q[i + 1]; acc = fast = 0; avg = 14; resize(); }
    else if (i > 0 && fast > 5000 && acc > 6000 && !trans) { q = Q[i - 1]; acc = fast = 0; resize(); } }
  let last = 0; function frame(now) { requestAnimationFrame(frame); if (frozen) return; const ms = now - last; last = now; quality(ms); step(Math.min(0.05, Math.max(0, ms / 1000))); draw(); }

  // pre-render every scene and transition once so shaders compile before the talk
  deck.warmAll = async onProgress => { resize(); audio.quiet = true;
    for (let i = 0; i < R.length; i++) { const r = R[i]; await r.init();
      for (let b = 0; b < r.s.n; b++) {
        r.reset(b, true);
        if (b === 0) r.inst.enter?.(r.s);
        r.step(1e-4);
        r.render(A);
      }
      capture(r, A);
      const t = tr(scenes[i].enterWith || 'fade'); r.reset(0); r.step(1e-4); for (const p of [0.2, 0.5, 0.8]) t.inst.render({ A, B: A, p, out: OUT, a: r, b: r, sa: r.s, sb: r.s, time: 0 });
      r.reset(0); gfx.r.getContext().finish(); onProgress && onProgress((i + 1) / R.length); await new Promise(f => requestAnimationFrame(f)); }
    audio.quiet = false; };
  deck.thumb = async i => { const r = R[i]; await r.init(); r.reset(r.s.n - 1, true); r.inst.enter?.(r.s); r.step(1e-4); r.render(A); gfx.present(A); const c = document.createElement('canvas'); c.width = 320; c.height = 180; c.getContext('2d').drawImage(canvas, 0, 0, 320, 180); r.reset(0); return c.toDataURL('image/jpeg', 0.7); };

  deck.start = async (id, beat = 0) => { resize(); const i = Math.max(0, scenes.findIndex(s => s.id === id)); await R[i].init(); beat = beatIndex(i, beat); R[i].reset(beat, beat > 0);
    R[i].inst.enter && R[i].inst.enter(R[i].s); cur = i; emit('move'); if (!headless) { last = performance.now(); requestAnimationFrame(frame); } };

  // deterministic hooks for screenshots: seek to scene/beat/time, or freeze a transition at p
  deck.test = {
    async seek(id, beat, t) {
      frozen = true;
      const i = scenes.findIndex(s => s.id === id);
      if (i < 0) throw new Error('Unknown scene ' + id);
      const r = R[i], selected = beatIndex(i, beat);
      const savedQuiet = audio.quiet;
      audio.quiet = true;
      try {
        await r.init();
        trans = null; cur = i; r.reset(0); r.inst.enter?.(r.s);
        for (let b = 0; b <= selected; b++) {
          r.s.beat = b;
          const bt = r.def.beats[b];
          const full = (bt.delay || 0) + bt.dur + .05;
          const d = b < selected || !Number.isFinite(t) ? full : Math.max(0, Math.min(240, t));
          for (let x = 0; x < d; x += 1 / 60) {
            time += 1 / 60;
            r.step(Math.min(1 / 60, d - x));
          }
        }
        r.step(0);
        draw();
        capture(r, A);
      } finally { audio.quiet = savedQuiet; }
    },
    async trans(id, p, name) {
      frozen = true;
      const i = scenes.findIndex(s => s.id === id);
      if (i < 1 || (name && !T[name])) throw new Error('No matching transition into ' + id);
      const prev = scenes[i - 1];
      await deck.test.seek(prev.id, prev.beats.length - 1);
      const savedQuiet = audio.quiet;
      audio.quiet = true;
      try {
        const r = R[i];
        await r.init(); r.reset(0); r.inst.enter?.(r.s);
        previousByScene.set(r.def.id, prev.id);
        const kind = name || scenes[i].enterWith, t = tr(kind);
        trans = { from: i - 1, to: i, t: 0, p: 0, T: t, name: kind, dur: t.def.dur, speed: 1, reverse: false };
        t.inst.start?.();
        const point = clamp(p);
        while (trans && trans.p < point - 1e-6)
          step(Math.min(1 / 60, (point - trans.p) * trans.dur + 1e-5));
        draw();
        trans = null;
      } finally { audio.quiet = savedQuiet; }
    },
    resize, draw,
  };

  if (!headless) {
    addEventListener('resize', resize);
    const pos = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = 1 - (e.clientY - b.top) / b.height * 2; return [x, y, ...view.fromClip(x, y)]; };
    const sc = () => cur >= 0 && R[cur].inst && R[cur].inst.pointer;
    addEventListener('pointermove', e => { const [x, y, px, py] = pos(e); Object.assign(mouse, { tx: x, ty: y, px, py }); sc() && R[cur].inst.pointer('move', px, py, R[cur].s); });
    let sx = 0, sy = 0, st = 0, grabbed = false;
    canvas.addEventListener('pointerdown', e => { const [, , px, py] = pos(e); mouse.down = true; sx = e.clientX; sy = e.clientY; st = performance.now(); grabbed = !!(sc() && R[cur].inst.pointer('down', px, py, R[cur].s)); if (grabbed) canvas.setPointerCapture(e.pointerId); audio.unlock(); });
    canvas.addEventListener('pointerup', e => { const [, , px, py] = pos(e); mouse.down = false; const g = grabbed; grabbed = false; sc() && R[cur].inst.pointer('up', px, py, R[cur].s); if (g) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? deck.advance() : deck.back();
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && performance.now() - st < 600 && e.button === 0) deck.advance(); });
    canvas.addEventListener('pointercancel', () => {
      mouse.down = false; grabbed = false;
      if (sc()) R[cur].inst.pointer('up', mouse.px, mouse.py, R[cur].s);
    });
    canvas.addEventListener('contextmenu', e => { e.preventDefault(); deck.back(); });
  }
  return deck;
}
