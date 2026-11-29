import { clamp, E, lerp, rnd } from '../engine/ease.js';

export const W = 1920;
export const H = 1080;
export const TAU = Math.PI * 2;
export { clamp, E, lerp, rnd };

export function bounded(value, fallback, min, max) {
  return Number.isFinite(value) ? clamp(value, min, max) : fallback;
}

export function labelsOf(value, fallback) {
  return Array.isArray(value) && value.some(s => typeof s === 'string' && s.trim())
    ? value.filter(s => typeof s === 'string' && s.trim()).slice(0, 42)
    : fallback;
}

export function beatProgress(s, index, start = 0, stop = 1) {
  return E.io3(clamp(((s.p[index] || 0) - start) / (stop - start)));
}

export function polygon(c, points, fill, stroke, width = 1) {
  c.beginPath();
  points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}

export function line(c, points, color, width = 1) {
  c.beginPath();
  points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

export function fill(c, color) {
  c.fillStyle = color;
  c.fillRect(0, 0, W, H);
}

export function linear(c, y0, y1, ...colors) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  colors.forEach((v, i) => g.addColorStop(i / Math.max(1, colors.length - 1), v));
  return g;
}

export function glow(c, x, y, radius, color) {
  if (radius < 1) return;
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function dot(c, x, y, radius, color) {
  if (radius <= 0) return;
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, radius, 0, TAU);
  c.fill();
}

export function text(c, value, x, y, size, color,
  { weight = 500, face = 'Geist, Arial, sans-serif', align = 'left', max } = {}) {
  c.font = weight + ' ' + size + 'px ' + face;
  c.textAlign = align;
  c.textBaseline = 'top';
  c.fillStyle = color;
  if (max) c.fillText(String(value), x, y, max);
  else c.fillText(String(value), x, y);
}

function wrap(c, sentence, width, locale) {
  const segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
  return sentence.split('\n').flatMap(paragraph => {
    const result = [];
    let row = '';
    for (const { segment } of segmenter.segment(paragraph)) {
      if (row && c.measureText(row + segment).width > width) {
        result.push(row.trimEnd());
        row = segment.trimStart();
      } else row += segment;
    }
    return [...result, row.trimEnd()];
  });
}

export function surface(ctx, { width = 1280, height = 720, order = 0 } = {}) {
  const { THREE, Rect } = ctx;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  Object.assign(texture, { flipY: false, premultiplyAlpha: true, generateMipmaps: false });
  const overlay = ctx.overlay();
  const rect = new Rect({ x: 0, y: 0, w: W, h: H, tex: texture, order });
  overlay.add(rect);
  return {
    c, texture, rect, overlay,
    begin() {
      c.setTransform(width / W, 0, 0, height / H, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      c.direction = 'inherit';
      c.clearRect(0, 0, W, H);
      return c;
    },
    render(target, clear = false) {
      texture.needsUpdate = true;
      overlay.render(target, { clear });
    },
  };
}

export function captions(ctx, spec, { placement = 'top', light = false } = {}) {
  const lay = surface(ctx, { width: 1536, height: 864, order: 8 });
  const rtl = document.documentElement.dir === 'rtl';
  const align = rtl ? 'right' : 'left';
  const x = rtl ? 1820 : 100;
  const y = placement === 'bottom' ? 876 : 88;
  const ink = light ? '#142532' : '#fff5e9';
  let lastBeat = -1;
  return (target, s) => {
    const beat = spec.beats[s.beat];
    if (!beat?.caption && !beat?.source) return;
    if (s.beat !== lastBeat) {
      const c = lay.begin();
      c.direction = rtl ? 'rtl' : 'ltr';
      const width = placement === 'bottom' ? 1660 : 1215;
      let size = placement === 'bottom' ? 54 : 66;
      let lines;
      do {
        c.font = '550 ' + size + 'px Geist, Arial, sans-serif';
        lines = wrap(c, beat.caption, width, spec.locale);
        if (lines.length <= (placement === 'bottom' ? 2 : 3) || size <= 42) break;
        size -= 6;
      } while (true);
      const height = lines.length * (size + 6) + (beat.source ? 44 : 14);
      const scrim = c.createLinearGradient(rtl ? W : 0, 0, rtl ? W - width - 260 : width + 260, 0);
      scrim.addColorStop(0, light ? '#fff4dfed' : '#0e1926e8');
      scrim.addColorStop(.72, light ? '#fff4dfd9' : '#0e1926b0');
      scrim.addColorStop(1, 'transparent');
      c.fillStyle = scrim;
      c.fillRect(0, y - 26, W, height + 45);
      lines.forEach((l, i) => text(c, l, x, y + i * (size + 6), size, ink, { weight: 550, align, max: width }));
      const sourceY = y + lines.length * (size + 6) + 8;
      if (beat.source) text(c, beat.source, x, sourceY, 27,
        light ? '#344b54' : '#cadae3', { align, max: width });
      lastBeat = s.beat;
      lay.texture.needsUpdate = true;
    }
    lay.rect.alpha(.18 + .82 * beatProgress(s, s.beat, .02, .4));
    lay.overlay.render(target);
  };
}

export function projectedQuad(ctx, corners, camera) {
  return corners.map(c => {
    const { x, y } = new ctx.THREE.Vector3(...c).project(camera);
    return [x, y];
  });
}

export function cameraAt(ctx, camera, pos, look) {
  camera.aspect = ctx.gfx.aspect;
  camera.fov = ctx.gfx.aspect < 1.66 ? 54 : 44;
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function space(ctx, background, { hazeDistance = 150, bloom = .12, grain = .016 } = {}) {
  const { THREE, gfx } = ctx;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  scene.fog = new THREE.FogExp2(background, 1 / hazeDistance);
  const camera = new THREE.PerspectiveCamera(44, 16 / 9, .05, 7000);
  const frame = gfx.target({ scale: .85, depth: true });
  scene.add(new THREE.HemisphereLight('#e5f5ff', '#a17163', 1.85));
  const key = new THREE.DirectionalLight('#ffdfb1', 2.7);
  key.position.set(-22, 36, 14);
  scene.add(key);
  return {
    scene, camera, frame,
    render(target, s) {
      gfx.draw(scene, camera, frame);
      gfx.post(frame, target, { exposure: 1.0, bloom, grain, vignette: .16, time: s.t });
    },
  };
}

export function realm(def, create, bed = {}, { color = '#e8f0ee' } = {}) {
  return { id: def.id, title: def.title, enterWith: def.enterWith, beats: def.beats,
    notes: def.beats.map(beat => beat.notes), hud: { color }, bed, create };
}

export function film(spec, create, { bed, placement, light } = {}) {
  return realm(spec, ctx => {
    const layer = surface(ctx);
    const caption = captions(ctx, spec, { placement, light });
    const animation = create(ctx, spec);
    return {
      ...animation,
      update(s) { animation.update?.(s); },
      render(target, s) {
        const c = layer.begin();
        animation.paint(c, s);
        layer.render(target, true);
        animation.afterPaint?.(target, s);
        caption(target, s);
      },
    };
  }, bed, { color: light ? '#405259' : '#e8f0ee' });
}

export function oneShots(ctx) {
  const seen = new Set();
  return {
    reset() { seen.clear(); },
    at(s, name, active, cue = name, modifiers) {
      if (!active) { seen.delete(name); return; }
      if (seen.has(name)) return;
      seen.add(name);
      if (s.dir > 0 && s.dt > 0) ctx.sfx(cue, modifiers);
    },
  };
}

// Projected selection rectangles can be rotated and foreshortened with the object.
export function selection(c, corners, color = '#a1bffa', scale = 1) {
  polygon(c, corners, null, color, Math.max(2, 4 * scale));
  corners.forEach(([x, y], i) => {
    const next = corners[(i + 1) % corners.length];
    dot(c, x, y, 10 * scale, color);
    dot(c, x, y, 5.5 * scale, '#f8f7ec');
    dot(c, (x + next[0]) / 2, (y + next[1]) / 2, 4.5 * scale, color);
  });
}

export function vignette(c, strength = .4) {
  const g = c.createRadialGradient(W / 2, H / 2, H * .24, W / 2, H / 2, W * .6);
  g.addColorStop(0, 'transparent');
  g.addColorStop(1, 'rgba(5, 12, 20, ' + strength + ')');
  fill(c, g);
}
