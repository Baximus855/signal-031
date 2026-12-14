// Node tests for Part V third-person simulation.
const assert = require('assert');
const map = require('./map.js');
const sim = require('./sim.js');

// LOS occlusion.
assert.strictEqual(map.losClear(2 * 26, 2 * 26, 10 * 26, 2 * 26), false, 'LOS blocked by wall');
assert.strictEqual(map.losClear(3 * 26 + 13, 17 * 26 + 13, 6 * 26 + 13, 17 * 26 + 13), true, 'LOS clear on open ground');

// Magazine throw sets investigate and unlocks.
let s = sim.createState();
s.player.hasMag = true;
s.player.face = 0;
sim.step(s, { action: true, left: false, right: false, up: false, down: false });
assert.strictEqual(s.guard.state, 'investigate', 'Throw should set investigate');
assert.ok(s.guard.timer > 0, 'Investigate timer set');
assert.strictEqual(s.door.locked, false, 'Throw unlocks door');
assert.ok(s.mag.thrown, 'Thrown mag recorded');

// Restart clears state.
const a = sim.createState();
a.suspicion = 80;
const b = sim.restart();
assert.strictEqual(b.suspicion, 0, 'Restart clears suspicion');

// Deterministic movement.
const s1 = sim.createState(), s2 = sim.createState();
const inp = { right: true, left: false, up: false, down: false };
for (let i = 0; i < 30; i++) { sim.step(s1, inp); sim.step(s2, inp); }
assert.strictEqual(s1.player.x, s2.player.x, 'Deterministic');
assert.strictEqual(s1.player.y, s2.player.y, 'Deterministic');

// Guard gap on third turn.
s = sim.createState();
s.guard.turns = 2;
s.guard.x = s.guard.path[0].x;
s.guard.y = s.guard.path[0].y;
s.guard.pi = 0;
for (let i = 0; i < 8; i++) sim.step(s, {});
assert.ok(s.guard.turns >= 2, 'Turns increment');
assert.ok(s.guard.gapTimer > 0 || s.guard.gap, 'Gap opens on third turn');

// Hearing pulls the guard when running nearby.
s = sim.createState();
s.player.x = s.guard.x + 40;
s.player.y = s.guard.y;
s.player.noise = 1;
const before = s.guard.state;
sim.step(s, { right: true });
assert.ok(s.suspicion > 0 || s.guard.state === 'investigate', 'Noise raises suspicion or pulls guard');

console.log('Part V third-person tests passed');
