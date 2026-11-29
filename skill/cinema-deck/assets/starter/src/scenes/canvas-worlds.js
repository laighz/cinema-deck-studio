import { FULL_QUAD, lerpQuad } from '../transitions/index.js';
import { film, beatProgress, bounded, clamp, E, lerp, rnd, W, H, polygon, line,
  fill, linear, glow, dot, text, labelsOf, oneShots, selection, vignette } from './shared.js';

function toClip([x, y], v) {
  return [(x - v.x0) / v.w * 2 - 1, 1 - (y - v.y0) / v.h * 2];
}

export function calendar(spec) {
  return film(spec, ctx => {
    const { options, theme } = spec;
    const columns = Math.round(bounded(options.columns, 7, 3, 9));
    const rows = Math.round(bounded(options.rows, 4, 2, 6));
    const n = columns * rows;
    const format = new Intl.NumberFormat(spec.locale);
    const names = labelsOf(options.labels, Array.from({ length: n }, (_, i) => format.format(i + 1)));
    const weights = Array.from({ length: n }, (_, i) => {
      const input = Array.isArray(options.weights) ? options.weights[i] : undefined;
      const weight = bounded(input, .7 + 1.7 * (i / (n - 1)) ** 2, .05, 100);
      return Math.sqrt(weight);
    });
    const focus = Math.round(bounded(options.focus, Math.round(n * .63), 0, n - 1));
    const focusName = names[focus % names.length];
    const shots = oneShots(ctx);
    let target;
    return {
      enter() { shots.reset(); },
      update(s) {
        const expand = beatProgress(s, 1);
        ctx.audio.param('tension', .18 + .5 * expand);
        shots.at(s, 'highlight', (s.p[2] || 0) > .19, 'select', { gain: .7 });
        shots.at(s, 'zoom', (s.p[3] || 0) > .18, 'paper', { gain: .7 });
      },
      portal: {
        out(s) {
          if (!target) return null;
          return { c: lerpQuad(target.map(p => toClip(p, ctx.view)), FULL_QUAD,
            E.io3(clamp((s.exit - .18) / .82))), a: E.io3(clamp(s.exit * 3)), shade: .94 };
        },
      },
      paint(c, s) {
        const swell = beatProgress(s, 1);
        const select = beatProgress(s, 2);
        const zoom = beatProgress(s, 3, .04, .86);
        fill(c, linear(c, 0, H, '#352b45', '#693d45', '#b86556'));
        const vertical = Array.from({ length: rows }, (_, r) =>
          weights.slice(r * columns, (r + 1) * columns).reduce((a, b) => a + b) / columns);
        const heights = vertical.map(w => lerp(1, w, swell));
        const rowHeight = heights.reduce((a, b) => a + b);
        const transform = (u, v) => {
          const x = 106 + u * 1690, y = 321 + v * 614;
          const wave = Math.sin(v * Math.PI) * Math.sin((u + .14) * Math.PI);
          return [x + swell * ((v - .5) * 112 + wave * 122), y + swell * ((u - .5) * -110 + 41 * wave)];
        };
        let y = 0;
        for (let row = 0; row < rows; row++) {
          const nextY = y + heights[row] / rowHeight;
          const spans = weights.slice(row * columns, (row + 1) * columns).map(w => lerp(1, w, swell));
          const width = spans.reduce((a, b) => a + b);
          let x = 0;
          for (let col = 0; col < columns; col++) {
            const nextX = x + spans[col] / width;
            const index = row * columns + col;
            const q = [transform(x, y), transform(nextX, y), transform(nextX, nextY), transform(x, nextY)];
            if (index === focus) target = q;
            polygon(c, q, index === focus && select > .35 ? theme.accent2 :
              row % 2 === col % 2 ? '#f4ead5' : '#e8ddc8', '#514954', 3.8);
            const size = clamp((q[1][0] - q[0][0]) * .18, 18, 45);
            text(c, names[index % names.length], q[0][0] + 12, q[0][1] + 13,
              size, '#26313a', { weight: 600, max: Math.max(14, q[1][0] - q[0][0] - 26) });
            x = nextX;
          }
          y = nextY;
        }
        if (select > .02 && target) {
          c.save();
          c.globalAlpha = select;
          selection(c, target, '#4d64b6', .65);
          c.restore();
        }
        if (zoom > .005 && target) {
          const inner = [[125, 280], [1795, 280], [1795, 996], [125, 996]];
          target = target.map((p, i) => p.map((value, j) => lerp(value, inner[i][j], zoom)));
          polygon(c, target, '#e2ebdd', '#f8f2db', 5);
          const [slideX, slideY] = target[0];
          const slideWidth = target[1][0] - slideX;
          const slideHeight = target[3][1] - slideY;
          for (let i = 1; i < 7; i++) {
            line(c, [[slideX, slideY + i * slideHeight / 7], [slideX + slideWidth, slideY + i * slideHeight / 7]], '#556e6940', 2);
          }
          c.save(); c.globalAlpha = zoom;
          text(c, focusName, slideX + 48, slideY + 47, 82, '#24404a', { weight: 650, max: slideWidth - 96 });
          c.restore();
          selection(c, target, '#718bc7', .8);
        }
        vignette(c, .16);
      },
    };
  }, { bed: { notes: [4, 7, 11], gain: .036, lp: 1250 } });
}

export function lamp(spec) {
  return film(spec, ctx => {
    const random = rnd(59);
    const lights = Array.from({ length: 240 }, () => ({ x: random(), z: random(), a: random() }));
    const shots = oneShots(ctx);
    return {
      enter() { shots.reset(); },
      update(s) {
        const rising = beatProgress(s, 2);
        ctx.audio.param('wind', .07 + .7 * rising);
        ctx.audio.param('hum', .15 + .42 * beatProgress(s, 1) + .25 * rising);
        shots.at(s, 'dawn', rising > .39, 'bell', { gain: .65, pitch: .83 });
      },
      paint(c, s) {
        const panorama = beatProgress(s, 1, .05, .91);
        const dawn = beatProgress(s, 2, .08, .85);
        const horizon = lerp(625, 407, panorama);
        fill(c, linear(c, 0, H, '#101728', '#1c2739', '#0e1826'));
        if (dawn > .005) {
          c.save(); c.globalAlpha = dawn;
          fill(c, linear(c, 0, H, '#31496b', '#db8e76', '#463d5a'));
          c.restore();
        }
        const sunY = lerp(horizon + 190, horizon - 162, dawn);
        if (dawn > .01) {
          c.save(); c.globalAlpha = Math.min(1, dawn * 1.9);
          glow(c, 1475, sunY, 520, '#ffa777c7');
          dot(c, 1475, sunY, 36 + 77 * dawn, '#ffd398');
          c.restore();
        }
        for (let i = 0; i < 8; i++) {
          const pts = Array.from({ length: 42 }, (_, j) => {
            const y = horizon + i * (42 + i * 4) + Math.sin(j * .39 + i * .72) * (52 + i * 2)
              + Math.sin(j * .95 + i) * 24;
            return [j * W / 41, y + Math.sin(s.t * .14 + i) * 4];
          });
          const dark = ['#202d47', '#20293e', '#1b2639', '#1a2638', '#162338', '#132035', '#192337', '#152234'][i];
          const amber = ['#6f5972', '#6b4d66', '#64475d', '#694459', '#62444d', '#573e4b', '#573e48', '#4e3a45'][i];
          polygon(c, [...pts, [W, H], [0, H]], dawn < .09 ? dark : amber);
        }
        c.save();
        c.globalAlpha = (1 - panorama) * (1 - dawn);
        const bright = .83 + .14 * Math.sin(s.t * 4.9) + .04 * Math.sin(s.t * 17);
        glow(c, 1245, 711, 280 * bright, '#f4a852b5');
        polygon(c, [[1130, 920], [1211, 704], [1288, 705], [1388, 926]], '#f9bf5d3c');
        line(c, [[1244, 872], [1244, 697], [1283, 670], [1310, 710]], '#dca56f', 9);
        dot(c, 1310, 713, 16, '#f9dc8f');
        c.restore();
        c.save(); c.globalAlpha = panorama * (1 - dawn * .72);
        for (let i = 0; i < lights.length; i++) {
          const p = lights[i];
          const z = p.z * p.z;
          const y = horizon + 80 + 570 * z;
          const x = (p.x - .5) * lerp(1400, 2150, z) + 980 + Math.sin(s.t * .35 + i) * 5;
          const radius = (.9 + 4.5 * z) * (.66 + p.a * .5);
          if (i % 18 === 0) glow(c, x, y, radius * 12, '#ffc25b6a');
          dot(c, x, y, radius, p.a < .77 ? '#ffbd79' : '#fff0c7');
        }
        c.restore();
        vignette(c, .35 - dawn * .16);
      },
    };
  }, { bed: { notes: [3, 6, 10, 12], type: 'sine', gain: .037, lp: 1250 } });
}

export function aim(spec) {
  return film(spec, ctx => {
    const random = rnd(1247);
    const stars = Array.from({ length: 190 }, () => [random() * W, random() * H, random()]);
    const names = labelsOf(spec.options.labels, ['Near', 'Far', 'Horizon']);
    const angle = bounded(spec.options.angle, 1, .01, 45);
    const distance = Array.isArray(spec.options.distances) && spec.options.distances.slice(0, 3)
      .every(n => Number.isFinite(n) && n > 0 && n <= 1e12) ? spec.options.distances.slice(0, 3) : [];
    const unit = typeof spec.options.unit === 'string' ? spec.options.unit : '';
    const format = new Intl.NumberFormat(spec.locale, { maximumSignificantDigits: 3 });
    const shots = oneShots(ctx);
    return {
      enter() { shots.reset(); },
      update(s) {
        ctx.audio.param('speed', .18 + Math.sin(beatProgress(s, 2) * Math.PI) * .75);
        ctx.audio.param('tension', .2 + .47 * beatProgress(s, 1) - .22 * beatProgress(s, 3));
        shots.at(s, 'departure', (s.p[2] || 0) > .06, 'snap', { gain: .6 });
        shots.at(s, 'arrival', (s.p[2] || 0) > .89, 'sub', { gain: .35 });
      },
      paint(c, s) {
        const offset = beatProgress(s, 1, .03, .82);
        const ride = beatProgress(s, 2, .02, .97);
        const decision = beatProgress(s, 3, .1, .87);
        fill(c, linear(c, 0, H, '#1b2841', '#100f22', '#131d2c'));
        const x = lerp(1390, 1060, ride), y = lerp(616, 535, ride);
        c.save(); c.globalAlpha = 1 - ride;
        for (let i = 0; i < 19; i++) {
          const at = i * 148 - 365;
          line(c, [[at, H], [x, y]], '#a4c3cc29', 2.5);
          line(c, [[at, H], [at, 271], [x, y]], '#9da4c22a', 2.5);
        }
        for (let r = 1; r <= 6; r++) {
          c.strokeStyle = r === 1 ? spec.theme.accent2 : '#b5c9ce55'; c.lineWidth = 4;
          c.beginPath(); c.arc(x, y, r * 42, 0, Math.PI * 2); c.stroke();
        }
        c.restore();
        c.save(); c.globalAlpha = ride;
        for (const [sx, sy, a] of stars) {
          const xx = ((sx + 420 * (ride + .025 * s.t) * a) % W);
          dot(c, xx, sy, .7 + a * 2.4, a > .8 ? '#fff1bf' : '#b1bcdd94');
        }
        const scale = 83 + 285 * Math.sin(Math.PI * ride);
        glow(c, x + 265, y - 35, scale + 107, '#738fe76d');
        dot(c, x + 265, y - 35, scale, '#283b67');
        dot(c, x + 265, y - 35, scale * .79, '#3b557f');
        c.restore();
        const delta = 93 * offset + 355 * ride;
        const start = [120, 760 - 181 * ride];
        const intended = [W + 60, y + 3];
        const actual = [W + 80, y + delta];
        line(c, [start, intended], '#9fe5e5', 5.4);
        line(c, [start, actual], '#f1ad71', 5.6);
        glow(c, x, y, 123, '#8fd5e354');
        dot(c, x, y, 11, '#c7f2e7');
        const step = Math.min(names.length - 1, Math.floor(ride * names.length));
        const textValue = distance[step]
          ? names[step] + '  ·  ' + format.format(distance[step] * Math.tan(angle * Math.PI / 180)) + (unit ? ' ' + unit : '')
          : names[step];
        if (offset > .35 && decision < .91) text(c, textValue, 1750, 854, 39, '#f1e7dd', { align: 'right', max: 1120 });
        if (decision > .015) {
          c.save(); c.globalAlpha = decision;
          polygon(c, [[1354, 349], [1756, 349], [1756, 555], [1354, 555]], '#dbe0dc', '#f0eddf', 4);
          line(c, [[1354, 447], [1756, 447]], '#77848b', 3);
          text(c, typeof spec.options.action === 'string' ? spec.options.action : 'Undo', 1390, 372, 50, '#67767e', { max: 330 });
          text(c, typeof spec.options.outcome === 'string' ? spec.options.outcome : 'Unavailable', 1390, 471, 34, '#60727c', { max: 330 });
          selection(c, [[1354, 349], [1756, 349], [1756, 555], [1354, 555]], '#91adf2', .65);
          c.restore();
        }
        vignette(c, .31);
      },
    };
  }, { bed: { notes: [3, 6, 8, 13], type: 'triangle', gain: .027, lp: 1480 } });
}

export function futures(spec) {
  return film(spec, ctx => {
    const { theme, options } = spec;
    const names = labelsOf(options.labels, ['One path', 'Another path']);
    const random = rnd(43);
    const plants = Array.from({ length: 132 }, () => [random(), random(), random()]);
    const shots = oneShots(ctx);
    let drag = false, pointer = null, divider = .5, lastBeat = -1;
    function picture(c, second, time) {
      fill(c, second ? linear(c, 0, H, '#466b85', '#99c0b7', '#71998f')
        : linear(c, 0, H, '#2a344a', '#647481', '#454950'));
      if (second) {
        glow(c, 1475, 380, 398, '#ffe0a593');
        dot(c, 1475, 380, 58, '#fff5bd');
      }
      for (let i = 0; i < 4; i++) {
        const points = Array.from({ length: 32 }, (_, j) => [W * j / 31,
          521 + i * 65 + Math.sin(j * .42 + i * 2) * 68 + Math.sin(j * .93 + i) * 23]);
        polygon(c, [...points, [W, H], [0, H]], second ?
          ['#597f88', '#507884', '#477c73', '#3b776e'][i] :
          ['#49576b', '#3c4860', '#3b4560', '#3e4655'][i]);
      }
      polygon(c, [[0, H], [0, 895], [592, 763], [900, 804], [1300, 677], [W, 711], [W, H]],
        second ? '#5b9d97' : '#586677');
      for (let i = 0; i < 22; i++) {
        const y = 775 + i * 14, x = (i * 277) % W;
        line(c, [[x, y], [x + 150 + i * 11, y]], second ? '#a4cfbe6e' : '#a3b0ba50', 3.2);
      }
      for (const [x, y, a] of plants) {
        const px = x * W, py = 763 + (y ** .8) * 316;
        if (second) {
          const sway = Math.sin(time * 2.3 + x * 16) * 13 * y;
          line(c, [[px, py], [px + sway, py - 20 * y - 8]], '#b4dd9cba', 1.5 + y * 3);
          if (a > .87) dot(c, px + sway, py - 22 * y - 8, 2 + y * 4, theme.accent);
        } else {
          const side = 10 + y * 35;
          polygon(c, [[px, py], [px + side, py], [px + side, py - 9 - a * 25], [px, py - 9 - a * 25]], '#9aadb6');
          polygon(c, [[px + side, py], [px + side * 1.35, py - side / 3], [px + side * 1.35, py - side / 3 - 9 - a * 25],
            [px + side, py - 9 - a * 25]], '#465469');
        }
      }
      const trunk = second ? '#454f4a' : '#b1bec7';
      line(c, [[630, 822], [652, 697], [610, 595], [660, 499]], trunk, 17);
      for (let j = 0; j < 8; j++) {
        const a = .65 + j * .26, x = 645 + Math.cos(a) * 197, y = 638 - Math.sin(a) * 180;
        line(c, [[642, 730 - j * 19], [x, y]], trunk, 8);
        if (second) dot(c, x + Math.sin(time * 1.8 + a) * 8, y, 68 - j * 3, j % 2 ? '#74aa88' : '#699681');
      }
      vignette(c, .26);
    }
    return {
      enter() { drag = false; pointer = null; lastBeat = -1; shots.reset(); },
      exit() { drag = false; },
      pointer(kind, x) {
        if (kind === 'down') {
          drag = Math.abs(x / W - divider) <= .09 && divider > .035;
          if (drag) pointer = divider;
          return drag;
        }
        if (kind === 'move' && drag) pointer = clamp(x / W, .07, .93);
        if (kind === 'up') drag = false;
        return false;
      },
      key(key) {
        if (key !== '[' && key !== ']') return false;
        pointer = clamp(divider + (key === '[' ? -.05 : .05), .07, .93);
        return true;
      },
      update(s) {
        if (s.beat === 2 && lastBeat !== 2 && !drag) pointer = null;
        lastBeat = s.beat;
        divider = pointer ?? lerp(.5 + .14 * beatProgress(s, 1), .001, beatProgress(s, 2, .09, .9));
        ctx.audio.param('mix', 1 - divider);
        ctx.audio.param('wind', .1 + (1 - divider) * .62);
        ctx.audio.param('hum', divider * .52);
        shots.at(s, 'change', (s.p[2] || 0) > .49, 'shimmer', { gain: .55 });
      },
      paint(c, s) {
        picture(c, true, s.t);
        const location = divider * W;
        if (location > 4) {
          c.save(); c.beginPath(); c.rect(0, 0, location, H); c.clip();
          picture(c, false, s.t); c.restore();
        }
        if (location > 12 && location < W - 12) {
          line(c, [[location, 0], [location, H]], '#a4baff', 6);
          glow(c, location, 631, 68, '#a1c1fb89');
          dot(c, location, 631, 19, '#e1ecff');
          line(c, [[location - 10, 631], [location + 10, 631]], '#283754', 3);
        }
        if (s.beat === 0) {
          c.save(); c.globalAlpha = beatProgress(s, 0, .26, .58);
          if (location > 280) text(c, names[0], 104, 941, 48, '#e6eff1', { max: location - 170 });
          if (location < W - 280) text(c, names[1 % names.length], W - 104, 941, 48, '#fff1db', { align: 'right', max: W - location - 170 });
          c.restore();
        }
      },
    };
  }, { bed: { mix: [{ notes: [6, 8, 12], type: 'triangle', gain: .038, lp: 720 },
    { notes: [4, 6, 9, 13], type: 'sine', gain: .052, lp: 1800 }] } });
}
