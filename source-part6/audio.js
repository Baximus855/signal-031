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
      musicBus.gain.value = 0.42;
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
      const atk = dur > 0.6 ? Math.min(0.14, dur * 0.2) : Math.min(0.012, dur * 0.2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(Math.max(0.001, vol || 0.12), t + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, dur));
      if (cutoff) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(cutoff, t);
        o.connect(f); f.connect(g);
      } else {
        o.connect(g);
      }
      g.connect(bus);
      o.start(t);
      o.stop(t + Math.max(0.04, dur) + 0.04);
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
      g.gain.linearRampToValueAtTime(Math.max(0.001, vol || 0.08), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.025, dur));
      src.connect(f); f.connect(g); g.connect(bus);
      src.start(t);
      src.stop(t + Math.max(0.025, dur) + 0.02);
    }

    function kick(t, vol) {
      if (!ctx || !musicBus) return;
      const v = vol || 0.34;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(165, t);
      if (typeof o.frequency.exponentialRampToValueAtTime === 'function') o.frequency.exponentialRampToValueAtTime(52, t + 0.11);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(musicBus);
      o.start(t); o.stop(t + 0.18);
      noiseHit(musicBus, t, 0.022, 2400, 1.5, v * 0.26);
    }

    function snare(t, vol) {
      if (!ctx || !musicBus) return;
      const v = vol || 0.24;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(215, t);
      if (typeof o.frequency.exponentialRampToValueAtTime === 'function') o.frequency.exponentialRampToValueAtTime(125, t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v * 0.65, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g); g.connect(musicBus);
      o.start(t); o.stop(t + 0.12);
      noiseHit(musicBus, t, 0.13, 1850, 0.85, v);
      noiseHit(musicBus, t, 0.08, 4200, 1.1, v * 0.55);
    }

    function hat(t, vol, open) {
      noiseHit(musicBus, t, open ? 0.12 : 0.032, 6600, 2.0, vol || 0.07);
    }

    function powerChord(freq, t, dur, vol, cutoff) {
      const cut = cutoff || 1150;
      tone(musicBus, freq, t, dur, 'sawtooth', vol, cut);
      tone(musicBus, freq * 1.498, t, dur, 'sawtooth', vol * 0.72, cut * 1.15);
      tone(musicBus, freq * 2, t, dur * 0.9, 'square', vol * 0.34, cut * 1.3);
    }

    const TAC_RIFFS = [
      [73.42,0,73.42,73.42,0,0,87.31,0,73.42,0,73.42,73.42,0,0,82.41,77.78],
      [73.42,0,73.42,73.42,0,0,98,0,87.31,0,82.41,0,77.78,0,73.42,0],
      [116.54,0,116.54,116.54,0,0,116.54,0,130.81,0,130.81,0,116.54,0,98,0],
      [110,0,110,110,0,0,110,0,110,0,98,0,87.31,82.41,77.78,0]
    ];
    const TAC_LEADS = [
      [293.66,0,0,293.66,349.23,0,329.63,0,293.66,0,0,0,440,0,349.23,0],
      [329.63,0,0,293.66,349.23,0,392,0,349.23,0,329.63,0,293.66,0,0,0],
      [466.16,0,0,466.16,440,0,392,0,523.25,0,0,466.16,440,0,392,0],
      [440,0,0,440,392,0,349.23,0,329.63,0,311.13,0,293.66,0,0,0]
    ];

    function tick() {
      if (!ctx || muted || ctx.state !== 'running') return;
      if (mode === 'silent' || mode === 'wav') return;
      const t = ctx.currentTime + 0.02;
      if (mode === 'tactical') {
        const bar = Math.floor(step / 16) % 8, hBar = bar % 4, s = step % 16, chorus = bar >= 4;
        if (s === 0 || s === 6 || s === 8 || (chorus && s === 10) || (hBar === 3 && s === 14)) kick(t, chorus ? 0.36 : 0.31);
        if (s === 4 || s === 12) snare(t, chorus ? 0.26 : 0.22);
        else if (hBar === 3 && (s === 14 || s === 15)) snare(t, s === 15 ? 0.24 : 0.16);
        if (s === 14 && hBar !== 3) hat(t, 0.09, true);
        else if (s % 2 === 0) hat(t, s % 4 === 2 ? 0.075 : 0.048, false);
        else if (chorus && (s === 3 || s === 11)) hat(t, 0.04, false);
        const root = TAC_RIFFS[hBar][s];
        if (root > 0) {
          const accent = (s === 0 || s === 6 || s === 8 || s === 12);
          powerChord(root, t, accent ? 0.21 : 0.11, chorus ? 0.145 : 0.13, chorus ? (accent ? 1480 : 1120) : (accent ? 1240 : 940));
        }
        if (!chorus) {
          if (s === 0 || s === 8) tone(musicBus, hBar === 2 ? 466.16 : 440, t, 0.09, 'square', 0.042, 1400);
        } else {
          const lead = TAC_LEADS[hBar][s];
          if (lead > 0) {
            const lDur = (s === 0 || s === 8 || s === 12) ? 0.34 : 0.21;
            tone(musicBus, lead, t, lDur, 'sawtooth', 0.105, 2050);
            tone(musicBus, lead, t + 0.004, lDur * 0.9, 'square', 0.05, 1650);
          }
        }
      } else if (mode === 'spire') {
        const bar = Math.floor(step / 16) % 4, s = step % 16;
        const r = [73.42, 73.42, 77.78, 69.30][bar];
        if (s === 0) kick(t, 0.32);
        if (s === 8) snare(t, 0.17);
        if (s % 4 === 0) {
          tone(musicBus, r, t, 0.44, 'sawtooth', 0.14, 520);
          tone(musicBus, r * 2, t, 0.38, 'triangle', 0.11, 780);
        }
        if (s === 12) tone(musicBus, bar % 2 === 0 ? 587.33 : 622.25, t, 0.45, 'sine', 0.07, 1500);
        if (s === 0 && bar % 2 === 0) {
          const pad = bar === 0 ? [220, 293.66, 349.23] : [233.08, 293.66, 392];
          tone(musicBus, pad[0], t, 3.4, 'triangle', 0.075, 680);
          tone(musicBus, pad[1], t + 0.05, 3.2, 'sine', 0.065, 920);
          tone(musicBus, pad[2], t + 0.1, 3.0, 'sine', 0.05, 1100);
        }
      } else if (mode === 'endingA') {
        const chords = [[73.42,146.83,174.61,220],[116.54,146.83,174.61,220],[130.81,164.81,196,261.63],[110,164.81,220,261.63]];
        if (step % 32 === 0) {
          const ch = chords[Math.floor(step / 32) % chords.length];
          tone(musicBus, ch[0], t, 3.7, 'triangle', 0.12, 340);
          tone(musicBus, ch[1], t, 3.6, 'sine', 0.095, 520);
          tone(musicBus, ch[2], t + 0.08, 3.3, 'sine', 0.065, 680);
          tone(musicBus, ch[3], t + 0.16, 3.1, 'sine', 0.05, 820);
        }
        if (step % 32 === 16) tone(musicBus, [293.66,261.63,220,174.61][Math.floor(step / 32) % 4], t, 1.9, 'triangle', 0.055, 880);
      } else if (mode === 'briefing') {
        const bar = Math.floor(step / 16) % 4, s = step % 16;
        const bass = [110,110,130.81,110,146.83,130.81,98,110];
        const lead = [220,0,261.63,329.63,293.66,0,261.63,246.94];
        if (s === 0 || s === 8) kick(t, 0.22);
        if (s === 4 || s === 12) hat(t, 0.065, false);
        if (s % 4 === 0) {
          const idx = Math.floor(step / 4) % bass.length;
          tone(musicBus, bass[idx], t, 0.34, 'sawtooth', 0.15, 760);
          tone(musicBus, bass[idx] * 2, t, 0.24, 'triangle', 0.11, 1280);
        }
        if (s % 8 === 0) {
          const l = lead[Math.floor(step / 8) % lead.length];
          if (l > 0) tone(musicBus, l, t, 0.44, 'triangle', 0.12, 1650);
        }
        if (s === 0 && bar === 0) tone(musicBus, 440, t, 0.18, 'sine', 0.08, 1800);
      }
      step++;
    }

    function unlock() {
      const c = ensure();
      if (!c) return false;
      if (c.state === 'suspended') c.resume().catch(() => {});
      if (timerId === null && typeof root.setInterval === 'function') {
        timerId = root.setInterval(tick, 125);
        if (timerId && typeof timerId.unref === 'function') timerId.unref();
      }
      return true;
    }

    function zeroSynthBus() {
      if (musicBus && ctx) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setValueAtTime(0.0, ctx.currentTime); }
    }

    function restoreSynthBus(level) {
      if (musicBus && ctx) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setValueAtTime(level !== undefined ? level : 0.42, ctx.currentTime); }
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
      mode = nextMode; step = 0; stopDrone();
      if (nextMode === 'tactical' || nextMode === 'spire' || nextMode === 'endingA' || nextMode === 'briefing') {
        stopWav();
        restoreSynthBus(nextMode === 'tactical' ? 0.44 : (nextMode === 'briefing' ? 0.36 : 0.38));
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
