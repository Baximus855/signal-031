(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};
  const math = S.math || (typeof require === 'function' ? require('./math.js') : null);
  const levels = S.levels || (typeof require === 'function' ? require('./levels.js') : null);
  const { clamp, lerp, wrapAngle, dist2D } = math;
  const { getStage, tileAt, isSolid, blocksBullet, hasClearLos } = levels;

  const FIXED_DT = 1 / 30;
  const PLAYER_SPEED_STAND = 3.95;
  const PLAYER_SPEED_CROUCH = 2.25;
  const PLAYER_SPEED_DRAG = 1.85;
  const HEDGE_DRAG = 0.52;
  const GUARD_SPEED_PATROL = 1.65;
  const GUARD_SPEED_INVESTIGATE = 2.45;
  const GUARD_SPEED_ALERT = 3.15;
  const BULLET_SPEED = 15.6;
  const AUTO_PICKUP_RANGE = 0.95;
  const USE_RANGE = 1.75;
  const CQC_RANGE = 1.60;
  const MAG_READ_DURATION = 5.6;
  const MAG_SIGHT_RANGE = 4.8;
  const DECOY_THROW_DIST = 3.2;
  const DECOY_FLIGHT_DUR = 0.24;
  const DECOY_THUD_RADIUS = 3.6;
  const TAP_RADIUS = 6.5;
  const TAP_COOLDOWN = 0.8;
  const SHOT_NOISE_RADIUS = 11.0;

  const DIFFICULTIES = {
    easy: {
      id: 'easy', label: 'EASY',
      guardDamage: 18, guardFireCd: 0.88,
      visStand: 5.0, visCrouch: 3.4,
      alertTime: 9.0, evasionAt: 4.0, cautionTime: 3.0,
      rationHeal: 50, radarCones: true, radarJamEvasion: false
    },
    realistic: {
      id: 'realistic', label: 'REAL',
      guardDamage: 50, guardFireCd: 0.50,
      visStand: 6.4, visCrouch: 4.3,
      alertTime: 13.5, evasionAt: 6.0, cautionTime: 4.5,
      rationHeal: 35, radarCones: false, radarJamEvasion: true
    }
  };

  let runSeq = 1;

  function getDifficulty(id) {
    return DIFFICULTIES[id === 'realistic' ? 'realistic' : 'easy'];
  }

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

  function getCachedFlow(stage, gx, gy) {
    const tx = clamp(Math.floor(gx), 0, stage.w - 1);
    const ty = clamp(Math.floor(gy), 0, stage.h - 1);
    const key = tx + ',' + ty;
    if (!stage.flowCache) stage.flowCache = Object.create(null);
    if (!stage.flowCache[key]) stage.flowCache[key] = buildFlowField(stage, tx, ty);
    return stage.flowCache[key];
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
      wrench: st.wrench, weaponCache: st.weaponCache, sleeper: st.sleeper, breaker: st.breaker,
      dossiers: st.dossiers, neuralHub: st.neuralHub, terminal: st.terminal, exit: st.exit,
      pickups: st.mags.map((m, i) => ({ id: 'decoy_' + i, x: m.x + 0.5, y: m.y + 0.5, active: true })),
      rations: st.rations, ammoPacks: st.ammoPacks,
      droppedMags: [], thrownDecoys: [], bullets: [], flashes: [], pulse: null,
      flowCache: Object.create(null),
      guards: st.guards.map((g, idx) => {
        const wp0 = g.waypoints[0] || { x: g.x, y: g.y };
        return {
          id: idx, x: g.x + 0.5, y: g.y + 0.5, face: g.face,
          waypoints: g.waypoints.map(p => ({ x: p.x + 0.5, y: p.y + 0.5 })),
          wpIndex: 0, mode: 'patrol',
          targetX: wp0.x + 0.5, targetY: wp0.y + 0.5,
          timer: 0, fireCd: 0.3, walkPhase: idx * 1.7,
          activeMagId: null, mark: '', bodyHidden: false, bodyFound: false
        };
      }),
      lights: st.lights.map((l, idx) => ({
        id: idx, x: l.x + 0.5, y: l.y + 0.5, baseYaw: l.yaw, yaw: l.yaw,
        sweep: l.sweep, speed: l.speed, range: l.range, halfFov: l.halfFov
      })),
      player: {
        x: st.spawn.x + 0.5, y: st.spawn.y + 0.5, face: st.spawn.face,
        crouch: false, walkPhase: 0, moving: false, inHedge: false,
        draggingGuardId: null,
        peeking: false, peekAmt: 0, peekX: st.spawn.x + 0.5, peekY: st.spawn.y + 0.5, peekDirX: Math.cos(st.spawn.face), peekDirY: Math.sin(st.spawn.face),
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

  function createState(stageIndex, carry, diffId) {
    const idx = stageIndex || 0;
    const diff = getDifficulty(diffId);
    const baseCarry = carry || { hp: 100, hasWrench: idx > 0, hasWeapon: idx > 1, ammo: idx > 1 ? 6 : 0, mags: 1, intelCount: Math.min(idx, 2) };
    return {
      runId: runSeq++,
      time: 0, stageIndex: idx,
      difficulty: diff.id,
      diffCfg: diff,
      carrySnapshot: { ...baseCarry },
      stage: buildStageState(idx, baseCarry),
      codec: { freq: 'CODEC 031.00 // HANDLER', text: '', timer: 0 },
      alertPhase: 'CLEAR', alertTimer: 0, hedgeSweepTimer: 0,
      lastKnownX: 0, lastKnownY: 0,
      spotted: false, needleTriggered: false,
      won: false, lost: false, events: []
    };
  }

  function restart(diffId, stageIdx) {
    const idx = clamp(stageIdx | 0, 0, 3);
    const carry = idx === 0
      ? { hp: 100, hasWrench: false, hasWeapon: false, ammo: 0, mags: 1, intelCount: 0 }
      : { hp: 100, hasWrench: true, hasWeapon: idx > 1, ammo: idx > 1 ? 8 : 0, mags: 2, intelCount: Math.max(0, Math.min(idx - 1, 2)) };
    return createState(idx, carry, diffId);
  }
  function retryStage(state) {
    const diffId = state ? state.difficulty : 'easy';
    const snap = (state && state.carrySnapshot) ? { ...state.carrySnapshot, hp: 100 } : { hp: 100, hasWrench: false, hasWeapon: false, ammo: 0, mags: 1, intelCount: 0 };
    return createState(state ? state.stageIndex : 0, snap, diffId);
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

  function routeToward(stage, g, goalX, goalY, speed, radius) {
    if (dist2D(g.x, g.y, goalX, goalY) <= 1.25 && hasClearLos(stage, g.x, g.y, goalX, goalY)) {
      return moveToward(stage, g, goalX, goalY, speed, radius);
    }
    const flow = getCachedFlow(stage, goalX, goalY);
    const stepGoal = nextFlowTarget(stage, flow, g.x, g.y, goalX, goalY);
    return moveToward(stage, g, stepGoal.x, stepGoal.y, speed, radius);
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

  function findTakedownTarget(st) {
    const p = st.player;
    if (p.draggingGuardId !== null) return null;
    for (const g of st.guards) {
      if (g.mode === 'dead' || g.mode === 'stunned' || g.mode === 'alert') continue;
      if (dist2D(p.x, p.y, g.x, g.y) > CQC_RANGE) continue;
      if (g.mode === 'reading') return g;
      const fromGuard = Math.atan2(p.y - g.y, p.x - g.x);
      if (Math.abs(wrapAngle(fromGuard - g.face)) >= 1.05) return g;
    }
    return null;
  }

  function findDraggableBody(st) {
    const p = st.player;
    if (p.draggingGuardId !== null) return null;
    for (const g of st.guards) {
      if (g.mode !== 'dead' || g.bodyHidden) continue;
      if (dist2D(p.x, p.y, g.x, g.y) <= CQC_RANGE) return g;
    }
    return null;
  }

  function getNearbyPrompt(state) {
    const st = state.stage, p = st.player;
    if (p.draggingGuardId !== null) {
      return { label: p.inHedge ? 'HIDE BODY' : 'DROP BODY', ready: true, style: 'ready' };
    }
    if (findTakedownTarget(st)) {
      return { label: 'BREAK NECK', ready: true, style: 'lethal' };
    }
    if (findDraggableBody(st)) {
      return { label: 'DRAG BODY', ready: true, style: 'ready' };
    }
    if (st.neuralHub && !st.neuralHub.linked && dist2D(p.x, p.y, st.neuralHub.x + 0.5, st.neuralHub.y + 0.5) <= USE_RANGE) {
      return { label: 'LINK HUB', ready: true, style: 'ready' };
    }
    if (st.terminal && dist2D(p.x, p.y, st.terminal.x + 0.5, st.terminal.y + 0.5) <= USE_RANGE) {
      const unlocked = !st.neuralHub || st.neuralHub.linked;
      return { label: unlocked ? 'RUN KEY' : 'LOCKED', ready: unlocked, style: unlocked ? 'ready' : 'prim' };
    }
    return { label: p.mags > 0 ? `TOSS DECOY (${p.mags})` : 'USE', ready: false, style: 'prim' };
  }

  function wakeSleeper(st, px, py, state, events, skipAlert) {
    if (!st.sleeper || st.sleeper.awake) return;
    st.sleeper.awake = true;
    st.guards.push({
      id: 99, x: st.sleeper.x + 0.5, y: st.sleeper.y + 0.5,
      face: Math.atan2(py - (st.sleeper.y + 0.5), px - (st.sleeper.x + 0.5)),
      waypoints: [{ x: st.sleeper.x + 0.5, y: st.sleeper.y + 0.5 }, { x: 14.5, y: 10.5 }],
      wpIndex: 0, mode: 'alert', targetX: px, targetY: py,
      timer: 0, fireCd: 0.4, walkPhase: 0, activeMagId: null, mark: '!',
      bodyHidden: false, bodyFound: false
    });
    if (!skipAlert) triggerAlert(state, px, py, events, false);
  }

  function triggerAlert(state, gx, gy, events, isBodySweep, customMsg) {
    const st = state.stage, cfg = state.diffCfg;
    const wasAlert = state.alertPhase === 'ALERT';
    state.alertPhase = 'ALERT';
    state.alertTimer = cfg.alertTime;
    state.lastKnownX = gx;
    state.lastKnownY = gy;
    if (isBodySweep) state.hedgeSweepTimer = Math.max(state.hedgeSweepTimer, 20.0);

    if (st.sleeper && !st.sleeper.awake) wakeSleeper(st, gx, gy, state, events, true);

    for (const g of st.guards) {
      if (g.mode === 'stunned' || g.mode === 'dead') continue;
      if (g.mode === 'reading' && g.activeMagId) {
        st.droppedMags = st.droppedMags.filter(m => m.id !== g.activeMagId);
        g.activeMagId = null;
      }
      g.mode = 'alert';
      g.targetX = gx; g.targetY = gy;
      g.mark = '!';
    }
    if (!wasAlert || customMsg) {
      st.caption = customMsg || (isBodySweep
        ? 'BODY FOUND! HIGH ALERT - Squad sweeping every hedge!'
        : 'ALARM SOUNDED! Full squad converging - break sightlines fast!');
      events.push({ type: 'alert' });
    }
  }

  function autoPickup(state, events) {
    const st = state.stage, p = st.player, cfg = state.diffCfg;
    if (st.wrench && !st.wrench.taken && dist2D(p.x, p.y, st.wrench.x + 0.5, st.wrench.y + 0.5) <= AUTO_PICKUP_RANGE) {
      st.wrench.taken = true; p.hasWrench = true;
      st.caption = 'Wrench grabbed. Tap metal rails to pull guards or breach the NE bulkhead.';
      events.push({ type: 'pickup_wrench' });
    }
    if (st.weaponCache && !st.weaponCache.taken && dist2D(p.x, p.y, st.weaponCache.x + 0.5, st.weaponCache.y + 0.5) <= AUTO_PICKUP_RANGE) {
      st.weaponCache.taken = true;
      const hadGun = p.hasWeapon;
      p.hasWeapon = true; p.ammo += 8;
      st.caption = hadGun ? `Extra 9mm ammo grabbed (${p.ammo} rds).` : 'Sidearm scavenged (8 rds). Stay stealthy until forced to shoot.';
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
        st.caption = 'Picked up distraction decoy. Toss it on the run to lure a guard.';
        events.push({ type: 'pickup_mag' });
      }
    }
    for (const rat of st.rations) {
      if (rat.active && dist2D(p.x, p.y, rat.x, rat.y) <= AUTO_PICKUP_RANGE) {
        rat.active = false; p.hp = clamp(p.hp + cfg.rationHeal, 0, p.maxHp);
        st.caption = `Ration consumed (+${cfg.rationHeal} LIFE).`;
        events.push({ type: 'pickup_ration' });
      }
    }
    for (const am of st.ammoPacks) {
      if (am.active && dist2D(p.x, p.y, am.x, am.y) <= AUTO_PICKUP_RANGE) {
        am.active = false; p.hasWeapon = true; p.ammo += 6;
        st.caption = `9mm ammo grabbed (${p.ammo} rds).`;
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
    for (const g of st.guards) {
      if (g.mode === 'reading' || g.mode === 'stunned' || g.mode === 'dead' || g.mode === 'alert') continue;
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

  function computeThrowLanding(st, px, py, face) {
    const dx = Math.cos(face), dy = Math.sin(face);
    let lx = px, ly = py;
    const steps = Math.ceil(DECOY_THROW_DIST / 0.16);
    for (let i = 1; i <= steps; i++) {
      const dist = (i / steps) * DECOY_THROW_DIST;
      const nx = px + dx * dist, ny = py + dy * dist;
      if (!canOccupy(st, nx, ny, 0.22)) break;
      lx = nx; ly = ny;
    }
    return { x: lx, y: ly };
  }

  function triggerUse(state, events) {
    const st = state.stage, p = st.player;

    if (p.draggingGuardId !== null) {
      const body = st.guards.find(g => g.id === p.draggingGuardId);
      p.draggingGuardId = null;
      if (body) {
        const onHedge = tileAt(st, Math.floor(body.x), Math.floor(body.y)) === 2 || p.inHedge;
        if (onHedge) {
          body.x = p.x; body.y = p.y;
          body.bodyHidden = true;
          st.caption = 'Body concealed inside hedge. Patrols will not find it.';
          events.push({ type: 'body_hidden' });
        } else {
          body.bodyHidden = false;
          st.caption = 'Body dropped in the open! Drag it into a hedge before patrols spot it.';
          events.push({ type: 'body_drop' });
        }
      }
      return;
    }

    const cqc = findTakedownTarget(st);
    if (cqc) {
      if (cqc.activeMagId) {
        st.droppedMags = st.droppedMags.filter(m => m.id !== cqc.activeMagId);
        cqc.activeMagId = null;
      }
      cqc.mode = 'dead';
      cqc.mark = '';
      cqc.bodyHidden = tileAt(st, Math.floor(cqc.x), Math.floor(cqc.y)) === 2;
      cqc.bodyFound = false;
      events.push({ type: 'neck_break', guardId: cqc.id });
      st.caption = cqc.bodyHidden
        ? 'Silent neck break - body already concealed in hedge.'
        : 'Silent neck break! Tap DRAG BODY and hide him in the nearest hedge.';
      return;
    }

    const body = findDraggableBody(st);
    if (body) {
      p.draggingGuardId = body.id;
      events.push({ type: 'body_drag' });
      st.caption = 'Dragging body - haul him into the nearest dark hedge and tap HIDE BODY.';
      return;
    }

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

    // Running Toss Decoy in a 3D arc
    if (p.mags > 0) {
      p.mags -= 1;
      const land = computeThrowLanding(st, p.x, p.y, p.face);
      st.thrownDecoys.push({
        id: 'decoy_' + state.time.toFixed(2) + '_' + st.thrownDecoys.length + '_' + st.droppedMags.length,
        startX: p.x, startY: p.y,
        targetX: land.x, targetY: land.y,
        x: p.x, y: p.y, z: 0.45,
        age: 0, dur: DECOY_FLIGHT_DUR
      });
      st.caption = 'Decoy tossed ahead! Flank the guard when he moves to inspect it.';
      events.push({ type: 'place_mag', x: land.x, y: land.y });
      return;
    }
    st.caption = 'No decoys left. Sneak behind guards to break necks or grab gear on the run.';
  }

  function spawnBullet(st, fromX, fromY, yaw, owner) {
    const vx = Math.cos(yaw) * BULLET_SPEED;
    const vy = Math.sin(yaw) * BULLET_SPEED;
    st.bullets.push({ x: fromX + Math.cos(yaw) * 0.4, y: fromY + Math.sin(yaw) * 0.4, vx, vy, owner, life: 1.0 });
    st.flashes.push({ x: fromX + Math.cos(yaw) * 0.45, y: fromY + Math.sin(yaw) * 0.45, age: 0, maxAge: 0.1 });
  }

  function triggerFire(state, events) {
    const st = state.stage, p = st.player;
    if (p.draggingGuardId !== null) {
      st.caption = 'Drop the body first before firing!';
      return;
    }
    if (p.fireCd > 0) return;
    if (!p.hasWeapon || p.ammo <= 0) {
      st.caption = p.hasWeapon ? 'Sidearm empty! Grab 9mm ammo or stay silent.' : 'Unarmed. Scavenge the sidearm in Stage 2 or Stage 3 first.';
      events.push({ type: 'dry_fire' });
      return;
    }
    p.ammo -= 1; p.fireCd = 0.28;
    let aim = p.face, bestD = 7.5;
    if (st.breaker && !st.breaker.broken) {
      const bx = st.breaker.x + 0.5, by = st.breaker.y + 0.5;
      const bd = dist2D(p.x, p.y, bx, by);
      const ba = Math.atan2(by - p.y, bx - p.x);
      if (bd < 6.5 && Math.abs(wrapAngle(ba - p.face)) < 0.55 && hasClearLos(st, p.x, p.y, bx, by)) {
        bestD = bd; aim = ba;
      }
    }
    for (const g of st.guards) {
      if (g.mode === 'stunned' || g.mode === 'dead') continue;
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
    for (const g of st.guards) {
      if (g.mode === 'stunned' || g.mode === 'dead' || g.mode === 'alert') continue;
      if (dist2D(p.x, p.y, g.x, g.y) <= SHOT_NOISE_RADIUS) {
        g.mode = 'investigate'; g.mark = '?'; g.targetX = p.x; g.targetY = p.y; g.timer = 6.0;
        g.face = Math.atan2(p.y - g.y, p.x - g.x);
      }
    }
    st.caption = `Sidearm fired (${p.ammo} rds left). Gunfire alerts sentries!`;
  }

  function advanceStage(state, events) {
    const p = state.stage.player;
    const nextIdx = state.stageIndex + 1;
    const carry = {
      hp: clamp(p.hp + 25, 45, 100),
      hasWrench: p.hasWrench, hasWeapon: p.hasWeapon,
      ammo: p.ammo, mags: Math.max(1, p.mags), intelCount: p.intelCount
    };
    state.stageIndex = nextIdx;
    state.carrySnapshot = { ...carry };
    state.stage = buildStageState(nextIdx, carry);
    state.alertPhase = 'CLEAR';
    state.alertTimer = 0;
    state.hedgeSweepTimer = 0;
    state.spotted = false;

    const codecLines = {
      1: 'Vesper, you are inside the perimeter. Stay dark, grab the sidearm from the sleeping sentry, and pull File 1.',
      2: 'Vesper, the NW vault is sealed tight. Blow the red breaker with your sidearm and sprint west.',
      3: 'Vesper, you made the core. Link the East Neural Hub first, then inject Needle-Point.wav at the North Relay.'
    };
    if (codecLines[nextIdx]) {
      state.codec = { freq: 'CODEC 031.00 // HANDLER', text: codecLines[nextIdx], timer: 5.8 };
      events.push({ type: 'codec' });
    }
    events.push({ type: 'stage_clear', nextStage: nextIdx });
  }

  function step(state, input) {
    const inp = input || {};
    const events = [];
    state.events = events;
    if (state.won || state.lost) return state;

    state.time += FIXED_DT;
    const st = state.stage, p = st.player, cfg = state.diffCfg;
    if (p.tapCd > 0) p.tapCd = Math.max(0, p.tapCd - FIXED_DT);
    if (p.fireCd > 0) p.fireCd = Math.max(0, p.fireCd - FIXED_DT);
    if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - FIXED_DT);
    if (state.hedgeSweepTimer > 0) state.hedgeSweepTimer = Math.max(0, state.hedgeSweepTimer - FIXED_DT);
    if (state.codec && state.codec.timer > 0) state.codec.timer = Math.max(0, state.codec.timer - FIXED_DT);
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
    p.peeking = Boolean(inp.peek && p.draggingGuardId === null);
    p.peekAmt = p.peeking ? Math.min(1, (p.peekAmt || 0) + FIXED_DT * 6.5) : Math.max(0, (p.peekAmt || 0) - FIXED_DT * 8.5);
    p.moving = !p.peeking && len > 0.01;
    if (p.peeking) {
      if (len > 0.15) p.face = Math.atan2(my, mx);
    } else if (p.moving) {
      const mag = Math.min(1, len);
      const nx = mx / len, ny = my / len;
      let spd = (p.draggingGuardId !== null ? PLAYER_SPEED_DRAG : (p.crouch ? PLAYER_SPEED_CROUCH : PLAYER_SPEED_STAND)) * mag;
      if (p.inHedge) spd *= HEDGE_DRAG;
      const sx = nx * spd * FIXED_DT, sy = ny * spd * FIXED_DT;
      if (canOccupy(st, p.x + sx, p.y, 0.26)) p.x += sx;
      if (canOccupy(st, p.x, p.y + sy, 0.26)) p.y += sy;
      p.face = Math.atan2(ny, nx);
      p.walkPhase += FIXED_DT * (p.inHedge ? 5.5 : (p.crouch ? 7.5 : 12.5));
    }
    p.inHedge = tileAt(st, Math.floor(p.x), Math.floor(p.y)) === 2;
    let pdx = Math.cos(p.face), pdy = Math.sin(p.face), leanDist = 0;
    if (p.peekAmt > 0.01 && !p.inHedge) {
      const maxLean = 0.58;
      if (canOccupy(st, p.x + pdx * 0.42, p.y + pdy * 0.42, 0.16)) {
        leanDist = maxLean * p.peekAmt;
      } else {
        const lx = -pdy, ly = pdx, rx = pdy, ry = -pdx;
        const leftOpen = canOccupy(st, p.x + lx * 0.55, p.y + ly * 0.55, 0.16);
        const rightOpen = canOccupy(st, p.x + rx * 0.55, p.y + ry * 0.55, 0.16);
        if (leftOpen && !rightOpen) { pdx = lx; pdy = ly; leanDist = maxLean * p.peekAmt; }
        else if (rightOpen && !leftOpen) { pdx = rx; pdy = ry; leanDist = maxLean * p.peekAmt; }
      }
    }
    p.peekDirX = pdx; p.peekDirY = pdy;
    p.peekX = p.x + pdx * leanDist;
    p.peekY = p.y + pdy * leanDist;
    const exposedPeek = p.peekAmt > 0.18 && !p.inHedge;
    const eyeX = exposedPeek ? p.peekX : p.x;
    const eyeY = exposedPeek ? p.peekY : p.y;

    if (p.draggingGuardId !== null) {
      const dragged = st.guards.find(g => g.id === p.draggingGuardId);
      if (dragged) {
        const bx = p.x - Math.cos(p.face) * 0.52;
        const by = p.y - Math.sin(p.face) * 0.52;
        dragged.x = canOccupy(st, bx, by, 0.22) ? bx : p.x;
        dragged.y = canOccupy(st, bx, by, 0.22) ? by : p.y;
        dragged.face = p.face;
      }
    }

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

    // Update tossed decoy projectiles in flight
    const activeThrows = [];
    for (const td of st.thrownDecoys) {
      td.age += FIXED_DT;
      const frac = Math.min(1, td.age / td.dur);
      td.x = lerp(td.startX, td.targetX, frac);
      td.y = lerp(td.startY, td.targetY, frac);
      td.z = Math.sin(frac * Math.PI) * 0.9 + 0.06;
      if (frac >= 1) {
        st.droppedMags.push({ id: td.id, x: td.targetX, y: td.targetY, readByGuardId: null });
        st.pulse = { x: td.targetX, y: td.targetY, radius: DECOY_THUD_RADIUS, age: 0, maxAge: 0.35 };
        events.push({ type: 'decoy_land', x: td.targetX, y: td.targetY });
        for (const g of st.guards) {
          if (g.mode === 'dead' || g.mode === 'stunned' || g.mode === 'alert' || g.mode === 'reading') continue;
          if (dist2D(g.x, g.y, td.targetX, td.targetY) <= DECOY_THUD_RADIUS) {
            g.mode = 'investigate'; g.mark = '?'; g.targetX = td.targetX; g.targetY = td.targetY;
            g.timer = 4.8; g.activeMagId = td.id;
            g.face = Math.atan2(td.targetY - g.y, td.targetX - g.x);
          }
        }
      } else {
        activeThrows.push(td);
      }
    }
    st.thrownDecoys = activeThrows;

    const nextBullets = [];
    for (const b of st.bullets) {
      b.x += b.vx * FIXED_DT;
      b.y += b.vy * FIXED_DT;
      b.life -= FIXED_DT;
      if (b.life <= 0) continue;

      if (b.owner === 'player' && st.breaker && !st.breaker.broken) {
        if (dist2D(b.x, b.y, st.breaker.x + 0.5, st.breaker.y + 0.5) <= 0.68) {
          st.breaker.broken = true;
          st.tiles[st.breaker.gateY][st.breaker.gateX] = 0;
          st.flowCache = Object.create(null);
          st.flashes.push({ x: st.breaker.x + 0.5, y: st.breaker.y + 0.5, age: 0, maxAge: 0.28 });
          events.push({ type: 'breaker_blown' });
          triggerAlert(state, p.x, p.y, events, false, 'VAULT BREAKER BLOWN! Gate open - grab File 2 and sprint to the west cover!');
          continue;
        }
      }

      if (blocksBullet(tileAt(st, Math.floor(b.x), Math.floor(b.y)))) continue;

      if (b.owner === 'guard') {
        if (dist2D(b.x, b.y, p.x, p.y) <= 0.44 || (exposedPeek && dist2D(b.x, b.y, eyeX, eyeY) <= 0.36)) {
          p.hp = clamp(p.hp - cfg.guardDamage, 0, p.maxHp);
          p.hurtTimer = 0.28;
          events.push({ type: 'player_hit', hp: p.hp });
          if (p.hp <= 0) {
            state.lost = true;
            st.caption = 'Vesper is down. Signal lost in hostile sector.';
            events.push({ type: 'caught' });
            return state;
          }
          continue;
        }
      } else if (b.owner === 'player') {
        let hitGuard = false;
        for (const g of st.guards) {
          if (g.mode === 'stunned' || g.mode === 'dead') continue;
          if (dist2D(b.x, b.y, g.x, g.y) <= 0.48) {
            g.mode = 'stunned'; g.timer = 11.0; g.mark = '';
            st.caption = 'Guard downed by gunfire!';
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

    const sweepingHedges = state.hedgeSweepTimer > 0;
    let anySpotted = false;

    for (const g of st.guards) {
      if (g.mode === 'dead') continue;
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
          st.caption = 'Guard tossed the decoy and returned to patrol.';
        }
        continue;
      }

      for (const body of st.guards) {
        if (body.mode !== 'dead' || body.bodyHidden || body.bodyFound) continue;
        const dBody = dist2D(g.x, g.y, body.x, body.y);
        const toBody = Math.atan2(body.y - g.y, body.x - g.x);
        if (dBody <= 5.2 && Math.abs(wrapAngle(toBody - g.face)) <= 0.78 && hasClearLos(st, g.x, g.y, body.x, body.y)) {
          body.bodyFound = true;
          triggerAlert(state, body.x, body.y, events, true);
          break;
        }
      }

      if (g.mode !== 'alert') {
        for (const dm of st.droppedMags) {
          if (dm.readByGuardId !== null && dm.readByGuardId !== g.id) continue;
          const dMag = dist2D(g.x, g.y, dm.x, dm.y);
          const toMag = Math.atan2(dm.y - g.y, dm.x - g.x);
          const seesMag = dMag <= MAG_SIGHT_RANGE && Math.abs(wrapAngle(toMag - g.face)) <= 0.72 && hasClearLos(st, g.x, g.y, dm.x, dm.y);
          if (dMag <= 1.05) {
            g.mode = 'reading'; g.timer = MAG_READ_DURATION; g.face = toMag; g.activeMagId = dm.id; dm.readByGuardId = g.id; g.mark = '?';
            st.caption = 'Guard distracted by decoy - rush in and tap BREAK NECK!';
            events.push({ type: 'guard_reading', guardId: g.id });
            break;
          } else if (seesMag && g.mode !== 'investigate') {
            g.mode = 'investigate'; g.mark = '?'; g.targetX = dm.x; g.targetY = dm.y; g.timer = 4.5; g.activeMagId = dm.id;
          }
        }
        if (g.mode === 'reading') continue;
      }

      const dBody = dist2D(g.x, g.y, p.x, p.y);
      const toBody = Math.atan2(p.y - g.y, p.x - g.x);
      const visRange = p.inHedge ? (sweepingHedges ? 4.4 : 1.05) : (p.crouch ? cfg.visCrouch : cfg.visStand);
      const fov = g.mode === 'alert' ? 1.25 : 0.54;
      let seesPlayer = dBody <= visRange && Math.abs(wrapAngle(toBody - g.face)) <= fov && hasClearLos(st, g.x, g.y, p.x, p.y);
      let dPlayer = dBody, toPlayer = toBody;
      if (!seesPlayer && exposedPeek) {
        const dHead = dist2D(g.x, g.y, eyeX, eyeY);
        const toHead = Math.atan2(eyeY - g.y, eyeX - g.x);
        const peekVis = cfg.id === 'realistic' ? cfg.visStand : Math.max(cfg.visCrouch + 0.8, cfg.visStand * 0.9);
        if (dHead <= peekVis && Math.abs(wrapAngle(toHead - g.face)) <= fov && hasClearLos(st, g.x, g.y, eyeX, eyeY)) {
          seesPlayer = true; dPlayer = dHead; toPlayer = toHead;
        }
      }

      if (seesPlayer) {
        anySpotted = true;
        triggerAlert(state, p.x, p.y, events, false);
      }

      if (g.mode === 'alert') {
        const canShootNow = seesPlayer || (dPlayer <= 7.0 && hasClearLos(st, g.x, g.y, p.x, p.y) && (!p.inHedge || sweepingHedges));
        if (canShootNow) {
          g.face = toPlayer;
          if (g.fireCd <= 0) {
            g.fireCd = cfg.guardFireCd;
            const spread = Math.sin(state.time * 19.3 + g.id * 4.1) * (cfg.id === 'realistic' ? 0.04 : 0.07);
            spawnBullet(st, g.x, g.y, toPlayer + spread, 'guard');
            events.push({ type: 'gunshot', owner: 'guard' });
          }
          if (dPlayer > 2.9) {
            moveToward(st, g, p.x, p.y, GUARD_SPEED_ALERT * 0.72, 0.25);
            g.walkPhase += FIXED_DT * 9.5;
          }
        } else if (dist2D(g.x, g.y, state.lastKnownX, state.lastKnownY) > 0.55) {
          routeToward(st, g, state.lastKnownX, state.lastKnownY, GUARD_SPEED_ALERT, 0.25);
          g.walkPhase += FIXED_DT * 11.0;
        } else {
          g.face = wrapAngle(g.face + FIXED_DT * 2.1);
        }
      } else if (g.mode === 'investigate') {
        g.timer -= FIXED_DT;
        if (dist2D(g.x, g.y, g.targetX, g.targetY) > 0.35) {
          routeToward(st, g, g.targetX, g.targetY, GUARD_SPEED_INVESTIGATE, 0.25);
          g.walkPhase += FIXED_DT * 8.5;
        }
        if (g.timer <= 0) { g.mode = 'patrol'; g.mark = ''; }
      } else {
        const wp = g.waypoints[g.wpIndex];
        if (dist2D(g.x, g.y, wp.x, wp.y) <= 0.34) {
          g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
        } else {
          const moved = routeToward(st, g, wp.x, wp.y, GUARD_SPEED_PATROL, 0.25);
          if (!moved) g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
          g.walkPhase += FIXED_DT * 6.5;
        }
      }
    }

    for (const l of st.lights) {
      if (p.inHedge && !sweepingHedges) continue;
      const eff = p.crouch ? l.range * 0.8 : l.range;
      const hitFeet = dist2D(l.x, l.y, p.x, p.y) <= eff && Math.abs(wrapAngle(Math.atan2(p.y - l.y, p.x - l.x) - l.yaw)) <= l.halfFov && hasClearLos(st, l.x, l.y, p.x, p.y);
      const hitHead = exposedPeek && dist2D(l.x, l.y, eyeX, eyeY) <= l.range && Math.abs(wrapAngle(Math.atan2(eyeY - l.y, eyeX - l.x) - l.yaw)) <= l.halfFov && hasClearLos(st, l.x, l.y, eyeX, eyeY);
      if (hitFeet || hitHead) {
        anySpotted = true;
        triggerAlert(state, hitHead ? eyeX : p.x, hitHead ? eyeY : p.y, events, false);
      }
    }

    state.spotted = anySpotted;
    if (state.alertPhase === 'ALERT') {
      if (anySpotted) {
        state.alertTimer = cfg.alertTime;
      } else {
        state.alertTimer -= FIXED_DT;
        if (state.alertTimer <= cfg.evasionAt) {
          state.alertPhase = 'EVASION';
          st.caption = sweepingHedges
            ? 'EVASION (HEDGE SWEEP) - Keep moving, they are checking bushes!'
            : 'EVASION - Stay out of sight until patrols stand down.';
        }
      }
    } else if (state.alertPhase === 'EVASION') {
      state.alertTimer -= FIXED_DT;
      if (state.alertTimer <= 0) {
        state.alertPhase = 'CAUTION';
        state.alertTimer = cfg.cautionTime;
        for (const g of st.guards) if (g.mode === 'alert') { g.mode = 'patrol'; g.mark = '?'; }
        st.caption = 'CAUTION - Squad standing down and returning to patrol routes.';
      }
    } else if (state.alertPhase === 'CAUTION') {
      state.alertTimer -= FIXED_DT;
      if (state.alertTimer <= 0) {
        state.alertPhase = 'CLEAR';
        state.hedgeSweepTimer = 0;
        for (const g of st.guards) if (g.mode === 'patrol') g.mark = '';
        st.caption = 'All clear - patrols returned to normal posts.';
      }
    }

    return state;
  }

  const api = { FIXED_DT, DIFFICULTIES, getDifficulty, createState, restart, retryStage, step, getNearbyPrompt, isExitUnlocked, buildFlowField };
  S.sim = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
