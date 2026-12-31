// deck.html?bench plays every beat and cut in real time on the presenting computer's GPU and
// shows frame times per beat. ?bench=fast caps each beat at 3 s. Results: on screen, in
// window.__bench, and in the console. Sound stays muted during the run. The picture always has as many pixels as
// 1920x1080 whatever the size of the window, so two machines can be compared (add &px=1 for the window's own size).
// "node build.mjs topic.json bench.html --bench" makes a file that starts the run by itself: open it, wait, press Copy.
// ?cost (or --cost at the build) adds what each part of the picture costs: one frame is drawn and waited for, again and again, once complete and then with one thing
// taken away: every larger mesh (?cost=5: only the five largest), the shadow map, the mirror in the water, the smoothing of edges, half of the pixels, everything. The difference is what that thing costs on this card.
const BENCH = String.raw`
;(async () => {
  const qs = new URLSearchParams(location.search);
  if (!FORCE && !qs.has('bench') && !qs.has('cost')) return;
  if (!qs.has('px')) { qs.set('bench', qs.get('bench') || ''); qs.set('px', Math.sqrt(1920 * 1080 / (innerWidth * innerHeight)).toFixed(4)); location.replace(location.pathname + '?' + qs + location.hash); return; }
  const sleep = ms => new Promise(f => setTimeout(f, ms));
  while (!window.ready || !window.__deck) await sleep(100);
  const d = window.__deck, canvas = d.gfx.r.domElement, cap = qs.get('bench') === 'fast' ? 3000 : 6000;
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:16px;top:16px;z-index:9;margin:0;padding:10px 14px;background:rgba(10,12,16,.86);color:#e8ecef;font:12px/1.45 ui-monospace,monospace;max-height:92vh;overflow:auto;white-space:pre';
  document.body.append(box);
  const gl = d.gfx.r.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info'), gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown GPU';
  const text = document.createElement('div'); box.append(text);
  // per frame: its length, the time this page spent on it (cpu) and the time the graphics card spent on it (gpu, where the browser tells)
  let rec = null, last = performance.now(), start = last; const log = globalThis.__cinemaLog = [], long = [];
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let open = null; const wait = [];
  const gauge = () => { if (!timer) return; if (open) { gl.endQuery(timer.TIME_ELAPSED_EXT); wait.push(open); open = null; }
    while (wait.length && gl.getQueryParameter(wait[0].q, gl.QUERY_RESULT_AVAILABLE)) { const w = wait.shift(); if (w.rec && !gl.getParameter(timer.GPU_DISJOINT_EXT)) w.rec.gpu.push(gl.getQueryParameter(w.q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(w.q); }
    if (rec && wait.length < 24) { open = { q: gl.createQuery(), rec }; gl.beginQuery(timer.TIME_ELAPSED_EXT, open.q); } };
  const loop = t => { const cpu = performance.now() - t; if (rec) { rec.push(t - last); rec.cpu.push(cpu); if (t - last > 100) long.push([last - start, t - last]); } last = t; gauge(); requestAnimationFrame(loop); };
  const fresh = () => Object.assign([], { cpu: [], gpu: [] });
  requestAnimationFrame(loop);
  // hands off: a click or a key during the run moved the deck on by itself, and every later line stood beside the name of another scene
  let over = false; for (const k of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'pointerup', 'click', 'touchstart', 'wheel']) addEventListener(k, e => { if (!over && !e.metaKey && !e.ctrlKey) { e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true, passive: false });
  const size = () => canvas.width + 'x' + canvas.height + ' pixels, ' + navigator.userAgent.replace(/^Mozilla\/5\.0 /, '');
  const scale = () => d.gfx.q || 1;   // the renderer's own resolution step (the canvas always keeps its full size)
  const stats = (label, frames, res) => {
    const f = frames.slice(2).sort((a, b) => a - b), q = p => f.length ? f[Math.min(f.length - 1, Math.floor(p * f.length))] : 0;
    const mid = a => { const s = a.slice(1).sort((x, y) => x - y); return s.length ? +s[s.length >> 1].toFixed(1) : null; };
    return { label, frames: f.length, median: +q(.5).toFixed(1), p95: +q(.95).toFixed(1), worst: +q(1).toFixed(1), cpu: mid(frames.cpu), gpu: mid(frames.gpu), resolution: +res.toFixed(2), trace: d.gfx.trace ? +d.gfx.trace.toFixed(2) : null };
  };
  // when scenes were loaded in the background, and every stretch of frames over 100 ms
  const story = () => { const s = x => ((x - start) / 1000).toFixed(1).padStart(6) + ' s  ', runs = []; for (const [a, d] of long) { const r = runs[runs.length - 1]; if (r && a - r.end < 1500) { r.end = a + d; r.n++; r.max = Math.max(r.max, d); } else runs.push({ at: a, end: a + d, n: 1, max: d }); }
    return '\n\nwhat happened when\n' + [...log.map(([t, k, id]) => [t - start, k + ' ' + id]), ...marks.map(([t, l]) => [t - start, '[' + l + ']']), ...runs.map(r => [r.at, 'SLOW for ' + ((r.end - r.at) / 1000).toFixed(1) + ' s: ' + r.n + ' frames over 100 ms, worst ' + Math.round(r.max) + ' ms'])].sort((a, b) => a[0] - b[0]).map(([t, l]) => s(t + start) + l).join('\n'); };
  const rows = [], marks = [], show = note => {
    text.textContent = 'Cinema Deck benchmark  ' + (note || '') + '\n' + gpu + '\n' + size() + '\n' + (d.prepared ? 'prepared in ' + d.prepared.toFixed(1) + ' s: ' + d.pace.map(p => p.scene + ' ' + p.beat + ' ' + p.ms + ' ms' + (p.step < 1 ? ' at ' + p.step : '')).join(', ') + '\n' : '') + 'beat'.padEnd(24) + '   fps median   p95  worst   cpu   gpu   res trace\n' +
      rows.map(r => r.label.padEnd(24) + String(r.median ? Math.round(1000 / r.median) : 0).padStart(6) + String(r.median).padStart(7) + String(r.p95).padStart(6) + String(r.worst).padStart(7) +
        String(r.cpu ?? '-').padStart(6) + String(r.gpu ?? '-').padStart(6) + String(r.resolution).padStart(6) + String(r.trace ?? '-').padStart(6) + (r.p95 > 33.4 ? '  slow' : '')).join('\n') + (note?.startsWith('running') ? '' : story());
  };
  const wasMuted = d.muted; d.mute(true);
  d.jump(d.scenes[0].id, 0); await sleep(1200);
  for (let i = 0; i < d.scenes.length; i++) {
    const s = d.scenes[i];
    for (let b = 0; b < s.beats.length; b++) {
      d.gfx.trace = null; if (i || b) d.advance();
      if (i && !b) {   // entering a scene: go() first loads the scene, then the cut runs
        rec = fresh(); const t0 = performance.now(); marks.push([t0, 'cut to ' + s.id]);
        while (!d.trans && d.info().scene !== s.id && performance.now() - t0 < 8000) await sleep(20);
        while (d.trans) await sleep(40);
        rows.push(stats('-> ' + s.id, rec, scale())); rec = null;
      }
      const beat = s.beats[b];
      rec = fresh(); marks.push([performance.now(), s.id + ' ' + (b + 1)]); show('running ' + s.id + ' ' + (b + 1));
      await sleep(Math.min(cap, ((beat.delay || 0) + beat.dur) * 1000 + 300));
      { const at = d.info(); rows.push(stats(at.scene + ' ' + ((at.beat ?? b) + 1), rec, scale())); } rec = null;
    }
  }
  // the table of costs: things leave by their layer, so scenes that switch parts on and off do not bring them back
  const costs = []; if (COST || qs.has('cost')) { d.hold = true; const J1 = 1, best = (z, k, q) => { let m = [1e9, 0]; for (let i = 0; i < 2; i++) { const r = d.probe(z, k, 5, q); if (r[0] < m[0]) m = r; } return m; };
    for (let z = 0; z < d.scenes.length; z++) for (let k = 0; k < d.scenes[z].beats.length; k++) {
      const name = d.scenes[z].id + ' ' + (k + 1), stages = [...new Set([...(globalThis.__stages || []).filter(S => S.maker && S.maker === d.R[z]), ...(d.R[z].stages || [])])]; show('running: what costs what, ' + name); await sleep(30);
      const [all, own] = best(z, k, J1), list = [['everything', all]], add = (label, ms) => list.push([label, ms, all - ms]); const [small] = best(z, k, .7); add('half of the pixels', small); d.probe(z, k, 1, J1);
      const meshes = []; for (const S of stages) S.world.traverse(o => { if (o.isMesh || o.isPoints) meshes.push(o); });
      const out = (o, off) => { o.layers.mask = off ? 1 << 30 : o.userData.layerWas ?? 1; };
      for (const o of meshes) o.userData.layerWas = o.layers.mask;
      for (const o of meshes) out(o, true); add('all things gone', best(z, k)[0]); for (const o of meshes) out(o, false);
      const lit = stages.filter(S => S.shadow); if (lit.length) { const kept = lit.map(S => S.shadow); lit.forEach(S => { S.shadow = null; }); add('no shadow map', best(z, k)[0]); lit.forEach((S, i) => { S.shadow = kept[i]; }); }
      const wet = stages.filter(S => S.mirror); if (wet.length) { const kept = wet.map(S => S.mirror); wet.forEach(S => { S.mirror = null; }); add('no mirror in the water', best(z, k)[0]); wet.forEach((S, i) => { S.mirror = kept[i]; }); }
      const four = stages.filter(S => S.frame?.samples > 0); if (four.length) { const kept = four.map(S => S.frame.samples); four.forEach(S => { S.frame.samples = 0; S.frame.dispose(); }); add('no smoothing of edges', best(z, k)[0]); four.forEach((S, i) => { S.frame.samples = kept[i]; S.frame.dispose(); }); d.probe(z, k, 1); }
      const tris = o => { const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position?.count ?? 0) / 3, c = o.count ?? g.instanceCount ?? 1; return n * (Number.isFinite(c) ? c : 1); }, seen = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      if (!meshes.length) add('(this scene names no parts)', all); const big = meshes.map((o, i) => [o, i, tris(o)]).filter(([o, , n]) => n > 5000 && seen(o)).sort((x, y) => y[2] - x[2]).slice(0, +qs.get('cost') || 26);
      const nameOf = o => { for (let q = o; q; q = q.parent) if (q.userData.thing) return q.userData.thing; return o.name || 'unnamed'; };
      let rest = 0; for (const [o, i, n] of big) { out(o, true); add('#' + i + ' ' + nameOf(o).slice(0, 24) + ' ' + Math.round(n / 1000) + 'k x' + (o.count ?? o.geometry.instanceCount ?? 1), best(z, k)[0]); out(o, false); if (++rest % 6 === 0) await sleep(10); }
      costs.push({ name, own, list, again: best(z, k)[0] }); }
    d.hold = false; }
  const bill = () => costs.map(c => '\n\nwhat costs what: ' + c.name + ' (the page itself ' + c.own.toFixed(1) + ' ms, everything once more at the end ' + c.again.toFixed(1) + ' ms)\n' + c.list.map(([l, ms, less]) => '  ' + l.padEnd(40) + ms.toFixed(1).padStart(7) + (less === undefined ? '' : ('-' + less.toFixed(1)).replace('--', '+').padStart(8))).join('\n')).join('');
  d.mute(wasMuted); over = true;
  const slow = rows.filter(r => r.p95 > 33.4);
  window.__bench = { gpu, pixels: [canvas.width, canvas.height], userAgent: navigator.userAgent, size: [canvas.clientWidth, canvas.clientHeight, devicePixelRatio], rows, slow: slow.map(r => r.label), log, long };
  show(slow.length ? '- ' + slow.length + ' slow beats (p95 over 33 ms, below 30 fps)' : '- all beats at 30 fps or better');
  text.textContent += bill(); window.__bench.costs = costs;
  const copy = document.createElement('button'); copy.textContent = 'Copy the result'; copy.style.cssText = 'display:block;margin:12px 0 2px;padding:8px 16px;font:14px system-ui;cursor:pointer';
  copy.onclick = async e => { e.stopPropagation(); const s = getSelection(), g = document.createRange(); g.selectNodeContents(text); s.removeAllRanges(); s.addRange(g);   // marked as well, for browsers that refuse to copy from a file
    try { await navigator.clipboard.writeText(text.textContent); copy.textContent = 'Copied'; } catch { copy.textContent = document.execCommand('copy') ? 'Copied' : 'Marked: copy it with Ctrl+C or Cmd+C'; } };
  for (const k of ['pointerdown', 'mousedown', 'pointerup', 'touchstart']) copy.addEventListener(k, e => e.stopPropagation());
  box.append(copy);
  console.log('Cinema Deck benchmark', JSON.stringify(window.__bench));
  window.benchDone = true;
})();
`;

export function patchBench(html, force = false, cost = false) {
  const end = html.lastIndexOf('</script>');
  if (end < 0) throw new Error('The reference HTML has an unexpected script layout.');
  const first = html.indexOf('<script'), at = html.indexOf('>', first) + 1; html = html.slice(0, at) + (cost ? 'globalThis.__cinemaCost=true;' : "if(/[?&]cost/.test(location.search))globalThis.__cinemaCost=true;") + html.slice(at); const last = html.lastIndexOf('</script>');
  return html.slice(0, last) + BENCH.replace('FORCE', String(force || cost)).replace('COST', String(cost)) + html.slice(last);
}
