// Image metrics for frame review: sharpness, value range, true blacks, highlights, haze, saturation, colour temperature.
// node metrics.mjs image.png [more images ...]        prints one JSON line per image
// import { measure, judge } from './metrics.mjs'      used by review.mjs
//
// All values are computed on a 320 px wide copy in display-referred sRGB, luminance per Rec. 709.
// The top 3 % and bottom 4 % of the frame are ignored so browser chrome in reference captures does not count.
import { realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from './browser.mjs';


// Rules calibrated on the 47 cropped reference frames in reference/targets (table in docs/look-targets.md).
// Every rule passes on at least 45 of them; the plain template slides of the bookends are exempt by design.
// Daylight reference frames have almost no pixel below 0.08: "real darks" means a dark anchor (p5) next to
// bright highlights (p95), not crushed black.
export const RULES = [
  { key: 'flat', test: m => m.contrast < 0.5 && m.mean > 0.12,
    why: 'flat value range: p98 - p2 below 0.50 (reference median 0.75); put a dark anchor next to the lit hero' },
  { key: 'veil', test: m => m.haze > 0.6 && m.contrast < 0.5,
    why: 'veil: most pixels are low-saturation mid tones and the range is flat; cut fog density, bloom or exposure, keep haze for distance' },
  { key: 'no-darks', test: m => m.p5 > 0.45 && m.mean < 0.9,
    why: 'no dark anchor: the darkest 5 % are above 0.45 (reference median 0.24); shadow side, contact shadows or a dark foreground' },
  { key: 'no-highlight', test: m => m.p95 < 0.5 && m.mean > 0.12,
    why: 'no highlight: the brightest 5 % stay under 0.50 although the frame is not a night scene; give the key light a hot spot or rim' },
  { key: 'blown', test: m => m.clip > 0.15 && m.mean < 0.9,
    why: 'blown out: over 15 % of pixels above 0.97; lower exposure or bloom, keep pure white for the sun and the hero rim' },
  { key: 'bare-ground', test: m => m.ground && m.ground.far > .08 && m.ground.eye < 4 && m.ground.bare > .5,
    why: 'bare ground: outdoors, and more than half of the lower part of the frame is a painted surface with nothing standing on it. A lawn that is only a colour looks like a carpet. Put real blades where the camera looks (kit.outside plants them, kit.grass(S, land, …) works on a terrain and in a computed world), or stones, leaves, a kerb, tracks; or go lower and let something stand in front. If the ground is empty on purpose (ice, a salt lake), give the beat "look": "bare"' },
  { key: 'exposure', test: m => m.mean < 0.03 || (m.mean > 0.85 && m.saturation > 0.02),
    why: 'exposure: mean luminance outside 0.03-0.85' },
  { key: 'soft', test: m => m.crisp !== undefined && m.crisp < .7,
    why: 'soft: no part of the picture is sharp (fine to coarse detail below 0.70; 46 of 47 reference frames are above); put the focus on the hero, lower the aperture, give the surface near the camera finer detail or a bigger texture; in a world of kit.world raise `quality` (.5 to .8)' },
  { key: 'small-step', test: m => m.moved !== undefined && m.moved < .1 && !(m.hero?.flat && m.changed > .05) && !(m.changed !== undefined && m.changed < (m.hero?.flat ? .02 : .07)),
    why: 'small step: seen from the back row this is still the picture of the beat before (composition changes by less than 0.10; in the reference the middle value is 0.24 and nine beats of ten are above 0.10). Trembling grass or a slow push does not count. Go somewhere: from wide to close, from above to the ground, to the other side, to a new sheet; or let the thing itself turn the picture over' },
  { key: 'same', test: m => m.changed !== undefined && m.changed < (m.hero?.flat ? .02 : .07),
    why: 'same picture as at the end of the beat before, only the words are new (reference beats change 0.18 of the full range on average, this one hardly anything): let one thing move, switch, fall or fill that shows this claim, or join the two beats' },
];

const PAGE_SCRIPT = async (sources) => {
  const out = [], small = [], tiny = [];   // small: blurred thumbnails, to see what changed since the beat before
  for (const item of sources) {
    const { src, box } = item;
    const img = new Image();
    img.src = src;
    await img.decode();
    const w = 320, h = Math.max(1, Math.round(img.height * w / img.width));
    const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    const y0 = Math.floor(h * .03), y1 = Math.ceil(h * .96);
    const hist = new Float64Array(256);
    let n = 0, black = 0, clip = 0, haze = 0, sat = 0, warm = 0, sum = 0;
    const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2];
      // perceptual luminance: luma from linear light, back to display encoding
      const L = .2126 * lin(r) + .7152 * lin(gg) + .0722 * lin(b);
      const l = L <= .0031308 ? 12.92 * L : 1.055 * L ** (1 / 2.4) - .055;
      const mx = Math.max(r, gg, b) / 255, mn = Math.min(r, gg, b) / 255;
      const s = mx > 0 ? (mx - mn) / mx : 0;
      hist[Math.min(255, Math.round(l * 255))]++;
      n++; sum += l; sat += s;
      if (l < .08) black++;
      if (l > .97) clip++;
      if (l > .35 && l < .85 && s < .18) haze++;
      warm += (r - b) / 255;
    }
    const pct = q => { let acc = 0; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= q * n) return i / 255; } return 1; };
    // sharpness on an 800 px copy: detail of one to two pixels against detail of about ten, per 50 px tile. A blurred texture has only the second.
    // crisp is the 95th percentile over all tiles with structure outside the caption: somewhere the frame has to be sharp.
    const W = 800, H = Math.max(1, Math.round(img.height * W / img.width)), T = 50, grey = blur => { const k = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; if (blur) k.filter = 'blur(' + blur + 'px)'; k.drawImage(img, 0, 0, W, H);
      const q = k.getImageData(0, 0, W, H).data, v = new Float32Array(W * H); for (let i = 0; i < v.length; i++) v[i] = (.299 * q[i * 4] + .587 * q[i * 4 + 1] + .114 * q[i * 4 + 2]) / 255; return v; };
    const s0 = grey(0), s1 = grey(1), s2 = grey(2), s5 = grey(5), ratio = [];
    for (let y = 24; y + T < H - 16; y += T) for (let x = 16; x + T < W - 16; x += T) { if (y > H * .9 && x > W * .9) continue; if (box && x + T > box[0] * W && x < box[2] * W && y + T > box[1] * H && y < box[3] * H) continue;
      let a = 0, b = 0; for (let v = y; v < y + T; v++) for (let u = x; u < x + T; u++) { const i = v * W + u; a += (s0[i] - s1[i]) ** 2; b += (s2[i] - s5[i]) ** 2; } b = Math.sqrt(b / T / T); if (b > .012) ratio.push(Math.sqrt(a / T / T) / b); }
    ratio.sort((a, b) => a - b); const crisp = ratio.length > 5 ? +ratio[Math.floor(.95 * (ratio.length - 1))].toFixed(3) : undefined;
    const t = new OffscreenCanvas(320, 180).getContext('2d', { willReadFrequently: true }); t.filter = 'blur(1.5px)'; t.drawImage(img, 0, 0, 320, 180); small.push(t.getImageData(0, 0, 320, 180).data);
    // the same question for the composition alone: 48 x 27 pixels after a strong blur, so only large shapes, light and colour count, not texture that slides
    const big = new OffscreenCanvas(960, 540).getContext('2d', { willReadFrequently: true }); big.filter = 'blur(14px)'; big.drawImage(img, 0, 0, 960, 540); const coarse = new OffscreenCanvas(48, 27).getContext('2d', { willReadFrequently: true }); coarse.imageSmoothingQuality = 'high'; coarse.drawImage(big.canvas, 0, 0, 48, 27); tiny.push(coarse.getImageData(0, 0, 48, 27).data);
    let moved; if (item.before !== undefined) { const p = tiny[item.before], q = tiny.at(-1); let e = 0, k = 0; for (let y = 0; y < 27; y++) for (let x = 0; x < 48; x++) { if (x < 26 && y < 9) continue; const i = (y * 48 + x) * 4; e += Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); k++; } moved = +(e / k / 255).toFixed(3); }
    let changed; if (item.before !== undefined) { const p = small[item.before], q = small.at(-1), bx = box || [0, 0, 0, 0]; let e = 0, k = 0;
      for (let y = 4; y < 170; y++) for (let x = 4; x < 316; x++) { if (x < Math.max(bx[2], .55) * 320 && y < Math.max(bx[3] + .03, .3) * 180) continue; const i = (y * 320 + x) * 4; e += Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); k++; } changed = +(e / k / 255).toFixed(3); }
    // small labels in the picture: contrast ratio of their colour with the middle of what lies behind them, as in WCAG (3 is the least for large type)
    const tags = (item.labels || []).map(l => { const k = new OffscreenCanvas(960, 540).getContext('2d', { willReadFrequently: true }); k.drawImage(img, 0, 0, 960, 540); const [x0, y0, x1, y1] = l.box.map(v => Math.round(v / 2)), a = Math.max(0, x0), b = Math.max(0, y0), w = Math.min(960, x1) - a, hh = Math.min(540, y1) - b;
      if (w < 2 || hh < 2) return { text: l.text, out: true, size: l.size, ...(l.line ? { line: true } : {}), ...(l.twice ? { twice: true } : {}), ...(l.print ? { print: true } : {}) }; const q = k.getImageData(a, b, w, hh).data, ls = []; for (let i = 0; i < q.length; i += 4) ls.push(.2126 * lin(q[i]) + .7152 * lin(q[i + 1]) + .0722 * lin(q[i + 2])); ls.sort((x, y) => x - y); let B = ls[Math.floor(ls.length * .5)];
      // printed words: the frame around the word should lie on one colour. Where part of it lies on another, a shape runs into the word.
      let cross, busy; if (l.print || l.line) { const P = 5, a2 = Math.max(0, a - P), b2 = Math.max(0, b - P), w2 = Math.min(960, a + w + P) - a2, h2 = Math.min(540, b + hh + P) - b2, r = k.getImageData(a2, b2, w2, h2).data, ring = []; for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) if (y < 2 || x < 2 || y >= h2 - 2 || x >= w2 - 2) { const i = (y * w2 + x) * 4; ring.push([r[i], r[i + 1], r[i + 2]]); }
        const mid = [0, 1, 2].map(c => ring.map(v => v[c]).sort((x, y) => x - y)[ring.length >> 1]); // in a headline the letters of the line itself may reach into the ring: colours on the way from the paper to the ink are type
        const g = 255 * (l.ink <= .0031308 ? 12.92 * l.ink : 1.055 * l.ink ** (1 / 2.4) - .055), way = mid.map(v => g - v), len2 = way.reduce((s, v) => s + v * v, 0) || 1, off = v => { if (!l.line) return Math.hypot(v[0] - mid[0], v[1] - mid[1], v[2] - mid[2]); const t = Math.min(1, Math.max(0, way.reduce((s, w, c) => s + w * (v[c] - mid[c]), 0) / len2)); return Math.hypot(...v.map((x, c) => x - mid[c] - t * way[c])); };
        if (l.print) B = .2126 * lin(mid[0]) + .7152 * lin(mid[1]) + .0722 * lin(mid[2]);   // a bold figure fills more than half of its own box: what lies behind it shows in the frame around it
        if (l.print) cross = +(ring.filter(v => off(v) > 70).length / ring.length).toFixed(3);
        if (l.line) busy = +(ring.filter(v => { const Y = .2126 * lin(v[0]) + .7152 * lin(v[1]) + .0722 * lin(v[2]); return (Math.max(Y, l.ink) + .05) / (Math.min(Y, l.ink) + .05) < 2.2; }).length / ring.length).toFixed(3); }
      return { text: l.text, size: l.size, ...(l.line ? { ink: +l.ink.toFixed(3) } : {}), box: l.box.map(v => Math.round(v)), ...(l.rows ? { rows: l.rows } : {}), ...(l.print ? { print: true } : {}), ...(l.line ? { line: true } : {}), ...(l.twice ? { twice: true } : {}), ...(cross === undefined ? {} : { cross }), ...(busy === undefined ? {} : { busy }), contrast: +((Math.max(B, l.ink) + .05) / (Math.min(B, l.ink) + .05)).toFixed(2) }; });
    // how much light falls on the hero: brightness of its box against the picture around it
    let heroLight; if (item.hero) { const k = new OffscreenCanvas(480, 270).getContext('2d', { willReadFrequently: true }); k.drawImage(img, 0, 0, 480, 270); const q = k.getImageData(0, 0, 480, 270).data, [x0, y0, x1, y1] = item.hero.map(v => v / 4), inn = [], outn = [];
      for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const i = (y * 480 + x) * 4, l = (.2126 * q[i] + .7152 * q[i + 1] + .0722 * q[i + 2]) / 255; (x >= x0 && x < x1 && y >= y0 && y < y1 ? inn : outn).push(l); }
      const at = (v, p) => v.sort((a, b) => a - b)[Math.floor(p * (v.length - 1))]; if (inn.length > 60 && outn.length > 60) heroLight = { p50: +at(inn, .5).toFixed(3), p90: +at(inn, .9).toFixed(3), around: +at(outn, .5).toFixed(3) }; }
    out.push({
      ...(tags.length ? { tags } : {}), ...(heroLight ? { heroLight } : {}), ...(changed === undefined ? {} : { changed, moved }), ...(crisp === undefined ? {} : { crisp }), mean: +(sum / n).toFixed(3), p2: +pct(.02).toFixed(3), p5: +pct(.05).toFixed(3), p95: +pct(.95).toFixed(3), p50: +pct(.5).toFixed(3), p98: +pct(.98).toFixed(3),
      contrast: +(pct(.98) - pct(.02)).toFixed(3), black: +(black / n).toFixed(3), clip: +(clip / n).toFixed(3),
      haze: +(haze / n).toFixed(3), saturation: +(sat / n).toFixed(3), warmth: +(warm / n).toFixed(3),
      ...(box ? (() => {   // the caption block: luminance quartiles of the picture behind the text (box in 0-1 frame fractions)
        const ls = [], [bx0, by0, bx1, by1] = box.map((v, k) => Math.round(v * (k % 2 ? h : w)));
        for (let y = Math.max(0, by0); y < Math.min(h, by1); y++) for (let x = Math.max(0, bx0); x < Math.min(w, bx1); x++) { const i = (y * w + x) * 4; ls.push((.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255); }
        ls.sort((a, b) => a - b); const q = p => ls.length ? ls[Math.floor(p * (ls.length - 1))] : 0;
        return { capP10: +q(.1).toFixed(3), capP50: +q(.5).toFixed(3), capP90: +q(.9).toFixed(3) }; })() : {}),
    });
  }
  return out;
};

const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

/** Measure image files with an existing Playwright page, or launch a browser when none is given. */
/** The deck as a row of pictures. frames: the end frames in order, with scene, mean, hero. Measured on the reference: ten of its thirteen scenes have a mean above .4. */
// In how many distances do things stand? Counted from the depth of the end frame (kit.gauge): every place where a near thing covers something farther away
// (side by side, so that a floor running into the distance does not count), sorted by the distance of the near thing in steps of a factor of two.
export function planes(depth, w = 160, need = 8) {
  const count = new Map(); for (let i = 0; i < depth.length - 1; i++) { if (i % w === w - 1) continue; const a = depth[i], b = depth[i + 1]; if (Math.abs(a - b) > .25) { const k = Math.floor(Math.min(a, b)); count.set(k, (count.get(k) || 0) + 1); } }
  return [...count.values()].filter(n => n >= need).length;
}
// Bare ground: outdoors, how much of the lower part of the frame is a surface without anything standing on it? Read from the depth of the end frame: one over the distance runs straight
// over a plane, however it is painted; blades, stones and roots break it at every second point. view: where the camera stands (kit.gauge). Water does not count.
export function ground(depth, view, w = 160) {
  const h = depth.length / w, m = view.m, Q = new Float64Array(w * h), P = new Float64Array(w * h * 3), top = Math.round(h * .42); let far = 0, flat = 0, n = 0; const ys = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, x = ((i + .5) / w * 2 - 1) * view.tan * view.aspect, y = ((j + .5) / h * 2 - 1) * view.tan, len = Math.hypot(x, y, 1), t = 2 ** depth[k], z = view.ray ? t / len : t;
    if (t > 150) far++; Q[k] = 1 / z; for (let c = 0; c < 3; c++) P[k * 3 + c] = (m[c] * x + m[4 + c] * y - m[8 + c]) * z + m[12 + c]; }
  const d = (a, b) => [P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]];
  for (let j = 2; j < top; j++) for (let i = 2; i < w - 2; i++) { const k = j * w + i, q = Q[k], bend = Math.max(Math.abs(Q[k - 1] - 2 * q + Q[k + 1]), Math.abs(Q[k - w] - 2 * q + Q[k + w])) / q; n++; if (bend > .008 || q < 1 / 60) continue;
    const a = d(k + 1, k - 1), b = d(k + w, k - w), N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], up = Math.abs(N[1]) / (Math.hypot(...N) || 1), y = P[k * 3 + 1];
    if (up < .8 || (view.water !== null && view.water !== undefined && Math.abs(y - view.water) < .5)) continue; flat++; ys.push(y); }
  ys.sort((a, b) => a - b); return { far: +(far / (w * h)).toFixed(3), bare: +(flat / n).toFixed(3), eye: ys.length ? +(m[13] - ys[ys.length >> 1]).toFixed(2) : null };
}
export function row(frames) {
  const scenes = new Map(); for (const f of frames) if (!f.cut) (scenes.get(f.scene) || scenes.set(f.scene, []).get(f.scene)).push(f);
  const out = [], light = [...scenes].map(([id, l]) => [id, l.reduce((t, f) => t + f.mean, 0) / l.length]), bright = light.filter(([, v]) => v >= .4);
  if (scenes.size > 3 && !bright.length) out.push('dark deck: none of ' + scenes.size + ' scenes is bright (mean of the frame .4 or more; here ' + light.map(([id, v]) => id + ' ' + v.toFixed(2)).join(', ') + '). Night is this kit\'s strongest light, but the fifth lamp in a row no longer glows: give the audience one bright picture between them, a sheet of coloured paper is enough.');
  // does the main thing stand off from what is around it? Measured against the grades of two blind critics (docs/findings.md)
  const deep = frames.filter(f => !f.cut && f.heroLight && !f.hero?.flat), off = deep.map(f => Math.abs(f.heroLight.p50 - f.heroLight.around)).sort((a, b) => a - b), far = off[off.length >> 1];
  if (off.length > 5 && far < .1) out.push('lost heroes: in the scenes with depth the main thing is as bright as what surrounds it (middle difference ' + far.toFixed(2) + ' of the full range; in the reference 0.20). Lowest: ' + [...scenes].map(([id, l]) => [id, l.filter(f => deep.includes(f)).map(f => Math.abs(f.heroLight.p50 - f.heroLight.around))]).filter(([, l]) => l.length).map(([id, l]) => [id, Math.max(...l)]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([id, v]) => id + ' ' + v.toFixed(2)).join(', ') + '. Put the light thing in front of shade or the dark thing in front of light: a shadow behind it, a lamp on it, a darker floor, evening instead of noon.');
  const steps = frames.map(f => f.moved).filter(v => v !== undefined).sort((a, b) => a - b), mid = steps[steps.length >> 1];
  if (steps.length > 5 && mid < .16) out.push('standing deck: from click to click the composition changes by ' + mid.toFixed(2) + ' (middle value of ' + steps.length + ' beats). In the reference it is 0.24, and in half of its beats more than that. The deck will feel like a row of stills with changing words: take the scenes with the smallest steps (' + [...scenes].map(([id, l]) => [id, Math.max(0, ...l.map(f => f.moved ?? 0)), l.length]).filter(([, , n]) => n > 1).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([id, v]) => id + ' ' + v.toFixed(2)).join(', ') + ') and give each one beat that turns the picture over.');
  // a thing on an empty plane, a tank before a wall. Measured on six decks: the worked example has 8, 7 and 6 in its three large scenes, the weakest fresh deck one scene with 4 and the rest below
  const rooms = [...scenes].map(([id, l]) => [id, Math.max(-1, ...l.filter(f => f.planes !== undefined).map(f => f.planes))]).filter(([, n]) => n >= 0);
  const wide = rooms.filter(([, n]) => n > 3).length; if (rooms.length > 2 && wide < 2) out.push('shallow deck: in ' + (wide ? 'only one' : 'none') + ' of the ' + rooms.length + ' scenes with depth things stand in four or more distances (' + rooms.map(([id, n]) => id + ' ' + n).join(', ') + '; a step is a factor of two). One thing on an empty plane or before a wall reads as a model on a table. Give at least two scenes a foreground at arm\'s length, the hero, neighbours behind it and something far away, with haze between them.');
  const last = [...scenes.values()].at(-1) || [], end = last.at(-1)?.hero, most = Math.max(0, ...last.map(f => f.hero?.area || 0));
  if (scenes.size > 3 && end?.area && end.area < .08 && end.area < most * .7) out.push('ending: the last picture of the talk shows its hero small (' + (end.area * 100).toFixed(1) + ' % of the frame, before that ' + (most * 100).toFixed(1) + ' %). This frame stays on the wall while people ask: end close.');
  return out;
}

export async function measure(files, page, boxes = [], before = [], labels = [], heroes = []) {   // before[i]: index of the frame that frame i is compared with; labels[i]: [{ text, box in 1920 x 1080, ink }]
  let browser;
  if (!page) {
    browser = await chromium.launch();
    page = await (await browser.newContext({ offline: true })).newPage();
    await page.setContent('<!DOCTYPE html><title>metrics</title>');
  }
  try {
    const sources = await Promise.all(files.map(async (f, i) => { const src = 'data:' + (mime[extname(f).toLowerCase()] || 'image/png') + ';base64,' + (await readFile(f)).toString('base64'); return { src, ...(boxes[i] ? { box: boxes[i] } : {}), ...(before[i] === undefined ? {} : { before: before[i] }), ...(labels[i]?.length ? { labels: labels[i] } : {}), ...(heroes[i] ? { hero: heroes[i] } : {}) }; }));
    return await page.evaluate(PAGE_SCRIPT, sources);
  } finally { await browser?.close(); }
}

/** How much each pair of pictures differs: the largest mean difference of any of 16 x 9 fields, 0 to 1. Grain and sway stay under .04, a lamp that went out does not. */
// The names of frames: gate-1.png is the end of beat 1 (review.mjs), gate-1-2.5.png is second 2.5 of it (film.mjs --at).
export const isFrame = f => /^[a-z][\w-]*-\d+(\.\d+)?\.png$/.test(f) && !/^(cut|strip|compare)-/.test(f);
export const frameLabel = f => f.replace('.png', '').replace(/-(\d+)-([\d.]+)$/, ' · beat $1, second $2').replace(/-(\d+)$/, ' · beat $1');
export async function changed(pairs) {
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ offline: true })).newPage(); await page.setContent('<!DOCTYPE html><title>changed</title>');
    const src = async f => 'data:' + (mime[extname(f).toLowerCase()] || 'image/png') + ';base64,' + (await readFile(f)).toString('base64');
    const some = pairs => page.evaluate(async pairs => { const W = 160, H = 90, N = 10, out = [];
      const px = async s => { const img = new Image(); img.src = s; await img.decode(); const g = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
      for (const [a, b] of pairs) { const p = await px(a), q = await px(b), f = new Float32Array((W / N) * (H / N)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; f[(y / N | 0) * (W / N) + (x / N | 0)] += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]); } out.push(Math.max(...f) / (N * N * 765)); }
      return out; }, pairs);
    const out = []; for (let i = 0; i < pairs.length; i += 3) out.push(...await some(await Promise.all(pairs.slice(i, i + 3).map(async ([a, b]) => [await src(a), await src(b)]))));   // a whole deck at full size in one call is a gigabyte of text, and the browser gives up
    return out;
  } finally { await browser.close(); }
}

// A beat can declare its intended look ("look": "dark" | "bright" | "even" | "still") so the rules that a deliberate choice breaks are skipped.
const INTENT = { flat: ['flat', 'veil', 'no-darks', 'no-highlight', 'blown', 'exposure', 'soft'], still: ['same', 'small-step'], dark: ['no-highlight', 'flat', 'exposure'], bright: ['blown', 'no-darks', 'exposure'], even: ['flat', 'veil', 'no-darks', 'no-highlight'], bare: ['bare-ground'] };
/** List the rule misses of one measurement. A plain template slide (mostly pure white) is exempt from the look rules. */
// what motion.mjs says about the events of a deck. rows: [{ scene, beat, peak }], peak: change of the whole picture per second at the fastest moment
// of the beat. summit: the scene the storyboard calls the peak. Reference: middle of the largest events .64, one scene of thirteen below .25
export function events(rows, summit) {
  const top = new Map(); for (const r of rows) top.set(r.scene, Math.max(top.get(r.scene) || 0, r.peak));
  const list = [...top], up = [...top.values()].sort((a, b) => a - b), mid = ((up[(up.length - 1) >> 1] || 0) + (up[up.length >> 1] || 0)) / 2, calm = list.filter(e => e[1] < .25).map(e => e[0]), say = [];
  if (calm.length) say.push(`no event: ${calm.join(', ')}. Nothing in the scene moves enough to be felt from the back row (below .25). Give each one thing that happens: it breaks, falls, opens, floods, lights up rank after rank, or the camera travels from one place to another (references/choreography.md, "One event per scene").`);
  if (list.length > 3 && mid < .4) say.push(`quiet deck: the events of the scenes reach ${mid.toFixed(2)} in the middle, those of the reference .64.`);
  if (summit && list.length > 2 && top.has(summit)) { const above = list.filter(e => e[1] > top.get(summit)).length; if (above >= list.length / 2) say.push(`tame peak: ${summit} is meant as the peak of the talk, and in ${above} of ${list.length} scenes more happens (${top.get(summit).toFixed(2)}, the largest event is ${Math.max(...top.values()).toFixed(2)}). Enlarge its event, or make the scene the peak in which something happens.`); }
  return { list, mid, say };
}
// Does the sound come when something happens? row: one beat of motion.mjs with `cues` [[second, name, options], …]. The largest movement of a beat wants a sound
// that starts with it or lands in it; a blow needs something that is hit. Half a second counts as together: a whoosh starts before, a thud ends the way.
const BLOWS = new Set(['thud', 'snap', 'boom', 'slam', 'splash', 'stamp', 'press', 'gong', 'thunder', 'rocks', 'shutter', 'door']);
/** What is left of a beat when the lens stops. still: for every second of the beat [mean change, change of the field of 16 x 9 that changes most], measured by motion.mjs with a camera that stands.
 *  Ripples on water, drifting dust and grass reach .03 to .09 in the busiest field, every event so far more than .25. first: in the first beat of a scene the first second belongs to the cut. */
export const STILL = .1;
export function lensOnly(still, first = false) { const s = (still || []).slice(first ? 1 : 0); if (!s.length) return null; const most = Math.max(...s.map(x => x[1])); return most < STILL ? most : null; }
export function soundOnPicture({ curve, step, peak, rest, cues }) {
  if (!cues) return []; const say = [], from = Math.ceil(.5 / step), up = v => v > rest + .25 * (peak - rest), time = k => (k + .5) * step, near = t => { let m = 0; curve.forEach((v, k) => { if (Math.abs(time(k) - t) <= .5 + step / 2) m = Math.max(m, v); }); return m; };
  if (peak >= .25) { let k = from; for (let i = from; i < curve.length; i++) if (curve[i] > curve[k]) k = i; let a = k, b = k; while (a > from && up(curve[a - 1])) a--; while (b < curve.length - 1 && up(curve[b + 1])) b++; const lo = time(a) - .6, hi = time(b) + .6; if (!cues.some(c => c[0] >= lo && c[0] <= hi)) say.push(`the largest movement, around ${time(k).toFixed(1)} s, has no effect; fine when a lasting sound (audio.param) carries it`); }
  if (peak > .05) for (const [t, name, o] of cues) if (BLOWS.has(name) && (o?.gain ?? 1) >= .5 && near(t) < Math.max(.01, rest * 1.5)) say.push(`${name} at ${t.toFixed(1)} s: the picture stands still there`);
  return say;
}
export function judge(m, look) {
  const skip = new Set(INTENT[look || (m.hero?.flat ? 'flat' : m.hero?.underwater ? 'even' : '')] || []);   // posters choose their own values; the caption and hero checks still apply
  const misses = m.clip > 0.7 && m.saturation < 0.03 ? [] : RULES.filter(r => !skip.has(r.key) && r.test(m)).map(r => ({ key: r.key, why: r.why }));
  // Hero (from kit.hero): declared, on screen, big enough, not hidden under the caption block.
  if (m.hero) {
    const h = m.hero;
    if (h.none) misses.push({ key: 'hero', why: 'no hero declared: call ' + (h.flat ? 'kit.hero(S, () => ({ x, y, w, h })) with the frame around the shape this sheet is about, in frame units (0-1920, 0-1080); T.box of a kit.type word fits as it is' : 'kit.hero(S, object) with the one object this frame is about') });
    else if (!h.onscreen) misses.push({ key: 'hero', why: 'the hero is not in the frame at the end of this beat' });
    else {
      if (h.area < .012) misses.push({ key: 'hero-small', why: 'the hero covers ' + (h.area * 100).toFixed(1) + ' % of the frame; bring the camera closer or make it bigger (reference heroes fill a tenth to a third)' });
      if (m.captionBox) { const [a0, b0, a1, b1] = h.box, [c0, d0, c1, d1] = m.captionBox; const ov = Math.max(0, Math.min(a1, c1) - Math.max(a0, c0)) * Math.max(0, Math.min(b1, d1) - Math.max(b0, d0));
        const ha = Math.max(1, (a1 - a0) * (b1 - b0)); if (ov / ha > .3) misses.push({ key: 'hero-caption', why: Math.round(ov / ha * 100) + ' % of the hero sits under the caption block; move it right or down' }); }
    }
  }
  const hl = m.heroLight; if (hl && look !== 'dark' && look !== 'still' && hl.around > .3 && hl.p50 < .3 && hl.p50 < hl.around * .47) misses.push({ key: 'hero-dark', why: 'the hero is much darker than the picture around it (' + hl.p50 + ' against ' + hl.around + '): it stands in a shadow, has its back to the sun, or its model is plain black. Turn the light towards it, or give the beat "look": "dark" if a silhouette or a dark thing (a blackboard) is meant' });
  // the headline, line by line: what runs behind it, and whether each line can be read
  for (const l of m.tags || []) if (l.line) { const t = '"' + l.text.replace(/\s+/g, ' ').slice(0, 44) + '"';
    if (l.size > 150 && l.rows > 1) misses.push({ key: 'headline-long', why: 'the figure ' + t + ' breaks into ' + l.rows + ' lines and pushes everything below it down: keep the number, put the word into "unit"' });
    if (l.out) misses.push({ key: 'headline-out', why: 'the headline line ' + t + ' leaves the frame' });
    else if (l.cross > .03) misses.push({ key: 'headline-cross', why: 'a shape runs into the headline line ' + t + ': the headline block needs free paper. Move the shape, or make the block shorter (a number that breaks into two lines pushes everything below it down)' });
    else if (l.contrast < (l.size < 40 ? 3.2 : 2.5) || l.busy > .14) misses.push({ key: 'headline-busy', why: l.busy > .14 ? 'something as ' + (l.ink > .4 ? 'bright' : 'dark') + ' as the letters runs along the edge of the headline line ' + t + ' (' + Math.round(100 * l.busy) + ' % of its surroundings; the contrast in the middle is ' + l.contrast + ' : 1): a lamp, a horizon, trees, a dark object. Move it or the camera, or leave it if the line reads easily at full size' : 'the headline line ' + t + ' is hard to read: contrast ' + l.contrast + ' : 1. Set "ink" on the beat to the other colour, or calm the place it stands on' }); }
  // words on words: every pair of labels and headline lines, and the page number in the lower right corner
  const words = [...(m.tags || []).filter(l => l.box && !l.out && l.size <= 140), { text: 'page number', box: [1822, 1008, 1864, 1044], size: 22, page: true }], cut = v => '"' + v.text.replace(/\s+/g, ' ').slice(0, 40) + '"';
  const bag = v => [...new Set(v.text.trim().split(/\s+/))].sort().join(' '), pattern = (a, b) => /\s/.test(a.text.trim()) && bag(a) === bag(b);   // rows of the same words in another order are a texture
  words.forEach((a, i) => words.slice(i + 1).forEach(b => { if (pattern(a, b) || a.line && b.line || (a.line || b.line) && (a.page || b.page)) return; const w = Math.min(a.box[2], b.box[2]) - Math.max(a.box[0], b.box[0]), h = Math.min(a.box[3], b.box[3]) - Math.max(a.box[1], b.box[1]);   // the boxes carry no leading: less than two units apart is touching
    if (w > 6 && h > -2) misses.push({ key: 'label-overlap', why: 'the words ' + cut(a) + ' and ' + (b.page ? 'the page number (lower right corner)' : cut(b)) + ' touch or lie on each other: move one of them' }); }));
  for (const l of words) { if (l.line || l.page) continue; const [x0, y0, x1, y1] = l.box, inside = Math.max(0, Math.min(1920, x1) - Math.max(0, x0)) * Math.max(0, Math.min(1080, y1) - Math.max(0, y0)) / Math.max(1, (x1 - x0) * (y1 - y0));
    if (inside > .02 && inside < .96) misses.push({ key: 'label-cut', why: 'the edge of the frame cuts the word ' + cut(l) + ' (its box runs to x ' + Math.round(x1) + ', y ' + Math.round(y1) + ' of 1920 x 1080): move it inside' }); }
  m = { ...m, tags: (m.tags || []).filter(l => !l.line) };
  for (const l of m.tags) if (l.twice) misses.push({ key: 'label-twice', why: '"' + l.text + '" stands in the headline and once more in the picture. Said twice it looks like a drawing with dimensions: keep the headline, and let the arrow, the bracket or the thing itself stand there without words (text: \'\')' });
  for (const l of m.tags || []) if (l.print ? !l.out && l.contrast < 2 : l.out || l.contrast < 3) misses.push({ key: 'label', why: l.out ? 'the label "' + l.text + '" is outside the frame' : 'the label "' + l.text + '" hardly stands out from what is behind it (contrast ' + l.contrast + ' : 1, large type needs 3 : 1): move it onto a calm dark part, away from the lamp, or change its tint' });
  for (const l of m.tags || []) if (l.cross > (l.size <= 90 ? .06 : .25) && l.size <= 200) misses.push({ key: 'label-cross', why: 'a shape runs into the word "' + l.text + '": move the word off the line, the arc or the dot, or put it completely on one colour' });
  for (const l of m.tags || []) if (l.size && l.size < (l.print ? 26 : 28) && !(l.print && l.out)) misses.push({ key: 'label-small', why: 'the label "' + l.text + '" is set at ' + l.size + ' units; nobody in the last row reads it. 28 is the least, 34 is the default: fewer words, larger' });
  // Caption readability: the text pixels are part of the box, so the background shows in the middle quantiles.
  if (m.ink !== undefined && m.capP50 !== undefined) {
    const light = m.ink > .5, bad = light ? m.capP50 > .55 || (m.capP10 > .42) : m.capP50 < .4;
    if (bad) misses.push({ key: 'caption', why: (light ? 'light caption on a bright background' : 'dark caption on a dark background') + ' (median ' + m.capP50 + ' behind the text): move the hero or the light away from the top left, darken the sky there, or shorten the caption' });
  }
  return misses;
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  const files = process.argv.slice(2);
  if (!files.length) { console.error('Usage: node metrics.mjs image.png [more ...]'); process.exit(1); }
  const results = await measure(files);
  files.forEach((f, i) => console.log(JSON.stringify({ file: f, ...results[i], misses: judge(results[i]).map(m => m.key) })));
}
