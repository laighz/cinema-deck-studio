// Scene 1, the hook: a deliberately boring default slide that edits itself, a montage of the key word
// in many styles, landing on the real chart. Configure it; do not rewrite the choreography.
import { clamp, lerp, range, E } from '../engine/ease.js';
import { GL } from '../engine/gfx.js';
import { font } from '../engine/draw2d.js';

// one chart painter for both looks: 'office' (default Office chart, Arial, Series 1) and 'real' (sourced, clean)
export function drawChart(c, width, height, { look = 'office', title = '', sub = '', pts = [],
    bend = 0, fadeAxes = 0, labels = [], locale = 'en', sketchLabel = 'Illustrative sketch' }) {
  const office = look === 'office';
  const scale = office ? width / 750 : Math.min(width / 1920, height / 1080);
  c.save();
  c.clearRect(0, 0, width, height);
  c.scale(scale, scale);
  if (office) c.translate(0, 390);
  if (office) {
    c.globalAlpha = 1 - fadeAxes;
    c.fillStyle = '#404040'; c.font = '30px Arial'; c.textAlign = 'center';
    c.fillText(title, 390, 128, 645);
    c.strokeStyle = '#c8cdd3'; c.lineWidth = 1.5;
    for (let i = 0; i <= 5; i++) {
      const y = lerp(500, 170, i / 5);
      c.beginPath(); c.moveTo(80, y); c.lineTo(700, y); c.stroke();
    }
    c.fillStyle = '#57646b'; c.font = '18px Arial';
    c.fillText(sketchLabel, 390, 554, 640);
    c.globalAlpha = 1;
    c.strokeStyle = '#5076a5'; c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i <= 100; i++) {
      const t = i / 100, curved = (Math.exp(5 * t) - 1) / (Math.exp(5) - 1);
      const x = lerp(80, 700 + bend * 120, t);
      const y = lerp(420, lerp(230, -260, bend), lerp(t, curved, bend));
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke(); c.restore(); return;
  }
  c.fillStyle = '#f7f2e7'; c.fillRect(0, 0, 1920, 1080);
  c.fillStyle = '#203342'; c.font = font('display', 56); c.textAlign = 'left';
  c.fillText(title, 111, pts.length ? 136 : 484, 1660);
  c.fillStyle = '#655e65'; c.font = font('text', 31);
  if (sub) c.fillText(sub, 113, pts.length ? 191 : 551, 1660);
  if (!pts.length) {
    c.fillStyle = '#cf856a'; c.fillRect(111, 559, 176, 12);
    c.strokeStyle = '#668992'; c.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      c.beginPath(); c.moveTo(1245 + i * 29, 250 + i * 27);
      c.lineTo(1590 + i * 17, 260 + i * 45); c.stroke();
    }
    c.restore(); return;
  }
  const minX = pts[0].x, maxX = pts.at(-1).x;
  const minY = Math.min(0, ...pts.map(p => p.y)), maxY = Math.max(0, ...pts.map(p => p.y));
  const x0 = 142, x1 = 1762, y0 = 934, y1 = 269;
  const px = x => lerp(x0, x1, (x - minX) / (maxX - minX));
  const py = y => lerp(y0, y1, (y - minY) / (maxY - minY || 1));
  const format = new Intl.NumberFormat(locale, { maximumSignificantDigits: 5 });
  c.font = font('mono', 26);
  c.textAlign = 'right'; c.fillStyle = '#607077';
  for (let i = 0; i <= 4; i++) {
    if (i > 0 && minY === maxY) break;
    const value = lerp(minY, maxY, i / 4), v = py(value);
    c.fillStyle = '#c5c9c2'; c.fillRect(x0, v - 1, x1 - x0, 2);
    c.fillStyle = '#607077'; c.fillText(format.format(value), x0 - 16, v + 10, 115);
  }
  c.fillStyle = '#83928e'; c.fillRect(x0, py(0) - 1.5, x1 - x0, 3);
  c.strokeStyle = '#b95449'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath();
  pts.forEach((point, i) => i ? c.lineTo(px(point.x), py(point.y)) : c.moveTo(px(point.x), py(point.y)));
  c.stroke();
  c.fillStyle = '#25354a';
  for (const point of pts) { c.beginPath(); c.arc(px(point.x), py(point.y), 8, 0, Math.PI * 2); c.fill(); }
  c.font = font('textMed', 32); c.textAlign = 'right';
  for (const point of pts) if (point.label) c.fillText(point.label, Math.max(425, px(point.x) - 14), py(point.y) - 20, 275);
  c.font = font('mono', 26); c.textAlign = 'center';
  for (const label of labels) c.fillText(format.format(label), px(label), 980, 160);
  c.restore();
}

export function makeHook(cfg) {
  const { title, subtitle = 'An Overview', agenda, agendaTitle = 'Agenda', bad = 'This slide is bad.', fix = 'I can fix it.', word = 'Better.', chart, notes, spec } = cfg;
  const VARIANTS = [ // bg, font, color, size, extra: per-glyph motion
    { bg: '#ffffff', ink: '#0c0d0f', font: 'textBold', size: 400, x: 150, y: 640, align: 'left', anim: (g, r, t) => { const v = E.out4(clamp(t / 0.6 - g.n * 0.06)); r.dy = (1 - v) * g.size; r.clip = 1; } },
    { bg: '#cfe0ee', ink: '#0b2346', font: 'serifIt', size: 520, x: 960, y: 560, align: 'center', anim: (g, r, t) => { const v = E.out4(clamp((t - g.n * 0.06) / 0.7)); r.alpha = v; r.dy = (1 - v) * 160; r.skew = (1 - v) * 0.6; } },
    { bg: '#ffd21f', ink: '#15110a', font: 'anton', size: 620, x: 960, y: 560, align: 'center', upper: true, anim: (g, r, t) => { r.sy = 1 + 0.25 * Math.sin(t * 5.2 - g.n * 1.05); const v = E.out4(clamp((t - g.n * 0.035) / 0.5)); r.dy = (1 - v) * (g.n % 2 ? 1200 : -1200); } },
    { bg: '#0d1020', ink: '#ffffff', font: 'jb', size: 300, x: 960, y: 560, align: 'center', anim: (g, r, t) => { const v = E.outBack(clamp((t - g.n * 0.05) / 0.5), 1.9); r.dy = (1 - v) * -g.size * 0.9; r.alpha = clamp(v * 2); } },
    { bg: '#8fe0b8', ink: '#0d3b2a', font: 'monoMed', size: 220, x: 960, y: 560, align: 'center', anim: (g, r, t) => { const k = Math.floor(t * 14) / 14; r.dy = -Math.round(Math.max(0, Math.sin((k * 1.6 - g.n * 0.12) * 6.28)) * 4) * 26; r.alpha = k > g.n * 0.035 ? 1 : 0; } },
  ];
  const emphasis = [
    { bg: '#28364e', ink: '#f7bc8d', font: 'displayBold', size: 270, x: 960, y: 570, align: 'center',
      anim: (g, r, t) => { const v = E.outBack(clamp(t * 2.5 - g.n * .035)); r.rot = (1 - v) * .48; r.scale = Math.max(.05, v); } },
    { bg: '#eabdb2', ink: '#452e45', font: 'serif', size: 360, x: 960, y: 579, align: 'center',
      anim: (g, r, t) => { r.dy = -Math.sin(t * 8 + g.n * .63) * 48; r.skew = Math.sin(t * 3 + g.n * .33) * .28; } },
    { bg: '#bc714e', ink: '#fff4ce', shadow: '#68464b', font: 'displayBold', size: 295, x: 960, y: 565, align: 'center',
      anim: (g, r, t) => { r.rot = .15 * Math.sin(t * 4 + g.n * .67); r.dy = Math.sin(t * 7 + g.n * .41) * 36; } },
    { bg: '#416382', ink: '#edf2e7', shadow: '#293e5f', font: 'textBold', size: 338, x: 960, y: 560, align: 'center',
      anim: (g, r, t) => { const v = E.out3(clamp(t * 1.7 - g.n * .035)); r.dx = (1 - v) * 350; r.blur = (1 - v) * 14; } },
    { bg: '#384960', ink: '#e5efe4', font: 'textBold', size: 310, x: 960, y: 562, align: 'center',
      anim: (g, r, t) => { r.alpha = clamp(1 - (t - .63) * 1.25); r.dy = Math.max(0, t - .5) * Math.sin(g.n * 15) * 110; } },
  ];
  VARIANTS.push(...emphasis);
  const SEG = 1.18, M0 = 9.1, M1 = M0 + VARIANTS.length * SEG, END = M1 + 1.6;
  const typed = (s, a, t, cps = 17) => s.slice(0, Math.max(0, Math.floor((t - a) * cps)));
  const titleAt = t => t < 1.9 ? agendaTitle : t < 2.5 ? agendaTitle.slice(0, Math.max(0, agendaTitle.length - Math.floor((t - 1.9) * agendaTitle.length / .6))) : t < 4.6 ? typed(bad, 2.5, t) || ' ' : t < 7.4 ? bad
    : t < 8 ? bad.slice(0, Math.max(0, bad.length - Math.floor((t - 7.4) * 34))) || ' ' : typed(fix, 8, t, 20) || ' ';

  return { id: spec?.id || 'office', title, enterWith: spec?.enterWith || 'fade', bed: { notes: [4, 6, 8, 12], gain: 0.0, beats: [{ gain: 0 }, { gain: 0 }, { gain: 0.05, lp: 1400 }] },
    hud: { font: s => (s.beat < 2 || s.p[2] * END < M0 ? 'arial' : 'monoMed'), color: '#7f7f7f' },
    beats: spec?.beats || [{ dur: 0.5, hold: 4, page: '1' }, { dur: 4.2, hold: 3.5, page: '2' }, { dur: END, hold: 2 }],
    notes: notes || [`This is a talk about ${title}.\n(Say it flatly. Let the slide be boring. Wait.)`,
      'Here is the agenda.\n(Read the bullets out loud, slowly. Then press next and stop talking.)', 'Do not touch anything. Let the deck work. Pick up again when the chart is on screen.'],
    create(ctx) {
      const { gfx, view, Rect, SelectBox } = ctx; const tA = gfx.target(), tB = gfx.target();
      const bar = ov => { const a = new Rect({ color: '#3f6fb5', order: 1 }), b = new Rect({ color: '#a9c0e2', order: 1 }); ov.add(a, b); return () => { a.set(view.x0, view.y1 - 22, view.w, 22); b.set(view.x0, view.y1 - 30, view.w, 5); }; };
      // slide 1: title
      const s1 = ctx.overlay(), bg1 = new Rect({ order: -10 }); s1.add(bg1); const bar1 = bar(s1);
      const t1 = ctx.text(title, { x: 960, y: 450, size: 96, maxWidth: 1500, font: 'arial', color: '#000000', align: 'center', valign: 'middle' }), t2 = ctx.text(subtitle, { x: 960, y: 590, size: 44, font: 'arial', color: '#7f7f7f', align: 'center', valign: 'middle' }); s1.add(t1, t2);
      // slide 2: agenda + default chart
      const s2 = ctx.overlay(), bg2 = new Rect({ order: -10 }); s2.add(bg2); const bar2 = bar(s2);
      const head = ctx.text(agendaTitle, { x: 130, y: 150, size: 80, font: 'arial', color: '#000000', valign: 'middle' });
      const bullets = agenda.map((a, i) => ctx.text('•   ' + a, { x: 150, y: 330 + i * 108, size: 43, maxWidth: 840, font: 'arial', color: '#262626', valign: 'middle' }));
      const cv = document.createElement('canvas'); cv.width = 1500; cv.height = 1960; const ctex = new gfx.THREE.CanvasTexture(cv); Object.assign(ctex, { flipY: false, generateMipmaps: false, premultiplyAlpha: true });
      const chartRect = new Rect({ tex: ctex, order: 3 }).set(1060, -200, 750, 980); const caret = new Rect({ color: '#000000', order: 5 });
      s2.add(chartRect, head, caret, ...bullets);
      // montage variants + the real chart
      const vs = VARIANTS.map((variant, index) => {
        const ov = ctx.overlay(), bg = new Rect({ color: variant.bg, order: -10 });
        const label = variant.upper ? word.toLocaleUpperCase(chart.locale).replace(/[.]/g, '') : word;
        const size = Math.min(variant.size, 2240 / Math.max(4, Array.from(label).length));
        const options = { x: variant.x, y: variant.y, size, font: variant.font, color: variant.ink,
          align: variant.align, valign: 'middle', tracking: -.03 };
        const tx = ctx.text(label, options);
        const bands = Array.from({ length: 14 }, (_, j) => {
          const rect = new Rect({ color: j % 2 ? variant.ink : variant.bg, order: -3 });
          const x = (j * 317 + index * 257) % 1740, y = (j * 173 + index * 53) % 1010;
          return rect.set(x, y, 85 + (j * 27) % 250, 4 + (j + index) % 5 * 2).alpha(.15);
        });
        const depth = variant.shadow ? Array.from({ length: 5 }, (_, j) => {
          const layer = ctx.text(label, { ...options, x: options.x + j * 5 + 7,
            y: options.y + j * 7 + 9, color: variant.shadow });
          layer.mesh.renderOrder = 6 - j;
          return layer;
        }) : [];
        ov.add(bg, ...bands, ...depth, tx);
        return { ov, bg, tx, v: variant, depth,
          rect: () => [tx.x + tx.box.x - 20, tx.y + tx.box.y, tx.box.w + 40, tx.box.h] };
      });
      const real = ctx.overlay(), rcv = document.createElement('canvas'); rcv.width = 1920; rcv.height = 1080; const rtex = new gfx.THREE.CanvasTexture(rcv); Object.assign(rtex, { flipY: false, premultiplyAlpha: true });
      const realRect = new Rect({ tex: rtex, order: 0 }); real.add(realRect);
      const paintReal = () => { drawChart(rcv.getContext('2d'), 1920, 1080, { look: 'real', ...chart }); rtex.needsUpdate = true; };
      const sel = new SelectBox(), selOv = ctx.overlay(); selOv.add(sel);
      const wipe = gfx.pass(GL.all + `uniform sampler2D tA,tB; uniform float p; uniform int mode;
        float cov(vec2 uv){ float asp=uRes.x/uRes.y; vec2 q=vec2(uv.x*asp,uv.y);
          if(mode==0){ vec2 n=vec2(10.,6.),c=floor(uv*n),f=fract(uv*n); return step(f.x,clamp(p*2.-mod(c.x+c.y,2.),0.,1.)); }
          if(mode==1){ return 1.-smoothstep(-.0015,.0015,dot(uv-.5,normalize(vec2(1.,.35)))+.68-p*1.36); }
          if(mode==2){ return 1.-smoothstep(-.002,.002,length(q-vec2(.72*asp,.62))-p*p*(3.-2.*p)*2.3); }
          if(mode==3){ float i=floor(uv.x*9.); float k=clamp(p*1.7-i/9.*.7,0.,1.); k=k*k*(3.-2.*k); return 1.-smoothstep(-.001,.001,(mod(i,2.)<.5?uv.y:1.-uv.y)-k); }
          if(mode==5){float a=atan(uv.y-.5,uv.x-.5);return step(fract(a/6.283+.5+length(uv-.5)*.7),p);}
          if(mode==6){return 1.-smoothstep(-.004,.004,uv.x-p*1.25+.1*sin(uv.y*32.)+.05*sin(uv.y*11.));}
          if(mode==7){return 1.-smoothstep(-.006,.006,abs(uv.y-.5+.13*sin(uv.x*19.))-p*.77);}
          if(mode==8){vec2 g=floor(uv*88.);return step(.68*hash12(g)+uv.y*.32,p);}
          vec2 c=floor(uv*vec2(32.,18.)); return step(length((c/vec2(32.,18.)-.5)*vec2(asp,1.))+.25*hash12(c),p*1.45-.1); }
        void main(){
          if(mode==9 && p<.999){
            vec2 uv=vUv-.5;
            float a=(1.-p)*.29;
            vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*uv/ max(.075,p*p*(3.-2.*p))+.5;
            q.x=(q.x-.5)/max(.35,1.+(q.y-.5)*(1.-p)*.75)+.5;
            vec2 e=min(q,1.-q);
            float box=smoothstep(-.003,.003,min(e.x,e.y));
            vec2 id=floor(vUv*vec2(95.,55.));
            vec2 drift=(hash22(id)-.5)*p*.42;
            vec3 fragments=texture(tA,clamp(vUv+drift,0.,1.)).rgb;
            fragments=mix(fragments,vec3(.22,.29,.38),p*hash12(id));
            o=vec4(mix(fragments,texture(tB,clamp(q,0.,1.)).rgb,box),1.);return;
          }
          o=vec4(mix(texture(tA,vUv).rgb,texture(tB,vUv).rgb,cov(vUv)),1.);
        }`, { tA: null, tB: null, p: 0, mode: 0 });
      let lastLen = -1; const fired = {}; const once = (k, on, f, s) => { if (on && !fired[k] && s.dir > 0 && s.dt > 0) f(); fired[k] = on; };
      let A = -1, Bi = -1, mix = 0, mode = 0, showSel = false;
      return {
        init() { paintReal(); },
        enter() { for (const k in fired) delete fired[k]; lastLen = -1; },
        resize() { paintReal(); },
        page(s) { if (s.beat < 2) return s.beat + 1; const t = s.p[2] * END; return t < M0 ? 3 : 3 + Math.min(VARIANTS.length, Math.floor((t - M0) / SEG) + 1); },
        update(s) {
          for (const b of [bg1, bg2, realRect, ...vs.map(v => v.bg)]) b.set(view.x0, view.y0, view.w, view.h); bar1(); bar2(); t1.animate(); t2.animate();
          const T = s.p[2] * END, on = s.p[2] > 0;
          const txt = on ? titleAt(T) : agendaTitle; if (txt !== head.text) { if (txt.length !== lastLen && s.dir > 0 && s.dt > 0 && on) ctx.sfx(txt.length < lastLen ? 'delete' : 'type', { gain: 0.7 }); lastLen = txt.length; head.set(txt); } head.animate();
          bullets.forEach((b, i) => { const k = E.out2(s.k(1, 1.3 + i * 0.55, 1.75 + i * 0.55, E.lin)), gone = on && T > 5.35 + i * 0.13; b.x = lerp(-900, 150, k); b.alpha = k > 0 && !gone ? 1 : 0; b.animate(); once('del' + i, on && gone, () => ctx.sfx('delete', { pitch: 1 + i * 0.04 }), s); });
          drawChart(cv.getContext('2d'), 1500, 1960, { look: 'office', title: chart.officeTitle || 'Overview', sketchLabel: chart.sketchLabel, pts: chart.pts, bend: on ? E.io3(range(6.15, 7, T)) : 0, fadeAxes: on ? range(6.9, 7.35, T) : 0 }); ctex.needsUpdate = true;
          chartRect.alpha(s.k(1, 0.2, 0.3));
          caret.set(head.x + (head.text.trim() ? head.width : 0) + 5, 112, 4, 76).alpha(on && ((T > 1.9 && T < 4.4) || (T > 7.4 && T < 9)) && Math.sin(T * 9) > -0.4 ? 1 : 0);
          // the selection box choreography
          let r = null, a = 0;
          if (on && T < 4.7) { r = [106, 92, Math.max(300, head.width) + 48, 116]; a = range(0.85, 1.15, T); }
          else if (on && T < 5.55) { r = [126, 272, 760, 548]; a = range(4.75, 5, T); }
          else if (on && T < 7.25) { r = [1060, 120, 750, 560]; a = range(5.55, 5.8, T); }
          else if (on && T < M0) { r = [head.x - 24, 92, Math.max(120, head.width) + 48, 116]; a = range(7.28, 7.45, T); }
          once('s1', on && T > 0.85, () => ctx.sfx('select'), s); once('s2', on && T > 4.75, () => ctx.sfx('select'), s); once('s3', on && T > 5.6, () => ctx.sfx('select'), s);
          once('bend', on && T > 6.1, () => ctx.sfx('riser', { gain: 0.5 }), s); once('s4', on && T > 7.3, () => ctx.sfx('select'), s);
          A = Bi = -1;
          if (on && T >= M0) { const i = Math.min(VARIANTS.length - 1, Math.floor((T - M0) / SEG)), u = T - M0 - i * SEG; Bi = i; A = i - 1; mix = E.io3(range(0, 0.45, u)); mode = i % 9; if (mix >= 1) A = Bi;
            for (const j of new Set([A, Bi])) if (j >= 0) {
              const { tx, depth, v } = vs[j];
              for (const layer of [tx, ...depth]) layer.animate((g, rr) => v.anim(g, rr, T - M0 - j * SEG));
            }
            const from = i ? vs[i - 1].rect() : [head.x - 24, 92, head.width + 48, 116], to = vs[i].rect(), k = E.outBack(range(0, 0.34, u), 1.1); r = to.map((v, n) => lerp(from[n], v, k)); a = 1;
            once('g' + i, true, () => { ctx.sfx('select', { pitch: 1 + i * 0.07 }); ctx.sfx('pop', { gain: 0.5 }); }, s);
            if (T >= M1) { A = VARIANTS.length - 1; Bi = 99; mix = E.io3(range(M1, M1 + 1.45, T)); mode = 9; r = null; once('end', true, () => ctx.sfx('shimmer'), s); } }
          showSel = !!r; if (r) sel.set(...r).alpha(clamp(a * 3)).size(Math.max(0.05, T < M0 ? E.outBack(clamp(a), 2) : 1)); else sel.alpha(0);
        },
        render(target, s) {
          const draw = (i, t) => (i === 99 ? real.render(t, { clear: true }) : i < 0 ? s2.render(t, { clear: true }) : vs[i].ov.render(t, { clear: true }));
          if (s.p[2] > 0 && Bi !== -1) { if (A === Bi || mix >= 1) draw(Bi, target); else { draw(A, tA); draw(Bi, tB); wipe.u.tA.value = tA.texture; wipe.u.tB.value = tB.texture; wipe.u.p.value = mix; wipe.u.mode.value = mode; wipe.render(target); } if (showSel) selOv.render(target); return; }
          const q = s.k(1, 0, 1.1, E.lin); if (q <= 0) return s1.render(target, { clear: true });
          if (q >= 1) { s2.render(target, { clear: true }); return selOv.render(target); }
          s1.render(tA, { clear: true }); s2.render(tB, { clear: true }); wipe.u.tA.value = tA.texture; wipe.u.tB.value = tB.texture; wipe.u.p.value = q; wipe.u.mode.value = 0; wipe.render(target);
        },
      };
    },
  };
}
