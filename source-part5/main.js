(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};
  const { createState, restart, retryStage, step, FIXED_DT } = S.sim;
  const { createRenderer } = S.webgl;
  const { updateHud } = S.hud;
  const { createAudio } = S.audio;

  const canvas = document.getElementById('gl');
  const radar = document.getElementById('radar');
  const captionEl = document.getElementById('caption');
  function showErr(msg) { if (captionEl) captionEl.textContent = 'ERR: ' + msg; }
  root.addEventListener('error', (e) => showErr(e.message || 'runtime error'));

  const renderer = createRenderer(canvas);
  const audio = createAudio();
  let state = createState(0);
  let running = false, leftHanded = false, accumulator = 0;
  let lastNow = (root.performance && root.performance.now) ? root.performance.now() : Date.now();

  const keys = Object.create(null);
  const stick = { active: false, id: null, dx: 0, dy: 0 };
  let actionQueued = false, tapQueued = false, fireQueued = false, crouchQueued = false;

  function doResize() { if (renderer) renderer.resize(root.innerWidth || 360, root.innerHeight || 640); }
  doResize();
  root.addEventListener('resize', doResize);

  function showEnd() {
    const endEl = document.getElementById('end');
    const titleEl = document.getElementById('endTitle');
    const textEl = document.getElementById('endText');
    const kickEl = document.getElementById('endKicker');
    const againEl = document.getElementById('again');
    if (kickEl) kickEl.textContent = state.won ? 'SIGNAL KEY ACTIVE' : 'MISSION FAILED';
    if (titleEl) titleEl.textContent = state.won ? 'NEURAL HUB OVERRIDDEN' : 'SNAKE? SNAKE!';
    if (textEl) textEl.textContent = state.stage.caption;
    if (againEl) againEl.textContent = state.won ? 'PLAY AGAIN' : 'RETRY STAGE';
    if (endEl) endEl.classList.remove('hidden');
  }

  function frame(now) {
    try {
      const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      if (running && !state.won && !state.lost) {
        accumulator += dt;
        while (accumulator >= FIXED_DT) {
          step(state, {
            left: keys.KeyA || keys.ArrowLeft, right: keys.KeyD || keys.ArrowRight,
            up: keys.KeyW || keys.ArrowUp, down: keys.KeyS || keys.ArrowDown,
            moveX: stick.dx, moveY: stick.dy,
            action: actionQueued, tap: tapQueued, fire: fireQueued, crouchToggle: crouchQueued
          });
          actionQueued = tapQueued = fireQueued = crouchQueued = false;
          audio.handleEvents(state.events);
          accumulator -= FIXED_DT;
          if (state.won || state.lost) { running = false; showEnd(); break; }
        }
      } else {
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

  const stickEl = document.getElementById('stick'), knobEl = document.getElementById('knob');
  function updateStick(cx, cy) {
    if (!stickEl) return;
    const r = stickEl.getBoundingClientRect();
    const ox = r.left + r.width * 0.5, oy = r.top + r.height * 0.5;
    const rad = Math.max(18, r.width * 0.42);
    let dx = (cx - ox) / rad, dy = (cy - oy) / rad;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    stick.dx = dx; stick.dy = dy;
    if (knobEl) knobEl.style.transform = `translate(${(dx * 28).toFixed(1)}px, ${(dy * 28).toFixed(1)}px)`;
  }
  function resetStick() {
    stick.active = false; stick.id = null; stick.dx = 0; stick.dy = 0;
    if (knobEl) knobEl.style.transform = 'translate(0px, 0px)';
  }
  if (stickEl) {
    stickEl.addEventListener('pointerdown', (e) => {
      stick.active = true; stick.id = e.pointerId;
      if (stickEl.setPointerCapture) stickEl.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    stickEl.addEventListener('pointermove', (e) => { if (stick.active && e.pointerId === stick.id) updateStick(e.clientX, e.clientY); });
    stickEl.addEventListener('pointerup', (e) => { if (e.pointerId === stick.id) resetStick(); });
    stickEl.addEventListener('pointercancel', resetStick);
  }

  function bindClick(id, fn) { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); }
  bindClick('act', () => { actionQueued = true; });
  bindClick('tap', () => { tapQueued = true; });
  bindClick('fire', () => { fireQueued = true; });
  bindClick('crouch', () => { crouchQueued = true; });
  bindClick('mute', () => {
    const next = !audio.isMuted(); audio.setMuted(next);
    const b = document.getElementById('mute');
    if (b) { b.textContent = next ? 'Sound' : 'SFX ON'; b.setAttribute('aria-pressed', String(!next)); }
  });
  bindClick('hand', () => {
    leftHanded = !leftHanded;
    const ctrl = document.getElementById('controls'), b = document.getElementById('hand');
    if (ctrl) ctrl.style.flexDirection = leftHanded ? 'row-reverse' : 'row';
    if (b) b.textContent = leftHanded ? 'L-Hand' : 'R-Hand';
  });

  function startFresh() {
    state = restart(); accumulator = 0;
    lastNow = (root.performance && root.performance.now) ? root.performance.now() : Date.now();
    running = true;
    const t = document.getElementById('title'), e = document.getElementById('end');
    if (t) t.classList.add('hidden'); if (e) e.classList.add('hidden');
    updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  }
  function handleAgain() {
    state = state.won ? restart() : retryStage(state);
    accumulator = 0;
    lastNow = (root.performance && root.performance.now) ? root.performance.now() : Date.now();
    running = true;
    const e = document.getElementById('end'); if (e) e.classList.add('hidden');
    updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  }

  bindClick('start', startFresh);
  bindClick('again', handleAgain);
  bindClick('restart', startFresh);

  if (renderer) renderer.render(state);
  updateHud(state, radar, renderer ? renderer.mode : 'NONE');
  S.main = { getState: () => state, getRenderer: () => renderer, startFresh, frame };
  if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(frame);
})(typeof globalThis !== 'undefined' ? globalThis : this);
