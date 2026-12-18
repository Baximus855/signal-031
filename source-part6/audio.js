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
    let droneOsc = null;
    let droneGain = null;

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
      const len = Math.floor(ctx.sampleRate * 0.6);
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
      g.gain.linearRampToValueAtTime(vol || 0.12, t + Math.min(0.18, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, dur));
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
      o.stop(t + dur + 0.04);
    }

    function noiseHit(bus, t, dur, freq, q, vol) {
      if (!ctx || !bus || !noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(freq, t);
      f.Q.value = q || 2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(bus);
      src.start(t);
      src.stop(t + dur + 0.02);
    }

    function tick() {
      if (!ctx || muted || ctx.state !== 'running') return;
      if (mode === 'silent' || mode === 'wav') return;
      const t = ctx.currentTime + 0.02;
      if (mode === 'tactical') {
        const riff = [55, 55, 65.41, 55, 73.42, 55, 61.74, 49];
        const note = riff[step % riff.length];
        tone(musicBus, note, t, 0.22, 'sawtooth', 0.16, 320);
        if (step % 2 === 0) tone(musicBus, 48, t, 0.12, 'triangle', 0.14, 140);
        if (step % 4 === 2) noiseHit(musicBus, t, 0.09, 1400, 1.5, 0.08);
        if (step % 8 === 7) tone(musicBus, 110, t, 0.14, 'square', 0.06, 520);
      } else if (mode === 'spire') {
        if (step % 4 === 0) tone(musicBus, 55, t, 0.9, 'sine', 0.18, 180);
        if (step % 8 === 0) tone(musicBus, 82.41, t, 0.7, 'triangle', 0.07, 260);
      } else if (mode === 'endingA') {
        // Grounded evolving minor pad progression for Ending A resolution
        const chords = [
          [73.42, 146.83, 174.61, 220.0],
          [58.27, 116.54, 174.61, 220.0],
          [65.41, 130.81, 164.81, 196.0],
          [55.00, 110.00, 164.81, 220.0]
        ];
        if (step % 16 === 0) {
          const ch = chords[Math.floor(step / 16) % chords.length];
          tone(musicBus, ch[0], t, 3.6, 'triangle', 0.11, 260);
          tone(musicBus, ch[1], t, 3.5, 'sine', 0.09, 420);
          tone(musicBus, ch[2], t + 0.08, 3.2, 'sine', 0.06, 540);
          tone(musicBus, ch[3], t + 0.16, 3.0, 'sine', 0.045, 620);
        }
        if (step % 16 === 8) {
          const melody = [293.66, 261.63, 220.0, 174.61];
          const m = melody[Math.floor(step / 16) % melody.length];
          tone(musicBus, m, t, 1.8, 'sine', 0.04, 720);
        }
      } else if (mode === 'briefing') {
        const bass = [110, 110, 130.81, 110, 146.83, 130.81, 98, 110];
        const lead = [220, 0, 261.63, 329.63, 293.66, 0, 261.63, 246.94];
        if (step % 2 === 0) {
          const idx = Math.floor(step / 2) % bass.length;
          tone(musicBus, bass[idx], t, 0.36, 'sawtooth', 0.22, 680);
          tone(musicBus, bass[idx] * 2, t, 0.26, 'triangle', 0.16, 1200);
        }
        if (step % 4 === 0) {
          const l = lead[Math.floor(step / 4) % lead.length];
          if (l > 0) tone(musicBus, l, t, 0.42, 'triangle', 0.14, 1600);
        }
        if (step % 4 === 2) {
          noiseHit(musicBus, t, 0.04, 3400, 1.5, 0.07);
        }
        if (step % 16 === 0) {
          tone(musicBus, 440, t, 0.18, 'sine', 0.09, 1800);
        }
      }
      step++;
    }

    function unlock() {
      const c = ensure();
      if (!c) return false;
      if (c.state === 'suspended') c.resume().catch(() => {});
      if (timerId === null && typeof root.setInterval === 'function') {
        timerId = root.setInterval(tick, 240);
        if (timerId && typeof timerId.unref === 'function') timerId.unref();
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

    function stopDrone() {
      if (droneOsc) { try { droneOsc.stop(); } catch (_) {} droneOsc = null; }
      droneGain = null;
    }

    function setMode(nextMode) {
      mode = nextMode;
      step = 0;
      stopDrone();
      if (nextMode === 'tactical' || nextMode === 'spire' || nextMode === 'endingA') {
        stopWav();
        restoreSynthBus(nextMode === 'endingA' ? 0.30 : 0.28);
      } else if (nextMode === 'silent' || nextMode === 'wav') {
        zeroSynthBus();
      }
    }

    function playNeedle() {
      if (sideBAudio) { try { sideBAudio.pause(); sideBAudio.currentTime = 0; } catch (_) {} }
      stopDrone();
      mode = 'wav';
      zeroSynthBus();
      if (muted || typeof root.Audio !== 'function') return;
      if (!needleAudio) {
        needleAudio = new root.Audio('./Needle-Point.wav');
      }
      needleAudio.loop = true;
      needleAudio.volume = 0.85;
      try { needleAudio.currentTime = 0; needleAudio.play().catch(() => {}); } catch (_) {}
    }

    function playSideB() {
      if (needleAudio) { try { needleAudio.pause(); needleAudio.currentTime = 0; } catch (_) {} }
      stopDrone();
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
      stopDrone();
      mode = 'silent';
      zeroSynthBus();
    }

    function startNightAmbience() {
      stopWav();
      stopDrone();
      mode = 'silent';
      zeroSynthBus();
      if (muted) return;
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      droneOsc = c.createOscillator();
      droneGain = c.createGain();
      droneOsc.type = 'sine';
      droneOsc.frequency.setValueAtTime(52, c.currentTime);
      droneGain.gain.setValueAtTime(0.001, c.currentTime);
      droneGain.gain.linearRampToValueAtTime(0.065, c.currentTime + 1.2);
      droneOsc.connect(droneGain);
      droneGain.connect(sfxBus);
      droneOsc.start(c.currentTime);
    }

    function playDoorOpen() {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      const t = c.currentTime;
      tone(sfxBus, 1420, t, 0.04, 'square', 0.14, 2400);
      tone(sfxBus, 860, t + 0.04, 0.05, 'triangle', 0.12, 1600);
      noiseHit(sfxBus, t + 0.14, 0.55, 290, 9, 0.14);
      tone(sfxBus, 165, t + 0.16, 0.45, 'sawtooth', 0.05, 310);
    }

    function playFootstep() {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      const t = c.currentTime;
      tone(sfxBus, 78, t, 0.08, 'triangle', 0.16, 180);
      noiseHit(sfxBus, t, 0.06, 420, 3, 0.09);
    }

    function playChairCreak() {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      const t = c.currentTime;
      noiseHit(sfxBus, t, 0.55, 260, 11, 0.18);
      tone(sfxBus, 140, t + 0.05, 0.5, 'sawtooth', 0.06, 290);
      tone(sfxBus, 118, t + 0.35, 0.4, 'sawtooth', 0.05, 240);
    }

    function playRevealSting() {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      const t = c.currentTime;
      tone(sfxBus, 55, t, 1.8, 'sawtooth', 0.22, 220);
      tone(sfxBus, 58.27, t, 1.8, 'sawtooth', 0.18, 220);
      tone(sfxBus, 220, t + 0.04, 1.4, 'triangle', 0.10, 620);
    }

    function sfx(kind) {
      if (muted) return;
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      const t = c.currentTime;
      if (kind === 'codecRing') {
      for (let i = 0; i < 3; i++) {
        const off = i * 0.22;
        tone(sfxBus, 1480, t + off, 0.06, 'square', 0.09, 2600);
        tone(sfxBus, 1975, t + off + 0.07, 0.07, 'square', 0.08, 2800);
      }
      return;
    }
    if (kind === 'staticBurst') {
      noiseHit(sfxBus, t, 0.36, 1600, 0.7, 0.24);
      noiseHit(sfxBus, t + 0.28, 0.42, 950, 0.6, 0.2);
      tone(sfxBus, 110, t, 0.22, 'sawtooth', 0.11, 420);
      return;
    }
    if (kind === 'uplinkAlarm') {
      tone(sfxBus, 440, t, 0.12, 'sawtooth', 0.11, 1200);
      tone(sfxBus, 293.66, t + 0.14, 0.18, 'sawtooth', 0.12, 900);
      return;
    }
    if (kind === 'cmd') {
        tone(sfxBus, 640, t, 0.05, 'triangle', 0.11, 2200);
      } else if (kind === 'gun') {
        noiseHit(sfxBus, t, 0.05, 1600, 1.8, 0.07);
      } else if (kind === 'cannon') {
        tone(sfxBus, 110, t, 0.16, 'sawtooth', 0.15, 260);
        noiseHit(sfxBus, t, 0.12, 420, 1.2, 0.12);
      } else if (kind === 'rocket') {
        noiseHit(sfxBus, t, 0.18, 950, 2.5, 0.10);
      } else if (kind === 'boom') {
        tone(sfxBus, 62, t, 0.32, 'sawtooth', 0.20, 180);
        noiseHit(sfxBus, t, 0.28, 320, 1.0, 0.18);
      } else if (kind === 'build') {
        tone(sfxBus, 440, t, 0.08, 'sine', 0.11, 1800);
        tone(sfxBus, 660, t + 0.08, 0.12, 'sine', 0.12, 2200);
      } else if (kind === 'warn') {
        tone(sfxBus, 520, t, 0.10, 'square', 0.11, 1200);
        tone(sfxBus, 380, t + 0.12, 0.12, 'square', 0.11, 1000);
      } else if (kind === 'capture') {
        tone(sfxBus, 440, t, 0.1, 'triangle', 0.14, 2400);
        tone(sfxBus, 660, t + 0.1, 0.16, 'triangle', 0.16, 2600);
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
        stopDrone();
      }
      return muted;
    }

    function getState() {
      return { muted, mode, droneActive: !!droneOsc, needleLoop: !!(needleAudio && needleAudio.loop) };
    }

    return {
      unlock, setMode, playNeedle, playSideB, stopAll,
      startNightAmbience, playDoorOpen, playFootstep, playChairCreak, playRevealSting,
      sfx, toggleMute, getState
    };
  }

  S.createAudio = createAudio;
})(typeof window !== 'undefined' ? window : globalThis);
