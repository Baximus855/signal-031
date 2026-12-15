(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};

  function createAudio() {
    let ctx = null, muted = true, humGain = null, needleAudio = null;
    function ensure() {
      if (ctx) return ctx;
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const osc = ctx.createOscillator(), flt = ctx.createBiquadFilter();
      humGain = ctx.createGain();
      osc.type = 'sawtooth'; osc.frequency.value = 52;
      flt.type = 'lowpass'; flt.frequency.value = 140;
      humGain.gain.value = muted ? 0 : 0.025;
      osc.connect(flt); flt.connect(humGain); humGain.connect(ctx.destination);
      osc.start();
      return ctx;
    }
    function beep(freq, dur, type, vol) {
      if (muted) return;
      const c = ensure(); if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      const now = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = type || 'triangle'; o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(vol || 0.05, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + dur + 0.01);
    }
    function setMuted(next) {
      muted = Boolean(next);
      if (!muted) { const c = ensure(); if (c && c.state === 'suspended') c.resume().catch(() => {}); }
      if (humGain && ctx) humGain.gain.setTargetAtTime(muted ? 0 : 0.025, ctx.currentTime, 0.05);
      if (needleAudio && muted) needleAudio.pause();
      return muted;
    }
    function playNeedle() {
      if (muted || typeof Audio !== 'function') return;
      if (!needleAudio) { needleAudio = new Audio('./Needle-Point.wav'); needleAudio.preload = 'auto'; }
      needleAudio.currentTime = 0;
      needleAudio.play().catch(() => { beep(660, 0.14, 'square', 0.06); });
    }
    function handleEvents(events) {
      if (!Array.isArray(events) || muted) return;
      for (const ev of events) {
        if (ev.type === 'tap') beep(ev.rail ? 540 : 280, 0.09, 'triangle', 0.06);
        else if (ev.type === 'pickup_wrench' || ev.type === 'pickup_weapon' || ev.type === 'read_dossier' || ev.type === 'neural_hub') beep(480, 0.09, 'sine', 0.05);
        else if (ev.type === 'gunshot') beep(130, 0.18, 'sawtooth', 0.08);
        else if (ev.type === 'alert') beep(160, 0.24, 'sawtooth', 0.07);
        else if (ev.type === 'needle_trigger') playNeedle();
      }
    }
    return { setMuted, isMuted: () => muted, handleEvents };
  }

  const api = { createAudio };
  S.audio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
