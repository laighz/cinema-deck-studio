// Things that fall, hit, roll and pile up. The whole motion is computed once, when the scene is built, with fixed small steps, and
// then only read out: a beat can be opened directly, stepped backward and stopped, and every showing is the same.
// Every body is rigid: a ball, or a box with rounded edges that carries feeler balls in its corners and along its long sides. The
// feelers of one body meet the box of the other. Contacts push along the shortest way out and rub sideways, so stacks stand, cases
// tip over an edge and balls roll. The function is written into the deck as text: no imports, no names from outside.

// bodies: [{ size: [w, h, d], round, at: [x, y, z] (centre), quat, v, spin, when }]; solids: [{ box: [[cx, cy, cz], [hx, hy, hz]], rotY, belt: [vx, vy, vz],
// from, until }] or { plane: [nx, ny, nz, distance] }. Returns { frames, fps, count, data (7 numbers per body and frame), hits, at(t, i, out) }
export function cinemaTumble(bodies, solids = [], { seconds = 8, fps = 30, gravity = 9.81, friction = .5, bounce = .12, roll = .6, substeps = 8, floor = 0, wait = true } = {}) {
  const n = bodies.length, X = new Float64Array(n * 3), Q = new Float64Array(n * 4), U = new Float64Array(n * 3), W = new Float64Array(n * 3), PX = new Float64Array(n * 3), PQ = new Float64Array(n * 4), IM = new Float64Array(n), II = new Float64Array(n * 3);
  const R = new Float64Array(n), reach = new Float64Array(n), balls = [], start = new Int32Array(n + 1), still = new Int32Array(n), asleep = new Uint8Array(n), hits = [], landed = new Uint8Array(n), cap = new Float64Array(n), whirl = new Float64Array(n), H = new Float64Array(n * 3);   // H: half size of the box inside the rounding
  bodies.forEach((b, i) => {
    const [w, h, d] = b.size, m = w * h * d * (b.round ? .52 : 1), r = b.round ? (w + h + d) / 6 : Math.min(w, h, d) / 2, C = b.round ? [[0, 0, 0]] : [];
    if (!b.round) { const axis = q => { const k = q - 2 * r < r * .02 ? 1 : q / r > 5.5 ? 3 : 2; return Array.from({ length: k }, (_, j) => k === 1 ? 0 : (j / (k - 1) - .5) * (q - 2 * r)); }; for (const x of axis(w)) for (const y of axis(h)) for (const z of axis(d)) C.push([x, y, z]); H.set([w / 2 - r, h / 2 - r, d / 2 - r], i * 3); }
    start[i] = balls.length; for (const c of C) balls.push(c); R[i] = r; reach[i] = Math.max(...C.map(c => Math.hypot(...c))) + r; IM[i] = 1 / m;
    if (b.round) II.fill(1 / (.4 * m * r * r), i * 3, i * 3 + 3); else { II[i * 3] = 12 / (m * (h * h + d * d)); II[i * 3 + 1] = 12 / (m * (w * w + d * d)); II[i * 3 + 2] = 12 / (m * (w * w + h * h)); }
    X.set(b.at, i * 3); Q.set(b.quat || [0, 0, 0, 1], i * 4); U.set(b.v || [0, 0, 0], i * 3); W.set(b.spin || [0, 0, 0], i * 3);
  }); start[n] = balls.length;
  const S = solids.map(s => s.plane ? s : { ...s, c: Math.cos(s.rotY || 0), s: Math.sin(s.rotY || 0) }); if (floor !== null) S.push({ plane: [0, 1, 0, floor] });
  const B = new Float64Array(balls.length * 3), t3 = [0, 0, 0];
  const spinOf = (q, k, x, y, z, out) => { const a = q[k], b = q[k + 1], c = q[k + 2], w = q[k + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); out[0] = x + w * tx + b * tz - c * ty; out[1] = y + w * ty + c * tx - a * tz; out[2] = z + w * tz + a * ty - b * tx; };
  const back = (q, k, x, y, z, out) => { const a = -q[k], b = -q[k + 1], c = -q[k + 2], w = q[k + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); out[0] = x + w * tx + b * tz - c * ty; out[1] = y + w * ty + c * tx - a * tz; out[2] = z + w * tz + a * ty - b * tx; };
  const inv = (i, x, y, z, out) => { back(Q, i * 4, x, y, z, out); spinOf(Q, i * 4, out[0] * II[i * 3], out[1] * II[i * 3 + 1], out[2] * II[i * 3 + 2], out); };   // world inverse inertia times a vector
  const place = (i, q = Q, x = X, out = B) => { for (let k = start[i]; k < start[i + 1]; k++) { const c = balls[k]; spinOf(q, i * 4, c[0], c[1], c[2], t3); out[k * 3] = x[i * 3] + t3[0]; out[k * 3 + 1] = x[i * 3 + 1] + t3[1]; out[k * 3 + 2] = x[i * 3 + 2] + t3[2]; } };
  const fresh = (i, k) => { const c = balls[k]; spinOf(Q, i * 4, c[0], c[1], c[2], t3); B[k * 3] = X[i * 3] + t3[0]; B[k * 3 + 1] = X[i * 3 + 1] + t3[1]; B[k * 3 + 2] = X[i * 3 + 2] + t3[2]; };   // where ball k is now, after the pushes so far
  const turn = (i, x, y, z) => { const k = i * 4, a = Q[k], b = Q[k + 1], c = Q[k + 2], w = Q[k + 3]; let p = a + .5 * (x * w + y * c - z * b), q = b + .5 * (y * w + z * a - x * c), r = c + .5 * (z * w + x * b - y * a), s = w - .5 * (x * a + y * b + z * c); const l = 1 / Math.sqrt(p * p + q * q + r * r + s * s); Q[k] = p * l; Q[k + 1] = q * l; Q[k + 2] = r * l; Q[k + 3] = s * l; };
  const o1 = [0, 0, 0], o2 = [0, 0, 0], free = i => i >= 0 && !asleep[i];
  // inverse mass that a push along (nx, ny, nz) at the arm (rx, ry, rz) feels, and the push itself
  const feel = (i, rx, ry, rz, nx, ny, nz) => { if (!free(i)) return 0; const x = ry * nz - rz * ny, y = rz * nx - rx * nz, z = rx * ny - ry * nx; inv(i, x, y, z, o1); return IM[i] + x * o1[0] + y * o1[1] + z * o1[2]; };
  const push = (i, rx, ry, rz, x, y, z) => { if (!free(i)) return; X[i * 3] += x * IM[i]; X[i * 3 + 1] += y * IM[i]; X[i * 3 + 2] += z * IM[i]; inv(i, ry * z - rz * y, rz * x - rx * z, rx * y - ry * x, o2); turn(i, o2[0], o2[1], o2[2]); };
  const kick = (i, rx, ry, rz, x, y, z) => { if (!free(i)) return; U[i * 3] += x * IM[i]; U[i * 3 + 1] += y * IM[i]; U[i * 3 + 2] += z * IM[i]; inv(i, ry * z - rz * y, rz * x - rx * z, rx * y - ry * x, o2); W[i * 3] += o2[0]; W[i * 3 + 1] += o2[1]; W[i * 3 + 2] += o2[2]; };
  const at3 = (i, rx, ry, rz, out) => { if (i < 0) { out[0] = out[1] = out[2] = 0; return; } const a = W[i * 3], b = W[i * 3 + 1], c = W[i * 3 + 2]; out[0] = U[i * 3] + b * rz - c * ry; out[1] = U[i * 3 + 1] + c * rx - a * rz; out[2] = U[i * 3 + 2] + a * ry - b * rx; };
  const va = [0, 0, 0], vb = [0, 0, 0], done = [], step = 1 / 60, h = step / substeps; let time = 0;
  // one contact at (x, y, z) between body i and body j (j = -1: something solid that moves with `belt`); the normal points at i
  const slid = (i, rx, ry, rz, out) => { const k = i * 3, a = W[k] * h, b = W[k + 1] * h, c = W[k + 2] * h; if (asleep[i]) { out[0] = out[1] = out[2] = 0; return; } out[0] = X[k] - PX[k] + b * rz - c * ry; out[1] = X[k + 1] - PX[k + 1] + c * rx - a * rz; out[2] = X[k + 2] - PX[k + 2] + a * ry - b * rx; };
  const contact = (i, j, x, y, z, nx, ny, nz, deep, belt) => {
    const ax = x - X[i * 3], ay = y - X[i * 3 + 1], az = z - X[i * 3 + 2], bx = j < 0 ? 0 : x - X[j * 3], by = j < 0 ? 0 : y - X[j * 3 + 1], bz = j < 0 ? 0 : z - X[j * 3 + 2];
    at3(i, ax, ay, az, va); at3(j, bx, by, bz, vb); const before = (va[0] - vb[0]) * nx + (va[1] - vb[1]) * ny + (va[2] - vb[2]) * nz;
    const w = feel(i, ax, ay, az, nx, ny, nz) + feel(j, bx, by, bz, nx, ny, nz); if (!w) return; const f = Math.min(deep, Math.max(calm, -before * 1.2) * h) / w;   // overlaps are pressed apart gently, so nothing explodes
    slid(i, ax, ay, az, va); if (j >= 0) slid(j, bx, by, bz, vb); else { vb[0] = belt ? belt[0] * h : 0; vb[1] = belt ? belt[1] * h : 0; vb[2] = belt ? belt[2] * h : 0; }
    push(i, ax, ay, az, f * nx, f * ny, f * nz); if (j >= 0) push(j, bx, by, bz, -f * nx, -f * ny, -f * nz);
    // rubbing: how far the two surfaces slid along each other in this step, taken back as far as friction can
    let sx = va[0] - vb[0], sy = va[1] - vb[1], sz = va[2] - vb[2]; const along = sx * nx + sy * ny + sz * nz; sx -= along * nx; sy -= along * ny; sz -= along * nz; const s = Math.sqrt(sx * sx + sy * sy + sz * sz);
    if (s > 1e-9) { sx /= s; sy /= s; sz /= s; const wt = feel(i, ax, ay, az, sx, sy, sz) + feel(j, bx, by, bz, sx, sy, sz); if (wt) { const g = Math.min(s / wt, friction * f); push(i, ax, ay, az, -g * sx, -g * sy, -g * sz); if (j >= 0) push(j, bx, by, bz, g * sx, g * sy, g * sz); } }
    done.push([i, j, nx, ny, nz, ax, ay, az, bx, by, bz, before, belt ? Math.hypot(...belt) : 0]);
  };
  // the feelers of body i against the rounded box of body j
  const meet = (i, j) => { const rr = R[i] + R[j], hx = H[j * 3], hy = H[j * 3 + 1], hz = H[j * 3 + 2]; let any = false;
    for (let k = start[i]; k < start[i + 1]; k++) { if (any && !asleep[i]) fresh(i, k); const x = B[k * 3], y = B[k * 3 + 1], z = B[k * 3 + 2], dx = x - X[j * 3], dy = y - X[j * 3 + 1], dz = z - X[j * 3 + 2]; if (dx * dx + dy * dy + dz * dz > (reach[j] + R[i]) ** 2) continue;
      back(Q, j * 4, dx, dy, dz, t3); const lx = t3[0], ly = t3[1], lz = t3[2]; let nx = lx - Math.max(-hx, Math.min(hx, lx)), ny = ly - Math.max(-hy, Math.min(hy, ly)), nz = lz - Math.max(-hz, Math.min(hz, lz)), d = Math.sqrt(nx * nx + ny * ny + nz * nz); if (d >= rr) continue;
      if (d < 1e-9) { const a = hx - Math.abs(lx), b = hy - Math.abs(ly), g = hz - Math.abs(lz), m = Math.min(a, b, g); nx = m === a ? Math.sign(lx) || 1 : 0; ny = m === b && m !== a ? Math.sign(ly) || 1 : 0; nz = nx || ny ? 0 : Math.sign(lz) || 1; d = -m; } else { nx /= d; ny /= d; nz /= d; }
      spinOf(Q, j * 4, nx, ny, nz, t3); nx = t3[0]; ny = t3[1]; nz = t3[2]; const e = R[i] - (rr - d) * .5; contact(i, j, x - nx * e, y - ny * e, z - nz * e, nx, ny, nz, rr - d); any = true; }
    if (any) { if (!asleep[i]) place(i); if (!asleep[j]) place(j); } };
  const N = Math.round(seconds * fps), data = new Float32Array((N + 1) * n * 7), keep = f => { for (let i = 0; i < n; i++) { const o = (f * n + i) * 7; for (let k = 0; k < 3; k++) data[o + k] = X[i * 3 + k]; for (let k = 0; k < 4; k++) data[o + 3 + k] = Q[i * 4 + k]; } };
  const size = R.reduce((a, b) => a + b, 0) / Math.max(1, n), slow = .16 * Math.sqrt(gravity * size), calm = 1.1 * Math.sqrt(gravity * size), entered = new Float64Array(n).fill(Infinity);
  // a body comes in at its `when`; if its place is still taken it waits until there is room, like things that are poured
  const on = i => { if (entered[i] <= time) return true; const w = bodies[i].when || 0; if (time < w) return false; if (wait && w > 0) for (let j = 0; j < n; j++) if (entered[j] <= time && Math.hypot(X[i * 3] - X[j * 3], X[i * 3 + 1] - X[j * 3 + 1], X[i * 3 + 2] - X[j * 3 + 2]) < (reach[i] + reach[j]) * .8) return false; entered[i] = time; return true; }; keep(0);
  for (let i = 0; i < n; i++) place(i); let frame = 0;
  for (let tick = 0; frame < N; tick++) {
    // who can meet whom in this tick
    const act = []; for (let i = 0; i < n; i++) if (on(i)) act.push(i); const near = [];
    for (let a = 0; a < act.length; a++) { const i = act[a]; for (let b = a + 1; b < act.length; b++) { const j = act[b]; if (asleep[i] && asleep[j]) continue; const dx = X[i * 3] - X[j * 3], dy = X[i * 3 + 1] - X[j * 3 + 1], dz = X[i * 3 + 2] - X[j * 3 + 2], m = reach[i] + reach[j] + size * .25 + (Math.hypot(U[i * 3], U[i * 3 + 1], U[i * 3 + 2]) + Math.hypot(U[j * 3], U[j * 3 + 1], U[j * 3 + 2])) * step * 1.3; if (dx * dx + dy * dy + dz * dz < m * m) near.push(i, j); } }
    for (let u = 0; u < substeps; u++) {
      time += h; done.length = 0;
      for (const i of act) if (!asleep[i]) { U[i * 3 + 1] -= gravity * h; cap[i] = Math.hypot(U[i * 3], U[i * 3 + 1], U[i * 3 + 2]); whirl[i] = Math.hypot(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]) * reach[i]; for (let k = 0; k < 3; k++) { PX[i * 3 + k] = X[i * 3 + k]; X[i * 3 + k] += U[i * 3 + k] * h; } for (let k = 0; k < 4; k++) PQ[i * 4 + k] = Q[i * 4 + k]; turn(i, W[i * 3] * h, W[i * 3 + 1] * h, W[i * 3 + 2] * h); place(i); }
      for (let p = 0; p < near.length; p += 2) { const i = near[p], j = near[p + 1], dx = X[i * 3] - X[j * 3], dy = X[i * 3 + 1] - X[j * 3 + 1], dz = X[i * 3 + 2] - X[j * 3 + 2]; if (dx * dx + dy * dy + dz * dz >= (reach[i] + reach[j]) ** 2 || (asleep[i] && asleep[j])) continue; meet(i, j); if (!bodies[i].round || !bodies[j].round) meet(j, i); }
      for (const i of act) { if (asleep[i]) continue; for (const s of S) { if (time < (s.from || 0) || time > (s.until ?? 1e9)) continue; let hit = false;
        for (let k = start[i]; k < start[i + 1]; k++) { if (hit) fresh(i, k); const x = B[k * 3], y = B[k * 3 + 1], z = B[k * 3 + 2], r = R[i];
          if (s.plane) { const d = x * s.plane[0] + y * s.plane[1] + z * s.plane[2] - s.plane[3]; if (d < r) { contact(i, -1, x - s.plane[0] * d, y - s.plane[1] * d, z - s.plane[2] * d, s.plane[0], s.plane[1], s.plane[2], r - d, s.belt); hit = true; } continue; }
          const [c, e] = s.box, ox = x - c[0], oz = z - c[2], lx = ox * s.c - oz * s.s, ly = y - c[1], lz = ox * s.s + oz * s.c, qx = Math.max(-e[0], Math.min(e[0], lx)), qy = Math.max(-e[1], Math.min(e[1], ly)), qz = Math.max(-e[2], Math.min(e[2], lz)); let nx = lx - qx, ny = ly - qy, nz = lz - qz, d = Math.sqrt(nx * nx + ny * ny + nz * nz); if (d >= r) continue;
          if (d < 1e-9) { const a = e[0] - Math.abs(lx), b = e[1] - Math.abs(ly), g = e[2] - Math.abs(lz), m = Math.min(a, b, g); nx = m === a ? Math.sign(lx) || 1 : 0; ny = m === b && m !== a ? Math.sign(ly) || 1 : 0; nz = nx || ny ? 0 : Math.sign(lz) || 1; d = -m; } else { nx /= d; ny /= d; nz /= d; }
          { const gx = nx * s.c + nz * s.s, gz = -nx * s.s + nz * s.c; contact(i, -1, x - gx * d, y - ny * d, z - gz * d, gx, ny, gz, r - d, s.belt); } hit = true; } if (hit) place(i); } }
      for (const i of act) { if (asleep[i]) continue; for (let k = 0; k < 3; k++) U[i * 3 + k] = (X[i * 3 + k] - PX[i * 3 + k]) / h;
        const k = i * 4, a = -PQ[k], b = -PQ[k + 1], c = -PQ[k + 2], w = PQ[k + 3], p = Q[k], q = Q[k + 1], r = Q[k + 2], s = Q[k + 3], sg = (s * w - p * a - q * b - r * c) < 0 ? -2 / h : 2 / h; W[i * 3] = (s * a + p * w + q * c - r * b) * sg; W[i * 3 + 1] = (s * b - p * c + q * w + r * a) * sg; W[i * 3 + 2] = (s * c + p * b - q * a + r * w) * sg; }
      // nobody leaves a hit faster than the faster of the two came in: things that start inside each other part gently
      for (const c of done) { const i = c[0], j = c[1], top = Math.max(asleep[i] ? 0 : cap[i], j < 0 ? c[12] : asleep[j] ? 0 : cap[j]); if (!asleep[i]) cap[i] = Math.max(cap[i], top); if (j >= 0 && !asleep[j]) cap[j] = Math.max(cap[j], top); }
      // speed after the hit: no popping apart, a little bounce for hard ones
      for (const [i, j, nx, ny, nz, ax, ay, az, bx, by, bz, before] of done) { at3(i, ax, ay, az, va); at3(j, bx, by, bz, vb); const now = (va[0] - vb[0]) * nx + (va[1] - vb[1]) * ny + (va[2] - vb[2]) * nz, want = before < -4 * gravity * h ? -bounce * before : 0, w = feel(i, ax, ay, az, nx, ny, nz) + feel(j, bx, by, bz, nx, ny, nz);
        if (w && now !== want) { const f = (want - now) / w; if (now > want || now < 0) { kick(i, ax, ay, az, f * nx, f * ny, f * nz); if (j >= 0) kick(j, bx, by, bz, -f * nx, -f * ny, -f * nz); } }
        const drag = Math.exp(-roll * h * 4); for (const q of [i, j]) if (free(q)) { W[q * 3] *= drag; W[q * 3 + 1] *= drag; W[q * 3 + 2] *= drag; }
        if (before < -slow) { for (const q of [i, j]) if (q >= 0 && !landed[q]) { landed[q] = 1; hits.push({ t: time, i: q, v: -before }); } }
        if (before < -slow * .8 && j >= 0) { for (const q of [i, j]) if (asleep[q]) { asleep[q] = 0; still[q] = 0; } } }
      for (const c of done) for (let e = 0; e < 2; e++) { const i = c[e]; if (i < 0 || asleep[i]) continue; const v = Math.hypot(U[i * 3], U[i * 3 + 1], U[i * 3 + 2]), a = cap[i] + calm * .02, w = Math.hypot(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]) * reach[i], b = Math.max(whirl[i], a * 1.4); if (v > a) for (let k = 0; k < 3; k++) U[i * 3 + k] *= a / v; if (w > b) for (let k = 0; k < 3; k++) W[i * 3 + k] *= b / w; }
    }
    for (const i of act) { if (asleep[i]) continue; const v = Math.hypot(U[i * 3], U[i * 3 + 1], U[i * 3 + 2]) + Math.hypot(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]) * reach[i] * .6; still[i] = v < slow * .5 ? still[i] + 1 : 0; if (v < slow * .5) for (let k = 0; k < 3; k++) { U[i * 3 + k] *= .9; W[i * 3 + k] *= .9; } if (still[i] > 24 && !S.some(s => s.belt)) { asleep[i] = 1; U.fill(0, i * 3, i * 3 + 3); W.fill(0, i * 3, i * 3 + 3); } }
    while (frame < N && (tick + 1) * step >= (frame + 1) / fps - 1e-9) keep(++frame);
  }
  const at = (t, i, out = []) => { const f = Math.max(0, Math.min(N, t * fps)), a = Math.min(N - 1, Math.floor(f)), u = f - a, p = (a * n + i) * 7, q = p + n * 7; let dot = 0; for (let k = 3; k < 7; k++) dot += data[p + k] * data[q + k]; const g = dot < 0 ? -1 : 1; for (let k = 0; k < 7; k++) out[k] = data[p + k] * (1 - u) + data[q + k] * (k < 3 ? 1 : g) * u; const l = Math.hypot(out[3], out[4], out[5], out[6]) || 1; for (let k = 3; k < 7; k++) out[k] /= l; return out; };
  return { frames: N + 1, fps, count: n, data, hits, entered, seconds: N / fps, at, resting: asleep.reduce((a, b) => a + b, 0) };
}

// kit.tumble(S, name | [names], opts): objects of the library that fall and pile up. See "Things that fall" in references/custom-scenes.md.
export function cinemaBodies(ctx, { THREE, models, clamp }) {
  function tumble(S, name, { count = 60, height, size, vary = .15, start, stand = false, round = false, snug = .96, solids = [], floor = 0, seconds = 8, seed = 1, friction, bounce, roll, gravity = 9.81, ...looks } = {}) {
    const names = [].concat(name), sizes = [].concat(size ?? height ?? 1), by = size !== undefined ? 'size' : 'height'; let s0 = seed * 7919 % 2147483647 || 1; const rnd = (a = 0, b = 1) => { s0 = s0 * 48271 % 2147483647; return a + (b - a) * (s0 - 1) / 2147483646; };
    const kinds = names.map(() => []), who = [], anyTurn = () => { const q = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], l = Math.hypot(...q) || 1; return q.map(v => v / l); };
    for (let i = 0; i < count; i++) { const k = i % names.length; who.push([k, kinds[k].length]); kinds[k].push(i); }
    const sets = names.map((n, k) => models(S, n, kinds[k].map(() => [0, 0, 0]), { ...looks, [by]: sizes[k % sizes.length], vary: 0, far: 0 }));
    const E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), scale = [];
    const bodies = who.map(([k], i) => { const b = start ? start(i, rnd) : { at: [rnd(-1, 1), 4 + i * .05, rnd(-1, 1)], when: i * .05 }, s = (b.s ?? 1) * (1 + (rnd() - .5) * 2 * vary), box = sets[k].box; scale.push(s);
      return { size: [box.x, box.y, box.z].map(v => Math.max(1e-3, v * s * snug)), round: Array.isArray(round) ? round.includes(names[k]) : round, at: b.at, quat: b.turn ? Q.setFromEuler(E.set(...b.turn)).toArray() : stand ? [0, 0, 0, 1] : anyTurn(), v: b.v, spin: b.spin, when: b.when || 0 }; });
    const run = __cinemaTumble(bodies, solids, { seconds, gravity, floor, wait: !stand, ...(friction === undefined ? {} : { friction }), ...(bounce === undefined ? {} : { bounce }), ...(roll === undefined ? {} : { roll }) }), o = []; let shown = -1;
    const api = { count, seconds: run.seconds, hits: run.hits, mesh: sets.map(s => s.mesh),
      // everything as it is t seconds after the start; the motion ends by itself, later times show the finished heap
      at(t) { t = clamp(t, 0, run.seconds); if (t === shown) return; shown = t; sets.forEach((set, k) => set.apply(n => { const i = kinds[k][n]; if (!stand && t < run.entered[i]) return { s: 0 }; run.at(t, i, o); P.set(0, -set.box.y * scale[i] * .5, 0).applyQuaternion(Q.set(o[3], o[4], o[5], o[6])); return { at: [o[0] + P.x, o[1] + P.y, o[2] + P.z], quat: [o[3], o[4], o[5], o[6]], s: scale[i] }; })); },
      landed: t => { let n = 0; for (const h of run.hits) if (h.t <= t) n++; return n; },   // for sounds: [heap.landed(t) >= 1, 'thud']
      where: (i, t) => { run.at(clamp(t, 0, run.seconds), i, o); return new THREE.Vector3(o[0], o[1], o[2]); },
      box(t = run.seconds) { const b = new THREE.Box3(); bodies.forEach((q, i) => { if (t < run.entered[i] && !stand) return; run.at(clamp(t, 0, run.seconds), i, o); const r = Math.max(...q.size) / 2; b.expandByPoint(P.set(o[0] - r, o[1] - r, o[2] - r)); b.expandByPoint(P.set(o[0] + r, o[1] + r, o[2] + r)); }); return b; },
      set: v => sets.forEach(s => s.set(v)) };
    api.at(0); return api;
  }
  return { tumble };
}
