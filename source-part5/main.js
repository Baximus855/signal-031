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
  let state = createState(0, null, difficulty);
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
    if (kickEl) kickEl.textContent = state.won ? 'SIGNAL KEY ACTIVE' : 'CODEC 031.00 // SIGNAL LOST';
    if (titleEl) titleEl.textContent = state.won ? 'NEURAL HUB OVERRIDDEN' : 'VESPER? VESPER!';
    if (textEl) textEl.textContent = state.stage.caption;
    if (againEl) againEl.textContent = state.won ? 'PLAY AGAIN' : 'RETRY STAGE';
    if (endEl) endEl.classList.remove('hidden');
    syncTrack();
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
      state = createState(0, null, difficulty);
      updateHud(state, radar, renderer ? renderer.mode : 'NONE');
    }
    unlockAudio();
  }
  bindClick('diffEasy', () => setDifficulty('easy'));
  bindClick('diffReal', () => setDifficulty('realistic'));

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
    state = restart(difficulty); accumulator = 0; paused = false;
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
    state = state.won ? restart(difficulty) : retryStage(state);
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
  bindClick('restart', startFresh);

  renderObjectives(state);
  if (renderer) renderer.render(state);
  updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  S.main = { getState: () => state, getRenderer: () => renderer, getAudio: () => audio, isPaused: () => paused, startFresh, frame };
  if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(frame);
})(typeof globalThis !== 'undefined' ? globalThis : this);
