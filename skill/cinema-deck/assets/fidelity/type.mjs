// kit.type: words as the picture. Every letter can move, stretch and change on its own (references/flat.md).
// Serialized into the deck with toString(): no imports, nothing from module scope.
//
//   const T = kit.type(S, 'TIDES', { size: 240, font: 'anton', color: 'ink', x: 960, y: 640, on: sheet });
//   size (240), font ('anton'; displayBold for wide), color (hex or a name of the flat palette; default ink), x, y (centre of the
//   ink box, frame units; 960, 640), tracking (0, in em), on (a kit.flat sheet: the word lies on it and flies with it), raster.
//
// Every recipe is called once per frame and places all letters from its arguments alone (no memory), so beats can be opened and
// stepped backward. progress 0 shows nothing, progress 1 is the still end state. T.box = { x, y, w, h } of what was last drawn
// (use it for kit.hero). T.hide() blanks everything.
export function cinemaType(ctx, { clamp, smooth }) {
  const TAU = Math.PI * 2;
  const FACE = { display: '300 Unb', displayBold: '800 Unb', text: '400 Geist', textMed: '500 Geist', textBold: '650 Geist', mono: '400 GeistMono', monoMed: '500 GeistMono',
    anton: '400 Anton', serif: '400 Newsreader', serifIt: 'italic 400 Newsreader', jb: '700 JBMono', pixel: '400 Pixel' };
  const out = x => 1 - (1 - clamp(x)) ** 3;
  // staggered progress of part i of n: overlap 0 = one after the other, 1 = all together
  const part = (i, n, progress, overlap = .6) => { const len = 1 / (1 + Math.max(0, n - 1) * (1 - overlap)); return smooth(clamp((progress - i * len * (1 - overlap)) / len)); };
  let pen;
  const measure = (font, str, size) => { pen ||= document.createElement('canvas').getContext('2d'); const [a, b, c] = (FACE[font] || FACE.displayBold).split(' ');
    pen.font = (c ? a + ' ' + b : a) + ' 200px "' + (c || b) + '", Arial, sans-serif'; const m = pen.measureText(str), k = size / 200;
    return { w: m.width * k, l: m.actualBoundingBoxLeft * k, r: m.actualBoundingBoxRight * k, up: m.actualBoundingBoxAscent * k, down: m.actualBoundingBoxDescent * k }; };
  // the deck gives light type a soft shadow so it reads over pictures; on flat print that looks cheap. Its shader skips the shadow for
  // "linear light" blocks and then decodes the colour, so the colour is handed over encoded once.
  const enc = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
  const rgb = hex => { let h = String(hex).replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };

  function type(S, text, { size = 240, font = 'anton', color: c, x = 960, y = 640, tracking = 0, on = null, raster } = {}) {
    const tone = name => S.flat?.P?.[name] || name, ink = tone(c || S.flat?.P?.ink || S.pal.ink), base = raster || (on ? 1.5 : 1), placed = arguments[2] || {};

    // a text block at the origin with the ink box of every letter in its own coordinates
    const make = (str, sz, face, tint, track = 0, res = base) => {
      const block = ctx.text(str, { x: 0, y: 0, size: sz, font: face, color: tint, tracking: track, raster: res });
      block.mat.uniforms.uLinear.value = 1;
      if (on) { on.type.group.add(block.mesh); on.type.texts.push({ t: block, size: sz, always: true }); } else S.overlay.add(block);
      block.animate((g, m) => { m.alpha = 0; }); block.hid = true;
      const at = block.glyphs.map(g => { const m = measure(face, g.ch, sz), r = g.rect;
        return { g, box: [g.top, g.bot], l: g.x - m.l, r: g.x + m.r, top: g.y - m.up, bot: g.y + m.down, cx: r[0] + r[2] / 2, cy: r[1] + r[3] / 2 }; });
      return { block, at, size: sz };
    };
    const main = make(text, size, font, ink, tracking), extra = new Map(), letters = main.at, n = letters.length;
    const word = letters.reduce((b, a) => ({ l: Math.min(b.l, a.l), r: Math.max(b.r, a.r), top: Math.min(b.top, a.top), bot: Math.max(b.bot, a.bot) }), { l: 1e9, r: -1e9, top: 1e9, bot: -1e9 });
    let seen = [x, y, x, y];
    const reset = () => { seen = [1e9, 1e9, -1e9, -1e9]; };
    const grow = (x0, y0, x1, y1) => { seen = [Math.min(seen[0], x0), Math.min(seen[1], y0), Math.max(seen[2], x1), Math.max(seen[3], y1)]; };

    // Set one letter: its point (ax, ay) lands on (tx, ty); stretch and turn are around the cell centre of the letter.
    const put = (m, a, ax, ay, tx, ty, sx = 1, sy = 1, rot = 0) => {
      const qx = (ax - a.cx) * sx, qy = (ay - a.cy) * sy, co = Math.cos(rot), si = Math.sin(rot);
      m.dx = tx - a.cx - (qx * co - qy * si); m.dy = ty - a.cy - (qx * si + qy * co); m.sx = sx; m.sy = sy; m.rot = rot;
    };
    // the renderer keeps this function and runs it again by itself when the picture changes its size: count round and round, never past the last letter
    const draw = (set, fn) => { let c = 0; set.block.hid = true; set.block.animate((g, m) => { const i = c++ % set.at.length, a = set.at[i]; fn(m, a, i); if (m.alpha > .02) set.block.hid = false; m.r = enc(m.r); m.g = enc(m.g); m.b = enc(m.b); }); };
    // show only what is above (or below) a line: letters come out of the line instead of being squashed or fading in
    const behind = (m, a, foot) => { a.g.top = -1e5; a.g.bot = foot; m.clip = 1; };
    const tint = (m, c) => { if (c) [m.r, m.g, m.b] = rgb(tone(c)); };
    const blank = set => { set.block.hid = true; set.block.animate((g, m) => { m.alpha = 0; }); };   // hid: the check for words that touch passes over it
    // letters that are stretched need more pixels, or their edges go soft
    const sharpen = (set, s) => { const want = Math.min(Math.max(base, 900 / set.size), Math.ceil(s * base * 2) / 2); if (want > set.block.o.raster) set.block.o.raster = want; };
    const others = () => extra.forEach(v => v.sets.forEach(blank));

    const T = {
      block: main.block, letters: n,
      get box() { return seen[2] < seen[0] ? { x, y, w: 0, h: 0 } : { x: seen[0], y: seen[1], w: seen[2] - seen[0], h: seen[3] - seen[1] }; },
      hide() { reset(); blank(main); others(); },
      // staggered progress for letter i: T.k(i, progress, overlap)
      k: (i, progress, overlap) => part(i, n, progress, overlap),

      // Plain letter access. fn(letter, i, n) -> { dx, dy, rot, scale, sx, sy, alpha, color, blur, skew, clip } against the word at rest
      // (centred on x, y). letter = { ch, x, y, w, h }: centre and size of its ink at rest.
      each(fn) {
        others(); reset(); const ox = x - (word.l + word.r) / 2, oy = y - (word.top + word.bot) / 2;
        draw(main, (m, a, i) => { const cx = (a.l + a.r) / 2, cy = (a.top + a.bot) / 2, w = a.r - a.l, h = a.bot - a.top;
          const q = fn({ ch: a.g.ch, x: cx + ox, y: cy + oy, w, h }, i, n) || {}, sx = (q.scale ?? 1) * (q.sx ?? 1), sy = (q.scale ?? 1) * (q.sy ?? 1), tx = cx + ox + (q.dx || 0), ty = cy + oy + (q.dy || 0);
          put(m, a, cx, cy, tx, ty, sx, sy, q.rot || 0); m.alpha = q.alpha ?? 1; m.blur = q.blur || 0; m.skew = q.skew || 0; m.clip = q.clip || 0; [a.g.top, a.g.bot] = a.box; tint(m, q.color);
          if (m.alpha > .02) grow(tx - w * sx / 2, ty - h * sy / 2, tx + w * sx / 2, ty + h * sy / 2); });
      },

      // The word fills a rectangle from edge to edge at all times. The letters trade width: each gets a factor times its own ink
      // width, divided by the sum, times the full width. progress brings the letters up out of the foot line, one after the other.
      // lead: which letter is wide now: an index (fractions move it on smoothly), or factors: [f per letter] to show data.
      // boost: how much wider the lead is (2.6). spread: how many neighbours follow it (.6). drift: slow breathing with time (0).
      // each: every letter fills the height by itself (else they keep a common baseline). gap: between ink boxes (units).
      fill({ progress = 1, time = 0, width = 1600, height, x: fx = x, y: fy = y, lead = null, boost = 2.6, spread = .6, factors, gap = size * .045, drift = 0, each = false, overlap = .6 } = {}) {
        others(); reset(); const H = height ?? word.bot - word.top, spaces = letters.filter((a, i) => i && a.g.word !== letters[i - 1].g.word).length, hollow = size * .22;
        const nat = letters.map(a => a.r - a.l), mean = nat.reduce((s, w) => s + w, 0) / n;
        // a narrow letter takes less of the boost: a stretched I is only a black box
        const f = letters.map((a, i) => (factors?.[i] ?? (lead == null ? 1 : 1 + (boost - 1) * Math.exp(-(((i - lead) / spread) ** 2)) * Math.min(1, (nat[i] / mean) ** 2))) * (1 + drift * Math.sin(time * .9 - i * 1.3)));
        const sum = nat.reduce((s, w, i) => s + w * f[i], 0), room = width - gap * (n - 1) - hollow * spaces;
        let cur = fx - width / 2, most = 1;
        draw(main, (m, a, i) => {
          if (i && a.g.word !== letters[i - 1].g.word) cur += hollow;
          const w = room * nat[i] * f[i] / sum, sx = w / nat[i], top = each ? a.top : word.top, bot = each ? a.bot : word.bot, sy = H / (bot - top), up = part(i, n, progress, overlap);
          put(m, a, a.l, bot, cur, fy + H / 2 + H * (1 - out(up)), sx, sy); m.alpha = up > .004 ? 1 : 0; behind(m, a, fy + H / 2 + (a.bot - bot) * sy + 2);
          if (up > .004) grow(cur, fy + H / 2 - H * out(up), cur + w, fy + H / 2);
          cur += w + gap; most = Math.max(most, sx, sy);
        });
        sharpen(main, most);
      },

      // The text repeated on concentric circles that turn, neighbours against each other, every letter upright on its circle.
      // A circle holds a whole number of repeats (its type size gives way a little), so it closes without a gap or a cut word.
      // A short unit (up to about 15 letters) spaces most evenly. words: another unit per circle, cycling.
      // x, y: centre (default 1250, 640, clear of the caption). rings: a count or a list of radii. radius: the outer one. size: letter size. pitch: ring distance in sizes. sep: between
      // repeats. speed: units per second along the circle (0 = still). colors: one per ring, cycling.
      rings({ progress = 1, time = 0, x: rx = 1250, y: ry = 640, rings = 5, radius = 400, size: sz = 64, pitch = 1.2, sep = ' · ', speed = 26, colors, words } = {}) {
        const radii = Array.isArray(rings) ? rings : Array.from({ length: rings }, (_, j) => radius - j * sz * pitch).filter(r => r > sz), key = 'r' + radii + sz + sep + words;
        blank(main); extra.forEach((v, k) => k !== key && v.sets.forEach(blank)); reset();
        if (!extra.has(key)) extra.set(key, { sets: radii.map((r, j) => {
          const unit = String(words?.[j % words.length] ?? text) + sep, uw = measure(font, unit, sz).w + tracking * sz * unit.length;
          const fit = TAU * r / uw, lo = Math.max(1, Math.floor(fit)), k = lo / fit > fit / (lo + 1) ? lo : lo + 1, s = sz * clamp(fit / k, .9, 1.12);
          const set = make(unit.repeat(k), s, font, tone(colors?.[j % colors.length] || ink), tracking, Math.max(base, 1.6)); set.cap = measure(font, 'H', s).up; set.len = set.block.width; return set; }) });
        extra.get(key).sets.forEach((set, j) => {
          const r = radii[j], dir = j % 2 ? -1 : 1, p = part(radii.length - 1 - j, radii.length, progress, .7), turn = dir * (time * speed / r - (1 - out(p)) * .7), count = set.at.length;
          draw(set, (m, a, i) => { const mid = a.g.x + a.g.w / 2, th = mid / set.len * TAU - Math.PI / 2 + turn, show = clamp((p * 1.08 - i / count) / .08);
            put(m, a, mid, a.g.y - set.cap / 2, rx + Math.cos(th) * r, ry + Math.sin(th) * r, 1, 1, th + Math.PI / 2); m.alpha = show; });
          if (p > 0) grow(rx - r - set.cap / 2, ry - r - set.cap / 2, rx + r + set.cap / 2, ry + r + set.cap / 2);
        });
      },

      // Stepped motion: the pose changes only fps times a second, and positions land on the pixel grid of the type size (the
      // pixel font has 8 cells per em). frames: length of the entry in steps. pose(letter, i, n, frame) -> { dx, dy, sx, sy, rot,
      // alpha, color, foot } replaces the default (letters come up out of the baseline one after another and hop once).
      // foot: true cuts the letter off at the word's baseline. wave: after the entry a hop of
      // this many cells runs through the word now and then.
      stepped({ time = 0, fps = 12, frames = 18, pose, x: px = x, y: py = y, wave = 0 } = {}) {
        others(); reset(); const f = Math.floor(time * fps + 1e-6), cell = size / 8, snap = v => Math.round(v / cell) * cell;
        const ox = snap(px - (word.l + word.r) / 2), capMid = (word.top + word.bot) / 2;
        const oy = snap(py - capMid + letters[0].g.y) - letters[0].g.y;
        const rise = i => { const len = Math.max(2, Math.round(frames / 2)), t = f - i * Math.max(1, Math.round((frames - len) / Math.max(1, n - 1)));
          if (time <= 0 || t <= 0) return { alpha: 0 };
          let dy = t < len ? (1 - t / len) ** 2 * size : t === len + 1 ? -2 * cell : t === len + 2 ? -cell : 0;
          if (wave && f > frames + fps) { const h = (f - frames - fps) % (fps * 3) - i * 2; if (h >= 0 && h < 4) dy -= [1, 2, 2, 1][h] / 2 * wave * cell; }
          return { dy, foot: t <= len }; };
        sharpen(main, 2);
        draw(main, (m, a, i) => {
          const q = (pose ? pose({ ch: a.g.ch, x: (a.l + a.r) / 2 + ox, y: (a.top + a.bot) / 2 + oy, w: a.r - a.l, h: a.bot - a.top }, i, n, f) : rise(i)) || {};
          const sx = q.sx ?? 1, sy = q.sy ?? 1, tx = a.l + ox + snap(q.dx || 0), ty = a.g.y + oy + snap(q.dy || 0);
          put(m, a, a.l, a.g.y, tx, ty, sx, sy, q.rot || 0); m.alpha = q.alpha ?? 1; tint(m, q.color); if (q.foot) behind(m, a, oy + a.g.y);
          if (m.alpha > .02) grow(tx, ty - (a.g.y - a.top) * sy, tx + (a.r - a.l) * sx, ty + (a.bot - a.g.y) * sy);
        });
      },

      // A wall of small lines behind the big word, a clear hole around it, and a wave through the size and strength of the small
      // words that runs outward from the word. Only whole words; each row is set flush to both sides of its stretch.
      // words: list of short words (default: the text). area: [x, y, w, h] (below the caption). size/font/color: of the small words.
      // hole: clear space around the big word in units. wave: depth 0..1. length: of the wave in units. speed: radians per second.
      wall({ progress = 1, time = 0, words, area = [90, 360, 1740, 660], size: sz = 34, font: face = 'textBold', color: wc, hole = 40, wave = .3, length = 520, speed = 1.6, x: hx, y: hy } = {}) {
        const [ax, ay, aw, ah] = area, cx = hx ?? placed.x ?? ax + aw / 2, cy = hy ?? placed.y ?? ay + ah / 2, list = [].concat(words || text).map(String);
        const key = 'w' + [area, sz, face, wc, hole, cx, cy, list];
        blank(main); extra.forEach((v, k) => k !== key && v.sets.forEach(blank)); reset();
        const hw = (word.r - word.l) / 2 + hole, hh = (word.bot - word.top) / 2 + hole;
        if (!extra.has(key)) {
          const rows = Math.max(1, Math.floor((ah + sz * .5) / (sz * 1.32))), step = rows > 1 ? (ah - sz * .72) / (rows - 1) : 0, min = sz * .5, wide = list.map(w => measure(face, w, sz).w);
          let next = 0; const sets = [];
          for (let j = 0; j < rows; j++) {
            const mid = ay + sz * .36 + j * step, holed = Math.abs(mid - cy) < hh + sz * .36;
            const spans = holed ? [[ax, cx - hw], [cx + hw, ax + aw]] : [[ax, ax + aw]], picks = [];
            next += 1 + (j % 3 === 2);   // neighbouring rows start on different words
            for (const [x0, x1] of spans) { const got = []; let used = 0;
              while (got.length < 200) { const k = next % list.length; if (used + wide[k] + (got.length ? min : 0) > x1 - x0) break; used += wide[k] + (got.length ? min : 0); got.push(k); next++; }
              if (!got.length) continue;
              const bare = got.reduce((s, k) => s + wide[k], 0), space = got.length > 1 ? (x1 - x0 - bare) / (got.length - 1) : 0; let cur = got.length > 1 ? x0 : x1 < cx ? x1 - bare : x0;
              for (const k of got) { picks.push({ k, x: cur, w: wide[k] }); cur += wide[k] + space; } }
            if (!picks.length) continue;
            const set = make(picks.map(p => list[p.k]).join(' '), sz, face, tone(wc || ink)); set.mid = mid; set.cap = measure(face, 'H', sz).up;
            const of = []; picks.forEach((p, q) => { let first = null; for (const ch of list[p.k]) if (ch !== ' ') { const a = set.at[of.length]; first ??= a.g.x; of.push({ x: p.x + p.w / 2, off: a.g.x - first - p.w / 2 }); } });
            set.of = of; sets.push(set);
          }
          extra.set(key, { sets });
        }
        const far = Math.hypot(aw, ah) / 2;
        extra.get(key).sets.forEach(set => draw(set, (m, a, i) => {
          const o = set.of[i], d = Math.hypot(o.x - cx, (set.mid - cy) * 1.6), swell = .5 + .5 * Math.sin(d / length * TAU - time * speed), up = smooth(clamp((progress * 1.6 - d / far * .9) / .5));
          const k = (1 - wave * (1 - swell)) * (.75 + .25 * up);
          put(m, a, a.g.x + a.g.w / 2, a.g.y - set.cap / 2, o.x + (o.off + a.g.w / 2) * k, set.mid, k, k); m.alpha = up * (1 - Math.min(.8, wave * 1.5) * (1 - swell));
        }));
        const oy = cy - (word.top + word.bot) / 2, ox = cx - (word.l + word.r) / 2;
        draw(main, (m, a, i) => { const up = part(i, n, (progress - .2) / .7, .65); put(m, a, a.l, word.bot, a.l + ox, word.bot + oy + (word.bot - word.top) * (1 - out(up))); m.alpha = up > .004 ? 1 : 0; behind(m, a, word.bot + oy + 4); });
        if (progress > .2) grow(cx - hw + hole, cy - hh + hole, cx + hw - hole, cy + hh - hole);
      },
    };
    return T;
  }
  return { type };
}
