// Procedural sound: no files. Synthesized one-shots (SFX), a pad "bed" per scene, a sound per transition.
// Everything is tuned to one root (D1 = 36.708 Hz) so beds, bells and shimmers never clash.
export const ROOT = 36.708, H = n => ROOT * n; // H(n) = n-th harmonic of the root

export function createAudio({ beds = {}, volume = .68 } = {}) {
  let ac = null, master, hall, muted = false, bed = null, scene = '', noiseBuf, signals;
  const values = new Map();
  let scope = '';
  let currentParams = {};
  const ranges = new Set(['wind', 'water', 'speed', 'hum', 'tension', 'mix']);
  const ready = () => ac && ac.state === 'running' && !A.quiet;
  const out = (pan = 0, wet = 0.25) => { const g = ac.createGain(), p = ac.createStereoPanner(), s = ac.createGain(); p.pan.value = pan; s.gain.value = wet; g.connect(p); p.connect(master); g.connect(s); s.connect(hall); setTimeout(() => { g.disconnect(); p.disconnect(); s.disconnect(); }, 12000); return g; };
  const env = (param, t, peak, atk, dec) => { param.setValueAtTime(0, t); param.linearRampToValueAtTime(peak, t + atk); param.exponentialRampToValueAtTime(1e-4, t + atk + dec); };
  function ping(dst, t, f, g, dec, atk = 0.002, type = 'sine') { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f; env(v.gain, t, g, atk, dec); o.connect(v); v.connect(dst); o.start(t); o.stop(t + atk + dec + 0.05); }
  function glide(dst, t, dur, f0, f1, g) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); env(v.gain, t, g, 0.005, dur); o.connect(v); v.connect(dst); o.start(t); o.stop(t + dur + 0.1); }
  function noise(dst, t, dur, { type = 'bandpass', f0 = 1000, f1 = f0, q = 0.8, g = 0.5, atk = 0.003 } = {}) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noiseBuf; s.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(v.gain, t, g, atk, dur); s.connect(f); f.connect(v); v.connect(dst); s.start(t, Math.random() * 1.5); s.stop(t + atk + dur + 0.05); }
  const SFX = {
    tick: (d, t, g, p) => { ping(d, t, 2350 * p, 0.25 * g, 0.022); ping(d, t, 1020 * p, 0.17 * g, 0.03); },
    click: (d, t, g, p) => { ping(d, t, 1250 * p, 0.25 * g, 0.028); noise(d, t, 0.006, { type: 'lowpass', f0: 4200, g: 0.2 * g }); ping(d, t + 0.052, 1500 * p, 0.07 * g, 0.02); },
    type: (d, t, g, p) => { const f = (165 + Math.random() * 50) * p; ping(d, t, f, 0.3 * g, 0.07); ping(d, t, f * 2.63, 0.1 * g, 0.035); noise(d, t, 0.016, { f0: 1600, g: 0.2 * g }); },
    select: (d, t, g, p) => { ping(d, t, H(24) * p, 0.18 * g, 0.42, 0.004); ping(d, t + 0.072, H(33) * p, 0.22 * g, 0.42, 0.004); ping(d, t + 0.072, H(66) * p, 0.04 * g, 0.2); },
    delete: (d, t, g, p) => { glide(d, t, 0.085, 165 * p, 62 * p, 0.35 * g); noise(d, t, 0.03, { type: 'lowpass', f0: 2600, f1: 500, g: 0.2 * g }); },
    pop: (d, t, g, p) => { glide(d, t, 0.07, 230 * p, 750 * p, 0.3 * g); },
    snap: (d, t, g, p) => { noise(d, t, 0.012, { f0: 2100, g: 0.5 * g }); ping(d, t, 880 * p, 0.2 * g, 0.032); },
    paper: (d, t, g, p) => { for (let i = 0; i < 14; i++) noise(d, t + Math.random() * 0.3, 0.01 + Math.random() * 0.03, { f0: 1500 + Math.random() * 5000, q: 1.2, g: 0.12 * g * Math.random() }); },
    whoosh: (d, t, g, p, dur = 0.9) => { noise(d, t, dur * 0.5, { f0: 260, f1: 1800 * p, g: 0.25 * g, atk: dur * 0.45 }); },
    thud: (d, t, g, p) => { glide(d, t, 0.5, 84 * p, 44 * p, 0.6 * g); noise(d, t, 0.07, { type: 'lowpass', f0: 1400, f1: 200, g: 0.25 * g }); },
    boom: (d, t, g, p) => { glide(d, t, 2.2, 82 * p, 36.7 * p, 0.7 * g); ping(d, t, H(3) * p, 0.2 * g, 0.7, 0.012); noise(d, t, 1.8, { type: 'lowpass', f0: 650, f1: 90, g: 0.3 * g }); },
    slam: (d, t, g, p) => { SFX.boom(d, t, g, p); for (const f of [98, 161, 247, 392]) ping(d, t, f * p, 0.2 * g, 0.5); noise(d, t, 0.16, { type: 'lowpass', f0: 3500, f1: 500, g: 0.5 * g }); },
    shimmer: (d, t, g, p) => { const n = [16, 18, 20, 24, 27, 30, 32, 36, 40, 48]; for (let i = 0; i < 40; i++) ping(d, t + Math.random() ** 1.4 * 1.25, H(n[i % n.length]) * p * (Math.random() < 0.25 ? 2 : 1), 0.03 * g, 0.5 + Math.random() * 0.5, 0.006); },
    bell: (d, t, g, p) => { for (const [m, a, dec] of [[0.5, 0.3, 3.6], [1, 0.9, 3.2], [2, 0.4, 2.1], [2.756, 0.18, 1.1], [5.43, 0.05, 0.35]]) ping(d, t, H(16) * m * p, 0.12 * a * g, dec, 0.003); },
    riser: (d, t, g, p, dur = 2.3) => { noise(d, t, dur, { f0: 300, f1: 2700, q: 1.1, g: 0.2 * g, atk: dur * 0.95 }); glide(d, t, dur, H(4) * p, H(16) * p, 0.06 * g); },
    creak: (d, t, g, p) => {
      glide(d, t, .28, 290 * p, 113 * p, .16 * g);
      noise(d, t + .03, .26, { f0: 390 * p, f1: 730 * p, q: 9, g: .16 * g, atk: .09 });
    },
    wave: (d, t, g, p) => {
      noise(d, t, 1.05, { f0: 760 * p, f1: 210 * p, g: .41 * g, atk: .22 });
      noise(d, t + .14, .42, { f0: 2100, f1: 510, g: .17 * g, atk: .05 });
    },
    domino: (d, t, g, p) => {
      ping(d, t, 480 * p, .28 * g, .085, .003, 'triangle');
      ping(d, t + .012, 199 * p, .31 * g, .35, .003);
      noise(d, t, .058, { type: 'lowpass', f0: 1250 * p, f1: 320 * p, g: .17 * g });
    },
    sub: (d, t, g, p) => {
      ping(d, t, 54 * p, .22 * g, .8, .025);
      glide(d, t, .65, 73 * p, 32 * p, .15 * g);
    },
    rise: (d, t, g, p) => {
      for (let i = 0; i < 5; i++) ping(d, t + i * .085, H(7 + i * 2) * p, .05 * g, .64, .03);
    },
  };
  const TRANS = {
    default: (dur) => SFX.whoosh(out(0, 0.3), ac.currentTime, 0.8, 1, dur),
    fade: () => {},
    tear: (dur) => { const t = ac.currentTime; noise(out(0, 0.2), t, dur * 0.56, { f0: 1400, f1: 2900, q: 0.45, g: 0.5, atk: 0.02 }); SFX.snap(out(0.1), t + dur * 0.56, 0.9, 0.85); SFX.paper(out(-0.3), t + dur * 0.6, 0.8, 0.8); },
    fold: (dur) => { const t = ac.currentTime; for (let i = 0; i < 8; i++) SFX.paper(out(Math.random() - 0.5), t + dur * (0.2 + 0.09 * i), 0.5, 1.1); SFX.pop(out(0, 0.4), t + dur * 0.94, 0.6, 0.8); },
    flaps: (dur) => { const t = ac.currentTime; for (let i = 0; i < 70; i++) { const b = i / 70; SFX.tick(out(b * 1.6 - 0.8, 0.1), t + dur * (0.08 + 0.82 * b + Math.random() * 0.02), 0.4 + 0.6 * Math.sin(Math.PI * b), 0.7 + Math.random() * 0.5); } SFX.thud(out(), t + dur * 0.95, 0.3, 1.3); },
    wash: (dur) => { const t = ac.currentTime; noise(out(0, 0.4), t, dur * 0.9, { type: 'lowpass', f0: 120, f1: 900, g: 0.6, atk: dur * 0.45 }); noise(out(0.3, 0.5), t + 0.2, dur * 0.8, { f0: 2400, f1: 4200, q: 0.6, g: 0.1, atk: dur * 0.3 }); SFX.thud(out(), t + dur * 0.46, 0.4, 1); },
    slam: (dur) => { const t = ac.currentTime + dur * 0.285; SFX.slam(out(0, 0.5), t, 1.2, 1); SFX.paper(out(0.2), t + 0.07, 0.8, 0.9); },
    daybreak: (dur) => { const t = ac.currentTime; SFX.shimmer(out(0, 0.7), t + dur * 0.46, 1, 1); SFX.bell(out(0, 0.6), t + dur * 0.5, 0.5, 0.5); },
    line: (dur) => { const t = ac.currentTime; glide(out(0, 0.3), t, dur * 0.8, H(12), H(6), 0.08); SFX.tick(out(0, 0.5), t + dur * 0.82, 0.7, 1.3); },
    portal: (dur) => { const t = ac.currentTime; SFX.riser(out(0, 0.5), t, 0.9, 1, dur * 0.6); SFX.shimmer(out(0, 0.7), t + dur * 0.5, 0.6, 1); },
  };
  // bed spec: { notes:[harmonic...], type:'sine'|'triangle'|'sawtooth', gain, lp, beats:[{gain,lp}] }
  function controlSignals() {
    const rumble = (type, initial, spread) => {
      const src = ac.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const filter = ac.createBiquadFilter(), gain = ac.createGain(), pan = ac.createStereoPanner();
      filter.type = type; filter.frequency.value = initial; filter.Q.value = .75;
      gain.gain.value = 0;
      pan.pan.value = spread;
      src.connect(filter); filter.connect(gain); gain.connect(pan); pan.connect(master); src.start();
      return { gain: gain.gain, tone: filter.frequency };
    };
    const pitch = (type, initial, spread) => {
      const osc = ac.createOscillator(), gain = ac.createGain(), pan = ac.createStereoPanner();
      osc.type = type; osc.frequency.value = initial;
      gain.gain.value = 0; pan.pan.value = spread;
      osc.connect(gain); gain.connect(pan); pan.connect(master); osc.start();
      return { gain: gain.gain, tone: osc.frequency };
    };
    return { wind: rumble('bandpass', 740, -.34), water: rumble('lowpass', 510, .22),
      speed: rumble('bandpass', 1040, .13), hum: pitch('sine', 84, .22), tension: pitch('triangle', 72, -.22) };
  }

  function animateSignals(params) {
    const t = ac.currentTime;
    const tune = (name, gain, freq) => {
      signals[name].gain.setTargetAtTime(gain, t, .30);
      signals[name].tone.setTargetAtTime(freq, t, .20);
    };
    const { wind = 0, water = 0, speed = 0, hum = 0, tension = 0 } = params;
    tune('wind', wind ** 1.8 * .055, 390 + 1550 * wind);
    tune('water', water ** 1.3 * .087, 172 + 755 * water);
    tune('speed', speed ** 2.1 * .044, 640 + 2050 * speed);
    tune('hum', hum * .044, 56 + 53 * hum);
    tune('tension', tension ** 1.4 * .035, 46 + 105 * tension);
  }

  function startBed(spec, output = master) {
    if (spec?.mix?.length === 2) {
      const sides = spec.mix.map((piece, i) => {
        const gain = ac.createGain(), pan = ac.createStereoPanner();
        gain.gain.value = .7;
        pan.pan.value = i ? .38 : -.38;
        gain.connect(pan); pan.connect(master);
        return { gain, pan, bed: startBed(piece, gain) };
      });
      return {
        beat: 0,
        to(index) { sides.forEach(side => side.bed?.to(index)); },
        mix(value = .5) {
          sides[0].gain.gain.setTargetAtTime(Math.cos(value * Math.PI / 2), ac.currentTime, .17);
          sides[1].gain.gain.setTargetAtTime(Math.sin(value * Math.PI / 2), ac.currentTime, .17);
        },
        stop(fade = 1.2) {
          sides.forEach(side => side.bed?.stop(fade));
          setTimeout(() => sides.forEach(({ gain, pan }) => { gain.disconnect(); pan.disconnect(); }), (fade * 2 + .5) * 1000);
        },
      };
    }
    if (!spec) return null; const g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime; f.type = 'lowpass'; f.frequency.value = spec.lp || 900; g.gain.value = 0;
    g.gain.setTargetAtTime(spec.gain ?? 0.05, t, 1.2); f.connect(g); g.connect(output); const s = ac.createGain(); s.gain.value = output === master ? .5 : 0; g.connect(s); s.connect(hall);
    const oscs = (spec.notes || [4, 6, 8, 12]).flatMap((n, i) => [0.997, 1.003].map(det => { const o = ac.createOscillator(); o.type = spec.type || 'triangle'; o.frequency.value = H(n) * det; const v = ac.createGain(); v.gain.value = 1 / (1 + i); o.connect(v); v.connect(f); o.start(); return o; }));
    return { beat: 0, to(b) { const x = (spec.beats || [])[b]; if (!x) return; const t = ac.currentTime; if (x.gain != null) g.gain.setTargetAtTime(x.gain, t, 1.5); if (x.lp) f.frequency.setTargetAtTime(x.lp, t, 1.5); },
      stop(fade = 1.2) { const t = ac.currentTime; g.gain.setTargetAtTime(0, t, fade / 3); oscs.forEach(o => o.stop(t + fade * 2));
        setTimeout(() => { g.disconnect(); f.disconnect(); s.disconnect(); }, (fade * 2 + .1) * 1000); } };
  }
  const A = {
    quiet: false, get muted() { return muted; },
    scope(id) { scope = id; },
    param(name, value) {
      if (!ranges.has(name) || !Number.isFinite(value) || !scope) return;
      if (!values.has(scope)) values.set(scope, {});
      values.get(scope)[name] = Math.max(0, Math.min(1, value));
    },
    inspect(id) {
      const params = id ? values.get(id) : currentParams;
      return { parameters: { ...params }, scene, running: ac?.state === 'running', muted, volume };
    },
    unlock() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C({ latencyHint: 'interactive' });
        master = ac.createGain(); master.gain.value = muted ? 0 : volume; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        hall = ac.createConvolver(); const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
        hall.buffer = ir; const hg = ac.createGain(); hg.gain.value = 0.35; hall.connect(hg); hg.connect(master);
        signals = controlSignals(); }
      if (ac.state !== 'running') ac.resume().catch(() => {}); },
    mute(v) { muted = v ?? !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : volume, ac.currentTime, 0.06); },
    hit(name, { gain = 1, pitch = 1, pan = 0 } = {}) { if (!ready() || !SFX[name] || gain <= 0) return; SFX[name](out(pan), ac.currentTime, gain, pitch * (1 + (Math.random() - 0.5) * 0.04)); },
    emit(ev, d = {}) { if (!ready()) return;
      if (ev === 'transition') { const k = d.name && d.name.startsWith('portal') ? 'portal' : d.name; (TRANS[k] || TRANS.default)(d.dur, d.reverse); }
      else if (ev === 'back') A.hit('paper', { gain: 0.4, pitch: 0.8 }); },
    update(dt, { scene: id = '', beat = 0 } = {}) { currentParams = values.get(id) || {}; if (!ready()) return;
      if (id !== scene) { scene = id; bed && bed.stop(); bed = startBed(beds[id]); if (bed) { bed.beat = beat; bed.to(beat); } }
      else if (bed && beat !== bed.beat) { bed.beat = beat; bed.to(beat); }
      bed?.mix?.(currentParams.mix);
      animateSignals(currentParams);
    },
  };
  return A;
}
