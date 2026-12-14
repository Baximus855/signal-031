// Signal 031 · Part V — third-person sim. Offset lights, third-turn gap, hearing, box, mag, sleeper.
const HZ = 30, DT = 1 / HZ;
const SPEED = 78, CROUCH = 34;
const HEAR_RANGE = 118;

function createState() {
  const start = findTile(6) || { x: 2, y: 17 };
  const mag = findTile(5) || { x: 5, y: 9 };
  const box = findTile(7) || { x: 20, y: 10 };
  const sleep = findTile(8) || { x: 3, y: 15 };
  const door = findTile(4) || { x: 16, y: 3 };
  return {
    t: 0,
    player: {
      x: (start.x + 0.5) * TILE, y: (start.y + 0.5) * TILE,
      face: -Math.PI / 2, crouch: false, inBox: false, hasMag: false, noise: 0
    },
    guard: {
      x: 12 * TILE, y: 8 * TILE,
      path: [{ x: 9 * TILE, y: 8 * TILE }, { x: 15 * TILE, y: 8 * TILE }, { x: 15 * TILE, y: 5 * TILE }, { x: 9 * TILE, y: 5 * TILE }],
      pi: 0, turns: 0, state: 'patrol', timer: 0, face: 0, gap: false, gapTimer: 0
    },
    sleeper: { x: (sleep.x + 0.5) * TILE, y: (sleep.y + 0.5) * TILE, out: false },
    lights: [
      { x: 18 * TILE, y: 6 * TILE, phase: 0, period: 8, onTime: 6.4, on: true },
      { x: 8 * TILE, y: 11 * TILE, phase: 1.9, period: 8, onTime: 6.4, on: true }
    ],
    mag: { x: (mag.x + 0.5) * TILE, y: (mag.y + 0.5) * TILE, used: false, thrown: null },
    box: { x: (box.x + 0.5) * TILE, y: (box.y + 0.5) * TILE },
    door: { x: (door.x + 0.5) * TILE, y: (door.y + 0.5) * TILE, locked: true },
    suspicion: 0, seenBy: null, done: false, fail: false,
    caption: 'Behind the figure. Lights overlap. Wait for the third turn.'
  };
}

function step(s, input) {
  if (s.done || s.fail) return s;
  s.t += DT;

  // Movement. Box locks position until action again.
  if (!s.player.inBox) {
    let vx = 0, vy = 0;
    if (input.left) vx -= 1;
    if (input.right) vx += 1;
    if (input.up) vy -= 1;
    if (input.down) vy += 1;
    const mag = Math.hypot(vx, vy) || 1;
    if (vx || vy) s.player.face = Math.atan2(vy, vx);
    const sp = s.player.crouch ? CROUCH : SPEED;
    const nx = s.player.x + (vx / mag) * sp * DT;
    const ny = s.player.y + (vy / mag) * sp * DT;
    if (!blocked(nx, s.player.y)) s.player.x = nx;
    if (!blocked(s.player.x, ny)) s.player.y = ny;
    s.player.noise = (vx || vy) && !s.player.crouch ? 1 : 0;
  } else {
    s.player.noise = 0;
  }
  if (input.crouchToggle) s.player.crouch = !s.player.crouch;

  // Actions: box, mag, sleeper, throw.
  if (input.action) {
    const near = (ox, oy, r) => Math.hypot(s.player.x - ox, s.player.y - oy) < r;
    if (near(s.box.x, s.box.y, 28)) {
      s.player.inBox = !s.player.inBox;
      s.caption = s.player.inBox ? 'In the box. Hidden. Action to leave.' : 'Out of the box.';
    } else if (!s.player.hasMag && !s.mag.used && near(s.mag.x, s.mag.y, 28)) {
      s.player.hasMag = true; s.mag.used = true;
      s.caption = 'Girly mag taken. Throw it to pull the guard.';
    } else if (s.player.hasMag) {
      const tx = s.player.x + Math.cos(s.player.face) * 110;
      const ty = s.player.y + Math.sin(s.player.face) * 110;
      if (!blocked(tx, ty)) {
        s.mag.thrown = { x: tx, y: ty, t: 4 };
        s.guard.state = 'investigate'; s.guard.timer = 5.5; s.guard.tx = tx; s.guard.ty = ty;
        s.player.hasMag = false; s.door.locked = false;
        s.caption = 'Mag thrown. Guard pulled. Door unlocked.';
      }
    } else if (!s.sleeper.out && near(s.sleeper.x, s.sleeper.y, 30) && s.player.crouch) {
      s.sleeper.out = true;
      s.caption = 'Sleeper incapacitated. He stays down.';
    }
  }

  // Lights: offset phases, heavy overlap. Both on most of the cycle.
  s.lights.forEach(L => {
    const cycle = (s.t + L.phase) % L.period;
    L.on = cycle < L.onTime;
  });

  const g = s.guard;
  if (g.gapTimer > 0) g.gapTimer -= DT;
  if (g.state === 'patrol') {
    const wp = g.path[g.pi];
    const dx = wp.x - g.x, dy = wp.y - g.y, d = Math.hypot(dx, dy);
    if (d < 4) {
      g.pi = (g.pi + 1) % g.path.length;
      g.turns++;
      g.gap = (g.turns % 3 === 0);
      if (g.gap) {
        g.gapTimer = 2.8;
        g.face += Math.PI; // turns the other way for the gap
        s.caption = 'Third turn. Gap is open.';
      }
    } else if (g.gapTimer <= 0) {
      g.x += (dx / d) * 46 * DT; g.y += (dy / d) * 46 * DT;
      g.face = Math.atan2(dy, dx);
    }
  } else if (g.state === 'investigate') {
    const dx = (g.tx || g.x) - g.x, dy = (g.ty || g.y) - g.y, d = Math.hypot(dx, dy);
    if (d > 6) { g.x += (dx / d) * 50 * DT; g.y += (dy / d) * 50 * DT; g.face = Math.atan2(dy, dx); }
    g.timer -= DT;
    if (g.timer <= 0) { g.state = 'patrol'; s.caption = 'Guard back on the route.'; }
  }
  if (s.mag.thrown) {
    s.mag.thrown.t -= DT;
    if (s.mag.thrown.t <= 0) s.mag.thrown = null;
  }

  // Sight and hearing. Box hides both. Gap suppresses light pressure.
  let seen = false;
  if (!s.player.inBox) {
    const check = (ox, oy, face, range, half) => {
      const dx = s.player.x - ox, dy = s.player.y - oy, dist = Math.hypot(dx, dy);
      if (dist > range) return false;
      let diff = Math.atan2(dy, dx) - face;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > half) return false;
      return losClear(ox, oy, s.player.x, s.player.y);
    };
    if (check(g.x, g.y, g.face, 150, 0.48)) { seen = true; s.seenBy = 'guard'; }
    else if (g.gapTimer <= 0 && s.lights.some(L => L.on && check(L.x, L.y, 0, 170, 1.15))) { seen = true; s.seenBy = 'light'; }
    else s.seenBy = null;
    // Hearing — offset reaction. Running noise pulls him.
    if (s.player.noise && Math.hypot(s.player.x - g.x, s.player.y - g.y) < HEAR_RANGE) {
      s.suspicion = Math.min(100, s.suspicion + 26 * DT);
      if (g.state === 'patrol') {
        g.state = 'investigate'; g.timer = 2.4; g.tx = s.player.x; g.ty = s.player.y;
        s.caption = 'He heard you.';
      }
    }
  } else s.seenBy = null;

  if (seen) s.suspicion = Math.min(100, s.suspicion + 30 * DT * (s.player.crouch ? 0.45 : 1));
  else s.suspicion = Math.max(0, s.suspicion - 14 * DT);

  if (s.suspicion >= 100 && !s.fail) { s.fail = true; s.caption = 'Caught. Restart.'; }

  const nearDoor = Math.hypot(s.player.x - s.door.x, s.player.y - s.door.y) < 26;
  if (nearDoor && s.door.locked) s.caption = 'Locked. Distract him with the magazine.';
  else if (nearDoor && !s.door.locked && s.suspicion < 55) { s.done = true; s.caption = 'Inside.'; }

  return s;
}
function restart() { return createState(); }
if (typeof module !== 'undefined') {
  const map = require('./map.js');
  Object.assign(global, map);
  module.exports = { HZ, DT, createState, step, restart };
}
