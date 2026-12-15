(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};
  const math = S.math || (typeof require === 'function' ? require('./math.js') : null);
  const levels = S.levels || (typeof require === 'function' ? require('./levels.js') : null);
  const { clamp, wrapAngle, dist2D } = math;
  const { getStage, tileAt, isSolid, blocksBullet, hasClearLos } = levels;

  const FIXED_DT = 1 / 30;
  const PLAYER_SPEED_STAND = 3.95;
  const PLAYER_SPEED_CROUCH = 2.25;
  const HEDGE_DRAG = 0.52;
  const GUARD_SPEED_PATROL = 1.65;
  const GUARD_SPEED_INVESTIGATE = 2.45;
  const GUARD_SPEED_ALERT = 3.1;
  const BULLET_SPEED = 15.2;
  const GUARD_FIRE_CD = 0.68;
  const GUARD_DAMAGE = 28;
  const AUTO_PICKUP_RANGE = 0.95;
  const USE_RANGE = 1.75;
  const MAG_READ_DURATION = 4.8;
  const MAG_SIGHT_RANGE = 4.6;
  const TAP_RADIUS = 6.5;
  const TAP_COOLDOWN = 0.8;
  const SHOT_NOISE_RADIUS = 11.0;

  function buildFlowField(stage, goalTx, goalTy) {
    const w = stage.w, h = stage.h;
    const dist = new Int16Array(w * h);
    dist.fill(-1);
    const gx = clamp(goalTx | 0, 0, w - 1);
    const gy = clamp(goalTy | 0, 0, h - 1);
    if (isSolid(tileAt(stage, gx, gy))) return dist;
    const q = new Int16Array(w * h);
    let head = 0, tail = 0;
    const startIdx = gy * w + gx;
    dist[startIdx] = 0;
    q[tail++] = startIdx;
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    while (head < tail) {
      const idx = q[head++];
      const cx = idx % w, cy = (idx / w) | 0;
      const nd = dist[idx] + 1;
      for (let i = 0; i < 4; i++) {
        const nx = cx + dirs[i][0], ny = cy + dirs[i][1];
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const ni = ny * w + nx;
        if (dist[ni] !== -1) continue;
        if (isSolid(tileAt(stage, nx, ny))) continue;
        dist[ni] = nd;
        q[tail++] = ni;
      }
    }
    return dist;
  }

  function nextFlowTarget(stage, flow, x, y, fallbackX, fallbackY) {
    if (!flow) return { x: fallbackX, y: fallbackY };
    const w = stage.w, h = stage.h;
    const tx = clamp(Math.floor(x), 0, w - 1);
    const ty = clamp(Math.floor(y), 0, h - 1);
    const curD = flow[ty * w + tx];
    if (curD <= 0) return { x: fallbackX, y: fallbackY };
    let bestD = curD, bestX = tx, bestY = ty;
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    for (let i = 0; i < 4; i++) {
      const nx = tx + dirs[i][0], ny = ty + dirs[i][1];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const d = flow[ny * w + nx];
      if (d >= 0 && d < bestD) { bestD = d; bestX = nx; bestY = ny; }
    }
    // Check clean diagonal shortcuts when both adjacent cardinals are open
    const diags = [[1,1],[1,-1],[-1,1],[-1,-1]];
    for (let i = 0; i < 4; i++) {
      const dx = diags[i][0], dy = diags[i][1];
      const nx = tx + dx, ny = ty + dy;
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      if (isSolid(tileAt(stage, tx + dx, ty)) || isSolid(tileAt(stage, tx, ty + dy))) continue;
      const d = flow[ny * w + nx];
      if (d >= 0 && d < bestD) { bestD = d; bestX = nx; bestY = ny; }
    }
    return { x: bestX + 0.5, y: bestY + 0.5 };
  }

  function buildStageState(stageIndex, carry) {
    const st = getStage(stageIndex);
    const prev = carry || {};
    return {
      index: st.index, totalStages: st.totalStages, name: st.name, outdoor: st.outdoor,
      w: st.w, h: st.h, tiles: st.tiles,
      wrench: st.wrench, weaponCache: st.weaponCache, sleeper: st.sleeper,
      dossiers: st.dossiers, neuralHub: st.neuralHub, terminal: st.terminal, exit: st.exit,
      pickups: st.mags.map((m, i) => ({ id: 'mag_' + i, x: m.x + 0.5, y: m.y + 0.5, active: true })),
      rations: st.rations, ammoPacks: st.ammoPacks,
      droppedMags: [], bullets: [], flashes: [], pulse: null,
      flowField: null, flowGoalX: -1, flowGoalY: -1,
      guards: st.guards.map((g, idx) => {
        const wp0 = g.waypoints[0] || { x: g.x, y: g.y };
        return {
          id: idx, x: g.x + 0.5, y: g.y + 0.5, face: g.face,
          waypoints: g.waypoints.map(p => ({ x: p.x + 0.5, y: p.y + 0.5 })),
          wpIndex: 0, mode: 'patrol',
          targetX: wp0.x + 0.5, targetY: wp0.y + 0.5,
          timer: 0, fireCd: 0.3, walkPhase: idx * 1.7,
          activeMagId: null, mark: ''
        };
      }),
      lights: st.lights.map((l, idx) => ({
        id: idx, x: l.x + 0.5, y: l.y + 0.5, baseYaw: l.yaw, yaw: l.yaw,
        sweep: l.sweep, speed: l.speed, range: l.range, halfFov: l.halfFov
      })),
      player: {
        x: st.spawn.x + 0.5, y: st.spawn.y + 0.5, face: st.spawn.face,
        crouch: false, walkPhase: 0, moving: false, inHedge: false,
        hp: typeof prev.hp === 'number' ? clamp(prev.hp, 25, 100) : 100,
        maxHp: 100, hurtTimer: 0,
        hasWrench: Boolean(prev.hasWrench), hasWeapon: Boolean(prev.hasWeapon),
        ammo: typeof prev.ammo === 'number' ? prev.ammo : 0,
        mags: typeof prev.mags === 'number' ? prev.mags : 1,
        intelCount: typeof prev.intelCount === 'number' ? prev.intelCount : 0,
        tapCd: 0, fireCd: 0
      },
      caption: st.hint
    };
  }

  function createState(stageIndex, carry) {
    const idx = stageIndex || 0;
    const baseCarry = carry || { hp: 100, hasWrench: idx > 0, hasWeapon: idx > 1, ammo: idx > 1 ? 6 : 0, mags: 1, intelCount: Math.min(idx, 2) };
    return {
      time: 0, stageIndex: idx,
      carrySnapshot: { ...baseCarry },
      stage: buildStageState(idx, baseCarry),
      alertPhase: 'CLEAR', alertTimer: 0,
      lastKnownX: 0, lastKnownY: 0,
      spotted: false, needleTriggered: false,
      won: false, lost: false, events: []
    };
  }

  function restart() { return createState(0, { hp: 100, hasWrench: false, hasWeapon: false, ammo: 0, mags: 1, intelCount: 0 }); }
  function retryStage(state) {
    const snap = (state && state.carrySnapshot) ? { ...state.carrySnapshot, hp: 100 } : { hp: 100, hasWrench: false, hasWeapon: false, ammo: 0, mags: 1, intelCount: 0 };
    return createState(state ? state.stageIndex : 0, snap);
  }

  function canOccupy(stage, x, y, r) {
    const pts = [[-r,-r],[r,-r],[-r,r],[r,r]];
    for (let i = 0; i < 4; i++) {
      if (isSolid(tileAt(stage, Math.floor(x + pts[i][0]), Math.floor(y + pts[i][1])))) return false;
    }
    return true;
  }

  function moveToward(stage, g, tx, ty, speed, radius) {
    const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
    if (d <= 0.04) return false;
    const stepLen = Math.min(speed * FIXED_DT, d);
    const gx = (dx / d) * stepLen, gy = (dy / d) * stepLen;
    let moved = false;
    if (canOccupy(stage, g.x + gx, g.y, radius)) { g.x += gx; moved = true; }
    if (canOccupy(stage, g.x, g.y + gy, radius)) { g.y += gy; moved = true; }
    g.face = Math.atan2(dy, dx);
    return moved;
  }

  function nearMetal(stage, px, py) {
    const gx = Math.floor(px), gy = Math.floor(py);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const t = tileAt(stage, gx + dx, gy + dy);
        if (t === 3 || t === 1 || t === 4) {
          if (dist2D(px, py, gx + dx + 0.5, gy + dy + 0.5) <= 1.75) return true;
        }
      }
    }
    return false;
  }

  function isExitUnlocked(st) {
    if (!st.exit) return false;
    if (st.exit.req === 'wrench') return st.player.hasWrench;
    if (st.exit.req === 'doc') return st.dossiers.every(d => d.read);
    return true;
  }

  function getNearbyPrompt(state) {
    const st = state.stage, p = st.player;
    if (st.neuralHub && !st.neuralHub.linked && dist2D(p.x, p.y, st.neuralHub.x + 0.5, st.neuralHub.y + 0.5) <= USE_RANGE) {
      return { label: 'LINK HUB', ready: true };
    }
    if (st.terminal && dist2D(p.x, p.y, st.terminal.x + 0.5, st.terminal.y + 0.5) <= USE_RANGE) {
      const unlocked = !st.neuralHub || st.neuralHub.linked;
      return { label: unlocked ? 'RUN KEY' : 'LOCKED', ready: unlocked };
    }
    return { label: p.mags > 0 ? `DROP MAG (${p.mags})` : 'USE', ready: false };
  }

  function refreshFlow(st, gx, gy) {
    const tx = Math.floor(gx), ty = Math.floor(gy);
    if (!st.flowField || st.flowGoalX !== tx || st.flowGoalY !== ty) {
      st.flowField = buildFlowField(st, tx, ty);
      st.flowGoalX = tx;
      st.flowGoalY = ty;
    }
  }

  function wakeSleeper(st, px, py, state, events, skipAlert) {
    if (!st.sleeper || st.sleeper.awake) return;
    st.sleeper.awake = true;
    st.guards.push({
      id: 99, x: st.sleeper.x + 0.5, y: st.sleeper.y + 0.5,
      face: Math.atan2(py - (st.sleeper.y + 0.5), px - (st.sleeper.x + 0.5)),
      waypoints: [{ x: st.sleeper.x + 0.5, y: st.sleeper.y + 0.5 }, { x: 14.5, y: 10.5 }],
      wpIndex: 0, mode: 'alert', targetX: px, targetY: py,
      timer: 0, fireCd: 0.4, walkPhase: 0, activeMagId: null, mark: '!'
    });
    if (!skipAlert) triggerAlert(state, px, py, events);
  }

  function triggerAlert(state, gx, gy, events) {
    const st = state.stage;
    const wasClear = state.alertPhase !== 'ALERT';
    state.alertPhase = 'ALERT';
    state.alertTimer = 15.0;
    state.lastKnownX = gx;
    state.lastKnownY = gy;
    refreshFlow(st, gx, gy);

    // Alarm wakes any sleeping sentry in the sector and mobilizes EVERY guard
    if (st.sleeper && !st.sleeper.awake) wakeSleeper(st, gx, gy, state, events, true);

    for (const g of st.guards) {
      if (g.mode === 'stunned') continue;
      if (g.mode === 'reading' && g.activeMagId) {
        st.droppedMags = st.droppedMags.filter(m => m.id !== g.activeMagId);
        g.activeMagId = null;
      }
      g.mode = 'alert';
      g.targetX = gx; g.targetY = gy;
      g.mark = '!';
    }
    if (wasClear) {
      st.caption = 'ALARM SOUNDED! Full squad converging - take cover or vanish into hedges!';
      events.push({ type: 'alert' });
    }
  }

  function autoPickup(state, events) {
    const st = state.stage, p = st.player;
    if (st.wrench && !st.wrench.taken && dist2D(p.x, p.y, st.wrench.x + 0.5, st.wrench.y + 0.5) <= AUTO_PICKUP_RANGE) {
      st.wrench.taken = true; p.hasWrench = true;
      st.caption = 'Wrench grabbed on the move. Tap metal rails to pull guards or breach the NE bulkhead.';
      events.push({ type: 'pickup_wrench' });
    }
    if (st.weaponCache && !st.weaponCache.taken && dist2D(p.x, p.y, st.weaponCache.x + 0.5, st.weaponCache.y + 0.5) <= AUTO_PICKUP_RANGE) {
      st.weaponCache.taken = true; p.hasWeapon = true; p.ammo += 8;
      st.caption = 'Sidearm scavenged (+8 rds). Firing alerts the sector - shoot from cover.';
      events.push({ type: 'pickup_weapon' });
    }
    for (const doc of st.dossiers) {
      if (!doc.read && dist2D(p.x, p.y, doc.x + 0.5, doc.y + 0.5) <= AUTO_PICKUP_RANGE) {
        doc.read = true; p.intelCount += 1;
        st.caption = 'FILE SECURED: ' + doc.title + ' - Exit unlocked!';
        events.push({ type: 'read_dossier', id: doc.id });
      }
    }
    for (const pk of st.pickups) {
      if (pk.active && dist2D(p.x, p.y, pk.x, pk.y) <= AUTO_PICKUP_RANGE) {
        pk.active = false; p.mags += 1;
        st.caption = 'Picked up decoy magazine.';
        events.push({ type: 'pickup_mag' });
      }
    }
    for (const rat of st.rations) {
      if (rat.active && dist2D(p.x, p.y, rat.x, rat.y) <= AUTO_PICKUP_RANGE) {
        rat.active = false; p.hp = clamp(p.hp + 40, 0, p.maxHp);
        st.caption = 'Ration consumed (+40 LIFE).';
        events.push({ type: 'pickup_ration' });
      }
    }
    for (const am of st.ammoPacks) {
      if (am.active && dist2D(p.x, p.y, am.x, am.y) <= AUTO_PICKUP_RANGE) {
        am.active = false; p.hasWeapon = true; p.ammo += 6;
        st.caption = `Ammo pack grabbed (${p.ammo} rds).`;
        events.push({ type: 'pickup_weapon' });
      }
    }
  }

  function triggerTap(state, events) {
    const st = state.stage, p = st.player;
    if (!p.hasWrench) {
      st.caption = 'No wrench yet. Run over the wrench on the dock to grab it.';
      events.push({ type: 'no_wrench' });
      return;
    }
    if (p.tapCd > 0) return;
    p.tapCd = TAP_COOLDOWN;
    const onMetal = nearMetal(st, p.x, p.y);
    const reach = onMetal ? TAP_RADIUS * 1.25 : TAP_RADIUS * 0.72;
    st.pulse = { x: p.x, y: p.y, radius: reach, age: 0, maxAge: 0.5 };
    events.push({ type: 'tap', rail: onMetal, x: p.x, y: p.y });
    let pulled = 0;
    refreshFlow(st, p.x, p.y);
    for (const g of st.guards) {
      if (g.mode === 'reading' || g.mode === 'stunned' || g.mode === 'alert') continue;
      if (dist2D(p.x, p.y, g.x, g.y) <= reach) {
        g.mode = 'investigate'; g.mark = '?';
        g.targetX = p.x; g.targetY = p.y; g.timer = 4.6;
        g.face = Math.atan2(p.y - g.y, p.x - g.x);
        pulled++;
      }
    }
    st.caption = onMetal
      ? (pulled > 0 ? 'Steel clang echoed - guard routing to investigate.' : 'Clang echoed. No guard in earshot.')
      : 'Tap beside a metal rail, wall, or crate for a louder clang.';
  }

  function triggerUse(state, events) {
    const st = state.stage, p = st.player;
    if (st.neuralHub && !st.neuralHub.linked && dist2D(p.x, p.y, st.neuralHub.x + 0.5, st.neuralHub.y + 0.5) <= USE_RANGE) {
      st.neuralHub.linked = true;
      st.caption = 'Neural Hub linked! Firewall dropped - push North and run Needle-Point.wav!';
      events.push({ type: 'neural_hub' });
      return;
    }
    if (st.terminal && dist2D(p.x, p.y, st.terminal.x + 0.5, st.terminal.y + 0.5) <= USE_RANGE) {
      if (st.neuralHub && !st.neuralHub.linked) {
        st.caption = 'Terminal firewalled! Link the East Neural Hub first.';
        events.push({ type: 'locked' });
        return;
      }
      state.needleTriggered = true; state.won = true;
      st.caption = 'NEEDLE-POINT.WAV KEY ENGAGED - ONYX neural network transferred to your command.';
      events.push({ type: 'needle_trigger' });
      return;
    }
    if (p.mags > 0) {
      const dropDist = p.crouch ? 0.65 : 1.35;
      let mx = p.x + Math.cos(p.face) * dropDist, my = p.y + Math.sin(p.face) * dropDist;
      if (!canOccupy(st, mx, my, 0.22)) { mx = p.x; my = p.y; }
      p.mags -= 1;
      st.droppedMags.push({ id: 'drop_' + state.time.toFixed(2) + '_' + st.droppedMags.length, x: mx, y: my, readByGuardId: null });
      st.caption = 'Decoy magazine dropped. Guards spotting it stop to inspect.';
      events.push({ type: 'place_mag', x: mx, y: my });
      return;
    }
    st.caption = 'No decoy mags left. Run over gear to auto-pickup.';
  }

  function spawnBullet(st, fromX, fromY, yaw, owner) {
    const vx = Math.cos(yaw) * BULLET_SPEED;
    const vy = Math.sin(yaw) * BULLET_SPEED;
    st.bullets.push({ x: fromX + Math.cos(yaw) * 0.4, y: fromY + Math.sin(yaw) * 0.4, vx, vy, owner, life: 1.0 });
    st.flashes.push({ x: fromX + Math.cos(yaw) * 0.45, y: fromY + Math.sin(yaw) * 0.45, age: 0, maxAge: 0.1 });
  }

  function triggerFire(state, events) {
    const st = state.stage, p = st.player;
    if (p.fireCd > 0) return;
    if (!p.hasWeapon || p.ammo <= 0) {
      st.caption = p.hasWeapon ? 'Sidearm empty! Grab an ammo pack or use stealth.' : 'Unarmed. Scavenge the sidearm in Stage 2 first.';
      events.push({ type: 'dry_fire' });
      return;
    }
    p.ammo -= 1; p.fireCd = 0.28;
    let aim = p.face, bestD = 7.5;
    for (const g of st.guards) {
      if (g.mode === 'stunned') continue;
      const d = dist2D(p.x, p.y, g.x, g.y);
      const a = Math.atan2(g.y - p.y, g.x - p.x);
      if (d < bestD && Math.abs(wrapAngle(a - p.face)) < 0.35 && hasClearLos(st, p.x, p.y, g.x, g.y)) {
        bestD = d; aim = a;
      }
    }
    spawnBullet(st, p.x, p.y, aim, 'player');
    st.pulse = { x: p.x, y: p.y, radius: SHOT_NOISE_RADIUS, age: 0, maxAge: 0.45 };
    events.push({ type: 'gunshot', owner: 'player', ammo: p.ammo });
    if (st.sleeper && !st.sleeper.awake && dist2D(p.x, p.y, st.sleeper.x + 0.5, st.sleeper.y + 0.5) <= 8.5) {
      wakeSleeper(st, p.x, p.y, state, events, false);
    }
    refreshFlow(st, p.x, p.y);
    for (const g of st.guards) {
      if (g.mode === 'stunned' || g.mode === 'alert') continue;
      if (dist2D(p.x, p.y, g.x, g.y) <= SHOT_NOISE_RADIUS) {
        g.mode = 'investigate'; g.mark = '?'; g.targetX = p.x; g.targetY = p.y; g.timer = 6.0;
        g.face = Math.atan2(p.y - g.y, p.x - g.x);
      }
    }
    st.caption = `Sidearm fired (${p.ammo} rds left). Gunfire alerts nearby sentries.`;
  }

  function advanceStage(state, events) {
    const p = state.stage.player;
    const nextIdx = state.stageIndex + 1;
    const carry = {
      hp: clamp(p.hp + 25, 40, 100),
      hasWrench: p.hasWrench, hasWeapon: p.hasWeapon,
      ammo: p.ammo, mags: Math.max(1, p.mags), intelCount: p.intelCount
    };
    state.stageIndex = nextIdx;
    state.carrySnapshot = { ...carry };
    state.stage = buildStageState(nextIdx, carry);
    state.alertPhase = 'CLEAR';
    state.alertTimer = 0;
    state.spotted = false;
    events.push({ type: 'stage_clear', nextStage: nextIdx });
  }

  function step(state, input) {
    const inp = input || {};
    const events = [];
    state.events = events;
    if (state.won || state.lost) return state;

    state.time += FIXED_DT;
    const st = state.stage, p = st.player;
    if (p.tapCd > 0) p.tapCd = Math.max(0, p.tapCd - FIXED_DT);
    if (p.fireCd > 0) p.fireCd = Math.max(0, p.fireCd - FIXED_DT);
    if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - FIXED_DT);
    if (st.pulse) { st.pulse.age += FIXED_DT; if (st.pulse.age >= st.pulse.maxAge) st.pulse = null; }
    st.flashes = st.flashes.filter(f => { f.age += FIXED_DT; return f.age < f.maxAge; });
    if (inp.crouchToggle) p.crouch = !p.crouch;

    p.inHedge = tileAt(st, Math.floor(p.x), Math.floor(p.y)) === 2;

    let mx = 0, my = 0;
    if (inp.left) mx -= 1;
    if (inp.right) mx += 1;
    if (inp.up) my -= 1;
    if (inp.down) my += 1;
    if (typeof inp.moveX === 'number' || typeof inp.moveY === 'number') {
      const ax = inp.moveX || 0, ay = inp.moveY || 0;
      if (Math.hypot(ax, ay) > 0.08) { mx = ax; my = ay; }
    }
    const len = Math.hypot(mx, my);
    p.moving = len > 0.01;
    if (p.moving) {
      const mag = Math.min(1, len);
      const nx = mx / len, ny = my / len;
      let spd = (p.crouch ? PLAYER_SPEED_CROUCH : PLAYER_SPEED_STAND) * mag;
      if (p.inHedge) spd *= HEDGE_DRAG;
      const sx = nx * spd * FIXED_DT, sy = ny * spd * FIXED_DT;
      if (canOccupy(st, p.x + sx, p.y, 0.26)) p.x += sx;
      if (canOccupy(st, p.x, p.y + sy, 0.26)) p.y += sy;
      p.face = Math.atan2(ny, nx);
      p.walkPhase += FIXED_DT * (p.inHedge ? 5.5 : (p.crouch ? 7.5 : 12.5));
    }
    p.inHedge = tileAt(st, Math.floor(p.x), Math.floor(p.y)) === 2;

    autoPickup(state, events);

    if (st.sleeper && !st.sleeper.awake && p.moving && !p.crouch && !p.inHedge) {
      if (dist2D(p.x, p.y, st.sleeper.x + 0.5, st.sleeper.y + 0.5) <= 2.75) {
        wakeSleeper(st, p.x, p.y, state, events, false);
        st.caption = 'Footsteps woke the sleeping sentry - full squad converging!';
      }
    }

    if (st.exit && dist2D(p.x, p.y, st.exit.x + 0.5, st.exit.y + 0.5) <= 0.95) {
      if (isExitUnlocked(st)) {
        advanceStage(state, events);
        return state;
      } else {
        st.caption = st.exit.req === 'wrench'
          ? 'Bulkhead jammed! Run over the wrench on the dock first.'
          : 'Exit locked! Recover the intel file in this sector first.';
      }
    }

    if (inp.action) triggerUse(state, events);
    if (inp.tap) triggerTap(state, events);
    if (inp.fire) triggerFire(state, events);

    const nextBullets = [];
    for (const b of st.bullets) {
      b.x += b.vx * FIXED_DT;
      b.y += b.vy * FIXED_DT;
      b.life -= FIXED_DT;
      if (b.life <= 0) continue;
      if (blocksBullet(tileAt(st, Math.floor(b.x), Math.floor(b.y)))) continue;
      if (b.owner === 'guard') {
        if (dist2D(b.x, b.y, p.x, p.y) <= 0.44) {
          p.hp = clamp(p.hp - GUARD_DAMAGE, 0, p.maxHp);
          p.hurtTimer = 0.28;
          events.push({ type: 'player_hit', hp: p.hp });
          if (p.hp <= 0) {
            state.lost = true;
            st.caption = 'KIA - Cut down by squad gunfire.';
            events.push({ type: 'caught' });
            return state;
          }
          continue;
        }
      } else if (b.owner === 'player') {
        let hitGuard = false;
        for (const g of st.guards) {
          if (g.mode === 'stunned') continue;
          if (dist2D(b.x, b.y, g.x, g.y) <= 0.48) {
            g.mode = 'stunned'; g.timer = 11.0; g.mark = '';
            st.caption = 'Guard neutralized!';
            events.push({ type: 'guard_down' });
            hitGuard = true;
            break;
          }
        }
        if (hitGuard) continue;
      }
      nextBullets.push(b);
    }
    st.bullets = nextBullets;

    for (const l of st.lights) {
      l.yaw = l.baseYaw + Math.sin(state.time * l.speed + l.id * 1.4) * l.sweep;
    }

    let anySpotted = false;
    for (const g of st.guards) {
      if (g.mode === 'stunned') {
        g.timer -= FIXED_DT;
        if (g.timer <= 0) { g.mode = 'patrol'; g.mark = ''; }
        continue;
      }
      if (g.fireCd > 0) g.fireCd = Math.max(0, g.fireCd - FIXED_DT);

      if (g.mode === 'reading') {
        g.timer -= FIXED_DT;
        if (g.timer <= 0) {
          if (g.activeMagId) st.droppedMags = st.droppedMags.filter(m => m.id !== g.activeMagId);
          g.activeMagId = null; g.mode = 'patrol'; g.mark = '';
          st.caption = 'Guard tossed the magazine and resumed patrol.';
        }
        continue;
      }

      if (g.mode !== 'alert') {
        for (const dm of st.droppedMags) {
          if (dm.readByGuardId !== null && dm.readByGuardId !== g.id) continue;
          const dMag = dist2D(g.x, g.y, dm.x, dm.y);
          const toMag = Math.atan2(dm.y - g.y, dm.x - g.x);
          const seesMag = dMag <= MAG_SIGHT_RANGE && Math.abs(wrapAngle(toMag - g.face)) <= 0.72 && hasClearLos(st, g.x, g.y, dm.x, dm.y);
          if (dMag <= 1.05) {
            g.mode = 'reading'; g.timer = MAG_READ_DURATION; g.face = toMag; g.activeMagId = dm.id; dm.readByGuardId = g.id; g.mark = '?';
            st.caption = 'Guard distracted by magazine - move past quickly.';
            events.push({ type: 'guard_reading', guardId: g.id });
            break;
          } else if (seesMag && g.mode !== 'investigate') {
            g.mode = 'investigate'; g.mark = '?'; g.targetX = dm.x; g.targetY = dm.y; g.timer = 4.2; g.activeMagId = dm.id;
            refreshFlow(st, dm.x, dm.y);
          }
        }
        if (g.mode === 'reading') continue;
      }

      const dPlayer = dist2D(g.x, g.y, p.x, p.y);
      const toPlayer = Math.atan2(p.y - g.y, p.x - g.x);
      const visRange = p.inHedge ? 1.15 : (p.crouch ? 3.8 : 5.6);
      const fov = g.mode === 'alert' ? 1.25 : 0.54;
      const seesPlayer = dPlayer <= visRange && Math.abs(wrapAngle(toPlayer - g.face)) <= fov && hasClearLos(st, g.x, g.y, p.x, p.y);

      if (seesPlayer) {
        anySpotted = true;
        triggerAlert(state, p.x, p.y, events);
      }

      if (g.mode === 'alert') {
        const directLos = seesPlayer || (dPlayer <= 6.8 && hasClearLos(st, g.x, g.y, p.x, p.y) && !p.inHedge);
        if (directLos) {
          g.face = toPlayer;
          if (g.fireCd <= 0) {
            g.fireCd = GUARD_FIRE_CD;
            const spread = Math.sin(state.time * 19.3 + g.id * 4.1) * 0.06;
            spawnBullet(st, g.x, g.y, toPlayer + spread, 'guard');
            events.push({ type: 'gunshot', owner: 'guard' });
          }
          if (dPlayer > 2.9) {
            moveToward(st, g, p.x, p.y, GUARD_SPEED_ALERT * 0.72, 0.25);
            g.walkPhase += FIXED_DT * 9.5;
          }
        } else {
          // Route around walls via BFS flow field so ALL guards converge on player
          const stepGoal = nextFlowTarget(st, st.flowField, g.x, g.y, state.lastKnownX, state.lastKnownY);
          if (dist2D(g.x, g.y, state.lastKnownX, state.lastKnownY) > 0.55) {
            moveToward(st, g, stepGoal.x, stepGoal.y, GUARD_SPEED_ALERT, 0.25);
            g.walkPhase += FIXED_DT * 11.0;
          } else {
            g.face = wrapAngle(g.face + FIXED_DT * 2.1);
          }
        }
      } else if (g.mode === 'investigate') {
        g.timer -= FIXED_DT;
        if (dist2D(g.x, g.y, g.targetX, g.targetY) > 0.35) {
          const stepGoal = nextFlowTarget(st, st.flowField, g.x, g.y, g.targetX, g.targetY);
          moveToward(st, g, stepGoal.x, stepGoal.y, GUARD_SPEED_INVESTIGATE, 0.25);
          g.walkPhase += FIXED_DT * 8.5;
        }
        if (g.timer <= 0) { g.mode = 'patrol'; g.mark = ''; }
      } else {
        const wp = g.waypoints[g.wpIndex];
        if (dist2D(g.x, g.y, wp.x, wp.y) <= 0.32) {
          g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
        } else {
          const moved = moveToward(st, g, wp.x, wp.y, GUARD_SPEED_PATROL, 0.25);
          if (!moved) g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
          g.walkPhase += FIXED_DT * 6.5;
        }
      }
    }

    for (const l of st.lights) {
      if (p.inHedge) continue;
      const eff = p.crouch ? l.range * 0.8 : l.range;
      if (dist2D(l.x, l.y, p.x, p.y) <= eff) {
        const ang = Math.abs(wrapAngle(Math.atan2(p.y - l.y, p.x - l.x) - l.yaw));
        if (ang <= l.halfFov && hasClearLos(st, l.x, l.y, p.x, p.y)) {
          anySpotted = true;
          triggerAlert(state, p.x, p.y, events);
        }
      }
    }

    state.spotted = anySpotted;
    if (state.alertPhase === 'ALERT') {
      if (anySpotted) {
        state.alertTimer = 15.0;
      } else {
        state.alertTimer -= FIXED_DT;
        if (state.alertTimer <= 6.5) {
          state.alertPhase = 'EVASION';
          st.caption = 'EVASION - Squad sweeping last known coordinates. Stay out of sight.';
        }
      }
    } else if (state.alertPhase === 'EVASION') {
      state.alertTimer -= FIXED_DT;
      if (state.alertTimer <= 0) {
        state.alertPhase = 'CAUTION';
        state.alertTimer = 5.0;
        for (const g of st.guards) if (g.mode === 'alert') { g.mode = 'patrol'; g.mark = '?'; }
      }
    } else if (state.alertPhase === 'CAUTION') {
      state.alertTimer -= FIXED_DT;
      if (state.alertTimer <= 0) {
        state.alertPhase = 'CLEAR';
        for (const g of st.guards) if (g.mode === 'patrol') g.mark = '';
      }
    }

    return state;
  }

  const api = { FIXED_DT, GUARD_DAMAGE, createState, restart, retryStage, step, getNearbyPrompt, isExitUnlocked, buildFlowField };
  S.sim = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
