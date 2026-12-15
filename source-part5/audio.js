(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};

  function midiHz(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function createAudio() {
    let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
    let muted = false, unlocked = false, track = 'TITLE';
    let stepIdx = 0, nextTime = 0, timerId = null, needleAudio = null, sideBAudio = null;

    const TRACKS = {
      TITLE: {
        bpm: 92,
        bass: [45,0,57,0, 45,0,48,0, 41,0,53,0, 41,0,43,0, 43,0,55,0, 43,0,45,0, 40,0,52,0, 40,0,47,0],
        lead: [69,0,72,0, 76,0,74,0, 72,0,69,0, 67,0,69,0, 65,0,69,0, 72,0,71,0, 69,0,64,0, 67,0,71,0],
        pad:  [[57,60,64], [53,57,60], [55,59,62], [52,56,59]],
        hat:  [1,0,0,0, 1,0,1,0, 1,0,0,0, 1,0,1,0]
      },
      STEALTH: {
        bpm: 108,
        bass: [40,0,40,0, 43,0,42,0, 40,0,35,0, 38,0,36,0, 40,0,40,0, 43,0,45,0, 42,0,40,0, 38,0,35,0],
        lead: [64,0,0,0, 67,0,0,0, 66,0,0,0, 62,0,0,0, 64,0,0,0, 71,0,0,0, 69,0,67,0, 66,0,0,0],
        pad:  [[52,55,59], [52,55,59], [48,52,55], [47,50,54]],
        hat:  [0,0,1,0, 0,0,1,0, 0,0,1,1, 0,0,1,0]
      },
      EVASION: {
        bpm: 122,
        bass: [40,0,40,40, 0,40,43,0, 40,0,40,40, 0,38,36,0, 40,0,40,40, 0,40,43,0, 42,0,40,0, 38,0,35,0],
        lead: [0,0,64,0, 0,0,67,0, 0,0,66,0, 0,0,62,0, 0,0,64,0, 0,0,71,0, 0,0,69,0, 66,0,0,0],
        pad:  [[52,55,59], [50,53,57], [48,52,55], [47,51,54]],
        hat:  [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1]
      },
      ALERT: {
        bpm: 136,
        bass: [36,0,36,36, 39,0,36,41, 36,0,36,36, 43,0,41,39, 36,0,36,36, 39,0,36,41, 44,0,43,0, 41,39,38,34],
        lead: [52,0,0,55, 0,0,59,0, 57,0,55,0, 52,0,0,0, 55,0,0,59, 0,0,60,0, 59,0,57,0, 55,0,54,0],
        pad:  [[48,51,55], [48,51,55], [44,48,51], [43,46,50]],
        hat:  [1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,1]
      }
    };

    function ensure() {
      if (ctx) return ctx;
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      musicBus.gain.value = 0.56;
      sfxBus.gain.value = 0.72;
      musicBus.connect(master);
      sfxBus.connect(master);
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.25);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      return ctx;
    }

    function tone(bus, freq, t, dur, type, vol, cutoff) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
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
      o.stop(t + dur + 0.02);
    }

    function kick(t, vol) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(132, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g); g.connect(musicBus);
      o.start(t); o.stop(t + 0.15);
    }

    function hatOrSnare(t, isSnare, vol) {
      if (!noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = isSnare ? 'bandpass' : 'highpass';
      f.frequency.setValueAtTime(isSnare ? 1400 : 5200, t);
      const g = ctx.createGain();
      const dur = isSnare ? 0.12 : 0.035;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(musicBus);
      src.start(t); src.stop(t + dur + 0.01);
    }

    function scheduleStep(s, t, stepDur) {
      const tr = TRACKS[track] || TRACKS.STEALTH;
      const bNote = tr.bass[s % tr.bass.length];
      if (bNote) {
        tone(musicBus, midiHz(bNote), t, stepDur * (track === 'TITLE' ? 1.6 : 0.92),
          track === 'ALERT' ? 'sawtooth' : 'triangle',
          track === 'TITLE' ? 0.28 : (track === 'ALERT' ? 0.24 : 0.22),
          track === 'TITLE' ? 920 : (track === 'ALERT' ? 760 : 420));
      }
      const lNote = tr.lead[s % tr.lead.length];
      if (lNote) {
        const lDur = track === 'TITLE' ? stepDur * 1.9 : (track === 'ALERT' ? stepDur * 1.25 : stepDur * 1.5);
        tone(musicBus, midiHz(lNote), t, lDur,
          track === 'TITLE' ? 'triangle' : (track === 'ALERT' ? 'triangle' : 'sine'),
          track === 'TITLE' ? 0.20 : (track === 'ALERT' ? 0.10 : 0.13),
          track === 'TITLE' ? 2200 : (track === 'ALERT' ? 980 : 1300));
      }
      if (s % 8 === 0) {
        const chord = tr.pad[((s / 8) | 0) % tr.pad.length];
        for (let i = 0; i < chord.length; i++) {
          tone(musicBus, midiHz(chord[i]), t, stepDur * 7.6, 'sawtooth', track === 'TITLE' ? 0.075 : 0.04, 880);
        }
      }
      if (track === 'TITLE' && s % 16 === 0) {
        tone(musicBus, 1320, t, 0.22, 'sine', 0.08, 2800);
        kick(t, 0.24);
      }
      if (tr.hat[s % tr.hat.length]) hatOrSnare(t, false, track === 'ALERT' ? 0.075 : 0.045);
      if (track === 'ALERT') {
        if (s % 4 === 0) kick(t, 0.3);
        if (s % 8 === 4) hatOrSnare(t, true, 0.16);
      } else if (track === 'EVASION' && s % 8 === 0) {
        kick(t, 0.2);
      }
    }

    function pump() {
      if (!ctx || muted || ctx.state !== 'running') return;
      const tr = TRACKS[track] || TRACKS.STEALTH;
      const stepDur = 60 / tr.bpm / 4;
      if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.015;
      while (nextTime < ctx.currentTime + 0.18) {
        scheduleStep(stepIdx++, nextTime, stepDur);
        nextTime += stepDur;
      }
    }

    function startLoop() {
      if (timerId !== null || typeof root.setInterval !== 'function') return;
      timerId = root.setInterval(pump, 40);
    }

    function primePlayback(onRunning) {
      if (!ctx || ctx.state !== 'running') return false;
      unlocked = true;
      nextTime = ctx.currentTime + 0.01;
      pump();
      startLoop();
      if (typeof onRunning === 'function') onRunning(true);
      return true;
    }

    function unlock(onRunning) {
      const c = ensure();
      if (!c) return false;
      if (c.state === 'running') return primePlayback(onRunning);
      try {
        const silent = c.createBuffer(1, 1, c.sampleRate);
        const src = c.createBufferSource();
        src.buffer = silent;
        src.connect(c.destination);
        src.start(0);
      } catch (_) {}
      if (typeof c.resume === 'function') {
        const p = c.resume();
        if (p && typeof p.then === 'function') {
          p.then(() => { primePlayback(onRunning); }).catch(() => {});
        }
      }
      return primePlayback(onRunning);
    }

    function setTrack(nextTrack) {
      if (!TRACKS[nextTrack] || nextTrack === track) return;
      track = nextTrack;
      stepIdx = 0;
      if (ctx) nextTime = ctx.currentTime + 0.02;
    }

    function setMuted(next) {
      muted = Boolean(next);
      if (!muted) unlock();
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.04);
      if (needleAudio && muted) needleAudio.pause();
      if (sideBAudio && muted) sideBAudio.pause();
      return muted;
    }

    function sfx(freq, dur, type, vol, cutoff) {
      if (muted) return;
      const c = ensure(); if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      tone(sfxBus, freq, c.currentTime, dur, type || 'triangle', vol || 0.16, cutoff || 2400);
    }

    function stopFinaleAudio() {
      if (needleAudio) { try { needleAudio.pause(); needleAudio.currentTime = 0; } catch (_) {} }
      if (sideBAudio) { try { sideBAudio.pause(); sideBAudio.currentTime = 0; } catch (_) {} }
      if (musicBus && ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setTargetAtTime(0.56, ctx.currentTime, 0.05);
      }
    }

    function playNeedle() {
      if (sideBAudio) { try { sideBAudio.pause(); sideBAudio.currentTime = 0; } catch (_) {} }
      if (muted || typeof Audio !== 'function') return;
      if (musicBus && ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setValueAtTime(0.0, ctx.currentTime);
      }
      if (!needleAudio) { needleAudio = new Audio('./Needle-Point.wav'); needleAudio.preload = 'auto'; }
      needleAudio.currentTime = 0;
      needleAudio.play().catch(() => { sfx(660, 0.18, 'square', 0.16); });
    }

    function playSideB() {
      if (needleAudio) { try { needleAudio.pause(); needleAudio.currentTime = 0; } catch (_) {} }
      if (muted || typeof Audio !== 'function') return;
      if (musicBus && ctx) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setValueAtTime(0.0, ctx.currentTime);
      }
      if (!sideBAudio) { sideBAudio = new Audio('./Side-B.wav'); sideBAudio.preload = 'auto'; sideBAudio.loop = true; }
      sideBAudio.currentTime = 0;
      sideBAudio.play().catch(() => { sfx(440, 0.22, 'sine', 0.14); });
    }

    function handleEvents(events) {
      if (!Array.isArray(events) || muted) return;
      for (const ev of events) {
        if (ev.type === 'tap') sfx(ev.rail ? 640 : 290, 0.09, 'triangle', 0.18, 2200);
        else if (ev.type === 'pickup_wrench' || ev.type === 'pickup_weapon' || ev.type === 'pickup_mag' || ev.type === 'pickup_ration') sfx(720, 0.08, 'sine', 0.16, 2600);
        else if (ev.type === 'read_dossier' || ev.type === 'neural_hub' || ev.type === 'stage_clear') { sfx(520, 0.09, 'sine', 0.18); setTimeout(() => sfx(780, 0.13, 'sine', 0.18), 90); }
        else if (ev.type === 'gunshot') { if (musicBus && ctx) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setValueAtTime(0.22, ctx.currentTime); musicBus.gain.linearRampToValueAtTime(0.56, ctx.currentTime + 0.18); } sfx(ev.owner === 'guard' ? 108 : 148, 0.15, 'sawtooth', 0.28, 1100); if (ctx) hatOrSnare(ctx.currentTime, true, 0.28); }
        else if (ev.type === 'player_hit') sfx(88, 0.18, 'square', 0.24, 600);
        else if (ev.type === 'alert') {
          sfx(980, 0.11, 'square', 0.24, 2800);
          setTimeout(() => sfx(680, 0.18, 'sawtooth', 0.22, 1800), 100);
          setTimeout(() => sfx(980, 0.14, 'square', 0.2, 2800), 260);
        }
        else if (ev.type === 'neck_break') { sfx(170, 0.06, 'sawtooth', 0.24, 900); setTimeout(() => sfx(82, 0.11, 'square', 0.22, 420), 45); }
        else if (ev.type === 'body_hidden') sfx(420, 0.08, 'sine', 0.14, 1600);
        else if (ev.type === 'breaker_blown') { sfx(95, 0.24, 'sawtooth', 0.28, 700); if (ctx) hatOrSnare(ctx.currentTime, true, 0.28); }
        else if (ev.type === 'decoy_land') sfx(230, 0.06, 'triangle', 0.14, 950);
        else if (ev.type === 'codec') { sfx(1180, 0.06, 'sine', 0.18, 3200); setTimeout(() => sfx(1480, 0.09, 'sine', 0.18, 3200), 80); }
        else if (ev.type === 'needle_trigger') playNeedle();
      }
    }

    return { unlock, setTrack, getTrack: () => track, setMuted, isMuted: () => muted, isUnlocked: () => unlocked, handleEvents, playSideB, stopFinaleAudio };
  }

  const api = { createAudio };
  S.audio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
