import { film, beatProgress, clamp, E, lerp, rnd, W, H, polygon, line,
  fill, linear, glow, dot, text, labelsOf, oneShots, vignette } from './shared.js';

function waterlineAt(x, y, time) {
  return y + Math.sin(x * .005 + time * 1.7) * 7 + Math.sin(x * .014 - time) * 2.5;
}

export function boat(spec) {
  return film(spec, ctx => {
    const hits = oneShots(ctx);
    const random = rnd(179);
    const bubbles = Array.from({ length: 57 }, () => [random(), random(), random()]);
    const sheet = ctx.gfx.pass(`
      uniform sampler2D photo; uniform vec2 a,b,c;
      void main(){
        vec2 p=vUv*2.-1.; vec2 x=b-a,y=c-a,d=p-a;
        float det=x.x*y.y-x.y*y.x;
        if(abs(det)<.0001) discard;
        vec2 q=vec2(d.x*y.y-d.y*y.x,x.x*d.y-x.y*d.x)/det;
        if(min(q.x,q.y)<0.||q.x+q.y>1.) discard;
        vec3 ink=texture(photo,vec2(.16+q.x*.7, .16+q.y*.68)).rgb;
        o=vec4(mix(vec3(.94,.86,.70),ink,.29),1.);
      }`, { photo: null, a: new ctx.THREE.Vector2(), b: new ctx.THREE.Vector2(), c: new ctx.THREE.Vector2() });
    let vertices;
    return {
      enter() { hits.reset(); },
      anchor() { return { x: 1165, y: 522, size: 550, angle: -.12 }; },
      update(s) {
        const tension = beatProgress(s, 1) * (1 - beatProgress(s, 2));
        ctx.audio.param('water', .24 + tension * .63);
        ctx.audio.param('wind', .16 + tension * .4);
        ctx.audio.param('tension', tension);
        hits.at(s, 'strained', tension > .48, 'creak', { gain: .6 });
        hits.at(s, 'release', (s.p[2] || 0) > .33, 'wave', { gain: .85 });
      },
      paint(c, s) {
        const pressure = beatProgress(s, 1);
        const escape = beatProgress(s, 2, .09, .78);
        const pull = pressure * (1 - escape);
        const time = s.t;
        const horizon = lerp(520, 358, pull);
        fill(c, linear(c, 0, horizon + 140, '#243b56', '#956d70', '#f4a36c'));
        glow(c, 1480, horizon - 13, 450, '#f7b779b3');
        dot(c, 1480, horizon - 40, 52, '#ffdb8e');
        for (let i = 0; i < 17; i++) {
          const y = 315 + i * 6;
          const x = ((i * 179 + time * (3 + i % 4)) % 2300) - 185;
          line(c, [[x - 250, y], [x, y - 26], [x + 240, y]], '#2a3d5c35', 2 + i % 8);
        }
        const sea = linear(c, horizon, H, '#365768', '#266c78', '#143746');
        const surfacePoints = Array.from({ length: 33 }, (_, i) => [i * W / 32, waterlineAt(i * W / 32, horizon, time)]);
        polygon(c, [...surfacePoints, [W, H], [0, H]], sea);
        const surfaceEnd = lerp(H, horizon + 145, pull);
        for (let i = 0; i < 33; i++) {
          const q = i / 32;
          const y = lerp(horizon, surfaceEnd, q ** 1.55);
          const points = Array.from({ length: 25 }, (_, j) => {
            const x = j * 80;
            return [x, y + Math.sin(j * .73 + q * 18 - time * 1.6) * (2 + q * 22)];
          });
          line(c, points, i % 4 === 0 ? '#dba48070' : '#93e2df49', .8 + q * 8);
        }
        if (pull > .035) {
          c.save();
          c.globalAlpha = pull;
          const waterY = horizon + 124;
          const points = Array.from({ length: 33 }, (_, i) => [i * W / 32, waterlineAt(i * W / 32, waterY, time)]);
          polygon(c, [...points, [W, H], [0, H]], linear(c, waterY, H, '#287d85', '#185661', '#172e45'));
          for (let i = 0; i < 29; i++) {
            const x = i * 76 + Math.sin(i * 3) * 39;
            polygon(c, [[x, waterY], [x + 19, waterY], [x + 185, H], [x - 62, H]], '#99dfbf16');
            line(c, [[x - 20, 960], [x + 35, 884], [x + 104, 980]], '#77d6be3c', 4);
          }
          for (const [x, y, size] of bubbles) {
            const yy = waterY + 18 + ((y - time * .08 + 10) % 1) * (H - waterY - 22);
            dot(c, x * W + Math.sin(time + size * 8) * 20, yy, 1 + size * 6, '#aff4e887');
          }
          line(c, points, '#b8f1dd', 4.5);
          c.restore();
        }
        const x = 1160 + 240 * escape, y = lerp(horizon + 27, horizon + 156, pull)
          + Math.sin(time * 1.8) * (10 + 14 * escape) - 37 * Math.sin(escape * Math.PI);
        const tail = [920 + 34 * escape, 895 + 104 * escape];
        c.save();
        c.globalAlpha = .75 * (1 - .74 * escape);
        for (let i = 0; i < 12; i++) {
          const q = i / 11;
          c.strokeStyle = i % 2 ? '#a08265' : '#594f53';
          c.lineWidth = 5.5;
          c.beginPath();
          c.ellipse(lerp(x - 100, tail[0], q) + Math.sin(q * Math.PI) * (60 - 42 * pull),
            lerp(y + 12, tail[1], q), i % 2 ? 9 : 5, 13, .4 + q * .5, 0, 2 * Math.PI);
          c.stroke();
        }
        line(c, [[tail[0] - 27, tail[1] - 12], tail, [tail[0] + 31, tail[1] - 17]], '#494852', 9);
        c.restore();
        const turn = .10 * Math.sin(time * 1.6) + .19 * pull - .28 * escape * (1 - escape);
        const transform = ([u, v]) => [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
        const parts = [
          [[-219, -62], [213, -63], [132, 71], [-152, 71]],
          [[-143, -59], [-20, -181], [111, -61]],
          [[-147, 69], [-20, -27], [132, 69]],
          [[-20, -182], [37, -60], [111, -61]],
        ];
        const fills = [spec.theme.light, '#e6cfaf', '#c4ad96', '#f9e6c6'];
        parts.forEach((p, i) => polygon(c, p.map(transform), fills[i], '#4b5664', 3));
        for (let i = 0; i < 20; i++) {
          const q = (time * .37 + i * .146) % 1;
          const yy = y + 30 + 40 * q - Math.sin(i * 19) * (4 + 35 * pull);
          const xx = x + (i % 2 ? -1 : 1) * (145 + q * 143);
          dot(c, xx, yy, (1 - q) * (2 + pull * 7 + escape * 5), '#bdeee099');
        }
        vertices = [[-133, 43], [93, 48], [-16, -27]].map(transform);
        vignette(c, .31);
      },
      afterPaint(target) {
        const photo = ctx.previousSnapshot();
        if (!photo || !vertices) return;
        sheet.u.photo.value = photo;
        vertices.forEach(([x, y], i) => {
          sheet.u[['a', 'b', 'c'][i]].value.set((x - ctx.view.x0) / ctx.view.w * 2 - 1,
            1 - (y - ctx.view.y0) / ctx.view.h * 2);
        });
        sheet.render(target);
      },
    };
  }, { bed: { notes: [3, 5, 8], gain: .032, lp: 950 } });
}

function gear(c, x, y, radius, turns, color, teeth) {
  const points = Array.from({ length: teeth * 4 }, (_, i) => {
    const a = i * 2 * Math.PI / (teeth * 4) + turns;
    const r = radius * (i % 4 < 2 ? 1 : .82);
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
  polygon(c, points, color, '#22283c', 9);
  dot(c, x, y, radius * .6, '#fff1d7');
  dot(c, x, y, radius * .19, '#253043');
  line(c, [[x, y], [x + radius * .54 * Math.cos(turns), y + radius * .54 * Math.sin(turns)]], '#253043', 8);
}

export function loop(spec) {
  return film(spec, ctx => {
    const hits = oneShots(ctx);
    const words = labelsOf(spec.options.labels, ['Input', 'Signal', 'Repeat', 'Next']);
    const format = new Intl.NumberFormat(spec.locale, { minimumIntegerDigits: 2 });
    const colors = [spec.theme.accent, '#f5c967', spec.theme.accent2, '#9399e4'];
    let last = -1;
    return {
      enter() { hits.reset(); last = -1; },
      update(s) {
        const rate = .23 + .56 * beatProgress(s, 3);
        ctx.audio.param('speed', rate);
        if (s.beat !== last && s.dt > 0) {
          if (last >= 0 && s.dir > 0) ctx.sfx('pop', { pitch: .8 + .14 * s.beat });
          last = s.beat;
        }
        hits.at(s, 'loop-start', (s.p[3] || 0) > .12, 'rise', { gain: .45 });
      },
      paint(c, s) {
        const elapsed = s.at(s.beat);
        const speed = .28 + .64 * beatProgress(s, 3, .03, .85);
        const step = s.beat === 3 ? elapsed * speed : elapsed * .12;
        const shift = Math.floor(step);
        const q = step - shift;
        fill(c, '#23283b');
        c.save();
        c.translate(1070, 660);
        const zoom = 1 + .33 * E.io3(q);
        c.scale(zoom, zoom);
        c.translate(-1070, -660);
        for (let depth = 0; depth < 7; depth++) {
          const phase = (s.beat + depth + shift) % 4;
          const background = colors[(phase + depth) % colors.length];
          c.fillStyle = background;
          c.fillRect(30, 30, 1860, 1020);
          c.strokeStyle = '#282837'; c.lineWidth = 9; c.strokeRect(45, 45, 1830, 990);
          const name = words[phase % words.length];
          text(c, name, 325, 320, 75, '#25263a', { weight: 700, max: 470 });
          text(c, format.format(shift + depth + 1),
            325, 850, 110, '#27283b', { face: 'Geist Mono, monospace', weight: 600 });
          if (phase === 0) {
            for (let i = 0; i < 12; i++) {
              const w = 112 + (i * 137 % 443), x = 210 + i % 3 * 64;
              line(c, [[x, 475 + i * 26], [x + w, 475 + i * 26]], i % 3 === 0 ? '#43557f' : '#f8f2d8', 10);
            }
          } else if (phase === 1) {
            for (let i = 0; i < 19; i++) {
              const a = -2.9 + i * .152 + .08 * Math.sin(s.t * 2.8);
              polygon(c, [[300, 818], [300 + 260 * Math.cos(a), 818 + 260 * Math.sin(a)],
                [300 + 260 * Math.cos(a + .135), 818 + 260 * Math.sin(a + .135)]],
              i % 2 ? '#695ca6' : '#2c4879');
            }
          } else if (phase === 2) {
            gear(c, 356, 622, 176, s.t * .57, '#717ae3', 14);
            gear(c, 605, 588, 110, -s.t * .9, '#ed795f', 9);
          } else {
            for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) {
              const x = 166 + i * 61, y = 470 + r * 86;
              const skew = Math.cos(s.t * speed + r * .44 + i * .62) * 27;
              polygon(c, [[x, y - 47], [x + skew, y], [x, y + 47], [x - skew, y]], colors[(r + i) % 4], '#f5ead3', 3);
            }
          }
          c.fillStyle = '#171f36';
          c.fillRect(805, 355, 973, 569);
          c.translate(814, 364);
          c.scale(.49, .49);
        }
        c.restore();
        vignette(c, .19);
      },
    };
  }, { bed: { notes: [4, 6, 9, 12], type: 'triangle', gain: .038, lp: 1050 } });
}
