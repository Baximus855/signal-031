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
      osc.type = 'sawtooth'; osc.frequency.value = 48;
      flt.type = 'lowpass'; flt.frequency.value = 125;
      humGain.gain.value = muted ? 0 : 0.022;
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
      if (humGain && ctx) humGain.gain.setTargetAtTime(muted ? 0 : 0.022, ctx.currentTime, 0.05);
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
        if (ev.type === 'tap') beep(ev.rail ? 620 : 280, 0.08, 'triangle', 0.06);
        else if (ev.type === 'pickup_wrench' || ev.type === 'pickup_weapon' || ev.type === 'pickup_mag' || ev.type === 'pickup_ration') beep(680, 0.07, 'sine', 0.055);
        else if (ev.type === 'read_dossier' || ev.type === 'neural_hub' || ev.type === 'stage_clear') { beep(520, 0.08, 'sine', 0.055); setTimeout(() => beep(780, 0.11, 'sine', 0.055), 85); }
        else if (ev.type === 'gunshot') beep(ev.owner === 'guard' ? 115 : 145, 0.14, 'sawtooth', 0.075);
        else if (ev.type === 'player_hit') beep(90, 0.16, 'square', 0.08);
        else if (ev.type === 'alert') { beep(920, 0.09, 'square', 0.075); setTimeout(() => beep(640, 0.16, 'sawtooth', 0.075), 95); }
        else if (ev.type === 'needle_trigger') playNeedle();
      }
    }
    return { setMuted, isMuted: () => muted, handleEvents };
  }

  const api = { createAudio };
  S.audio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
