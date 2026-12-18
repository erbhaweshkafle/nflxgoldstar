/* =========================================================================
   Goldstar Goal Rush — stadium sound (Web Audio, synthesized live, no files)
   Crowd voices are built from "aah"/"ooh" formants so goals get a real roar.
   ========================================================================= */
(function () {
  const A = {};
  let ctx = null, master, sfx, bed, white, applauseBuf, eventsTimer = null, bedNodes = [];
  A.enabled = true; A.crowdOn = true;

  A.init = function () {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = A.enabled ? 0.9 : 0; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = 0.85; sfx.connect(comp);
    bed = ctx.createGain(); bed.gain.value = 0; bed.connect(comp);
    white = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // applause: thousands of tiny hand claps
    applauseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const ap = applauseBuf.getChannelData(0), sr = ctx.sampleRate;
    for (let k = 0; k < 2600; k++) {
      const st = Math.floor(Math.random() * (ap.length - 900)), amp = Math.random() * 0.6 + 0.2, len = 300 + Math.random() * 500;
      for (let i = 0; i < len; i++) ap[st + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / (len * 0.25));
    }
    for (let i = 0; i < ap.length; i++) ap[i] *= 0.25 * Math.min(1, i / (sr * 0.15)) * Math.min(1, (ap.length - i) / (sr * 1.2));
  };
  A.setEnabled = function (on) { A.enabled = on; if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05); };
  A.setCrowd = function (on) { A.crowdOn = on; if (!on) A.stopCrowd(); };
  const now = () => ctx.currentTime, ok = () => ctx && A.enabled, R = (a, b) => a + Math.random() * (b - a);

  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.setValueAtTime(Math.max(0.0002, peak), t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }
  function osc(type, f, t, dur, peak, f2, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, 0.004, peak, 0, dur); o.connect(g); g.connect(dest || sfx); o.start(t); o.stop(t + dur + 0.05); return o;
  }
  function noise(t, dur, peak, type, freq, q, attack, dest, buf) {
    const s = ctx.createBufferSource(); s.buffer = buf || white; s.loop = !buf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    const g = ctx.createGain(); env(g, t, attack || 0.004, peak, 0, dur);
    s.connect(f); f.connect(g); g.connect(dest || sfx); s.start(t, buf ? 0 : Math.random() * 2); s.stop(t + (attack || 0) + dur + 0.1);
    return { s, f, g };
  }
  // one crowd "voice": buzzy source through two vowel formants
  const VOWEL = { a: [800, 1200], o: [480, 850], e: [550, 1750] };
  function voice(t, f0, dur, vowel, peak, glide, dest) {
    const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f0, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(f0 * glide, t + dur);
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = R(4, 7); vg.gain.value = f0 * 0.02; vib.connect(vg); vg.connect(o.frequency);
    const g = ctx.createGain(); env(g, t, R(0.12, 0.3), peak, dur * 0.5, dur * 0.5);
    VOWEL[vowel].forEach((F, i) => { const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = F * R(0.92, 1.08); bp.Q.value = 6; o.connect(bp); bp.connect(g); });
    g.connect(dest || sfx); o.start(t); vib.start(t); o.stop(t + dur + 0.2); vib.stop(t + dur + 0.2);
  }
  function crowdVoices(t, n, vowel, dur, peak, glide) {
    for (let i = 0; i < n; i++) voice(t + R(0, 0.25), R(120, 330), dur * R(0.8, 1.15), vowel, peak, glide ? glide * R(0.95, 1.05) : 0);
  }
  function applause(t, gain) { const s = ctx.createBufferSource(); s.buffer = applauseBuf; const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 900; const g = ctx.createGain(); g.gain.value = gain; s.connect(f); f.connect(g); g.connect(sfx); s.start(t); }
  function horn(t, f, dur, peak) {
    [1, 2, 3].forEach((h) => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * h; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400; const g = ctx.createGain(); env(g, t, 0.05, peak / h, dur * 0.7, dur * 0.3); o.connect(lp); lp.connect(g); g.connect(sfx); o.start(t); o.stop(t + dur + 0.1); });
  }
  function fanWhistle(t, peak) { osc("sine", R(1700, 2100), t, 0.35, peak, R(2500, 3100)); osc("sine", R(2600, 3200), t + 0.38, 0.4, peak * 0.8, R(1800, 2200)); }
  function clap(t, gain) { noise(t, 0.05, gain, "bandpass", 1500, 0.8); noise(t, 0.03, gain * 0.6, "highpass", 3000, 0.7); }
  function drum(t, f, peak) { osc("sine", f, t, 0.28, peak, f * 0.5); noise(t, 0.05, peak * 0.35, "lowpass", 900, 1); }

  /* ---------------- referee whistle (pea whistle: fast flutter + breath) ---------------- */
  A.whistle = function (blasts, long) {
    if (!ok()) return; blasts = blasts || 1;
    for (let b = 0; b < blasts; b++) {
      const t = now() + b * (long ? 0.75 : 0.3), dur = long ? (b === blasts - 1 ? 0.95 : 0.45) : 0.2;
      const g = ctx.createGain(); g.connect(sfx);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.015); g.gain.setValueAtTime(0.32, t + dur - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const trem = ctx.createOscillator(), tg = ctx.createGain(); trem.frequency.value = R(34, 46); tg.gain.value = 0.12; trem.connect(tg); tg.connect(g.gain);
      [2860, 3010].forEach((f) => {
        const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
        const fm = ctx.createOscillator(), fg = ctx.createGain(); fm.frequency.value = R(38, 50); fg.gain.value = 140; fm.connect(fg); fg.connect(o.frequency);
        o.connect(g); o.start(t); fm.start(t); o.stop(t + dur + 0.05); fm.stop(t + dur + 0.05);
      });
      noise(t, dur, 0.05, "bandpass", 3000, 3, 0.01);
      trem.start(t); trem.stop(t + dur + 0.05);
    }
  };

  /* ---------------- ball sounds ---------------- */
  A.kick = function (power = 1) {
    if (!ok()) return; const t = now();
    osc("sine", 140, t, 0.16, 0.95 * power, 42); noise(t, 0.05, 0.55 * power, "bandpass", 1300, 1.2); noise(t, 0.012, 0.4, "highpass", 4500, 0.7);
  };
  A.whoosh = function () { if (!ok()) return; const t = now(); const n = noise(t, 0.5, 0.16, "bandpass", 500, 2.5, 0.06); n.f.frequency.exponentialRampToValueAtTime(2200, t + 0.45); };
  A.net = function () {
    if (!ok()) return; const t = now();
    const n = noise(t, 0.5, 0.45, "bandpass", 2600, 0.9, 0.01); n.f.frequency.exponentialRampToValueAtTime(700, t + 0.45);
    osc("sine", 90, t, 0.22, 0.45, 55);
  };
  A.post = function () {
    if (!ok()) return; const t = now();
    [[680, 1.1], [1720, 0.8], [2950, 0.55], [4100, 0.35]].forEach(([f, d], i) => osc("sine", f, t, d, 0.28 / (i + 1)));
    noise(t, 0.03, 0.5, "highpass", 3500, 0.7); A.ooh(0.15);
  };
  A.save = function () { if (!ok()) return; const t = now(); noise(t, 0.12, 0.7, "lowpass", 700, 1); osc("sine", 105, t, 0.14, 0.55, 60); };
  A.runup = function () { if (!ok()) return; const t = now(); for (let i = 0; i < 3; i++) { noise(t + i * 0.1, 0.05, 0.2, "lowpass", 480, 1); osc("sine", 80, t + i * 0.1, 0.06, 0.15, 50); } };

  /* ---------------- crowd reactions ---------------- */
  A.cheer = function (big = 1) {
    if (!ok()) return; const t = now();
    crowdVoices(t, 22, "a", 2.4 + big * 0.6, 0.03 * big, 1.12);          // the "AAAAH!" roar
    const r = noise(t, 2.6 + big, 0.26 * big, "bandpass", 900, 0.5, 0.2); r.f.frequency.linearRampToValueAtTime(1300, t + 0.6);
    noise(t, 2.6, 0.12, "lowpass", 300, 0.7, 0.3);
    applause(t + 0.15, 0.9 * big);
    horn(t + R(0.3, 0.8), R(220, 250), 0.8, 0.05); horn(t + R(0.9, 1.4), R(290, 320), 0.6, 0.04);
    for (let i = 0; i < 4; i++) fanWhistle(t + R(0.2, 2), 0.035);
    A.crowdSwell(0.16, 3);
    // the stand breaks into a chant: clap-clap-clap + drums
    const c0 = t + 2.6; [0, 0.32, 0.64, 1.28, 1.6, 1.92].forEach((p) => { clap(c0 + p, 0.35); drum(c0 + p, 110, 0.2); });
    crowdVoices(c0 + 0.9, 10, "e", 0.35, 0.02); crowdVoices(c0 + 2.2, 10, "e", 0.35, 0.02);
  };
  A.ooh = function (delay = 0) { if (!ok()) return; const t = now() + delay; crowdVoices(t, 16, "o", 1.2, 0.028, 1.35); A.crowdSwell(0.1, 1.5); };
  A.groan = function () { if (!ok()) return; const t = now(); crowdVoices(t, 16, "o", 1.4, 0.026, 0.7); noise(t, 1.1, 0.12, "bandpass", 450, 1.2, 0.15); };
  A.firework = function () {
    if (!ok()) return; const t = now();
    noise(t, 0.18, 0.5, "lowpass", 600, 0.8); osc("sine", 70, t, 0.2, 0.35, 40);
    for (let i = 0; i < 14; i++) noise(t + 0.25 + Math.random() * 0.7, 0.012, R(0.05, 0.14), "highpass", 4000, 0.7);
  };
  A.scratch = function () { if (!ok()) return; noise(now(), 0.035, 0.07, "highpass", R(2500, 5000), 0.8); };

  /* ---------------- UI ---------------- */
  A.coin = function () { if (!ok()) return; const t = now(); osc("square", 988, t, 0.08, 0.1); osc("square", 1319, t + 0.08, 0.22, 0.1); };
  A.click = function () { if (!ok()) return; osc("triangle", 900, now(), 0.05, 0.13, 600); };
  A.buy = function () { if (!ok()) return; const t = now(); [784, 988, 1175, 1568].forEach((f, i) => osc("square", f, t + i * 0.07, 0.12, 0.07)); };
  A.denied = function () { if (!ok()) return; const t = now(); osc("square", 220, t, 0.12, 0.09); osc("square", 180, t + 0.12, 0.18, 0.09); };
  A.powerup = function () { if (!ok()) return; const t = now(); [392, 523, 659, 784, 1046].forEach((f, i) => osc("sawtooth", f, t + i * 0.06, 0.18, 0.06)); noise(t, 0.5, 0.12, "highpass", 4000, 1, 0.2); };
  A.levelUp = function () { if (!ok()) return; const t = now(); [523, 659, 784].forEach((f, i) => osc("triangle", f, t + i * 0.09, 0.25, 0.16)); };
  A.unlock = function () {
    if (!ok()) return; const t = now();
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => { osc("triangle", f, t + i * 0.11, 0.35, 0.18); osc("sine", f * 2, t + i * 0.11, 0.25, 0.04); });
    noise(t + 0.7, 1.2, 0.1, "highpass", 6000, 1, 0.3); applause(t + 0.3, 0.6);
  };
  A.gameOver = function () { if (!ok()) return; A.whistle(3, true); const t = now() + 2.3; applause(t, 0.5); [392, 349, 311, 262].forEach((f, i) => osc("triangle", f, t + i * 0.18, 0.35, 0.12)); };

  /* ---------------- stadium bed: rumble + murmur + events ---------------- */
  A.startCrowd = function () {
    if (!ctx || bedNodes.length || !A.crowdOn) return;
    const src = ctx.createBufferSource(); src.buffer = white; src.loop = true;
    [[260, 0.6, 0.5], [650, 0.9, 0.35], [1400, 1.1, 0.2]].forEach(([f, q, gn]) => {
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q;
      const g = ctx.createGain(); g.gain.value = gn;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = R(0.08, 0.35); lg.gain.value = gn * 0.45; lfo.connect(lg); lg.connect(g.gain); lfo.start();
      src.connect(bp); bp.connect(g); g.connect(bed); bedNodes.push(lfo);
    });
    src.start(); bedNodes.push(src);
    bed.gain.cancelScheduledValues(now()); bed.gain.setTargetAtTime(0.07, now(), 0.8);
    let beat = 0;
    eventsTimer = setInterval(() => {
      if (!ok() || document.hidden) return; const t = now() + 0.05; beat++;
      if (beat % 9 === 0) [0, 0.5, 1.0, 1.25, 1.5].forEach((p, i) => drum(t + p * 0.42, i < 2 ? 95 : 120, 0.14));        // dhol pattern
      if (beat % 13 === 4) [0, 0.3, 0.6].forEach((p) => clap(t + p, 0.12));                                              // clap chant
      if (Math.random() < 0.18) fanWhistle(t + R(0, 0.5), 0.014);
      if (Math.random() < 0.08) horn(t, R(220, 320), 0.5, 0.018);
      if (Math.random() < 0.25) voice(t, R(140, 300), 0.5, Math.random() < 0.5 ? "a" : "e", 0.012);                     // lone shout
    }, 700);
  };
  A.crowdSwell = function (peak, secs) {
    if (!ctx || !bedNodes.length) return; const t = now();
    bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(peak, t, 0.12); bed.gain.setTargetAtTime(0.07, t + secs * 0.5, secs * 0.35);
  };
  A.stopCrowd = function () {
    clearInterval(eventsTimer); eventsTimer = null;
    if (bed) bed.gain.setTargetAtTime(0, now(), 0.4);
    const n = bedNodes; bedNodes = []; setTimeout(() => n.forEach((x) => { try { x.stop(); } catch (e) {} }), 1500);
  };
  A.startDrums = () => {}; A.stopDrums = () => {};

  window.SFX = A;
})();
