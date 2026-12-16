'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const part6Html = fs.readFileSync(path.join(rootDir, 'part6.html'), 'utf8');

// 1. HTML & Canon Motto verification
assert.ok(part6Html.includes('SIGNAL 031 / VI : THE STANDARD'), 'Title missing in built part6.html');
assert.ok(part6Html.includes('Adjacent to truth is not true.'), 'Exact motto 1 missing');
assert.ok(part6Html.includes("Truth has no flag nor favour, only a standard. And it's heavy."), 'Exact motto 2 missing');
assert.ok(part6Html.includes('Needle-Point.wav'), 'Needle-Point.wav reference missing');
assert.ok(part6Html.includes('Side-B.wav'), 'Side-B.wav reference missing');
assert.ok(part6Html.includes('Sarah?'), 'Sarah line missing');
assert.ok(part6Html.includes("We've been waiting for you."), 'Cliffhanger line missing');
assert.ok(!part6Html.includes('\u2014'), 'Em dash found in part6.html');
console.log('1. HTML, CANON MOTTO & CINEMATIC COPY TESTS PASSED');

require('./story.js');
require('./audio.js');
require('./sim.js');
require('./draw.js');
require('./main.js');
const S = globalThis.S031P6;

// 2. Full RTS Base Building, Production, Collision, Callsigns & Active Enemy Combat
const sim = S.createSim('commander');
assert.ok(sim.state.credits >= 1000, 'Starting credits present');
assert.strictEqual(sim.canPlaceBuilding('extractor', 900, 1450).ok, false, 'Extractor must require a resource pool');

const extPlace = sim.placeBuilding('extractor', 640, 1520);
assert.strictEqual(extPlace.ok, true, 'Extractor places on resource pool p1');
const builder = sim.state.units.find(u => u.team === 'player' && u.isBuilder);
builder.x = 640; builder.y = 1560;
let sawBeam = false;
for (let i = 0; i < 90; i++) {
  sim.step(0.1);
  if (sim.state.beams.length > 0) sawBeam = true;
}
assert.strictEqual(sawBeam, true, 'Builder must fire green construction beam');
assert.strictEqual(extPlace.building.built, true, 'Extractor finishes construction');
assert.ok(sim.state.incomePerSec > 16, 'Extractor increases income per second');

sim.state.credits = 5000;
const pwr = sim.placeBuilding('power', 760, 1460);
assert.ok(pwr.ok, 'Power Plant places cleanly');
pwr.building.built = true; pwr.building.hp = pwr.building.maxHp;
const bks = sim.placeBuilding('barracks', 760, 1580);
const fac = sim.placeBuilding('factory', 1040, 1580);
const tur = sim.placeBuilding('turret', 900, 1380);
assert.ok(bks.ok && fac.ok && tur.ok, 'Barracks, War Factory, and Turret place cleanly');
bks.building.built = true; bks.building.hp = bks.building.maxHp;
fac.building.built = true; fac.building.hp = fac.building.maxHp;
tur.building.built = true; tur.building.hp = tur.building.maxHp;

assert.strictEqual(sim.queueUnit(bks.building.id, 'rocket_inf').ok, true, 'Queue Rocket Trooper');
assert.strictEqual(sim.queueUnit(fac.building.id, 'tank').ok, true, 'Queue Battle Tank');
assert.strictEqual(sim.queueUnit(fac.building.id, 'mammoth').ok, true, 'Queue Mammoth Tank');
for (let i = 0; i < 250; i++) sim.step(0.1);
assert.ok(sim.state.units.some(u => u.team === 'player' && u.type === 'rocket_inf'), 'Rocket Trooper spawned');
assert.ok(sim.state.units.some(u => u.team === 'player' && u.type === 'mammoth'), 'Mammoth Tank spawned');

// Unit-to-building collision test: unit pushed outside solid building footprint
const colTank = sim.state.units.find(u => u.team === 'player' && u.type === 'tank');
colTank.x = bks.building.x;
colTank.y = bks.building.y;
sim.step(0.05);
assert.ok(Math.hypot(colTank.x - bks.building.x, colTank.y - bks.building.y) >= colTank.r + bks.building.r, 'Units must collide with solid buildings');

// Enemy callsigns exist
const enemyUnit = sim.state.units.find(u => u.team === 'enemy');
assert.ok(enemyUnit.rawCallsign && enemyUnit.humanCallsign, 'Enemy units carry raw and human callsigns');

// Active Enemy Return Fire & Waves
const preEnemyCount = sim.state.units.filter(u => u.team === 'enemy').length;
assert.strictEqual(sim.spawnAttackWave(), true, 'Enemy attack wave spawns');
assert.ok(sim.state.units.filter(u => u.team === 'enemy').length > preEnemyCount, 'Wave adds enemy units');

const enemyTurret = sim.state.buildings.find(b => b.team === 'enemy' && b.type === 'turret');
colTank.hp = colTank.maxHp;
const startHp = colTank.hp;
colTank.x = enemyTurret.x;
colTank.y = enemyTurret.y + 120;
colTank.tx = colTank.x;
colTank.ty = colTank.y;
let enemyFired = false;
for (let i = 0; i < 30; i++) {
  sim.step(0.1);
  if (sim.state.projectiles.some(p => p.team === 'enemy')) enemyFired = true;
}
assert.strictEqual(enemyFired, true, 'Enemy turret/defenders must actively fire projectiles');
assert.ok(colTank.hp < startHp, 'Player unit must take damage from active enemy fire');
console.log('2. RTS BASE BUILDING, COLLISION, CALLSIGNS & ACTIVE COMBAT TESTS PASSED');

// 3. Out-of-order Relay Destruction STILL fires Intercepts 1 -> 2 -> 3 sequentially
const relays = sim.state.buildings.filter(b => b.team === 'enemy' && b.type === 'relay');
assert.strictEqual(relays.length, 3, 'Three fortified Relay Cores exist');
// Reverse order (Gamma -> Beta -> Alpha) to prove intercepts always fire 1 -> 2 -> 3
const order = [
  relays.find(r => r.sector === 'gamma'),
  relays.find(r => r.sector === 'beta'),
  relays.find(r => r.sector === 'alpha')
];
const firedIntercepts = [];
for (const r of order) {
  r.hp = 10;
  sim.state.projectiles.push({
    team: 'player', kind: 'shell', x: r.x, y: r.y, tx: r.x, ty: r.y,
    vx: 0, vy: 0, dmg: 50, splash: 0, targetId: r.id, ttl: 1
  });
  const evs = sim.step(0.05);
  evs.filter(e => e.type === 'relay_destroyed').forEach(e => firedIntercepts.push(e.intercept));
}
assert.deepStrictEqual(firedIntercepts, [1, 2, 3], 'Intercepts must fire 1 -> 2 -> 3 regardless of base order');
assert.strictEqual(sim.state.weaponsCold, true, 'Weapons go cold after 3rd Relay');
assert.strictEqual(sim.state.spireUnlocked, true, 'Anchor Spire unlocks');

const spire = sim.state.buildings.find(b => b.type === 'spire');
const mover = sim.state.units.find(u => u.team === 'player');
mover.x = spire.x;
mover.y = spire.y + 60;
const spEv = sim.step(0.05);
assert.ok(spEv.some(e => e.type === 'spire_reached'), 'Moving into Spire triggers Counterpart confrontation');
console.log('3. SEQUENTIAL INTERCEPTS & NO-BOSS ANCHOR SPIRE TESTS PASSED');

// 4. Zero-Bleed Audio Isolation & Looping Needle-Point check
let lastMusicGain = null;
const playedTracks = [];
const pausedTracks = [];
globalThis.AudioContext = function MockAC() {
  this.state = 'running';
  this.currentTime = 1;
  this.sampleRate = 44100;
  this.destination = {};
  this.createGain = () => ({
    gain: {
      value: 1,
      cancelScheduledValues: () => {},
      setValueAtTime: (v) => { lastMusicGain = v; },
      linearRampToValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
      setTargetAtTime: () => {}
    },
    connect: () => {}
  });
  this.createOscillator = () => ({
    type: 'sine',
    frequency: { setValueAtTime: () => {} },
    connect: () => {},
    start: () => {},
    stop: () => {}
  });
  this.createBiquadFilter = () => ({
    type: 'lowpass',
    Q: { value: 1 },
    frequency: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {} },
    connect: () => {}
  });
  this.createBuffer = (c, l) => ({ getChannelData: () => new Float32Array(l) });
  this.createBufferSource = () => ({ buffer: null, connect: () => {}, start: () => {}, stop: () => {} });
};
globalThis.Audio = function MockAudio(src) {
  this.src = src;
  this.currentTime = 0;
  this.volume = 1;
  this.loop = false;
  this.play = () => { playedTracks.push(src); return Promise.resolve(); };
  this.pause = () => { pausedTracks.push(src); };
};

const aud = S.createAudio();
aud.unlock();
aud.playNeedle();
assert.strictEqual(lastMusicGain, 0, 'playNeedle zeroes synth bus');
assert.strictEqual(aud.getState().needleLoop, true, 'Needle-Point.wav loops on Spire screen');
assert.ok(playedTracks.includes('./Needle-Point.wav'), 'Needle-Point.wav plays');
aud.playSideB();
assert.strictEqual(lastMusicGain, 0, 'playSideB zeroes synth bus');
assert.ok(pausedTracks.includes('./Needle-Point.wav'), 'playSideB pauses Needle-Point.wav');
assert.ok(playedTracks.includes('./Side-B.wav'), 'Side-B.wav plays');
console.log('4. ZERO-BLEED AUDIO & LOOP ISOLATION TESTS PASSED');

// 5. Net Power HUD, Ending A/B, Replay Audio & Synced 20-Second Cinematic Flow
function makeEl(id) {
  const initHidden = ['buildInfo','placeBar','interceptOverlay','defeatOverlay','spireOverlay','protocolWrap','endingOverlay','stingerTriggerBtn','stingerOverlay','stingerActions'].includes(id);
  const classes = new Set(initHidden ? ['hidden'] : []);
  const listeners = {};
  return {
    id, textContent: '', innerHTML: '', disabled: false, style: {}, className: '',
    classList: {
      add: c => classes.add(c),
      remove: c => classes.delete(c),
      toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
      contains: c => classes.has(c)
    },
    addEventListener: (ev, fn) => { listeners[ev] = fn; },
    click: () => { if (listeners.click) listeners.click({}); },
    appendChild: () => {}
  };
}

const ids = [
  'tacCanvas','miniCanvas','hudCredits','hudRelays','hudPower','zoomBtn','muteBtn','commsStrip','commsTag','commsText',
  'buildInfo','biName','biDesc','biStats','selBar','selName','selDetail','placeBar','placeOk','placeNo',
  'sideActions','grp1','grp2','grp3','briefOverlay','briefContText','modeCommander','modeSkirmish','startBtn',
  'interceptOverlay','intKicker','intTitle','intMeta','intBody','intImpact','intCloseBtn',
  'defeatOverlay','retryDefeatBtn','spireOverlay','spireDialog','spireActions','spireNextBtn','protocolWrap',
  'btnEndingA','btnEndingB','fillA','fillB','tagA','tagB','endingOverlay','endingCard','endKicker','endTitle',
  'endNarrative','endMotto','stingerTriggerBtn','replayChoiceBtn','replayPartBtn','hubBtn',
  'stingerOverlay','stingerCanvas','stingerSub','stingerLine','stingerQuote','stingerActions',
  'stingerReplayChoice','stingerReplayPart','stingerHub'
];
const elMap = {};
ids.forEach(id => { elMap[id] = makeEl(id); });
const mockDoc = { getElementById: id => elMap[id] || null, createElement: () => makeEl('dyn') };
const mockWin = { location: { search: '?v5=seize', href: '' }, devicePixelRatio: 1, requestAnimationFrame: () => 1, cancelAnimationFrame: () => {} };

const app = S.initApp(mockDoc, mockWin);
assert.ok(elMap.hudPower.textContent.startsWith('PWR +'), 'Power HUD shows clear net power (+X)');
app.startMission();
app.openSpire(false);
app.advanceSpire(); app.advanceSpire(); app.advanceSpire();

app.executeEnding('A');
assert.ok(elMap.endMotto.textContent.includes("Truth has no flag nor favour, only a standard. And it's heavy."), 'Ending A motto');

elMap.replayChoiceBtn.click();
assert.strictEqual(app.audio.getState().needleLoop, true, 'Replay Final Protocol resumes Needle-Point.wav');
app.executeEnding('B');
elMap.stingerTriggerBtn.click();

app.renderStingerFrame(5.4);
assert.strictEqual(elMap.stingerLine.textContent, '"Sarah?"', 'Hallway Sarah call fires');
app.renderStingerFrame(9.6);
assert.strictEqual(elMap.stingerSub.textContent, 'DARK LIVING ROOM', 'Scene transition updates sub immediately');
assert.strictEqual(elMap.stingerLine.textContent, '', 'Hallway caption clears before living room');
app.renderStingerFrame(10.5);
assert.strictEqual(elMap.stingerLine.textContent, '"Sarah...?"', 'Living room Sarah call fires');
app.renderStingerFrame(19.2);
assert.ok(elMap.stingerLine.textContent.includes("You thought you were the only one... We've been waiting for you."), 'Counterpart chair-spin cliffhanger fires');
app.renderStingerFrame(21.0);
assert.strictEqual(elMap.stingerLine.textContent, '', 'Dialogue clears cleanly on cut to black');
assert.strictEqual(app.audio.getState().droneActive, false, 'Night hum drone shuts off on cut to black');
assert.ok(elMap.stingerQuote.textContent.includes('Adjacent to truth is not true.'), 'Final motto stamp on black');
assert.strictEqual(elMap.stingerActions.classList.contains('hidden'), false, 'End actions appear after cut to black');
console.log('5. HUD, REPLAY AUDIO & SYNCED 20S POV CINEMATIC TESTS PASSED');
console.log('ALL PART VI V2.2 TESTS PASSED');
