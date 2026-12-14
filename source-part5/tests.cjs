// Node tests for Part V prototype simulation.
const assert = require('assert');
const map = require('./map.js');
const sim = require('./sim.js');

// LOS occlusion.
const wall = map.losClear(2 * 32, 2 * 32, 10 * 32, 2 * 32);
assert.strictEqual(wall, false, 'LOS should be blocked by wall');
const open = map.losClear(3 * 32 + 16, 14 * 32 + 16, 6 * 32 + 16, 14 * 32 + 16);
assert.strictEqual(open, true, 'LOS should be clear on open ground');

// Distraction reach and state change.
let s = sim.createState();
s.player.hasLamp = true;
s.player.x = 200;
s.player.y = 200;
const before = s.guard.state;
sim.step(s, { action: true, aimX: 1, aimY: 0, left: false, right: false, up: false, down: false });
assert.strictEqual(s.guard.state, 'investigate', 'Throw should set investigate');
assert.ok(s.guard.timer > 0, 'Investigate timer should be set');

// Alert recovery timer returns to search then patrol.
s = sim.createState();
s.guard.state = 'alert';
s.guard.timer = 0.1;
for (let i = 0; i < 10; i++) sim.step(s, {});
assert.ok(s.guard.state === 'search' || s.guard.state === 'patrol', 'Alert should recover');

// Restart produces a fresh state.
const a = sim.createState();
a.suspicion = 80;
a.player.x = 999;
const b = sim.restart();
assert.strictEqual(b.suspicion, 0, 'Restart clears suspicion');
assert.notStrictEqual(b.player.x, 999, 'Restart resets position');

// Deterministic: same inputs produce same position.
const s1 = sim.createState();
const s2 = sim.createState();
const inp = { right: true, left: false, up: false, down: false };
for (let i = 0; i < 30; i++) { sim.step(s1, inp); sim.step(s2, inp); }
assert.strictEqual(s1.player.x, s2.player.x, 'Deterministic movement');
assert.strictEqual(s1.player.y, s2.player.y, 'Deterministic movement');

console.log('Part V prototype tests passed');
