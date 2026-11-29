// Closing scene, as in the original: back to the dull template, a fake Q&A, then the deck asks the room one question.
// Beat 0: "Any questions?" on the boring slide (people think it is over). Beat 1: a selection box pops, "I have one." is typed.
// Beat 2: it is deleted, the real question is typed, the box grows to the whole slide, then the slide tilts by one degree
// (a callback to an earlier scene; change `tilt` or set it to 0 if your talk has no such callback).
import { clamp, lerp, E } from '../engine/ease.js';

export function makeQuestions({ title = 'Any questions?', fake = 'I have one.', ask = 'What do you want?', tilt = 1, notes, enterWith = 'portal-out', spec } = {}) {
  return { id: spec?.id || 'questions', title, enterWith: spec?.enterWith || enterWith,
    bed: { notes: [11, 22], type: 'sine', gain: 0.02, lp: 700, beats: [{}, {}, { gain: 0.035 }] },
    hud: { color: '#7f7f7f', font: 'arial' },
    beats: spec?.beats || [{ dur: 0.6, hold: 4, page: '1' }, { dur: 4, hold: 2.5, page: '1' }, { dur: 12, hold: 8, page: '1' }],   // the page counter is back to 1
    notes: notes || [`${title}\n(Back to the dull template. Let people think it is over.)`, '(Press next and look at the screen, not at the room.)',
      '(Leave it up. Say in one sentence why this is the question the whole talk comes down to.)'],
    create(ctx) {
      const { gfx, view, Rect, SelectBox } = ctx;
      const slide = gfx.target(), ov = ctx.overlay();
      const bg = new Rect({ color: '#ffffff', order: -10 }), barA = new Rect({ color: '#3f6fb5', order: 1 }), barB = new Rect({ color: '#a9c0e2', order: 1 });
      const t1 = ctx.text(title, { x: 960, y: 420, size: 96, font: 'arial', color: '#000000', align: 'center', valign: 'middle' });
      const t2 = ctx.text(' ', { x: 960, y: 590, size: 60, font: 'arial', color: '#000000', align: 'center', valign: 'middle' });
      const caret = new Rect({ color: '#000000', order: 5 }), box = new SelectBox(); ov.add(bg, barA, barB, t1, t2, caret, box);
      // tilt pass: rotate + shrink the rendered slide over a dark desk, with a soft drop shadow
      const rot = gfx.pass(`uniform sampler2D tA; uniform float ang,sc; void main(){ vec2 as=vec2(uRes.x/uRes.y,1.); vec2 p=(vUv-.5)*as; float c=cos(ang),s=sin(ang);
        p=mat2(c,-s,s,c)*p/sc; vec2 u=p/as+.5; vec2 d=min(u,1.-u)*uRes; float e=clamp(min(d.x,d.y)+.5,0.,1.);
        vec2 q=u-vec2(.004,-.007), dd=min(q,1.-q); float sh=smoothstep(-.02,.012,min(dd.x*as.x,dd.y)); vec3 bg=vec3(.12,.125,.14);
        o=vec4(mix(bg*(1.-.6*sh),texture(tA,clamp(u,0.,1.)).rgb,e),1.); }`, { tA: null, ang: 0, sc: 1 });
      let shown = ' ', fired = {}, tl = 0;
      const once = (k, cond, fn, s) => { if (cond && !fired[k] && s.dt > 0 && s.dir > 0) fn(); fired[k] = cond; };   // sound only when playing forward
      return {
        enter() { fired = {}; },
        update(s) {
          bg.set(view.x0, view.y0, view.w, view.h); barA.set(view.x0, view.y1 - 22, view.w, 22); barB.set(view.x0, view.y1 - 30, view.w, 5);
          const T = s.p[1] * 4, U = s.p[2] * Math.max(12, 7.4 + ask.length / 11); let str = ' ';
          if (s.p[2] > 0) str = U < 0.9 ? fake.slice(0, Math.max(0, fake.length - Math.floor(U * 22))) : ask.slice(0, Math.max(0, Math.floor((U - 1.5) * 11)));
          else if (s.p[1] > 0) str = fake.slice(0, Math.max(0, Math.floor((T - 1.5) * 9)));
          str = str || ' ';
          if (str !== shown) { if (s.dt > 0 && s.dir > 0) ctx.sfx(str.trim().length >= shown.trim().length ? 'type' : 'delete', { gain: 0.8 }); shown = str; t2.set(str); }
          t1.show(1); t2.show(1);
          const w = str.trim() ? t2.width : 0;
          caret.set(960 + w / 2 + 6, 560, 3.5, 62).alpha(s.p[1] > 0 && T > 0.8 && Math.sin(s.t * 6.2) > -0.3 ? 1 : 0);
          once('s', s.p[1] > 0 && T > 0.55, () => ctx.sfx('select'), s);
          const C = 1.5 + ask.length / 11, grow = E.io3(clamp((U - C - 1) / 2.4));
          once('g', grow > 0.05, () => ctx.sfx('select', { pitch: 0.5 }), s); once('g2', grow > 0.9, () => ctx.sfx('sub', { gain: 0.5 }), s);
          const N = Math.max(260, w) + 60, from = [960 - N / 2, 534, N, 112], pad = 26, to = [view.x0 + pad, view.y0 + pad, view.w - 2 * pad, view.h - 2 * pad];
          const wob = grow * Math.sin(s.t * 0.9) * 4, R = from.map((v, i) => lerp(v, to[i], grow)), pop = clamp((T - 0.5) / 0.3);
          box.set(R[0] - wob, R[1] - wob, R[2] + 2 * wob, R[3] + 2 * wob).alpha(clamp(pop * 3)).size(Math.max(0.05, E.outBack(pop)) * (1 + 0.55 * grow));
          tl = tilt ? E.io3(clamp((U - C - 4.2) / 2.2)) : 0; rot.u.ang.value = -tl * tilt * Math.PI / 180; rot.u.sc.value = 1 - 0.035 * tl;
          once('tilt', tl > 0.02, () => ctx.sfx('creak', { gain: 0.5 }), s);
        },
        render(target) {
          if (tl <= 0) return ov.render(target, { clear: true });
          ov.render(slide, { clear: true }); rot.u.tA.value = slide.texture; rot.render(target);
        },
      };
    } };
}
