const _math = typeof math !== 'undefined' ? math : require('./math.js');
const _levels = typeof levels !== 'undefined' ? levels : require('./levels.js');

const { clamp, wrapAngle, dist2D } = _math;
const { getStage, tileAt, isSolid, hasClearLos } = _levels;

const FIXED_DT = 1 / 30;
const PLAYER_SPEED_STAND = 3.1;
const PLAYER_SPEED_CROUCH = 1.6;
const GUARD_SPEED_PATROL = 1.6;
const GUARD_SPEED_INVESTIGATE = 2.35;
const MAG_READ_DURATION = 5.5;
const MAG_SIGHT_RANGE = 4.6;
const TAP_RADIUS = 5.6;
const TAP_COOLDOWN = 0.9;
const SHOT_NOISE_RADIUS = 9.5;
const SHOT_HEAT = 32;

function buildStageState(stageIndex, carry) {
  const st = getStage(stageIndex);
  const prev = carry || {};
  return {
    index: st.index,
    name: st.name,
    w: st.w,
    h: st.h,
    tiles: st.tiles,
    wrench: st.wrench,
    weaponCache: st.weaponCache,
    terminal: st.terminal,
    sleeper: st.sleeper,
    pickups: st.mags.map((m, i) => ({
      id: 'mag_' + st.index + '_' + i,
      x: m.x + 0.5,
      y: m.y + 0.5,
      active: true
    })),
    droppedMags: [],
    pulse: null,
    guards: st.guards.map((g, idx) => {
      const wp0 = g.waypoints[0] || { x: g.x, y: g.y };
      return {
        id: idx,
        x: g.x + 0.5,
        y: g.y + 0.5,
        face: g.face,
        waypoints: g.waypoints.map(p => ({ x: p.x + 0.5, y: p.y + 0.5 })),
        wpIndex: 0,
        mode: 'patrol',
        targetX: wp0.x + 0.5,
        targetY: wp0.y + 0.5,
        timer: 0,
        activeMagId: null
      };
    }),
    lights: st.lights.map((l, idx) => ({
      id: idx,
      x: l.x + 0.5,
      y: l.y + 0.5,
      baseYaw: l.yaw,
      yaw: l.yaw,
      sweep: l.sweep,
      speed: l.speed,
      range: l.range,
      halfFov: l.halfFov
    })),
    player: {
      x: st.spawn.x + 0.5,
      y: st.spawn.y + 0.5,
      face: st.spawn.face,
      crouch: true,
      hasWrench: Boolean(prev.hasWrench),
      hasWeapon: Boolean(prev.hasWeapon),
      ammo: typeof prev.ammo === 'number' ? prev.ammo : 0,
      mags: typeof prev.mags === 'number' ? prev.mags : 1,
      tapCd: 0
    },
    caption: st.hint
  };
}

function createState() {
  return {
    time: 0,
    stageIndex: 0,
    stage: buildStageState(0, { hasWrench: false, hasWeapon: false, ammo: 0, mags: 1 }),
    suspicion: 0,
    alerted: false,
    spotted: false,
    needleTriggered: false,
    won: false,
    lost: false,
    events: []
  };
}

function restart() {
  return createState();
}

function canOccupy(stage, x, y, radius) {
  const offsets = [
    [-radius, -radius],
    [radius, -radius],
    [-radius, radius],
    [radius, radius]
  ];
  for (let i = 0; i < offsets.length; i++) {
    const gx = Math.floor(x + offsets[i][0]);
    const gy = Math.floor(y + offsets[i][1]);
    if (isSolid(tileAt(stage, gx, gy))) return false;
  }
  return true;
}

function nearMetal(stage, px, py) {
  const gx = Math.floor(px);
  const gy = Math.floor(py);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const t = tileAt(stage, gx + dx, gy + dy);
      if (t === 3 || t === 1) {
        const cx = gx + dx + 0.5;
        const cy = gy + dy + 0.5;
        if (dist2D(px, py, cx, cy) <= 1.6) return true;
      }
    }
  }
  return false;
}

function triggerTap(state, events) {
  const st = state.stage;
  const p = st.player;
  if (!p.hasWrench) {
    st.caption = 'No wrench yet. Find the wrench near the outer approach to tap metal.';
    events.push({ type: 'no_wrench' });
    return;
  }
  if (p.tapCd > 0) {
    events.push({ type: 'tap_cd' });
    return;
  }
  p.tapCd = TAP_COOLDOWN;
  const onMetal = nearMetal(st, p.x, p.y);
  const reach = onMetal ? TAP_RADIUS * 1.25 : TAP_RADIUS * 0.7;
  st.pulse = { x: p.x, y: p.y, radius: reach, age: 0, maxAge: 0.45 };
  events.push({ type: 'tap', rail: onMetal, x: p.x, y: p.y });

  let pulled = 0;
  for (const g of st.guards) {
    if (g.mode === 'reading') continue;
    if (dist2D(p.x, p.y, g.x, g.y) <= reach) {
      g.mode = 'investigate';
      g.targetX = p.x;
      g.targetY = p.y;
      g.timer = 3.2;
      g.face = Math.atan2(p.y - g.y, p.x - g.x);
      pulled++;
    }
  }
  st.caption = onMetal
    ? (pulled > 0 ? 'Wrench clangs on metal — guard pulled to investigate.' : 'Wrench clangs on metal. No guard within earshot.')
    : 'Tap closer to a metal rail or bunker wall for a louder clang.';
}

function triggerMagOrUse(state, events) {
  const st = state.stage;
  const p = st.player;

  // 1. Wrench pickup
  if (st.wrench && !st.wrench.taken) {
    if (dist2D(p.x, p.y, st.wrench.x + 0.5, st.wrench.y + 0.5) <= 1.35) {
      st.wrench.taken = true;
      p.hasWrench = true;
      st.caption = 'Picked up a wrench. Use TAP RAIL near metal to draw guards.';
      events.push({ type: 'pickup_wrench' });
      return;
    }
  }

  // 2. Sleeping guard weapon cache
  if (st.weaponCache && !st.weaponCache.taken) {
    if (dist2D(p.x, p.y, st.weaponCache.x + 0.5, st.weaponCache.y + 0.5) <= 1.45) {
      st.weaponCache.taken = true;
      p.hasWeapon = true;
      p.ammo = 6;
      st.caption = 'Took a sidearm while the guard sleeps. Firing draws heavy attention.';
      events.push({ type: 'pickup_weapon' });
      return;
    }
  }

  // 3. Magazine pickup
  for (const pk of st.pickups) {
    if (pk.active && dist2D(p.x, p.y, pk.x, pk.y) <= 1.35) {
      pk.active = false;
      p.mags += 1;
      st.caption = 'Picked up a magazine. Press MAG/USE to place or toss it.';
      events.push({ type: 'pickup_mag' });
      return;
    }
  }

  // 4. Terminal activation
  if (st.terminal) {
    const tx = st.terminal.x + 0.5;
    const ty = st.terminal.y + 0.5;
    if (dist2D(p.x, p.y, tx, ty) <= 1.65) {
      state.needleTriggered = true;
      state.won = true;
      st.caption = 'NEEDLE-POINT.WAV KEY ACCEPTED — Neural network override initiated.';
      events.push({ type: 'needle_trigger' });
      return;
    }
  }

  // 5. Place or toss carried magazine
  if (p.mags > 0) {
    const dropDist = p.crouch ? 0.65 : 1.85;
    let mx = p.x + Math.cos(p.face) * dropDist;
    let my = p.y + Math.sin(p.face) * dropDist;
    if (!canOccupy(st, mx, my, 0.2)) {
      mx = p.x;
      my = p.y;
    }
    p.mags -= 1;
    st.droppedMags.push({
      id: 'drop_' + Math.round(state.time * 1000) + '_' + st.droppedMags.length,
      x: mx,
      y: my,
      readByGuardId: null
    });
    st.caption = p.crouch
      ? 'Magazine placed quietly. Guards nearing it will stop to read.'
      : 'Magazine tossed forward. Guards spotting it will stop to read.';
    events.push({ type: 'place_mag', x: mx, y: my });
    return;
  }

  st.caption = 'Nothing to use here. Scavenge gear or use TAP RAIL.';
}

function triggerFire(state, events) {
  const st = state.stage;
  const p = st.player;
  if (!p.hasWeapon || p.ammo <= 0) {
    st.caption = p.hasWeapon ? 'Out of rounds. Stay quiet and use stealth.' : 'Unarmed. Scavenge the sleeping guard cache first.';
    events.push({ type: 'dry_fire' });
    return;
  }
  p.ammo -= 1;
  state.suspicion = clamp(state.suspicion + SHOT_HEAT, 0, 100);
  st.pulse = { x: p.x, y: p.y, radius: SHOT_NOISE_RADIUS, age: 0, maxAge: 0.5 };
  events.push({ type: 'gunshot', x: p.x, y: p.y, ammo: p.ammo });

  // Wake sleeper if close to cache
  if (st.sleeper && !st.sleeper.awake && dist2D(p.x, p.y, st.sleeper.x + 0.5, st.sleeper.y + 0.5) <= 5.5) {
    st.sleeper.awake = true;
  }

  // Pull guards within gunshot radius and raise heat
  for (const g of st.guards) {
    if (dist2D(p.x, p.y, g.x, g.y) <= SHOT_NOISE_RADIUS) {
      g.mode = 'investigate';
      g.targetX = p.x;
      g.targetY = p.y;
      g.timer = 5.0;
      g.face = Math.atan2(p.y - g.y, p.x - g.x);
    }
  }

  st.caption = `Gunshot fired (${p.ammo} left) — drew heavy guard attention.`;
  if (state.suspicion >= 100) {
    state.lost = true;
    st.caption = 'Gunfire gave away your position — lockdown triggered.';
    events.push({ type: 'caught' });
  }
}

function step(state, input) {
  const inp = input || {};
  const events = [];
  state.events = events;

  if (state.won || state.lost) return state;

  state.time += FIXED_DT;
  const st = state.stage;
  const p = st.player;

  if (p.tapCd > 0) p.tapCd = Math.max(0, p.tapCd - FIXED_DT);
  if (st.pulse) {
    st.pulse.age += FIXED_DT;
    if (st.pulse.age >= st.pulse.maxAge) st.pulse = null;
  }

  if (inp.crouchToggle) {
    p.crouch = !p.crouch;
  }

  let mx = 0;
  let my = 0;
  if (inp.left) mx -= 1;
  if (inp.right) mx += 1;
  if (inp.up) my -= 1;
  if (inp.down) my += 1;
  if (typeof inp.moveX === 'number' || typeof inp.moveY === 'number') {
    const ax = inp.moveX || 0;
    const ay = inp.moveY || 0;
    if (Math.hypot(ax, ay) > 0.12) {
      mx = ax;
      my = ay;
    }
  }

  const len = Math.hypot(mx, my);
  if (len > 0.001) {
    const nx = mx / len;
    const ny = my / len;
    const spd = p.crouch ? PLAYER_SPEED_CROUCH : PLAYER_SPEED_STAND;
    const stepX = nx * spd * FIXED_DT;
    const stepY = ny * spd * FIXED_DT;
    if (canOccupy(st, p.x + stepX, p.y, 0.28)) p.x += stepX;
    if (canOccupy(st, p.x, p.y + stepY, 0.28)) p.y += stepY;
    p.face = Math.atan2(ny, nx);
  }

  if (inp.action) {
    triggerMagOrUse(state, events);
  }
  if (inp.tap) {
    triggerTap(state, events);
  }
  if (inp.fire) {
    triggerFire(state, events);
  }

  for (const l of st.lights) {
    l.yaw = l.baseYaw + Math.sin(state.time * l.speed + l.id * 1.4) * l.sweep;
  }

  // Bush tile (2) conceals player unless right next to a guard or light
  const curTile = tileAt(st, Math.floor(p.x), Math.floor(p.y));
  const inBush = curTile === 2 && p.crouch;

  let anySpotted = false;
  for (const g of st.guards) {
    if (g.mode === 'reading') {
      g.timer -= FIXED_DT;
      if (g.timer <= 0) {
        g.mode = 'patrol';
        g.activeMagId = null;
        st.caption = 'Guard finished reading and resumed patrol.';
      }
      continue;
    }

    for (const dm of st.droppedMags) {
      if (dm.readByGuardId !== null && dm.readByGuardId !== g.id) continue;
      const dMag = dist2D(g.x, g.y, dm.x, dm.y);
      const toMag = Math.atan2(dm.y - g.y, dm.x - g.x);
      const angDiff = Math.abs(wrapAngle(toMag - g.face));
      const seesMag = dMag <= MAG_SIGHT_RANGE && angDiff <= 0.65 && hasClearLos(st, g.x, g.y, dm.x, dm.y);
      if (dMag <= 1.05) {
        g.mode = 'reading';
        g.timer = MAG_READ_DURATION;
        g.face = toMag;
        g.activeMagId = dm.id;
        dm.readByGuardId = g.id;
        st.caption = 'Guard stopped to read the magazine — slip past.';
        events.push({ type: 'guard_reading', guardId: g.id });
        break;
      } else if (seesMag && g.mode !== 'investigate') {
        g.mode = 'investigate';
        g.targetX = dm.x;
        g.targetY = dm.y;
        g.timer = 4.0;
        g.activeMagId = dm.id;
        st.caption = 'Guard spotted a magazine and moves in to read it.';
      }
    }
    if (g.mode === 'reading') continue;

    if (g.mode === 'investigate') {
      g.timer -= FIXED_DT;
      const dx = g.targetX - g.x;
      const dy = g.targetY - g.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.25) {
        const sp = GUARD_SPEED_INVESTIGATE * FIXED_DT;
        const mxG = (dx / d) * Math.min(sp, d);
        const myG = (dy / d) * Math.min(sp, d);
        if (canOccupy(st, g.x + mxG, g.y, 0.28)) g.x += mxG;
        if (canOccupy(st, g.x, g.y + myG, 0.28)) g.y += myG;
        g.face = Math.atan2(dy, dx);
      }
      if (g.timer <= 0) {
        g.mode = 'patrol';
      }
    } else {
      const wp = g.waypoints[g.wpIndex];
      const dx = wp.x - g.x;
      const dy = wp.y - g.y;
      const d = Math.hypot(dx, dy);
      if (d <= 0.28) {
        g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
      } else {
        const sp = GUARD_SPEED_PATROL * FIXED_DT;
        const mxG = (dx / d) * Math.min(sp, d);
        const myG = (dy / d) * Math.min(sp, d);
        if (canOccupy(st, g.x + mxG, g.y, 0.28)) g.x += mxG;
        if (canOccupy(st, g.x, g.y + myG, 0.28)) g.y += myG;
        g.face = Math.atan2(dy, dx);
      }
    }

    const dPlayer = dist2D(g.x, g.y, p.x, p.y);
    const visRange = inBush ? 1.15 : (p.crouch ? 3.3 : 4.9);
    if (dPlayer <= visRange) {
      const ang = Math.abs(wrapAngle(Math.atan2(p.y - g.y, p.x - g.x) - g.face));
      if (ang <= 0.48 && hasClearLos(st, g.x, g.y, p.x, p.y)) {
        anySpotted = true;
      }
    }
  }

  for (const l of st.lights) {
    const dLight = dist2D(l.x, l.y, p.x, p.y);
    const effRange = inBush ? l.range * 0.35 : (p.crouch ? l.range * 0.78 : l.range);
    if (dLight <= effRange) {
      const ang = Math.abs(wrapAngle(Math.atan2(p.y - l.y, p.x - l.x) - l.yaw));
      if (ang <= l.halfFov && hasClearLos(st, l.x, l.y, p.x, p.y)) {
        anySpotted = true;
      }
    }
  }

  state.spotted = anySpotted;
  if (anySpotted) {
    const rate = p.crouch ? 26 : 46;
    state.suspicion = clamp(state.suspicion + rate * FIXED_DT, 0, 100);
    if (state.suspicion >= 65 && !state.alerted) {
      state.alerted = true;
      events.push({ type: 'alert' });
    }
    if (state.suspicion >= 100) {
      state.lost = true;
      st.caption = 'SPOTTED — Installation security alerted.';
      events.push({ type: 'caught' });
      return state;
    }
  } else {
    state.suspicion = clamp(state.suspicion - 14 * FIXED_DT, 0, 100);
    if (state.suspicion < 35) state.alerted = false;
  }

  return state;
}

if (typeof module !== 'undefined') {
  module.exports = {
    FIXED_DT, MAG_READ_DURATION, TAP_RADIUS, TAP_COOLDOWN, SHOT_HEAT,
    createState, restart, step
  };
}
