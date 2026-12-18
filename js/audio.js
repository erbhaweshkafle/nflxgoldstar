/* Goldstar Goal Rush — synthesized SFX (Web Audio, zero audio files) */
(function () {
  const A = {};
  let ctx = null, master, sfx, crowdGain, noiseBuf, crowdSrc, drumTimer = null;
  A.enabled = true; A.crowdOn = true;

  A.init = function () {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = A.enabled ? 0.9 : 0; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = 0.8; sfx.connect(comp);
    crowdGain = ctx.createGain(); crowdGain.gain.value = 0; crowdGain.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };

  A.setEnabled = function (on) {
    A.enabled = on;
    if (master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.05);
  };

  const now = () => ctx.currentTime;
  function env(g, t, a, peak, dcy, end = 0.0001) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(end, t + a + dcy);
  }
  function osc(type, f, t, dur, peak, f2, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, 0.005, peak, dur);
    o.connect(g); g.connect(dest || sfx); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(t, dur, peak, type, freq, q, attack = 0.005, dest) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    const g = ctx.createGain(); env(g, t, attack, peak, dur);
    s.connect(f); f.connect(g); g.connect(dest || sfx);
    s.start(t, Math.random()); s.stop(t + attack + dur + 0.05);
    return { s, f, g };
  }
  const ok = () => ctx && A.enabled;

  A.kick = function (power = 1) {
    if (!ok()) return; const t = now();
    osc("sine", 160, t, 0.18, 0.9 * power, 45);
    noise(t, 0.05, 0.5 * power, "highpass", 2500, 0.7);
    noise(t, 0.09, 0.35, "bandpass", 700, 1.2);
  };
  A.whoosh = function () {
    if (!ok()) return; const t = now();
    const n = noise(t, 0.45, 0.22, "bandpass", 500, 2.5, 0.05);
    n.f.frequency.exponentialRampToValueAtTime(2400, t + 0.4);
  };
  A.net = function () {
    if (!ok()) return; const t = now();
    noise(t, 0.4, 0.5, "bandpass", 1800, 0.8, 0.01);
    noise(t + 0.02, 0.6, 0.3, "lowpass", 600, 0.7, 0.02);
    osc("sine", 90, t, 0.25, 0.5, 55);
  };
  A.post = function () {
    if (!ok()) return; const t = now();
    [523, 1247, 2093, 3135].forEach((f, i) => osc("sine", f, t, 0.9 - i * 0.15, 0.25 / (i + 1)));
    noise(t, 0.04, 0.4, "highpass", 3000, 1);
  };
  A.save = function () {
    if (!ok()) return; const t = now();
    noise(t, 0.12, 0.7, "lowpass", 900, 1);
    osc("sine", 110, t, 0.15, 0.6, 60);
  };
  A.whistle = function (blasts = 1) {
    if (!ok()) return;
    for (let b = 0; b < blasts; b++) {
      const t = now() + b * 0.32;
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = 2900; lfo.frequency.value = 38; lg.gain.value = 140;
      lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.setValueAtTime(0.25, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      o.connect(g); g.connect(sfx); o.start(t); lfo.start(t); o.stop(t + 0.3); lfo.stop(t + 0.3);
    }
  };
  A.cheer = function (big = 1) {
    if (!ok()) return; const t = now();
    [450, 900, 1500, 2600].forEach((f, i) => {
      const n = noise(t, 1.6 + big * 0.8, (0.32 - i * 0.05) * big, "bandpass", f, 1.4, 0.18);
      n.f.frequency.linearRampToValueAtTime(f * 1.15, t + 0.6);
    });
    // a few "ohhh-ey" vowel-ish voices
    for (let i = 0; i < 5; i++) {
      const f = 180 + Math.random() * 160;
      const o = osc("sawtooth", f, t + Math.random() * 0.2, 1.2, 0.03, f * 1.35);
      o.detune.value = Math.random() * 30;
    }
    A.crowdSwell(0.12, 2.5);
  };
  A.groan = function () {
    if (!ok()) return; const t = now();
    const n = noise(t, 1.1, 0.35, "bandpass", 500, 1.3, 0.12);
    n.f.frequency.exponentialRampToValueAtTime(250, t + 1.0);
    for (let i = 0; i < 4; i++) osc("sawtooth", 220 + Math.random() * 60, t, 0.9, 0.02, 130);
  };
  A.coin = function () {
    if (!ok()) return; const t = now();
    osc("square", 988, t, 0.08, 0.12); osc("square", 1319, t + 0.08, 0.25, 0.12);
  };
  A.runup = function () {
    if (!ok()) return; const t = now();
    for (let i = 0; i < 3; i++) { noise(t + i * 0.1, 0.05, 0.22, "lowpass", 500, 1); osc("sine", 80, t + i * 0.1, 0.06, 0.18, 50); }
  };
  A.buy = function () {
    if (!ok()) return; const t = now();
    [784, 988, 1175, 1568].forEach((f, i) => osc("square", f, t + i * 0.07, 0.12, 0.08));
  };
  A.denied = function () { if (!ok()) return; const t = now(); osc("square", 220, t, 0.12, 0.1); osc("square", 180, t + 0.12, 0.18, 0.1); };
  A.setCrowd = function (on) { A.crowdOn = on; if (!on) A.stopCrowd(); };
  A.click = function () { if (!ok()) return; osc("triangle", 900, now(), 0.05, 0.15, 600); };
  A.powerup = function () {
    if (!ok()) return; const t = now();
    [392, 523, 659, 784, 1046].forEach((f, i) => osc("sawtooth", f, t + i * 0.06, 0.18, 0.08));
    noise(t, 0.5, 0.15, "highpass", 4000, 1, 0.2);
  };
  A.levelUp = function () {
    if (!ok()) return; const t = now();
    [523, 659, 784].forEach((f, i) => osc("triangle", f, t + i * 0.09, 0.25, 0.18));
  };
  A.unlock = function () {
    if (!ok()) return; const t = now();
    const seq = [523, 659, 784, 1046, 784, 1046, 1318];
    seq.forEach((f, i) => { osc("triangle", f, t + i * 0.11, 0.35, 0.2); osc("sine", f * 2, t + i * 0.11, 0.25, 0.05); });
    noise(t + 0.7, 1.2, 0.12, "highpass", 6000, 1, 0.3);
    A.cheer(1.3);
  };
  A.gameOver = function () {
    if (!ok()) return; const t = now();
    A.whistle(3);
    [392, 349, 311, 262].forEach((f, i) => osc("triangle", f, t + 1 + i * 0.18, 0.35, 0.15));
  };

  /* ---- Ambient stadium crowd + dhol-style drum ---- */
  A.startCrowd = function () {
    if (!ctx || crowdSrc || !A.crowdOn) return;
    crowdSrc = ctx.createBufferSource(); crowdSrc.buffer = noiseBuf; crowdSrc.loop = true;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 650; f.Q.value = 0.6;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.23; lg.gain.value = 0.012;
    lfo.connect(lg); lg.connect(crowdGain.gain);
    crowdSrc.connect(f); f.connect(crowdGain); crowdSrc.start(); lfo.start();
    crowdGain.gain.setTargetAtTime(0.045, now(), 0.8);
    A.startDrums();
  };
  A.crowdSwell = function (peak, secs) {
    if (!ctx || !crowdSrc) return; const t = now();
    crowdGain.gain.cancelScheduledValues(t);
    crowdGain.gain.setTargetAtTime(peak, t, 0.15);
    crowdGain.gain.setTargetAtTime(0.045, t + secs * 0.5, secs * 0.35);
  };
  A.stopCrowd = function () {
    if (crowdGain) crowdGain.gain.setTargetAtTime(0, now(), 0.4);
    if (crowdSrc) { const s = crowdSrc; setTimeout(() => { try { s.stop(); } catch (e) {} }, 1500); crowdSrc = null; }
    A.stopDrums();
  };
  function drum(t, f, peak) { osc("sine", f, t, 0.22, peak, f * 0.55); noise(t, 0.04, peak * 0.4, "lowpass", 1200, 1); }
  A.startDrums = function () {
    if (drumTimer) return;
    // "boom . boom . boom-boom-boom" every ~6s, like stand drummers
    const pattern = [0, 0.5, 1.0, 1.25, 1.5];
    drumTimer = setInterval(() => {
      if (!ok() || document.hidden) return;
      const t = now() + 0.05;
      pattern.forEach((p, i) => drum(t + p * 0.42, i < 2 ? 95 : 120, 0.16));
    }, 6200);
  };
  A.stopDrums = function () { clearInterval(drumTimer); drumTimer = null; };

  window.SFX = A;
})();
