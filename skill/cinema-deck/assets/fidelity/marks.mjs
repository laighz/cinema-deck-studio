// Flat layers that live inside a 3D scene: they name, measure or select, and move with the world (references/flat.md).
// Serialized into the deck with toString(): no imports, nothing from module scope.
// Call order in a scene's update: pose the camera, captions.update (notes keep clear of it), then each mark's update.
export function cinemaMarks(ctx, { THREE, view, clamp, smooth, color, V, raw }) {
  const lerp = (a, b, t) => a + (b - a) * t;
  const out = t => 1 - Math.pow(1 - clamp(t), 3), glide = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
  const part = (p, a, b) => clamp((p - a) / (b - a));
  const px = () => 1 / Math.max(.2, view.ppu || 1);   // one screen pixel in frame units
  // Overlay shaders write display colours; the review tool wants linear luminance.
  const rgb = c => { const h = color(c).getHex(); return new THREE.Vector3((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255); };
  const lum = c => { const k = color(c); return .2126 * k.r + .7152 * k.g + .0722 * k.b; };
  const counter = S => S.marks = (S.marks || 0) + 1;
  const order = S => 4 + (counter(S) % 40) * .12;   // under the captions (10), later marks above earlier ones

  // ---- projection ----
  const Q = V(), W = V();
  const world = p => { const v = typeof p === 'function' ? p() : p; return v ? (v.isVector3 ? W.copy(v) : W.set(v[0], v[1], v[2])) : null; };
  // [x, y, view depth] in frame units, or null when the point is behind the camera
  function project(S, p) {
    const w = world(p); if (!w) return null; const c = S.camera; Q.copy(w).applyMatrix4(c.matrixWorldInverse); const z = -Q.z;
    if (z <= c.near) return null; Q.applyMatrix4(c.projectionMatrix); const [x, y] = view.fromClip(Q.x, Q.y); return [x, y, z];
  }

  // ---- thin strokes: a butt or round capped segment with a soft knock-out under it, so it reads on any ground ----
  const VS = 'precision highp float; in vec3 position; uniform mat4 projectionMatrix, viewMatrix; ';
  const blend = { glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const quad = () => new THREE.PlaneGeometry(1, 1);
  function sheet(S, vertexShader, fragmentShader, uniforms, at) {
    const mesh = new THREE.Mesh(quad(), new THREE.RawShaderMaterial({ ...blend, vertexShader, fragmentShader, uniforms }));
    mesh.frustumCulled = false; mesh.renderOrder = at; mesh.visible = false; S.overlay.add(mesh); return mesh;
  }
  function stroke(S, tint, at, halo) {
    const dark = lum(tint) < .25;
    const u = { a: { value: new THREE.Vector2() }, b: { value: new THREE.Vector2() }, w: { value: 2 }, round: { value: 0 }, c: { value: rgb(tint) }, k: { value: 1 }, px: { value: 1 },
      back: { value: new THREE.Vector4(dark ? 1 : 0, dark ? 1 : 0, dark ? 1 : 0, halo) } };
    const vert = VS + `uniform vec2 a, b; uniform float w, px; out vec2 p; out float len;
      void main(){ vec2 d=b-a; len=length(d); vec2 e=len>1e-3?d/len:vec2(1.,0.), n=vec2(-e.y,e.x); float r=w*.5+11.+px*2.; p=vec2(mix(-r,len+r,position.x+.5), position.y*2.*r); gl_Position=projectionMatrix*viewMatrix*vec4(a+e*p.x+n*p.y,0.,1.); }`;
    const frag = `precision highp float; in vec2 p; in float len; out vec4 o; uniform float w, k, px, round, under; uniform vec3 c; uniform vec4 back;
      void main(){ vec2 q=vec2(max(max(-p.x,p.x-len),0.), p.y); float d=round>.5?length(q)-w*.5:max(abs(p.y)-w*.5, max(-p.x,p.x-len));
        if(under>.5){ float s=max(length(vec2(q.x,max(abs(p.y)-w*.5,0.))),0.); float a=back.a*exp(-s*s/22.)*k; o=vec4(back.rgb*a,a); return; }
        float a=clamp(.5-d/px,0.,1.)*k; o=vec4(c*a,a); }`;
    const low = sheet(S, vert, frag, { ...u, under: { value: 1 } }, at - .05), core = sheet(S, vert, frag, { ...u, under: { value: 0 } }, at);
    return {
      set(x0, y0, x1, y1, width, k = 1, round = false) {
        u.a.value.set(x0, y0); u.b.value.set(x1, y1); u.w.value = Math.max(width, 1.25 * px()); u.px.value = px(); u.k.value = k; u.round.value = round ? 1 : 0;
        core.visible = k > .003; low.visible = k > .003 && halo > 0;
      },
      tint(t) { u.c.value.copy(rgb(t)); },
      hide() { core.visible = low.visible = false; },
    };
  }

  // ---- type with a soft knock-out: the same words once more, blurred, in the contrasting tone ----
  function words(S, text, opts, at, halo) {
    const main = ctx.text(text, opts); S.overlay.add(main); main.mesh.renderOrder = at + .02;
    const under = halo > 0 ? ctx.text(text, { ...opts, color: lum(opts.color) < .25 ? '#ffffff' : '#000000' }) : null;
    if (under) { S.overlay.add(under); under.mesh.renderOrder = at + .01; }
    let now = text, key = null;
    const report = box => { if (key !== null && (globalThis.__cinemaLabels || {})[key]) globalThis.__cinemaLabels[key] = null; key = null; if (box) { key = now; (globalThis.__cinemaLabels ||= {})[key] = { box, ink: lum(opts.color), size: opts.size }; } };
    const api = {
      main,
      set(t) { if (t === now) return; report(null); now = t; main.set(t); under?.set(t); },
      // q: how far the words have risen; leave: 0..1 fade away
      put(x, y, rot, scale, q, leave = 0) {
        for (const b of [main, under]) if (b) { b.x = x; b.y = y; b.rotation = rot; b.scale = scale; }
        main.alpha = 1 - leave; main.show(q, { style: 'rise', by: 'word', stagger: .3 }); if (q <= 0) main.alpha = 0;
        if (under) { under.alpha = q > 0 ? (1 - leave) * smooth(q) : 0; under.animate((g, m) => { m.blur = 7; m.alpha = Math.min(1, halo * 1.6); }); }
      },
      report,
      hide() { main.show(0); if (under) under.show(0); report(null); },
    };
    main.show(0); under?.show(0); return api;
  }
  // cap height and line count decide how far the words stand off a line
  const tall = (t, size) => (t.lines.length - 1) * size * 1.12 + size * .76;
  const aabb = (w, h, rot) => [Math.abs(Math.cos(rot)) * w / 2 + Math.abs(Math.sin(rot)) * h / 2, Math.abs(Math.sin(rot)) * w / 2 + Math.abs(Math.cos(rot)) * h / 2];

  // ---- measure: a line grows between two points of the world, the words run along it ----
  function measure(S, { from, to, text = '', color: tint, side = 1, offset = 0, gap = 13, size = 30, font = 'textMed', width = 2.2, ends = 'tick', tick = 22, grow = 'from', angle = 'line', at = .5, halo = .5 } = {}) {
    const ink = tint || S.pal.ink, z = order(S), h = Math.min(halo, .55);
    const line = stroke(S, ink, z, h), rest = stroke(S, ink, z, h), capA = [stroke(S, ink, z, h), stroke(S, ink, z, h)], capB = [stroke(S, ink, z, h), stroke(S, ink, z, h)], wit = [stroke(S, ink, z, h * .6), stroke(S, ink, z, h * .6)];
    const all = [line, rest, ...capA, ...capB, ...wit];
    const first = typeof text === 'function' ? ' ' : String(text), label = words(S, first, { font, size, color: ink, align: 'center', valign: 'middle', leading: 1.12 }, z, halo);
    const hide = () => { all.forEach(s => s.hide()); label.hide(); };
    const A = V(), B = V();
    function cap([s0, s1], x, y, dx, dy, k, dir, hidden) {   // dx, dy: unit vector of the line; dir: +1 at the start, -1 at the end
      const nx = -dy, ny = dx;
      if (k <= 0 || ends === 'none' || hidden) { s0.hide(); s1.hide(); return; }
      if (ends === 'arrow') { const L = 19 * k, H = 6 * k; s0.set(x, y, x + dx * dir * L + nx * H, y + dy * dir * L + ny * H, width, 1, true); s1.set(x, y, x + dx * dir * L - nx * H, y + dy * dir * L - ny * H, width, 1, true); }
      else if (ends === 'dot') { s0.set(x, y, x, y, width * 4.2 * k, 1, true); s1.hide(); }
      else { const l = tick / 2 * k; s0.set(x - nx * l, y - ny * l, x + nx * l, y + ny * l, width); s1.hide(); }
    }
    return {
      text: label.main, hide,
      update(state, progress = 1, leave = 0) {
        const p = clamp(progress), wa = world(from), a0 = wa && A.copy(wa), wb = world(to), b0 = wb && B.copy(wb);
        const a = a0 && project(S, A), b = b0 && project(S, B);
        if (p <= 0 || leave >= 1 || !a || !b) return hide();
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 3) return hide();
        const dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
        // side +1: to the left of someone walking from `from` to `to`. Words ('above', ...) choose the sign from the screen.
        let s = typeof side === 'number' ? Math.sign(side) || 1 : side === 'above' ? (-dx <= 0 ? 1 : -1) : side === 'below' ? (-dx > 0 ? 1 : -1) : side === 'left' ? (dy <= 0 ? 1 : -1) : (dy > 0 ? 1 : -1);
        const nx = dy * s, ny = -dx * s;
        const x0 = a[0] + nx * offset, y0 = a[1] + ny * offset, x1 = b[0] + nx * offset, y1 = b[1] + ny * offset, fade = 1 - leave;
        const g = glide(part(p, .05, .65)), t0 = grow === 'mid' ? .5 - g / 2 : 0, t1 = grow === 'mid' ? .5 + g / 2 : g;
        const at_ = t => [lerp(x0, x1, t), lerp(y0, y1, t)], [sx, sy] = at_(t0), [ex, ey] = at_(t1);
        // the line stops short of the caption block and goes on behind it, so it never strikes through the headline
        const cut = S.captionBox && inside(sx, sy, ex, ey, S.captionBox);
        if (cut) {
          const mid = (cut[0] + cut[1]) / 2, half = (cut[1] - cut[0]) / 2 * smooth(S.captionVis ?? 1), u0 = mid - half, u1 = mid + half;
          line.set(sx, sy, lerp(sx, ex, u0), lerp(sy, ey, u0), width, g > 0 && u0 > .002 ? fade : 0);
          rest.set(lerp(sx, ex, u1), lerp(sy, ey, u1), ex, ey, width, g > 0 && u1 < .998 ? fade : 0);
        } else { line.set(sx, sy, ex, ey, width, g > 0 ? fade : 0); rest.hide(); }
        const covered = (x, y) => S.captionBox && (S.captionVis ?? 1) > .5 && x > S.captionBox[0] && x < S.captionBox[2] && y > S.captionBox[1] && y < S.captionBox[3];
        const kA = out(part(p, 0, .14)), kB = out(part(p, .55, .72));
        cap(capA, grow === 'mid' ? sx : x0, grow === 'mid' ? sy : y0, dx, dy, grow === 'mid' ? out(part(p, .1, .25)) : kA, 1, covered(x0, y0));
        cap(capB, grow === 'mid' ? ex : x1, grow === 'mid' ? ey : y1, dx, dy, grow === 'mid' ? out(part(p, .1, .25)) : kB, -1, covered(x1, y1));
        if (Math.abs(offset) > 14) {   // thin extension lines from the object out to the dimension line
          const o = Math.sign(offset);
          [[a, kA, wit[0]], [b, kB, wit[1]]].forEach(([q, k, w]) => { const l0 = 9, l1 = Math.abs(offset) + 11; w.set(q[0] + nx * o * l0, q[1] + ny * o * l0, q[0] + nx * o * lerp(l0, l1, k), q[1] + ny * o * lerp(l0, l1, k), width * .6, k > 0 ? fade * .85 : 0); });
        } else wit.forEach(w => w.hide());
        if (typeof text === 'function') label.set(String(text(A.distanceTo(B), p)));
        const t = label.main; let rot = 0;
        // never upside down; the turning point sits at 12 degrees past vertical, so upright measures keep reading bottom to top
        if (angle === 'line') { rot = Math.atan2(dy, dx); const lim = Math.PI * 13 / 30; if (rot > lim) rot -= Math.PI; else if (rot <= lim - Math.PI) rot += Math.PI; }
        const tw = t.width, th = tall(t, size), ux = Math.cos(rot), uy = Math.sin(rot);
        const e = Math.abs(nx * ux + ny * uy) * tw / 2 + Math.abs(-nx * uy + ny * ux) * th / 2;
        let cx = lerp(x0, x1, at) + nx * (width / 2 + gap + e), cy = lerp(y0, y1, at) + ny * (width / 2 + gap + e);
        const [hx, hy] = aabb(tw, th, rot), box = S.captionBox;
        if (box) {   // slide along the line out of the caption block, never to the other side
          let lo = -1e9, hi = 1e9;
          for (const [c, d, m0, m1] of [[cx, dx, box[0] - hx, box[2] + hx], [cy, dy, box[1] - hy, box[3] + hy]]) {
            if (Math.abs(d) < 1e-4) { if (c <= m0 || c >= m1) { lo = 1; hi = -1; } continue; }
            const u = (m0 - c) / d, v = (m1 - c) / d; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v));
          }
          if (lo < 0 && hi > 0) { const m = (hi < -lo ? hi + 4 : lo - 4) * smooth(S.captionVis ?? 1); cx += dx * m; cy += dy * m; }
        }
        cx = clamp2(cx, 40 + hx, 1880 - hx); cy = clamp2(cy, 32 + hy, 1048 - hy);
        const q = smooth(part(p, .42, 1));
        label.put(cx, cy, rot, 1, q, leave);
        label.report(q > .6 && leave < .4 ? [cx - hx, cy - hy, cx + hx, cy + hy] : null);
      },
    };
  }
  // the stretch [u0, u1] of a segment that lies inside a box, or null
  function inside(x0, y0, x1, y1, box) {
    let lo = 0, hi = 1;
    for (const [c, d, m0, m1] of [[x0, x1 - x0, box[0], box[2]], [y0, y1 - y0, box[1], box[3]]]) {
      if (Math.abs(d) < 1e-4) { if (c <= m0 || c >= m1) return null; continue; }
      const u = (m0 - c) / d, v = (m1 - c) / d; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v));
    }
    return lo < hi ? [lo, hi] : null;
  }
  function clamp2(v, a, b) { return a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)); }

  // ---- note: a paper strip that unrolls from a pin ----
  function strip(S, paper, at) {
    const u = { r: { value: new THREE.Vector4() }, open: { value: 0 }, dir: { value: 1 }, k: { value: 1 }, px: { value: 1 }, c: { value: rgb(paper) } };
    const mesh = sheet(S, VS + `uniform vec4 r; out vec2 q; void main(){ vec2 m=vec2(56.); q=mix(-m, r.zw+m, position.xy+.5); gl_Position=projectionMatrix*viewMatrix*vec4(r.xy+q,0.,1.); }`,
      `precision highp float; in vec2 q; out vec4 o; uniform vec4 r; uniform float open, dir, k, px; uniform vec3 c;
      float hash(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
      float bx(vec2 p, vec2 a, vec2 b){ vec2 d=max(a-p,p-b); return length(max(d,0.))+min(max(d.x,d.y),0.); }
      void main(){ float W=r.z, H=r.w, u=dir>0.?q.x:W-q.x, L=open*W; vec2 s=vec2(u,q.y);
        float R=min(H*.2,13.)*(1.-smoothstep(.72,1.,open))*smoothstep(0.,.04,open);
        // the shadow lies under the flat paper and further out under the roll, which stands off the ground
        vec2 off=vec2(5.*dir,10.); vec2 sh=vec2(u-off.x*dir, q.y-off.y);
        float a=.20*(1.-smoothstep(-12.,20.,bx(sh,vec2(0.),vec2(L,H))))+.12*(1.-smoothstep(-2.,5.,bx(vec2(u-2.*dir,q.y-3.),vec2(0.),vec2(L,H))));
        a=max(a, .34*step(.5,R)*(1.-smoothstep(-6.,18.,bx(vec2(u-9.*dir,q.y-15.),vec2(L-R,2.),vec2(L+R,H)))));
        vec3 col=vec3(0.); a*=k*step(.001,open);
        float flatA=clamp(.5-bx(s,vec2(0.),vec2(L,H))/px,0.,1.)*step(.001,open);
        float g=(vn(q*.9)-.5)*.035+(vn(q*vec2(.11,.5))-.5)*.022;
        vec3 pc=c*(1.+g)*(1.-.035*smoothstep(.55,1.,q.y/H))*(1.+.03*(1.-smoothstep(0.,2.5,q.y)));
        pc*=1.-.16*step(.5,R)*smoothstep(L-R*3.2,L-R,u);   // the roll shades the paper just behind it
        col=col*(1.-flatA)+pc*flatA*k; a=a*(1.-flatA*k)+flatA*k;
        if(R>.5){ float t=(u-L)/R, m=clamp(.5-bx(s,vec2(L-R,-1.5),vec2(L+R,H+1.5))/px,0.,1.)*k; float round=sqrt(max(0.,1.-t*t));
          vec3 rc=c*(.60+.38*round+.12*exp(-14.*(t*dir+.3)*(t*dir+.3)))*(1.+g);
          col=col*(1.-m)+rc*m; a=a*(1.-m)+m; }
        o=vec4(col,a); }`, u, at);
    return {
      set(x, y, w, h, open, dir, k) { u.r.value.set(x, y, w, h); u.open.value = open; u.dir.value = dir; u.k.value = k; u.px.value = px(); mesh.visible = open > 0 && k > 0; },
      hide() { mesh.visible = false; },
    };
  }
  // the narrowest measure that needs no extra line: no lone word on the second line of a strip
  function balanced(text, opts, max) {
    const t = ctx.text(text, { ...opts, maxWidth: max }), n = t.lines.length; let lo = max / 4, hi = Math.min(max, t.width + 1);
    if (n > 1) for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; t.o.maxWidth = m; t.text = null; t.set(text); if (t.lines.length > n || t.width > m) lo = m; else hi = m; }
    t.dispose(); return n > 1 ? hi : max;
  }
  function note(S, text, { at, side = 'right', reach = 84, rise = 72, size = 28, font = 'textMed', ink = '#1b1b1d', paper = '#f3efe5', pin = 'dot', maxWidth = 440 } = {}) {
    const z = order(S), dir = side === 'left' ? -1 : 1;
    const thread = stroke(S, paper, z - .1, .5), bead = stroke(S, paper, z - .04, .6), core = stroke(S, ink, z - .03, 0);
    const opts = { font, size, color: ink, align: 'left', valign: 'middle', leading: 1.18 };
    const body = strip(S, paper, z), label = words(S, String(text), { ...opts, maxWidth: balanced(String(text), opts, maxWidth) }, z, 0);
    const hide = () => { thread.hide(); bead.hide(); core.hide(); body.hide(); label.hide(); };
    return {
      text: label.main, hide,
      update(state, progress = 1, leave = 0) {
        const p = clamp(progress), P = project(S, at), fade = 1 - leave; if (p <= 0 || leave >= 1 || !P) return hide();
        const t = label.main, padX = Math.round(size * .7), w = t.width + padX * 2, h = (t.lines.length - 1) * size * 1.18 + size * 1.95;
        const edge = v => [clamp2(v[0], 44, 1876 - w), clamp2(v[1], 36, 1044 - h)];
        let [x, y] = edge([P[0] + dir * reach - (dir < 0 ? w : 0), P[1] - rise - h / 2]);
        const box = S.captionBox;
        if (box && x < box[2] && x + w > box[0] && y < box[3] + 14 && y + h > box[1]) {   // below the caption if there is room, else beside it
          const v = smooth(S.captionVis ?? 1);
          if (box[3] + 16 + h < 1044) y = lerp(y, box[3] + 16, v); else x = lerp(x, box[2] + 16, v);
        }
        // the thread ends on the strip's near end; when the strip has been pushed over the pin, on its upper or lower edge
        const inside = smooth(clamp(Math.min(P[0] - x, x + w - P[0]) / 40)), mid = y + h / 2;
        const tx = clamp2(P[0], x, x + w), ty = lerp(mid, P[1] > mid ? y + h : y, inside);
        const land = out(part(p, 0, .16)), run = glide(part(p, .08, .34)), open = glide(part(p, .3, .74));
        thread.set(P[0], P[1], lerp(P[0], tx, run), lerp(P[1], ty, run), 1.7, run > 0 ? fade : 0);
        const r = lerp(2.1, 1, land);
        if (pin === 'none') { bead.hide(); core.hide(); }
        else if (pin === 'pin') {   // a drawing pin seen a little from the side
          bead.set(P[0], P[1] - 1, P[0], P[1] - 1, 17 * r, fade * land, true); core.set(P[0] - 1.5, P[1] - 2.5, P[0] - 1.5, P[1] - 2.5, 7 * r, fade * land, true);
        } else { bead.set(P[0], P[1], P[0], P[1], 13 * r, fade * land, true); core.set(P[0], P[1], P[0], P[1], 6 * r, fade * land, true); }
        body.set(x, y, w, h, open, dir, fade);
        const q = smooth(part(p, .66, 1));
        label.put(x + padX, y + h / 2, 0, 1, q, leave);
        label.report(q > .6 && leave < .4 ? [x, y, x + w, y + h] : null);
      },
    };
  }

  // ---- frame: printer's crop marks that close in on a thing ----
  const samples = new WeakMap();
  function cloud(geo) {   // a few hundred vertices are enough to find the outline of a mesh
    let s = samples.get(geo); if (s) return s; const a = geo.attributes.position, n = a.count, step = Math.max(1, Math.floor(n / 700)); s = [];
    for (let i = 0; i < n; i += step) s.push(a.getX(i), a.getY(i), a.getZ(i)); samples.set(geo, s); return s;
  }
  const M = new THREE.Matrix4(), I = new THREE.Matrix4(), P3 = V();
  // screen rectangle of a mesh, group, Box3 or function returning one of them; null when any part is behind the camera
  function outline(S, target) {
    const t = typeof target === 'function' ? target() : target; if (!t) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, lost = false;
    const c = S.camera, take = v => { v.applyMatrix4(c.matrixWorldInverse); if (v.z > -c.near) { lost = true; return; } v.applyMatrix4(c.projectionMatrix); const [x, y] = view.fromClip(v.x, v.y); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
    if (t.isBox3) { if (t.isEmpty()) return null; for (let k = 0; k < 8; k++) take(P3.set(k & 1 ? t.max.x : t.min.x, k & 2 ? t.max.y : t.min.y, k & 4 ? t.max.z : t.min.z)); }
    else {
      t.updateWorldMatrix(true, true);
      t.traverseVisible(o => {
        if (!o.isMesh || !o.geometry?.attributes.position) return; const s = cloud(o.geometry), many = o.isInstancedMesh ? Math.min(o.count, 200) : 1;
        for (let j = 0; j < many; j++) { if (o.isInstancedMesh) { o.getMatrixAt(j, I); M.multiplyMatrices(o.matrixWorld, I); } else M.copy(o.matrixWorld);
          const step = o.isInstancedMesh ? 3 * Math.max(1, Math.floor(s.length / 3 / 24)) : 3; for (let i = 0; i < s.length; i += step) take(P3.set(s[i], s[i + 1], s[i + 2]).applyMatrix4(M)); }
      });
    }
    return lost || x1 < x0 ? null : [x0, y0, x1, y1];
  }
  function frame(S, target, { color: tint, pad = 20, len = 38, width = 2, gap = 9, from = 110, text = '', size = 28, font = 'mono', halo = .45 } = {}) {
    const ink = tint || S.pal.ink, z = order(S), lines = Array.from({ length: 8 }, () => stroke(S, ink, z, halo));
    const slug = text ? words(S, String(text), { font, size, color: ink, align: 'center', valign: 'middle' }, z, halo) : null;
    const hide = () => { lines.forEach(l => l.hide()); slug?.hide(); };
    return {
      text: slug?.main, hide, box: () => outline(S, target),
      update(state, progress = 1, leave = 0) {
        const p = clamp(progress), b = p > 0 && leave < 1 && outline(S, target); if (!b) return hide();
        const k = out(part(p, 0, .7)), far = pad + from * (1 - k), alpha = smooth(part(p, 0, .25)) * (1 - leave), drawn = out(part(p, 0, .5));
        const X0 = b[0] - far, X1 = b[2] + far, Y0 = b[1] - far, Y1 = b[3] + far;
        [[X0, Y0, -1, -1], [X1, Y0, 1, -1], [X0, Y1, -1, 1], [X1, Y1, 1, 1]].forEach(([x, y, sx, sy], i) => {
          // trim marks stand outside the corner and are drawn from their outer end inwards
          const end = gap + len, stop = lerp(end, gap, drawn);
          lines[i * 2].set(x + sx * end, y, x + sx * stop, y, width, alpha); lines[i * 2 + 1].set(x, y + sy * end, x, y + sy * stop, width, alpha);
        });
        if (slug) {
          const q = smooth(part(p, .55, 1)), t = slug.main, cx = clamp2((b[0] + b[2]) / 2, 40 + t.width / 2, 1880 - t.width / 2), cy = clamp2(b[3] + pad + gap + len + size * .7, 40, 1048);
          slug.put(cx, cy, 0, 1, q, leave); slug.report(q > .6 && leave < .4 ? [cx - t.width / 2, cy - size * .5, cx + t.width / 2, cy + size * .5] : null);
        }
      },
    };
  }

  // ---- fly: a headline number shrinks into the world and stays there at the world's scale ----
  function fly(S, text, { from = [960, 560], to, height = .5, size = 240, font = 'display', color: tint, hold = .38, arc = 70, stem = 56, halo = .3 } = {}) {
    const ink = tint || S.pal.ink, z = order(S);
    // the type has no mipmaps: keep a copy every factor of two, and show the one nearest above the size on screen
    const sizes = [size]; while (sizes[sizes.length - 1] > 28) sizes.push(sizes[sizes.length - 1] / 2);
    const copies = sizes.map(s => words(S, String(text), { font, size: s, color: ink, align: 'center', valign: 'base' }, z, halo));
    const bead = stroke(S, ink, z, halo), post = stroke(S, ink, z, halo);
    const hide = () => { copies.forEach(c => c.hide()); bead.hide(); post.hide(); };
    return {
      text: copies[0].main, hide,
      update(state, progress = 1, leave = 0) {
        const p = clamp(progress), E = p > 0 && leave < 1 && project(S, to); if (p <= 0 || leave >= 1) return hide();
        const k = glide(part(p, hold, 1)); if (!E && k > 0) return hide();
        // font size that makes the capitals `height` world units tall at that distance
        const end = E ? height / .72 * view.h / (2 * Math.tan(THREE.MathUtils.degToRad(S.camera.fov) / 2) * E[2]) : size;
        const s = Math.exp(lerp(Math.log(size), Math.log(Math.max(2, end)), k));
        // where it lands it stands `stem` units above its point (less when seen from far), and never leaves the frame
        const lift = stem * clamp(end / 60), half = copies[0].main.width * end / size / 2;
        const tx = E ? clamp2(E[0], 40 + half, 1880 - half) : from[0], ty = E ? clamp2(E[1] - lift - end * .04, 32 + end * .74, 1048) : 0;
        const x = lerp(from[0], tx, k), y = lerp(from[1] + size * .36, ty, k) - Math.sin(Math.PI * k) * arc;
        let i = 0; while (i + 1 < sizes.length && sizes[i + 1] >= s) i++;
        const q = smooth(part(p, 0, hold * .6));
        copies.forEach((c, j) => { if (j !== i) c.hide(); });
        copies[i].put(x, y, 0, s / sizes[i], q, leave);
        const w = copies[i].main.width * s / sizes[i] / 2;
        copies[i].report(q > .6 && leave < .4 ? [x - w, y - s * .74, x + w, y + s * .04] : null);
        const land = out(part(k, .8, 1));
        const foot = E && ty + end * .14;
        if (stem && E && land > 0 && E[1] - foot > 6) { post.set(E[0], E[1], E[0], lerp(E[1], foot, land), 1.7, 1 - leave); bead.set(E[0], E[1], E[0], E[1], 9 * land, 1 - leave, true); } else { post.hide(); bead.hide(); }
      },
    };
  }

  // ---- pages: many sheets that write themselves ----
  // One atlas: red = ink, green = the moment this spot is written (line after line, left to right), found from the drawing itself.
  function atlas(draws, { px: pw = 512, aspect = 1.4 } = {}) {
    const ph = Math.round(pw * aspect), cols = Math.ceil(Math.sqrt(draws.length * aspect)), rows = Math.ceil(draws.length / cols), W_ = cols * pw, H_ = rows * ph, data = new Uint8Array(W_ * H_ * 4);
    const c = document.createElement('canvas'); c.width = pw; c.height = ph; const g = c.getContext('2d', { willReadFrequently: true });
    const F = { display: [300, 'Unb'], displayBold: [800, 'Unb'], text: [400, 'Geist'], textMed: [500, 'Geist'], textBold: [650, 'Geist'], mono: [400, 'GeistMono'], monoMed: [500, 'GeistMono'], anton: [400, 'Anton'], serif: [400, 'Newsreader'] };
    const font = (name, size) => { const [wt, fam] = F[name] || F.text; return wt + ' ' + size + 'px "' + fam + '", Arial, sans-serif'; };
    draws.forEach((draw, n) => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, pw, ph); g.fillStyle = g.strokeStyle = '#000'; g.textBaseline = 'alphabetic'; draw(g, pw, ph, font, n);
      const d = g.getImageData(0, 0, pw, ph).data, ink = i => 255 - (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
      const bands = []; let cur = null, blank = 9;
      for (let y = 0; y < ph; y++) {
        let a = pw, b = -1; for (let x = 0; x < pw; x++) if (ink(y * pw + x) > 40) { a = Math.min(a, x); b = x; }
        if (b < 0) { blank++; continue; }
        if (!cur || blank > 2) bands.push(cur = { y0: y, y1: y, a, b }); else { cur.y1 = y; cur.a = Math.min(cur.a, a); cur.b = Math.max(cur.b, b); } blank = 0;
      }
      // a line takes time in proportion to its length; a short rest between lines
      const total = bands.reduce((s, l) => s + (l.b - l.a) + pw * .08, 0) || 1; let t = 0;
      bands.forEach(l => { l.t0 = t / total; t += l.b - l.a; l.t1 = t / total; t += pw * .08; });
      const ox = (n % cols) * pw, oy = Math.floor(n / cols) * ph; let j = 0;
      for (let y = 0; y < ph; y++) {
        while (j < bands.length - 1 && y > (bands[j].y1 + bands[j + 1].y0) / 2) j++;
        const l = bands[j];
        for (let x = 0; x < pw; x++) {
          const o = ((H_ - 1 - (oy + y)) * W_ + ox + x) * 4, when = l ? lerp(l.t0, l.t1, clamp((x - l.a) / Math.max(1, l.b - l.a))) : 0;
          data[o] = ink(y * pw + x); data[o + 1] = Math.round(when * 250); data[o + 3] = 255;
        }
      }
    });
    const tex = new THREE.DataTexture(data, W_, H_); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
    return { tex, cols, rows };
  }
  // draws: [(g, w, h, font, kind) => paint black on white]. places: [[x, y, z, rotY?, page?]], centre of each sheet.
  // With `raw` (kit's shader maker) the sheets take the scene's light; without it they are flat paper in linear light.
  function pages(S, draws, { places = [[0, 0, 0]], size = [1, 1.4], px: pw = 512, paper = '#f3efe6', ink = '#1c1b1f', late, spread = .6, glow = 0 } = {}) {
    const [w, h] = size, n = places.length, A = atlas(draws, { px: pw, aspect: h / w });
    const geo = new THREE.PlaneGeometry(w, h);
    geo.setAttribute('aPage', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => places[i][4] ?? i % draws.length), 1));
    geo.setAttribute('aLate', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => clamp(late ? late(i) : ((i * .618034) % 1))), 1));
    const uniforms = { map: { value: A.tex }, grid: { value: new THREE.Vector2(A.cols, A.rows) }, write: { value: 0 }, spread: { value: spread }, base: { value: color(paper) }, inkC: { value: color(ink) }, glow: { value: glow } };
    const vertex = `precision highp float; in vec3 position; in vec2 uv; in mat4 instanceMatrix; in float aPage, aLate; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float write, spread; uniform vec2 grid;
      out vec3 wp, wn; out vec2 suv, auv; out float done;
      void main(){ mat4 m=modelMatrix*instanceMatrix; vec4 q=m*vec4(position,1.); wp=q.xyz; wn=normalize(mat3(m)*vec3(0.,0.,1.)); suv=uv;
        float col=mod(aPage,grid.x), row=floor(aPage/grid.x); auv=vec2((col+uv.x)/grid.x, (grid.y-1.-row+uv.y)/grid.y); done=clamp(write*(1.+spread)-aLate*spread,0.,1.)*1.03; gl_Position=projectionMatrix*viewMatrix*q; }`;
    const read = `in vec3 wp, wn; in vec2 suv, auv; in float done; out vec4 o; uniform sampler2D map; uniform vec3 base, inkC; uniform float glow;
      vec3 page(){ vec4 t=texture(map,auv); float k=gl_FrontFacing?t.r*smoothstep(t.g*.98,t.g*.98+.012,done-.001)*step(.001,done):0.; return mix(base,inkC,k); }`;
    const mat = raw
      ? raw(S, read + `void main(){ vec3 nn=normalize(wn); if(!gl_FrontFacing) nn=-nn; micro=0.; thin=.3; vec3 ink=page()/max(base,vec3(.01)); thinC=inversesqrt(max(ink,vec3(.006))); Grain s=grain(dFibre,vec2(.05,1.2)); vec3 c=surf(base*ink*(1.+.13*s.h+.06*s.b),.86,0.,bump(nn,s.g,.2),wp,glow); o=vec4(fogged(c,wp),1.); }`, uniforms, { side: THREE.DoubleSide }, vertex)
      : new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms, vertexShader: vertex, fragmentShader: 'precision highp float;\n' + read + 'void main(){ o=vec4(page()*(1.+glow),1.); }' });
    if (raw) mat.userData.own = true;
    const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.frustumCulled = false; const d = new THREE.Object3D();
    places.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(0, p[3] ?? 0, 0); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); });
    S.world.add(mesh);
    return { mesh, material: mat, texture: A.tex, write(k) { uniforms.write.value = clamp(k); }, set(o) { if (o.glow !== undefined) uniforms.glow.value = o.glow; } };
  }

  return { measure, note, frame, fly, pages };
}
