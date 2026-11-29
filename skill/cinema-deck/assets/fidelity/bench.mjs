// deck.html?bench plays every beat and cut in real time on the presenting computer's GPU and
// shows frame times per beat. ?bench=fast caps each beat at 3 s. Results: on screen, in
// window.__bench, and in the console. Sound stays muted during the run.
const BENCH = String.raw`
;(async () => {
  const qs = new URLSearchParams(location.search);
  if (!qs.has('bench')) return;
  const sleep = ms => new Promise(f => setTimeout(f, ms));
  while (!window.ready || !window.__deck) await sleep(100);
  const d = window.__deck, canvas = d.gfx.r.domElement, cap = qs.get('bench') === 'fast' ? 3000 : 6000;
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:16px;top:16px;z-index:9;margin:0;padding:10px 14px;background:rgba(10,12,16,.86);color:#e8ecef;font:12px/1.45 ui-monospace,monospace;max-height:92vh;overflow:auto;white-space:pre';
  document.body.append(box);
  let rec = null, last = performance.now();
  const loop = t => { if (rec) rec.push(t - last); last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const scale = () => d.gfx.r.getContext().drawingBufferWidth / Math.max(1, canvas.clientWidth * Math.min(devicePixelRatio || 1, 2));
  const stats = (label, frames, res) => {
    const f = frames.slice(2).sort((a, b) => a - b), q = p => f.length ? f[Math.min(f.length - 1, Math.floor(p * f.length))] : 0;
    return { label, frames: f.length, median: +q(.5).toFixed(1), p95: +q(.95).toFixed(1), worst: +q(1).toFixed(1), resolution: +res.toFixed(2) };
  };
  const rows = [], show = note => {
    box.textContent = 'Cinema Deck benchmark  ' + (note || '') + '\n' + 'beat'.padEnd(24) + 'median  p95   worst  res\n' +
      rows.map(r => r.label.padEnd(24) + String(r.median).padStart(6) + String(r.p95).padStart(6) + String(r.worst).padStart(7) +
        String(r.resolution).padStart(6) + (r.p95 > 33.4 ? '  slow' : '')).join('\n');
  };
  const wasMuted = d.muted; d.mute(true);
  d.jump(d.scenes[0].id, 0); await sleep(1200);
  for (let i = 0; i < d.scenes.length; i++) {
    const s = d.scenes[i];
    for (let b = 0; b < s.beats.length; b++) {
      if (i || b) d.advance();
      if (i && !b) {   // entering a scene: go() first loads the scene, then the cut runs
        rec = []; const t0 = performance.now();
        while (!d.trans && d.info().scene !== s.id && performance.now() - t0 < 8000) await sleep(20);
        while (d.trans) await sleep(40);
        rows.push(stats('-> ' + s.id, rec, scale())); rec = null;
      }
      const beat = s.beats[b];
      rec = []; show('running ' + s.id + ' ' + (b + 1));
      await sleep(Math.min(cap, ((beat.delay || 0) + beat.dur) * 1000 + 300));
      rows.push(stats(s.id + ' ' + (b + 1), rec, scale())); rec = null;
    }
  }
  d.mute(wasMuted);
  const slow = rows.filter(r => r.p95 > 33.4);
  window.__bench = { userAgent: navigator.userAgent, size: [canvas.clientWidth, canvas.clientHeight, devicePixelRatio], rows, slow: slow.map(r => r.label) };
  show(slow.length ? '- ' + slow.length + ' slow beats (p95 over 33 ms, below 30 fps)' : '- all beats at 30 fps or better');
  console.log('Cinema Deck benchmark', JSON.stringify(window.__bench));
  window.benchDone = true;
})();
`;

export function patchBench(html) {
  const end = html.lastIndexOf('</script>');
  if (end < 0) throw new Error('The reference HTML has an unexpected script layout.');
  return html.slice(0, end) + BENCH + html.slice(end);
}
