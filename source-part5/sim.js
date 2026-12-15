(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};
  const math = S.math || (typeof require === 'function' ? require('./math.js') : null);
  const levels = S.levels || (typeof require === 'function' ? require('./levels.js') : null);
  const { clamp, wrapAngle, dist2D } = math;
  const { getStage, tileAt, isSolid, hasClearLos } = levels;

  const FIXED_DT = 1 / 30;
  const PLAYER_SPEED_STAND = 3.2;
  const PLAYER_SPEED_CROUCH = 1.75;
  const GUARD_SPEED_PATROL = 1.55;
  const GUARD_SPEED_INVESTIGATE = 2.3;
  const MAG_READ_DURATION = 5.5;
  const MAG_SIGHT_RANGE = 4.6;
  const TAP_RADIUS = 6.2;
  const TAP_COOLDOWN = 0.85;
  const SHOT_NOISE_RADIUS = 9.5;
  const SHOT_HEAT = 32;
  const USE_RANGE = 1.75;

  function buildStageState(stageIndex, carry) {
    const st = getStage(stageIndex);
    const prev = carry || {};
    return {
      index: st.index, name: st.name, w: st.w, h: st.h, tiles: st.tiles,
      wrench: st.wrench, weaponCache: st.weaponCache, sleeper: st.sleeper,
      dossiers: st.dossiers, neuralHub: st.neuralHub, terminal: st.terminal,
      pickups: st.mags.map((m, i) => ({ id: 'mag_' + i, x: m.x + 0.5, y: m.y + 0.5, active: true })),
      droppedMags: [],
      pulse: null,
      guards: st.guards.map((g, idx) => {
        const wp0 = g.waypoints[0] || { x: g.x, y: g.y };
        return {
          id: idx, x: g.x + 0.5, y: g.y + 0.5, face: g.face,
          waypoints: g.waypoints.map(p => ({ x: p.x + 0.5, y: p.y + 0.5 })),
          wpIndex: 0, mode: 'patrol',
          targetX: wp0.x + 0.5, targetY: wp0.y + 0.5,
          timer: 0, walkPhase: idx * 1.7, activeMagId: null
        };
      }),
      lights: st.lights.map((l, idx) => ({
        id: idx, x: l.x + 0.5, y: l.y + 0.5, baseYaw: l.yaw, yaw: l.yaw,
        sweep: l.sweep, speed: l.speed, range: l.range, halfFov: l.halfFov
      })),
      player: {
        x: st.spawn.x + 0.5, y: st.spawn.y + 0.5, face: st.spawn.face,
        crouch: false, walkPhase: 0, moving: false,
        hasWrench: Boolean(prev.hasWrench), hasWeapon: Boolean(prev.hasWeapon),
        ammo: typeof prev.ammo === 'number' ? prev.ammo : 0,
        mags: typeof prev.mags === 'number' ? prev.mags : 1,
        intelCount: typeof prev.intelCount === 'number' ? prev.intelCount : 0,
        tapCd: 0
      },
      caption: st.hint
    };
  }

  function createState() {
    return {
      time: 0, stageIndex: 0,
      stage: buildStageState(0, { hasWrench: false, hasWeapon: false, ammo: 0, mags: 1, intelCount: 0 }),
      suspicion: 0, alerted: false, spotted: false, needleTriggered: false,
      won: false, lost: false, events: []
    };
  }
  function restart() { return createState(); }

  function canOccupy(stage, x, y, r) {
    const pts = [[-r,-r],[r,-r],[-r,r],[r,r]];
    for (let i = 0; i < 4; i++) {
      if (isSolid(tileAt(stage, Math.floor(x + pts[i][0]), Math.floor(y + pts[i][1])))) return false;
    }
    return true;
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

  function getNearbyPrompt(state) {
    const st = state.stage, p = st.player;
    if (st.wrench && !st.wrench.taken && dist2D(p.x, p.y, st.wrench.x + 0.5, st.wrench.y + 0.5) <= USE_RANGE) return { label: 'GET WRENCH', ready: true };
    if (st.weaponCache && !st.weaponCache.taken && dist2D(p.x, p.y, st.weaponCache.x + 0.5, st.weaponCache.y + 0.5) <= USE_RANGE) return { label: 'TAKE GUN', ready: true };
    for (const doc of st.dossiers) {
      if (!doc.read && dist2D(p.x, p.y, doc.x + 0.5, doc.y + 0.5) <= USE_RANGE) return { label: 'READ DOC', ready: true };
    }
    for (const pk of st.pickups) {
      if (pk.active && dist2D(p.x, p.y, pk.x, pk.y) <= USE_RANGE) return { label: 'GET MAG', ready: true };
    }
    if (st.neuralHub && !st.neuralHub.linked && dist2D(p.x, p.y, st.neuralHub.x + 0.5, st.neuralHub.y + 0.5) <= USE_RANGE) return { label: 'LINK HUB', ready: true };
    if (st.terminal && dist2D(p.x, p.y, st.terminal.x + 0.5, st.terminal.y + 0.5) <= USE_RANGE) return { label: 'RUN KEY', ready: true };
    return { label: p.mags > 0 ? `DROP MAG (${p.mags})` : 'USE', ready: false };
  }

  function triggerTap(state, events) {
    const st = state.stage, p = st.player;
    if (!p.hasWrench) {
      st.caption = 'No wrench yet. Grab the glowing wrench ahead near the metal rail.';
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
      if (g.mode === 'reading' || g.mode === 'stunned') continue;
      if (dist2D(p.x, p.y, g.x, g.y) <= reach) {
        g.mode = 'investigate';
        g.targetX = p.x; g.targetY = p.y; g.timer = 3.6;
        g.face = Math.atan2(p.y - g.y, p.x - g.x);
        pulled++;
      }
    }
    st.caption = onMetal
      ? (pulled > 0 ? 'Wrench clangs on metal — guard pulled to investigate.' : 'Metal clang echoed. No guard within earshot.')
      : 'Move next to a metal rail or bunker wall for a louder clang.';
  }

  function triggerMagOrUse(state, events) {
    const st = state.stage, p = st.player;
    if (st.wrench && !st.wrench.taken && dist2D(p.x, p.y, st.wrench.x + 0.5, st.wrench.y + 0.5) <= USE_RANGE) {
      st.wrench.taken = true; p.hasWrench = true;
      st.caption = 'Wrench acquired. Use TAP METAL beside a rail or wall to lure guards.';
      events.push({ type: 'pickup_wrench' });
      return;
    }
    if (st.weaponCache && !st.weaponCache.taken && dist2D(p.x, p.y, st.weaponCache.x + 0.5, st.weaponCache.y + 0.5) <= USE_RANGE) {
      st.weaponCache.taken = true; p.hasWeapon = true; p.ammo = 6;
      st.caption = 'Scavenged sidearm (6 rds) beside sleeping sentry. Firing draws heavy heat.';
      events.push({ type: 'pickup_weapon' });
      return;
    }
    for (const doc of st.dossiers) {
      if (!doc.read && dist2D(p.x, p.y, doc.x + 0.5, doc.y + 0.5) <= USE_RANGE) {
        doc.read = true; p.intelCount += 1;
        st.caption = 'RECOVERED: ' + doc.title;
        events.push({ type: 'read_dossier', id: doc.id });
        return;
      }
    }
    for (const pk of st.pickups) {
      if (pk.active && dist2D(p.x, p.y, pk.x, pk.y) <= USE_RANGE) {
        pk.active = false; p.mags += 1;
        st.caption = 'Picked up tactical magazine. Tap USE away from objects to drop decoy.';
        events.push({ type: 'pickup_mag' });
        return;
      }
    }
    if (st.neuralHub && !st.neuralHub.linked && dist2D(p.x, p.y, st.neuralHub.x + 0.5, st.neuralHub.y + 0.5) <= USE_RANGE) {
      st.neuralHub.linked = true;
      st.caption = 'Neural implant hub exposed. Run Needle-Point.wav at the amber relay terminal.';
      events.push({ type: 'neural_hub' });
      return;
    }
    if (st.terminal && dist2D(p.x, p.y, st.terminal.x + 0.5, st.terminal.y + 0.5) <= USE_RANGE) {
      state.needleTriggered = true; state.won = true;
      st.caption = 'NEEDLE-POINT.WAV KEY ENGAGED — Neural network transferred to your command.';
      events.push({ type: 'needle_trigger' });
      return;
    }
    if (p.mags > 0) {
      const dropDist = p.crouch ? 0.65 : 1.5;
      let mx = p.x + Math.cos(p.face) * dropDist, my = p.y + Math.sin(p.face) * dropDist;
      if (!canOccupy(st, mx, my, 0.22)) { mx = p.x; my = p.y; }
      p.mags -= 1;
      st.droppedMags.push({ id: 'drop_' + st.droppedMags.length, x: mx, y: my, readByGuardId: null });
      st.caption = 'Decoy magazine placed. Guards spotting it will stop to inspect.';
      events.push({ type: 'place_mag', x: mx, y: my });
      return;
    }
    st.caption = 'Move closer to gear, dossiers, or the relay terminal to interact.';
  }

  function triggerFire(state, events) {
    const st = state.stage, p = st.player;
    if (!p.hasWeapon || p.ammo <= 0) {
      st.caption = p.hasWeapon ? 'Sidearm empty. Rely on cover and stealth.' : 'Unarmed. Scavenge the sidearm by the sleeping sentry first.';
      events.push({ type: 'dry_fire' });
      return;
    }
    p.ammo -= 1;
    state.suspicion = clamp(state.suspicion + SHOT_HEAT, 0, 100);
    st.pulse = { x: p.x, y: p.y, radius: SHOT_NOISE_RADIUS, age: 0, maxAge: 0.55 };
    events.push({ type: 'gunshot', x: p.x, y: p.y, ammo: p.ammo });
    if (st.sleeper && !st.sleeper.awake && dist2D(p.x, p.y, st.sleeper.x + 0.5, st.sleeper.y + 0.5) <= 6.0) {
      st.sleeper.awake = true;
    }
    let stunned = false;
    for (const g of st.guards) {
      if (g.mode === 'stunned') continue;
      const d = dist2D(p.x, p.y, g.x, g.y);
      const ang = Math.abs(wrapAngle(Math.atan2(g.y - p.y, g.x - p.x) - p.face));
      if (!stunned && d <= 5.2 && ang <= 0.45 && hasClearLos(st, p.x, p.y, g.x, g.y)) {
        g.mode = 'stunned'; g.timer = 10.0; stunned = true;
      } else if (d <= SHOT_NOISE_RADIUS) {
        g.mode = 'investigate'; g.targetX = p.x; g.targetY = p.y; g.timer = 5.0;
        g.face = Math.atan2(p.y - g.y, p.x - g.x);
      }
    }
    st.caption = stunned
      ? `Shot connected — guard neutralized (${p.ammo} rds left). Noise raised alert.`
      : `Gunshot fired (${p.ammo} rds left) — drew guard attention.`;
    if (state.suspicion >= 100) {
      state.lost = true;
      st.caption = 'Gunfire triggered full facility lockdown.';
      events.push({ type: 'caught' });
    }
  }

  function step(state, input) {
    const inp = input || {};
    const events = [];
    state.events = events;
    if (state.won || state.lost) return state;

    state.time += FIXED_DT;
    const st = state.stage, p = st.player;
    if (p.tapCd > 0) p.tapCd = Math.max(0, p.tapCd - FIXED_DT);
    if (st.pulse) {
      st.pulse.age += FIXED_DT;
      if (st.pulse.age >= st.pulse.maxAge) st.pulse = null;
    }
    if (inp.crouchToggle) p.crouch = !p.crouch;

    let mx = 0, my = 0;
    if (inp.left) mx -= 1;
    if (inp.right) mx += 1;
    if (inp.up) my -= 1;
    if (inp.down) my += 1;
    if (typeof inp.moveX === 'number' || typeof inp.moveY === 'number') {
      const ax = inp.moveX || 0, ay = inp.moveY || 0;
      if (Math.hypot(ax, ay) > 0.12) { mx = ax; my = ay; }
    }
    const len = Math.hypot(mx, my);
    p.moving = len > 0.01;
    if (p.moving) {
      const mag = Math.min(1, len);
      const nx = mx / len, ny = my / len;
      const spd = (p.crouch ? PLAYER_SPEED_CROUCH : PLAYER_SPEED_STAND) * mag;
      const sx = nx * spd * FIXED_DT, sy = ny * spd * FIXED_DT;
      if (canOccupy(st, p.x + sx, p.y, 0.28)) p.x += sx;
      if (canOccupy(st, p.x, p.y + sy, 0.28)) p.y += sy;
      p.face = Math.atan2(ny, nx);
      p.walkPhase += FIXED_DT * (p.crouch ? 7.5 : 11.5);
    }

    if (inp.action) triggerMagOrUse(state, events);
    if (inp.tap) triggerTap(state, events);
    if (inp.fire) triggerFire(state, events);

    for (const l of st.lights) {
      l.yaw = l.baseYaw + Math.sin(state.time * l.speed + l.id * 1.4) * l.sweep;
    }

    const inBush = tileAt(st, Math.floor(p.x), Math.floor(p.y)) === 2 && p.crouch;
    let anySpotted = false;

    for (const g of st.guards) {
      if (g.mode === 'stunned') {
        g.timer -= FIXED_DT;
        if (g.timer <= 0) g.mode = 'patrol';
        continue;
      }
      if (g.mode === 'reading') {
        g.timer -= FIXED_DT;
        if (g.timer <= 0) { g.mode = 'patrol'; g.activeMagId = null; st.caption = 'Guard resumed patrol.'; }
        continue;
      }
      for (const dm of st.droppedMags) {
        if (dm.readByGuardId !== null && dm.readByGuardId !== g.id) continue;
        const dMag = dist2D(g.x, g.y, dm.x, dm.y);
        const toMag = Math.atan2(dm.y - g.y, dm.x - g.x);
        const seesMag = dMag <= MAG_SIGHT_RANGE && Math.abs(wrapAngle(toMag - g.face)) <= 0.7 && hasClearLos(st, g.x, g.y, dm.x, dm.y);
        if (dMag <= 1.1) {
          g.mode = 'reading'; g.timer = MAG_READ_DURATION; g.face = toMag; g.activeMagId = dm.id; dm.readByGuardId = g.id;
          st.caption = 'Guard distracted by magazine — slip past.';
          events.push({ type: 'guard_reading', guardId: g.id });
          break;
        } else if (seesMag && g.mode !== 'investigate') {
          g.mode = 'investigate'; g.targetX = dm.x; g.targetY = dm.y; g.timer = 4.2; g.activeMagId = dm.id;
        }
      }
      if (g.mode === 'reading') continue;

      if (g.mode === 'investigate') {
        g.timer -= FIXED_DT;
        const dx = g.targetX - g.x, dy = g.targetY - g.y, d = Math.hypot(dx, dy);
        if (d > 0.28) {
          const sp = Math.min(GUARD_SPEED_INVESTIGATE * FIXED_DT, d);
          const gx = (dx / d) * sp, gy = (dy / d) * sp;
          if (canOccupy(st, g.x + gx, g.y, 0.28)) g.x += gx;
          if (canOccupy(st, g.x, g.y + gy, 0.28)) g.y += gy;
          g.face = Math.atan2(dy, dx);
          g.walkPhase += FIXED_DT * 8.5;
        }
        if (g.timer <= 0) g.mode = 'patrol';
      } else {
        const wp = g.waypoints[g.wpIndex];
        const dx = wp.x - g.x, dy = wp.y - g.y, d = Math.hypot(dx, dy);
        if (d <= 0.28) g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
        else {
          const sp = Math.min(GUARD_SPEED_PATROL * FIXED_DT, d);
          const gx = (dx / d) * sp, gy = (dy / d) * sp;
          if (canOccupy(st, g.x + gx, g.y, 0.28)) g.x += gx;
          if (canOccupy(st, g.x, g.y + gy, 0.28)) g.y += gy;
          g.face = Math.atan2(dy, dx);
          g.walkPhase += FIXED_DT * 6.5;
        }
      }

      const visRange = inBush ? 1.15 : (p.crouch ? 3.2 : 4.8);
      if (dist2D(g.x, g.y, p.x, p.y) <= visRange) {
        const ang = Math.abs(wrapAngle(Math.atan2(p.y - g.y, p.x - g.x) - g.face));
        if (ang <= 0.48 && hasClearLos(st, g.x, g.y, p.x, p.y)) anySpotted = true;
      }
    }

    for (const l of st.lights) {
      const eff = inBush ? l.range * 0.35 : (p.crouch ? l.range * 0.78 : l.range);
      if (dist2D(l.x, l.y, p.x, p.y) <= eff) {
        const ang = Math.abs(wrapAngle(Math.atan2(p.y - l.y, p.x - l.x) - l.yaw));
        if (ang <= l.halfFov && hasClearLos(st, l.x, l.y, p.x, p.y)) anySpotted = true;
      }
    }

    state.spotted = anySpotted;
    if (anySpotted) {
      state.suspicion = clamp(state.suspicion + (p.crouch ? 24 : 44) * FIXED_DT, 0, 100);
      if (state.suspicion >= 65 && !state.alerted) { state.alerted = true; events.push({ type: 'alert' }); }
      if (state.suspicion >= 100) {
        state.lost = true; st.caption = 'SPOTTED — Security lockdown triggered.';
        events.push({ type: 'caught' }); return state;
      }
    } else {
      state.suspicion = clamp(state.suspicion - 15 * FIXED_DT, 0, 100);
      if (state.suspicion < 35) state.alerted = false;
    }
    return state;
  }

  const api = { FIXED_DT, createState, restart, step, getNearbyPrompt };
  S.sim = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
