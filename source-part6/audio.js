(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  function createAudio() {
    let ctx = null;
    let master = null;
    let musicBus = null;
    let sfxBus = null;
    let noiseBuf = null;
    let muted = false;
    let timerId = null;
    let step = 0;
    let mode = 'tactical';
    let needleAudio = null;
    let sideBAudio = null;
    let stingerOsc = null;
    let stingerGain = null;

    function ensure() {
      if (ctx) return ctx;
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      master.gain.value = muted ? 0 : 0.85;
      musicBus.gain.value = 0.28;
      sfxBus.gain.value = 0.65;
      musicBus.connect(master);
      sfxBus.connect(master);
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.4);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      return ctx;
    }

    function tone(bus, freq, t, dur, type, vol, cutoff) {
      if (!ctx || !bus) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol || 0.12, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.03, dur));
      if (cutoff) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(cutoff, t);
        o.connect(f);
        f.connect(g);
      } else {
        o.connect(g);
      }
      g.connect(bus);
      o.start(t);
      o.stop(t + dur + 0.02);
    }

    function tick() {
      if (!ctx || muted || ctx.state !== 'running') return;
      if (mode === 'silent' || mode === 'wav') return;
      const t = ctx.currentTime + 0.02;
      if (mode === 'tactical') {
        const bass = [55, 55, 65.41, 55, 49, 49, 61.74, 55][step % 8];
        if (step % 2 === 0) tone(musicBus, bass, t, 0.36, 'sawtooth', 0.16, 260);
        if (step % 4 === 0) tone(musicBus, 220, t, 0.08, 'triangle', 0.05, 900);
        if (step % 8 === 6) tone(musicBus, 880, t, 0.05, 'sine', 0.035, 1600);
      } else if (mode === 'spire') {
        if (step % 4 === 0) tone(musicBus, 55, t, 0.9, 'sine', 0.18, 180);
        if (step % 8 === 0) tone(musicBus, 82.41, t, 0.7, 'triangle', 0.07, 260);
      } else if (mode === 'endingA') {
        if (step % 6 === 0) tone(musicBus, 146.83, t, 1.2, 'sine', 0.08, 520);
        if (step % 12 === 6) tone(musicBus, 220, t, 1.0, 'sine', 0.05, 640);
      }
      step++;
    }

    function unlock() {
      const c = ensure();
      if (!c) return false;
      if (c.state === 'suspended') c.resume().catch(() => {});
      if (timerId === null && typeof root.setInterval === 'function') {
        timerId = root.setInterval(tick, 340);
        if (timerId && typeof timerId.unref === "function") timerId.unref();
      }
      return true;
    }

    function zeroSynthBus() {
      if (musicBus && ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setValueAtTime(0.0, ctx.currentTime);
      }
    }

    function restoreSynthBus(level) {
      if (musicBus && ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setValueAtTime(level !== undefined ? level : 0.28, ctx.currentTime);
      }
    }

    function stopWav() {
      if (needleAudio) { try { needleAudio.pause(); needleAudio.currentTime = 0; } catch (_) {} }
      if (sideBAudio) { try { sideBAudio.pause(); sideBAudio.currentTime = 0; } catch (_) {} }
    }

    function stopStingerDrone() {
      if (stingerOsc) {
        try { stingerOsc.stop(); } catch (_) {}
        stingerOsc = null;
      }
      stingerGain = null;
    }

    function setMode(nextMode) {
      mode = nextMode;
      stopStingerDrone();
      if (nextMode === 'tactical' || nextMode === 'spire' || nextMode === 'endingA') {
        stopWav();
        restoreSynthBus(nextMode === 'endingA' ? 0.22 : 0.28);
      } else if (nextMode === 'silent' || nextMode === 'wav') {
        zeroSynthBus();
      }
    }

    function playNeedle() {
      if (sideBAudio) { try { sideBAudio.pause(); sideBAudio.currentTime = 0; } catch (_) {} }
      stopStingerDrone();
      mode = 'wav';
      zeroSynthBus();
      if (muted || typeof root.Audio !== 'function') return;
      if (!needleAudio) {
        needleAudio = new root.Audio('./Needle-Point.wav');
        needleAudio.loop = false;
      }
      needleAudio.volume = 0.85;
      try { needleAudio.currentTime = 0; needleAudio.play().catch(() => {}); } catch (_) {}
    }

    function playSideB() {
      if (needleAudio) { try { needleAudio.pause(); needleAudio.currentTime = 0; } catch (_) {} }
      stopStingerDrone();
      mode = 'wav';
      zeroSynthBus();
      if (muted || typeof root.Audio !== 'function') return;
      if (!sideBAudio) {
        sideBAudio = new root.Audio('./Side-B.wav');
        sideBAudio.loop = false;
      }
      sideBAudio.volume = 0.88;
      try { sideBAudio.currentTime = 0; sideBAudio.play().catch(() => {}); } catch (_) {}
    }

    function stopAll() {
      stopWav();
      stopStingerDrone();
      mode = 'silent';
      zeroSynthBus();
    }

    function startBunkerHum() {
      stopWav();
      stopStingerDrone();
      mode = 'silent';
      zeroSynthBus();
      if (muted) return;
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      stingerOsc = c.createOscillator();
      stingerGain = c.createGain();
      stingerOsc.type = 'sine';
      stingerOsc.frequency.setValueAtTime(58, c.currentTime);
      stingerGain.gain.setValueAtTime(0.001, c.currentTime);
      stingerGain.gain.linearRampToValueAtTime(0.09, c.currentTime + 1.1);
      stingerOsc.connect(stingerGain);
      stingerGain.connect(sfxBus);
      stingerOsc.start(c.currentTime);
    }

    function playChairCreak() {
      if (muted) return;
      const c = ensure();
      if (!c || !noiseBuf) return;
      const t = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(310, t);
      f.frequency.linearRampToValueAtTime(190, t + 0.55);
      f.Q.value = 10;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      src.connect(f);
      f.connect(g);
      g.connect(sfxBus);
      src.start(t);
      src.stop(t + 0.62);
      tone(sfxBus, 155, t + 0.04, 0.45, 'sawtooth', 0.05, 320);
    }

    function playPing() {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      tone(sfxBus, 1320, c.currentTime, 0.24, 'sine', 0.16, 2600);
    }

    function sfx(kind) {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      const t = c.currentTime;
      if (kind === 'cmd') {
        tone(sfxBus, 640, t, 0.05, 'triangle', 0.12, 2200);
      } else if (kind === 'pulse') {
        tone(sfxBus, 240, t, 0.25, 'sawtooth', 0.16, 1200);
        tone(sfxBus, 520, t + 0.04, 0.18, 'sine', 0.12, 1800);
      } else if (kind === 'capture') {
        tone(sfxBus, 440, t, 0.1, 'triangle', 0.14, 2400);
        tone(sfxBus, 660, t + 0.1, 0.16, 'triangle', 0.16, 2600);
      } else if (kind === 'reinforce') {
        tone(sfxBus, 330, t, 0.08, 'sine', 0.12, 1800);
        tone(sfxBus, 495, t + 0.08, 0.1, 'sine', 0.12, 2000);
      } else if (kind === 'sever') {
        tone(sfxBus, 220, t, 0.35, 'sine', 0.16, 600);
        tone(sfxBus, 110, t + 0.15, 0.5, 'sine', 0.14, 300);
      } else if (kind === 'banish') {
        tone(sfxBus, 130, t, 0.45, 'sawtooth', 0.18, 420);
        tone(sfxBus, 75, t + 0.12, 0.55, 'sawtooth', 0.18, 280);
      }
    }

    function toggleMute() {
      muted = !muted;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.03);
      if (muted) {
        if (needleAudio) try { needleAudio.pause(); } catch (_) {}
        if (sideBAudio) try { sideBAudio.pause(); } catch (_) {}
        stopStingerDrone();
      }
      return muted;
    }

    function getState() {
      return { muted, mode, hasNeedle: !!needleAudio, hasSideB: !!sideBAudio };
    }

    return {
      unlock, setMode, playNeedle, playSideB, stopAll,
      startBunkerHum, playChairCreak, playPing, sfx, toggleMute, getState
    };
  }

  S.createAudio = createAudio;
})(typeof window !== 'undefined' ? window : globalThis);
