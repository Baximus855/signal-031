const assert = require('assert');
const levels = require('./levels.js');
const sim = require('./sim.js');

const st0 = levels.getStage(0);
assert.strictEqual(levels.hasClearLos(st0, 2.5, 8.5, 4.5, 8.5), true, 'Open path should have clear LOS');

// Wrench required before tapping metal
const s1 = sim.createState();
s1.stage.player.hasWrench = false;
sim.step(s1, { tap: true });
assert.strictEqual(s1.stage.pulse, null, 'Tap should not fire without wrench');

s1.stage.player.hasWrench = true;
s1.stage.player.x = 3.5;
s1.stage.player.y = 8.5;
s1.stage.guards[0].x = 6.5;
s1.stage.guards[0].y = 8.5;
sim.step(s1, { tap: true });
assert.strictEqual(s1.stage.guards[0].mode, 'investigate', 'Wrench tap near metal should draw guard');

// Weapon scavenged from sleeping guard area & firing raises suspicion
const s2 = sim.createState();
s2.stage.player.x = s2.stage.weaponCache.x + 0.5;
s2.stage.player.y = s2.stage.weaponCache.y + 0.5;
sim.step(s2, { action: true });
assert.strictEqual(s2.stage.player.hasWeapon, true, 'Should scavenge weapon at cache');
const beforeHeat = s2.suspicion;
sim.step(s2, { fire: true });
assert.ok(s2.suspicion > beforeHeat, 'Firing weapon should increase attention/suspicion');

console.log('Part V opening stealth slice tests passed');
