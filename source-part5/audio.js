function createAudio() {
  let ctx = null;
  let muted = true;
  let humOsc = null;
  let humGain = null;
  let needleAudio = null;

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    humOsc = ctx.createOscillator();
    humGain = ctx.createGain();
    humOsc.type = 'sawtooth';
    humOsc.frequency.value = 54;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    humGain.gain.value = muted ? 0 : 0.025;
    humOsc.connect(filter);
    filter.connect(humGain);
    humGain.connect(ctx.destination);
    humOsc.start();
    return ctx;
  }

  function beep(freq, dur, type, gainVal) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(gainVal || 0.05, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (!muted) {
      const c = ensureContext();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    }
    if (humGain && ctx) {
      humGain.gain.setTargetAtTime(muted ? 0 : 0.025, ctx.currentTime, 0.05);
    }
    if (needleAudio && muted) {
      needleAudio.pause();
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playNeedlePoint() {
    if (muted) return;
    if (!needleAudio) {
      needleAudio = new Audio('./Needle-Point.wav');
      needleAudio.preload = 'auto';
    }
    needleAudio.currentTime = 0;
    needleAudio.play().catch(() => {
      beep(660, 0.14, 'square', 0.06);
      setTimeout(() => beep(990, 0.22, 'triangle', 0.06), 140);
    });
  }

  function handleEvents(events) {
    if (!Array.isArray(events) || muted) return;
    for (const ev of events) {
      if (ev.type === 'tap') {
        beep(ev.rail ? 520 : 280, 0.09, 'triangle', 0.06);
      } else if (ev.type === 'pickup_wrench' || ev.type === 'pickup_weapon' || ev.type === 'read_dossier') {
        beep(440, 0.08, 'sine', 0.05);
      } else if (ev.type === 'gunshot') {
        beep(130, 0.18, 'sawtooth', 0.08);
      } else if (ev.type === 'alert') {
        beep(155, 0.24, 'sawtooth', 0.07);
      } else if (ev.type === 'needle_trigger') {
        playNeedlePoint();
      }
    }
  }

  return { setMuted, isMuted, playNeedlePoint, handleEvents };
}

if (typeof module !== 'undefined') {
  module.exports = { createAudio };
}
