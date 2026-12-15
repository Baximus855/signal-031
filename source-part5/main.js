(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};
  const { createState, restart, retryStage, step, FIXED_DT } = S.sim;
  const { createRenderer } = S.webgl;
  const { updateHud, renderObjectives } = S.hud;
  const { createAudio } = S.audio;

  const canvas = document.getElementById('gl');
  const radar = document.getElementById('radar');
  const captionEl = document.getElementById('caption');
  function showErr(msg) { if (captionEl) captionEl.textContent = 'ERR: ' + msg; }
  root.addEventListener('error', (e) => showErr(e.message || 'runtime error'));

  const renderer = createRenderer(canvas);
  const audio = createAudio();
  audio.setTrack('TITLE');

  let difficulty = 'easy';
  let startStage = 0;
  let state = restart(difficulty, startStage);
  let running = false, paused = false, leftHanded = false, accumulator = 0;
  let lastNow = (root.performance && root.performance.now) ? root.performance.now() : Date.now();

  const keys = Object.create(null);
  const stick = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  let actionQueued = false, tapQueued = false, fireQueued = false, crouchQueued = false, peekHeld = false;

  function setAudioHint(runningNow) {
    const hint = document.getElementById('audioHint');
    if (!hint) return;
    if (audio.isMuted()) hint.textContent = 'Music muted. Tap BGM button to enable.';
    else if (runningNow) hint.textContent = 'Briefing music playing.';
    else hint.textContent = 'Tap screen or Objectives tab to engage briefing music.';
  }

  function unlockAudio() {
    if (!audio || audio.isMuted()) return;
    const active = audio.unlock(() => setAudioHint(true));
    if (active) setAudioHint(true);
  }
  root.addEventListener('click', unlockAudio, true);
  root.addEventListener('touchend', unlockAudio, true);
  root.addEventListener('pointerup', unlockAudio, true);
  root.addEventListener('keydown', unlockAudio, true);
  unlockAudio();

  function syncTrack() {
    if (!audio) return;
    if (!running) audio.setTrack('TITLE');
    else if (state.alertPhase === 'ALERT') audio.setTrack('ALERT');
    else if (state.alertPhase === 'EVASION') audio.setTrack('EVASION');
    else audio.setTrack('STEALTH');
  }

  function doResize() { if (renderer) renderer.resize(root.innerWidth || 360, root.innerHeight || 640); }
  doResize();
  root.addEventListener('resize', doResize);

  function showEnd() {
    const endEl = document.getElementById('end');
    const titleEl = document.getElementById('endTitle');
    const textEl = document.getElementById('endText');
    const kickEl = document.getElementById('endKicker');
    const againEl = document.getElementById('again');
    const choiceWrap = document.getElementById('choiceWrap');
    const finaleWrap = document.getElementById('finaleWrap');
    const endActions = document.getElementById('endActions');

    if (state.won) {
      if (kickEl) kickEl.textContent = 'SIGNAL KEY ENGAGED // NEEDLE-POINT.WAV';
      if (titleEl) titleEl.textContent = 'THE OTHER SHORE';
      if (textEl) textEl.textContent = 'Vesper, the ONYX neural relay is unlocked under your fingers. Issue the final directive.';
      if (choiceWrap) choiceWrap.classList.remove('hidden');
      if (finaleWrap) finaleWrap.classList.add('hidden');
      if (endActions) endActions.classList.add('hidden');
    } else {
      if (kickEl) kickEl.textContent = 'CODEC 031.00 // SIGNAL LOST';
      if (titleEl) titleEl.textContent = 'VESPER? VESPER!';
      if (textEl) textEl.textContent = state.stage.caption;
      if (againEl) againEl.textContent = 'RETRY STAGE';
      if (choiceWrap) choiceWrap.classList.add('hidden');
      if (finaleWrap) finaleWrap.classList.add('hidden');
      if (endActions) endActions.classList.remove('hidden');
      syncTrack();
    }
    if (endEl) endEl.classList.remove('hidden');
  }

  function resolveFinale(choice) {
    unlockAudio();
    if (audio && audio.playSideB) audio.playSideB();
    const kickEl = document.getElementById('endKicker');
    const titleEl = document.getElementById('endTitle');
    const textEl = document.getElementById('endText');
    const choiceWrap = document.getElementById('choiceWrap');
    const finaleWrap = document.getElementById('finaleWrap');
    const epiEl = document.getElementById('finaleEpilogue');
    const stingerEl = document.getElementById('stingerMsg');
    const endActions = document.getElementById('endActions');
    const againEl = document.getElementById('again');

    if (choice === 'sever') {
      if (kickEl) kickEl.textContent = 'DIRECTIVE // NETWORK SEVERED';
      if (titleEl) titleEl.textContent = 'SILENCE ON THE SHORE';
      if (textEl) textEl.textContent = 'Needle-Point.wav burned through every ONYX relay node.';
      if (epiEl) epiEl.textContent = 'Vesper slams the breaker across the neural bus. Across the breakwater, every red optic flickers out. The operatives wake up to their own minds for the first time in years, and the shore falls dark.';
      if (stingerEl) stingerEl.textContent = '"Vesper... you burned the local relay, not the source. Needle-Point was never an off switch. Signal 031 is already broadcasting on a deeper band. Part VI begins in the dark."';
    } else {
      if (kickEl) kickEl.textContent = 'DIRECTIVE // COMMAND SEIZED';
      if (titleEl) titleEl.textContent = 'THE NEW STANDARD';
      if (textEl) textEl.textContent = 'ONYX command authority transferred to Vesper.';
      if (epiEl) epiEl.textContent = 'Vesper locks the override into the core. Patrol rifles drop in unison across all four sectors. The network lives, the truth stays buried or weaponized by a single hand, and the weight of the standard shifts onto Vesper.';
      if (stingerEl) stingerEl.textContent = '"Careful, Vesper. Holding the frequency does not mean you own who listens on the other end. An unrecognized carrier just answered on 031.99. Part VI is inbound."';
    }
    if (choiceWrap) choiceWrap.classList.add('hidden');
    if (finaleWrap) finaleWrap.classList.remove('hidden');
    if (endActions) endActions.classList.remove('hidden');
    if (againEl) againEl.textContent = 'PLAY AGAIN';
  }

  function frame(now) {
    try {
      const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      if (running && !paused && !state.won && !state.lost) {
        accumulator += dt;
        while (accumulator >= FIXED_DT) {
          step(state, {
            left: keys.KeyA || keys.ArrowLeft, right: keys.KeyD || keys.ArrowRight,
            up: keys.KeyW || keys.ArrowUp, down: keys.KeyS || keys.ArrowDown,
            moveX: stick.dx, moveY: stick.dy,
            action: actionQueued, tap: tapQueued, fire: fireQueued, crouchToggle: crouchQueued, peek: peekHeld || keys.ShiftLeft || keys.ShiftRight || keys.KeyQ
          });
          actionQueued = tapQueued = fireQueued = crouchQueued = false;
          audio.handleEvents(state.events);
          syncTrack();
          accumulator -= FIXED_DT;
          if (state.won || state.lost) { running = false; showEnd(); break; }
        }
      } else if (!paused) {
        state.time += dt;
        for (const l of state.stage.lights) l.yaw = l.baseYaw + Math.sin(state.time * l.speed) * l.sweep;
      }
      if (renderer) renderer.render(state);
      updateHud(state, radar, renderer ? renderer.mode : 'NONE');
    } catch (err) {
      showErr(err && err.message ? err.message : String(err));
    }
    if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(frame);
  }

  root.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'KeyE' || e.code === 'Space') actionQueued = true;
    else if (e.code === 'KeyT' || e.code === 'KeyF') tapQueued = true;
    else if (e.code === 'KeyG') fireQueued = true;
    else if (e.code === 'KeyC') crouchQueued = true;
  });
  root.addEventListener('keyup', (e) => { keys[e.code] = false; });

  const touchPad = document.getElementById('touchPad');
  const stickEl = document.getElementById('stick');
  const knobEl = document.getElementById('knob');
  const MAX_R = 54, FOLLOW_R = 68;

  function placeStick(cx, cy) {
    if (!stickEl) return;
    stickEl.style.left = (cx - 66) + 'px';
    stickEl.style.top = (cy - 66) + 'px';
    stickEl.style.right = 'auto';
    stickEl.style.bottom = 'auto';
  }
  function dockStick() {
    if (!stickEl) return;
    stickEl.style.left = ''; stickEl.style.top = '';
    stickEl.style.right = ''; stickEl.style.bottom = '';
    stickEl.classList.remove('active');
    if (knobEl) knobEl.style.transform = 'translate(0px, 0px)';
  }
  function updateFloatingStick(cx, cy) {
    let dx = cx - stick.ox, dy = cy - stick.oy;
    let dist = Math.hypot(dx, dy);
    if (dist > FOLLOW_R) {
      const pull = dist - FOLLOW_R;
      stick.ox += (dx / dist) * pull; stick.oy += (dy / dist) * pull;
      placeStick(stick.ox, stick.oy);
      dx = cx - stick.ox; dy = cy - stick.oy; dist = Math.hypot(dx, dy);
    }
    if (dist < 5) {
      stick.dx = 0; stick.dy = 0;
      if (knobEl) knobEl.style.transform = 'translate(0px, 0px)';
      return;
    }
    const norm = Math.min(1, (dist - 5) / (MAX_R - 5));
    stick.dx = (dx / dist) * norm; stick.dy = (dy / dist) * norm;
    if (knobEl) knobEl.style.transform = `translate(${(stick.dx * MAX_R).toFixed(1)}px, ${(stick.dy * MAX_R).toFixed(1)}px)`;
  }
  function resetStick() { stick.active = false; stick.id = null; stick.dx = 0; stick.dy = 0; dockStick(); }

  if (touchPad) {
    touchPad.addEventListener('pointerdown', (e) => {
      if (stick.active || paused) return;
      unlockAudio();
      stick.active = true; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY;
      if (touchPad.setPointerCapture) { try { touchPad.setPointerCapture(e.pointerId); } catch (_) {} }
      if (stickEl) { stickEl.classList.add('active'); placeStick(stick.ox, stick.oy); }
      updateFloatingStick(e.clientX, e.clientY);
    });
    touchPad.addEventListener('pointermove', (e) => {
      if (stick.active && e.pointerId === stick.id) updateFloatingStick(e.clientX, e.clientY);
    });
    touchPad.addEventListener('pointerup', (e) => { if (e.pointerId === stick.id) resetStick(); });
    touchPad.addEventListener('pointercancel', resetStick);
  }

  function bindClick(id, fn) { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); }
  function bindAction(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (e && e.stopPropagation) e.stopPropagation();
      unlockAudio();
      fn();
    });
  }

  function setDifficulty(mode) {
    difficulty = mode === 'realistic' ? 'realistic' : 'easy';
    const bEasy = document.getElementById('diffEasy');
    const bReal = document.getElementById('diffReal');
    const desc = document.getElementById('diffDesc');
    if (bEasy) bEasy.classList.toggle('active', difficulty === 'easy');
    if (bReal) bReal.classList.toggle('active', difficulty === 'realistic');
    if (desc) {
      desc.textContent = difficulty === 'realistic'
        ? 'Lethal rules: 50 DMG (2-hit KIA), sharp patrols, no radar cones.'
        : 'Recon rules: 18 DMG hits, full Soliton radar, +50 rations.';
    }
    if (!running) {
      state = restart(difficulty, startStage);
      renderObjectives(state);
      updateHud(state, radar, renderer ? renderer.mode : 'NONE');
    }
    unlockAudio();
  }
  bindClick('diffEasy', () => setDifficulty('easy'));
  bindClick('diffReal', () => setDifficulty('realistic'));

  function setStartStage(idx) {
    startStage = Math.max(0, Math.min(3, idx | 0));
    for (let i = 0; i < 4; i++) {
      const b = document.getElementById('sec' + i);
      if (b) b.classList.toggle('active', i === startStage);
    }
    if (!running) {
      state = restart(difficulty, startStage);
      renderObjectives(state);
      if (renderer) renderer.render(state);
      updateHud(state, radar, renderer ? renderer.mode : 'NONE');
    }
    unlockAudio();
  }
  bindClick('sec0', () => setStartStage(0));
  bindClick('sec1', () => setStartStage(1));
  bindClick('sec2', () => setStartStage(2));
  bindClick('sec3', () => setStartStage(3));
  bindClick('choiceSever', () => resolveFinale('sever'));
  bindClick('choiceSeize', () => resolveFinale('seize'));

  function setTitleTab(which) {
    const tb = document.getElementById('tabBrief'), to = document.getElementById('tabObj');
    const pb = document.getElementById('paneBrief'), po = document.getElementById('paneObj');
    const isObj = which === 'obj';
    if (tb) tb.classList.toggle('active', !isObj);
    if (to) to.classList.toggle('active', isObj);
    if (pb) pb.classList.toggle('active', !isObj);
    if (po) po.classList.toggle('active', isObj);
    if (isObj) renderObjectives(state);
    unlockAudio();
  }
  bindClick('tabBrief', () => setTitleTab('brief'));
  bindClick('tabObj', () => setTitleTab('obj'));

  bindClick('objBtn', () => {
    unlockAudio();
    const titleEl = document.getElementById('title');
    if (titleEl && !titleEl.classList.contains('hidden')) {
      setTitleTab('obj');
      return;
    }
    paused = true;
    peekHeld = false;
    resetStick();
    renderObjectives(state);
    const m = document.getElementById('objModal');
    if (m) m.classList.remove('hidden');
  });
  bindClick('closeObj', () => {
    paused = false;
    lastNow = (root.performance && root.performance.now) ? root.performance.now() : Date.now();
    const m = document.getElementById('objModal');
    if (m) m.classList.add('hidden');
  });

  // Dual-thumb pointerdown actions work seamlessly while steering thumb is held down
  bindAction('act', () => { actionQueued = true; });
  bindAction('tap', () => { tapQueued = true; });
  bindAction('fire', () => { fireQueued = true; });
  bindAction('crouch', () => { crouchQueued = true; });
  const peekEl = document.getElementById('peek');
  if (peekEl) {
    peekEl.addEventListener('pointerdown', (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (e && e.stopPropagation) e.stopPropagation();
      unlockAudio();
      peekHeld = true;
      if (peekEl.setPointerCapture && e && e.pointerId !== undefined) { try { peekEl.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    const stopPeek = () => { peekHeld = false; };
    peekEl.addEventListener('pointerup', stopPeek);
    peekEl.addEventListener('pointercancel', stopPeek);
    peekEl.addEventListener('lostpointercapture', stopPeek);
  }

  bindClick('mute', () => {
    const next = !audio.isMuted();
    audio.setMuted(next);
    const b = document.getElementById('mute');
    if (b) { b.textContent = next ? 'Muted' : 'BGM ON'; b.setAttribute('aria-pressed', String(!next)); }
    setAudioHint(!next && audio.isUnlocked());
  });
  bindClick('hand', () => {
    leftHanded = !leftHanded;
    const ctrl = document.getElementById('controls'), b = document.getElementById('hand');
    if (ctrl) ctrl.classList.toggle('leftHand', leftHanded);
    if (stickEl) stickEl.classList.toggle('leftHand', leftHanded);
    if (b) b.textContent = leftHanded ? 'L-Hand' : 'R-Hand';
  });

  function startFresh() {
    unlockAudio();
    peekHeld = false;
    resetStick();
    if (audio && audio.stopFinaleAudio) audio.stopFinaleAudio();
    state = restart(difficulty, startStage); accumulator = 0; paused = false;
    lastNow = (root.performance && root.performance.now) ? root.performance.now() : Date.now();
    running = true;
    syncTrack();
    renderObjectives(state);
    const t = document.getElementById('title'), e = document.getElementById('end'), m = document.getElementById('objModal');
    if (t) t.classList.add('hidden'); if (e) e.classList.add('hidden'); if (m) m.classList.add('hidden');
    if (renderer) renderer.render(state);
    updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  }
  function handleAgain() {
    unlockAudio();
    peekHeld = false;
    resetStick();
    if (audio && audio.stopFinaleAudio) audio.stopFinaleAudio();
    state = state.won ? restart(difficulty, 0) : retryStage(state);
    accumulator = 0; paused = false;
    lastNow = (root.performance && root.performance.now) ? root.performance.now() : Date.now();
    running = true;
    syncTrack();
    renderObjectives(state);
    const e = document.getElementById('end'); if (e) e.classList.add('hidden');
    if (renderer) renderer.render(state);
    updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  }

  bindClick('start', startFresh);
  bindClick('again', handleAgain);
  function goTitle() {
    unlockAudio();
    if (audio && audio.stopFinaleAudio) audio.stopFinaleAudio();
    peekHeld = false;
    resetStick();
    running = false; paused = false;
    state = restart(difficulty, startStage);
    syncTrack();
    renderObjectives(state);
    const t = document.getElementById('title'), e = document.getElementById('end'), m = document.getElementById('objModal');
    if (t) t.classList.remove('hidden'); if (e) e.classList.add('hidden'); if (m) m.classList.add('hidden');
    if (renderer) renderer.render(state);
    updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  }
  bindClick('toTitle', goTitle);
  bindClick('restart', startFresh);

  renderObjectives(state);
  if (renderer) renderer.render(state);
  updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  S.main = { getState: () => state, getRenderer: () => renderer, getAudio: () => audio, isPaused: () => paused, startFresh, frame };
  if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(frame);
})(typeof globalThis !== 'undefined' ? globalThis : this);
