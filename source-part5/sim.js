// Signal 031 · Part V prototype — fixed 30 Hz simulation.
// Pure: no DOM. Deterministic given inputs.
const HZ = 30;
const DT = 1 / HZ;
const PLAYER_SPEED = 92;
const CROUCH_SPEED = 46;
const GUARD_SPEED = 58;
const SIGHT_RANGE = 168;
const SIGHT_HALF = 0.42; // radians
const SUS_RATE = 38;     // suspicion per second while seen
const SUS_DECAY = 18;
const ALERT_AT = 100;
const RECOVER_TIME = 4.2; // seconds of search before returning to patrol
const DISTRACT_RANGE = 96;
const DISTRACT_HOLD = 3.4;

function createState() {
  const start = findTile(6) || { x: 2, y: 14 };
  const lamp = findTile(5) || { x: 4, y: 8 };
  const door = findTile(4) || { x: 19, y: 1 };
  return {
    t: 0,
    player: {
      x: (start.x + 0.5) * TILE,
      y: (start.y + 0.5) * TILE,
      crouch: false,
      hasLamp: false
    },
    guard: {
      x: 11.5 * TILE,
      y: 9.5 * TILE,
      path: [
        { x: 8.5 * TILE, y: 9.5 * TILE },
        { x: 14.5 * TILE, y: 9.5 * TILE },
        { x: 14.5 * TILE, y: 6.5 * TILE },
        { x: 8.5 * TILE, y: 6.5 * TILE }
      ],
      pi: 0,
      state: 'patrol', // patrol | investigate | search | alert
      timer: 0,
      face: 0
    },
    camera: {
      x: 16.5 * TILE,
      y: 3.5 * TILE,
      angle: 0,
      sweep: 1.1
    },
    lamp: { x: (lamp.x + 0.5) * TILE, y: (lamp.y + 0.5) * TILE, used: false },
    door: { x: (door.x + 0.5) * TILE, y: (door.y + 0.5) * TILE },
    suspicion: 0,
    seenBy: null,
    done: false,
    fail: false,
    caption: 'Cross the sweep. Stay out of the cones.'
  };
}

function step(s, input) {
  if (s.done || s.fail) return s;
  s.t += DT;

  // Player movement.
  const speed = s.player.crouch ? CROUCH_SPEED : PLAYER_SPEED;
  let vx = 0, vy = 0;
  if (input.left) vx -= 1;
  if (input.right) vx += 1;
  if (input.up) vy -= 1;
  if (input.down) vy += 1;
  const mag = Math.hypot(vx, vy) || 1;
  vx = (vx / mag) * speed * DT;
  vy = (vy / mag) * speed * DT;
  const nx = s.player.x + vx, ny = s.player.y + vy;
  if (!blocked(nx, s.player.y)) s.player.x = nx;
  if (!blocked(s.player.x, ny)) s.player.y = ny;

  if (input.crouchToggle) s.player.crouch = !s.player.crouch;

  // Pickup / throw.
  if (input.action) {
    if (!s.player.hasLamp && !s.lamp.used) {
      const d = Math.hypot(s.player.x - s.lamp.x, s.player.y - s.lamp.y);
      if (d < 28) {
        s.player.hasLamp = true;
        s.lamp.used = true;
        s.caption = 'Lamp taken. Throw it to pull the guard.';
      }
    } else if (s.player.hasLamp) {
      const tx = s.player.x + (input.aimX || 0) * DISTRACT_RANGE;
      const ty = s.player.y + (input.aimY || -1) * DISTRACT_RANGE;
      if (!blocked(tx, ty)) {
        s.guard.state = 'investigate';
        s.guard.timer = DISTRACT_HOLD;
        s.guard.tx = tx;
        s.guard.ty = ty;
        s.player.hasLamp = false;
        s.caption = 'Distraction thrown. Guard is investigating.';
      }
    }
  }

  // Camera sweep.
  s.camera.angle = Math.sin(s.t * 0.7) * s.camera.sweep;

  // Guard AI.
  const g = s.guard;
  if (g.state === 'patrol') {
    const wp = g.path[g.pi];
    const dx = wp.x - g.x, dy = wp.y - g.y;
    const d = Math.hypot(dx, dy);
    if (d < 4) g.pi = (g.pi + 1) % g.path.length;
    else {
      g.x += (dx / d) * GUARD_SPEED * DT;
      g.y += (dy / d) * GUARD_SPEED * DT;
      g.face = Math.atan2(dy, dx);
    }
  } else if (g.state === 'investigate' || g.state === 'search') {
    const dx = (g.tx || g.x) - g.x, dy = (g.ty || g.y) - g.y;
    const d = Math.hypot(dx, dy);
    if (d > 6) {
      g.x += (dx / d) * GUARD_SPEED * DT;
      g.y += (dy / d) * GUARD_SPEED * DT;
      g.face = Math.atan2(dy, dx);
    }
    g.timer -= DT;
    if (g.timer <= 0) {
      g.state = 'patrol';
      s.caption = 'Guard returning to patrol.';
    }
  } else if (g.state === 'alert') {
    g.timer -= DT;
    if (g.timer <= 0) {
      g.state = 'search';
      g.timer = RECOVER_TIME;
      s.caption = 'Alert fading. Stay hidden.';
    }
  }

  // Sight checks.
  let seen = false;
  const check = (ox, oy, face, range, half) => {
    const dx = s.player.x - ox, dy = s.player.y - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > range) return false;
    const ang = Math.atan2(dy, dx);
    let diff = ang - face;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > half) return false;
    if (!losClear(ox, oy, s.player.x, s.player.y)) return false;
    return true;
  };

  if (check(g.x, g.y, g.face, SIGHT_RANGE * (s.player.crouch ? 0.72 : 1), SIGHT_HALF)) {
    seen = true;
    s.seenBy = 'guard';
  } else if (check(s.camera.x, s.camera.y, s.camera.angle, SIGHT_RANGE * 1.15, 0.55)) {
    seen = true;
    s.seenBy = 'camera';
  } else {
    s.seenBy = null;
  }

  if (seen) {
    s.suspicion = Math.min(ALERT_AT, s.suspicion + SUS_RATE * DT * (s.player.crouch ? 0.55 : 1));
    if (s.suspicion >= ALERT_AT && g.state !== 'alert') {
      g.state = 'alert';
      g.timer = 2.4;
      s.caption = 'Seen. Break sight or restart the zone.';
    } else if (s.suspicion > 40 && g.state === 'patrol') {
      g.state = 'investigate';
      g.timer = 2.0;
      g.tx = s.player.x;
      g.ty = s.player.y;
    }
  } else {
    s.suspicion = Math.max(0, s.suspicion - SUS_DECAY * DT);
  }

  // Checkpoint.
  if (Math.hypot(s.player.x - s.door.x, s.player.y - s.door.y) < 26 && s.suspicion < 80) {
    s.done = true;
    s.caption = 'Checkpoint reached. The service door opens.';
  }

  // Fail if fully alerted for too long while still seen.
  if (g.state === 'alert' && seen && s.suspicion >= ALERT_AT && g.timer < 0.4) {
    s.fail = true;
    s.caption = 'Caught. Restart the zone.';
  }

  return s;
}

function restart() {
  return createState();
}

if (typeof module !== 'undefined') {
  const map = require('./map.js');
  global.TILE = map.TILE;
  global.MAP = map.MAP;
  global.findTile = map.findTile;
  global.tileAt = map.tileAt;
  global.blocked = map.blocked;
  global.losClear = map.losClear;
  module.exports = { HZ, DT, createState, step, restart, DISTRACT_RANGE, RECOVER_TIME, ALERT_AT };
}
