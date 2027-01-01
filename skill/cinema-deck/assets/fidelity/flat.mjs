// kit.flat: printed sheets, one inside the next (references/flat.md). A sheet is 1920 x 1080 units, y down. It is drawn with a
// small canvas API (F.poster) or by a shader (F.shader), waits as a card in a slot of the sheet before, and comes alive when the
// flight has landed on it. Headlines are printed on their sheet and leave with it.
// Colours reach the screen as they are in the palette: no tone curve, no vignette, only paper grain around zero.
// Serialized into the deck with toString(): no imports, nothing from module scope.
export function cinemaFlat(ctx, { THREE, gfx, view, clamp, smooth, FONTS, balanced, leaving = () => 1, arriving = () => 0 }) {
  const w = 1920, h = 1080, TAU = Math.PI * 2;
  const POSTER = {
    bauhaus: { paper: '#f4efe2', ink: '#151412', red: '#ef4129', blue: '#292ba3', yellow: '#f9c41a', mint: '#9fe3c6', pink: '#f2b3a8', sky: '#2fa0dc', orange: '#f39a3c', green: '#1f8f5f', white: '#fbf7ee', grey: '#8e8b84' },
    swiss: { paper: '#f2f0eb', ink: '#111111', red: '#e3241b', blue: '#1d4fd8', yellow: '#ffd23f', mint: '#cfe8dc', pink: '#f6d6d0', sky: '#9cc3e6', orange: '#ff7a1a', green: '#0f8a5f', white: '#ffffff', grey: '#9a9a96' },
    editorial: { paper: '#efe8da', ink: '#1d1a16', red: '#b8432f', blue: '#2e4a6b', yellow: '#e2b14a', mint: '#b9cdb7', pink: '#e7c4b4', sky: '#9bb4c7', orange: '#d0773b', green: '#4f6b45', white: '#faf6ee', grey: '#8d867b' },
    night: { paper: '#14161c', ink: '#f2eee6', red: '#ff5a3c', blue: '#5b6cff', yellow: '#ffd23f', mint: '#5fd1b0', pink: '#ff9fb3', sky: '#4fb3ff', orange: '#ff9a3c', green: '#3fbf7f', white: '#f2eee6', grey: '#5d6270' },
  };
  // Similarities of the plane as complex numbers: a holds scale and turn, b the shift. x = a * q + b.
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], sum = (p, q) => [p[0] + q[0], p[1] + q[1]], dif = (p, q) => [p[0] - q[0], p[1] - q[1]], by = (p, k) => [p[0] * k, p[1] * k],
    over = (p, q) => { const n = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / n, (p[1] * q[0] - p[0] * q[1]) / n]; }, exp = p => { const e = Math.exp(p[0]); return [e * Math.cos(p[1]), e * Math.sin(p[1])]; };
  const glide = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };

  // Two wheels that mesh. Wheels are { x, y, r, teeth, rot }: r is the pitch radius (the middle of the tooth height), rot the angle
  // of one tooth. mesh(first, teeth, direction) places and turns the second wheel so that a gap meets every tooth.
  const mesh = (one, teeth, dir = 0) => { const r = one.r * teeth / one.teeth, d = one.r + r;
    return { x: one.x + Math.cos(dir) * d, y: one.y + Math.sin(dir) * d, r, teeth, rot: dir + Math.PI + Math.PI / teeth - (one.teeth / teeth) * ((one.rot || 0) - dir) }; };
  const TOOTH = { tip: .8, root: 1.05, slack: .91, flank: .364 };   // in modules (2 r / teeth): height above and below the pitch circle; share of the half pitch; tan 20 degrees

  // What a shader sheet can call. U: one screen pixel in sheet units. T: seconds since the flight landed on this sheet (0 in the card).
  const GLSL = P => `precision highp float; precision highp int;
  const float PI=3.14159265, TAU=6.2831853; float U, T;
  ${Object.entries(P).map(([k, c]) => `const vec3 ${k.toUpperCase()}=vec3(${[1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(5))});`).join(' ')}
  float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
  float h2(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float noise(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float ease(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(x*6.-15.)+10.); }
  float ease(float a,float b,float x){ return ease((x-a)/(b-a)); }
  vec2 turn(vec2 p,float a){ float s=sin(a),k=cos(a); return vec2(k*p.x+s*p.y,k*p.y-s*p.x); }                       // p as seen by a thing that is turned by a
  float circle(vec2 p,float r){ return length(p)-r; }
  float rect(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }           // b: half size, r: corner radius
  float seg(vec2 p,vec2 a,vec2 b,float r){ vec2 u=p-a,v=b-a; return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r; }  // a rod with round ends
  float ngon(vec2 p,float n,float r){ float a=PI/n, t=mod(atan(p.x,-p.y)+a,2.*a)-a; return length(p)*cos(t)-r*cos(a); }
  float sector(vec2 p,float a0,float a1){ float k=(a1-a0)*.5; vec2 q=turn(p,(a0+a1)*.5); q.y=abs(q.y); float a=atan(q.y,q.x), e=dot(q,vec2(-sin(k),cos(k))); return a-k>PI*.5?length(q):k-a>PI*.5?-length(q):e; }   // the wedge between two angles, clockwise from the right
  float cog(vec2 p,float n,float r,float rot){ float m=2.*r/n, l=length(p), a=atan(p.y,p.x)-rot, s=TAU/n; a=abs(a-s*floor(a/s+.5)); float f=(a*l-(PI*m*.25*${TOOTH.slack}-(l-r)*${TOOTH.flank}))*.94; return min(l-r+m*${TOOTH.root},max(f,l-r-m*${TOOTH.tip})); }   // a wheel with n teeth, r: pitch radius, rot: angle of one tooth
  float meshed(float rot,float n1,float n2,float dir){ return dir+PI+PI/n2-(n1/n2)*(rot-dir); }                    // the angle of wheel 2 when wheel 1 stands at rot; its centre lies r1+r1*n2/n1 away in direction dir
  vec2 elbow(vec2 a,vec2 b,float l1,float l2){ vec2 v=b-a; float d=clamp(length(v),abs(l1-l2)+.001,l1+l2-.001), x=(d*d+l1*l1-l2*l2)/(2.*d); v=normalize(v); return a+v*x+vec2(-v.y,v.x)*sqrt(max(l1*l1-x*x,0.)); }   // the joint of an arm with two parts that reaches from a to b
  float crank(float a,float r,float l){ float s=r*sin(a); return r*cos(a)+sqrt(l*l-s*s); }                           // how far a rod of length l pushes when its wheel (radius r) stands at a
  float ink(float d){ return clamp(.5-d/U,0.,1.); }                                                                  // coverage of the inside of a distance, one pixel of edge at every zoom
  float line(float d,float wd){ float q=max(wd,U); return clamp(.5-(abs(d)-q*.5)/U,0.,1.)*min(1.,wd/U); }            // an outline of width wd; thinner than a pixel it fades instead of flickering
  float dash(float s,float len,float on){ float f=abs(fract(s/len)-.5)*len; return clamp(.5-(f-len*on*.5)/U,0.,1.); }  // s: length along the line
  void put(inout vec3 c,float a,vec3 k){ c=mix(c,k,clamp(a,0.,1.)); }
  `;

  function flat(S, { palette = 'bauhaus', paper = 1 } = {}) {
    const P = { ...(POSTER[palette] || POSTER.bauhaus), ...(typeof palette === 'object' ? Object.fromEntries(Object.entries(palette).map(([k, c]) => { if (!/^#[0-9a-f]{6}$/i.test(c)) throw new Error(`flat: palette colour ${k} is "${c}". Write it as #rrggbb`); return [k.toLowerCase(), c]; })) : {}) }, col = c => { const hit = P[c] || P[String(c).toLowerCase()]; if (hit || /^(#|rgb|hsl)/.test(c)) return hit || c; throw new Error(`flat: no colour "${c}". The palette has ${Object.keys(P).join(', ')}; or give a hex value`); };
    S.pal = { ...S.pal, ink: P.ink, muted: P.ink }; if (S.overlay && ctx.page) ctx.page.ink = P.ink;
    // text without the soft shadow that light type carries over pictures: the text shader leaves it out for "linear light" blocks and then
    // decodes the colour, so the colour is handed over encoded once more
    const plain = (text, o = {}) => { const e = v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)), k = col(o.color || P.ink); const t = ctx.text(text, { ...o, color: '#' + [1, 3, 5].map(i => e(parseInt(k.slice(i, i + 2), 16) / 255).toString(16).padStart(2, '0')).join('') }); t.mat.uniforms.uLinear.value = 1; return t; };
    const lum = c => { const k = new THREE.Color(col(c)); return .2126 * k.r + .7152 * k.g + .0722 * k.b; };
    const rgb = c => { const k = col(c); return new THREE.Vector3(...[1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16) / 255)); };
    const mk = (cw, ch) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return c; };
    const levels = [], READ = 20;   // READ: the smallest type on a card, in units of the sheet that carries it
    // a streaky dry-brush texture and a halftone dot, made once
    const brush = mk(w, h); { const g = brush.getContext('2d'); let r = 7; const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
      g.fillStyle = '#000'; for (let i = 0; i < 2600; i++) { const y = rnd() * h, x = rnd() * w, len = 40 + rnd() * 420; g.globalAlpha = .025 + rnd() * .07; g.fillRect(x, y, len, 1 + rnd() * 3); } }
    const api = (g, lv, t) => {
      const font = (name, size) => { if (!FONTS[name]) throw new Error(`There is no font "${name}". Fonts for drawing: ${Object.keys(FONTS).join(', ')}.`); const [wt, fam] = FONTS[name]; return wt + ' ' + size + 'px "' + fam + '", Arial, sans-serif'; };
      const fill = (c, a = 1) => { g.globalAlpha = a; g.fillStyle = col(c); };
      // A card shows the picture of the next sheet. Words nobody could read at that size stay away and come in with the landing.
      const up = lv?.index > 0 && levels[lv.index - 1]?.slot, soon = size => !up || size * up.w / w >= READ ? 1 : clamp(t / .35);
      const d = {
        P, t, w, h,
        // progress of a move between two moments (seconds after the landing), eased: d.k(.2, 1.4)
        k: (from, to) => glide((t - from) / (to - from)),
        field(c) { fill(c); g.fillRect(0, 0, w, h); },
        rect(x, y, rw, rh, c, { r = 0, rot = 0, alpha = 1, outline, lw = 5 } = {}) { g.save(); g.translate(x + rw / 2, y + rh / 2); g.rotate(rot); g.beginPath(); g.roundRect(-rw / 2, -rh / 2, rw, rh, r); if (c) { fill(c, alpha); g.fill(); } g.globalAlpha = alpha;
          if (outline) { g.strokeStyle = col(outline === true ? 'ink' : outline); g.lineWidth = lw; g.stroke(); } g.restore(); },
        // a painted block: dry-brush strokes inside, slightly ragged edges
        block(x, y, bw, bh, c, { rot = 0 } = {}) { g.save(); g.translate(x + bw / 2, y + bh / 2); g.rotate(rot); g.beginPath();
          for (let i = 0; i <= 24; i++) { const k = i / 24; g.lineTo(-bw / 2 + bw * k, -bh / 2 + Math.sin(k * 31 + x) * 3); }
          for (let i = 0; i <= 24; i++) { const k = i / 24; g.lineTo(bw / 2 - bw * k, bh / 2 + Math.sin(k * 27 + y) * 3); }
          g.closePath(); fill(c); g.fill(); g.clip(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.drawImage(brush, -bw / 2 - x * .3 % 200, -bh / 2, w, h); g.restore(); },
        circle(x, y, r, c, { stroke, lw = 6, alpha = 1 } = {}) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (c) { fill(c, alpha); g.fill(); } if (stroke) { g.globalAlpha = alpha; g.strokeStyle = col(stroke); g.lineWidth = lw; g.stroke(); } },
        ring(x, y, r0, r1, c, { from = 0, to = TAU } = {}) { fill(c); g.beginPath(); g.arc(x, y, r1, from, to); g.arc(x, y, r0, to, from, true); g.closePath(); g.fill(); },
        // a disc with a share filled clockwise from 12 o'clock (pie charts that read at a glance)
        pie(x, y, r, share, c, { base, start = -Math.PI / 2 } = {}) { if (base) d.circle(x, y, r, base); fill(c); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, start, start + TAU * clamp(share)); g.closePath(); g.fill(); },
        // a fan of n blades; `lit` blades take the accent (shares, counts out of n)
        fan(x, y, r, { n = 12, lit = 0, c = 'blue', litC = 'yellow', spread = 120, rot = 0, open = 1 } = {}) {
          const a0 = -Math.PI / 2 - THREE.MathUtils.degToRad(spread) / 2 * open + rot, da = THREE.MathUtils.degToRad(spread) * open / n;
          for (let i = 0; i < n; i++) { fill(i < lit ? litC : c); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0 + da * i + da * .04, a0 + da * (i + 1) - da * .04); g.closePath(); g.fill(); }
          d.circle(x, y, r * .16, 'red'); d.circle(x, y, r * .07, 'white'); },
        // a wheel with teeth; r: pitch radius (middle of the tooth height), rot: angle of one tooth. For a second wheel that meshes use F.mesh
        gear(x, y, r, c, { teeth = 16, rot = 0, hole = .35, holeC = 'paper', outline } = {}) { const m = 2 * r / teeth, at = rr => (Math.PI * m / 4 * TOOTH.slack - (rr - r) * TOOTH.flank) / rr, r0 = r - m * TOOTH.root, r1 = r + m * TOOTH.tip, a0 = at(r0), a1 = at(r1);
          g.save(); g.translate(x, y); g.rotate(rot); fill(c); g.beginPath(); for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU; for (const [q, rr] of [[-a0, r0], [-a1, r1], [a1, r1], [a0, r0]]) g.lineTo(Math.cos(a + q) * rr, Math.sin(a + q) * rr); }
          g.closePath(); g.fill(); const lw = Math.max(3, r * .02); if (outline) { g.globalAlpha = 1; g.strokeStyle = col(outline === true ? 'ink' : outline); g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } g.restore(); if (hole) d.circle(x, y, r * hole, holeC, outline ? { stroke: outline === true ? 'ink' : outline, lw } : {}); },
        wheel(one, c, options) { d.gear(one.x, one.y, one.r, c, { teeth: one.teeth, rot: one.rot, ...options }); },
        // a row of discs, each filled by a fraction (a progress, a count, a rhythm)
        dots(x, y, n, gap, r, { c = 'ink', share = .5, phase = 0, bg = 'yellow' } = {}) { for (let i = 0; i < n; i++) { const cx = x + i * gap; d.circle(cx, y, r, c); d.pie(cx, y, r * .82, clamp(share), bg, { start: phase + i * .5 }); } },
        line(x0, y0, x1, y1, c = 'ink', { lw = 6, dash = null, cap = 'round', alpha = 1 } = {}) { g.globalAlpha = alpha; g.strokeStyle = col(c); g.lineWidth = lw; g.lineCap = cap; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); },
        arc(x, y, r, a0, a1, c = 'ink', { lw = 6, dash = null } = {}) { g.globalAlpha = 1; g.strokeStyle = col(c); g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); g.setLineDash([]); },
        // woven blocks in palette colours; `cut` (0..1) flips a share of the cells to the accent
        weave(x, y, ww, wh, { cols = 18, rows = 10, colors = ['red', 'yellow', 'blue', 'pink', 'white'], seed = 1, cut = 0, accent = 'blue' } = {}) {
          const cw = ww / cols, ch = wh / rows;
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const hsh = Math.sin(i * 12.9898 + j * 78.233 + seed) * 43758.5453 % 1, k = Math.abs(hsh);
            const horiz = (i + j) % 2 === 0; fill(k < cut ? accent : colors[Math.floor(k * 997) % colors.length]);
            if (horiz) g.fillRect(x + i * cw + 1.5, y + j * ch + ch * .12, cw - 3, ch * .76); else g.fillRect(x + i * cw + cw * .12, y + j * ch + 1.5, cw * .76, ch - 3); } },
        stripes(x, y, sw, sh, { n = 12, colors = ['red', 'white'], vertical = true } = {}) { for (let i = 0; i < n; i++) { fill(colors[i % colors.length]);
          if (vertical) g.fillRect(x + sw / n * i, y, sw / n + .5, sh); else g.fillRect(x, y + sh / n * i, sw, sh / n + .5); } },
        // fanned paper cards behind a point (piles, versions, choices)
        cards(x, y, cw, ch, { n = 5, colors = ['red', 'yellow', 'white', 'sky', 'pink'], spread = .5 } = {}) {
          for (let i = n - 1; i >= 0; i--) { g.save(); g.translate(x, y); g.rotate(-spread / 2 + spread * i / Math.max(1, n - 1)); fill('ink', .18); g.fillRect(-cw / 2 + 6, -ch + 8, cw, ch); fill(colors[i % colors.length]); g.fillRect(-cw / 2, -ch, cw, ch); g.restore(); } },
        halftone(x, y, hw, hh, c = 'ink', { cell = 14, from = .1, to = .9, angle = .4 } = {}) { fill(c); for (let j = 0; j < hh / cell; j++) for (let i = 0; i < hw / cell; i++) {
          const k = from + (to - from) * (i / (hw / cell)); g.beginPath(); g.arc(x + i * cell + (j % 2) * cell / 2, y + j * cell, cell * .5 * Math.sqrt(k), 0, 7); g.fill(); } },
        // the printer's colour bar with registration marks, across the bottom of the sheet
        colorBar(y = h - 34, { hgt = 26, colors = ['ink', 'pink', 'blue', 'mint', 'orange', 'green', 'red', 'yellow', 'sky', 'grey'] } = {}) {
          const n = 48, cw = w / n; for (let i = 0; i < n; i++) { fill(colors[i % colors.length]); g.fillRect(i * cw, y, cw + .5, hgt); }
          for (const cx of [w * .14, w * .52, w * .9]) { d.circle(cx, y + hgt / 2, hgt * .6, 'white'); d.circle(cx, y + hgt / 2, hgt * .32, null, { stroke: 'ink', lw: 2 });
            d.line(cx - hgt * .55, y + hgt / 2, cx + hgt * .55, y + hgt / 2, 'ink', { lw: 2 }); d.line(cx, y, cx, y + hgt, 'ink', { lw: 2 }); } },
        text(str, x, y, { size = 72, font: f = 'display', c = 'ink', align = 'left', base = 'alphabetic', maxWidth, alpha = 1, leading = 1.1, mark = null, swipe = 1 } = {}) {
          const seen = soon(size); if (!seen) return; g.font = font(f, size); g.textAlign = align; g.textBaseline = base; const rows = String(str).split('\n');
          // a highlighter that fits its line: mark: 'yellow', swipe 0..1 runs along the first row, then the next
          if (mark) rows.forEach((line, i) => { const q = g.measureText(line), full = q.actualBoundingBoxLeft + q.actualBoundingBoxRight + size * .24, k = clamp(swipe * rows.length - i), m = g.measureText('Hx'); if (k > 0) d.block(x - q.actualBoundingBoxLeft - size * .12, y + i * size * leading - m.actualBoundingBoxAscent - size * .13, full * k, m.actualBoundingBoxAscent + size * .3, mark); });
          fill(c, alpha * seen);
          rows.forEach((line, i) => { const Y = y + i * size * leading; g.fillText(line, x, Y, maxWidth);
            if (d.words && alpha * seen > .3 && line.trim()) { const q = g.measureText(line), M = g.getTransform(), z = maxWidth ? Math.min(1, maxWidth / Math.max(1, q.width)) : 1, at = (X, Y) => [M.a * X + M.c * Y + M.e, M.b * X + M.d * Y + M.f].map(v => v / d.res);   // the review asks: does something run through it?
              const e = [[-q.actualBoundingBoxLeft * z, -q.actualBoundingBoxAscent], [q.actualBoundingBoxRight * z, -q.actualBoundingBoxAscent], [-q.actualBoundingBoxLeft * z, q.actualBoundingBoxDescent], [q.actualBoundingBoxRight * z, q.actualBoundingBoxDescent]].map(([X, W]) => at(x + X, Y + W)), xs = e.map(v => v[0]), ys = e.map(v => v[1]);
              d.words.push({ text: line, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], ink: c, size }); } }); },
        // a number whose digits roll like a mechanical counter; value can be fractional while it counts
        counter(value, x, y, { size = 190, font: f = 'displayBold', c = 'ink', digits = 0, align = 'left', suffix = '', prefix = '' } = {}) {
          const seen = soon(size); if (!seen) return; const whole = Math.max(0, value), str = (prefix || '') + Math.floor(whole).toLocaleString('en-US'), frac = whole - Math.floor(whole);
          g.font = font(f, size); const full = g.measureText(str + suffix).width, room = align === 'left' ? w - x - 40 : align === 'center' ? Math.min(x, w - x) * 2 - 80 : x - 40;
          if (full > room) { size = Math.floor(size * room / full); g.font = font(f, size); }   // shrink to stay on the sheet
          fill(c, seen); g.textBaseline = 'alphabetic'; const tw = g.measureText(str + suffix).width;
          let cx = align === 'left' ? x : x - tw * (align === 'center' ? .5 : 1);
          g.save(); g.beginPath(); g.rect(cx - 10, y - size * .95, tw + 40, size * 1.15); g.clip();
          [...str].forEach((ch, i) => { const last = i === str.length - 1 && /\d/.test(ch); g.textAlign = 'left';
            if (last && frac > .001) { const k = frac * frac * (3 - 2 * frac); g.fillText(ch, cx, y - k * size); g.fillText(String((+ch + 1) % 10), cx, y + (1 - k) * size); }
            else g.fillText(ch, cx, y); cx += g.measureText(ch).width; });
          if (suffix) g.fillText(suffix, cx, y); g.restore(); },
        // where the next sheet waits; the kit lays it there and the flight goes into it
        slot(x, y, sw, sh, options) { F.slot(lv, x, y, sw, sh, options); },
        save() { g.save(); }, restore() { g.restore(); }, rotate(a, x, y) { g.translate(x, y); g.rotate(a); g.translate(-x, -y); }, ctx: g,
      };
      return d;
    };
    // A canvas sheet is painted again only when its drawing would look different: the same calls are first made on a context
    // that adds them up. Print that stands still costs nothing.
    const ids = new WeakMap(); let idn = 0;
    const ledger = real => { let n = 0; const add = v => { if (typeof v === 'number') n = Math.imul(n ^ Math.round(v * 32), 16777619) ^ (n >>> 13); else if (typeof v === 'string') { for (let i = 0; i < v.length; i++) n = Math.imul(n ^ v.charCodeAt(i), 16777619); } else if (Array.isArray(v)) v.forEach(add);
        else if (v && typeof v === 'object') { if (v instanceof HTMLCanvasElement || v instanceof ImageBitmap) { if (!ids.has(v)) ids.set(v, ++idn); add(ids.get(v)); } else n = Math.imul(n ^ ++idn, 16777619); } else add(v ? 7 : 3); };
      const g = new Proxy(real, { get(o, k) { const v = o[k]; if (typeof v !== 'function') return v; return (...a) => { add(String(k)); a.forEach(add); if (/^(create|get|measure|is)/.test(k)) return o[k](...a); }; }, set(o, k, v) { add(String(k)); add(v); if (k === 'font') o[k] = v; return true; } });
      return { g, start() { n = 2166136261 | 0; }, sum: () => n }; };

    const MAT = (body, uniforms) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `precision highp float; in vec3 position; uniform vec4 uM, uView; uniform vec2 uHalf; out vec2 vP;
        void main(){ vP=position.xy*2.*uHalf; vec2 q=vec2(uM.x*vP.x-uM.y*vP.y,uM.x*vP.y+uM.y*vP.x)+uM.zw+vec2(960.,540.); gl_Position=vec4((q.x-uView.x)/uView.z*2.-1.,1.-(q.y-uView.y)/uView.w*2.,0.,1.); }`,
      fragmentShader: GLSL(P) + `in vec2 vP; out vec4 o; uniform vec2 uRect; uniform vec4 uShade; uniform vec3 uEdge, uDark; uniform float uU, uT, uGrain, uSeed, uAll, uBorder, uTiny; uniform sampler2D tTiny;
        ${Object.entries(uniforms).map(([k, { value: v }]) => { const one = Array.isArray(v) ? v[0] : v; return `uniform ${one === null || one?.isTexture ? 'sampler2D' : one?.isVector4 ? 'vec4' : one?.isVector3 || one?.isColor ? 'vec3' : one?.isVector2 ? 'vec2' : 'float'} ${k}${Array.isArray(v) ? '[' + v.length + ']' : ''};`; }).join(' ')}
        ${body}
        // paper: the grain lies on the sheet, keeps its size on screen while the camera flies, and is centred on zero
        float tooth(vec2 p){ float l=log2(uU*1.7), i=floor(l), s=exp2(-i); return mix(noise(p*s),noise(p*s*.5),l-i)-.5; }
        void main(){ U=uU; T=uT; vec2 q=abs(vP)-uRect; float d=max(q.x,q.y); vec3 c=uEdge;
          if(uAll>.5||d<U){ vec2 p=vP+vec2(960.,540.); vec3 k=uTiny>.999?vec3(0.):sheet(p); if(uTiny>.001) k=mix(k,texture(tTiny,vec2(p.x/1920.,1.-p.y/1080.)).rgb,uTiny); c=mix(uEdge,k,uAll>.5?1.:ink(d)); }
          c*=1.+uGrain*tooth(vP+uSeed*917.);
          if(uAll>.5){ o=vec4(c,1.); return; }
          float card=ink(d-uBorder); vec2 e=abs(vP-uShade.xy)-uRect-uBorder; float s=length(max(e,0.))+min(max(e.x,e.y),0.); s=uShade.w*(1.-smoothstep(-uShade.z,uShade.z,s))*(1.-card);
          o=vec4(c*card+uDark*s,card+s); }`,
      uniforms: { uM: { value: new THREE.Vector4() }, uView: { value: new THREE.Vector4() }, uHalf: { value: new THREE.Vector2() }, uRect: { value: new THREE.Vector2() }, uShade: { value: new THREE.Vector4() }, uEdge: { value: rgb('white') }, uDark: { value: rgb('ink') },
        uU: { value: 1 }, uT: { value: 0 }, uGrain: { value: .035 * paper }, uSeed: { value: 0 }, uAll: { value: 1 }, uBorder: { value: 0 }, uTiny: { value: 0 }, tTiny: { value: null }, ...uniforms } });
    const quad = new THREE.PlaneGeometry(1, 1), stageOf = mat => { const s = new THREE.Scene(), m = new THREE.Mesh(quad, mat); m.frustumCulled = false; s.add(m); return s; };
    const layer = () => { const scene = new THREE.Scene(), group = new THREE.Group(); group.matrixAutoUpdate = false; scene.add(group); return { scene, group, texts: [] }; };

    let ppu = 1;   // screen pixels per sheet unit when a sheet fills the screen
    const add = (sheet, slot) => { Object.assign(sheet, { index: levels.length, slot: null, own: slot || null, type: layer() }); if (slot) F.slot(sheet, slot.x, slot.y, slot.w, slot.h, slot); levels.push(sheet); return sheet; };
    const F = {
      pen: (g, t = 99) => api(g, { slot: null }, t),   // the drawing calls on any canvas (kit.drawing)
      P, palette, plain, levels, zoom: 0, cycle: false, clock: null, mesh,
      // where the next sheet waits on this one
      slot(sheet, x, y, sw, sh = sw * h / w, { tilt = 0, border = 14, shadow = .25, edge = 'white' } = {}) { const now = [x, y, sw, sh, tilt, border, shadow, edge].join(); if (sheet.key === now) return; sheet.key = now; sheet.slot = { x, y, w: sw, h: sh, tilt, border, shadow, edge }; F.lines = null; },
      // a sheet drawn with the canvas API: draw(d, t), t = seconds since the flight landed on it
      poster(draw, { slot } = {}) { const u = { tS: { value: null } }, sheet = { draw, u, mat: MAT('vec3 sheet(vec2 p){ return texture(tS,vec2(p.x/1920.,1.-p.y/1080.)).rgb; }', u) }; sheet.scene = stageOf(sheet.mat);
        const face = mips => { const c = mk(w, h), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = mips; tex.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; tex.anisotropy = 8; const g = c.getContext('2d'); return { c, g, tex, log: ledger(g), sum: null, res: 1 }; };
        sheet.still = face(true); sheet.live = null; sheet.face = face; add(sheet, slot); return sheet; },
      // a sheet computed per pixel: glsl defines vec3 sheet(vec2 p) and may use the helpers above; uniforms are declared for you
      shader(glsl, { slot, uniforms = {} } = {}) { const u = Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, v && typeof v === 'object' && 'value' in v ? v : { value: v }])), taken = Object.keys(uniforms).filter(n => /^(uRect|uShade|uEdge|uDark|uU|uT|uGrain|uSeed|uAll|uBorder|uTiny)$/.test(n)); if (taken.length) throw Error(`F.shader: ${taken.join(', ')} belongs to the sheet itself. Give your uniform another name.`);
        const sheet = { u, mat: MAT((/\bsat\s*\(/.test(glsl) && !/\w+\s+sat\s*\(|#define\s+sat\b/.test(glsl) ? '#define sat(x) clamp(x,0.,1.)\n' : '') + glsl, u) }; sheet.scene = stageOf(sheet.mat); sheet.tiny = gfx.target({ w: 480, h: 270, mips: true, type: THREE.UnsignedByteType }); add(sheet, slot); return sheet; },
      // type printed on a sheet, sharp at every size; it also shows in the card. Returns the text block (ctx.text), so its letters can move.
      // (light type gets a soft shadow over pictures; print has none, see plain())
      print(sheet, text, { x = 960, y = 540, size = 48, font = 'textMed', c = 'ink', align = 'left', valign = 'top', raster = 1.5, ...more } = {}) { const t = plain(text, { x, y, size, font, color: col(c), align, valign, raster, ...more }); const show = t.show.bind(t); t.show = (s, o = {}) => { t.hid = s <= 0 || (o.q || 0) >= 1; return show(s, o); }; t.show(1, { style: 'fade' }); sheet.type.group.add(t.mesh); const k = new THREE.Color(col(c)); sheet.type.texts.push({ t, size, ink: .2126 * k.r + .7152 * k.g + .0722 * k.b }); return t; },
    };
    // a small picture of a shader sheet: the whole sheet, or what a view { x, y, k } sees of it
    const shrink = (sheet, v = { x: w / 2, y: h / 2, k: 1 }) => { const u = sheet.mat.uniforms, R = gfx.r; u.uM.value.set(1, 0, 0, 0); u.uView.value.set(v.x - w / 2 * v.k, v.y - h / 2 * v.k, w * v.k, h * v.k); u.uHalf.value.set(24000, 24000);
      u.uAll.value = 1; u.uTiny.value = 0; u.uU.value = 4 * v.k; u.uT.value = 0; u.uGrain.value = 0; R.setRenderTarget(sheet.tiny); R.render(sheet.scene, view.cam); };
    const paint = (sheet, face, t) => { const res = clamp(Math.ceil(ppu * 4 - .05) / 4, 1, 2); if (face.res !== res) { face.res = res; face.c.width = w * res; face.c.height = h * res; face.tex.dispose(); face.sum = null; }
      face.log.start(); sheet.draw(api(face.log.g, sheet, t), t); if (face.log.sum() === face.sum) return; face.sum = face.log.sum();
      const g = face.g; g.setTransform(res, 0, 0, res, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.setLineDash([]); const d = api(g, sheet, t); if (ctx.headless) { d.res = res; d.words = face.words = []; } sheet.draw(d, t); face.tex.needsUpdate = true; F.uploads = (F.uploads || 0) + 1; };
    F.uploads = 0;

    // ----- the path. Knots are the sheets. Between two sheets the log of the scale and the turn follow a cubic curve whose slope at
    // a sheet is the mean of its two neighbours, and so does the drift of the picture across the screen: nothing jolts at a sheet.
    const n = () => levels.length, at = i => F.cycle ? ((i % n()) + n()) % n() : i, has = i => F.cycle ? !!levels[at(i)].slot : i >= 0 && i < n() - 1 && !!levels[i].slot;
    const step = i => { const s = levels[at(i)].slot, L = [Math.log(s.w / w), s.tilt], a = exp(L), b = [s.x + s.w / 2 - w / 2, s.y + s.h / 2 - h / 2]; return { L, a, b, W: over(mul(b, L), dif(a, [1, 0])) }; };   // W: the drift of the one spiral that joins the two sheets
    const leg = i => { const now = step(i), was = has(i - 1) ? step(i - 1) : now, next = has(i + 1) ? step(i + 1) : now, m0 = by(sum(was.L, now.L), .5), m1 = by(sum(now.L, next.L), .5), w0 = by(sum(was.W, now.W), .5), w1 = by(sum(now.W, next.W), .5);
      const log = f => sum(by(now.L, f * f * (3 - 2 * f)), sum(by(m0, f * (1 - f) * (1 - f)), by(m1, f * f * (f - 1))));
      const flow = (g, f) => { const N = 24; let s = [0, 0]; for (let k = 0; k <= N; k++) { const x = f * k / N, c = k === 0 || k === N ? 1 : k % 2 ? 4 : 2; s = sum(s, by(mul(exp(log(x)), g(x)), c)); } return by(s, f / N / 3); };
      const line = x => sum(by(w0, 1 - x), by(w1, x)), rest = over(dif(now.b, flow(line, 1)), flow(x => [4 * x * (1 - x), 0], 1)), drift = x => sum(line(x), by(rest, 4 * x * (1 - x)));
      return { log, shift: f => flow(drift, f) }; };
    F.lines = null;
    const eye = (base, f) => { if (!has(base)) return { a: [1, 0], b: [0, 0] }; const l = (F.lines ||= {})[at(base)] ||= leg(base); return { a: exp(l.log(f)), b: l.shift(f) }; };
    // where the camera is at zoom z: the sheet it stands on (base) and how it sees it
    const look = (z, on) => { const base = on ?? Math.floor(z + 1e-6); return { base, ...eye(base, z - base) }; };

    F.look = look;

    // ----- one call per frame: flight = F.flight(spec.beats); flight.update(state)
    // Beat i flies to sheet sheets[i] (default: one sheet per beat), its headline is printed there and appears after the landing.
    // fly: seconds of one flight. endless: { beat, speed, ramp, lead } from that beat on the flight speeds up to `speed` sheets per second and
    // never stops (the sheets repeat); a sheet comes alive `lead` of a flight before it fills the frame, because nobody stays there.
    // views: [{ x, y, k }] one per beat, for a sheet that is larger than the frame (only F.shader sheets go on beyond their edge): x, y = middle of
    // the view in sheet units, k = how many frames wide it is. The headline of a beat is printed where its view ends. camera(state, back) replaces
    // the plain move from view to view, e.g. to follow a tip; back = seconds ago.
    F.flight = (beats, { sheets, fly = 1.9, endless = null, x = 110, y = 104, size = 76, maxWidth = 1200, style = 'rise', captions = true, views = null, camera = null, move = 2.2 } = {}) => {
      const to = beats.map((b, i) => sheets?.[i] ?? (endless || F.cycle ? i : Math.min(i, n() - 1))), dur = beats.map(b => b.seconds ?? 4), len = i => Math.min(fly, dur[i] * .6), moves = i => i > 0 && to[i] !== to[i - 1], E = endless && { speed: .6, ramp: 3, lead: .45, beat: beats.length - 1, ...endless }; if (E) F.cycle = true;
      const time = (state, i) => (state.p[i] ?? 0) * dur[i] + Math.max(0, (state.since?.(i) ?? 0) - (beats[i].delay || 0) - dur[i]) * ((state.p[i] ?? 0) >= 1 ? 1 : 0);
      const run = s => s <= 0 ? 0 : E.speed * (s - E.ramp * Math.atan(s / E.ramp));   // speed grows from zero and settles at E.speed sheets per second
      const zoomAt = (state, back = 0) => { let z = to[0]; for (let i = 1; i < beats.length; i++) { const s = time(state, i) - back; if (E && i === E.beat) z += run(s); else if (moves(i)) z += (to[i] - to[i - 1]) * glide(s / len(i)); } return z; };
      const WHOLE = { x: w / 2, y: h / 2, k: 1 }, V = i => views?.[i] || WHOLE;
      const pan = camera || ((state, back) => { let v = V(0); for (let i = 1; i < beats.length; i++) { const u = glide((time(state, i) - back) / Math.min(move, dur[i] * .7)), a = v, b = V(i); if (u > 0 && a !== b) v = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k * Math.pow(b.k / a.k, u) }; } return v; });
      // dark type or light type: whichever the field under the headline carries. A beat's own `ink` overrules it. A shader sheet is read as it starts, with
      // its uniforms at their first values: a field that changes its colour later needs `ink` on the beat.
      const reads = (sheet, v) => { if (!sheet) return P.ink; let L = 0, D;
        if (sheet.draw) { const c = mk(64, 36), g = c.getContext('2d'), s = 64 / w; paint(sheet, sheet.still, 0); g.drawImage(sheet.still.c, 0, 0, 64, 36);
          const x0 = Math.max(0, Math.round((v.x + (x - w / 2) * v.k) * s)), y0 = Math.max(0, Math.round((v.y + (y - h / 2) * v.k) * s)); D = g.getImageData(Math.min(63, x0), Math.min(35, y0), Math.max(1, Math.round(700 * v.k * s)), Math.max(1, Math.round(150 * v.k * s))).data; }
        else { const R = gfx.r, old = R.getRenderTarget(), x0 = clamp(Math.round(x / 4), 0, 304), y0 = clamp(Math.round(y / 4), 0, 232); shrink(sheet, v); D = new Uint8Array(175 * 38 * 4); R.readRenderTargetPixels(sheet.tiny, x0, 270 - y0 - 38, 175, 38, D); R.setRenderTarget(old); }
        const lin = q => q <= .04045 ? q / 12.92 : ((q + .055) / 1.055) ** 2.4; for (let j = 0; j < D.length; j += 4) L += .2126 * lin(D[j] / 255) + .7152 * lin(D[j + 1] / 255) + .0722 * lin(D[j + 2] / 255); L /= D.length / 4;
        const of = hex => { const q = rgb(hex); return .2126 * lin(q.x) + .7152 * lin(q.y) + .0722 * lin(q.z); }, gap = a => (Math.max(a, L) + .05) / (Math.min(a, L) + .05), dark = gap(of(P.ink)), light = gap(of(P.white)); return dark >= 4 || dark >= light ? P.ink : P.white; };
      const S1 = []; if (captions) beats.forEach((b, i) => { const sheet = levels[at(E && i === E.beat ? to[i - 1] ?? 0 : to[i])], ink = b.ink ? { dark: P.ink, light: P.white }[b.ink] || col(b.ink) : reads(sheet, V(i)), items = [], lines = [], v = V(i), K = v.k, X0 = v.x - w / 2 * K + x * K; let top = v.y - h / 2 * K + y * K;
        const put = (text, o, st) => { if (!text) return; const wide = o.maxWidth || maxWidth, t = plain(String(text), { x: X0, y: top, color: ink, raster: Math.max(.25, 1.5 / K), ...o, size: o.size * K, maxWidth: balanced(String(text), { ...o, size: o.size * K }, wide * K) }); sheet.type.group.add(t.mesh); items.push([t, st]); const y0 = (top - v.y + h / 2 * K) / K, x0 = o.x === undefined ? x : x + 4, hh = (t.height ?? 0) / K; lines.push({ text: String(text), size: o.size, rows: Math.max(1, Math.round((t.height ?? 0) / K / (o.size * (o.leading ?? 1.15)))), print: true, box: [x0, y0 + o.size * .09, x0 + (t.width ?? 0) / K, y0 + hh - o.size * .11] }); top += t.height ?? 0; };
        if (b.figure) { put(b.figure, { font: 'display', size: 210, leading: /[gjpqy,;]/.test(b.figure) ? 1.16 : .95 }, style); top += 4 * K; put(b.unit, { font: 'display', size: Math.round(size * .62), leading: 1.1 }, style); top += 18 * K; put(b.caption, { font: 'textMed', size: Math.round(size * .5), leading: 1.2, maxWidth: Math.min(maxWidth, 1000) }, 'fade'); }
        else put(b.caption, { font: 'display', size, leading: 1.12 }, style);
        top += 22 * K; put(b.source, { font: 'text', size: 28, x: X0 + 4 * K, maxWidth: 1000 }, 'fade');
        const c = rgb(ink), l = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; S1.push({ items, lines, i, sheet, box: [x - 24, y - 24, x + Math.max(0, ...items.map(([t]) => (t.width ?? 0) / K)) + 24, (top - v.y + h / 2 * K) / K + 8], ink: .2126 * l(c.x) + .7152 * l(c.y) + .0722 * l(c.z) }); });
      const rides = i => i > 0 && !!views && V(i) !== V(i - 1);
      const flight = { to, V, landing: i => moves(i) ? len(i) * .88 : rides(i) ? Math.min(move, dur[i] * .7) * .92 : 0, time, zoomAt,
        clock: (state, i) => Math.max(0, time(state, i) - flight.landing(i)),   // seconds since beat i landed
        update(state) { F.zoom = zoomAt(state); F.before = zoomAt(state, .022); F.pan = views || camera ? [pan(state, 0), pan(state, .022)] : null; const H = globalThis.__cinemaHold; if (H) [F.zoom, F.before, F.pan] = H.on && H.flat || (H.flat = [F.zoom, F.zoom, F.pan && [F.pan[0], F.pan[0]]]);
          // the clock of a sheet starts at its landing; seen again later in an endless flight it starts anew
          F.clock = level => { if (E && level > to[E.beat - 1]) { const s = time(state, E.beat), goal = level - to[E.beat - 1] - E.lead; if (run(s) < goal) return 0; let a = 0, b = s; for (let k = 0; k < 26; k++) { const m = (a + b) / 2; if (run(m) < goal) a = m; else b = m; } return s - b; }
            const i = to.indexOf(level); return i < 0 ? 0 : flight.clock(state, i); };
          S.captionBox = null; S.captionVis = 0; globalThis.__cinemaCaption = null;
          for (const { items, lines, i, box, ink } of S1) { const say = beats[i].say ?? 0, s = i <= state.beat ? flight.clock(state, i) - .15 - say * dur[i] - (i ? 0 : arriving(state)) : 0, t = clamp(s / .95), stays = i + 1 >= beats.length || !(i < state.beat) || moves(i + 1) || rides(i + 1) || (E && i + 1 === E.beat);
            const gone = stays ? (i < state.beat && rides(i + 1) ? smooth(clamp((time(state, i + 1) - .5) / .8)) : 0) : clamp(time(state, i + 1) / .3); items.forEach(([text, st], k) => { const v = clamp(t * 1.4 - k * .14); text.alpha = (1 - gone) * leaving(state); text.show(text.alpha < .001 ? 0 : smooth(v), { style: st }); });
            if (i === state.beat && items.length && t > .5 && !(E && i === E.beat && time(state, i) > 1.2)) { S.captionBox = box; S.captionVis = t; globalThis.__cinemaCaption = { box, ink, lines: lines.map(l => ({ ...l, ink })) }; } } } };
      return flight; };

    // ----- drawing: the sheet the camera stands on, then every sheet inside it, each with its type
    const V4 = new THREE.Vector4(), shutter = gfx.target({ type: THREE.UnsignedByteType }), blur = gfx.pass(`uniform sampler2D tA; uniform vec4 uTo, uView;
      float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      // the shutter: where this point of the print was a moment ago, sampled along the way, light added up as light
      void main(){ vec2 q=vec2(uView.x+vUv.x*uView.z,uView.y+(1.-vUv.y)*uView.w)-vec2(960.,540.); vec2 v=vec2(uTo.x*q.x-uTo.y*q.y,uTo.x*q.y+uTo.y*q.x)+uTo.zw-q; vec3 s=vec3(0.); float j=ign(gl_FragCoord.xy);
        for(int i=0;i<18;i++){ vec2 k=q+v*((float(i)+j)/18.-.5)+vec2(960.,540.)-uView.xy; vec3 c=texture(tA,vec2(k.x/uView.z,1.-k.y/uView.w)).rgb; s+=c*c; } o=vec4(sqrt(s/18.),1.); }`, { tA: null, uTo: new THREE.Vector4(), uView: V4 });
    let last = null;
    F.render = (target, state) => {
      if (!levels.length) return; const t = typeof state === 'number' ? state : state.t, R = gfx.r, pw = target ? target.width : gfx.W, ph = target ? target.height : gfx.H; ppu = ph / view.h; V4.set(view.x0, view.y0, view.w, view.h);
      for (const sheet of levels) if (sheet.draw && (sheet.still.sum === null || sheet.still.res < Math.min(2, ppu) - .26)) paint(sheet, sheet.still, 0);   // the card: the picture before anything has moved
      const z = F.cycle ? Math.max(0, F.zoom) : clamp(F.zoom, 0, n() - 1), now = look(z), clock = i => F.clock ? F.clock(i) : t;
      if (F.before === undefined || !F.clock) F.before = last === null || typeof state === 'number' || !(state.dt > 0) ? z : z - clamp((z - last) * Math.min(1, .022 / state.dt), -.03, .03); last = z;
      const through = (e, v) => v ? { ...e, a: by(e.a, v.k), b: sum(mul(e.a, [v.x - w / 2, v.y - h / 2]), e.b) } : e;   // the view inside a sheet that is larger than the frame
      const was = through(look(Math.max(0, F.before), now.base), F.pan?.[1]), here = through(now, F.pan?.[0]), to = { a: over(here.a, was.a), b: over(dif(here.b, was.b), was.a) }; let far = 0; for (const x of [-1, 1]) for (const y of [-1, 1]) { const q = [x * view.w / 2, y * view.h / 2], e = dif(sum(mul(to.a, q), to.b), q); far = Math.max(far, Math.hypot(...e) * ppu); }
      const moving = far > .6, out = moving ? shutter : target;
      // every sheet from here inwards: s, m = its scale and place on the screen
      const extra = Math.max(view.w - w, view.h - h, 0) / 2; let A = [1, 0], B = [0, 0]; const seen = [];
      for (let i = now.base; i < now.base + 9; i++) { const sheet = levels[at(i)]; if (!sheet) break; const m = over(A, here.a), b = over(dif(B, here.b), here.a), k = Math.hypot(...m); if (k * w * ppu < 3) break;
        seen.push({ i, sheet, m, b, k, up: seen.at(-1) }); if (!has(i)) break; const s = step(i); B = sum(mul(A, s.b), B); A = mul(A, s.a); }
      for (const e of seen) { const { i, sheet, m, b, k, up } = e, c = Math.max(0, clock(i)), u = sheet.mat.uniforms, px = 1 / (k * ppu);
        if (sheet.draw) { let face = sheet.still; if (c > 0) { sheet.live ||= sheet.face(false); paint(sheet, sheet.live, c); face = sheet.live; } sheet.u.tS.value = face.tex; }
        else { sheet.tick?.(c); const small = up ? smooth((px - 5) / 6) : 0; u.uTiny.value = 0;
          if (small > 0) { const sum = Object.values(sheet.u).map(v => typeof v.value === 'number' ? v.value : '').join(); if (sheet.sum !== sum) { sheet.sum = sum; shrink(sheet); } u.tTiny.value = sheet.tiny.texture; u.uTiny.value = small; } }
        const slot = up && up.sheet.slot, inner = slot ? w / slot.w : 1, open = slot && i === now.base + 1 ? (extra + 30) * glide((z - now.base - .55) / .42) : 0, edge = slot ? slot.border * inner : 0, hx = w / 2 + open, hy = h / 2 + open;
        u.uM.value.set(m[0], m[1], b[0], b[1]); u.uView.value.copy(V4); u.uU.value = px; u.uT.value = c; u.uGrain.value = .035 * paper; u.uSeed.value = at(i); u.uAll.value = up ? 0 : 1; u.uBorder.value = edge; u.uRect.value.set(hx, hy); u.uHalf.value.set(...(up ? [hx + edge + 40 * inner, hy + edge + 40 * inner] : [24000, 24000]));
        if (slot) { const q = mul([12, 16], [Math.cos(slot.tilt), -Math.sin(slot.tilt)]); u.uShade.value.set(q[0] * inner, q[1] * inner, 9 * inner, slot.shadow); u.uEdge.value = slot.ink ||= rgb(slot.edge); }
        R.setRenderTarget(out); R.render(sheet.scene, view.cam);
        const { group, scene, texts } = sheet.type, spot = (x, y) => [x0 + m[0] * x - m[1] * y, y0 + m[1] * x + m[0] * y], x0 = 960 + b[0] - (m[0] * 960 - m[1] * 540), y0 = 540 + b[1] - (m[0] * 540 + m[1] * 960);
        if (ctx.headless && !up && !moving && sheet.draw) for (const o of ((c > 0 && sheet.live) || sheet.still).words || []) { const e = [spot(o.box[0], o.box[1]), spot(o.box[2], o.box[1]), spot(o.box[0], o.box[3]), spot(o.box[2], o.box[3])], xs = e.map(v => v[0]), ys = e.map(v => v[1]);
          (globalThis.__cinemaLabels ||= {})[o.text] = { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], ink: lum(o.ink), size: Math.round(o.size * k), print: true }; }
        if (!group.children.length) continue; texts.forEach(({ t: text, size }) => { text.mesh.visible = !text.hid && text.alpha > .001 && size * (text.scale || 1) * k * ppu > 5 && !(up && c <= 0 && size * (text.scale || 1) * k < READ); });
        group.matrix.set(m[0], -m[1], 0, x0, m[1], m[0], 0, y0, 0, 0, 1, 0, 0, 0, 0, 1); group.matrixWorldNeedsUpdate = true;
        // the review reads where printed words stand on the sheet that fills the screen
        if (ctx.headless && !up && !moving) for (const { t: text, size, ink } of texts) { const o = text.box; if (!o || !text.mesh.visible) continue; const s = text.scale || 1, X = text.x + o.x * s, Y = text.y + o.y * s, a = spot(X, Y + o.h * s * .1), z2 = spot(X + o.w * s, Y + o.h * s * .88);   // without the leading above and below
          (globalThis.__cinemaLabels ||= {})[text.text] = { box: [Math.min(a[0], z2[0]), Math.min(a[1], z2[1]), Math.max(a[0], z2[0]), Math.max(a[1], z2[1])], ink, size: Math.round(size * s * k), print: true }; }
        // headlines belong to the visit, not to the card: only the sheet that has landed shows them
        const card = c <= 0 && i > now.base; group.children.forEach(o => { if (!texts.some(e => e.t.mesh === o)) o.userData.hush = card; }); const hushed = group.children.filter(o => o.userData.hush && o.visible); hushed.forEach(o => { o.visible = false; }); R.render(scene, view.cam); hushed.forEach(o => { o.visible = true; }); }
      if (moving) { blur.u.tA.value = out.texture; blur.u.uTo.value.set(to.a[0], to.a[1], to.b[0], to.b[1]); blur.render(target); }
    };
    S.flat = F; return F;
  }
  return { flat, POSTER };
}
