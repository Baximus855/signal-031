// Signal 031 · Part V prototype — boot, input, loop.
(function () {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const audio = createAudio();
  let state = createState();
  let playing = false;
  let acc = 0;
  let last = 0;
  const keys = {};
  const touch = { x: 0, y: 0, active: false };
  let leftHanded = false;
  let actionQueued = false;
  let crouchQueued = false;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function input() {
    const stickX = touch.active ? touch.x : 0;
    const stickY = touch.active ? touch.y : 0;
    return {
      left: keys['ArrowLeft'] || keys['a'] || keys['A'] || stickX < -0.3,
      right: keys['ArrowRight'] || keys['d'] || keys['D'] || stickX > 0.3,
      up: keys['ArrowUp'] || keys['w'] || keys['W'] || stickY < -0.3,
      down: keys['ArrowDown'] || keys['s'] || keys['S'] || stickY > 0.3,
      action: actionQueued,
      crouchToggle: crouchQueued,
      aimX: stickX || (keys['ArrowRight'] || keys['d'] ? 1 : keys['ArrowLeft'] || keys['a'] ? -1 : 0),
      aimY: stickY || (keys['ArrowDown'] || keys['s'] ? 1 : keys['ArrowUp'] || keys['w'] ? -1 : -0.6)
    };
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (!playing) {
      drawFrame(ctx, state, { x: state.player.x, y: state.player.y }, canvas.clientWidth, canvas.clientHeight);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    acc += dt;
    const inp = input();
    while (acc >= DT) {
      step(state, inp);
      acc -= DT;
      actionQueued = false;
      crouchQueued = false;
    }
    drawFrame(ctx, state, { x: state.player.x, y: state.player.y }, canvas.clientWidth, canvas.clientHeight);
    document.getElementById('susVal').textContent = Math.round(state.suspicion);
    const label = document.getElementById('susLabel');
    const dot = document.getElementById('dot');
    if (state.suspicion >= 100) { label.textContent = 'ALERTED'; dot.className = 'on'; }
    else if (state.suspicion > 60) { label.textContent = 'SEARCHING'; dot.className = 'on'; }
    else if (state.suspicion > 25) { label.textContent = 'INVESTIGATING'; dot.className = ''; }
    else { label.textContent = 'CLEAR'; dot.className = ''; }
    document.getElementById('caption').textContent = state.caption;
    if (state.done || state.fail) {
      playing = false;
      document.getElementById('endTitle').textContent = state.done ? 'CHECKPOINT' : 'CAUGHT';
      document.getElementById('endText').textContent = state.caption;
      document.getElementById('end').classList.remove('hidden');
      if (state.done) audio.success(); else audio.alert();
    }
  }
  requestAnimationFrame(loop);

  // Keyboard.
  window.addEventListener('keydown', e => { keys[e.key] = true; if (e.key === ' ') { actionQueued = true; e.preventDefault(); } if (e.key === 'c' || e.key === 'C') crouchQueued = true; });
  window.addEventListener('keyup', e => { keys[e.key] = false; });

  // Stick.
  const stick = document.getElementById('stick');
  const knob = document.getElementById('knob');
  function stickPos(e) {
    const r = stick.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const p = e.touches ? e.touches[0] : e;
    let dx = (p.clientX - cx) / (r.width / 2);
    let dy = (p.clientY - cy) / (r.height / 2);
    const m = Math.hypot(dx, dy) || 1;
    if (m > 1) { dx /= m; dy /= m; }
    touch.x = dx; touch.y = dy; touch.active = true;
    knob.style.left = (33 + dx * 28) + 'px';
    knob.style.top = (33 + dy * 28) + 'px';
  }
  stick.addEventListener('touchstart', e => { stickPos(e); e.preventDefault(); }, { passive: false });
  stick.addEventListener('touchmove', e => { stickPos(e); e.preventDefault(); }, { passive: false });
  stick.addEventListener('touchend', () => { touch.active = false; touch.x = touch.y = 0; knob.style.left = '33px'; knob.style.top = '33px'; });
  stick.addEventListener('mousedown', e => { stickPos(e); });
  window.addEventListener('mousemove', e => { if (e.buttons) stickPos(e); });
  window.addEventListener('mouseup', () => { touch.active = false; touch.x = touch.y = 0; });

  document.getElementById('act').onclick = () => { actionQueued = true; };
  document.getElementById('crouch').onclick = () => { crouchQueued = true; };
  document.getElementById('mute').onclick = function () {
    const on = audio.toggle();
    this.textContent = on ? 'Sound on' : 'Sound off';
    this.setAttribute('aria-pressed', on);
  };
  document.getElementById('hand').onclick = function () {
    leftHanded = !leftHanded;
    document.getElementById('controls').style.flexDirection = leftHanded ? 'row-reverse' : 'row';
    this.textContent = leftHanded ? 'Left hand' : 'Right hand';
  };
  function reset() {
    state = createState();
    playing = true;
    acc = 0;
    document.getElementById('end').classList.add('hidden');
    document.getElementById('title').classList.add('hidden');
  }
  document.getElementById('start').onclick = reset;
  document.getElementById('again').onclick = reset;
  document.getElementById('restart').onclick = reset;
})();
