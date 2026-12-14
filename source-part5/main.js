(function () {
  const canvas = document.getElementById('gl');
  const radar = document.getElementById('radar');
  const renderer = typeof createRenderer === 'function' ? createRenderer(canvas) : null;
  const audio = typeof createAudio === 'function' ? createAudio() : null;

  let state = createState();
  let running = false;
  let accumulator = 0;
  let lastNow = 0;
  let leftHanded = false;

  const keys = Object.create(null);
  const stickState = { active: false, pointerId: null, dx: 0, dy: 0 };
  let actionQueued = false;
  let tapQueued = false;
  let fireQueued = false;
  let crouchQueued = false;

  function syncViewport() {
    const view = document.getElementById('view');
    const w = view ? view.clientWidth : window.innerWidth;
    const h = view ? view.clientHeight : window.innerHeight;
    if (renderer) renderer.resize(w, h);
  }

  window.addEventListener('resize', syncViewport);
  syncViewport();

  function sampleInput() {
    let moveX = stickState.active ? stickState.dx : 0;
    let moveY = stickState.active ? stickState.dy : 0;

    if (keys['ArrowLeft'] || keys['KeyA']) moveX -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) moveX += 1;
    if (keys['ArrowUp'] || keys['KeyW']) moveY -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) moveY += 1;

    const mag = Math.hypot(moveX, moveY);
    if (mag > 1) {
      moveX /= mag;
      moveY /= mag;
    }

    const inp = {
      left: moveX < -0.2,
      right: moveX > 0.2,
      up: moveY < -0.2,
      down: moveY > 0.2,
      moveX,
      moveY,
      action: actionQueued,
      tap: tapQueued,
      fire: fireQueued,
      crouchToggle: crouchQueued
    };

    actionQueued = false;
    tapQueued = false;
    fireQueued = false;
    crouchQueued = false;
    return inp;
  }

  function showEndOverlay() {
    const endEl = document.getElementById('end');
    const titleEl = document.getElementById('endTitle');
    const textEl = document.getElementById('endText');
    if (titleEl) titleEl.textContent = state.won ? 'OVERRIDE' : 'COMPROMISED';
    if (textEl) {
      textEl.textContent = state.needleTriggered
        ? 'Part I audio signal key unlocked the neural network. Command authority transferred.'
        : (state.stage.caption || (state.won ? 'Objective complete.' : 'Detected by installation security.'));
    }
    if (endEl) endEl.classList.remove('hidden');
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!lastNow) lastNow = now;
    const frameDt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    if (running) {
      accumulator += frameDt;
      const inp = sampleInput();
      while (accumulator >= FIXED_DT) {
        step(state, inp);
        inp.action = false;
        inp.tap = false;
        inp.fire = false;
        inp.crouchToggle = false;
        accumulator -= FIXED_DT;

        if (audio && state.events && state.events.length) {
          audio.handleEvents(state.events);
        }
        if (state.won || state.lost) {
          running = false;
          showEndOverlay();
          break;
        }
      }
    }

    if (renderer) renderer.render(state);
    updateHud(state, radar);
  }

  requestAnimationFrame(tick);

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'KeyE') {
      actionQueued = true;
      e.preventDefault();
    } else if (e.code === 'KeyT' || e.code === 'KeyF') {
      tapQueued = true;
    } else if (e.code === 'KeyG' || e.code === 'ShiftLeft') {
      fireQueued = true;
    } else if (e.code === 'KeyC' || e.code === 'ControlLeft') {
      crouchQueued = true;
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  const stickEl = document.getElementById('stick');
  const knobEl = document.getElementById('knob');
  const maxKnob = 28;

  function updateStickFromClient(clientX, clientY) {
    if (!stickEl) return;
    const rect = stickEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const r = Math.max(16, rect.width * 0.42);
    let dx = (clientX - cx) / r;
    let dy = (clientY - cy) / r;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    stickState.dx = dx;
    stickState.dy = dy;
    if (knobEl) {
      knobEl.style.transform = `translate(${(dx * maxKnob).toFixed(1)}px, ${(dy * maxKnob).toFixed(1)}px)`;
    }
  }

  function resetStick() {
    stickState.active = false;
    stickState.pointerId = null;
    stickState.dx = 0;
    stickState.dy = 0;
    if (knobEl) knobEl.style.transform = 'translate(0px, 0px)';
  }

  if (stickEl) {
    stickEl.addEventListener('pointerdown', (e) => {
      stickState.active = true;
      stickState.pointerId = e.pointerId;
      stickEl.setPointerCapture(e.pointerId);
      updateStickFromClient(e.clientX, e.clientY);
    });
    stickEl.addEventListener('pointermove', (e) => {
      if (stickState.active && e.pointerId === stickState.pointerId) {
        updateStickFromClient(e.clientX, e.clientY);
      }
    });
    stickEl.addEventListener('pointerup', (e) => {
      if (e.pointerId === stickState.pointerId) resetStick();
    });
    stickEl.addEventListener('pointercancel', resetStick);
  }

  const actBtn = document.getElementById('act');
  const tapBtn = document.getElementById('tap');
  const fireBtn = document.getElementById('fire');
  const crouchBtn = document.getElementById('crouch');
  const muteBtn = document.getElementById('mute');
  const handBtn = document.getElementById('hand');
  const restartBtn = document.getElementById('restart');
  const startBtn = document.getElementById('start');
  const againBtn = document.getElementById('again');

  if (actBtn) actBtn.addEventListener('click', () => { actionQueued = true; });
  if (tapBtn) tapBtn.addEventListener('click', () => { tapQueued = true; });
  if (fireBtn) fireBtn.addEventListener('click', () => { fireQueued = true; });
  if (crouchBtn) crouchBtn.addEventListener('click', () => { crouchQueued = true; });

  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      if (!audio) return;
      const nextMuted = !audio.isMuted();
      audio.setMuted(nextMuted);
      muteBtn.textContent = nextMuted ? 'Sound off' : 'Sound on';
      muteBtn.setAttribute('aria-pressed', String(!nextMuted));
    });
  }

  if (handBtn) {
    handBtn.addEventListener('click', () => {
      leftHanded = !leftHanded;
      const ctrl = document.getElementById('controls');
      if (ctrl) ctrl.style.flexDirection = leftHanded ? 'row-reverse' : 'row';
      handBtn.textContent = leftHanded ? 'Left hand' : 'Right hand';
    });
  }

  function startRun() {
    state = restart();
    accumulator = 0;
    lastNow = performance.now();
    running = true;
    const titleEl = document.getElementById('title');
    const endEl = document.getElementById('end');
    if (titleEl) titleEl.classList.add('hidden');
    if (endEl) endEl.classList.add('hidden');
    updateHud(state, radar);
  }

  if (startBtn) startBtn.addEventListener('click', startRun);
  if (againBtn) againBtn.addEventListener('click', startRun);
  if (restartBtn) restartBtn.addEventListener('click', startRun);

  updateHud(state, radar);
})();
